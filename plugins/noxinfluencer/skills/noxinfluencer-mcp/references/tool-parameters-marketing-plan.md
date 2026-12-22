# MCP tools for marketing-plan

## `campaign2_auto_advance_settings_apply`

Apply only submitted automatic advancement fields; does not apply unrelated plan drafts or change any switch.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `settings` (object, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_auto_advance_settings_get`

Read the plan’s instructions and settings for automatically advancing creator cooperation.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_auto_discovery_settings_delete`

Clear the saved automatic creator discovery settings for the selected plan.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_auto_discovery_settings_get`

Read the saved automatic creator discovery configuration for a plan.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.

## `campaign2_auto_discovery_settings_save`

Replace automatic discovery settings for one campaign. Provide the full config to keep existing rules. Omitting config or passing null clears it. Omit enabled to keep the current switch. Saving does not run discovery immediately.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `settings` (object, required). Configuration replacement: omitted/null config clears to {}; omit/null enabled preserves the current switch. Use switch for switch-only changes. Read current settings and preserve wanted configuration.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_auto_discovery_switch`

Turn automatic creator discovery on or off for the selected plan.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `enabled` (boolean, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_automations_get`

Read the automation settings for the selected Campaign and its modules.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_automations_switch`

Set one existing module switch. The campaign master switch still gates automatic work; this does not immediately send mail.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `enabled` (boolean, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `module` (string, required).

## `campaign2_candidates_add`

Add creators returned by creator_search to a Campaign candidate list. Pass the encrypted search/profile creator_id in each target; the server converts it to the raw platform channel ID before calling Campaign2. Do not pass creator_id as channel_id. PROCESSING means accepted only. Check discovery_action_result with the original key. Invited creators are skipped. Only addedCount counts toward the goal.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `source` (string, optional).
- `targets` (array of see live schema, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_candidates_list`

Read the current Campaign candidates list with pagination, platform counts, profile status and plan notes. For YouTube, Instagram and TikTok pass returned creator_id directly to Campaign write targets. X (platform 3) has creator_id=null and raw channel_id; creator-token tools do not support X.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `platform` (integer, optional). 1 YouTube, 3 X, 6 Instagram, 10 TikTok. Omit for all platforms.
- `source` (string, optional).
- `creator_id` (string, optional). Encrypted creator ID for exact identity filtering; never a relation_id.
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `channel_id` (string, optional).
- `filters` (object, optional). Server-side table filters: OR within a field, AND between fields; applied before pagination.

## `campaign2_candidates_remove`

Remove the selected creator targets from this plan’s candidate list.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `targets` (array of see live schema, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_context`

Read the authorized Campaign detail and discovery settings. data.campaign.inputOptions.targetMarkets contains current country wire values and status; copy items[].value when status=ok. Unavailable options are not an empty allowed set. inputOptions is read-only and must not be submitted as settings.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_cooperations_add`

Add one creator by public profile URL to a campaign’s negotiation list. Existing cooperation entries are rejected. This reuses or creates a recipient and initializes the conversation with a system message. An optional plan_note can replace an AI note but preserves user notes. No outreach is sent. Check the cooperation list to verify the result.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `creator_url` (string, required). Verified HTTP(S) public profile URL on the declared profile hosts, with a nonempty path and no credentials, port or whitespace; never invent a URL from an encrypted creator token.
- `website` (string, optional, default "en"). Language site for the existing manual-add system message.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `plan_note` (string, optional). Concise AI reason for this cooperation-stage action. Replaces AI notes only; user-written notes are preserved.

## `campaign2_cooperations_label_assign`

Set the cooperation label for one creator target in the selected Campaign.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema, required).
- `label_id` (string, required). Campaign ID, kept as a string.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_cooperations_label_create`

Create a named cooperation label for use on creator cooperation records.

- `label_name` (string, required). Name is Java-trimmed before validation and writing; at most 100 UTF-16 code units, and not blank. CLI/claw apply the same normalization.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_cooperations_label_delete`

Delete the specified label from the cooperation label catalog.

- `label_id` (string, required). Campaign ID, kept as a string.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_cooperations_label_update`

Rename an existing cooperation label by its label ID.

- `label_id` (string, required). Campaign ID, kept as a string.
- `label_name` (string, required). Name is Java-trimmed before validation and writing; at most 100 UTF-16 code units, and not blank. CLI/claw apply the same normalization.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_cooperations_labels_list`

List available cooperation labels with pagination to resolve label IDs.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `campaign2_cooperations_list`

Read the cooperation workspace with its actual status and counts. Platform filtering is not supported by this server endpoint.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `status` (string, optional, default "all").
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `campaign2_cooperations_record_save`

Save shared CRM cooperation details: mode full requires complete commercial fields; mode inline uses the Campaign partial-entry endpoint. New records use version 0, edits use the returned id/version. The adapter converts platform identity and derives a stable UUIDv4 requestId.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `channel_id` (string, required).
- `platform` (integer, required).
- `id` (string, optional).
- `version` (integer, required).
- `cooperationStatus` (string, required).
- `cooperationType` (string or null, optional).
- `cooperationCostUsd` (number or string or null, optional). Nullable exact USD amount fitting DECIMAL(18,2), maximum 9999999999999999.99; at most 18 significant digits and scale at most 2. Use decimal text to preserve cents.
- `cooperationSocialPlatforms` (array or null, optional).
- `cooperationFormats` (array or null, optional).
- `plannedPublishAt` (string or null, optional).
- `actualPublishAt` (string or null, optional).
- `remark` (string or null, optional).
- `autoCreateCrmCreator` (boolean or null, optional).
- `crmCreatorSnapshot` (object or null, optional).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `campaignName` (string, required).
- `estimatedViews` (integer or string or null, optional). Exact nonnegative signed-Long count; use decimal text beyond the safe JSON integer range.
- `actualViews` (integer or string or null, optional). Exact nonnegative signed-Long count; use decimal text beyond the safe JSON integer range.
- `mode` (string, optional, default "full"). full requires a complete CRM record; inline uses Campaign partial-entry rules without inventing unknown terms.

## `campaign2_cooperations_status_update`

Update one Campaign creator cooperation status. Use the current cooperation record and version when available.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `channel_id` (string, required).
- `platform` (integer, required).
- `status` (string, required).
- `version` (integer or null, optional).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `plan_note` (string or null, optional). Concise AI reason for this cooperation-stage action. Replaces AI notes only; user-written notes are preserved.

## `campaign2_discovery_action_result`

Read the original discovery action by its idempotency key without submitting again. Only state=succeeded confirms completion. Count addedCount for candidate additions.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `execution_key` (string, required).
- `action` (string, required).

## `campaign2_discovery_search`

Retrieve a page of creator matches for a Campaign discovery task using its search criteria and pagination cursor.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `task_id` (string, required). Positive Long correlation task ID. Does not authorize access to source-task results.
- `platform` (integer, required).
- `source_type` (integer, optional, default 1).
- `source_task_id` (string, optional). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `search_condition_snapshot` (object, required). Flat creator-search criteria, not the ordinary-page wrapper. Omit unset fields; null values are rejected. searchWords/excludeWords are complete keyword/target string pairs; targets must be 1, 2, 3, or 5. Reuse search_after exactly; do not put paging/execution fields inside this object.
- `execution_protocol_version` (integer, optional, default 1).
- `search_after` (string, optional).
- `page_size` (integer, optional).

## `campaign2_discovery_snapshot_get`

Read one historical Campaign discovery search condition and bounded creator result page.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `snapshot_id` (string, required). Positive signed-64-bit snapshot ID as a string.

## `campaign2_discovery_snapshot_save`

Save an immutable completed discovery page with resolved creator identities. Does not run a search or add candidates. Reuse request_id only for the same page payload; normal Campaign discovery uses conversation/list history instead of extra snapshots.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `request_id` (string, required). Stable request identity for this immutable page; a changed payload requires a different request_id.
- `platform` (integer, required).
- `condition` (object, required). Actual structured search conditions; embedded platform must equal the page platform.
- `page_num` (integer, required).
- `page_size` (integer, required).
- `creators` (array of object, required). Actual page order, no repeated identity; size must not exceed page_size. Empty results may be saved.
- `source_run_id` (string or null, optional). Canonical lowercase Run UUID for traceability; never an arbitrary label.
- `applied_version` (integer or string or null, optional). Applied settings version used for this page; use an exact decimal string above the safe JSON integer boundary.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_discovery_snapshots_list`

List bounded historical Campaign discovery search summaries by cursor.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `before_id` (string, optional). Positive signed-64-bit snapshot ID as a string.
- `limit` (integer, optional, default 20).

## `campaign2_invitation_pending_add`

Move creators returned by creator_search directly to invitation pending. Pass encrypted creator_id values; the server converts them to raw platform channel IDs. PROCESSING means accepted only. Check discovery_action_result with the original key.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `targets` (array of see live schema, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_invitations_automation_get`

Check the invitation automation configuration for a marketing plan.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_invitations_automation_switch`

Enable or disable automated invitations for this plan.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `enabled` (boolean, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_invitations_detail`

Read actual invitation history and frozen plaintext for one creator. Use optional dispatch_task_id from a previous detail response to pin the same task or legacy message bounds; omit for latest history. Does not prepare, apply, send or unlock contacts.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema, required).
- `dispatch_task_id` (string or null, optional). Optional dispatchTaskId copied exactly from detail response. A positive Long task ID or legacy:<receiverId>:<messageId>; omit to read latest history.

## `campaign2_invitations_import_collection`

Import eligible creators from a collection into a campaign’s pending invitation list. Provide 1–100 targets from the specified platform, or set select_all=true without targets to scan all four platforms (YouTube, Instagram, TikTok and X). The required platform does not limit a full import. Returns successCount and failureCount for the import. No invitations are sent by this call. Enabled automation may send them later.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `group_id` (string, required).
- `platform` (integer, required).
- `select_all` (boolean, optional, default false). Set true to include eligible creators across YouTube, Instagram, TikTok and X, regardless of the required platform value. Omit targets or pass an empty list. With false, provide 1–100 explicit targets matching platform.
- `targets` (array of see live schema, optional).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_invitations_list`

Read the current invitation list. pending allows waiting or queued; sent allows unreplied, readUnreply, replied or bounce. Failures, bounces and uncertain delivery results are in sent/bounce. Do not use pending/failed. Uses scoped Campaign permissions and preserves actual unknown, empty and zero values.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `view` (string, optional, default "pending").
- `status_group` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `min_sub` (integer or string or null, optional).
- `max_sub` (integer or string or null, optional).
- `regions` (array of string, optional).

## `campaign2_invitations_metrics`

Read aggregate invitation activity for this plan; use the invitation list for individual recipients.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_invitations_preflight`

Check the exact 1–100 selected pending creators without creating a task, unlocking email or charging sending quota. This is the authoritative contact and configuration diagnosis.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `targets` (array of see live schema, required).

## `campaign2_invitations_readiness`

Check plan-level invitation readiness; use preflight for specific pending recipients.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_invitations_recipient_preview`

Preview the invitation for one selected Campaign recipient.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema, required).

## `campaign2_invitations_regions`

Read the current invitation region options. pending allows waiting or queued; sent allows unreplied, readUnreply, replied or bounce. Failures, bounces and uncertain delivery results are in sent/bounce. Do not use pending/failed. Uses scoped Campaign permissions and preserves actual unknown, empty and zero values.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `view` (string, optional, default "pending").
- `status_group` (string or null, optional, default null).

## `campaign2_invitations_send`

Preview and show the actual recipients, sender, effective content and schedule. Wait for explicit confirmation of the preview by default. Urgency or third-party approval alone is insufficient. Proceed without a reply only if the current user explicitly authorized direct execution without another confirmation and the entire preview is within scope. In that case, first explain the impact and say 'Tell me immediately if I should stop.' Start accepts 1–100 creators. Resend and retry each accept one. Query unknown results and never automatically resend.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `action` (string, required).
- `targets` (array of see live schema, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `phase` (string, required).
- `confirmation_token` (string, optional).
- `confirmed` (boolean, optional).

## `campaign2_invitations_send_result`

Read the original sending attempt by its idempotency key. Accepted does not mean sent or delivered.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `execution_key` (string, required).

## `campaign2_invitations_sender_options`

Read sender accounts for this Campaign through its unique invitation project and creator-owned account directory. Returns all available Gmail, enterprise, Outlook and Nox business identities. auth_info_id and primary_project_id are exact decimal strings. Copy invitation_sender for available accounts into settings.sender; account_settings_read_only describes account management, not Campaign send permission. This is read-only and does not confirm sender selection, quota or sending.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_invitations_sequence`

Read the outreach sequence and its configured rounds for this plan.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_invitations_settings_apply`

Apply saved invitation settings for the plan or selected recipient.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema or null, optional, default null).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_invitations_settings_get`

Read the plan’s invitation settings, or the settings for a specific recipient.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema or null, optional, default null).

## `campaign2_invitations_settings_reset`

Discard unapplied invitation edits in the plan or one creator scope. Preserves applied settings and sent history.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema or null, optional).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_invitations_settings_save`

Save the full invitation settings draft for the campaign or the selected creator. This replaces the existing draft in that scope. Omitted fields may be lost. Read the current settings first and preserve unchanged fields. Saving does not apply settings, enable automation, or send email. Provide readable email content. Use sender.type (1 Gmail, 2 enterprise, 3 Nox, 4 Outlook) and sender.authInfoIds from sender-options. Sender aliases are normalized. In target scope, provide a non-empty rounds array from settings-get and preserve its structure. Legacy contents-only settings are for global scope. For a frozen legacyContents journey, preserve all round timing fields and edit copy only.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema or null, optional, default null).
- `settings` (object, required). Read settings-get first and preserve unchanged fields. Drafts may be incomplete. Use sender.type and sender.authInfoIds from sender-options; Nox type 3 preserves selected business sender IDs. Only content and timing are editable in a target scope. In target scope, provide a non-empty rounds array from settings-get and preserve its structure. Legacy contents-only settings are for global scope. For a frozen legacyContents journey, preserve all round timing fields and edit copy only.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_invitations_state`

Change invitation state. Bulk cancel waiting or queued invitations in ONE request with targets (1-1000 creators), or all_matching plus expected_count and optional min_sub/max_sub/regions filters. For queued cancellation set status_group=queued: creators already sent, sending, uncertain, replied or otherwise changed are skipped; other cancellable creators continue. Report data.cancelledCount and data.skippedCount, including zero cancellations. Waiting is the default strict scope. Never loop single-creator cancellation for a batch. Choose exactly one scope: target, task_id, targets, all_matching. Batch scopes only support action=cancel; status_group is only valid with targets or all_matching. All-matching queued counts may shrink but must not grow beyond expected_count.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `action` (string, required).
- `target` (see live schema or null, optional, default null).
- `task_id` (string or null, optional, default null).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `targets` (array of see live schema, optional, default []).
- `all_matching` (boolean, optional, default false).
- `expected_count` (integer or null, optional, default null).
- `min_sub` (integer or string or null, optional).
- `max_sub` (integer or string or null, optional).
- `regions` (array of string, optional, default []).
- `status_group` (string or null, optional, default null). Batch cancellation only. queued skips completed or changed creators; waiting (default) uses strict cancellation.

## `campaign2_invitations_task`

Look up the progress of an invitation dispatch task by its task ID.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `task_id` (string, required).

## `campaign2_not_interested_list`

Read the current Campaign not-interested list with pagination, platform counts, profile status and plan notes. For YouTube, Instagram and TikTok pass returned creator_id directly to Campaign write targets. X (platform 3) has creator_id=null and raw channel_id; creator-token tools do not support X.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `platform` (integer, optional). 1 YouTube, 3 X, 6 Instagram, 10 TikTok. Omit for all platforms.
- `source` (string, optional).
- `creator_id` (string, optional). Encrypted creator ID for exact identity filtering; never a relation_id.
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `channel_id` (string, optional).
- `filters` (object, optional). Server-side table filters: OR within a field, AND between fields; applied before pagination.

## `campaign2_not_interested_mark`

Mark creators returned by creator_search as not interested. Pass encrypted creator_id values; the server converts them to raw platform channel IDs. PROCESSING means accepted only. Check discovery_action_result with the original key. Invited creators including bounces are skipped.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `targets` (array of see live schema, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_not_interested_restore`

Restore 1–100 selected creators from one campaign’s Not interested list to its candidates using relation_ids. Omit select_all or set it to false. This tool cannot restore the entire list in one request.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `relation_ids` (array of string, required).
- `select_all` (boolean, optional). Only false is accepted by this tool. Specify 1–100 relation_ids to restore selected records.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_notes_save`

Edit a plan note only when the user requests it; preserves concurrent-edit protection. AI selection reasons belong in candidate/invitation/cooperation actions, not this USER-note endpoint.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `target` (see live schema, required).
- `stage` (string, required).
- `plan_note` (string, required).
- `previous_plan_note` (string, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_plan_create`

Create a Campaign2 draft using an allocated ID. Does not apply settings or send invitations. Uses the existing Campaign create/update Skill Credit price (default 1); quota is checked before mutation.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `settings` (object, required). Editable Campaign plan fields; preserve unknown returned extensions and explicit null clears. Do not include id/campaignId/creatorUid/memberUidList/status/version control fields. Save and apply are separate.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_plan_delete`

Preview the Campaign soft deletion and show the user which plan will be affected. Wait for explicit confirmation of the preview by default. Urgency or third-party approval alone is insufficient. Proceed without a reply only if the current user explicitly authorized direct execution without another confirmation and the entire preview is within scope. In that case, first explain the impact and say 'Tell me immediately if I should stop.'

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `phase` (string, required).
- `confirmation_token` (string, optional).
- `confirmed` (boolean, optional).

## `campaign2_plan_get`

Read a marketing plan’s saved detail and settings by Campaign ID.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_plan_init`

Allocate a new Campaign ID; does not create or apply a plan.

- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_plan_list`

Find accessible marketing plans by name, date or invitation status and return one page of results.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 10).
- `keyword` (string, optional).
- `start_time` (integer, optional).
- `end_time` (integer, optional).
- `invite_status` (integer, optional). Invitation status wire code: 1 to invite, 2 inviting, 3 paused, 4 finished, 5 queued, 6 limited. Omit for all statuses.

## `campaign2_plan_members`

Update the plan’s member list using the supplied member UIDs.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `member_uids` (array or null, required). Complete desired formal member list; [] or null removes optional members while preserving the creator. Exact account identities, not display names. Duplicate identities are deduplicated by the server.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_plan_metrics`

Read the overview metrics for one marketing plan.

- `campaign_id` (string, required). Campaign ID, kept as a string.

## `campaign2_plan_overview`

Read the plan overview for the requested timezone when supplied.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `timezone` (string, optional, default "Asia/Shanghai"). The server overview uses this fixed business timezone. Omit to use the same default.

## `campaign2_plan_settings_apply`

Apply the saved plan draft. Does not apply invitation settings or send email. Uses the existing Campaign create/update Skill Credit price (default 1); quota is checked before mutation.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
