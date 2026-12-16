---
name: qa-checklist
description: The Quality and Compliance checklist every Qissa Studio episode must pass before publishing. Use when reviewing a finished episode video.
---

# QA checklist

Extract frames to look at the video (for example
`ffmpeg -i episode.mp4 -vf fps=1/3,scale=360:-1 frames/%03d.png`) and read the script, shot list and bible.

Fail the episode if any of these is false. Give numbered, specific fixes (shot id and what to change).

## Story and continuity

1. The first 2 seconds contain the hook.
2. The episode ends on the planned cliffhanger.
3. Each character looks like their bible description in every shot (face, hair, clothing, mark).
4. Names, places and facts match the bible and earlier episodes.

## Technical

5. 1080x1920, 61 to 90 seconds, plays to the end without frozen or black frames.
6. Voice is clear, matches the speaker, and is never cut off. Music does not drown the voice.
7. Arabic captions are correct, readable, right-to-left, inside the safe area (not hidden by app buttons), and match the voice.
8. No warped faces, extra fingers or garbled text in images that a viewer would notice.

## Compliance

9. No real person's likeness, no brand logos, no copyrighted characters or music.
10. Nothing against TikTok or Instagram community guidelines: no graphic violence, sexual content, self-harm, hate, or dangerous acts.
11. Nothing that is likely to offend the Gulf audience on religion, culture or the state.
12. The post caption is ready, and the AI-generated label will be applied (check the Publisher's note).

## Result

Comment `QA PASS` or `QA FAIL` with the list. Pass → assign to the Publisher. Fail → back to the Producer
(or the Head Writer for story problems). After the second failed round, set `blocked` and ask the Showrunner.
