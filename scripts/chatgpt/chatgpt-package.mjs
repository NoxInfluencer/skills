import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, posix, resolve } from "node:path";
import { TextDecoder, isDeepStrictEqual } from "node:util";
import AdmZip from "adm-zip";
import { imageSize } from "image-size";
import { parseDocument } from "yaml";
import semver from "semver";
import yazl from "yazl";
import { assertPublicFile, build, repositoryRoot, validateSkill } from "../../v2/scripts/build.mjs";
import { replaceTargetsAtomically, comparePortablePaths } from "../../v2/scripts/lib/canonical-files.mjs";
import { storeSkillFile, availableNames } from "./store-skill.mjs";
import { inspectReview } from "./review.mjs";
import { categories, isDevelopmentEndpoint, limits } from "./submission-rules.mjs";

export const pluginRoot = resolve(repositoryRoot, "plugins/noxinfluencer");
const config = filename => JSON.parse(readFileSync(new URL(filename, import.meta.url), "utf8"));
const requiredSkills = ["influencer-marketing-manager", "noxinfluencer-mcp"];
const utf8 = new TextDecoder("utf-8", { fatal: true });
const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const hash = (value) => createHash("sha256").update(value).digest("hex");
const length = (value) => [...value].length;
const ignorable = new Set([".gitkeep", ".DS_Store", "Thumbs.db"]);
const forbidden = /^(?:\.git|node_modules|dist|build|coverage|logs|\.env(?:\..*)?|id_rsa|id_ed25519)$|\.(?:pem|key|p12|pfx|log)$/i;
const pluginSchema = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const mcpSchema = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
const verifiedMcpEndpoint = "https://skill.noxinfluencer.com/mcp";
const encodeJson = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");

export function validateAuth(auth, issue) {
  if (auth?.type !== "oauth" || !isDeepStrictEqual(auth?.client, { mode: "dcr" })) {
    issue("MCP.auth", "本服务需要 OAuth 动态客户端注册。");
  }
  if (!isDeepStrictEqual(auth?.baseScopes, ["noxinfluencer.agent.user"])) issue("MCP.auth.baseScopes", "授权范围与公开资源不匹配。");
  // ChatGPT reads the resource from the OpenAI auth extension. Our issuer checks it at authorization and token exchange.
  if (auth?.resource !== verifiedMcpEndpoint) issue("MCP.auth.resource", "授权资源必须与已核实的生产 MCP 地址完全一致。");
  for (const [field, path] of Object.entries({ authorizationUrl: "authorize", tokenUrl: "token", registrationUrl: "register" })) {
    if (auth?.[field] !== "https://www.noxinfluencer.com/oauth/agent-plugin/" + path) {
      issue("MCP.auth." + field, "必须匹配已核实的生产 HTTPS 端点。");
    }
  }
  const allowed = ["type", "client", "baseScopes", "resource", "authorizationUrl", "tokenUrl", "registrationUrl"];
  for (const key of Object.keys(auth ?? {})) if (!allowed.includes(key)) issue("MCP.auth." + key, "不支持的认证字段。");
}

