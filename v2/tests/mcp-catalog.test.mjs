import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { loadContracts } from '../scripts/lib/contract-loader.mjs';
import { validateCapabilityRegistry } from '../scripts/lib/capability-registry.mjs';
import { compareCatalog, readCatalog } from '../scripts/sync-mcp.mjs';

const source = loadContracts();
const items = source.snapshots.get('mcp-tools').items;

test('saving invitation settings replaces a draft without adding a send or confirmation phase', () => {
  const save = items.find(t => t.name === 'campaign2_invitations_settings_save');
  const cli = source.snapshots.get('cli-schema').items.find(t => t.command === 'campaign invitations settings-save');
  assert.equal(cli.description, save.description);
  assert.match(save.description, /replaces the existing draft in that scope\. Omitted fields may be lost/);
  assert.match(save.description, /does not apply settings, enable automation, or send email/);
  assert.deepEqual(save.annotations, {
    readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true,
  });
  assert.equal(save.backend_risk, 'medium');
  assert.equal(save.risk, 'normal_write');
  assert.deepEqual(Object.keys(save.input_schema.properties).sort(), ['campaign_id', 'idempotency_key', 'settings', 'target']);
  assert.deepEqual([...save.input_schema.required].sort(), ['campaign_id', 'idempotency_key', 'settings']);
  assert.equal(save.input_schema.additionalProperties, false);
});

test('all public input and output schemas are valid and the latest workflow arguments are enforced', () => {
  const ajv = new Ajv2020({ strict: false, validateFormats: false });
  for (const tool of items) {
    for (const key of ['input_schema', 'output_schema']) {
      assert.ok(ajv.validateSchema(tool[key]), tool.name + '.' + key + ': ' + ajv.errorsText());
    }
  }
  const schema = name => ajv.compile(items.find(t => t.name === name).input_schema);
  const actionResult = schema('campaign2_discovery_action_result');
  const original = { campaign_id: '123', action: 'candidates_add', execution_key: 'sample-action-001' };
  assert.ok(actionResult(original));
  assert.ok(!actionResult({ ...original, action: 'invented_action' }));
  assert.ok(!actionResult({ ...original, execution_key: undefined }));
  const disputes = schema('list_creator_dispute_records');
  assert.ok(disputes({ creator_id: '123', page_num: 1, page_size: 50 }));
  assert.ok(!disputes({ creator_id: '123', page_num: 1, page_size: 51 }));
  const reply = schema('reply_feedback');
  assert.ok(reply({ feedback_id: '123', message: 'Follow-up', idempotency_key: 'sample-reply-001' }));
  assert.ok(!reply({ message: 'Follow-up', idempotency_key: 'sample-reply-001' }));
});

test('every catalog entry has an exact MCP binding or an explicit unavailability reason', () => {
  const { records, indexes } = validateCapabilityRegistry(source);
  const names = new Set();
  for (const row of records.values()) {
    if (row.runtime !== 'mcp' || row.status !== 'supported') continue;
    for (const p of row.primitives.filter(p => p.type === 'tool')) {
      names.add(p.name);
      const t = indexes.tools.get(p.name);
      assert.deepEqual(p.scope, ['noxinfluencer.agent.user']);
      assert.equal(row.id, t.workflow);
      assert.equal(row.risk, t.risk);
      if (p.role === 'execute' && t.backend_risk === 'high') {
        assert.equal(p.confirmation, p.name === 'delete_monitor_label' ? 'explicit_user' : 'server_ticket');
      }
    }
  }
  assert.deepEqual(names, new Set(items.filter(t => t.status === 'supported').map(t => t.name)));
  assert.equal(indexes.tools.get('get_message_thread').annotations.readOnlyHint, false);
  assert.equal(indexes.tools.get('get_message_thread').risk, 'normal_write');
  assert.equal(indexes.tools.get('campaign2_discovery_action_result').risk, 'read');
  for (const name of ['reply_feedback', 'submit_feedback', 'update_dispute']) {
    assert.equal(indexes.tools.get(name).status, 'supported');
    assert.ok(indexes.tools.get(name).input_schema.required.includes('idempotency_key'));
  }
});

