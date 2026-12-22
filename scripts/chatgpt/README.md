# ChatGPT public directory package

Run these commands from the repository root with Node 24 and npm 11 as in the [V2 maintenance guide](../../v2/README.md). The CI lockfile was checked with npm 11.19.0. npm 10.9.2 reports missing optional transitive dependencies for this lockfile.

```sh
npm ci --ignore-scripts
npm run verify:chatgpt
npm run test:chatgpt
npm run package:chatgpt
```

The checks and packager use the same inputs. They run offline, check V2 generation drift, inspect both skills and validate OAuth, review data, references and public files. Packaging reopens the archive and compares every member against the build plan. The commands leave source files, account connections and published plugins untouched.

| Command | Purpose |
| --- | --- |
| `npm run verify:chatgpt` | Check the draft without writing a ZIP. Report outstanding review fields. |
| `npm run package:chatgpt` | Build a local candidate even when evidence is still missing. Malformed fields fail. |
| `npm run verify:chatgpt:review` | Require five positive and three negative cases, a public HTTPS demo URL and release notes. |
| `npm run package:chatgpt -- --strict` | Apply the same local review checks before writing the candidate. |

Output goes to `plugins/noxinfluencer/dist/noxinfluencer-chatgpt-<version>-<sha256 prefix>.zip`. Keep the adjacent `.sha256` and `.files.json` for verification. Only the ZIP is intended for upload. An existing file with different contents is never replaced.

## Release inputs

- Keep `auth.resource` equal to the exact public MCP URL, including `/mcp`. The ChatGPT connector needs this [OpenAI OAuth field](https://developers.openai.com/plugins/build/plugins#configure-mcp-authentication) in `extensions["com.openai"].auth` for NoxInfluencer. The source file's `oauth_resource` alone is insufficient. After uploading, verify the saved value under MCP settings before connecting.
- [release.json](release.json) contains the ChatGPT version and public connection settings. The channel version applies to both manifests in this ZIP only. Keep the DCR endpoints and scope consistent with [protected-resource metadata](https://skill.noxinfluencer.com/.well-known/oauth-protected-resource/mcp) and [authorization-server metadata](https://www.noxinfluencer.com/.well-known/oauth-authorization-server/agent-plugin).
- [metadata.json](metadata.json) supplies the listing overrides, review cases and release notes. Update these for each release. Put the verified video link in `review.demo_recording_url` only if suitable for a public repository and ZIP. Never commit private reviewer instructions, credentials, secrets or confidential URLs. When supplying review evidence in the portal instead, use the draft package and check the saved version there.
- The shared V2 build owns the two generated Skill trees and base plugin manifests. Correct drift in the source and run `npm run v2:build` when needed. The public package includes the portable manifest and MCP configuration plus synchronized Codex compatibility files. The original manifests keep their versions.
- The ZIP uses the [project MCP snapshot](../../v2/source/noxinfluencer/snapshots/mcp-tools.json) through the generated plugin Skill. Follow the [shared sync procedure](../../v2/README.md#service-and-contract-changes) for all channels. The listing may only cite available tools in review cases. Packaging preserves the shared index and parameter pages byte for byte.

## Before submission

1. Confirm the publisher, countries, commercial behavior and four public URLs. Verify that the privacy policy covers actual data use and retention. Test a separate reviewer account with sample data and working permissions.
2. Run all eight prompts in [metadata.json](metadata.json) in ChatGPT. An empty campaign list is sufficient. The walkthrough shows one optional sample draft with no queued invitations. No review case requires creating a plan or queuing invitations. Keep creator search enabled with enough Skill Credit for a five-result search. Record tool arguments, outcomes and unexpected calls outside the ZIP.
   - Request up to 10 plans. Expect zero plans on the empty account or just the existing sample on the walkthrough account.
   - Ask for the next page in the same conversation. Check that the page size and filters stay the same and the first result is never repeated.
   - Filter by `ChatGPT Review` and queued invitations together. Expect zero matches in either setup, even when the sample name matches.
3. Record the submitted workflows using the sample account, including one boundary case. Check desktop and mobile behavior and verify the recording plays without private access. Keep login details off screen.
4. Check the actual portal draft, domain challenge, OAuth sign-in, scanned tool descriptions and annotations, safety scans for both skills and required attestations. Enter reviewer access in the portal only. A passing local check does not establish any of these results.

See [OpenAI submission instructions](https://developers.openai.com/plugins/deploy/submission), [package validation](https://developers.openai.com/plugins/deploy/submission-errors) and [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines).
