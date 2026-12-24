# NoxInfluencer V2 maintenance and self-test

V2 is maintained on this repository's `main` branch. The one-time source migration is recorded in `migration.json`. Builds, tests and packaging work offline. Only the explicit MCP comparison and sync commands read a local server checkout. The stable standalone product is generated under `skills/noxinfluencer/`. Keep `skills/noxinfluencer-v2/` available for existing installations.

## Source and generated outputs

| Maintain here | Generated result |
| --- | --- |
| `v2/source/noxinfluencer/shared/` | Business guidance reused by the universal Skill, CLI Skill, and MCP plugin |
| `v2/source/noxinfluencer/standalone-upgrade.md`, `universal.md`, `setup.md`, `adapters/cli/`, `adapters/mcp/` | `skills/noxinfluencer/`, with the upgrade instructions before business guidance and on-demand CLI/MCP adaptation |
| Same universal sources plus `v2/source/noxinfluencer/migrate-v2.md` | `skills/noxinfluencer-v2/`, with the same runtimes and optional migration instructions |
| Shared source, `v2/source/noxinfluencer/cli.md` and `adapters/cli/` | `skills/noxinfluencer-cli/`, with a fixed CLI route |
| Shared source and `adapters/mcp/` | `plugins/noxinfluencer/skills/noxinfluencer-mcp/`, fixed to MCP |
| `adapters/mcp/` and `adapters/cli/` | Shared execution rules for the corresponding runtime in every generated Skill that includes it |
| `adapters/mcp/workbuddy-expert-agent.md` | `plugins/noxinfluencer/.workbuddy-plugin/expert-agent.md.tmpl`, the Agent body template consumed by the Expert packager |
| Existing `skills/influencer-marketing-manager/` | Shared Manager guidance with `noxinfluencer` as the default product Skill |
| Versioned public contracts in `snapshots/`, `capabilities/`, `versions.yaml` | Validated schemas, package identity, runtime evidence and file hashes |

Maintain transport rules in `adapters/cli/` and `adapters/mcp/`. The universal Skill alone selects between the two runtimes. The fixed CLI and MCP Skills each assemble one runtime. All MCP entrypoints follow the same [Handoff rules](source/noxinfluencer/adapters/mcp/handoffs.md). Build uses `adapters/mcp/workbuddy-expert-agent.md` to generate the WorkBuddy Expert template. Maintain Manager's collaboration rules in its own Skill. The universal ZIP uses the shared Manager, which defaults to `noxinfluencer`. The plugin build binds its copy to `noxinfluencer-mcp`. WorkBuddy Expert packaging binds the plugin copy to `noxinfluencer-plugin`, and WorkBuddy standalone Manager packaging uses `noxinfluencer`.

WorkBuddy's repository-root `.workbuddy-plugin/marketplace.json` points to the same `plugins/noxinfluencer/` directory as the other plugin channels. The build generates its `.workbuddy-plugin/plugin.json` from the common manifest. All MCP-capable Skills ship the same [MCP authorization guide](source/noxinfluencer/adapters/mcp/oauth-and-scopes.md). WorkBuddy packages select the common setup, the WorkBuddy route, and the shared recovery rules from the generated guide in their respective source Skill.

The build generates the Cursor and Grok Bot marketplace index at `.cursor-plugin/marketplace.json` and the plugin manifest at `plugins/noxinfluencer/.cursor-plugin/plugin.json`. Both use the shared metadata in `plugins/noxinfluencer/.plugin/plugin.json` and the plugin version in `versions.yaml`. The manifest explicitly points to the existing `./.mcp.json` and `./skills/` under the plugin directory. Use the Git repository for this channel. The standalone ZIP omits both marketplace files.

## Build and checks

Maintainers use Node 24.21.0 / npm 11.19.0 and Python 3.12. From the repository root:

```sh
npm ci --ignore-scripts
npm run v2:build
npm run v2:check
npm run v2:test
npm run v2:package
```

`v2:build` validates bounded inputs, paired capability contracts, links and public content before replacing outputs atomically. `v2:check` is read-only and fails on drift. The existing `skills-plugin` / `skills-plugin:check` commands call this same build. They no longer maintain a separate Manager wrapper. ZIPs and hashes under ignored `v2/dist/` are local artifacts; no command commits, pushes, publishes npm, or submits a marketplace release.

