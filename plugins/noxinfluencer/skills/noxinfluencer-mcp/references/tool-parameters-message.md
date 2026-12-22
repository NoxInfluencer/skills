# MCP tools for message

## `cancel_scheduled_message`

Cancel a scheduled reply in one non-Campaign thread. Return the updated schedule and status. Messages already sent are unaffected.

- `idempotency_key` (string, required).
- `thread_id` (string, required).

## `delete_message_attachment`

Preview removal of one attachment listed for a non-Campaign thread. After approval, execute with the token and idempotency key to remove the reviewed attachment and return the result.

- `attachment_id` (string, required).
- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
- `thread_id` (string, required).

## `delete_message_template_attachment`

Preview removal of a file from a saved message template. After approval, execute with the token and idempotency key to remove the attachment and return the result.

- `attachment_id` (string, required).
- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
- `template_id` (string, required).

## `get_message_thread`

Open a non-Campaign conversation by thread ID and return messages, metadata and composer state. Opening the thread can mark messages as read, including for other team members when shared read status is enabled.

- `thread_id` (string, required).

## `list_message_attachments`

List attachment metadata for a non-Campaign thread by ID without downloading files. Use a returned attachment ID to identify a file for removal.

- `thread_id` (string, required).

## `list_message_coop_statuses`

Get the cooperation status choices available in the message center for identifying and filtering conversations.

No input parameters.

## `list_message_creator_filters`

List team collaborators available for message filtering. Return their user IDs, display names and role flags. The creator_ids filter expects these team IDs, not influencer profile IDs.

No input parameters.

## `list_message_project_filters`

Find non-Campaign projects for filtering conversations by keyword or team collaborator IDs. The upstream result must contain at most 100 projects before filtering. Return a page of choices and a continuation flag.

- `creator_ids` (array of string, optional).
- `keyword` (string, optional).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_message_template_attachments`

Look up the files attached to a saved reply template by ID. Return attachment metadata without downloading the files.

- `template_id` (string, required).

## `list_message_templates`

Find saved reply templates by language or keyword. Return matching template entries without inserting them into a conversation.

- `keyword` (string or null, optional, default null).
- `language` (string or null, optional, default null).

## `list_message_thread_projects`

Find accessible projects linked to a non-Campaign thread. Return the thread ID and related project entries, excluding Campaign projects.

- `thread_id` (string, required).

## `list_message_threads`

Find non-Campaign conversations by keyword, team collaborator, project, platform or status. Narrow the query if it matches over 100 channels or threads before pagination. Return a page of threads and a continuation flag.

- `business_id` (string or null, optional, default null).
- `business_kind` (string or null, optional, default null).
- `coop_status` (integer or null, optional, default null).
- `creator_ids` (array of string, optional).
- `keyword` (string or null, optional, default null).
- `label_id` (integer or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `platform` (string or null, optional, default null).
- `project_ids` (array of string, optional).
- `status` (string or null, optional, default null).

## `prepare_message_attachment_download`

Prepare a single-use download link for an attachment from a non-Campaign thread’s draft or messages. Checking the attachment opens the conversation and can mark messages as read for the user or team. Return the link, expiry and file name hint.

- `attachment_id` (string, required).
- `thread_id` (string, required).

## `prepare_message_template_attachment_download`

Prepare a single-use URL for an attachment on a specific reply template. Return download details and expiry.

- `attachment_id` (string, required).
- `template_id` (string, required).

## `save_message_draft`

Replace the draft body of a non-Campaign thread. Omitting html_body or providing blank text clears the body and can remove an otherwise empty draft. Return the saved draft, attachments and schedule state without sending a reply.

- `html_body` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `thread_id` (string, required).

## `save_message_template`

Save a named reusable reply template from HTML with an optional language. Return the template ID and saved content without sending a message.

- `html_body` (string, required).
- `idempotency_key` (string, required).
- `language` (string or null, optional, default null).
- `name` (string, required).
