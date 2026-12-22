# MCP tools for dispute-feedback

## `get_dispute`

Inspect an accessible dispute by ID. Return its description, reported creator, visibility, review decision and evidence count without downloading evidence.

- `dispute_id` (string, required).

## `get_feedback_inbox`

List only the account’s feedback tickets with unread replies. Return a page of ticket summaries, the matching ticket count and total unread reply count without marking replies as read.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_creator_dispute_records`

Look up visible dispute records by creator ID. Returns creator details, the reported total count and one page of records. Pages start at 1 and default to 20 records, with a maximum of 50.

- `creator_id` (string, required).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_dispute_options`

Look up the available dispute types, visibility choices and review statuses for interpreting reports and choosing filters.

No input parameters.

## `list_feedback`

Browse the account's feedback tickets by optional status. Return a page of tickets and total counts.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `status` (string, optional).

## `list_feedback_notifications`

Check for unread feedback replies. Return the unread count, latest feedback ID and most recent reply time.

No input parameters.

## `list_my_disputes`

Find disputes filed by this account by creator, date, type or review status. Return a page of the account's own reports.

- `creator_name` (string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 10).
- `review_statuses` (array of integer, optional).
- `start_at` (string or null, optional, default null).
- `type_codes` (array of integer, optional).

## `prepare_feedback_attachment_download`

Prepare a single-use URL for one attachment on an accessible feedback ticket. Return the temporary download link, file name hint and expiry.

- `attachment_id` (string, required).
- `feedback_id` (string, required).

## `reply_feedback`

Send a reply to your existing NoxInfluencer support ticket using its feedback ID. Closed tickets cannot receive replies. Returns the ticket and message IDs.

- `feedback_id` (string, required). Ticket ID returned by submit_feedback or list_feedback.
- `idempotency_key` (string, required).
- `message` (string, required).

## `search_disputes`

Search accessible dispute reports by creator name, date or type. Return up to 50 entries per page and total counts.

- `creator_name` (string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 10).
- `review_statuses` (array of integer, optional).
- `start_at` (string or null, optional, default null).
- `type_codes` (array of integer, optional).

## `submit_feedback`

Send feedback to NoxInfluencer support and create a ticket. Returns the ticket and message IDs. Reuse the same idempotency key when retrying the same submission.

- `category` (string, optional).
- `idempotency_key` (string, required).
- `message` (string, required).
- `source` (string, optional).
- `title` (string or null, optional).

## `update_dispute`

Replace the types and description of a pending dispute by ID. Keeps the existing evidence and preserves visibility unless explicitly changed. Returns the verified record with the evidence count.

- `description` (string, required).
- `dispute_id` (string, required).
- `idempotency_key` (string, required).
- `type_codes` (array of integer, required).
- `visibility` (string, optional).

## `withdraw_dispute`

Preview withdrawal of a pending or approved dispute. After approval, execute with the token and idempotency key to withdraw the report and return its new status.

- `confirmation_token` (string, optional).
- `dispute_id` (string, required).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
