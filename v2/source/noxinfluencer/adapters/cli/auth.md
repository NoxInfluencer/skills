# Standalone CLI Installation And Authentication

Use this reference only for the independently installed NoxInfluencer CLI runtime. An unavailable executable or failed authentication does not authorize a backend change.

## Installation And Command Tree

Check the isolated executable with `node "{baseDir}/scripts/nox-cli.mjs" --version`. If it is missing and an authorized terminal with Node.js and npm is available, run `node "{baseDir}/scripts/nox-cli.mjs" --install`. The helper installs the pinned package in the user's V2 cache and checks its declared Campaign schema before activation. Run subsequent commands through the helper to use the same package and default V2 login configuration.

Use `node "{baseDir}/scripts/nox-cli.mjs" --install-from <local-package.tgz>` for a matching package supplied by a maintainer. Both installation methods verify package identity and schema. If the pinned package is unavailable, report the distribution gap. Use the client's normal setup controls for a missing terminal, Node.js, or npm.

After installation or a Skill update, run `node "{baseDir}/scripts/nox-cli.mjs" --verify` and check the required operation with `schema <cmd>` through the helper. If the expected command family remains absent, report a CLI package or command-tree mismatch. Keep the legacy global installation and its saved credentials separate.

The expected families include creator, monitor, campaign, collection, email, message, CRM, product, short-link, affiliation, brand-monitor, dispute, export, file, feedback, quota, pricing, and agent operations.

## Check Authorization Before Account Calls

Before the first account-backed CLI call in a turn, run `node "{baseDir}/scripts/nox-cli.mjs" auth status --json` in the selected environment. `authenticated: true` confirms local credential availability only. Reuse the credential for the intended account.

If `authenticated: false`, complete device login before making account calls. If the status check fails, report that authorization could not be verified and resolve the setup issue first. Use local `doctor` or `schema` as needed.

## Device Login In The User's External Browser

- From a terminal with local desktop access, run `node "{baseDir}/scripts/nox-cli.mjs" --login`. The helper opens the authorization page in the user's regular Chrome session or default browser. Let the user sign in and consent there. Use `--login --force` for a rejected credential.
- Keep the authorization URL, login identity, and codes inside the helper. Do not print them in the conversation, open the page inside the Agent, run the interactive `login` command, or use browser automation to sign in or consent.
- Keep the same login attempt and wait for the command to finish.

## Stop And Resume After An Authorization Failure

- Report the outcome in the user's language. For a timed-out or expired login, say that CLI authorization was not completed and give the reason. Distinguish a declined login, an unavailable browser, and other failures.
- Pause all further account calls after incomplete login or rejection (`AUTH_REQUIRED` or HTTP `401`), including quota, creator search, Campaign reads, and writes. Keep the task pending and report verified progress or independent work.
- Offer the host's reconnect control, or let the user request a retry once the same environment can open a browser. Wait for that request or confirmed recovery and retain the selected runtime.
- For a rejected credential, wait for reauthorization or a supported replacement. Rerun `auth status --json` in the same environment and resume at the first unfinished operation for the intended account once it reports `authenticated: true`. Reconcile uncertain writes before retrying.

## API-Key Fallback

Manual API-key entry is a fallback only when the user explicitly chooses it. Read the key from standard input with `node "{baseDir}/scripts/nox-cli.mjs" auth --key-stdin`. Never place an API key in a command argument, log, output, transcript, environment example, or Skill file.

Apply the same authorization check and continuation rules after manual setup. Do not print configuration files or copy stored credentials.
