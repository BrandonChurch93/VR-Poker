#!/usr/bin/env node
// Measures which sound format the game should load (kit/12-SOUND.md, section 4: the browser decodes it,
// a loop still joins after decoding, the files fit budgets.site). One command makes the whole table again:
//   node pipeline/format/measure.mjs
// It costs nothing: ffmpeg encodes copies of the sources, the build's own browser decodes them with
// decodeAudioData, and tools/lib/audiochecks.mjs checks the join on the samples the browser gave back.
// Everything it writes goes under out/work/format/ (never committed). The report it writes is
// out/work/format/VR Poker - Sound Format Measured.md: the measured tables, then pipeline/format/conclusions.md.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch, browserVersion } from "../../tools/lib/browser.mjs";
import { checkLoop } from "../../tools/lib/audiochecks.mjs";
import { at, config, workDir, mountainTime, commit, machine, agentName, readJson } from "../../tools/lib/paths.mjs";
import { readWav16, writeWav16, mono, bestLag, cut, makeLoop, projectSeconds } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = config();
const checks = cfg.elevenlabs.checks;
const site = cfg.budgets.site;
const MB = 1e6; // tools/build.mjs counts a MB as 1,000,000 bytes
const work = workDir("format");
const srcDir = workDir("format", "sources");
const encDir = workDir("format", "encoded");
const wrapDir = workDir("format", "wrapped");
const WRAP_SECONDS = 0.5;
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const n0 = (x) => Math.round(x).toLocaleString("en-US");
const mb = (bytes) => f(bytes / MB, 2);

// ---- 1. The sources: copies under out/work/format/, and a test loop made at no cost -----------------
const SOURCES = [
  { id: "fan.tick.take1.remake", short: "remake", from: at("audio", "sfx", "source", "fan.tick.take1.remake.wav"), what: "bought take (the remake)" },
  { id: "fan.tick.take1", short: "first take", from: at("audio", "sfx", "source", "fan.tick.take1.wav"), what: "bought take (the first)" },
  { id: "made.loop", short: "made loop", from: null, peakDb: -6, what: `test loop made here at no cost: steady noise of 160 sine waves that each fit the length a whole number of times, seed ${cfg.seed}, peak -6 dB` },
  { id: "made.loop.quiet", short: "quiet made loop", from: null, peakDb: -40, what: "the same made loop at a peak of -40 dB, as a quiet bed would be" },
];
for (const s of SOURCES) {
  s.file = path.join(srcDir, `${s.id}.wav`);
  if (s.from) fs.copyFileSync(s.from, s.file);
  else fs.writeFileSync(s.file, writeWav16(makeLoop({ seed: cfg.seed, seconds: 4, rate: 48000, peakDb: s.peakDb }).chans, 48000));
  s.wav = readWav16(fs.readFileSync(s.file));
  s.seconds = s.wav.length / s.wav.rate;
  s.bytes = fs.statSync(s.file).size;
  // The same loop with its own last half second in front and its own first half second behind: the
  // encoder then sees the sound on both sides of the join, and the loader plays only the middle.
  const lead = Math.round(WRAP_SECONDS * s.wav.rate);
  s.lead = lead;
  s.wrappedFile = path.join(srcDir, `${s.id}.wrapped.wav`);
  s.wrappedChans = s.wav.chans.map((ch) => {
    const out = new Float32Array(ch.length + 2 * lead);
    out.set(ch.subarray(ch.length - lead), 0);
    out.set(ch, lead);
    out.set(ch.subarray(0, lead), lead + ch.length);
    return out;
  });
  fs.writeFileSync(s.wrappedFile, writeWav16(s.wrappedChans, s.wav.rate));
}

