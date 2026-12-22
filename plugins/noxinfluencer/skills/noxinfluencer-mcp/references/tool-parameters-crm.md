# MCP tools for crm

## `apply_crm_add_to_email`

Add selected CRM channels to an existing standalone email task. Return the number added and before and after recipient counts. No email is sent.

- `idempotency_key` (string, required).
- `selector` (see live schema, required).
- `task_id` (string, required).

## `apply_crm_batch_update`

Apply the confirmed owner, cooperation status, archive or label changes to the reviewed CRM selection. Requires its preview token and returns creation, update and skip counts.

- `archived` (boolean or null, optional, default null).
- `confirmation_token` (string, required).
- `coop_status` (integer or null, optional, default null).
- `idempotency_key` (string, required).
- `labels` (see live schema or null, optional, default null).
- `owner_user_uid` (string or null, optional, default null).
- `selector` (see live schema, required).

## `archive_crm_channel`

Archive one CRM channel by creator ID. Return the creator ID and archive status so the account can verify the change.

- `creator_id` (string, required).
- `idempotency_key` (string, required).

## `create_crm_export`

Start an export of selected CRM records with optional date bounds. Return an export ID and status for tracking. Export quota may apply.

- `end_at` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `selector` (see live schema, required).
- `start_at` (string or null, optional, default null).
- `web_url` (string or null, optional, default null).

## `create_crm_group`

Create a named CRM group with optional filters and visible team members. Return the saved group ID and name. This can use credits.

- `filter` (see live schema or null, optional, default null).
- `idempotency_key` (string, required).
- `name` (string, required).
- `visible_member_uids` (array of string, optional).

## `create_crm_label`

Create a named label in the CRM label catalog and return its identifier. This does not assign the label to channels.

- `idempotency_key` (string, required).
- `name` (string, required).

## `delete_crm_group`

Preview removal of an editable custom CRM group by ID. Fixed groups cannot be deleted. After approval, execute with the preview token and idempotency key to remove the group and return the result.

- `confirmation_token` (string, optional).
- `group_id` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).

## `delete_crm_label`

Preview deletion of a CRM label by ID. Deletion also removes references from custom view filters. The exact number of affected views is unavailable. After approval, execute with the preview token and idempotency key to delete the label and return the result.

- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `label_id` (integer, optional).
- `phase` (string, optional).

## `get_crm_channel`

Retrieve one CRM channel by creator ID, including the saved relationship details available to the account.

- `creator_id` (string, required).

## `get_crm_group`

Get a saved CRM group by ID to inspect its configuration, including its selection filters and visibility.

- `group_id` (string, required).

## `get_crm_import_template`

Get the file name and download URL for the Chinese or English CRM import spreadsheet template. This does not import records.

- `language` (string, optional).

## `list_crm_channels`

Find creator channels in the authorized CRM by group, filters or keyword. Return a page of matching records and result counts.

- `filter` (see live schema or null, optional, default null).
- `group_id` (string or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `keyword_type` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_crm_groups`

Find saved CRM groups by optional keyword and return matching group entries with pagination.

- `keyword` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_crm_labels`

Find CRM labels by optional keyword and return a page of label IDs and names for identifying existing tags.

- `keyword` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `prepare_crm_import_report_download`

Prepare a single-use download link for up to 100 failed or duplicate CRM import rows supplied by the caller. Return the link and expiry without retrying the import.

- `items` (array of see live schema, required).
- `report_type` (string, required).

## `preview_crm_add_to_email`

Preview adding CRM channels to a standalone email task. Return the match count and a sample without changing the task or sending email.

- `selector` (see live schema, required).
- `task_id` (string, required).

## `preview_crm_batch_update`

Preview a bulk CRM update. Return matched and existing counts, expected creations, a sample and a confirmation token without applying edits.

- `archived` (boolean or null, optional, default null).
- `coop_status` (integer or null, optional, default null).
- `labels` (see live schema or null, optional, default null).
- `owner_user_uid` (string or null, optional, default null).
- `selector` (see live schema, required).

## `restore_crm_channel`

Return an archived CRM channel to the active list by creator ID. Return the resulting archive status.

- `creator_id` (string, required).
- `idempotency_key` (string, required).

## `update_crm_channel`

Edit a CRM channel by creator ID. Supplied fields can replace its saved email, owner, display name, URL or cooperation status. Return the saved channel.

- `coop_status` (integer or null, optional, default null).
- `creator_id` (string, required).
- `email` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `owner_user_uid` (string or null, optional, default null).
- `remark_name` (string or null, optional, default null).
- `url` (string or null, optional, default null).

## `update_crm_group`

Edit a CRM group by ID and name. Replacing filters or visible members can change which channels appear or who can access the group. Return the save result.

- `filter` (see live schema or null, optional, default null).
- `group_id` (string, required).
- `idempotency_key` (string, required).
- `name` (string, required).
- `visible_member_uids` (array of string, optional).

## `update_crm_label`

Rename an existing CRM label by ID, replacing its name in the shared catalog. Return the saved label details.

- `idempotency_key` (string, required).
- `label_id` (integer, required).
- `name` (string, required).

## `validate_crm_add_to_email`

Check a CRM selection and the destination standalone email task. Return the task, primary project and selection details without adding recipients or sending email.

- `selector` (see live schema, required).
- `task_id` (string, required).

## `validate_crm_batch_update`

Check a CRM selector and proposed owner, status, archive or label changes. Return the normalized update scope without editing records.

- `archived` (boolean or null, optional, default null).
- `coop_status` (integer or null, optional, default null).
- `labels` (see live schema or null, optional, default null).
- `owner_user_uid` (string or null, optional, default null).
- `selector` (see live schema, required).
