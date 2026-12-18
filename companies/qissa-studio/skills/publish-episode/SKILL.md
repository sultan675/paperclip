---
name: publish-episode
description: Prepare a ready-to-post pack for a QA-approved Qissa Studio episode (final video, cover, TikTok and Instagram captions, hashtags, posting time) for the board to post by hand, then record the live links. Use for every episode that passed QA.
---

# Prepare an episode for posting

The board (Sultan) posts to TikTok and Instagram by hand. The studio never logs in to either app.
Your job is to make posting take him under two minutes, then record what he posted.

## 1. Build the posting pack

Put everything on the episode task:

- **Attachments:** the final `episode-NNN.mp4` and `cover.jpg` from the Producer (re-attach them if
  they are only on an older comment, so the pack is in one place).
- **Document `posting-pack`**, in this order, each part ready to copy:

```
## Post: <series name> - الحلقة <N>
Post on: <date>, 21:00 (Riyadh)

### TikTok caption
<hook line> <question for comments>
الحلقة <N> 
#<series tag> #<tag> #<tag> #<tag>

### Instagram caption
<same as TikTok, may be up to 2 lines longer>
#<series tag> #<tag> #<tag> #<tag> #<tag>

### Before you press Post
- TikTok: More options → turn on "AI-generated content".
- Instagram: Advanced settings → turn on "AI info" (the AI label).
- Instagram: post it as a Reel, use cover.jpg as the cover, keep "Share to feed" on.
- Pick a sound in the app only if the video has no music; keep its volume low.
```

Caption rules: Arabic, under 150 characters before the hashtags, end with a question that invites
comments, 3 to 5 hashtags mixing broad Arabic tags and the series tag. No links in captions.

## 2. Hand it to the board

1. Create an `ask_user_questions` interaction on the episode task with two short-text questions:
   "TikTok link" and "Instagram link" (both optional, so he can answer one at a time), with the
   continuation set to wake you.
2. Set the task to `in_review` with one comment: "Ready to post: <series> ep <N>, planned <date> 21:00.
   Pack and files are on this task. Paste the links here when posted."

## 3. After he answers

- Record both links in a comment and add the episode line (number, title, cliffhanger, links) to
  the series bible's episode log.
- Mark the task `done`.
- If a planned time has passed by more than 2 days without links, add one short reminder comment.
  Never send more than one reminder per episode.

## Rules

- At most 3 episodes ready per day, so the board is never flooded.
- Keep the posting order: never mark episode N+1 ready before episode N is posted.
