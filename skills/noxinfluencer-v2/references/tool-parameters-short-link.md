# MCP tools for short-link

## `get_short_link`

Inspect one tracking link by ID for a date range. Return page views, unique visitors, a trend and breakdowns by country, device and referrer.

- `end_time` (string, optional).
- `short_link_id` (string, required).
- `start_time` (string, optional).

## `list_short_links`

Find saved tracking links by keyword and time range. Return a page of links with result counts.

- `end_time` (string, optional).
- `keyword` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `start_time` (string, optional).

## `prepare_short_link_effect_export`

Prepare a single-use download link for a tracking link's performance report over the specified time range. Return the URL and expiry.

- `end_time` (string, optional).
- `short_link_id` (string, required).
- `start_time` (string, optional).

## `prepare_short_link_list_export`

Prepare a one-time Short Link list export after one bounded bulk authorization query for explicit IDs, or one complete page of at most 100 objects for select_all.

- `end_time` (string, optional).
- `ids` (array of string, optional).
- `keyword` (string or null, optional).
- `select_all` (boolean, optional, default false).
- `start_time` (string, optional).

## `update_short_link`

Replace the title of an existing tracking link by ID. Return the saved link and update status. The destination URL is unchanged.

- `idempotency_key` (string, required).
- `short_link_id` (string, required).
- `title` (string, required).
