---
name: episode-script
description: Write one Arabic short-series episode for Qissa Studio (hook, 60-90 second story, cliffhanger) with a shot list ready for motion-comic production. Use for every episode task assigned to the Head Writer.
---

# Episode script

## Inputs

- The episode task from the Showrunner (episode number, the beat to hit, publish date).
- The series bible and the previous episode's script and cliffhanger.
- The latest trend brief (hooks and formats that work right now).

## Output: three documents on the task

1. `script`: the episode in Arabic.
   - **Hook (first 2 seconds):** a line or image that makes people stop scrolling: a question, a shock, a secret.
   - **Recap (optional, under 5 seconds):** one line that reminds viewers of the last cliffhanger.
   - **Story (60 to 80 seconds):** one clear turn per episode. Show conflict between characters.
   - **Cliffhanger (last 3 to 5 seconds):** a reveal or a threat left unresolved, and the line "تابعوا الحلقة القادمة".
2. `shots`: the shot list as a table: id (`s01`...), kind (`image` or `video`, at most 3 video,
   used for the hook and the cliffhanger), what we see (with the bible's fixed descriptions),
   motion, speaker, the Arabic line, and seconds. 15 to 25 shots, total 61 to 90 seconds.
3. `post`: a caption idea in Arabic (under 150 characters, ends with a question to drive comments)
   and 3 to 5 hashtags, mixing broad Arabic tags with the series tag.

## Craft rules

- Short spoken lines: under 15 words each. Viewers read the captions while they listen.
- Every episode must work for someone who never saw the earlier ones.
- End every episode with an open question. Never resolve the main mystery before the season finale.
- Write natural Arabic. Avoid literal translations of English idioms.
- Follow the bible's content rules.

## Hand-off

During the pilot (the studio's first 10 episodes), request board approval of the script with
`request_board_approval` linked to the task (title "Approve script: <series> ep <N>", summary: the
hook, the turn and the cliffhanger in 3 lines), then set the task to `in_review`. After approval,
assign to the Producer. After the pilot, assign straight to the Producer.
