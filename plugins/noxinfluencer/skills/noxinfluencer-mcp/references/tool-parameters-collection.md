# MCP tools for collection

## `add_collection_creators`

Add up to 100 creators from one platform to up to 100 collections. Provide creator_ids or channel_ids, never both. Return requested, added and already saved counts. This can use credits.

- `channel_ids` (array of string or null, optional, default null).
- `collection_ids` (array of string, required).
- `creator_ids` (array of string or null, optional, default null).
- `idempotency_key` (string, required).
- `platform` (string, required).

## `apply_collection_add_to_crm`

Request a CRM import for one collection and platform. Existing CRM entries are skipped. Return acceptance and the requested count, which may exceed the number actually added.

- `collection_id` (string, required).
- `idempotency_key` (string, required).
- `platform` (string, required).

## `apply_collection_batch_copy`

Copy selected creators to up to 20 destination collections while keeping source entries. Return counts and results by destination. This can use credits.

- `idempotency_key` (string, required).
- `selector` (see live schema, required).
- `target_collection_ids` (array of string, required).

## `apply_collection_batch_delete`

Remove the reviewed creator entries from their source collection using the unchanged selector and confirmation token. Return applied and skipped counts.

- `confirmation_token` (string, required).
- `idempotency_key` (string, required).
- `selector` (see live schema, required).

## `apply_collection_batch_label`

Add or remove specified labels on selected creators in one collection. Removal clears matching label assignments. Return applied and skipped counts. This can use credits.

- `idempotency_key` (string, required).
- `label_ids` (array of integer, required).
- `operation` (string, required).
- `selector` (see live schema, required).

## `apply_collection_batch_move`

Move confirmed creators to one destination and remove moved entries from the source. Creators already in the destination stay in the source. Requires the preview token and returns applied and skipped counts. This can use credits.

- `confirmation_token` (string, required).
- `idempotency_key` (string, required).
- `selector` (see live schema, required).
- `target_collection_id` (string, required).

## `apply_collection_refresh`

Request updated creator data for the selected collection entries. Return acceptance and the requested count. Updated metrics may arrive later. This can use credits.

- `idempotency_key` (string, required).
- `selector` (see live schema, required).

## `apply_collection_refresh_email`

Request an asynchronous lookup of missing emails for selected creators, filtered matches or all entries in one collection and platform. Returns estimated eligible and skipped counts. Acceptance does not confirm completion. This can use credits. No outreach is sent.

- `idempotency_key` (string, required).
- `selector` (see live schema, required).

## `apply_collection_unlock_audience`

Unlock audience analytics for the confirmed collection selection using its preview token. This can consume quota. Return requested, successful and failed counts.

- `confirmation_token` (string, required).
- `idempotency_key` (string, required).
- `selector` (see live schema, required).

## `create_collection`

Create a named creator collection with private, public or member-only visibility. Return its ID and sharing scope. This can use credits.

- `description` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `members_uid` (array of string or null, optional, default null).
- `name` (string, required).
- `scope` (string, optional, default "private").

## `create_collection_export`

Start an export of a specified number of saved creators from one collection and platform using the requested filters, fields and mode. Return an export ID and status. Export quota may apply.

- `collection_id` (string, required).
- `cooperation_status` (array of integer or null, optional, default null).
- `count` (integer, required).
- `email_contact_status` (array of integer or null, optional, default null).
- `email_only` (boolean or null, optional, default null).
- `exclude_not_in` (boolean or null, optional, default null).
- `field_keys` (array of string or null, optional, default null).
- `follower_max` (integer or null, optional, default null).
- `follower_min` (integer or null, optional, default null).
- `idempotency_key` (string, required).
- `keyword` (string or null, optional, default null).
- `label_ids` (array of integer or null, optional, default null).
- `language` (string or null, optional, default "en").
- `mode` (string, optional, default "full").
- `nox_categories` (array of integer or null, optional, default null).
- `offer_status` (array of integer or null, optional, default null).
- `platform` (string, required).
- `regions` (array of string or null, optional, default null).
- `remark_label_ids` (array of integer or null, optional, default null).
- `reply_likelihood` (array of integer or null, optional, default null).
- `web_url` (string or null, optional, default null).

## `delete_collection`

Preview the impact of deleting one collection by ID. After approval, execute with the preview token and an idempotency key to delete the collection and return the result.

- `collection_id` (string, optional).
- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).

## `get_collection`

Look up one collection by ID to inspect its owner, sharing scope, members and per-platform counts.

- `collection_id` (string, required).

## `get_collection_import_template`

Get the English or Chinese spreadsheet template name and download URL for importing creators into a collection. No file is uploaded.

- `language` (string, optional).

## `list_collection_items`

Search saved creators in one collection on YouTube, Instagram or TikTok. Return matching rows, column definitions and page totals for the selected platform.

