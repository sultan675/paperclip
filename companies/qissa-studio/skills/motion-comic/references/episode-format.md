# episode.json format

```json
{
  "series": "al-bayt-al-akhir",
  "episode": 7,
  "title": "البيت الأخير - الحلقة ٧",
  "style": "cinematic digital painting, moody lighting, Gulf setting, consistent character design",
  "seed": 421337,
  "voices": {
    "narrator": "ar-XA-Chirp3-HD-Charon",
    "Layla": "ar-XA-Chirp3-HD-Aoede",
    "Faisal": "ar-XA-Chirp3-HD-Puck"
  },
  "music": "../../../assets/music/tension-01.mp3",
  "coverShot": "s01",
  "shots": [
    {
      "id": "s01",
      "kind": "video",
      "prompt": "close-up of Layla (28, long black hair, green abaya, small scar on left eyebrow) opening an old wooden door at night",
      "motionPrompt": "the door slowly creaks open, candle light flickers",
      "clipSeconds": 5,
      "speaker": "narrator",
      "line": "لم تكن ليلى تعلم أن هذا الباب سيغيّر حياتها.",
      "seconds": 4
    },
    {
      "id": "s02",
      "kind": "image",
      "prompt": "wide shot of a dusty majlis lit by one lantern, Layla standing in the doorway",
      "motion": "zoom-in",
      "speaker": "Layla",
      "line": "من هنا؟"
    }
  ]
}
```

Fields:

- `shots[].kind`: `image` (still with motion) or `video` (the still is animated by the video model). At most 3 video shots.
- `shots[].prompt`: what the still shows. Include the character's fixed description from the series bible every time.
- `shots[].motion`: `zoom-in` (default), `zoom-out`, `pan-left` or `pan-right`. Image shots only.
- `shots[].motionPrompt` and `clipSeconds`: for video shots. Keep `clipSeconds` at 5 or below.
- `shots[].speaker` and `line`: the spoken Arabic line. The speaker must be a key of `voices`.
- `shots[].caption`: on-screen text if it should differ from `line` (for example a shorter version). Defaults to `line`.
- `shots[].seconds`: minimum time on screen (default 3). A shot always lasts at least as long as its line plus a short pause.
- `voices`: Google Cloud Text-to-Speech voice names. Check the current Arabic voice list in the Google Cloud console at setup and record the chosen voices in the series bible.
- `music`: optional path to a royalty-free track, relative to the episode folder.
