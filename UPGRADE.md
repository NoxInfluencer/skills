# Upgrade NoxInfluencer standalone Skills

For a requested upgrade, finish with both `noxinfluencer` and `influencer-marketing-manager` verified current for the original Agent and scope. A successful `skills update` only updates existing names. Even if the client already ran it, continue from the actual installation. A current `noxinfluencer-v2` does not satisfy the product requirement. Keep V2 usable until optional removal in step 4.

Respect a narrower request. If the user explicitly limits changes to one Skill, apply the checks and commands only to that Skill, skip V2 removal and report the limited result. A version inquiry alone does not authorize changes.

## 1. Locate the installation

These commands apply to standalone Skills installed from [NoxInfluencer/skills](https://github.com/NoxInfluencer/skills) with the `skills` CLI. They require Node.js 22.20.0 or later, npm with npx, Git, and terminal access. For plugins, marketplace packages, or manual copies, stop here and use the original installation channel. Leave other channels, the global CLI, credentials, and account settings untouched. No business API calls or sign-in are needed.

From the original project root, inspect both scopes separately. Run each command on its own.

```sh
npx --yes skills@1.12.2 list --json
npx --yes skills@1.12.2 list -g --json
```

- Find `noxinfluencer`, `noxinfluencer-v2`, and `influencer-marketing-manager`. If none is installed, stop and point to the [first installation instructions](https://github.com/NoxInfluencer/skills#install-standalone-skills). If only the Manager is present, ask before adding the product Skill.
- Match `scope`, `path`, `agentIds`, and `source` against the installation and its lock. Project installs use `skills-lock.json`. Global installs normally use `~/.agents/.skill-lock.json` or `$XDG_STATE_HOME/skills/.skill-lock.json`. Require source `NoxInfluencer/skills` and `skillPath` equal to `skills/<name>/SKILL.md`. The plugin's bundled Manager has a different path.
- Use the requested scope and Agent. If both project and global copies exist and the choice is unclear, ask which to upgrade. Handle each requested scope separately. If multiple Agents share files, explain the impact and resolve the target before changing them.

### Distinguish installation changes from user edits

Git status does not determine Skill integrity. Installing or updating can leave the whole Skill directory and lock staged, unstaged or untracked in the surrounding project. These states alone never block an upgrade. Leave the Git index and unrelated files alone. No commit, stash, reset or clean working tree is required.

- Use the **Skills CLI** inventory and lock. A missing target is safe to add only if its destination and lock entry are absent. Stop for a CLI `modified` or `untracked` result, conflicting sources, pinned refs, renamed copies, merge conflicts in affected files or an unresolved write. A completed installation with matching files is a resolved write.
- For a project install, require `tracked` with the matching lock. For global installs, and before overwriting or removing any existing directory, compare its full file list and contents against `skills/<name>/` at the **commit in its lock**, even when `check` says `up_to_date`. Use the official repository in a temporary directory if needed. Compare text with normalized line endings. Include hidden and extra files. Never compare an old installation to a newer HEAD to detect local edits.
- Preserve actual edits, extra user files and unverifiable installations. Stop before writing and identify the affected path. If the files match, continue even with pending Git changes.

## 2. Install or update the pair

Use the original Agent ID in place of `<agent>` (for example `codex`, `claude-code`, `grok`, or `openclaw`). The commands below show project scope. For global installs replace `-p` with `-g` in both `check` and `add`.

Check the installed targets first. Omit missing names from this pre-check. If neither target is installed and V2 is present, go directly to adding both.

```sh
npx --yes skills@1.12.2 check noxinfluencer influencer-marketing-manager --source NoxInfluencer/skills -p --json
```

Read the JSON even when `check` returns 1. Require one result per requested name. Stop for missing, skipped or failed results or local modifications.

Use one `--skill <name>` per missing or `outdated` target. Omit the entire flag and name for each `up_to_date` target. For example, if the product is current and Manager is absent, use only `--skill influencer-marketing-manager`. If both are current, skip `add` and verify. Use the full command below only when both need writing.

```text
npx --yes skills@1.12.2 add https://github.com/NoxInfluencer/skills --skill noxinfluencer --skill influencer-marketing-manager --agent <agent> -p -y --json
```

Require a successful exit and an `installed` result for each requested write in the selected scope. A failed command may have written one Skill. On failure, inventory the actual changes, keep V2 and report what remains.

## 3. Verify the installation

Repeat the selected scope's `list` and `check` for **both** targets, including any skipped during installation. Require both official entries to be `tracked` and `up_to_date`. Check the installed files and lock paths, including the global file comparison in step 1.

| Installed Skill | Required checks |
| --- | --- |
| `noxinfluencer` | `SKILL.md` names `noxinfluencer`. The build manifest `skill-build-manifest.json` has runtime `universal`. Check for `references/runtime-cli.md`, `references/runtime-mcp.md`, and `scripts/nox-cli.mjs`. |
| `influencer-marketing-manager` | `SKILL.md` names `influencer-marketing-manager` and defaults to `noxinfluencer` for product operations. |

If any check fails, stop and retain V2. Resolve the cause before retrying. Never infer success from the exit code alone.

## 4. Retire V2 only with permission

Skip this step if `noxinfluencer-v2` is absent. If the user has not already authorized removing it, ask once after verification. If they decline or do not answer, leave V2 installed and report that the current pair is ready.

Recheck the V2 source, path, scope, local changes and sharing before removal. Remove only the verified V2 Skill. Keep the shared CLI cache named `noxinfluencer-v2` and its login configuration. Never delete directories manually.

For project installs run the following from the original project root. For global installs add `-g`. The project removal command takes no `-p`.

```text
npx --yes skills@1.12.2 remove noxinfluencer-v2 --agent <agent> -y --json
```

Check the removal result, repeat step 3 and confirm V2 is absent from the selected installation and lock. If another Agent retains V2, report it and leave the shared files alone. Do not retry with a broader removal command.

## 5. Report the result

Reply in the user's language. State the Agent, scope, verified status of each requested Skill and any unresolved step. Report V2 as retained or removed only if it was present in this installation. After changes, reload Skills or start a new session and use `noxinfluencer` for new product work.