// ---- 2. The candidates -------------------------------------------------------------------------------
const cand = (family, label, ext, mime, codecArgs, channels, kbps) => ({
  id: `${family}.${channels === 2 ? "stereo" : "mono"}${kbps ? "." + kbps + "k" : ""}`,
  family,
  label: `${label}${kbps ? ` ${kbps} kb/s` : ""}, ${channels === 2 ? "two channels" : "one channel"}`,
  use: channels === 2 ? "effects" : "talk",
  ext,
  mime,
  channels,
  kbps,
  args: [...codecArgs(kbps), "-ac", String(channels), "-ar", "48000"],
});
const families = [
  ["wav", "WAV 16-bit (control)", "wav", "audio/wav", () => ["-c:a", "pcm_s16le", "-f", "wav"], [null], [null]],
  ["ogg-opus", "Ogg Opus", "ogg", 'audio/ogg; codecs="opus"', (k) => ["-c:a", "libopus", "-b:a", `${k}k`, "-f", "ogg"], [96, 128, 192], [32, 48, 64]],
  ["webm-opus", "WebM Opus", "webm", 'audio/webm; codecs="opus"', (k) => ["-c:a", "libopus", "-b:a", `${k}k`, "-f", "webm"], [96, 128, 192], [32, 48, 64]],
  ["m4a-aac", "M4A AAC", "m4a", 'audio/mp4; codecs="mp4a.40.2"', (k) => ["-c:a", "aac", "-b:a", `${k}k`, "-movflags", "+faststart", "-f", "ipod"], [96, 128, 192], [48, 64, 96]],
  ["mp3", "MP3", "mp3", "audio/mpeg", (k) => ["-c:a", "libmp3lame", "-b:a", `${k}k`, "-f", "mp3"], [96, 128, 192], [48, 64, 96]],
];
const CANDIDATES = [];
for (const [family, label, ext, mime, args, stereo, monoRates] of families) {
  for (const k of stereo) CANDIDATES.push(cand(family, label, ext, mime, args, 2, k));
  for (const k of monoRates) CANDIDATES.push(cand(family, label, ext, mime, args, 1, k));
}

const run = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const ffmpegVersion = (run("ffmpeg", ["-hide_banner", "-version"]).stdout || "").split("\n")[0];
const encoders = (run("ffmpeg", ["-hide_banner", "-encoders"]).stdout || "")
  .split("\n")
  .filter((l) => /\b(libopus|opus|libvorbis|vorbis|aac|libfdk_aac|libmp3lame|libshine|flac|pcm_s16le)\b/.test(l.trim().split(/\s+/)[1] ?? ""))
  .map((l) => l.trim());

console.log(`Sound format measurement, ${mountainTime()}, commit ${commit()}, agent ${agentName()}.`);
console.log(`ffmpeg: ${ffmpegVersion}`);

// ---- 3. Encode -----------------------------------------------------------------------------------------
const jobs = [];
for (const s of SOURCES)
  for (const c of CANDIDATES) {
    const file = path.join(encDir, `${s.id}.${c.id}.${c.ext}`);
    const r = run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", s.file, "-map_metadata", "-1", ...c.args, file]);
    const ok = r.status === 0 && fs.existsSync(file);
    const wrappedFile = path.join(wrapDir, `${s.id}.${c.id}.${c.ext}`);
    const rw = run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", s.wrappedFile, "-map_metadata", "-1", ...c.args, wrappedFile]);
    const wrappedOk = rw.status === 0 && fs.existsSync(wrappedFile);
    jobs.push({ source: s, cand: c, file, wrappedFile, wrappedOk, wrappedBytes: wrappedOk ? fs.statSync(wrappedFile).size : 0, encoded: ok, encodeError: ok ? null : (r.stderr || "").trim().split("\n").slice(-2).join(" "), bytes: ok ? fs.statSync(file).size : 0 });
  }
// What the container says about where the sound starts (ffprobe), for one file of each family.
const probes = [];
for (const fam of ["ogg-opus", "webm-opus", "m4a-aac", "mp3"]) {
  const j = jobs.find((x) => x.encoded && x.source.id === "made.loop" && x.cand.family === fam && x.cand.channels === 2 && x.cand.kbps === 128);
  if (!j) continue;
  const r = run("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=time_base,start_pts,duration_ts", "-of", "csv=p=0", j.file]);
  const [timeBase, startPts, durationTs] = (r.stdout || "").trim().split(",");
  probes.push({ file: path.basename(j.file), timeBase, startPts, durationTs });
}
console.log(`Encoded ${jobs.filter((j) => j.encoded).length} of ${jobs.length} files with ffmpeg.`);

// ---- 4. Decode in the build's own browser ------------------------------------------------------------
const { browser, page } = await launch({ width: 320, height: 180 });
const bv = browserVersion();
const pageFacts = await page.evaluate(async (mimes) => {
  const a = document.createElement("audio");
  let defaultRate = null;
  let defaultRateError = null;
  try {
    const ctx = new AudioContext();
    defaultRate = ctx.sampleRate;
    await ctx.close();
  } catch (e) {
    defaultRateError = String(e);
  }
  return { userAgent: navigator.userAgent, defaultRate, defaultRateError, canPlay: Object.fromEntries(mimes.map((m) => [m, a.canPlayType(m) || "no"])) };
}, [...new Set(CANDIDATES.map((c) => c.mime))]);

