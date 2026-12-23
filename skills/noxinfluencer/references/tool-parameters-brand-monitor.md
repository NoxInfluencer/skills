# MCP tools for brand-monitor

## `add_brand_monitor`

Add a catalog brand by ID to the account's monitored brands. Return whether the change was applied and the monitor status. Monitoring limits and credit charges may apply.

- `brand_id` (string, required).
- `idempotency_key` (string, required).

## `create_brand_content_export`

Start an export of content matching a brand, platform, time range and content filters. Return a job ID and status. Export quota may apply.

- `avg_views_max` (integer or null, optional, default null).
- `avg_views_min` (integer or null, optional, default null).
- `brand_id` (string, required).
- `comments_max` (integer or null, optional, default null).
- `comments_min` (integer or null, optional, default null).
- `content_type` (integer or null, optional, default null).
- `countries` (array of string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `interactive_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interactive_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interval_month` (integer or null, optional, default null).
- `language` (string or null, optional, default "en").
- `languages` (array of string or null, optional, default null).
- `likes_max` (integer or null, optional, default null).
- `likes_min` (integer or null, optional, default null).
- `mention_type` (integer or null, optional, default null).
- `platform` (string, required).
- `promotion_types` (array of integer or null, optional, default null).
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `video_title` (string or null, optional, default null).
- `web_url` (string or null, optional, default null).

## `create_brand_influencer_export`

Start an export of creators promoting one brand on one platform. Choose either filters or up to 100 explicit creator IDs. Return an export ID and status. Export quota may apply.

- `ages` (array of string or null, optional, default null).
- `brand_id` (string, required).
- `channel_interactive_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `channel_interactive_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `countries` (array of string or null, optional, default null).
- `creator_ids` (array of string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `follower_max` (integer or null, optional, default null).
- `follower_min` (integer or null, optional, default null).
- `gender` (string or null, optional, default null).
- `idempotency_key` (string, required).
- `interactive_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interactive_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interval_month` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `language` (string or null, optional, default "en").
- `languages` (array of string or null, optional, default null).
- `last_promotion_days` (integer or null, optional, default null).
- `platform` (string, required).
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `web_url` (string or null, optional, default null).

## `create_brand_product_export`

Start an export of a brand's promoted YouTube products for the selected period using filters or up to 100 product IDs. Return the export ID and status. Export quota may apply.

- `avg_followers_max` (number or null, optional, default null).
- `avg_followers_min` (number or null, optional, default null).
- `avg_price_max` (number or null, optional, default null).
- `avg_price_min` (number or null, optional, default null).
- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `engagement_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `engagement_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `idempotency_key` (string, required).
- `interaction_quality_index_max` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `interaction_quality_index_min` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `interval_month` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `language` (string or null, optional, default "en").
- `platform` (string, required).
- `product_ids` (array of string or null, optional, default null).
- `profile_purity_max` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `profile_purity_min` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `share_of_voice_max` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `share_of_voice_min` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `total_channels_max` (integer or null, optional, default null).
- `total_channels_min` (integer or null, optional, default null).
- `total_views_max` (integer or null, optional, default null).
- `total_views_min` (integer or null, optional, default null).
- `traffic_efficiency_index_max` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `traffic_efficiency_index_min` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `web_url` (string or null, optional, default null).

## `create_brand_tag_export`

Start an export of brand tag metrics for a platform and period using the supplied tag filters. Return the export ID and status. Export quota may apply.

- `avg_views_max` (integer or null, optional, default null).
- `avg_views_min` (integer or null, optional, default null).
- `brand_id` (string, required).
- `content_type` (integer or null, optional, default null).
- `countries` (array of string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `engagement_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `engagement_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `idempotency_key` (string, required).
- `interval_month` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `language` (string or null, optional, default "en").
- `languages` (array of string or null, optional, default null).
- `platform` (string, required).
- `related_content_rate_max` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `related_content_rate_min` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `total_channels_max` (integer or null, optional, default null).
- `total_channels_min` (integer or null, optional, default null).
- `total_contents_max` (integer or null, optional, default null).
- `total_contents_min` (integer or null, optional, default null).
- `total_views_max` (integer or null, optional, default null).
- `total_views_min` (integer or null, optional, default null).
- `web_url` (string or null, optional, default null).

## `get_brand_competition_matrix`

Compare a brand with competing brands on one platform and optional country. Return per-brand video, engagement and estimated price metrics with chart bounds.

- `brand_id` (string, required).
- `country` (string or null, optional, default null).
- `platform` (string, required).

## `get_brand_cooperate_matrix`

Compare brand collaborations on one platform over a selected period. Return per-brand reach and cost-per-engagement metrics with chart bounds.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_defense_gap`

Compare cooperation and prospect percentages by tag for one brand, platform and time range. Return the top creators for each segment to assess coverage gaps.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_influencer_portrait`

Summarize creators associated with one brand and platform for a reporting period. Return follower tiers, leading categories and aggregate counts.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_monitor`

Check one monitored brand by ID. Return brand details, access status and available quota information without unlocking data.

- `brand_id` (string, required).

## `get_brand_product_category`

Break down a brand's promoted YouTube products by category for a reporting period. Return category names, product counts and percentages.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_product_pp_analysis`

Rank a brand's YouTube products by creator profile purity for the selected period. Return the highest and lowest purity groups and leaders by average follower count.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_product_promotion_distinction`

Inspect how creator distribution differs across a brand's leading promoted YouTube products. Return top products and their channel distributions for the reporting period.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_product_promotion_matrix`

Compare promoted products for one brand on YouTube over a selected period. Return product-level reach, share of voice, engagement and efficiency metrics.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_product_pub_trend`

Track new and total promoted products for one brand on YouTube over the selected period. Return dated counts.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_product_sov_analysis`

Compare share of voice among a brand's promoted YouTube products. Return leading products, their top-three combined share and the remaining share for the period.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `get_brand_product_tae_analysis`

Rank a brand's YouTube products by traffic efficiency for the selected period. Return the highest and lowest efficiency groups and the leaders by interaction quality.

- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `interval_month` (integer or null, optional, default null).
- `platform` (string, required).
- `start_at` (string or null, optional, default null).

## `list_brand_content`

Find content mentioning or promoting a brand on a selected platform. Filter by period, content type or engagement and return paginated content metrics.

- `avg_views_max` (integer or null, optional, default null).
- `avg_views_min` (integer or null, optional, default null).
- `brand_id` (string, required).
- `comments_max` (integer or null, optional, default null).
- `comments_min` (integer or null, optional, default null).
- `content_type` (integer or null, optional, default null).
- `countries` (array of string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `interactive_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interactive_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interval_month` (integer or null, optional, default null).
- `languages` (array of string or null, optional, default null).
- `likes_max` (integer or null, optional, default null).
- `likes_min` (integer or null, optional, default null).
- `mention_type` (integer or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `platform` (string, required).
- `promotion_types` (array of integer or null, optional, default null).
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `video_title` (string or null, optional, default null).

## `list_brand_influencers`

Find creators promoting a brand on YouTube, Instagram or TikTok. Filter by period, audience or performance and return up to 100 matching creators per page with promotion metrics.

- `ages` (array of string or null, optional, default null).
- `brand_id` (string, required).
- `channel_interactive_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `channel_interactive_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `countries` (array of string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `follower_max` (integer or null, optional, default null).
- `follower_min` (integer or null, optional, default null).
- `gender` (string or null, optional, default null).
- `interactive_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interactive_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interval_month` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `languages` (array of string or null, optional, default null).
- `last_promotion_days` (integer or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `platform` (string, required).
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).

## `list_brand_monitors`

List brands monitored by this account. Return a page of saved monitors and total counts.

- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).

## `list_brand_products`

Search products promoted by a brand on YouTube by period, keyword, price or performance. Return paginated product metrics.

- `avg_followers_max` (number or null, optional, default null).
- `avg_followers_min` (number or null, optional, default null).
- `avg_price_max` (number or null, optional, default null).
- `avg_price_min` (number or null, optional, default null).
- `brand_id` (string, required).
- `end_at` (string or null, optional, default null).
- `engagement_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `engagement_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interaction_quality_index_max` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `interaction_quality_index_min` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `interval_month` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `platform` (string, required).
- `profile_purity_max` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `profile_purity_min` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `share_of_voice_max` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `share_of_voice_min` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `total_channels_max` (integer or null, optional, default null).
- `total_channels_min` (integer or null, optional, default null).
- `total_views_max` (integer or null, optional, default null).
- `total_views_min` (integer or null, optional, default null).
- `traffic_efficiency_index_max` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.
- `traffic_efficiency_index_min` (number or null, optional, default null). Relative index: 1 is the comparison baseline; 1.1 is 1.1 times baseline. Pass the index unchanged, not as a percentage.

## `list_brand_tags`

Find tags associated with a brand's content on one platform by period, keyword or performance filters. Return ranked tag metrics with pagination.

- `avg_views_max` (integer or null, optional, default null).
- `avg_views_min` (integer or null, optional, default null).
- `brand_id` (string, required).
- `content_type` (integer or null, optional, default null).
- `countries` (array of string or null, optional, default null).
- `end_at` (string or null, optional, default null).
- `engagement_rate_max` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `engagement_rate_min` (number or null, optional, default null). Decimal ratio: 0.05 = 5%, not 5. Ratios can exceed 1 (100%); values are not automatically rescaled.
- `interval_month` (integer or null, optional, default null).
- `keyword` (string or null, optional, default null).
- `languages` (array of string or null, optional, default null).
- `page_num` (integer, optional, default 1).
- `page_size` (integer, optional, default 20).
- `platform` (string, required).
- `related_content_rate_max` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `related_content_rate_min` (number or null, optional, default null). Decimal proportion: 0.05 = 5%, 1 = 100%. Null means unavailable, not zero.
- `sort_by` (string or null, optional, default null).
- `sort_order` (string or null, optional, default null).
- `start_at` (string or null, optional, default null).
- `total_channels_max` (integer or null, optional, default null).
- `total_channels_min` (integer or null, optional, default null).
- `total_contents_max` (integer or null, optional, default null).
- `total_contents_min` (integer or null, optional, default null).
- `total_views_max` (integer or null, optional, default null).
- `total_views_min` (integer or null, optional, default null).

## `rank_brand_catalog`

Rank brands within a category by creators, videos, views or estimated budget. Optionally narrow by country and platform. Return rankings and the effective result limit.

- `category` (string, required).
- `category_level` (integer, optional, default 1).
- `countries` (array of string, optional).
- `limit` (integer, optional, default 20).
- `platform` (string or null, optional, default null).
- `sort_by` (string, optional, default "total_videos").
- `sort_order` (string, optional, default "desc").

## `search_brand_catalog`

Find brand IDs and catalog entries by keyword. Return up to 50 matches without adding a brand to the account's monitors.

- `keyword` (string, required).
- `page_size` (integer, optional, default 20).
