---
slug: studio-setup
name: Studio setup check
assignee: showrunner
project: series-production
---

Check that everything the studio needs is in place, then report to the board in one comment with
a checklist of what works and what is missing. Do not spend money in this task.

1. Secrets bound to the Producer: `FAL_KEY` and `GOOGLE_TTS_API_KEY`. Confirm they are set (never print them).
2. `QISSA_VIDEO_MODEL` and `QISSA_VIDEO_USD_PER_SEC` are set for the Producer. If not, research
   fal.ai's current image-to-video models and recommend the cheapest one that keeps faces stable,
   with its price per second, for the board to set.
3. `ffmpeg`, `ffprobe`, Node 20+ and an Arabic font (Noto Naskh Arabic) exist on the server.
4. All agents share the same `QISSA_DATA_DIR`, and `spend.mjs status` shows the USD 20 cap.
5. The posting connection (Buffer, under Apps) is connected and granted to the Publisher and the
   Growth Analyst, and `list_channels` shows one TikTok and one Instagram channel.
6. The Google Text-to-Speech Arabic voices available to the key: list 3 male and 3 female
   Chirp 3 HD voice names for the series bible.
