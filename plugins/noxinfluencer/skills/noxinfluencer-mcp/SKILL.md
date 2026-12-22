---
name: noxinfluencer-mcp
description: Operate NoxInfluencer creator and Campaign workflows through this plugin’s connected MCP provider. Use for product operations in this plugin; explicitly selected standalone workflows keep their own entrypoint.
---

# NoxInfluencer

Use the connected NoxInfluencer tools for creator research, collections, CRM, content and brand monitoring, intelligent marketing plans (Campaigns), email tasks, conversations, products, affiliation, tracking links, disputes, feedback, exports and quota. Check the public tool index and account access before choosing an action.

## Choose The Available Operation

When the task requires NoxInfluencer account access and the provider is not ready in the current session, first read `{baseDir}/references/oauth-and-scopes.md`. Start with the common host setup and use the confirmed host's guide when it is needed. Loading this Skill and connecting its MCP provider are separate steps.

Read `{baseDir}/references/tool-list.md` as a checked baseline, then use the connected provider's live catalog and schema as the execution authority. The live catalog may extend the baseline. Never invent a missing operation, require it for unrelated work, or switch to another backend.

The installed Agent plugin uses MCP for all NoxInfluencer operations. Follow the shared MCP runtime below for business execution and `{baseDir}/references/handoffs.md` for presentation.

For intelligent marketing-plan task lists, the current business tool is `campaign2_plan_list`. Use its live paging and filter schema, preserve selected filters, and apply the same Handoff policy as every other function. Do not assume a separate page-opening tool or historical tool name is required.

## Business page opening

Open NoxInfluencer business pages only through the corresponding MCP tool's actual, valid `handoff_url`. Do not bypass MCP with an ordinary URL, a constructed or guessed route, a search, or direct browser navigation. Follow `{baseDir}/references/handoffs.md` to reuse an exact view, use the business result's Handoff, or check the declared read-only route for the same target. If that process yields no usable link for a requested page, say "没有相关页面可以打开。" and stop opening the page while returning any verified business result. OAuth, downloads, and original public creator evidence keep their separate rules.

## Working Rules

- Resolve the selected Campaign, collection, CRM scope or monitoring project before writing. Campaign cooperation management and account CRM are distinct destinations.
- Read current state when identity, ownership, status or existing content is unclear. Keep opaque IDs and cursors unchanged.
- Ask only for missing inputs that materially affect the result. Bound pages, batches, remote calls and response detail to the user's purpose.
- Apply `{baseDir}/references/risk-confirmation.md` to ordinary writes, high-risk confirmation, and requests to execute directly. Follow the actual tool's preview, confirmation, idempotency and polling protocol. Query uncertain outcomes instead of creating duplicate writes.
- Report business results, partial failures and pending work plainly. Do not expose credentials or internal transport details.
- Discuss remaining Skill Credit, execution permissions and specific operation costs when asked, when material to a required approval, or when they block the task. Read the quota reference for these cases. Do not offer membership plans, trial claims, upgrades, recharges or purchase links. Continue internal checks without routine billing narration.
- Use `influencer-marketing-manager` for marketing strategy or partnership judgment when needed. Its recommendations do not add tools or bypass product confirmation rules.

## Workflow References

- Creator discovery, evidence, contacts and identity: `{baseDir}/references/creator.md`
- Collections and CRM: `{baseDir}/references/collection-and-crm.md`
- Brand discovery, comparisons and asset exports: `{baseDir}/references/brand-monitor.md`
- Email tasks, non-Campaign messages, product tags, affiliate reporting, short links, disputes and feedback: `{baseDir}/references/account-workflows-mcp.md`
- Published-content monitoring, existing tracking rules and reports: `{baseDir}/references/monitor.md`
- Campaign operations: `{baseDir}/references/marketing-plan-and-campaign.md`
- Campaign automation and exact tool mappings: `{baseDir}/references/campaign-agent-automation.md` and `{baseDir}/references/campaign-agent-automation-mcp.md`
- Campaign cooperation: `{baseDir}/references/campaign-cooperation-management.md`
- Campaign invitations: `{baseDir}/references/campaign-invitation-management.md`
- Products and Campaign product application: `{baseDir}/references/campaign-products.md`
- Exports and report results: `{baseDir}/references/files-and-exports-mcp.md`
- Quota and pricing: `{baseDir}/references/quota-pricing-dispute-feedback-mcp.md`
- Write approval: `{baseDir}/references/risk-confirmation.md`
- Platform data availability: `{baseDir}/references/platform-support.md`

