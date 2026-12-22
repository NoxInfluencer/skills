# MCP tools for marketing-plan

## `campaign2_plan_settings_save`

Save a patch to the campaign settings draft. Omitted fields are preserved. A boolean acceptApply also changes whether creators can apply immediately, before the draft is applied. Saving does not send invitations.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `settings` (object, required). Editable Campaign plan fields; preserve unknown returned extensions and explicit null clears. Do not include id/campaignId/creatorUid/memberUidList/status/version control fields. Save and apply are separate.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_plan_status`

Set the existing Campaign master automation status; manual operations and history remain available.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `active` (boolean, required).
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.

## `campaign2_products_add`

Add one existing product-center record or inline product to a Campaign. mode=draft saves only; mode=apply applies only this product and preserves unrelated draft edits. Existing matching products are preserved. No fixed search/create sequence is required.

- `campaign_id` (string, required). Campaign ID, kept as a string.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
- `product_collect_id` (string, optional).
- `product` (object, optional).
- `mode` (string, required).
- `product_kind` (string, optional).
- `service_type` (integer, optional).

## `campaign2_search_condition_get`

Read a plan’s saved filters for the selected discovery search type.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `search_type` (integer, optional). 1 ordinary search (manual paging), 2 AI matching, 3 AI expansion. Read defaults to 1; saving requires an explicit value.

## `campaign2_search_condition_save`

Save a JSON-object search condition snapshot. search_type is required: 1 ordinary search for manual paging, 2 AI matching, 3 AI expansion. This saves filters only; it does not start search or invitation sending.

- `campaign_id` (string, required). Positive signed 64-bit Campaign ID as a string, at most 9223372036854775807.
- `condition` (string, required). JSON-serialized object, never prose. For the ordinary search page (search_type=1), preserve platform, operator, accurate, wordsList, searchFilter and hideChannelFilter from condition-get/page schema. Saving does not execute a search. Embedded platform must be 1/3/6/10 and match the outer platform. channelIdRange is at most 100 nonblank strings and requires either outer or embedded platform.
- `search_type` (integer, required). 1 ordinary search (manual paging), 2 AI matching, 3 AI expansion. Read defaults to 1; saving requires an explicit value.
- `platform` (integer, optional). 1 YouTube, 3 X, 6 Instagram, 10 TikTok; must match condition.platform when both are supplied.
- `idempotency_key` (string, required). Stable key for one operation; reuse after unknown outcomes.
