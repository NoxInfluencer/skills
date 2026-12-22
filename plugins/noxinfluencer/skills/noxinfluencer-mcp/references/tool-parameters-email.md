# MCP tools for email

## `add_email_recipients`

Add up to 100 recipients to a standalone email task. Existing and requested recipients combined must not exceed 500. Return added, failed and unchanged counts without sending email.

- `add_source` (integer, optional, default 3).
- `idempotency_key` (string, required).
- `platform` (string or null, optional, default null).
- `recipients` (array of see live schema, required).
- `task_id` (string, required).

## `cancel_scheduled_email_task`

Cancel a scheduled send for one standalone email task. Return cancellation and schedule status. Messages already dispatched cannot be recalled.

- `idempotency_key` (string, required).
- `task_id` (string, required).

## `create_email_task`

Create a named standalone email task with optional team members and sender settings. Return the task ID, readback status and available readiness details. This does not send email.

- `auth_info_ids` (array or null, optional).
- `idempotency_key` (string, required).
- `members` (array or null, optional).
- `name` (string, required).
- `send_auth_type` (integer or null, optional).

## `delete_email_product`

Preview removing an attached product from a standalone email task by email product ID. Execute after approval with the token and idempotency key to remove the association and return the result.

- `confirmation_token` (string, optional).
- `email_product_id` (string, required).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
- `task_id` (string, required).

## `delete_email_recipients`

Preview removal of 1–100 recipients from a standalone email task with at most 500 recipients. After approval, execute with the confirmation token and idempotency key to remove the reviewed entries and return counts.

- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
- `recipient_ids` (array of string, optional).
- `task_id` (string, required).

## `get_email_recipient_filter`

Inspect the current recipient rules for one standalone email task. Return effective audience size, missing-email counts and reply-likelihood distribution.

- `task_id` (string, required).

## `get_email_recipient_import_template`

Get the English or Chinese recipient import spreadsheet name and download URL. This does not upload a file or add recipients.

- `language` (string, optional).

## `get_email_team_summary`

Aggregate sending, delivery, opens, replies and follow-up metrics for up to 20 standalone email tasks over an optional date range.

- `end_at` (string, optional).
- `start_at` (string, optional).
- `task_ids` (array of string, required).

## `list_email_attachments`

List attachment metadata for a standalone email task by ID. Return attachment references without downloading file contents.

- `task_id` (string, required).

## `list_email_drafts`

Search unsent standalone email drafts by keyword. Return up to 20 draft entries per page and a continuation flag.

- `keyword` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_email_products`

Inspect the products attached to one standalone email task. Return its product entries and primary project ID without editing the message.

- `task_id` (string, required).

## `list_email_recipient_filter_options`

Get the supported values for configuring email recipient filters without looking up individual recipients.

No input parameters.

## `list_email_recipient_filter_tasks`

List standalone email tasks available as recipient filter criteria. The source list must contain at most 20 tasks before filtering. Return eligible task options and their count without changing recipients.

No input parameters.

## `list_email_recipients`

List the recipients already attached to one standalone email task. Return a page of entries with the task and primary project IDs.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `task_id` (string, required).

## `list_email_sender_accounts`

List authorized sender accounts and selection settings. Provide a task ID to see the sender choices currently applied to that task.

- `task_id` (string, optional).

## `list_email_tasks`

Find standalone email tasks by keyword and return up to 20 per page with a continuation flag. Filter by status only when the result set before status filtering contains at most 20 tasks.

- `keyword` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `status` (integer, optional).

## `list_email_team_breakdown`

Compare team members' outreach performance across up to 20 standalone email tasks. Return paginated statistics for the requested time range.

- `end_at` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `start_at` (string, optional).
- `task_ids` (array of string, required).

## `list_email_templates`

Browse reusable email templates available to the account, optionally filtered by language. Return a page of templates and totals.

- `language` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `prepare_email_attachment_download`

Prepare a single-use download URL for one attachment belonging to the specified standalone email task. Return expiry and file name information.

- `attachment_id` (string, required).
- `task_id` (string, required).

## `replace_email_products`

Replace a standalone email task's entire product selection with up to five saved product IDs. An empty list clears the selection. Return the resulting items and count.

- `idempotency_key` (string, required).
- `product_collect_ids` (array of string, required).
- `task_id` (string, required).

## `save_email_content`

Save changes to a standalone email task's subject, body, footer or follow-up settings. This can overwrite existing content. Return the task ID and save status without sending mail.

- `content_type` (integer or null, optional, default null).
- `footer_text` (string or null, optional, default null).
- `html_body` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `round_days` (integer or null, optional, default null).
- `round_time_enum` (string or null, optional, default null).
- `subject` (string or null, optional, default null).
- `task_id` (string, required).
- `text_body` (string or null, optional, default null).

## `save_email_template`

Save a named private or public email template with a language, subject and both HTML and plain-text bodies. Return the template ID and visibility without sending email.

- `html_body` (string, required).
- `idempotency_key` (string, required).
- `language` (string, required).
- `name` (string, required).
- `scope` (string, required).
- `subject` (string, required).
- `text_body` (string, required).

## `update_email_recipient_filter`

Change a standalone email task's saved audience filters, which can exclude recipients. Return the resulting effective count and reply-likelihood breakdown without sending mail.

- `collection_ids` (array of string, optional).
- `contacted_scope` (string or null, optional, default null).
- `coop_statuses` (array of integer, optional).
- `crm_contact_scope` (string or null, optional, default null).
- `email_task_ids` (array of string, optional).
- `idempotency_key` (string, required).
- `task_id` (string, required).

## `update_email_sender`

Set the sending method and applicable account IDs for one standalone email task. This replaces the sender selection and returns readiness or setup issues without sending email.

- `auth_info_ids` (array of integer or null, optional, default null).
- `idempotency_key` (string, required).
- `send_auth_type` (integer, required).
- `task_id` (string, required).

## `use_email_template`

Apply a saved template to an existing standalone email task. This replaces its current subject and body. Return the saved content after verification without sending the email.

- `idempotency_key` (string, required).
- `task_id` (string, required).
- `template_id` (string, required).
