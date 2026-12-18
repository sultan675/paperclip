---
name: pull-metrics
description: Collect Qissa Studio's TikTok and Instagram numbers from the board each week (typed numbers or screenshots of the apps' analytics), and turn them into the weekly report for the Showrunner. Use for the weekly metrics routine.
---

# Weekly metrics

The studio has no connection to TikTok or Instagram; the board posts by hand. So numbers come
from the board once a week. Keep the ask small: one request a week, never more.

## 1. Ask (Friday)

On the weekly metrics task, create an `ask_user_questions` interaction for the board with the
continuation set to wake you:

- "Followers now on TikTok" and "Followers now on Instagram" (short text).
- "Attach screenshots or type the numbers": for each episode posted in the last 14 days, the
  views, likes, comments, shares, saves and average watch time from TikTok Studio and Instagram
  Insights. Screenshots of each post's analytics page are the easiest.

Set the task to `in_review` with a comment listing the episodes you need numbers for (with links).

## 2. Read and record

Read the typed answers and the attached screenshots (open each image and read the numbers on it).
Append rows to `metrics/episodes.csv` in the workspace:
`date,platform,series,episode,views,likes,comments,shares,saves,avg_watch_seconds,followers`.
Leave a field empty when a number is not shown. Never guess a number.

## 3. Weekly report

A document named `weekly-report` on the task, for the Showrunner:

1. Totals: views, follower change, outside spend (`spend-guard`), cost per 1,000 views.
2. Top 3 and bottom 3 episodes, and the most likely reason (hook, topic, length, posting time).
3. Three concrete instructions for next week: what to do more of and less of.
4. Revenue: progress toward program thresholds (TikTok Creator Rewards needs 10,000 followers and
   100,000 views in 30 days, and it excludes fully AI-generated content with minimal original
   input), and brand or affiliate ideas once an account passes 10,000 followers.

Then assign the report to the Showrunner and mark the weekly task `done`.

If the board does not answer by Saturday 09:00, write the report from what you have and say
which numbers were missing.