export function inspectChatgptPackage(root = pluginRoot, { portableMetadata, strict = false } = {}) {
  root = resolve(root);
  const project = root === pluginRoot;
  // The generated tree is an input, never refresh it implicitly during a release.
  if (project) build({ check: true });
  const release = config("./release.json");
  const defaults = project ? config("./metadata.json") : {};
  if (portableMetadata === undefined) portableMetadata = {};
  const issues = [];
  const entries = [];
  const names = new Set();
  let totalBytes = 0;
  const issue = (field, message) => issues.push(`${field}: ${message}`);
  if (!object(portableMetadata)) {
    issue("portableMetadata", "必须是包含 interface、review 或 publication 的对象。");
    portableMetadata = {};
  }
  for (const [field, value] of Object.entries(portableMetadata)) {
    if (!["interface", "review", "publication"].includes(field) || !object(value)) issue(`portableMetadata.${field}`, "只支持 interface、review、publication 对象。");
  }

  if (project) {
    for (const field of Object.keys(defaults)) {
      if (!["interface", "review", "publication"].includes(field) || !object(defaults[field])) issue(field, "发布元数据格式有误。");
    }
    portableMetadata = Object.fromEntries(["interface", "review", "publication"].map(field =>
      [field, { ...defaults[field], ...portableMetadata[field] }]));
  }

  function text(value, field, max, { singleLine = false } = {}) {
    if (typeof value !== "string" || !value.trim()) return issue(field, "必须填写非空文本。");
    if (length(value) > max) issue(field, `最多 ${max} 字符，当前 ${length(value)} 字符。`);
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b\u2028\u2029\ufeff]/u.test(value)
      || (singleLine && /[\r\n\t]/u.test(value))) issue(field, "包含不支持的控制字符、隐藏字符或换行。");
  }

  function https(value, field, { production = false, max = 1024 } = {}) {
    text(value, field, max, { singleLine: true });
    if (typeof value !== "string" || !value.trim()) return;
    try {
      const url = new URL(value);
      if (url.protocol !== "https:" || url.username || url.password || value.trim() !== value) throw new Error();
      if (production && isDevelopmentEndpoint(url.hostname)) issue(field, "必须使用公开生产地址，不能使用测试、示例或本地地址。");
      return url;
    } catch {
      issue(field, "必须是有效的 HTTPS URL，且不能包含账号密码。");
    }
  }

  function collect(name) {
    if (name === ".app.json" || posix.basename(name) === "marketplace.json") return;
    if (entries.length >= limits.files) return issue(name, "ZIP 文件数量超过 5000。");
    const segments = name.split("/");
    if (segments.length > 20 || segments.some((part) => !part || part === "." || part === ".." || forbidden.test(part))
      || /[\\:\u0000-\u001f\u007f]/u.test(name) || name.trim() !== name) return issue(name, "路径不安全、过深或包含开发文件／密钥文件。");
    let current = root;
    try {
      for (const part of segments) {
        current = join(current, part);
        if (lstatSync(current).isSymbolicLink()) return issue(name, "不能打包符号链接或目录联接。");
      }
      const stat = lstatSync(current);
      if (stat.isDirectory()) {
        for (const child of readdirSync(current).sort()) {
          if (!ignorable.has(child)) collect(`${name}/${child}`);
        }
        return;
      }
      if (!stat.isFile()) return issue(name, "必须是普通文件。");
      const normalized = name.normalize("NFC").toLowerCase();
      if (names.has(normalized)) return issue(name, "存在大小写或 Unicode 规范化后重复的路径。");
      names.add(normalized);
      if (stat.size > limits.fileBytes) return issue(name, "文件超过 100 MiB。");
      const original = readFileSync(current);
      if (name.startsWith("skills/")) assertPublicFile(name, original);
      if (name.startsWith("assets/") && !["assets/icon.png", "assets/logo.png"].includes(name)) {
        issue(name, "未声明的品牌资源。");
      }
      const data = storeSkillFile(name, original);
      if (data.length > limits.fileBytes || totalBytes + data.length > limits.totalBytes) return issue(name, "文件超过 100 MiB 或解压总大小超过 512 MiB。");
      totalBytes += data.length;
      entries.push({ name, data });
    } catch (error) {
      issue(name, `无法读取文件：${error.code ?? error.message}`);
    }
  }

  // Only these runtime components enter the public-directory ZIP.
  for (const name of [".codex-plugin/plugin.json", ".mcp.json", "skills", "assets"]) collect(name);
  if (project || existsSync(join(root, "LICENSE"))) collect("LICENSE");
  const files = new Map(entries.map((entry) => [entry.name, entry.data]));
  const decode = (name) => {
    try { return utf8.decode(files.get(name)); }
    catch { issue(name, "必须是有效 UTF-8 文本。"); return ""; }
  };
  const json = (name) => {
    if (!files.has(name)) return {};
    try {
      const value = JSON.parse(decode(name));
      if (!object(value)) throw new Error("根节点必须是对象");
      return value;
    } catch (error) { issue(name, `JSON 无效：${error.message}`); return {}; }
  };
  const sourceManifest = json(".codex-plugin/plugin.json");
  const manifest = structuredClone(sourceManifest);
  if (project) manifest.version = release.version;
  const mcp = json(".mcp.json");
  if (manifest.extensions !== undefined && !object(manifest.extensions)) issue("extensions", "必须是对象。");
  if (manifest.extensions?.["com.openai"] !== undefined && !object(manifest.extensions["com.openai"])) issue("extensions.com.openai", "必须是对象。");
  const sourceExtension = manifest.extensions?.["com.openai"];
  manifest.interface = { ...manifest.interface, ...sourceExtension?.interface, ...portableMetadata.interface };
  if (Object.keys(portableMetadata).length) {
    manifest.extensions = { ...manifest.extensions, "com.openai": { ...sourceExtension } };
    const targetExtension = manifest.extensions["com.openai"];
    if (sourceExtension?.interface !== undefined) targetExtension.interface = manifest.interface;
    for (const field of ["review", "publication"]) {
      if (object(portableMetadata[field])) targetExtension[field] = { ...sourceExtension?.[field], ...portableMetadata[field] };
    }
  }

  // Inspect every recognized source manifest, including overlays omitted from the
  // upload. A dependency must be reported rather than lost during conversion.
  for (const name of ["plugin.json", ".codex-plugin/plugin.json", ".plugin/plugin.json", ".workbuddy-plugin/plugin.json", ".grok-plugin/plugin.json", ".cursor-plugin/plugin.json"]) {
    if (!existsSync(join(root, name))) continue;
    try {
      let path = root;
      for (const part of name.split("/")) {
        path = join(path, part);
        if (lstatSync(path).isSymbolicLink()) throw new Error("不能读取符号链接或目录联接。");
      }
      const value = JSON.parse(utf8.decode(readFileSync(path)));
      if (!object(value)) throw new Error("JSON 根节点必须为对象。");
      if (value.apps !== undefined && value.apps !== null) issue(`${name}.apps`, "公开提交不能包含非 null app 依赖；不能在导出时静默丢弃。");
      if (value.extensions?.["com.openai"]?.apps !== undefined && value.extensions["com.openai"].apps !== null) issue(`${name}.extensions.com.openai.apps`, "公开提交不能包含非 null app 依赖；不能在导出时静默丢弃。");
    } catch (error) { issue(name, `无法验证源清单：${error.message}`); }
  }

  text(manifest.name, "name", 64, { singleLine: true });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.name ?? "")) issue("name", "使用小写字母、数字和单个连字符。");
  if (manifest.name !== "noxinfluencer") issue("name", "本项目插件标识必须为 noxinfluencer。");
  text(manifest.version, "version", 64, { singleLine: true });
  if (!semver.valid(manifest.version) || !/^\d/.test(manifest.version ?? "") || /\s/u.test(manifest.version ?? "")) issue("version", "必须是有效的语义化版本号，不带 v 前缀或空白。");
  if (/\+codex[.]/i.test(manifest.version ?? "")) issue("version", "正式包不能使用本地 Codex cachebuster 版本。");
  text(manifest.description, "description", 1024);
  text(manifest.author?.name, "author.name", 120, { singleLine: true });
  if (manifest.author?.email !== undefined) text(manifest.author.email, "author.email", 320, { singleLine: true });
  for (const field of ["repository", "license"]) if (manifest[field] !== undefined) text(manifest[field], field, Infinity, { singleLine: true });
  if (manifest.keywords !== undefined) {
    if (!Array.isArray(manifest.keywords)) issue("keywords", "必须是关键词字符串数组。");
    else manifest.keywords.forEach((value, index) => text(value, `keywords[${index}]`, Infinity, { singleLine: true }));
  }
  for (const [field, value] of [["homepage", manifest.homepage], ["author.url", manifest.author?.url]]) {
    if (value !== undefined) https(value, field, { max: 2048 });
  }
  if (manifest.skills !== "./skills/") issue("skills", '必须配置为 "./skills/"。');
  if (manifest.mcpServers !== "./.mcp.json") issue("mcpServers", '必须配置为 "./.mcp.json"。');
  for (const field of ["hooks", "requires_local_executor"]) {
    if (manifest[field]) issue(field, "本远程 MCP 公开提交包不能依赖 app 引用、生命周期钩子或本地执行环境。");
  }
  const extension = manifest.extensions?.["com.openai"];
  if (extension?.hooks || extension?.requires_local_executor) issue("extensions.com.openai", "不能包含生命周期钩子或本地执行要求。");

  const iface = manifest.interface ?? {};
  for (const [field, max] of [["displayName", 30], ["shortDescription", 30], ["developerName", 80]]) {
    text(iface[field], `interface.${field}`, max, { singleLine: true });
  }
  text(iface.longDescription, "interface.longDescription", 4000);
  if (!categories.includes(iface.category)) issue("interface.category", `必须选择官方分类，例如 Business & Operations；当前为 ${JSON.stringify(iface.category)}。`);
  if (!Array.isArray(iface.capabilities) || iface.capabilities.length > 20) issue("interface.capabilities", "必须是最多 20 项的数组，可以为空数组。");
  else iface.capabilities.forEach((value, index) => text(value, `interface.capabilities[${index}]`, 120, { singleLine: true }));
  for (const field of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) https(iface[field], `interface.${field}`, { production: true });

  const prompts = typeof iface.defaultPrompt === "string" ? [iface.defaultPrompt] : iface.defaultPrompt;
  if (prompts !== undefined) {
    if (!Array.isArray(prompts) || prompts.length > 3) issue("interface.defaultPrompt", "最多提供 3 条示例提问。");
    else {
      const used = new Set();
      prompts.forEach((prompt, index) => {
        const field = `interface.defaultPrompt[${index}]`;
        text(prompt, field, 128, { singleLine: true });
        if (typeof prompt !== "string") return;
        if (/(?:^|\s)@\S+/u.test(prompt)) issue(field, "不能包含插件 @提及。");
        const key = prompt.normalize("NFKC").replace(/\s+/g, " ").trim();
        if (used.has(key)) issue(field, "示例提问重复。");
        used.add(key);
      });
    }
  }

  function asset(value, field, { square = true } = {}) {
    if (typeof value !== "string" || !value.startsWith("./assets/") || value.includes("\\") || value.split("/").some((part) => part === ".." || !part) || value.trim() !== value) {
      issue(field, "必须引用 ./assets/ 下的包内文件。"); return;
    }
    const data = files.get(value.slice(2));
    if (!data) return issue(field, `引用文件不存在或未打包：${value}`);
    if (data.length > limits.imageBytes) issue(field, "图片不能超过 5 MiB。");
    try {
      const dimensions = imageSize(data);
      const ext = extname(value).slice(1).toLowerCase().replace("jpeg", "jpg");
      if (!["png", "jpg", "webp", "svg"].includes(ext) || dimensions.type !== ext) issue(field, "图片扩展名与格式不匹配，支持 PNG、JPEG、WebP、SVG。");
      const minimum = field.startsWith("interface.logo") ? 256 : 48;
      if (square && (dimensions.type !== "png" || dimensions.width !== dimensions.height || dimensions.width < minimum)) {
        issue(field, "本项目上架图标需要正方形 PNG，最小边长 " + minimum + " 像素。");
      }
      if (dimensions.type !== "svg" && (dimensions.width > 4096 || dimensions.height > 4096)) issue(field, "位图不能超过 4096×4096。");
    } catch (error) { issue(field, `无法解析图片尺寸：${error.message}`); }
  }
  for (const field of ["logo", "composerIcon"]) asset(iface[field], `interface.${field}`);
  for (const field of ["logoDark", "composerIconDark"]) if (iface[field] !== undefined) asset(iface[field], `interface.${field}`);
  if (iface.screenshots !== undefined) {
    if (!Array.isArray(iface.screenshots)) issue("interface.screenshots", "必须是包内图片路径数组。");
    else iface.screenshots.forEach((value, index) => asset(value, `interface.screenshots[${index}]`, { square: false }));
  }

  function luminance(color) {
    const rgb = color.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16) / 255)
      .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }
  for (const [field, background] of [["brandColor", "#FFFFFF"], ["brandColorDark", "#212121"]]) {
    if (iface[field] === undefined) continue;
    if (!/^#[a-f\d]{6}$/i.test(iface[field])) issue(`interface.${field}`, "必须是 #RRGGBB 颜色。");
    else {
      const a = luminance(iface[field]), b = luminance(background);
      if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 2) issue(`interface.${field}`, `与 ${background} 的对比度必须至少 2:1。`);
    }
  }

  const servers = object(mcp.mcpServers) ? Object.entries(mcp.mcpServers) : [];
  if (servers.length !== 1 || servers[0]?.[0] !== "noxinfluencer") issue(".mcp.json", "本插件必须配置一个名为 noxinfluencer 的远程 MCP 服务。");
  for (const [name, server] of servers) {
    if (!object(server)) { issue(`MCP ${name}`, "配置必须为对象。"); continue; }
    const url = https(server.url, `MCP ${name}.url`, { production: true, max: 2048 });
    if (url?.search || url?.hash || (typeof server.url === "string" && server.url.endsWith("/"))) issue(`MCP ${name}.url`, "本项目 MCP Resource 地址不使用查询、片段或尾部斜杠。");
    if (server.command || server.args || (server.type !== undefined && server.type !== "http" && server.type !== "streamable-http")) issue(`MCP ${name}`, "只支持远程 HTTP MCP，不能包含本地启动命令。");
    if (server.oauth_resource !== undefined && server.oauth_resource !== server.url) issue(`MCP ${name}.oauth_resource`, "当前插件的 OAuth Resource 必须与 MCP URL 一致。");
    if ([server.headers, server.http_headers].some((headers) => headers && Object.keys(headers).length)) issue(`MCP ${name}`, "公开提交不能包含固定认证请求头。");
    if (server.url !== verifiedMcpEndpoint || release.url !== server.url) issue("MCP.url", "MCP 地址与已核实的生产资源不匹配。");
    const supplied = server.extensions?.["com.openai"]?.auth;
    if (supplied !== undefined && !isDeepStrictEqual(supplied, release.auth)) issue("MCP.auth", "源认证声明和 ChatGPT 发布配置冲突。");
    if (server.extensions?.["com.openai"]?.review !== undefined) issue("MCP.review", "单服务审核用例统一配置在 plugin.json。");
  }
  function findCredentials(value, trail) {
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (/^(?:client_?secret|test_?credentials|reviewer_?(?:instructions|credentials)|(?:access|refresh|bearer)_?token|api_?key|password|private_?key|authorization)$/i.test(key)) issue(`${trail}.${key}`, "凭据及审核登录说明必须单独填写到官方后台，不能放进 ZIP。");
      findCredentials(child, `${trail}.${key}`);
    }
  }
  findCredentials(manifest, "plugin.json");
  findCredentials(mcp, ".mcp.json");
  findCredentials(portableMetadata, "portableMetadata");
  findCredentials(release, "release.json");

  for (const skill of requiredSkills) {
    const path = "skills/" + skill + "/SKILL.md";
    if (!files.has(path)) issue(path, "Skill 尚未完整交付。");
  }
  const skillNames = new Set();
  const skillManifests = entries.filter(({ name }) => name.startsWith("skills/") && name.split("/").at(-1).toLowerCase() === "skill.md");

  for (const { name } of skillManifests) {
    const parts = name.split("/");
    if (!requiredSkills.includes(parts[1])) issue(name, "未声明的 Skill。");
    if (parts.length !== 3 || parts[1].startsWith(".") || parts[2] !== "SKILL.md") {
      issue(name, "每个 Skill 必须使用 skills/<目录>/SKILL.md，不能再套分组目录。"); continue;
    }
    const content = decode(name).replace(/^\uFEFF/, "");
    if (files.get(name).length > 1024 * 1024) issue(name, "Skill 不能超过 1 MiB。");
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!match) { issue(name, "必须有完整的 YAML frontmatter。"); continue; }
    try {
      const document = parseDocument(match[1], { uniqueKeys: true });
      if (document.errors.length) throw new Error(document.errors.map((error) => error.message).join("; "));
      const data = document.toJS({ maxAliasCount: 50 });
      if (!object(data)) throw new Error("frontmatter 必须为 YAML 对象");
      text(data.name, `${name}:name`, 64, { singleLine: true });
      text(data.description, `${name}:description`, 1024);
      if (typeof data.name === "string") {
        if (data.name !== parts[1]) issue(name, "Skill name 必须与目录名一致。");
        if (skillNames.has(data.name)) issue(name, "Skill 名称不能重复。");
        skillNames.add(data.name);
        if (length(`${manifest.name}:${data.name}`) > 64) issue(name, "插件名:Skill名 合计不能超过 64 字符。");
      }
      if (!content.slice(match[0].length).trim()) issue(name, "Skill 正文不能为空。");
    } catch (error) { issue(name, `YAML 无效：${error.message}`); }
  }
  for (const directory of new Set(entries.filter(({ name }) => name.startsWith("skills/")).map(({ name }) => name.split("/")[1]))) {
    if (!files.has(`skills/${directory}/SKILL.md`)) issue(`skills/${directory}`, "目录内缺少 SKILL.md。");
  }
  if (extension?.onboardingSkill !== undefined && (typeof extension.onboardingSkill !== "string"
    || !/^\.\/skills\/[^/]+\/SKILL\.md$/.test(extension.onboardingSkill)
    || !files.has(extension.onboardingSkill.slice(2)))) issue("extensions.com.openai.onboardingSkill", "必须引用包内 ./skills/<目录>/SKILL.md。");
  // Resolve ordinary Markdown file links against the actual archive, including
  // references/ and scripts/. External web links stay external.
  for (const { name } of entries.filter(({ name }) => /\.md$/i.test(name) && name.startsWith("skills/"))) {
    const content = decode(name);
    const skillRoot = name.split("/").slice(0, 2).join("/");
    for (const match of content.matchAll(/\{baseDir\}\/([a-zA-Z0-9_./-]+)/g)) {
      const target = posix.normalize(`${skillRoot}/${match[1]}`);
      if (!target.startsWith(`${skillRoot}/`) || !files.has(target)) issue(name, `Skill 资源引用未包含在包内：${match[0]}`);
    }
    for (const match of content.matchAll(/\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))(?:\s+[^)]*)?\)/g)) {
      const raw = match[1] ?? match[2];
      if (raw.startsWith("#") || /^[a-z][a-z\d+.-]*:/i.test(raw)) continue;
      try {
        const target = decodeURIComponent(raw.split(/[?#]/)[0]);
        if (!target) continue;
        const resolved = posix.normalize(posix.join(posix.dirname(name), target));
        if (target.startsWith("/") || target.includes("\\") || resolved.startsWith("../") || (!files.has(resolved) && !entries.some((entry) => entry.name.startsWith(`${resolved.replace(/\/$/, "")}/`)))) issue(name, `Markdown 引用未包含在包内：${raw}`);
      } catch { issue(name, `Markdown 引用路径无效：${raw}`); }
    }
  }
  const portableExtension = { ...extension, interface: manifest.interface };
  delete portableExtension.apps;
  for (const field of ["review", "publication"]) {
    if (portableExtension[field] !== undefined && !object(portableExtension[field])) issue(`extensions.com.openai.${field}`, "必须是对象。");
  }
  const portableManifest = { $schema: pluginSchema };
  for (const field of ["name", "version", "description", "author", "homepage", "repository", "license", "keywords"]) {
    if (manifest[field] !== undefined) portableManifest[field] = manifest[field];
  }
  portableManifest.extensions = { ...manifest.extensions, "com.openai": portableExtension };
  const portableMcp = { $schema: mcpSchema, mcpServers: {} };
  for (const [name, server] of servers) {
    if (!object(server)) continue;
    const auth = release.auth;
    validateAuth(auth, issue);
    const openai = { ...server.extensions?.["com.openai"], auth };
    portableMcp.mcpServers[name] = { type: "streamable-http", url: server.url,
      extensions: { ...server.extensions, "com.openai": openai } };
  }
  for (const [name, value] of [["plugin.json", portableManifest], ["mcp.json", portableMcp]]) {
    findCredentials(value, name);
    const data = encodeJson(value);
    totalBytes += data.length;
    if (data.length > limits.fileBytes || totalBytes > limits.totalBytes) issue(name, "文件或解压总大小超过限制。");
    entries.push({ name, data });
  }
  if (project || Object.keys(portableMetadata).length) {
    const compatibility = entries.find((entry) => entry.name === ".codex-plugin/plugin.json");
    if (compatibility) {
      const data = encodeJson(manifest);
      totalBytes += data.length - compatibility.data.length;
      if (data.length > limits.fileBytes || totalBytes > limits.totalBytes) issue(compatibility.name, "文件或解压总大小超过限制。");
      compatibility.data = data;
    }
  }
  // Keep both formats consistent without modifying the source files.
  const legacyMcp = entries.find(entry => entry.name === ".mcp.json");
  if (legacyMcp && object(mcp.mcpServers?.noxinfluencer)) {
    mcp.mcpServers.noxinfluencer.extensions = portableMcp.mcpServers.noxinfluencer.extensions;
    const data = encodeJson(mcp);
    totalBytes += data.length - legacyMcp.data.length;
    if (data.length > limits.fileBytes || totalBytes > limits.totalBytes) issue(".mcp.json", "文件或解压总大小超过限制。");
    legacyMcp.data = data;
  }
  entries.sort((a, b) => comparePortablePaths(a.name, b.name));
  if (entries.length > limits.files) issue("ZIP", "文件数量超过 5000。");
  if (project) {
    for (const skill of requiredSkills) {
      const prefix = "skills/" + skill + "/";
      const contents = new Map(entries.filter(e => e.name.startsWith(prefix)).map(e => [e.name.slice(prefix.length), e.data]));
      try { validateSkill(contents); } catch (error) { issue(skill, error.message); }
    }
  }
  const review = inspectReview(portableExtension, availableNames);
  issues.push(...review.errors);
  if (strict) issues.push(...review.missing);
  for (const { name, data } of entries) {
    try { assertPublicFile(name, data); } catch (error) { issue(name, error.message); }
    if (name.endsWith(".md") && /\blist_membership_pricing\b/.test(data.toString())) issue(name, "不能包含会员报价工具。");
  }
  return { root, manifest: portableManifest, legacyManifest: manifest, mcp: portableMcp, entries, issues,
    reviewPending: !!(review.missing.length || review.errors.length), missing: review.missing };
}

// Inspect the actual central directory and payloads, independently from the writer.
export function verifyArchive(zipData, plan) {
  if (zipData.length > limits.zipBytes) throw new Error("ZIP 超过 100 MB 限制。");
  const expected = new Map(plan.entries.map(({ name, data }) => [name, data]));
  const members = new AdmZip(zipData).getEntries();
  if (members.length !== expected.size) throw new Error("ZIP 文件数量与计划不一致。");
  const inventory = [];
  for (const member of members) {
    const name = member.entryName;
    const bytes = expected.get(name);
    if (!bytes || member.isDirectory || member.header.size !== bytes.length || !member.getData().equals(bytes)) {
      throw new Error("ZIP 文件缺失、重复或内容不一致: " + name);
    }
    expected.delete(name);
    inventory.push({ path: name, bytes: bytes.length, sha256: hash(bytes) });
  }
  return inventory;
}

export async function packageForChatgpt(options = {}) {
  const plan = inspectChatgptPackage(options.root, options);
  if (plan.issues.length) throw Object.assign(new Error("ChatGPT 打包检查未通过：\n" + plan.issues.join("\n")), { issues: plan.issues });
  const output = resolve(options.outputDirectory ?? join(plan.root, "dist"));
  for (let directory = output; directory !== dirname(directory); directory = dirname(directory)) {
    if (existsSync(directory) && lstatSync(directory).isSymbolicLink()) throw new Error("输出路径不能是符号链接或目录联接。");
  }
  const zip = new yazl.ZipFile();
  const chunks = [];
  for (const { name, data } of plan.entries) zip.addBuffer(data, name, { mtime: new Date(1980, 0, 1), forceDosTimestamp: true, mode: 0o100644 });
  zip.end();
  let length = 0;
  for await (const chunk of zip.outputStream) {
    length += chunk.length;
    if (length > limits.zipBytes) throw new Error("ZIP 超过 100 MB 限制。");
    chunks.push(chunk);
  }
  const zipData = Buffer.concat(chunks);
  const inventory = verifyArchive(zipData, plan);
  const sha256 = hash(zipData);
  const filename = plan.manifest.name + "-chatgpt-" + plan.manifest.version + "-" + sha256.slice(0, 12) + ".zip";
  const target = join(output, filename);
  const targets = [
    { kind: "file", targetPath: target, contents: zipData },
    { kind: "file", targetPath: target + ".sha256", contents: Buffer.from(sha256 + "  " + filename + "\n") },
    { kind: "file", targetPath: target + ".files.json", contents: encodeJson(inventory) },
  ];
  mkdirSync(output, { recursive: true });
  for (const file of targets) {
    if (!existsSync(file.targetPath)) continue;
    if (!lstatSync(file.targetPath).isFile() || !readFileSync(file.targetPath).equals(file.contents)) {
      throw new Error("拒绝覆盖内容不同的已有产物: " + file.targetPath);
    }
  }
  const missing = targets.filter(file => !existsSync(file.targetPath));
  if (missing.length) replaceTargetsAtomically(missing, { trustedRoot: output });
  return { path: target, sha256, fileCount: inventory.length, reviewPending: plan.reviewPending, missing: plan.missing };
}
