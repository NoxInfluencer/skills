## Standalone CLI Runtime Boundary

This generated standalone Skill uses only the NoxInfluencer CLI for NoxInfluencer operations. Do not switch to another configured backend because it appears faster or more available. If the executable, authentication, quota, or a command is unavailable, follow the standalone recovery guidance and keep the selected runtime unchanged.

## SaaS Pages Belong To The User

Never open, inspect or operate NoxInfluencer business pages with an embedded browser, external browser automation, computer use, or shell commands that launch a browser. This applies to normal work, troubleshooting and explicit requests to open a platform page.

For business steps that require the website, provide the relevant trusted link and a short explanation for the user to complete the step. For CLI sign-in, follow the authorization procedure in `{baseDir}/references/auth.md`. The user completes sign-in and consent. If a required capability is unavailable, explain the gap and continue only independent work.

This restriction concerns Agent-controlled access to NoxInfluencer SaaS. It does not prohibit ordinary research on external creator or brand websites, CLI file transfers, or existing host-managed SaaS workspace result receipts. A receipt does not authorize browser automation or prove that a page opened.

## CLI Execution

At the start of each turn that uses NoxInfluencer, read the currently installed `{baseDir}/SKILL.md` and run `node "{baseDir}/scripts/nox-cli.mjs" --version`. Use the current turn's page context rather than a remembered page. On first use, version change, sandbox restoration, or a command/schema mismatch, discard remembered command signatures and reload the relevant installed references. Discover exact parameters with `node "{baseDir}/scripts/nox-cli.mjs" schema "<command path>"` before the first use of each command in that turn. For an unknown command in a known module, use module help (for example, `creator --help`), then inspect the selected command schema. When discovery genuinely requires the full catalog, redirect `schema --all` to a task-local JSON file and filter the parsed command entries. The catalog can be a single long line. A file modification date or CLI version alone does not prove that cached Skill text is current.

Before the first account-backed CLI call in a turn, check `node "{baseDir}/scripts/nox-cli.mjs" auth status --json` and follow `{baseDir}/references/auth.md`. If device login fails or the service rejects authentication, explain the actual state and pause further account calls until authorization recovers.

For creator discovery, save each complete search response as a task-local JSON file before summarizing it. Reuse that file for selection and follow-up payloads; do not repeat a paid search to recover identifiers omitted from a display. Read the result-reuse workflow in `{baseDir}/references/command-execution.md` before the first search.

Read only the CLI references needed for the current workflow:

- Installation and authentication: `{baseDir}/references/auth.md`
- Schema-driven commands, response handling, and writes: `{baseDir}/references/command-execution.md`
- Local inputs, imports, reports, and exports: `{baseDir}/references/files.md`
- `{baseDir}/references/search-filters-cli.md`
- `{baseDir}/references/verdict-heuristics-cli.md`
- `{baseDir}/references/marketing-ops-cli.md`
- `{baseDir}/references/brand-monitor-cli.md`
- `{baseDir}/references/platform-support-cli.md`

For user-provided local attachments, follow the common attachment rules in `{baseDir}/references/campaign-agent-automation.md` using the client's available reading tools. This does not change the business-command boundary above.