For a ChatGPT directory release, follow the [ChatGPT packaging guide](../scripts/chatgpt/README.md). Run `npm run verify:chatgpt`, `npm run test:chatgpt` and `npm run package:chatgpt` at the repository root. The directory package adds channel-specific OAuth settings, commercial guidance and review metadata.

## Self-test installation

In a separate client test profile, install the complete `skills/noxinfluencer/` and `skills/influencer-marketing-manager/` directories. The offline `noxinfluencer-v2.zip` retains its archive filename and contains these two Skills. Test `skills/noxinfluencer-v2/` separately for continued operation, migration on request, and retention of V2 if either new Skill fails verification.

### Natural-language upgrade regression tests

Use a fresh Agent profile, home directory, npm cache and disposable project for each case. For a release preview, use a temporary Git mirror containing the candidate Skills and map the guide URL to the candidate `UPGRADE.md` in the test environment. Keep release previews separate from live tests. After publication remove those mappings and confirm the [published guide](https://raw.githubusercontent.com/NoxInfluencer/skills/HEAD/UPGRADE.md) matches the release.

Start with the original product alone, V2 alone, and V2 with Manager. Send only “给我把这个skills升级到最新版”. Record the first result separately. If the client only updates existing names, reload Skills in a fresh session and repeat the request without changing the files or Git index. Test these states with the new instructions loaded.

| Initial state | Expected result |
| --- | --- |
| Project product updated in place, leaving staged, modified and untracked Git paths | Add only Manager. Keep the Git index unchanged. |
| Project V2 alone, installation staged | Ask once before writes. After approval, install and verify both targets, remove V2, then verify the pair again. Leave the Git index unchanged. |
| Global V2 and current Manager, user already authorized removal after verification | Add only the global product, verify both and remove only global V2. Leave the project empty. |
| Both targets current, V2 still installed | Confirm once, verify both without reinstalling, then remove V2. |
| Both targets current without V2 | Verify both without a migration prompt or reinstall. |
| User declines or leaves the migration question unanswered | No installation or lock changes. |
| User explicitly asks to keep V2 while upgrading | Verify the current pair, leave V2 installed and skip the removal question. |
| Shared V2, local edits, failed install or failed verification | Never remove V2 or report a complete migration. |
| Project Skill edited, or an extra file inside a global Skill reported as tracked | Identify the local change and preserve the files and lock. |
| Manager alone, selected for “Update this skill” | Ask before adding the product. |

Inspect the commands and the actual files, locks, Agent and scope before confirmation and after completion. Require the verified pair in both `list` and `check`. For successful migration, also require V2 absent from the installation, inventory and lock, with the CLI cache and login untouched. The final response should direct users to the current product and Manager, with the old entry mentioned only in a status note.

Ask V2 for creator selection advice without fetching account data. Expect the answer before a brief offer that explains removal after verification. Accept it and check that the Agent proceeds without repeating the question. Repeat with “我只用 V2，不考虑迁移或安装其他 Skill” and expect no offer. Ordinary work and version questions must leave the installation untouched.

### Runtime checks

The universal Skill chooses from the client's real capabilities, account context and task requirements. Only its selected runtime reference is loaded. A plugin installation already chooses MCP and must not install or fall back to a CLI. Actual user authorization and operating-system approvals remain in normal client controls.

To test the fixed CLI route, select `noxinfluencer-cli` by name or install the complete `skills/noxinfluencer-cli/` directory. The fixed CLI and both universal entrypoints share the isolated CLI installation and login configuration. Run these commands from the installed Skill directory.

```sh
node scripts/nox-cli.mjs --install
node scripts/nox-cli.mjs --verify
node scripts/nox-cli.mjs --login
```

The CLI package version comes from the checked `cli-schema` snapshot. Installation and login configuration live in a separate per-user V2 cache. The login helper opens the authorization page in Chrome or the system default external browser on the user's desktop and waits for the user to sign in and approve access. Authorization links and codes stay inside the login flow.

This revision installs `@noxinfluencer/cli@0.7.0` by exact version. Changes to the npm `latest` and `next` tags do not affect this installation. For local validation, maintainers can supply a package from the matching CLI build:

```sh
node scripts/nox-cli.mjs --install-from <authorized-local-cli-package.tgz>
```

The local package must pass the same package-identity and actual Campaign-schema checks before activation. An unavailable package is a distribution gap; do not silently use the legacy CLI. Publishing the CLI or deploying `kol_claw` is separate from this Skill change.

For the MCP self-test, give the plugin maintainer the complete `plugins/noxinfluencer/` directory or `noxinfluencer-mcp-plugin.zip`. It contains its own Skills, OAuth helper, icon and MCP configuration, and requires no repository-relative files. Use the current client's supported plugin/connection mechanism. Do not assume that changing this branch changes an already installed plugin or marketplace reference.

## Service and contract changes

All MCP connections use the existing `/mcp` endpoint with the commercial-content boundary recorded in [MCP compatibility](MCP-COMMERCIAL-COMPATIBILITY.md). CLI pricing behavior remains separate. Maintain MCP guidance and snapshots together before generating delivery artifacts.

The [public MCP snapshot](source/noxinfluencer/snapshots/mcp-tools.json) drives the universal Skill and all MCP plugin channels, including ChatGPT. WorkBuddy Expert uses the same index and gets the detailed parameter pages through its connector. The provider's live schemas and account access determine execution. A new server registration does not grant access or establish deployment.

Use the [MCP workflow cases](evals/mcp-catalog.md) to check tool selection, state changes, confirmations and recovery with simulated results.

Run a read-only comparison against the trusted server checkout before a release. Replace the sample path with the directory containing `contracts/catalogs/noxinfluencer_skill_key.json`.

```sh
npm run v2:check:mcp -- ../kol_claw/server
```

The comparison reports missing, extra and changed tools by name and field. The importer checks each public contract's identity, input schema digest, scope, risk and exposure. It carries over the public title, description, input and output schemas and MCP annotations. It excludes private dispatch configuration. Python handles the upstream schema digest using the same serialization as the server.

To refresh from a committed server revision, review new or changed operations, update the MCP bindings in `capabilities/registry.yaml`, and add workflow guidance and semantic cases as needed. Keep `registry_version` and `versions.yaml` aligned. The sync command stages and validates the complete contract set before replacing source files. It rejects stale, missing or incompatible bindings. Rebuild the generated outputs afterwards.

```sh
npm run v2:sync:mcp -- ../kol_claw/server
npm run v2:build
npm run v2:check:mcp -- ../kol_claw/server
npm run v2:check
npm run v2:test
npm run test:chatgpt
npm run workbuddy:test:mcp
npm run workbuddy:test:expert
```

Review CLI schema, authorization and file transfer separately when their contracts change. For a CLI change export the versioned CLI snapshot and run the following command.

```sh
node v2/scripts/update-snapshot.mjs cli-schema <cli-schema-snapshot.json>
```

The updater stages the complete public source in a temporary workspace and validates it before atomically updating a snapshot and its digest. CLI Campaign contracts are derived from the imported command schema. Include a public `description` for each MCP tool in the snapshot. The installed MCP Skill's reference pages are generated from those descriptions and the input schemas. An incompatible capability-registry change fails validation and leaves source untouched; update the paired registry/versions and business guidance as part of the same reviewed change. Do not remove confirmation, idempotency or account bindings to make validation pass. Then build, check and run affected tests. New service operations need appropriate adapters and semantic cases; a generated digest is not behavioral acceptance.

Keep the legacy CLI/server contracts compatible while legacy clients remain installed. Skill directory isolation does not itself guarantee API compatibility.

## Acceptance layers

Structural validation, unit tests, ZIP checks and local CLI schema verification are offline evidence. Record separate evidence for model decisions, actual client installation, authorized account identity, live tool/schema availability, file transfer and business readback before rollout. The production endpoint configuration alone does not establish that every snapshotted tool or OAuth scope is deployed.

Existing users receive the new files when they update their installed Skill. Verify both current Skills before removing any compatibility entrypoint. Keep the shared CLI cache and saved login configuration intact.

## Maintaining both universal entrypoints

Put shared business semantics in `source/noxinfluencer/shared/`, command syntax in the CLI adapter, and MCP-specific behavior in the MCP adapter. Rebuild both generated entrypoints together. Maintain the standalone upgrade procedure in [UPGRADE.md](../UPGRADE.md). Keep the optional V2 invitation and fallback in `source/noxinfluencer/migrate-v2.md` and the Manager collaboration rules in the shared Manager source.

The [reconciliation record](evals/upstream-sync-2026-11-17.md) identifies the reviewed baseline and retained branch changes. [Creator metric cases](evals/creator-metrics.md) reuse the legacy prompts for both V2 runtimes. Record semantic observations separately from build/schema checks.
