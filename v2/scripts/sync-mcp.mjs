import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { parse, stringify } from 'yaml';
import { assertPublicFile, build, repositoryRoot } from './build.mjs';
import { createFileRecord, readDirectoryFileMap } from './lib/canonical-files.mjs';
import { commitContractUpdates } from './update-snapshot.mjs';

const exportScript = fileURLToPath(new URL('read-mcp-catalog.py', import.meta.url));
const json = data => Buffer.from(JSON.stringify(data, null, 2) + '\n');
const yaml = data => Buffer.from(stringify(data, { lineWidth: 0 }));

// Retain the server's original JSON number spelling (including 0.0) for schema hashes.
function parseCatalog(raw) {
  return JSON.parse(raw, (_key, value, context) =>
    typeof value === 'number' && JSON.stringify(value) !== context.source ? JSON.rawJSON(context.source) : value);
}

// Domain names are owned by the server. Workflow names select the Skill's business guidance.
function workflow({ domain, name }) {
  if (domain === 'creator_export') {
    if (['creator_audience', 'creator_content', 'creator_cooperation', 'creator_profile'].includes(name)) return 'creator-analysis';
    if (name === 'get_creator_contacts') return 'creator-contact';
    if (['list_exports', 'get_export', 'get_export_download'].includes(name)) return 'files-exports';
    return 'creator-discovery';
  }
  if (['dispute', 'feedback'].includes(domain)) return 'dispute-feedback';
  if (['quota', 'pricing'].includes(domain)) return 'quota-pricing';
  if (domain === 'campaign2') return 'marketing-plan';
  return domain.replaceAll('_', '-');
}

export function projectTool(tool) {
  const item = { ...tool, workflow: workflow(tool) };
  item.status = /currently unavailable through MCP/i.test(tool.description) ? 'unavailable' : 'supported';
  item.risk = tool.backend_risk === 'high' ? 'high_risk_write'
    : tool.read_only && tool.annotations.readOnlyHint ? 'read' : 'normal_write';
  if (item.risk === 'high_risk_write' && tool.input_schema.properties?.phase) {
    item.review_reference_contract = {
      human_confirmation_owner: 'host', single_attempt: true, subject_binding: 'authenticated_user',
      revalidate_snapshot: true, ttl_max_seconds: 300, phase_input: 'phase', token_output: 'data.confirmation_token',
    };
  }
  return item;
}

export function readCatalog(server) {
  // The upstream digest distinguishes JSON floats such as 1.0 from integers.
  const raw = execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    [exportScript, resolve(server)], { maxBuffer: 4 * 1024 * 1024, encoding: 'utf8', stdio: 'pipe' });
  return parseCatalog(raw).map(projectTool);
}

export function compareCatalog(actual, expected) {
  const local = new Map(actual.map(t => [t.name, t]));
  const remote = new Map(expected.map(t => [t.name, t]));
  if (local.size !== actual.length || remote.size !== expected.length) throw new Error('Duplicate MCP tool');
  const diff = [];
  for (const [name, tool] of remote) {
    const current = local.get(name);
    if (!current) diff.push('Missing: ' + name);
    else if (!isDeepStrictEqual(current, tool)) {
      const fields = new Set([...Object.keys(tool), ...Object.keys(current)]);
      diff.push(name + ': ' + [...fields].filter(k => !isDeepStrictEqual(tool[k], current[k])).join(', '));
    }
  }
  for (const name of local.keys()) if (!remote.has(name)) diff.push('Extra: ' + name);
  return diff;
}

export function syncMcp({ root = repositoryRoot, server, check = false }) {
  const files = readDirectoryFileMap(resolve(root, 'v2/source/noxinfluencer'));
  const versions = parse(files.get('versions.yaml').toString());
  const registry = parse(files.get('capabilities/registry.yaml').toString());
  const tools = parseCatalog(files.get('snapshots/mcp-tools.json'));
  const git = (...args) => execFileSync('git', ['-C', resolve(server), ...args], { encoding: 'utf8' }).trim();
  const revision = check ? null : git('rev-parse', 'HEAD');
  const items = readCatalog(server);
  if (check) {
    const diff = compareCatalog(tools.items, items);
    if (diff.length) throw new Error('MCP catalog differs from kol_claw:\n' + diff.join('\n'));
    build({ root, check: true });
    return items.length;
  }
  if (git('status', '--porcelain', '--untracked-files=all', '--', 'contracts/capabilities',
      'contracts/catalogs/noxinfluencer_skill_key.json')) throw new Error('Commit the backend contracts before recording their revision.');
  if (revision !== git('rev-parse', 'HEAD')) throw new Error('Backend changed while reading the catalog. Retry the sync.');
  const updates = new Map();
  versions.backend_version = revision;
  for (const id of ['mcp-tools', 'mcp-scopes', 'deployment', 'host-control']) {
    const path = 'snapshots/' + id + '.json';
    const snapshot = JSON.parse(files.get(path));
    if (id !== 'host-control') snapshot.backend_version = revision;
    if (id === 'mcp-tools') {
      snapshot.version = registry.registry_version;
      snapshot.items = items;
    }
    if (id === 'mcp-scopes') {
      snapshot.version = registry.registry_version;
      snapshot.items = [{ scope: items[0].scope, status: 'supported', surface: 'mcp' }];
    }
    if (id === 'host-control') {
      snapshot.source = 'v2/source/noxinfluencer/adapters/mcp/scripts/start-codex-oauth.ps1';
      snapshot.items.find(h => h.id === 'codex-mcp-login').scope = items[0].scope;
    }
    const bytes = json(snapshot);
    assertPublicFile(path, bytes);
    const entry = versions.snapshots.find(s => s.id === id);
    entry.sha256 = createFileRecord(path, bytes).sha256;
    if (!files.get(path).equals(bytes)) updates.set(path, bytes);
  }
  // New operations need reviewed registry bindings. Staging rejects missing or obsolete ones.
  for (const row of registry.workflows) {
    if (row.runtime === 'mcp' && row.status === 'supported') row.backend_version = revision;
  }
  for (const [path, data] of [['capabilities/registry.yaml', registry], ['versions.yaml', versions]]) {
    const bytes = yaml(data);
    if (!files.get(path).equals(bytes)) updates.set(path, bytes);
  }
  if (updates.size) commitContractUpdates(root, files, updates);
  else build({ root, check: true });
  return items.length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const check = args[0] === '--check';
    if (check) args.shift();
    if (args.length !== 1) throw new Error('Usage: node v2/scripts/sync-mcp.mjs [--check] <kol_claw/server>');
    const count = syncMcp({ server: args[0], check });
    console.log((check ? 'Verified ' : 'Synced ') + count + ' MCP contracts against kol_claw.');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