- `collection_id` (string, required).
- `cooperation_status` (array of integer or null, optional, default null).
- `email_contact_status` (array of integer or null, optional, default null).
- `email_only` (boolean or null, optional, default null).
- `exclude_not_in` (boolean or null, optional, default null).
- `follower_max` (integer or null, optional, default null).
- `follower_min` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `label_ids` (array of integer or null, optional, default null).
- `nox_categories` (array of integer or null, optional, default null).
- `offer_status` (array of integer or null, optional, default null).
- `order` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 10).
- `platform` (string, required).
- `regions` (array of string or null, optional, default null).
- `remark_label_ids` (array of integer or null, optional, default null).
- `reply_likelihood` (array of integer or null, optional, default null).
- `sort_by` (string or null, optional, default null).

## `list_collection_resources`

Query saved creator rows across the authorized account's collections for a platform, returning columns and pagination. This tool does not enumerate available filter options or a standalone tag catalog; do not present result rows or column definitions as those options.

- `collection_ids` (array of string or null, optional, default null).
- `cooperation_status` (array of integer or null, optional, default null).
- `email_contact_status` (array of integer or null, optional, default null).
- `email_only` (boolean or null, optional, default null).
- `exclude_not_in` (boolean or null, optional, default null).
- `follower_max` (integer or null, optional, default null).
- `follower_min` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `label_ids` (array of integer or null, optional, default null).
- `nox_categories` (array of integer or null, optional, default null).
- `offer_status` (array of integer or null, optional, default null).
- `order` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 10).
- `platform` (string, required).
- `regions` (array of string or null, optional, default null).
- `remark_label_ids` (array of integer or null, optional, default null).
- `reply_likelihood` (array of integer or null, optional, default null).
- `sort_by` (string or null, optional, default null).

## `list_collections`

Find collections owned by or shared with this account. Filter by keyword or ownership and return a page of collections with account totals and limits.

- `keyword` (string, optional).
- `ownership` (string, optional, default "all").
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `sort` (string, optional, default "newest").

## `preview_collection_add_to_crm`

Preview adding all creators from one collection and platform to CRM. Return a count and sample without modifying CRM.

- `collection_id` (string, required).
- `platform` (string, required).

## `preview_collection_batch_copy`

Estimate a creator copy across the selected destination collections. Return the matched count and sample rows without adding entries.

- `selector` (see live schema, required).
- `target_collection_ids` (array of string, required).

## `preview_collection_batch_delete`

Count and sample the creators selected for removal from a collection. Return a single-use confirmation token without removing any entries.

- `selector` (see live schema, required).

## `preview_collection_batch_label`

Estimate how many saved creators match a label addition or removal. Return a sample and the expected effect without changing labels.

- `label_ids` (array of integer, required).
- `operation` (string, required).
- `selector` (see live schema, required).

## `preview_collection_batch_move`

Preview moving selected creators into one collection. Return the matched count, sample, estimate of entries already in the destination and a confirmation token without moving entries.

- `selector` (see live schema, required).
- `target_collection_id` (string, required).

## `preview_collection_refresh`

Estimate a creator data refresh for a collection selection. Return the matched count and sample rows without starting the refresh.

- `selector` (see live schema, required).

## `preview_collection_refresh_email`

Estimate missing-email lookups for selected collection entries. Return a sample and counts for eligible creators and those with email already saved. This starts no refresh job and sends no outreach.

- `selector` (see live schema, required).

## `preview_collection_unlock_audience`

Preview audience unlocking for a collection selection. Return a matched count, sample, estimated impact and single-use token for review. No audience data is unlocked.

- `selector` (see live schema, required).

## `update_collection`

Edit an existing collection by ID. Changing its scope or member list can revoke access. Return the updated collection ID, name and visibility.

- `collection_id` (string, required).
- `description` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `members_uid` (array of string or null, optional, default null).
- `name` (string or null, optional, default null).
- `scope` (string or null, optional, default null).

## `validate_collection_add_to_crm`

Check a collection ID and platform for adding the entire platform selection to CRM. Return the selection scope without creating CRM entries.

- `collection_id` (string, required).
- `platform` (string, required).

## `validate_collection_batch_copy`

Validate a collection selector and up to 20 destination collection IDs for copying creators. Return the selection scope without copying records.

- `selector` (see live schema, required).
- `target_collection_ids` (array of string, required).

## `validate_collection_batch_delete`

Check the source collection, platform and selection format for removing saved creators. Return validation details without resolving or removing records.

- `selector` (see live schema, required).

## `validate_collection_batch_label`

Check a collection selector, add or remove operation and up to 100 label IDs. Return the normalized request without changing labels.

- `label_ids` (array of integer, required).
- `operation` (string, required).
- `selector` (see live schema, required).

## `validate_collection_batch_move`

Check the source selector and one destination collection ID for a move. Return the normalized selection scope without moving creators.

- `selector` (see live schema, required).
- `target_collection_id` (string, required).

## `validate_collection_refresh`

Check the platform and selection format for refreshing saved creator data. Return the collection and selection mode without starting a refresh.

- `selector` (see live schema, required).

## `validate_collection_refresh_email`

Check the collection, platform and selector format for a missing-email refresh. Return validation details without looking up addresses or sending mail.

- `selector` (see live schema, required).

## `validate_collection_unlock_audience`

Validate the collection and creator selector for audience access. Return the selection mode without unlocking any audience data.

- `selector` (see live schema, required).
