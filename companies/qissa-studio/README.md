# Qissa Studio

An AI-run studio, built for [Paperclip](https://github.com/paperclipai/paperclip), that makes short
Arabic drama and mystery series for TikTok and Instagram Reels. Each episode is a 60 to 90 second
vertical motion comic: AI still images with slow zoom and pan, up to 3 short AI video clips, an
Arabic voice and Arabic captions. It costs about USD 1 to 1.50 in outside services per episode.

The package follows the [Agent Companies specification](https://agentcompanies.io/specification).
"Qissa Studio" is a working name.

## How the studio works

```
Trend Researcher ──brief──▶ Showrunner ──episode tasks──▶ Head Writer
                                                            │ script + shot list
                                                            ▼
                                          (pilot) board approves the script
                                                            ▼
Growth Analyst ◀──links── Publisher ◀──QA pass── QA Editor ◀──video── Producer
      │
      └──daily metrics + weekly report──▶ Showrunner
```

## Org chart

| Agent | Title | Reports to | Skills |
|---|---|---|---|
| `showrunner` | Showrunner (CEO) | board | paperclip, series-bible, spend-guard |
| `trend-researcher` | Trend Researcher | showrunner | paperclip, trend-research |
| `head-writer` | Head Writer | showrunner | paperclip, series-bible, episode-script |
| `producer` | Producer | showrunner | paperclip, series-bible, motion-comic, spend-guard |
| `qa-editor` | Quality & Compliance Editor | showrunner | paperclip, series-bible, qa-checklist |
| `publisher` | Publisher | showrunner | paperclip, publish-episode |
| `growth-analyst` | Growth & Revenue Analyst | showrunner | paperclip, pull-metrics, spend-guard |

All agents run on Claude Code (`claude_local`).

## Schedules (Asia/Riyadh)

| Routine | Agent | When |
|---|---|---|
| Weekly trend brief | trend-researcher | Fridays 10:00 |
| Weekly plan | showrunner | Saturdays 09:00 |
| Daily publish check | publisher | every day 18:00 (posts go out at 21:00) |
| Daily metrics | growth-analyst | every day 23:00 |

Starter tasks: **Studio setup check** and **Launch the first series** (both for the Showrunner).

## Budget guard

Paperclip tracks Claude usage but not outside services, so the `spend-guard` skill keeps a ledger
of image, video and voice spend and stops production at the monthly cap (default USD 20, set by
`QISSA_MONTHLY_CAP_USD`). The production script checks the cap before every paid call.

## What you need

| Item | Used for | Cost |
|---|---|---|
| A server running Paperclip 24/7, with Node 20+, ffmpeg and `fonts-noto-core` | everything | about USD 20 a month |
| Claude Code signed in on that server | all agents | your Claude plan |
| [fal.ai](https://fal.ai) API key (`FAL_KEY`) | images and video clips | inside the USD 20 cap |
| Google Cloud API key with Text-to-Speech enabled (`GOOGLE_TTS_API_KEY`) | Arabic voice | free tier covers it |
| Buffer account with your TikTok and Instagram (professional) channels, connected in Paperclip **Apps → Buffer** | posting and metrics | Buffer plan |

## Getting started

1. Import the company (from a checkout of this repo, with Paperclip running):

   ```bash
   paperclipai company import companies/qissa-studio \
     --include company,agents,projects,issues,tasks,skills \
     --target new --new-company-name "Qissa Studio"
   ```

2. Add the secrets `FAL_KEY` and `GOOGLE_TTS_API_KEY` for the Producer.
3. Connect Buffer under **Apps** and grant it to the Publisher and the Growth Analyst.
4. Let the Showrunner run **Studio setup check**. It reports anything missing and recommends a
   video model for `QISSA_VIDEO_MODEL`.
5. Approve the first series pitch, then approve each pilot script as it arrives.

## Platform notes

- Every post carries the AI-generated label.
- TikTok's Creator Rewards excludes fully AI-generated content with minimal original input, so the
  studio plans revenue around brand deals, affiliate offers and Instagram programs.
- Posting goes through Buffer so the studio doesn't need its own TikTok or Meta developer apps.

## License

MIT. See [LICENSE](LICENSE).
