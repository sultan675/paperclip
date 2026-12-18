#!/usr/bin/env node
// Qissa Studio motion-comic pipeline: still images + a few short video clips,
// Arabic voice, burned-in Arabic captions, 1080x1920 MP4. Needs Node 20+ and ffmpeg.
//
//   node produce.mjs <step> <episode-dir>
//   steps: plan | images | videos | voice | assemble | all
//
// <episode-dir>/episode.json describes the episode (see ../references/episode-format.md).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { assertFits, record } from "./spend.mjs";

const W = 1080;
const H = 1920;
const FPS = 30;

const cfg = {
  imageModel: process.env.QISSA_IMAGE_MODEL || "fal-ai/flux-1/schnell",
  imageUsd: Number(process.env.QISSA_IMAGE_USD || "0.01"), // per image; schnell is about $0.003 per megapixel
  videoModel: process.env.QISSA_VIDEO_MODEL || "",
  videoUsdPerSec: Number(process.env.QISSA_VIDEO_USD_PER_SEC || "0.05"),
  maxVideoShots: Number(process.env.QISSA_MAX_VIDEO_SHOTS || "3"),
  ttsLanguage: process.env.QISSA_TTS_LANGUAGE || "ar-XA",
  captionFont: process.env.QISSA_CAPTION_FONT || "Noto Naskh Arabic",
  task: process.env.PAPERCLIP_TASK_ID || null,
};

// ---------- helpers ----------

function loadEpisode(dir) {
  const file = path.join(dir, "episode.json");
  const ep = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(ep.shots) || ep.shots.length === 0) throw new Error("episode.json needs a non-empty shots array");
  const ids = new Set();
  for (const s of ep.shots) {
    if (!s.id || ids.has(s.id)) throw new Error(`every shot needs a unique id (problem: ${s.id})`);
    ids.add(s.id);
    if (!["image", "video"].includes(s.kind)) throw new Error(`shot ${s.id}: kind must be image or video`);
    if (!s.prompt) throw new Error(`shot ${s.id}: prompt is required`);
  }
  const videoShots = ep.shots.filter((s) => s.kind === "video").length;
  if (videoShots > cfg.maxVideoShots) {
    throw new Error(`episode has ${videoShots} video shots; the limit is ${cfg.maxVideoShots} (QISSA_MAX_VIDEO_SHOTS)`);
  }
  return ep;
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
  return p;
}

function falKey() {
  const key = process.env.FAL_KEY;
  if (!key) throw new Error("FAL_KEY is not set. Add it as a company secret and bind it to the Producer.");
  return key;
}

async function falRun(model, input) {
  const headers = { Authorization: `Key ${falKey()}`, "Content-Type": "application/json" };
  const submit = await fetch(`https://queue.fal.run/${model}`, { method: "POST", headers, body: JSON.stringify(input) });
  if (!submit.ok) throw new Error(`fal submit ${model} failed: ${submit.status} ${await submit.text()}`);
  const job = await submit.json();
  const statusUrl = job.status_url || `https://queue.fal.run/${model}/requests/${job.request_id}/status`;
  const responseUrl = job.response_url || `https://queue.fal.run/${model}/requests/${job.request_id}`;
  const deadline = Date.now() + 15 * 60 * 1000;
  for (;;) {
    if (Date.now() > deadline) throw new Error(`fal job ${job.request_id} timed out`);
    await new Promise((r) => setTimeout(r, 3000));
    const st = await fetch(statusUrl, { headers });
    if (!st.ok) continue;
    const body = await st.json();
    if (body.status === "COMPLETED") break;
    if (body.status === "FAILED" || body.error) throw new Error(`fal job failed: ${JSON.stringify(body)}`);
  }
  const res = await fetch(responseUrl, { headers });
  if (!res.ok) throw new Error(`fal result failed: ${res.status} ${await res.text()}`);
  return res.json();
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${res.status}: ${url}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}

