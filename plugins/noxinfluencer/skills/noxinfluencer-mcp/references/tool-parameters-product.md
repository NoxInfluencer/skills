# MCP tools for product

## `create_product`

Create a Product Center item from a custom name, a public product link, or an external product ID with its product type. Return the product ID and creation result. This can use credits.

- `brand` (string or null, optional, default null).
- `currency` (string or null, optional, default null).
- `custom_tag_ids` (array of string or null, optional, default null).
- `description` (string or null, optional, default null).
- `external_product_id` (string or null, optional, default null).
- `first_category_id` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `link` (string or null, optional, default null). Product reference URL; creation stores metadata, not an arbitrary URL extraction request.
- `name` (string or null, optional, default null).
- `price_max` (number or string or null, optional, default null).
- `price_min` (number or string or null, optional, default null).
- `product_type` (string or integer or null, optional, default null).
- `remark` (string or null, optional, default null).
- `second_category_id` (string or null, optional, default null).
- `third_category_id` (string or null, optional, default null).
- `thumbnail_url` (string or null, optional, default null).

## `delete_product`

Preview deletion of one saved Product Center item by ID. After approval, execute with the confirmation token and idempotency key to delete it and return the result.

- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
- `product_collect_id` (string, required).

## `delete_product_tag`

Preview deletion of a custom Product Center tag. After approval, execute with the token and idempotency key to remove the tag and return its deletion status.

- `confirmation_token` (string, optional).
- `idempotency_key` (string, optional).
- `phase` (string, optional).
- `tag_id` (string, required).

## `get_product`

Retrieve one saved Product Center item by product_collect_id, including its product link, category, tags and price information.

- `product_collect_id` (string, required).

## `list_product_tags`

List custom tag names and IDs in the account's Product Center for identifying tags on saved products.

No input parameters.

## `list_products`

List products saved in the authorized account's Product Center. This does not search the TikTok Shop marketplace. If the user asks to find products without specifying the scope and context does not resolve it, ask whether they mean saved Product Center products or marketplace search before calling this tool.

- `custom_tag_ids` (array of string or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `max_created_at` (string or null, optional, default null).
- `min_created_at` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `product_type` (string or integer or null, optional, default null).

## `update_product`

Edit a saved Product Center item by ID. Supplied metadata, pricing, category or tags can replace existing values. Return the updated product result.

- `brand` (string or null, optional, default null).
- `currency` (string or null, optional, default null).
- `custom_tag_ids` (array of string or null, optional, default null).
- `description` (string or null, optional, default null).
- `first_category_id` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `name` (string or null, optional, default null).
- `price_max` (number or string or null, optional, default null).
- `price_min` (number or string or null, optional, default null).
- `product_collect_id` (string, required).
- `remark` (string or null, optional, default null).
- `second_category_id` (string or null, optional, default null).
- `third_category_id` (string or null, optional, default null).
- `thumbnail_url` (string or null, optional, default null).

## `update_product_tag`

Rename a custom Product Center tag by ID, replacing its existing name. Return the tag ID and update result.

- `idempotency_key` (string, required).
- `name` (string, required).
- `tag_id` (string, required).
