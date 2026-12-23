# Upgrade NoxInfluencer standalone Skills

Follow this guide when the user requests an upgrade. The goal is to have both `noxinfluencer` and `influencer-marketing-manager` current in the original installation. Existing `noxinfluencer-v2` installations can keep working. Removal is a separate, optional final step.

If the client just updated a single Skill, inspect the current installation before doing anything else. Check whether the other Skill still needs installation or an update. Respect an explicit request to change only one Skill. A version inquiry alone does not authorize changes.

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
- Stop for unresolved writes, conflicting sources, pinned branches or tags, renamed copies, untracked files, or local edits. For global installs, compare the installed files with the official Skill directory at the lock's recorded commit, including extra files. A global `tracked` or `up_to_date` result alone can miss local edits. If the installation cannot be verified, keep it intact and report the blocker.

## 2. Install or update the pair

Use the original Agent ID in place of `<agent>` (for example `codex`, `claude-code`, `grok`, or `openclaw`). The commands below show project scope. For global installs replace `-p` with `-g` in both `check` and `add`.

If both target Skills already exist, check them first. If both are current and pass step 3, skip reinstalling and go to step 4.

```sh
npx --yes skills@1.12.2 check noxinfluencer influencer-marketing-manager --source NoxInfluencer/skills -p --json
```

Read the JSON even when `check` returns 1. An `outdated` result can be upgraded. Stop for a failed source check, a skipped entry, or a local modification. An empty or partial result cannot establish that both Skills are current.

If either target is absent or outdated, install both together. This covers old `noxinfluencer`, V2 alone, and installations with both names. A plain `skills update` only updates existing names.

```text
npx --yes skills@1.12.2 add https://github.com/NoxInfluencer/skills --skill noxinfluencer --skill influencer-marketing-manager --agent <agent> -p -y --json
```

Require a successful exit and an `installed` result for each target in the selected scope. A failed command may have written one Skill. On failure, inventory the actual changes, keep V2 and report what remains.

## 3. Verify the installation

Repeat the selected scope's `list` and `check` commands. Require both official entries to be `tracked` and `up_to_date`. Check the installed files and lock paths, including the global file comparison in step 1.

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

Reply in the user's language. State the Agent and scope, what was installed, updated or already current, whether V2 was removed or retained, and any unresolved step. After changes, reload Skills or start a new session and use `noxinfluencer` for new product work.
