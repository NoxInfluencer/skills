# Upgrade NoxInfluencer standalone Skills

For a requested upgrade, verify both `noxinfluencer` and `influencer-marketing-manager` in the original Agent and scope. If the legacy `noxinfluencer-v2` Skill is present, confirm the whole migration once **before changes**. After approval, verify the pair and retire the old entry without a second prompt. A host's `skills update` only updates existing names. Continue from the actual installation even if it just updated V2.

Respect a narrower request. If the user explicitly wants only one Skill updated, limit checks and commands to that Skill and skip migration. A version inquiry alone does not authorize changes.

## 1. Inspect the installation without changing it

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

## 2. Confirm V2 migration once

Apply this decision before any install, update or removal, even if both current Skills are already installed.

- Skip the question and removal if V2 is absent in this scope or the user wants to keep it while upgrading.
- Keep V2 if another Agent shares it. Explain the shared dependency. Only proceed with independently safe, requested updates to the pair.
- Proceed without asking again if the user already approved removing this V2 after verification. This includes accepting an offer that described the removal. A generic upgrade request or accepting an offer that omitted removal is insufficient.
- Otherwise name the Agent and scope, ask one question in the user's language and wait. Adapt this example to the actual installation.

> 将为当前 Codex 项目升级 NoxInfluencer 正式版和营销策略助手。两项验证通过后，会移除旧版 `noxinfluencer-v2` 入口，保留登录信息和账号配置。是否继续？

On approval, continue through steps 3–5 in the same task. If the user declines or does not answer, leave the installation unchanged. If they explicitly choose to upgrade while keeping V2, complete only steps 3–4 and report. Never infer consent from silence, a successful command or a different installation.

## 3. Install or update the pair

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

## 4. Verify the installation

Repeat the selected scope's `list` and `check` for **both** targets, including any skipped during installation. Require both official entries to be `tracked` and `up_to_date`. Check the installed files and lock paths, including the global file comparison in step 1.

| Installed Skill | Required checks |
| --- | --- |
| `noxinfluencer` | `SKILL.md` names `noxinfluencer`. The build manifest `skill-build-manifest.json` has runtime `universal`. Check for `references/runtime-cli.md`, `references/runtime-mcp.md`, and `scripts/nox-cli.mjs`. |
| `influencer-marketing-manager` | `SKILL.md` names `influencer-marketing-manager` and defaults to `noxinfluencer` for product operations. |

If any check fails, stop and retain V2. Resolve the cause before retrying. Never infer success from the exit code alone.

## 5. Remove the approved legacy entry

Proceed automatically only with the approval from step 2 and successful verification of both Skills in step 4. Recheck V2 against step 1 immediately before removal. If absent, skip it. If the source, path, Agent, scope or contents changed, or another Agent shares it, keep V2 and explain why. Never remove the shared CLI cache also named `noxinfluencer-v2`, login data or account configuration. Never delete directories manually.

For project installs run the following from the original project root. For global installs add `-g`. The project removal command takes no `-p`.

```text
npx --yes skills@1.12.2 remove noxinfluencer-v2 --agent <agent> -y --json
```

If the host blocks the command with a permission error, inspect the actual state first. Only if nothing changed and the host permits it, use its normal file-access approval flow to retry the same command once. Keep the original scope and migration decision. Stop on denial, partial changes or uncertainty.

Require a successful exit and a `removed` result for V2 in the selected scope with no remaining Agents. Repeat step 4 and confirm V2 is absent from the selected inventory, installation directory and lock. On failure or partial removal, report the actual state and any unresolved step. Never retry with a broader removal command.

## 6. Report the result

Lead with `noxinfluencer` as the entry to use and `influencer-marketing-manager` as the strategy assistant. State the verified status, Agent and scope in the user's language. Mention V2 only if present initially, in a short note about removal or the reason it remains. Never present V2 as a third recommended Skill or claim a complete migration while it remains. After changes, advise reloading Skills or starting a new session.
