---
name: pull-metrics
description: Collect per-episode performance numbers from TikTok and Instagram (through the board's posting connection) and turn them into daily notes and a weekly report for the Showrunner. Use for the daily metrics routine and the weekly report.
---

# Pull metrics

## Source

Use the posting connection's analytics tools (for Buffer: its post metrics tools, such as
`get_aggregated_post_metrics`). If a number is not available through the tool, leave it blank
and say so. Never guess numbers.

## Daily (every evening)

For each episode published in the last 7 days, per platform: views, likes, comments, shares,
saves, average watch time, completion rate (if available), and followers gained. Post one comment
on the daily metrics task: a table plus two lines on what stands out.

Keep a running file `metrics/episodes.csv` in the workspace with one row per episode per platform
per day, so the weekly report can compare.

## Weekly report (Fridays)

A document named `weekly-report` on that week's metrics task, for the Showrunner:

1. Totals: views, followers, spend (from `spend-guard`), cost per 1,000 views.
2. Top 3 and bottom 3 episodes, and the most likely reason (hook, topic, length, posting time).
3. What to do more of and less of next week, as 3 concrete instructions.
4. Revenue: progress toward program thresholds (TikTok Creator Rewards needs 10,000 followers and
   100,000 views in 30 days, and it excludes fully AI-generated content with minimal original
   input), and brand or affiliate ideas once an account passes 10,000 followers.