function dataUri(file) {
  const ext = path.extname(file).slice(1).toLowerCase();
  const mime = ext === "png" ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
}

function probeDuration(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString();
  return Number(out.trim());
}

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
}

function stylePrompt(ep, shot) {
  return [shot.prompt, ep.style].filter(Boolean).join(", ");
}

// ---------- steps ----------

function plan(dir) {
  const ep = loadEpisode(dir);
  const images = ep.shots.length; // every shot needs a still (video shots animate their still)
  const videoSecs = ep.shots.filter((s) => s.kind === "video").reduce((n, s) => n + (s.clipSeconds || 5), 0);
  const est = images * cfg.imageUsd + videoSecs * cfg.videoUsdPerSec;
  console.log(`shots: ${ep.shots.length}, images: ${images}, video seconds: ${videoSecs}`);
  console.log(`estimated outside spend: $${est.toFixed(2)} (voice uses the Google free tier)`);
  return est;
}

async function images(dir) {
  const ep = loadEpisode(dir);
  const out = ensureDir(path.join(dir, "shots"));
  for (const shot of ep.shots) {
    const dest = path.join(out, `${shot.id}.jpg`);
    if (fs.existsSync(dest)) continue; // keep earlier results; delete the file by hand to regenerate
    assertFits(cfg.imageUsd, `image ${shot.id}`);
    const input = { prompt: stylePrompt(ep, shot), image_size: "portrait_16_9", num_images: 1, output_format: "jpeg" };
    if (shot.seed ?? ep.seed) input.seed = shot.seed ?? ep.seed;
    const result = await falRun(cfg.imageModel, input);
    const url = result.images?.[0]?.url;
    if (!url) throw new Error(`no image returned for ${shot.id}: ${JSON.stringify(result).slice(0, 300)}`);
    await download(url, dest);
    record(cfg.imageUsd, `ep${ep.episode} ${shot.id} image`, cfg.task);
    console.log(`image ${shot.id} done`);
  }
}

async function videos(dir) {
  const ep = loadEpisode(dir);
  const shots = ep.shots.filter((s) => s.kind === "video");
  if (shots.length === 0) return;
  if (!cfg.videoModel) throw new Error("QISSA_VIDEO_MODEL is not set. Pick a cheap fal image-to-video model at setup.");
  const out = ensureDir(path.join(dir, "shots"));
  for (const shot of shots) {
    const dest = path.join(out, `${shot.id}.mp4`);
    if (fs.existsSync(dest)) continue;
    const still = path.join(out, `${shot.id}.jpg`);
    if (!fs.existsSync(still)) throw new Error(`run the images step first: ${still} is missing`);
    const secs = shot.clipSeconds || 5;
    const cost = secs * cfg.videoUsdPerSec;
    assertFits(cost, `video clip ${shot.id}`);
    const result = await falRun(cfg.videoModel, {
      prompt: shot.motionPrompt || shot.prompt,
      image_url: dataUri(still),
      duration: secs,
    });
    const url = result.video?.url || result.videos?.[0]?.url;
    if (!url) throw new Error(`no video returned for ${shot.id}: ${JSON.stringify(result).slice(0, 300)}`);
    await download(url, dest);
    record(cost, `ep${ep.episode} ${shot.id} video ${secs}s`, cfg.task);
    console.log(`video ${shot.id} done`);
  }
}

