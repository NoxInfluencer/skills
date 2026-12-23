# NoxInfluencer Setup And Updates

The user installs NoxInfluencer, not a technical transport choice. Check the current client's actual capabilities and reuse a supported authorized connection where possible. Do not install both backends by default. An MCP-capable client is not necessarily configured, authorized or able to self-configure a provider.

## Connected provider

When the workflow selects MCP, follow `{baseDir}/references/oauth-and-scopes.md` to check the live connection, install or configure the provider if needed, authorize in the host, and resume the task. File upload, download and page handoff require their own supported host and server capabilities.

## Isolated CLI

When the workflow selects CLI, follow `{baseDir}/references/auth.md` for the isolated installer, CLI schema verification, and user-completed device login. Run the CLI through its bundled helper and reuse its per-user login configuration.

## Updates

For a requested Skill update, use the original installation channel and scope. Keep the CLI package contract with the installed Skill. Preserve the user's login configuration and global executable. Refresh the relevant references and verify the CLI schema before using the updated CLI. Plugin updates use the plugin channel and refresh the MCP tool catalog.
