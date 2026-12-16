---
name: publish-episode
description: Publish a QA-approved Qissa Studio episode to TikTok and Instagram Reels with the Arabic caption, hashtags and the AI-generated label, then record the live links. Use for every episode that passed QA.
---

# Publish an episode

## The posting connection

The studio posts through a social-media connection that the board sets up in Paperclip
(**Apps**). The recommended one is **Buffer** (Paperclip's built-in Buffer connection, see
`doc/connections/BUFFER.md` in the Paperclip repo): one Buffer account connects both the TikTok
and the Instagram channels, its tools include `list_channels`, `upload_asset`, `create_post`
and post metrics, and Buffer already holds the TikTok and Instagram API approvals, so the studio
does not need its own developer apps.

If the board connected a different TikTok or Instagram tool, use that tool's equivalent actions.
If no posting tool is available to you, do not improvise: set the task to `blocked`, assign it
to the board with the video attached and the ready caption, and say which connection is missing.

## Steps

1. Read the QA pass comment, the `post` document and the planned publish time on the task.
2. Write the final caption in Arabic: the hook line, a question that invites comments, "الحلقة <N>",
   and 3 to 5 hashtags including the series tag. Under 150 characters before the hashtags.
3. Upload the video (and cover image) with the connection's asset upload, or give it the file
   URL if it asks for one.
4. Create one post per channel (TikTok and Instagram Reels) scheduled for the planned time
   (default: 21:00 Asia/Riyadh). Use scheduling, not "share now", unless the board asks.
   - Turn on the **AI-generated content** label on both platforms. If the tool has no field for it,
     add "#محتوى_مولد_بالذكاء_الاصطناعي" to the caption and tell the board in a comment.
   - Instagram: post as a Reel and share to the feed.
5. After the scheduled time, confirm both posts are live and record both links in a task comment,
   and add the episode line to the series bible's episode log.
6. Mark the task `done`.

## Rules

- At most 3 posts a day per account. Never post the same video twice to one account.
- Never delete or edit a live post without asking the Showrunner.
- Never reply to comments with anything other than friendly, short Arabic replies, and never share
  personal or company information.