async function voice(dir) {
  const ep = loadEpisode(dir);
  const key = process.env.GOOGLE_TTS_API_KEY;
  if (!key) throw new Error("GOOGLE_TTS_API_KEY is not set. Add it as a company secret and bind it to the Producer.");
  const out = ensureDir(path.join(dir, "audio"));
  for (const shot of ep.shots) {
    if (!shot.line) continue;
    const dest = path.join(out, `${shot.id}.mp3`);
    if (fs.existsSync(dest)) continue;
    const voiceName = ep.voices?.[shot.speaker || "narrator"];
    if (!voiceName) throw new Error(`shot ${shot.id}: no voice for speaker "${shot.speaker || "narrator"}" in episode.voices`);
    const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: shot.line },
        voice: { languageCode: cfg.ttsLanguage, name: voiceName },
        audioConfig: { audioEncoding: "MP3", sampleRateHertz: 44100 },
      }),
    });
    if (!res.ok) throw new Error(`TTS failed for ${shot.id}: ${res.status} ${await res.text()}`);
    const { audioContent } = await res.json();
    fs.writeFileSync(dest, Buffer.from(audioContent, "base64"));
    console.log(`voice ${shot.id} done`);
  }
}

// Seconds each shot stays on screen: long enough for its line plus a short pause.
export function shotDurations(dir, ep) {
  return ep.shots.map((shot) => {
    const audio = path.join(dir, "audio", `${shot.id}.mp3`);
    const spoken = fs.existsSync(audio) ? probeDuration(audio) + 0.4 : 0;
    return Math.max(shot.seconds || 3, spoken);
  });
}

function zoomExpr(motion, frames) {
  // Gentle 1.0 -> 1.12 motion over the shot.
  const step = (0.12 / frames).toFixed(6);
  switch (motion) {
    case "zoom-out":
      return { z: `if(eq(on,0),1.12,max(zoom-${step},1.0))`, x: "iw/2-(iw/zoom/2)", y: "ih/2-(ih/zoom/2)" };
    case "pan-left":
      return { z: "1.12", x: `(iw-iw/zoom)*(1-on/${frames})`, y: "ih/2-(ih/zoom/2)" };
    case "pan-right":
      return { z: "1.12", x: `(iw-iw/zoom)*on/${frames}`, y: "ih/2-(ih/zoom/2)" };
    case "zoom-in":
    default:
      return { z: `min(zoom+${step},1.12)`, x: "iw/2-(iw/zoom/2)", y: "ih/2-(ih/zoom/2)" };
  }
}

