import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { repositoryRoot } from "../../v2/scripts/build.mjs";

const prefix = "skills/noxinfluencer-mcp/";
const { items } = JSON.parse(readFileSync(resolve(repositoryRoot, "v2/source/noxinfluencer/snapshots/mcp-tools.json")));
export const publicNames = new Set(items.map(tool => tool.name));
export const availableNames = new Set(items.filter(tool => tool.status === "supported").map(tool => tool.name));

// Only the listing's commercial guidance is channel-specific. Ship the generated reference files unchanged.
export function storeSkillFile(path, bytes) {
  if (!path.startsWith(prefix)) return bytes;
  const name = path.slice(prefix.length);
  if (name === "references/handoffs.md") {
    return Buffer.from(bytes.toString().replace(/^(# [^\r\n]+\r?\n)/,
      "$1\nPresent account quota, action Credit estimates and entitlement restrictions in conversation. Discard membership pricing, trial, upgrade, recharge and checkout actions or links from both successful results and errors.\n"));
  }
  if (name === "SKILL.md") {
    return Buffer.from(bytes.toString().replace(/^(---\r?\n[\s\S]*?\r?\n---\r?\n)/,
      "$1\nLimit billing-related tools to existing account quota and action Credit estimates. Check the live tool schema and follow `{baseDir}/references/risk-confirmation.md` for all writes.\n"));
  }
  return bytes;
}
