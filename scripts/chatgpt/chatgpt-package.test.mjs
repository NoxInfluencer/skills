import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import test from "node:test";
import Ajv2020 from "ajv/dist/2020.js";
import { inspectChatgptPackage, packageForChatgpt, pluginRoot, validateAuth, verifyArchive } from "./chatgpt-package.mjs";
import { publicNames } from "./store-skill.mjs";
import { inspectReview } from "./review.mjs";

const readConfig = name => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const release = readConfig("./release.json");

// Synthetic metadata and Skill stay in OS temporary directories.
function fixture(t) {
  const root = mkdtempSync(join(realpathSync.native(tmpdir()), "nox-chatgpt-package-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const directory of [".codex-plugin", ".plugin", "assets", "skills/influencer-marketing-manager", "skills/noxinfluencer-mcp/references", "skills/noxinfluencer-mcp/scripts"]) mkdirSync(join(root, directory), { recursive: true });
  const manifest = {
    name: "noxinfluencer", version: "0.1.0", description: "Synthetic packaging fixture.",
    author: { name: "NoxInfluencer" }, skills: "./skills/", mcpServers: "./.mcp.json",
    interface: {
      displayName: "NoxInfluencer", shortDescription: "Influencer marketing workflows",
      longDescription: "Synthetic description used only by the packaging tests.",
      developerName: "NoxInfluencer", category: "Business & Operations", capabilities: ["Read"],
      websiteURL: "https://www.noxinfluencer.com/",
      supportURL: "https://www.noxinfluencer.com/support",
      privacyPolicyURL: "https://www.noxinfluencer.com/privacy",
      termsOfServiceURL: "https://www.noxinfluencer.com/terms",
      logo: "./assets/logo.png", composerIcon: "./assets/icon.png", brandColor: "#FF5A36",
      defaultPrompt: ["Find creators for my campaign."],
    },
  };
  writeJson(root, ".codex-plugin/plugin.json", manifest);
  writeJson(root, ".mcp.json", { mcpServers: { noxinfluencer: { url: "https://skill.noxinfluencer.com/mcp" } } });
  for (const name of ["icon.png", "logo.png"]) cpSync(join(pluginRoot, "assets", name), join(root, "assets", name));
  writeFileSync(join(root, "skills/influencer-marketing-manager/SKILL.md"), "---\nname: influencer-marketing-manager\ndescription: Help plan creator marketing.\n---\n\nPlan campaigns.\n");
  writeFileSync(join(root, "skills/noxinfluencer-mcp/SKILL.md"), "---\nname: noxinfluencer-mcp\ndescription: >-\n  Synthetic MCP workflow for packaging tests.\n---\n\nRead [guidance](references/guide.md).\n");
  writeFileSync(join(root, "skills/noxinfluencer-mcp/references/guide.md"), "Synthetic guidance.\n");
  writeFileSync(join(root, "skills/noxinfluencer-mcp/references/risk-confirmation.md"), "Check writes.\n");
  writeFileSync(join(root, "skills/noxinfluencer-mcp/scripts/helper.mjs"), "// Synthetic packaged helper.\n");
  return root;
}

function writeJson(root, path, data) { writeFileSync(join(root, path), JSON.stringify(data, null, 2) + "\n"); }
function changeManifest(root, change) {
  const path = ".codex-plugin/plugin.json";
  const manifest = JSON.parse(readFileSync(join(root, path), "utf8"));
  change(manifest);
  writeJson(root, path, manifest);
}

// Read the ZIP central directory independently of the writer, and decompress
// members to check the actual archive rather than only the proposed file list.
function unzip(data) {
  const end = data.length - 22;
  assert.equal(data.readUInt32LE(end), 0x06054b50);
  let offset = data.readUInt32LE(end + 16);
  const count = data.readUInt16LE(end + 10);
  const files = new Map();
  for (let index = 0; index < count; index++) {
    assert.equal(data.readUInt32LE(offset), 0x02014b50);
    const method = data.readUInt16LE(offset + 10);
    const size = data.readUInt32LE(offset + 20);
    const nameLength = data.readUInt16LE(offset + 28);
    const name = data.subarray(offset + 46, offset + 46 + nameLength).toString("utf8");
    const local = data.readUInt32LE(offset + 42);
    assert.equal(data.readUInt32LE(local), 0x04034b50);
    const start = local + 30 + data.readUInt16LE(local + 26) + data.readUInt16LE(local + 28);
    const bytes = data.subarray(start, start + size);
    files.set(name, method === 8 ? inflateRawSync(bytes) : bytes);
    offset += 46 + nameLength + data.readUInt16LE(offset + 30) + data.readUInt16LE(offset + 32);
  }
  return files;
}

test("ChatGPT ZIP preserves the Manager Skill and limits billing guidance in the MCP Skill", async (t) => {
  const root = fixture(t);
  for (const name of ["influencer-marketing-manager", "noxinfluencer-mcp"]) {
    cpSync(join(pluginRoot, "skills", name), join(root, "skills", name), { recursive: true });
  }
  const references = "skills/noxinfluencer-mcp/references";
  const sourceGuide = readFileSync(join(root, references, "quota-pricing-dispute-feedback-mcp.md"));
  const result = await packageForChatgpt({ root });
  const archived = unzip(readFileSync(result.path));
  const managerSkill = "skills/influencer-marketing-manager/SKILL.md";
  assert.deepEqual(archived.get(managerSkill), readFileSync(join(pluginRoot, managerSkill)));
  assert.ok(!archived.has("skills/influencer-marketing-manager/references/cli-response-format.md"));
  assert.equal([...archived.keys()].filter((name) => name.endsWith("/SKILL.md")).length, 2);
  assert.ok([...archived.keys()].every((name) => !name.startsWith("skills/noxinfluencer/")));
  for (const [name, bytes] of archived) {
    if (name.endsWith(".md")) assert.doesNotMatch(bytes.toString(), /list_membership_pricing/);
  }
  const catalog = archived.get(`${references}/tool-list.md`).toString();
  const toolCount = [...catalog.matchAll(/^- `[^ `]+`\r?$/gm)].length;
  assert.ok(catalog.includes(`This build contains ${toolCount} catalogued tools.`));
  assert.match(catalog, /- `quota`/);
  const guide = archived.get(`${references}/quota-pricing-dispute-feedback-mcp.md`).toString();
  assert.match(archived.get("skills/noxinfluencer-mcp/SKILL.md").toString(), /Limit billing-related tools to existing account quota and action Credit estimates/);
  assert.match(guide, /only with an explicit/);
  assert.equal(guide, sourceGuide.toString());
  assert.match(archived.get(`${references}/handoffs.md`).toString(), /Discard membership pricing.*both successful results and errors/);
  assert.deepEqual(readFileSync(join(root, references, "quota-pricing-dispute-feedback-mcp.md")), sourceGuide);
});

test("ChatGPT ZIP contains only runtime components and preserves binary assets", async (t) => {
  const root = fixture(t);
  writeJson(root, ".plugin/plugin.json", { name: "unused-installer-metadata" });
  writeJson(root, ".plugin/marketplace.json", { name: "excluded-marketplace" });
  writeJson(root, ".app.json", { apps: { private: { id: "asdk_app_SYNTHETIC" } } });
  writeFileSync(join(root, "LICENSE"), "Synthetic license.\n");
  writeFileSync(join(root, "package.json"), "{}");
  writeFileSync(join(root, "README.md"), "Development documentation");
  writeFileSync(join(root, "skills/noxinfluencer-mcp/.gitkeep"), "");
  writeFileSync(join(root, "skills/influencer-marketing-manager/.gitkeep"), "");
  const original = readFileSync(join(root, ".codex-plugin/plugin.json"));
  const result = await packageForChatgpt({ root });
  assert.match(result.path, /noxinfluencer-chatgpt-0\.1\.0-[a-f0-9]{12}\.zip$/);
  const archive = readFileSync(result.path);
  const files = unzip(archive);
  assert.deepEqual([...files.keys()].sort(), [".codex-plugin/plugin.json", ".mcp.json", "LICENSE", "assets/icon.png", "assets/logo.png", "mcp.json", "plugin.json", "skills/influencer-marketing-manager/SKILL.md", "skills/noxinfluencer-mcp/SKILL.md", "skills/noxinfluencer-mcp/references/guide.md", "skills/noxinfluencer-mcp/references/risk-confirmation.md", "skills/noxinfluencer-mcp/scripts/helper.mjs"]);
  const portable = JSON.parse(files.get("plugin.json"));
  assert.equal(portable.$schema, "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json");
  for (const key of ["skills", "mcpServers", "apps", "interface"]) assert.ok(!Object.hasOwn(portable, key));
  assert.deepEqual(portable.extensions["com.openai"].interface, JSON.parse(original).interface);
  const mcp = JSON.parse(files.get("mcp.json"));
  assert.equal(mcp.$schema, "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json");
  assert.deepEqual(mcp.mcpServers.noxinfluencer, {
    type: "streamable-http", url: "https://skill.noxinfluencer.com/mcp",
    extensions: { "com.openai": { auth: release.auth } },
  });
  assert.deepEqual(files.get("assets/icon.png"), readFileSync(join(root, "assets/icon.png")));
  assert.deepEqual(files.get(".codex-plugin/plugin.json"), original);
  assert.deepEqual(readFileSync(join(root, ".codex-plugin/plugin.json")), original);
  const digest = createHash("sha256").update(archive).digest("hex");
  assert.equal(result.sha256, digest);
  assert.ok(readFileSync(result.path + ".sha256", "utf8").startsWith(digest));
  assert.equal(JSON.parse(readFileSync(result.path + ".files.json", "utf8")).length, files.size);
  assert.equal(result.reviewPending, true); // Review materials are not required to build a ZIP.
  const second = await packageForChatgpt({ root });
  assert.equal(second.sha256, digest);
  assert.equal(readdirSync(join(root, "dist")).length, 3);
});

test("missing metadata is reported together and produces no misleading ZIP", async (t) => {
  const root = fixture(t);
  changeManifest(root, (manifest) => {
    manifest.interface.shortDescription = "x".repeat(31);
    manifest.interface.category = "Marketing";
    delete manifest.interface.supportURL;
  });
  const result = inspectChatgptPackage(root);
  for (const field of ["shortDescription", "category", "supportURL"]) assert.ok(result.issues.some((issue) => issue.includes(field)));
  await assert.rejects(packageForChatgpt({ root }), /ChatGPT 打包检查未通过/);
  assert.equal(existsSync(join(root, "dist")), false);
});

test("failed validation preserves the previous ZIP and sidecars", async (t) => {
  const root = fixture(t);
  const result = await packageForChatgpt({ root });
  const before = readFileSync(result.path);
  changeManifest(root, (manifest) => { delete manifest.interface.privacyPolicyURL; });
  await assert.rejects(packageForChatgpt({ root }), /privacyPolicyURL/);
  assert.deepEqual(readFileSync(result.path), before);
  assert.equal(readdirSync(join(root, "dist")).length, 3);
});

test("verified production MCP URL works", (t) => {
  const root = fixture(t);
  assert.deepEqual(inspectChatgptPackage(root).issues, []);
});

test("known test and private MCP endpoints cannot enter a public release", (t) => {
  const root = fixture(t);
  for (const url of ["https://skilltest.noxinfluencer.com/mcp", "https://192.168.1.2/mcp", "https://localhost/mcp"]) {
    writeJson(root, ".mcp.json", { mcpServers: { noxinfluencer: { url } } });
    assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("公开生产地址")));
  }
});

test("empty and overly nested MCP Skill deliveries are rejected", (t) => {
  const root = fixture(t);
  const body = readFileSync(join(root, "skills/noxinfluencer-mcp/SKILL.md"));
  rmSync(join(root, "skills/noxinfluencer-mcp/SKILL.md"));
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("尚未完整交付")));
  mkdirSync(join(root, "skills/noxinfluencer-mcp/nested"));
  writeFileSync(join(root, "skills/noxinfluencer-mcp/nested/SKILL.md"), body);
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("不能再套分组目录")));
});

test("malformed YAML is rejected instead of treating text lines as valid YAML", (t) => {
  const root = fixture(t);
  writeFileSync(join(root, "skills/noxinfluencer-mcp/SKILL.md"), "---\nname: [unclosed\ndescription: broken\n---\nBody\n");
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("YAML 无效")));
});

test("missing Skill references are caught against the actual package", (t) => {
  const root = fixture(t);
  rmSync(join(root, "skills/noxinfluencer-mcp/references/guide.md"));
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("Markdown 引用未包含")));
});

test("declared images must be safe paths and have matching file formats", (t) => {
  const root = fixture(t);
  changeManifest(root, (manifest) => { manifest.interface.logo = "./assets/../../outside.png"; });
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.startsWith("interface.logo:")));
  changeManifest(root, m => { m.interface.logo = "./assets/icon.png"; });
  assert.match(inspectChatgptPackage(root).issues.join(), /256/);
  cpSync(join(root, "assets/icon.png"), join(root, "assets/icon.svg"));
  changeManifest(root, (manifest) => { manifest.interface.logo = "./assets/icon.svg"; });
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("格式不匹配")));
});

test("runtime directory junctions cannot pull files from outside the plugin", (t) => {
  const root = fixture(t);
  const outside = mkdtempSync(join(realpathSync.native(tmpdir()), "nox-external-asset-"));
  t.after(() => rmSync(outside, { recursive: true, force: true }));
  symlinkSync(outside, join(root, "assets/external"), process.platform === "win32" ? "junction" : "dir");
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("符号链接或目录联接")));
});

test("credentials and lifecycle hooks are rejected in public-package metadata", (t) => {
  const root = fixture(t);
  changeManifest(root, (manifest) => {
    manifest.hooks = "./hooks/hooks.json";
    manifest.extensions = { "com.openai": { review: { test_credentials: "SYNTHETIC_TEST_VALUE" } } };
  });
  const issues = inspectChatgptPackage(root).issues;
  assert.ok(issues.some((issue) => issue.startsWith("hooks:")));
  assert.ok(issues.some((issue) => issue.includes("test_credentials")));
});

test("fixed authentication headers and Codex development versions are rejected", (t) => {
  const root = fixture(t);
  writeJson(root, ".mcp.json", { mcpServers: { noxinfluencer: { url: "https://skill.noxinfluencer.com/mcp", headers: { Authorization: "SYNTHETIC_TEST_VALUE" } } } });
  changeManifest(root, (manifest) => { manifest.version = "0.1.0+codex.local-123"; });
  const issues = inspectChatgptPackage(root).issues;
  assert.ok(issues.some((issue) => issue.includes("固定认证请求头")));
  assert.ok(issues.some((issue) => issue.includes("cachebuster")));
});

test("output directory junction cannot redirect package writes", async (t) => {
  const root = fixture(t);
  const outside = mkdtempSync(join(realpathSync.native(tmpdir()), "nox-external-output-"));
  t.after(() => rmSync(outside, { recursive: true, force: true }));
  symlinkSync(outside, join(root, "dist"), process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(packageForChatgpt({ root }), /不能是符号链接/);
  assert.deepEqual(readdirSync(outside), []);
});

test("portable metadata is merged into the archive without editing source manifests", async (t) => {
  const root = fixture(t);
  const outputDirectory = mkdtempSync(join(realpathSync.native(tmpdir()), "nox-chatgpt-destination-"));
  t.after(() => rmSync(outputDirectory, { recursive: true, force: true }));
  writeJson(root, ".mcp.json", { mcpServers: { noxinfluencer: { type: "http", url: "https://skill.noxinfluencer.com/mcp", oauth_resource: "https://skill.noxinfluencer.com/mcp" } } });
  changeManifest(root, (manifest) => {
    manifest.extensions = { "com.openai": { review: { prompts: ["Review the campaign workflow."] } } };
  });
  const originalManifest = readFileSync(join(root, ".codex-plugin/plugin.json"));
  const originalMcp = readFileSync(join(root, ".mcp.json"));
  const portableMetadata = {
    interface: { longDescription: "Verified replacement description.", supportURL: "https://www.noxinfluencer.com/help/" },
    review: { test_cases: { positive: [{ description: "Check balance", prompt: "How much is left?", tools_triggered: "quota", expected_behavior: "Report the returned balance." }], negative: [{ description: "No transfer", prompt: "Send cash." }] } },
    publication: { release_notes: "Synthetic release notes." },
  };
  const originalMetadata = structuredClone(portableMetadata);
  const plan = inspectChatgptPackage(root, { portableMetadata });
  assert.deepEqual(plan.issues, []);
  assert.equal(existsSync(join(root, "dist")), false);
  const result = await packageForChatgpt({ root, portableMetadata, outputDirectory });
  assert.ok(result.path.startsWith(outputDirectory));
  const files = unzip(readFileSync(result.path));
  const portable = JSON.parse(files.get("plugin.json"));
  const legacy = JSON.parse(files.get(".codex-plugin/plugin.json"));
  const openai = portable.extensions["com.openai"];
  assert.equal(openai.interface.longDescription, portableMetadata.interface.longDescription);
  assert.equal(openai.interface.supportURL, portableMetadata.interface.supportURL);
  assert.equal(openai.interface.displayName, "NoxInfluencer");
  assert.deepEqual(openai.interface, legacy.interface);
  assert.deepEqual(openai.review.test_cases, portableMetadata.review.test_cases);
  assert.deepEqual(openai.review.prompts, ["Review the campaign workflow."]);
  assert.deepEqual(openai.review, legacy.extensions["com.openai"].review);
  assert.deepEqual(openai.publication, portableMetadata.publication);
  const server = JSON.parse(files.get("mcp.json")).mcpServers.noxinfluencer;
  assert.deepEqual(server.extensions["com.openai"].auth, release.auth);
  assert.equal(server.extensions["com.openai"].auth.resource, server.url);
  assert.ok(!Object.hasOwn(server, "oauth_resource"));
  assert.ok(!Object.hasOwn(server.extensions["com.openai"], "review"));
  assert.deepEqual(JSON.parse(files.get(".mcp.json")).mcpServers.noxinfluencer.extensions, server.extensions);
  assert.deepEqual(readFileSync(join(root, ".codex-plugin/plugin.json")), originalManifest);
  assert.deepEqual(readFileSync(join(root, ".mcp.json")), originalMcp);
  assert.deepEqual(portableMetadata, originalMetadata);
  assert.equal(existsSync(join(root, "dist")), false);
});

test("non-null app declarations in every source overlay are rejected instead of discarded", (t) => {
  const root = fixture(t);
  for (const path of ["plugin.json", ".codex-plugin/plugin.json", ".plugin/plugin.json", ".workbuddy-plugin/plugin.json", ".grok-plugin/plugin.json", ".cursor-plugin/plugin.json"]) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    const previous = existsSync(join(root, path)) ? readFileSync(join(root, path)) : null;
    for (const apps of [false, "", [], {}]) {
      const value = previous ? JSON.parse(previous) : { name: "noxinfluencer" };
      value.extensions = { "com.openai": { apps } };
      writeJson(root, path, value);
      assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.startsWith(`${path}.extensions.com.openai.apps:`)), `${path} must reject ${JSON.stringify(apps)}`);
    }
    const value = previous ? JSON.parse(previous) : { name: "noxinfluencer" };
    value.apps = {};
    writeJson(root, path, value);
    assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.startsWith(`${path}.apps:`)));
    value.apps = null;
    writeJson(root, path, value);
    assert.ok(!inspectChatgptPackage(root).issues.some((issue) => issue.startsWith(`${path}.apps:`)));
    if (previous) writeFileSync(join(root, path), previous);
    else rmSync(join(root, path));
  }
});

test("credentials cannot enter via metadata overrides or bundled secret files", async (t) => {
  const root = fixture(t);
  const portableMetadata = { review: { test_credentials: "SYNTHETIC_SECRET_NOT_FOR_UPLOAD" } };
  await assert.rejects(packageForChatgpt({ root, portableMetadata }), /test_credentials/);
  assert.equal(existsSync(join(root, "dist")), false);
  writeFileSync(join(root, ".env"), "SYNTHETIC_SECRET_NOT_FOR_UPLOAD");
  const result = await packageForChatgpt({ root });
  const files = unzip(readFileSync(result.path));
  assert.ok(!files.has(".env"));
  for (const data of files.values()) assert.ok(!data.includes(Buffer.from("SYNTHETIC_SECRET_NOT_FOR_UPLOAD")));
  writeFileSync(join(root, "skills/noxinfluencer-mcp/.env"), "SYNTHETIC_SECRET_NOT_FOR_UPLOAD");
  await assert.rejects(packageForChatgpt({ root }), /密钥文件/);
});

test("portable metadata types and placeholder Skill references are checked before writing", (t) => {
  const root = fixture(t);
  assert.ok(inspectChatgptPackage(root, { portableMetadata: { publication: [] } }).issues.some((issue) => issue.includes("portableMetadata.publication")));
  assert.ok(inspectChatgptPackage(root, { portableMetadata: { apps: {} } }).issues.some((issue) => issue.includes("portableMetadata.apps")));
  writeFileSync(join(root, "skills/noxinfluencer-mcp/references/guide.md"), "Read `{baseDir}/references/missing.md`.\n");
  assert.ok(inspectChatgptPackage(root).issues.some((issue) => issue.includes("Skill 资源引用未包含")));
});

test("real archive uses one release config, two Skills and the complete public tool index", async t => {
  const outputDirectory = mkdtempSync(join(realpathSync.native(tmpdir()), "nox-release-"));
  t.after(() => rmSync(outputDirectory, { recursive: true, force: true }));
  const result = await packageForChatgpt({ outputDirectory });
  const files = unzip(readFileSync(result.path));
  const metadata = readConfig("./metadata.json");
  const manifest = JSON.parse(files.get("plugin.json"));
  const fallback = JSON.parse(files.get(".codex-plugin/plugin.json"));
  const ext = manifest.extensions["com.openai"];
  assert.equal(manifest.version, release.version);
  assert.equal(fallback.version, release.version);
  assert.deepEqual(ext.interface, fallback.interface);
  assert.deepEqual(ext.review, metadata.review);
  assert.deepEqual(ext.publication, metadata.publication);
  assert.deepEqual(ext.interface.defaultPrompt, metadata.interface.defaultPrompt);
  assert.equal(ext.interface.logo, "./assets/logo.png");
  assert.equal(ext.interface.composerIcon, "./assets/icon.png");
  assert.deepEqual([...files.keys()].filter(name => name.endsWith("/SKILL.md")).sort(),
    ["skills/influencer-marketing-manager/SKILL.md", "skills/noxinfluencer-mcp/SKILL.md"]);
  for (const path of ["mcp.json", ".mcp.json"]) {
    const server = JSON.parse(files.get(path)).mcpServers.noxinfluencer;
    assert.equal(server.url, release.url);
    assert.equal(server.extensions["com.openai"].auth.resource, "https://skill.noxinfluencer.com/mcp");
    if (path === ".mcp.json") assert.equal(server.oauth_resource, server.extensions["com.openai"].auth.resource);
    assert.deepEqual(server.extensions["com.openai"].auth, release.auth);
  }
  const reference = name => files.get("skills/noxinfluencer-mcp/references/" + name + ".md").toString();
  const index = reference("tool-list");
  const names = [...index.matchAll(/^- `([^ `]+)`$/gm)].map(m => m[1]);
  assert.deepEqual(new Set(names), publicNames);
  for (const [path, bytes] of files) {
    if (/^skills\/noxinfluencer-mcp\/references\/tool-(list|parameters-.*)\.md$/.test(path)) {
      assert.deepEqual(bytes, readFileSync(join(pluginRoot, path)), path);
    }
  }
  assert.ok(names.includes("campaign2_discovery_action_result"));
  assert.match(reference("tool-parameters-dispute-feedback"), /Send a reply to your existing/);
  assert.equal(names.length, publicNames.size);
  assert.ok(index.includes("This build contains " + publicNames.size + " catalogued tools."));
  assert.ok(names.includes("create_email_task"));
  assert.ok(names.includes("add_brand_monitor"));
  assert.match(reference("tool-parameters-creator-discovery"), /products_video_view_exclude_extreme/);
  assert.match(reference("tool-parameters-creator-analysis"), /include_shop/);
  assert.match(reference("tool-parameters-quota-pricing"), /limitation_reason/);
  assert.doesNotMatch(reference("tool-parameters-quota-pricing"), /billing action|claim_eligible|trial_claimed/);
  assert.ok(![...files.keys()].some(name => /marketplace|node_modules|\.app\.json|\.cursor-plugin|\.workbuddy-plugin/.test(name)));
  assert.deepEqual(inspectReview(ext, publicNames).errors, []);
  assert.equal(result.reviewPending, !metadata.review.demo_recording_url);
});

test("OAuth resource is required and must match the exact production MCP URL", () => {
  for (const resource of [undefined, "", "https://skill.noxinfluencer.com", release.url + "/", "https://example.com/mcp", release.url]) {
    const auth = { ...release.auth, resource };
    if (resource === undefined) delete auth.resource;
    const issues = [];
    validateAuth(auth, field => issues.push(field));
    assert.deepEqual(issues, resource === release.url ? [] : ["MCP.auth.resource"], String(resource));
  }
});

test("missing, insecure or mismatched DCR settings cannot pass validation", () => {
  for (const key of ["authorizationUrl", "registrationUrl", "tokenUrl"]) {
    for (const bad of [undefined, "http://www.noxinfluencer.com/oauth", "https://other.invalid/oauth"]) {
      const auth = { ...release.auth, [key]: bad };
      const issues = [];
      validateAuth(auth, field => issues.push(field));
      assert.ok(issues.includes("MCP.auth." + key));
    }
  }
});

test("conflicting source authentication is rejected before conversion", t => {
  const root = fixture(t);
  const server = { url: release.url, extensions: { "com.openai": { auth: { type: "none" } } } };
  writeJson(root, ".mcp.json", { mcpServers: { noxinfluencer: server } });
  assert.match(inspectChatgptPackage(root).issues.join(), /MCP.auth/);
});

test("strict review requires real case fields, an HTTPS recording and release notes", async t => {
  const root = fixture(t);
  const incomplete = { review: { test_cases: { positive: Array(5).fill({}), negative: Array(3).fill({}) },
    demo_recording_url: "not-a-url" } };
  const bad = inspectChatgptPackage(root, { portableMetadata: incomplete, strict: true });
  assert.equal(bad.reviewPending, true);
  for (const field of ["demo_recording_url", "release_notes", ".description", ".prompt", "tools_triggered", "expected_behavior"]) {
    assert.ok(bad.issues.some(message => message.includes(field)), field);
  }
  await assert.rejects(packageForChatgpt({ root, strict: true }), /demo_recording_url/);
  assert.equal(existsSync(join(root, "dist")), false);
  const metadata = readConfig("./metadata.json");
  metadata.review.demo_recording_url = "https://www.noxinfluencer.com/synthetic-test-video";
  const ready = inspectChatgptPackage(root, { portableMetadata: metadata, strict: true });
  assert.deepEqual(ready.issues, []);
  assert.equal(ready.reviewPending, false);
  metadata.review.test_cases.positive[0].tools_triggered = "missing_tool";
  assert.match(inspectReview(metadata, publicNames).errors.join(), /tools_triggered/);
  metadata.review.test_cases.positive = "12345";
  assert.match(inspectReview(metadata, publicNames).errors.join(), /positive/);
});

test("missing manager, unexpected Skill, and nonpublic file contents fail inspection", t => {
  const root = fixture(t);
  rmSync(join(root, "skills/influencer-marketing-manager/SKILL.md"));
  mkdirSync(join(root, "skills/extra"));
  writeFileSync(join(root, "skills/extra/SKILL.md"), "---\nname: extra\ndescription: Test\n---\nOther\n");
  writeFileSync(join(root, "skills/noxinfluencer-mcp/references/notes.md"), "client_secret=" + "X".repeat(24));
  const errors = inspectChatgptPackage(root).issues.join();
  assert.match(errors, /influencer-marketing-manager/);
  assert.match(errors, /未声明的 Skill/);
  assert.match(errors, /Non-public content/);
});

test("archive verification rejects altered bytes and preserves earlier output", async t => {
  const root = fixture(t);
  const before = await packageForChatgpt({ root });
  const plan = inspectChatgptPackage(root);
  plan.entries[0].data = Buffer.from("altered");
  assert.throws(() => verifyArchive(readFileSync(before.path), plan), /不一致/);
  writeFileSync(before.path + ".sha256", "existing content");
  await assert.rejects(packageForChatgpt({ root }), /拒绝覆盖/);
  assert.equal(readFileSync(before.path + ".sha256", "utf8"), "existing content");
  changeManifest(root, m => { m.interface.shortDescription = "Find creators"; });
  const after = await packageForChatgpt({ root });
  assert.notEqual(before.path, after.path);
  assert.equal(createHash("sha256").update(readFileSync(before.path)).digest("hex"), before.sha256);
});

test("the five review examples fit the channel's input schemas without calling account tools", () => {
  const baseline = readConfig("../../v2/source/noxinfluencer/snapshots/mcp-tools.json");
  const metadata = readConfig("./metadata.json");
  const ajv = new Ajv2020({ strict: false, validateFormats: false });
  const examples = [
    ["campaign2_plan_list", { page_num: 1, page_size: 10 }],
    ["campaign2_plan_list", { page_num: 2, page_size: 10 }],
    ["campaign2_plan_list", { page_num: 1, page_size: 10, keyword: "ChatGPT Review", invite_status: 5 }],
    ["creator_search", { platform: "youtube", keywords: ["skincare"], page_num: 1, page_size: 5 }],
    ["quota", {}],
  ];
  const { positive, negative } = metadata.review.test_cases;
  assert.equal(negative.length, 3);
  assert.deepEqual(positive.map(row => row.tools_triggered), examples.map(([name]) => name));
  for (const [name, args] of examples) {
    const { input_schema } = baseline.items.find(tool => tool.name === name);
    assert.ok(ajv.validate(input_schema, args), name + " " + ajv.errorsText());
  }
});

test("review validation rejects malformed URLs, repeated prompts and unsafe metadata", t => {
  const metadata = readConfig("./metadata.json");
  const cases = metadata.review.test_cases;
  cases.negative[1].prompt = " " + cases.positive[0].prompt + " ";
  cases.positive[4].file_attachment_urls = ["https://localhost/fixture"];
  metadata.review.commerce = "false";
  metadata.review.demo_recording_url = "https://user:pw@www.noxinfluencer.com/video";
  const errors = inspectReview(metadata, publicNames).errors.join();
  for (const term of ["重复", "file_attachment_urls", "commerce", "demo_recording_url"]) assert.ok(errors.includes(term));
  const root = fixture(t);
  assert.match(inspectChatgptPackage(root, { portableMetadata: { review: { password: "test-only" } } }).issues.join(), /password/);
});
