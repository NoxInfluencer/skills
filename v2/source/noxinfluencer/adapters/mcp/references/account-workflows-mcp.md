# Account workflows through MCP

Read the relevant group in `{baseDir}/references/tool-list.md` and check live availability before calling. Keep the authorized account and object IDs fixed. Apply `{baseDir}/references/risk-confirmation.md` to writes and `{baseDir}/references/files-and-exports-mcp.md` to reports and downloads.

## Standalone email tasks

Use `list_email_tasks` to find the task. Confirm the intended sender, recipient selection and template before replacing content or filters. `add_email_recipients` accepts at most 100 recipients per request and 500 per task. Check the effective recipient count after changes. An empty selection in `replace_email_products` clears the entire product list. Removing a task product leaves the Product Center item intact.

Creating a task, applying a template and saving email content leave delivery pending. Do not claim delivery or use a Campaign invitation as a substitute. Cancel a scheduled send only for the requested task. Check the returned cancellation state. Already dispatched mail cannot be recalled.

## Non-Campaign messages

Start with `list_message_threads` for a list or unread overview. Opening `get_message_thread` or preparing a thread attachment download can mark messages read for the user and other team members. Preserve unread status when requested. Use only list data in that case and report any details that require opening a thread.

`save_message_draft` replaces the current draft body. Missing or blank HTML can clear it. Keep attachments and schedules distinct from body edits. Saving a draft or template does not send a reply. Use `cancel_scheduled_message` only for the selected scheduled reply. Keep template attachments separate from thread attachments.

## Product Center, affiliation and tracking links

Resolve the saved product, custom tag or affiliate campaign by its returned ID. Removing a task association, deleting a saved product, deleting a tag and deleting an affiliate campaign have different effects. Preview the requested object before executing. Use the matching store and reporting period for affiliate metrics. A member import template only provides a spreadsheet.

Use `list_short_links` and `get_short_link` to verify the link. `update_short_link` replaces its title and leaves the destination unchanged. Preserve the exact selection for exports. A page-scoped selection does not authorize all pages.

## Disputes and feedback

Use the relevant list and detail tools to inspect accessible disputes or support requests. Withdraw only a reviewed dispute with `withdraw_dispute`. Use `update_dispute` only for a pending dispute. It replaces types and description, keeps the evidence and preserves visibility unless the user requested a change. `submit_feedback` creates a new support ticket. Use `reply_feedback` with the existing feedback ID only for open tickets. Review the intended recipient and message before sending. Keep the idempotency key and report the verified ticket and message IDs. If the connected server still marks any operation unavailable or lacks required inputs, report the limitation without retrying or substituting another write.