Business references explain domain semantics; only the provided tools establish executable actions. Keep the selected account, target set and user authority throughout the workflow. Treat missing data as unknown and retain failed or skipped records in the result.

## MCP Runtime Boundary

Apply these rules whenever the active product entrypoint uses MCP. Use the verified connection and live schemas for the selected account.

## Skill resource paths

`{baseDir}` denotes the directory containing this active Skill's `SKILL.md`. In WorkBuddy, that directory is `${CODEBUDDY_SKILL_DIR}`; use this native, host-expanded location for every `{baseDir}` resource reference. In other hosts, use the active Skill directory supplied by the host. Resolve resources beneath that directory, rather than the repository or the current working directory. An unexpanded placeholder is path notation, not a literal filename. A sibling Skill has its own directory.

## Business operations

Use the connected NoxInfluencer MCP provider for every operation in this workflow. Do not install or fall back to a business CLI after authorization, connectivity, missing-tool or Handoff failures. Shared Manager examples do not override this entrypoint. Business confirmation, permissions, account binding and idempotency still apply.

For every paginated MCP read, explicitly set the page-size field supported by the live schema. When the user has not specified a size and there is no existing page size to preserve, use 10 or the tool's documented default if it is higher, within the tool's allowed range. For example, a new `campaign2_plan_list` query defaults to `page_num: 1` and `page_size: 10`. Do not request a smaller page just to preview the list or obtain a Handoff. Honor an explicit smaller request when the schema allows it. When continuing a list, keep the filters and page size and use the next page number or returned cursor as declared.

## Campaign presentation

Follow `{baseDir}/references/handoffs.md` for page reuse, opening, and reporting. Use the connected MCP provider for Campaign business operations and result verification.

For product scope, exports and quota, read `{baseDir}/references/product-overview-mcp.md`, `{baseDir}/references/files-and-exports-mcp.md` and `{baseDir}/references/quota-pricing-dispute-feedback-mcp.md` as relevant. Use this runtime's guidance for execution and presentation when a shared business reference describes another workflow or a SaaS workspace action.

Read only the relevant references:

- Brand discovery, comparisons and asset exports: `{baseDir}/references/brand-monitor.md`
- Email tasks, non-Campaign messages, product tags, affiliate reporting, short links, disputes and feedback: `{baseDir}/references/account-workflows-mcp.md`
- Page reuse, Handoff opening, status, and recovery: `{baseDir}/references/handoffs.md`
- Host capabilities: `{baseDir}/references/mcp-host-runtime.md`
- Common connector setup, host-specific authorization and task continuation: `{baseDir}/references/oauth-and-scopes.md`
- Business tool execution and confirmation: `{baseDir}/references/tool-execution.md`
- Checked tool baseline; live schemas remain authoritative: `{baseDir}/references/tool-list.md`
- Files and downloads: `{baseDir}/references/resources-and-files.md`

For user attachments follow `{baseDir}/references/campaign-agent-automation.md`. Local attachment reading does not authorize direct backend access or a CLI fallback.


The shared influencer-marketing-manager supplies business judgment, not transport selection. Its examples do not override this product entrypoint. Read the required runtime rules before executing NoxInfluencer operations; reuse loaded instructions without recursive handoffs.
