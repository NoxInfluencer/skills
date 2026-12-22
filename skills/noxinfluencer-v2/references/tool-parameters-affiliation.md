# MCP tools for affiliation

## `delete_affiliation_campaign`

Preview deletion of the specified affiliate campaign. After approval, execute with the confirmation token and idempotency key to delete it and return the result.

- `campaign_id` (string, required).
- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).

## `get_affiliation_campaign`

Retrieve the configuration of one accessible affiliate campaign by campaign ID.

- `campaign_id` (string, required).

## `get_affiliation_campaign_overview`

Summarize visits, orders, sales, commission and cost per sale for an affiliate campaign over an optional time range.

- `campaign_id` (string, required).
- `end_time` (string, optional).
- `start_time` (string, optional).

## `get_affiliation_member_import_template`

Get the English or Chinese spreadsheet template name and download URL for affiliate member imports. This does not enroll members.

- `language` (string, optional).

## `get_affiliation_member_overview`

Retrieve one affiliate member's overview by member ID to inspect their campaign participation.

- `member_id` (string, required).

## `get_affiliation_member_performance`

Get visits, orders, sales and commissions for one affiliate member over a selected period. Return totals and performance entries.

- `end_time` (string, optional).
- `member_id` (string, required).
- `start_time` (string, optional).

## `get_affiliation_member_track_detail`

Break down tracked visits for one affiliate member by country, device and referrer over an optional time range.

- `end_time` (string, optional).
- `member_id` (string, required).
- `start_time` (string, optional).

## `get_last_affiliation_store`

Look up the ID of the most recently used affiliate store for resuming work in that store.

No input parameters.

## `list_active_affiliation_members`

List active members of an affiliate campaign for the selected period. Return paginated member entries and totals.

- `campaign_id` (string, required).
- `end_time` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `start_time` (string, optional).

## `list_affiliation_campaigns`

Find affiliate campaigns for a store by optional product or status. Return a page of matching campaigns and totals.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `product_id` (string, optional).
- `status` (integer, optional).
- `store_id` (string, required).

## `list_affiliation_member_promotions`

Find promotions attributed to an affiliate member by member ID and time range. Return a page of promotions with counts.

- `end_time` (string, optional).
- `member_id` (string, required).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `start_time` (string, optional).

## `list_affiliation_stores`

List affiliate stores available to the account and return any store authorization guidance. This does not connect a new store.

No input parameters.

## `list_pending_affiliation_members`

List pending members of an affiliate campaign for the selected period. Return a page of pending entries and totals without activating anyone.

- `campaign_id` (string, required).
- `end_time` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `start_time` (string, optional).

## `prepare_affiliation_campaign_export`

Prepare a single-use download URL for a specified affiliate campaign and reporting period. Return the link and expiry. Export credits may apply on download.

- `campaign_id` (string, required).
- `end_time` (string, optional).
- `start_time` (string, optional).