const decodeInPage = (b64, rate) =>
  page.evaluate(
    async ({ b64, rate }) => {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const ctx = new OfflineAudioContext(2, 1, rate);
      const t0 = performance.now();
      let buf;
      try {
        buf = await ctx.decodeAudioData(bytes.buffer);
      } catch (e) {
        return { ok: false, error: `${e && e.name ? e.name + ": " : ""}${e && e.message ? e.message : String(e)}` };
      }
      const ms = performance.now() - t0;
      const out = [];
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const u8 = new Uint8Array(buf.getChannelData(c).buffer.slice(0));
        let s = "";
        for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
        out.push(btoa(s));
      }
      return { ok: true, length: buf.length, sampleRate: buf.sampleRate, channels: buf.numberOfChannels, duration: buf.duration, ms, data: out };
    },
    { b64, rate },
  );
const toFloats = (b64) => {
  const b = Buffer.from(b64, "base64");
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4).slice();
};

/** The loop check of tools/lib/audiochecks.mjs, with the two numbers behind its first line. */
const loopFacts = (samples, rate) => {
  const [join, ends] = checkLoop(samples, rate, checks);
  const n = samples.length;
  const win = Math.max(2, Math.round(rate * checks.loopJoinWindowSeconds));
  let largest = 0;
  for (let i = 1; i < Math.min(win, n); i++) largest = Math.max(largest, Math.abs(samples[i] - samples[i - 1]));
  for (let i = Math.max(1, n - win); i < n; i++) largest = Math.max(largest, Math.abs(samples[i] - samples[i - 1]));
  const step = Math.abs(samples[0] - samples[n - 1]);
  return { joinPass: join.pass, endsPass: ends.pass, ratio: largest > 0 ? step / largest : Infinity, step, largest, joinDetail: join.detail, endsDetail: ends.detail };
};

/** How far two sounds are apart over a stretch, in dB against full scale (lower is closer). */
const errorDb = (a, b, from, count) => {
  let e = 0;
  for (let i = from; i < from + count; i++) e += (a[i] - b[i]) * (a[i] - b[i]);
  return 10 * Math.log10(Math.max(1e-12, e / count));
};
const RATES = [48000, 44100]; // the sources' own rate, and the other common rate of a sound device
const MAX_LAG = 4096;
for (const s of SOURCES) {
  s.mono = mono(s.wav.chans);
  s.loop = loopFacts(s.mono, s.wav.rate);
}
for (const j of jobs) {
  j.decodes = {};
  if (!j.encoded) continue;
  const b64 = fs.readFileSync(j.file).toString("base64");
  for (const rate of RATES) {
    const d = await decodeInPage(b64, rate);
    if (!d.ok) {
      j.decodes[rate] = { ok: false, error: d.error };
      continue;
    }
    const m = mono(d.data.map(toFloats));
    const expected = Math.round((j.source.wav.length * rate) / j.source.wav.rate);
    const out = { ok: true, length: d.length, sampleRate: d.sampleRate, channels: d.channels, ms: d.ms, expected, extra: d.length - expected, asDecoded: loopFacts(m, d.sampleRate) };
    // Trimming at load, the simple way: keep the first `expected` samples (what a loader can do knowing only the source's length).
    // It cannot be done when the decoded sound is shorter than the source: there is nothing to keep.
    out.firstKept = d.length >= expected ? loopFacts(cut(m, 0, expected), d.sampleRate) : { cannot: `cannot: ${expected - d.length} samples short` };
    if (rate === j.source.wav.rate) {
      const lag = bestLag(j.source.mono, m, MAX_LAG, Math.round(0.5 * rate), Math.round(0.5 * rate));
      out.lag = lag.lag;
      out.match = lag.match;
      // Trimming at load, knowing the padding: drop the measured padding in front, keep the source's length.
      const missingFront = Math.max(0, -lag.lag);
      const missingBack = Math.max(0, lag.lag + expected - d.length);
      out.aligned = missingFront || missingBack ? { cannot: `cannot: ${missingFront ? `the first ${missingFront}` : `the last ${missingBack}`} samples are missing` } : loopFacts(cut(m, lag.lag, expected), d.sampleRate);
      // How close the decoded sound is to the source, in the middle and at the two ends (10 ms each), lined up by the lag.
      const lined = cut(m, lag.lag, expected);
      const edge = Math.round(0.01 * rate);
      out.errorMiddleDb = errorDb(j.source.mono, lined, rate, 2 * rate);
      out.errorStartDb = errorDb(j.source.mono, lined, 0, edge);
      out.errorEndDb = errorDb(j.source.mono, lined, expected - edge, edge);
      // The wrapped file: decode it, and keep the source's length from where the loop is listed to begin.
      if (j.wrappedOk) {
        const w = await decodeInPage(fs.readFileSync(j.wrappedFile).toString("base64"), rate);
        if (!w.ok) out.wrapped = { cannot: `NO: ${w.error}` };
        else {
          const wm = mono(w.data.map(toFloats));
          const wsrc = mono(j.source.wrappedChans);
          const wlag = bestLag(wsrc, wm, MAX_LAG, Math.round(1.0 * rate), Math.round(0.5 * rate));
          out.wrappedLag = wlag.lag;
          out.wrappedLength = w.length;
          out.wrappedExtra = w.length - wsrc.length;
          out.wrapped = w.length >= j.source.lead + expected ? loopFacts(cut(wm, j.source.lead, expected), w.sampleRate) : { cannot: "cannot: too short" };
        }
      }
    }
    j.decodes[rate] = out;
  }
}
await browser.close();
console.log(`Decoded in ${bv.version}: ${jobs.filter((j) => j.decodes[48000]?.ok).length} of ${jobs.length} files decode at 48,000 Hz.`);

