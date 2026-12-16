---
name: motion-comic
description: Produce a Qissa Studio episode as a motion comic (AI still images with slow zoom and pan, 2 or 3 short AI video clips, Arabic voice, burned-in Arabic captions, 1080x1920 MP4). Use when an approved script and shot list need to become a finished video.
---

# Motion-comic production

The studio's format, chosen to fit a USD 20 monthly budget: mostly still images that move slowly,
with at most 3 short AI video clips per episode for the key moments (the hook and the cliffhanger).
Expected outside spend is about USD 1 to 1.50 per episode. Voice uses Google Cloud Text-to-Speech,
whose free tier (1 million characters a month for Chirp 3 HD voices) covers the studio's volume.

## Requirements

- Node 20+, `ffmpeg` and `ffprobe` on the server, and an Arabic font (`fonts-noto-core` on Ubuntu provides Noto Naskh Arabic).
- Secrets bound to the Producer: `FAL_KEY` (fal.ai) and `GOOGLE_TTS_API_KEY` (Google Cloud, Text-to-Speech API enabled).
- Settings (environment, optional unless noted):

| Variable | Default | Meaning |
|---|---|---|
| `QISSA_VIDEO_MODEL` | none, **required for video shots** | fal image-to-video model id, chosen at setup (cheapest that looks good) |
| `QISSA_VIDEO_USD_PER_SEC` | `0.05` | price used for the spend check; set it to the chosen model's price |
| `QISSA_IMAGE_MODEL` | `fal-ai/flux-1/schnell` | fal text-to-image model id |
| `QISSA_IMAGE_USD` | `0.01` | price per image used for the spend check |
| `QISSA_MAX_VIDEO_SHOTS` | `3` | hard limit of video shots per episode |
| `QISSA_CAPTION_FONT` | `Noto Naskh Arabic` | caption font name |
| `QISSA_DATA_DIR` | `~/qissa-data` | shared folder for the spend ledger (same for every agent) |

## Steps

1. Make an episode folder in the workspace: `episodes/<series-slug>/ep-<NNN>/`.
2. Turn the Head Writer's shot list into `episode.json` (format: [references/episode-format.md](references/episode-format.md)).
   Copy each character's fixed visual description from the series bible into every prompt where they
   appear, and reuse the series `style` and `seed`, so faces and look stay the same.
3. Check the cost, then run the steps. Each step skips files that already exist, so a re-run only
   redoes what is missing. To regenerate one shot, delete its file and run the step again.

```bash
S=<skill-dir>/scripts/produce.mjs   # <skill-dir> = the folder this SKILL.md was loaded from
node $S plan     episodes/<series>/ep-007   # prints the estimated spend
node $S images   episodes/<series>/ep-007   # one still per shot
node $S videos   episodes/<series>/ep-007   # animates the stills of video shots
node $S voice    episodes/<series>/ep-007   # Arabic voice per line
node $S assemble episodes/<series>/ep-007   # out/episode-007.mp4 + out/cover.jpg
```

   Exit code 2 means the monthly cap was reached. Stop, set the task to `blocked` and tell the Showrunner.
4. Look at the stills before the video step. Regenerate a still at most twice if a face or detail is clearly wrong.
5. Attach `out/episode-NNN.mp4` and `out/cover.jpg` to the task, with a comment that gives the length
   and this episode's spend (`node <skill-dir>/scripts/spend.mjs status`).

## Craft notes

- The first shot is the hook. Make it a video shot or a strong close-up, and put the series title on it (`title`).
- The last shot is the cliffhanger. Use a video shot when budget allows.
- Aim for 61 to 90 seconds total (videos over one minute qualify for more programs). 15 to 25 shots of 3 to 5 seconds each.
- Alternate `motion` values so consecutive shots don't move the same way.
- Music: only royalty-free tracks the studio owns, stored under `assets/music/`. Never use trending sounds from the apps in the file itself; the Publisher can add an in-app sound when posting.