test('coverage rejects dropped or duplicated tools, wrong scope and unbound confirmation', () => {
  const mutate = (change, expected) => {
    const clone = structuredClone(source);
    const tools = clone.snapshots.get('mcp-tools').items;
    const rows = clone.registry.workflows.filter(w => w.runtime === 'mcp');
    change(tools, rows);
    assert.throws(() => validateCapabilityRegistry(clone), expected);
  };
  mutate(tools => tools.push(tools[0]), /unique public MCP catalog/);
  mutate(tools => { tools[0].scope = 'other'; }, /scope/);
  mutate((_, rows) => rows.find(r => r.id === 'email' && r.capability === 'read').primitives.pop(), /coverage/);
  mutate((_, rows) => rows.find(r => r.id === 'email' && r.capability === 'confirmed-write').bindings.pop(),
    /confirmation_ticket binding/);
  mutate(tools => { delete tools.find(t => t.name === 'delete_product').input_schema.properties.confirmation_token; },
    /confirmation token/);
  mutate(tools => { delete tools.find(t => t.name === 'campaign2_plan_delete').input_schema.properties.confirmed; },
    /explicitly confirmed execution/);
});

test('catalog comparison reports per-tool field changes independently of source order', () => {
  assert.deepEqual(compareCatalog(items, [...items].reverse()), []);
  const changed = structuredClone(items);
  changed[0].output_schema = {};
  changed[1].annotations.openWorldHint = !changed[1].annotations.openWorldHint;
  changed[2].name = 'unexpected_tool';
  assert.deepEqual(compareCatalog(changed, items), [
    items[0].name + ': output_schema', items[1].name + ': annotations',
    'Missing: ' + items[2].name, 'Extra: unexpected_tool',
  ]);
  assert.throws(() => compareCatalog([...items, items[0]], items), /Duplicate/);
});

test('server import checks the public allowlist and never exports dispatch configuration', t => {
  const root = mkdtempSync(join(tmpdir(), 'nox-catalog-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'contracts/catalogs'), { recursive: true });
  mkdirSync(join(root, 'contracts/capabilities'));
  const row = {
    name: 'list_example', domain: 'email', internal_scope: 'example.read', risk_level: 'low',
    source_contract: 'contracts/capabilities/example.json',
    input_schema_sha256: createHash('sha256').update('{"properties":{},"type":"object"}').digest('hex'),
  };
  const catalog = { external_scope: 'noxinfluencer.agent.user', tools: [row] };
  const contract = {
    tool_name: row.name, title: 'List example', description: 'List examples.', risk_level: row.risk_level,
    permission_scope: row.internal_scope, read_only: true, input_schema: { type: 'object', properties: {} },
    output_schema: { type: 'object' }, api: { path: '/private' }, cli: { command: 'internal' },
  };
  function project() {
    writeFileSync(join(root, 'contracts/catalogs/noxinfluencer_skill_key.json'), JSON.stringify(catalog));
    writeFileSync(join(root, 'contracts/capabilities/example.json'), JSON.stringify(contract));
    return readCatalog(root);
  }
  const [tool] = project();
  assert.equal(tool.annotations.readOnlyHint, true);
  assert.equal(tool.risk, 'read');
  assert.doesNotMatch(JSON.stringify(tool), /private|internal"|"api"|"cli"/);
  contract.description = 'Currently unavailable through MCP.';
  assert.equal(project()[0].status, 'unavailable');
  contract.mcp_exposed = false;
  assert.throws(project, /Public contract mismatch/);
  contract.mcp_exposed = true;
  contract.input_schema.required = ['wrong'];
  assert.throws(project, /Public contract mismatch/);
  row.source_contract = '../other.json';
  assert.throws(project, /Invalid public tool entry/);
});