function assTime(t) {
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = (t % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${s}`;
}

// libass lays lines out left-to-right unless told otherwise; Right-to-Left Marks keep
// Arabic punctuation (like a final period) on the correct side.
function rtl(text) {
  if (!text) return "";
  return text
    .split("\n")
    .map((line) => `\u200F${line}\u200F`)
    .join("\\N");
}

export function buildAss(ep, durations, font) {
  const header = [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${W}`,
    `PlayResY: ${H}`,
    "WrapStyle: 0",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Cap,${font},64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,5,0,2,80,80,420,1`,
    `Style: Title,${font},84,&H0000D7FF,&H0000D7FF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,6,0,8,80,80,260,1`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  ];
  const events = [];
  let t = 0;
  ep.shots.forEach((shot, i) => {
    const text = rtl(shot.caption ?? shot.line ?? "");
    if (text) events.push(`Dialogue: 0,${assTime(t + 0.05)},${assTime(t + durations[i] - 0.05)},Cap,,0,0,0,,${text}`);
    t += durations[i];
  });
  if (ep.title) events.push(`Dialogue: 1,${assTime(0)},${assTime(Math.min(2.5, t))},Title,,0,0,0,,${rtl(ep.title)}`);
  return [...header, ...events, ""].join("\n");
}

function assemble(dir) {
  const ep = loadEpisode(dir);
  const work = ensureDir(path.join(dir, "build"));
  const out = ensureDir(path.join(dir, "out"));
  const durations = shotDurations(dir, ep);
  const segments = [];

  ep.shots.forEach((shot, i) => {
    const d = durations[i];
    const frames = Math.round(d * FPS);
    const seg = path.join(work, `${String(i).padStart(3, "0")}-${shot.id}.mp4`);
    const still = path.join(dir, "shots", `${shot.id}.jpg`);
    const clip = path.join(dir, "shots", `${shot.id}.mp4`);
    const audio = path.join(dir, "audio", `${shot.id}.mp3`);
    const args = [];
    let vf;
    if (shot.kind === "video" && fs.existsSync(clip)) {
      args.push("-i", clip);
      vf = `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},tpad=stop_mode=clone:stop_duration=${d},trim=duration=${d},setsar=1,format=yuv420p[v]`;
    } else {
      if (!fs.existsSync(still)) throw new Error(`missing image for ${shot.id}; run the images step`);
      args.push("-loop", "1", "-framerate", String(FPS), "-t", String(d), "-i", still);
      const zp = zoomExpr(shot.motion, frames);
      vf = `[0:v]scale=${W * 2}:${H * 2}:force_original_aspect_ratio=increase,crop=${W * 2}:${H * 2},zoompan=z='${zp.z}':x='${zp.x}':y='${zp.y}':d=1:s=${W}x${H}:fps=${FPS},trim=duration=${d},setsar=1,format=yuv420p[v]`;
    }
    if (fs.existsSync(audio)) {
      args.push("-i", audio);
      vf += `;[1:a]aresample=44100,apad,atrim=duration=${d}[a]`;
    } else {
      args.push("-f", "lavfi", "-t", String(d), "-i", "anullsrc=r=44100:cl=stereo");
      vf += `;[1:a]atrim=duration=${d}[a]`;
    }
    ffmpeg([...args, "-filter_complex", vf, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-ac", "2", "-ar", "44100", "-t", String(d), seg]);
    segments.push(seg);
  });

  const list = path.join(work, "segments.txt");
  fs.writeFileSync(list, segments.map((s) => `file '${path.resolve(s)}'`).join("\n") + "\n");
  const joined = path.join(work, "joined.mp4");
  ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", joined]);

  const assFile = path.join(work, "captions.ass");
  fs.writeFileSync(assFile, buildAss(ep, durations, cfg.captionFont));
  const total = durations.reduce((a, b) => a + b, 0);
  const final = path.join(out, `episode-${String(ep.episode ?? 0).padStart(3, "0")}.mp4`);
  const subFilter = `ass=${assFile.replace(/\\/g, "/").replace(/:/g, "\\:")}`;
  const music = ep.music ? path.resolve(dir, ep.music) : null;
  if (music && fs.existsSync(music)) {
    ffmpeg([
      "-i", joined, "-stream_loop", "-1", "-i", music,
      "-filter_complex", `[0:v]${subFilter}[v];[1:a]volume=0.12,afade=t=out:st=${Math.max(0, total - 1.5)}:d=1.5[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=0[a]`,
      "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-t", String(total), "-movflags", "+faststart", final,
    ]);
  } else {
    ffmpeg(["-i", joined, "-vf", subFilter, "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "copy", "-movflags", "+faststart", final]);
  }
  const cover = path.join(out, "cover.jpg");
  const coverShot = ep.coverShot || ep.shots[0].id;
  fs.copyFileSync(path.join(dir, "shots", `${coverShot}.jpg`), cover);
  console.log(`done: ${final} (${total.toFixed(1)}s), cover ${cover}`);
  if (total < 61) console.log("note: under 61 seconds. TikTok's Creator Rewards only counts videos longer than one minute.");
}

async function main() {
  const [step, dir] = process.argv.slice(2);
  if (!step || !dir) {
    console.error("usage: produce.mjs <plan|images|videos|voice|assemble|all> <episode-dir>");
    process.exitCode = 1;
    return;
  }
  const steps = { plan, images, videos, voice, assemble };
  if (step === "all") {
    plan(dir);
    await images(dir);
    await videos(dir);
    await voice(dir);
    assemble(dir);
  } else if (steps[step]) {
    await steps[step](dir);
  } else {
    throw new Error(`unknown step ${step}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = err.code === "SPEND_CAP" ? 2 : 1;
  });
}