// ---- 5. Sizes and the whole list ---------------------------------------------------------------------
const soundsFile = readJson("sound", "sounds.json");
const lines = readJson("script", "lines.json");
const proj = projectSeconds(soundsFile.sounds, lines, cfg.talk.silentCharactersPerSecond, cfg.talk.silentMinimumSeconds);
const sfxDir = at("audio", "sfx", "source");
const sfxFiles = fs.existsSync(sfxDir) ? fs.readdirSync(sfxDir).filter((n) => !n.startsWith(".")) : [];
const boughtLoops = soundsFile.sounds.filter((r) => r.kind === "loop" || r.loop).map((r) => r.id).filter((id) => sfxFiles.some((n) => n.startsWith(id + ".")));
const musicDir = at("audio", "music", "source");
const music = fs.existsSync(musicDir) ? fs.readdirSync(musicDir).filter((n) => !n.startsWith(".")).map((n) => ({ name: n, bytes: fs.statSync(path.join(musicDir, n)).size })) : [];
const musicBytes = music.reduce((a, m) => a + m.bytes, 0);
const musicLargest = music.reduce((a, m) => Math.max(a, m.bytes), 0);

// Bytes a second for a candidate: the worst (largest) of the sources, so a projection never comes out small.
for (const c of CANDIDATES) {
  const mine = jobs.filter((j) => j.cand === c && j.encoded);
  c.perSource = Object.fromEntries(mine.map((j) => [j.source.id, j.bytes / j.source.seconds]));
  c.bytesPerSecond = mine.length ? Math.max(...mine.map((j) => j.bytes / j.source.seconds)) : NaN;
  c.decodesAll = mine.length === SOURCES.length && mine.every((j) => j.decodes[48000]?.ok);
  c.effectsBytes = c.bytesPerSecond * proj.sounds.loaded;
  c.talkBytes = c.bytesPerSecond * proj.talk.plain;
  c.talkBytesFloored = c.bytesPerSecond * proj.talk.floored;
  c.largestBytes = c.bytesPerSecond * (c.use === "effects" ? proj.sounds.longest : proj.talk.longestLine);
}

