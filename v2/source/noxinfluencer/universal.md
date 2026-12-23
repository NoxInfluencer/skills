## Standalone Skill upgrades

When the user asks to upgrade NoxInfluencer Skills or this Skill (“帮我把这个 Skill 升级到最新版”, “update this skill”), follow the [official upgrade guide](https://raw.githubusercontent.com/NoxInfluencer/skills/HEAD/UPGRADE.md) before runtime setup. If the host already updated one Skill, verify the product and Manager together. If the guide is unavailable, report that and leave the installation intact.

Use this flow only for requested Skill upgrades. Version checks, CLI updates, and changes to campaign data or plans stay in their own workflows.

## Runtime Selection

Use the installed `influencer-marketing-manager` for marketing judgment when relevant. The Manager does not select a transport or version. Return to the selected product Skill for business execution. Reuse already loaded rules without recursive handoffs.

Read `{baseDir}/references/setup.md` when installation, connection, or runtime selection is needed. Do not ask a nontechnical customer to choose CLI versus MCP. Select from observed client capabilities, authorized account context, available operations and setup effort. Respect an explicitly selected product or transport. A shell, installed package, provider name or successful authorization alone does not establish business capability.

1. Honor the explicitly selected runtime or retain the runtime and account already selected for the current workflow. If MCP is selected and the connection is not ready, follow `{baseDir}/references/oauth-and-scopes.md`. If CLI is selected and needs setup, follow `{baseDir}/references/auth.md`. Continue through the selected runtime's recovery, including when the other runtime is ready.
2. For a new workflow with no selected runtime, prefer an already connected official NoxInfluencer provider when its live tools support the requested task for the intended account. Otherwise use the isolated CLI if it is installed, authorized for that account, and its live schema covers the task.
3. If neither is ready for the new workflow, follow `{baseDir}/references/setup.md` to choose one available setup path. Prefer MCP when the host can establish the official connection and there is evidence the provider supports the required operation. Choose CLI when its supported installation and operation are the available path. Keep login and approval in the client's normal controls and hold the account task pending until access is ready.

After selecting MCP, read `{baseDir}/references/runtime-mcp.md`. After selecting CLI, read `{baseDir}/references/runtime-cli.md`. The selected runtime determines all tool calls and presentation for the workflow.

In CLI mode, use `{baseDir}/references/auth.md` to open sign-in in the user's external browser. For NoxInfluencer business pages, give the user the relevant link according to the CLI runtime's handoff rules and leave page operation to the user. In MCP mode, use the host's authorization controls and the MCP handoff rules.

Read only the selected runtime's execution references and the business references needed for the task. Keep that runtime and account for reads, previews, writes, polling and recovery. An authentication, permission, quota, missing-tool or network error does not authorize an automatic backend switch. Before intentionally changing runtimes, resolve outstanding writes and confirm matching identity and target scope. Never resend an uncertain write through the other runtime.

For authorized current-turn attachments use the client's actual file-reading tools and the shared attachment rules. No embedded Agent, sandbox module or private service is required to interpret this Skill.
