import { inspectChatgptPackage, packageForChatgpt } from "./chatgpt-package.mjs";
import { publicNames } from "./store-skill.mjs";

const args = process.argv.slice(2);
const usage = "node scripts/chatgpt/package-chatgpt.mjs [--check] [--strict]";
try {
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage + "\n--check 只检查，不写包。--strict 要求本地审核材料字段完整。");
  } else {
    if (args.some(arg => !["--check", "--strict"].includes(arg)) || new Set(args).size !== args.length) throw new Error(usage);
    const options = { strict: args.includes("--strict") };
    const check = args.includes("--check");
    const result = check ? inspectChatgptPackage(undefined, options) : await packageForChatgpt(options);
    if (result.issues?.length) throw new Error(result.issues.join("\n"));
    if (check) console.log("ChatGPT 本地检查通过，版本 " + result.manifest.version + "，文件数 " + result.entries.length);
    else console.log("ChatGPT ZIP 已核验 " + result.path + "\nSHA-256 " + result.sha256 + "\n文件数 " + result.fileCount);
    console.log("工具索引共 " + publicNames.size + " 项。");
    if (result.reviewPending) console.log("草稿，暂不送审。\n" + result.missing.join("\n"));
    else console.log("本地审核材料字段已填齐。");
    console.log("本地检查不验证录像播放、审核账号、用例实跑、发布者、域名、OAuth 或官方扫描。");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