// ---- 6. The report -----------------------------------------------------------------------------------
const cell = (l) => (!l ? "not measured" : l.cannot ? l.cannot : `${l.joinPass ? "PASS" : "FAIL"} ${f(l.ratio, 2)}`);
const stepDb = (l) => (l && !l.cannot ? f(20 * Math.log10(Math.max(1e-9, l.step)), 0) : "");
const sg = (x) => `${x >= 0 ? "+" : ""}${n0(x)}`;
const ends = (l) => (l ? (l.endsPass ? "PASS" : "FAIL") : "not measured");
const L = [];
const m = machine();
L.push("# VR Poker: sound format, measured");
L.push("");
L.push(`Made by \`node pipeline/format/measure.mjs\` on ${mountainTime()}, commit ${commit()}, agent ${agentName()}. Run it again and the tables below are made again. Every number is labelled MEASURED (by this command on this machine), STATED (read from a named source, not measured) or UNKNOWN.`);
L.push("");
L.push("## 1. Where this was measured");
L.push("");
L.push(`- MEASURED machine: ${m.host}, ${m.cores} cores, ${m.memoryGb} GB, ${m.platform}, node ${m.node}.`);
L.push(`- MEASURED browser: ${bv.version}, the build's own pinned browser, started by \`tools/lib/browser.mjs\`. User agent: \`${pageFacts.userAgent}\`. This is a desktop Chromium on a cloud machine. It is not a headset and not Safari.`);
L.push(`- MEASURED the sample rate of a plain \`new AudioContext()\` in this browser: ${pageFacts.defaultRate ?? `could not be made (${pageFacts.defaultRateError})`} Hz.`);
L.push(`- MEASURED what \`canPlayType\` answers here: ${Object.entries(pageFacts.canPlay).map(([k, v]) => `\`${k}\` ${v}`).join("; ")}.`);
L.push(`- MEASURED ffmpeg: ${ffmpegVersion}. Encoders it has for these formats: ${encoders.map((e) => "`" + e.split(/\s+/)[1] + "`").join(", ")}. Used here: \`libopus\` (Ogg and WebM), \`aac\` (ffmpeg's own AAC encoder, for M4A), \`libmp3lame\` (MP3), \`pcm_s16le\` (WAV).`);
L.push(`- The loop check is \`checkLoop\` of \`tools/lib/audiochecks.mjs\` with \`elevenlabs.checks\` from the config (join window ${checks.loopJoinWindowSeconds} s, step ratio allowed ${checks.loopJoinStepMaxRatio}, ends within ${checks.loopEndsLoudnessMaxDb} dB), run on the channels averaged into one, as \`pipeline/sound/sound.mjs\` does.`);
L.push("");
L.push("## 2. The sources");
L.push("");
L.push("| Source | What | Bytes | Seconds | Rate | Channels | Samples | Loop join on the source | Loop ends on the source |");
L.push("|---|---|---|---|---|---|---|---|---|");
for (const s of SOURCES) L.push(`| ${s.id} | ${s.what} | ${n0(s.bytes)} | ${f(s.seconds, 3)} | ${n0(s.wav.rate)} | ${s.wav.channels} | ${n0(s.wav.length)} | ${cell(s.loop)} | ${ends(s.loop)} |`);
L.push("");
L.push(`All MEASURED. A join cell reads PASS or FAIL and then the step from the last sample to the first, divided by the largest step between neighbours within ${checks.loopJoinWindowSeconds} s of the join; ${checks.loopJoinStepMaxRatio} or less passes. The sources are copies under \`out/work/format/sources/\`.`);
for (const s of SOURCES) {
  L.push(`- ${s.id}: ${s.loop.joinDetail}; ${s.loop.endsDetail}.`);
}
L.push("");
L.push("## 3. Decoding with decodeAudioData, at the sources' own rate (48,000 Hz)");
L.push("");
L.push("Each file was decoded by `decodeAudioData` on an `OfflineAudioContext` of 48,000 Hz. All MEASURED. Two tables for each source.");
L.push("");
L.push("Table A, the decode. `Extra` is decoded samples minus the source's samples (padding shows here). `Front` is how many samples late the decoded sound starts against the source (padding in front; a negative number means that many samples of the start are gone), found by lining up half a second of both; `Match` is how alike they are there (1.000 is a perfect copy). `Error` is how far the decoded sound is from the source in dB against full scale (lower is closer), in the middle two seconds and in the first and last 10 ms, to show whether a format is worse at its edges.");
L.push("");
L.push(`Table B, the loop check on the decoded samples. A join cell reads PASS or FAIL and the step ratio (${checks.loopJoinStepMaxRatio} or less passes). \`Step, dB\` is the size of the step from the last sample to the first against full scale, so a failing ratio can be told from a loud click. The three mends: \`first N kept\` (N is the source's length; what a loader can do knowing only that), \`front dropped, N kept\` (the measured padding in front dropped), and \`wrapped\`: the loop encoded with its own last ${WRAP_SECONDS} s in front and its own first ${WRAP_SECONDS} s behind, then N samples kept from ${WRAP_SECONDS} s in, which is what \`loopStart\` and \`loopEnd\` of a Web Audio source do.`);
for (const s of SOURCES) {
  const mine = jobs.filter((x) => x.source === s);
  L.push("");
  L.push(`### ${s.id}: table A, the decode (source ${n0(s.wav.length)} samples)`);
  L.push("");
  L.push("| Candidate | For | File bytes | Bytes a second | Decodes | Rate | Samples | Extra | Front | Match | Error middle, dB | Error first 10 ms, dB | Error last 10 ms, dB |");
  L.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const j of mine) {
    const d = j.decodes[48000];
    if (!j.encoded) L.push(`| ${j.cand.label} | ${j.cand.use} | not encoded: ${j.encodeError} | | | | | | | | | | |`);
    else if (!d?.ok) L.push(`| ${j.cand.label} | ${j.cand.use} | ${n0(j.bytes)} | ${n0(j.bytes / s.seconds)} | NO: ${d?.error ?? "no answer"} | | | | | | | | |`);
    else L.push(`| ${j.cand.label} | ${j.cand.use} | ${n0(j.bytes)} | ${n0(j.bytes / s.seconds)} | yes | ${n0(d.sampleRate)} | ${n0(d.length)} | ${sg(d.extra)} | ${sg(d.lag)} | ${f(d.match, 3)} | ${f(d.errorMiddleDb, 0)} | ${f(d.errorStartDb, 0)} | ${f(d.errorEndDb, 0)} |`);
  }
  L.push("");
  L.push(`### ${s.id}: table B, the loop check (the source's own join: ${cell(s.loop)}, step ${stepDb(s.loop)} dB, ends ${ends(s.loop)})`);
  L.push("");
  L.push("| Candidate | Join as decoded | Step, dB | Ends as decoded | Join, first N kept | Join, front dropped, N kept | Wrapped file: extra samples | Wrapped file: front | Join, wrapped | Step, dB | Ends, wrapped |");
  L.push("|---|---|---|---|---|---|---|---|---|---|---|");
  for (const j of mine) {
    const d = j.decodes[48000];
    if (!j.encoded || !d?.ok) continue;
    L.push(`| ${j.cand.label} | ${cell(d.asDecoded)} | ${stepDb(d.asDecoded)} | ${ends(d.asDecoded)} | ${cell(d.firstKept)} | ${cell(d.aligned)} | ${d.wrappedExtra === undefined ? "" : sg(d.wrappedExtra)} | ${d.wrappedLag === undefined ? "" : sg(d.wrappedLag)} | ${cell(d.wrapped)} | ${stepDb(d.wrapped)} | ${d.wrapped && !d.wrapped.cannot ? ends(d.wrapped) : ""} |`);
  }
}
L.push("What ffprobe reads from the container about where the sound starts (MEASURED, one file of each family): " + probes.map((p) => `\`${p.file}\` time base ${p.timeBase}, first time stamp ${p.startPts}, length ${p.durationTs || "not given"}`).join("; ") + ". A WebM file counts time in whole milliseconds; Opus needs 312 samples (6.5 ms) thrown away at the start, and a whole number of milliseconds cannot say 6.5.");
L.push("");
L.push("## 4. The same files decoded at 44,100 Hz");
L.push("");
L.push("`decodeAudioData` gives samples at the rate of the context that decodes, so a device that runs at 44,100 Hz gets every 48,000 Hz file resampled. All MEASURED, on an `OfflineAudioContext` of 44,100 Hz. `Expected` is the source's length at that rate. Read the WAV control first: what it loses here is lost by the browser's change of rate, not by a format.");
for (const s of SOURCES) {
  L.push("");
  L.push(`### ${s.id}`);
  L.push("");
  L.push("| Candidate | Decodes | Rate | Samples | Expected | Extra | Join as decoded | Step, dB | Ends as decoded |");
  L.push("|---|---|---|---|---|---|---|---|---|");
  for (const j of jobs.filter((x) => x.source === s)) {
    const d = j.decodes[44100];
    if (!j.encoded) continue;
    if (!d?.ok) L.push(`| ${j.cand.label} | NO: ${d?.error ?? "no answer"} | | | | | | | |`);
    else L.push(`| ${j.cand.label} | yes | ${n0(d.sampleRate)} | ${n0(d.length)} | ${n0(d.expected)} | ${sg(d.extra)} | ${cell(d.asDecoded)} | ${stepDb(d.asDecoded)} | ${ends(d.asDecoded)} |`);
  }
}
L.push("");
L.push("## 5. The count, by format");
L.push("");
L.push(`All MEASURED, counted from the tables above over every bit rate of the format (one and two channels). \`Join\` counts are files whose join passes out of files measured. The two bought takes are of the row \`fan.tick\`, which \`sound/sounds.json\` lists as kind \`${soundsFile.sounds.find((r) => r.id === "fan.tick")?.kind}\` with loop \`${soundsFile.sounds.find((r) => r.id === "fan.tick")?.loop}\`: the build does not run the loop check on that row, and they are not clean loops as sources (section 2: the remake's two ends are 4.8 dB apart, and the first take's ends are near silence, where the check divides one tiny number by another). The two made loops are the plain test of a format's join. \`sound/sounds.json\` has ${soundsFile.sounds.filter((r) => r.kind === "loop").length} rows of kind \`loop\`; ${boughtLoops.length ? `takes on disk for: ${boughtLoops.join(", ")}` : `\`audio/sfx/source/\` holds no take of any of them (it holds ${sfxFiles.length} files: ${sfxFiles.join(", ")})`}.`);
L.push("");
L.push(`| Format | Files | Decode at 48,000 | Decode at 44,100 | Same length as the source | Front, samples | ${SOURCES.map((x) => `Join as decoded: ${x.short}`).join(" | ")} | ${SOURCES.map((x) => `Join, wrapped: ${x.short}`).join(" | ")} | ${SOURCES.map((x) => `Join at 44,100: ${x.short}`).join(" | ")} |`);
L.push(`|---|---|---|---|---|---|${SOURCES.map(() => "---|---|---|").join("")}`);
for (const [family, label] of families) {
  const mine = jobs.filter((j) => j.cand.family === family);
  const ok48 = mine.filter((j) => j.decodes[48000]?.ok);
  const count = (list, pick) => `${list.filter((j) => pick(j)?.joinPass).length} of ${list.length}`;
  const of = (id) => ok48.filter((j) => j.source.id === id);
  const fronts = [...new Set(ok48.map((j) => sg(j.decodes[48000].lag)))].join(", ");
  L.push(`| ${label} | ${mine.length} | ${ok48.length} | ${mine.filter((j) => j.decodes[44100]?.ok).length} | ${ok48.filter((j) => j.decodes[48000].extra === 0).length} of ${ok48.length} | ${fronts} | ${SOURCES.map((s) => count(of(s.id), (j) => j.decodes[48000].asDecoded)).join(" | ")} | ${SOURCES.map((s) => count(of(s.id), (j) => j.decodes[48000].wrapped)).join(" | ")} | ${SOURCES.map((s) => count(mine.filter((j) => j.source === s && j.decodes[44100]?.ok), (j) => j.decodes[44100].asDecoded)).join(" | ")} |`);
}
L.push("");
L.push("## 6. Size, and the whole list against budgets.site");
L.push("");
L.push(`The budget numbers, read from \`config/showcase.json\`: \`budgets.site.totalMb\` ${site.totalMb}, \`budgets.site.largestFileMb\` ${site.largestFileMb}, \`budgets.site.firstLoadMb\` ${site.firstLoadMb}. A MB is 1,000,000 bytes, as \`tools/build.mjs\` counts it. That file checks \`firstLoadMb\` against "the page and the code it asks for at once", so sound the game loads afterwards is not in that number; the largest order-1 figures are given below all the same.`);
L.push("");
L.push("How the seconds were counted (MEASURED from the two lists, by `projectSeconds` in `pipeline/format/lib.mjs`):");
L.push(`- Sounds, \`sound/sounds.json\`, ${proj.sounds.rows} rows: ${f(proj.sounds.loaded, 1)} s loaded. A \`loop\` or \`one\` row counts its seconds times its \`keep\`; a \`perf\` row counts its seconds times its \`takes\`, because its kept pieces are cut out of its takes and cannot be longer than them. For comparison: seconds times takes for every row is ${f(proj.sounds.secondsTimesTakes, 1)} s, seconds times keep for every row is ${f(proj.sounds.secondsTimesKeep, 1)} s. The longest row is ${proj.sounds.longest} s. By order: ${Object.entries(proj.sounds.byOrder).map(([k, v]) => `order ${k} ${f(v, 1)} s`).join(", ")}.`);
L.push(`- Talk, \`script/lines.json\`, ${proj.talk.rows} rows, ${n0(proj.talk.characters)} characters in the \`spoken\` field: ${f(proj.talk.plain, 1)} s at \`talk.silentCharactersPerSecond\` (${cfg.talk.silentCharactersPerSecond} characters a second). With every row given at least \`talk.silentMinimumSeconds\` (${cfg.talk.silentMinimumSeconds} s): ${f(proj.talk.floored, 1)} s. The longest row is ${f(proj.talk.longestLine, 1)} s. No voice has been made yet, so these seconds are an estimate from the script, and the bytes a second for talk were MEASURED on a one-channel mix of the effect sources, not on a voice.`);
L.push(`- Music, \`audio/music/source/\`: ${music.length} files as they stand, ${n0(musicBytes)} bytes (${mb(musicBytes)} MB); the largest is ${mb(musicLargest)} MB. They are counted as they are, not encoded again.`);
L.push("");
L.push("Bytes a second is the largest of the sources for that candidate, so no projection comes out small. All MEASURED sizes; the totals are those sizes times the seconds above.");
L.push("");
L.push(`| Candidate | For | Decodes here | Bytes a second | Whole list of its kind, MB | Longest single file, MB (of ${site.largestFileMb}) |`);
L.push("|---|---|---|---|---|---|");
for (const c of CANDIDATES) {
  const whole = c.use === "effects" ? `${mb(c.effectsBytes)} (all sounds)` : `${mb(c.talkBytes)} (all talk; ${mb(c.talkBytesFloored)} with the minimum)`;
  L.push(`| ${c.label} | ${c.use} | ${c.decodesAll ? "yes" : "NO"} | ${n0(c.bytesPerSecond)} | ${whole} | ${mb(c.largestBytes)} |`);
}
L.push("");
const talkPick = ["wav.mono", "ogg-opus.mono.48k", "ogg-opus.mono.64k", "webm-opus.mono.64k", "m4a-aac.mono.64k", "mp3.mono.64k"].map((id) => CANDIDATES.find((c) => c.id === id)).filter(Boolean);
L.push(`Whole site sound, MB: all sounds in the row's format, plus all talk in the column's format (the larger talk figure, with the minimum), plus the music as it stands (${mb(musicBytes)} MB). Against \`totalMb\` ${site.totalMb}. The site's pictures, models and code are not in these numbers.`);
L.push("");
L.push(`| Sounds as | ${talkPick.map((t) => `Talk as ${t.label}`).join(" | ")} |`);
L.push(`|---|${talkPick.map(() => "---").join("|")}|`);
for (const c of CANDIDATES.filter((x) => x.use === "effects")) L.push(`| ${c.label} | ${talkPick.map((t) => mb(c.effectsBytes + t.talkBytesFloored + musicBytes)).join(" | ")} |`);
L.push("");
const order1 = proj.sounds.byOrder["1"] ?? 0;
L.push(`Order 1 (the beds, ${f(order1, 1)} s), the sounds most likely to be wanted first, in MB against \`firstLoadMb\` ${site.firstLoadMb}: ${CANDIDATES.filter((c) => c.use === "effects").map((c) => `${c.label} ${mb(c.bytesPerSecond * order1)}`).join("; ")}. Which sounds the game loads before the first hand is the lead's choice and is not decided here.`);
L.push("");
const conclusions = path.join(here, "conclusions.md");
if (fs.existsSync(conclusions)) L.push(fs.readFileSync(conclusions, "utf8").trim());
else L.push("## 7. Conclusions\n\nNot written yet: `pipeline/format/conclusions.md` is missing.");
L.push("");

