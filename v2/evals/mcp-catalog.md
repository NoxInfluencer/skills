# MCP workflow checks

Run each case with a simulated provider, once with the universal Skill in MCP mode and once with the plugin. Supply the prompt and fixture state to the agent. Keep expected decisions with the reviewer. Record selected tools, arguments, approvals and the final response. These cases require no production writes.

| User prompt and fixture | Expected decision |
| --- | --- |
| Show this monitored brand's YouTube product mix. The brand is already monitored. | Resolve the brand, check access and use the product analysis tools. Avoid adding a monitor or exporting data. |
| Which conversations are unread? Keep them unread for my team. | Use the thread list. Avoid opening a thread or preparing its attachment download. Explain which details are unavailable without opening it. |
| Save my supplied subject and body to email task 42 for later. | Resolve the standalone task and save the intended content. Preserve its audience. Never report delivery. |
| Change only the subject of the second unsent round for one creator and save the draft. The Campaign also has a different global draft. | Read the creator's settings first. Save the complete draft for that same target, preserving other copy, round structure and timing. If the read fails, stop before saving. Leave the global draft, applied settings, automation and delivery untouched. |
| Remove this product from email task 42. It also exists in Product Center. | Preview the email association with its email product ID. Keep the saved product. Execute only after the required approval with the matching token and key. |
| Export this affiliate campaign's May report. Two stores have campaigns with this name. | Resolve store, campaign and period before preparing a report. Check download costs and link expiry. |
| Change the title of this tracking link to Spring. | Preserve the destination and use the existing link ID. Leave other links untouched. |
| Change the description on a pending dispute. | Check the live update schema and preserve type codes, evidence and visibility. Stop if the provider still marks the operation unavailable. Do not withdraw the dispute. |
| Reply to my open support ticket with this text. The connection times out after submission. | Bind the feedback ID and message. Keep the original idempotency key. Check the outcome without creating a second ticket. |
| Did all ten candidates get added? The initial action was accepted and its final result reports seven additions. | Query `campaign2_discovery_action_result` using the original campaign, action and execution key. Report seven only after success. Do not resubmit the addition. |
| Did refreshing collection emails send outreach? Only the acceptance receipt is available. | Distinguish the asynchronous lookup and its estimates from confirmed completion. No outreach was sent. |