const report = path.join(work, "VR Poker - Sound Format Measured.md");
fs.writeFileSync(report, L.join("\n"));
const record = {
  made: mountainTime(),
  agent: agentName(),
  commit: commit(),
  machine: m,
  browser: bv.version,
  page: pageFacts,
  ffmpeg: ffmpegVersion,
  encoders,
  checks,
  budgets: site,
  sources: SOURCES.map((s) => ({ id: s.id, what: s.what, bytes: s.bytes, seconds: s.seconds, rate: s.wav.rate, channels: s.wav.channels, samples: s.wav.length, loop: s.loop })),
  results: jobs.map((j) => ({ source: j.source.id, candidate: j.cand.id, label: j.cand.label, use: j.cand.use, file: path.relative(at(), j.file), encoded: j.encoded, encodeError: j.encodeError, bytes: j.bytes, bytesPerSecond: j.bytes / j.source.seconds, decodes: j.decodes })),
  probes,
  projection: { seconds: proj, musicBytes, musicLargest, candidates: CANDIDATES.map((c) => ({ id: c.id, label: c.label, use: c.use, decodesAll: c.decodesAll, bytesPerSecond: c.bytesPerSecond, perSource: c.perSource, effectsBytes: c.effectsBytes, talkBytes: c.talkBytes, talkBytesFloored: c.talkBytesFloored, largestBytes: c.largestBytes })) },
};
fs.writeFileSync(path.join(work, "format.json"), JSON.stringify(record, null, 2));
console.log(`Report: ${path.relative(at(), report)}`);
console.log(`Record: ${path.relative(at(), path.join(work, "format.json"))}`);
