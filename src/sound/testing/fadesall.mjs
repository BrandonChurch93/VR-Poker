// CALL 193 (M104 point 3): ALL FADES OF ramp() MEASURED AT 1 MS STEPS, BEFORE AND AFTER THE MEND.
//
//   node src/sound/testing/fadesall.mjs [--tree DIR] [--label NAME]
//
// Measures the real player (src/sound/player.ts of --tree, default this repo) on the browser's own
// OfflineAudioContext (48000 Hz), room off and guard off, at 1 ms steps (48 frames), counting each
// straight line from the exact sample the fade begins on:
//   1. Stopped key (50 ms = 3 ticks) on a steady 1000 Hz tone: unplaced AND placed at RADIO (HRTF),
//      played 10 s before stop — isolates ramp shape vs HRTF vs music variance.
//   2. Cut line (TUNING.lineCutFadeSeconds = 0.06 s -> 4 ticks = 66.667 ms as system.ts writes it):
//      on a steady 1000 Hz tone (10 s in) AND on real line A5.16 (1.0 s in).
//   3. Table's turn under a voice (turnTable, TUNING.duckSeconds = 0.08 s = 80 ms, -10 dB):
//      duck down at 10 s when a silent voice starts, and duck up at 11 s when it ends.
//   4. Row that sets level and rate (action "set"):
//      (a) steady 1000 Hz tone, 10 s in, fadeTicks 18 (300 ms): level 1 -> 0.25 (-12.041 dB),
//          and rate 1 -> 2 (1000 -> 2000 Hz, measured by sub-sample zero crossings);
//      (b) one real pass of street.siren_pass (1 play + 119 set rows every 6 ticks, fadeTicks 0,
//          moving along streetPath as src/scenes/room/street.ts writes them).
//   5. Master at Sit down (player.resume(), TUNING.bedFadeSeconds = 0.5 s = 500 ms):
//      (a) first Sit down at t = 0;
//      (b) second Sit down at t = 5.0 s (after standUp at t = 2.0 s).
//
// HOW LINES ARE TIMED (M100): none of these is a night. Every tick is made up by this script; no line
// is timed from the list or from silent lengths. Changes nothing and plays nothing.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const tree = resolve(flag("tree", root));
const label = flag("label", "current");

const harnessCode = `
import { config, clockNumbers } from "${tree}/src/core/config";
import { createPlayer } from "${tree}/src/sound/player";
import { readManifest, urlOfFile } from "${tree}/src/sound/manifest";
import { TUNING } from "${tree}/src/sound/tuning";

const RATE = 48000;
const clock = clockNumbers(config);
const head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const RADIO = [-0.99, 0.98, -0.89];
const dbOf = (v: number) => (v > 0 ? 20 * Math.log10(v) : -Infinity);

const asAudio = (ctx: OfflineAudioContext) =>
  ({
    get currentTime() { return ctx.currentTime; },
    sampleRate: ctx.sampleRate,
    destination: ctx.destination,
    listener: ctx.listener,
    state: "running",
    resume: async () => {},
    suspend: async () => {},
    createGain: () => ctx.createGain(),
    createBufferSource: () => ctx.createBufferSource(),
    createPanner: () => ctx.createPanner(),
    createBiquadFilter: () => ctx.createBiquadFilter(),
    createConvolver: () => ctx.createConvolver(),
    createWaveShaper: () => ctx.createWaveShaper(),
    createAnalyser: () => ctx.createAnalyser(),
    createChannelSplitter: (n: number) => ctx.createChannelSplitter(n),
    audioWorklet: ctx.audioWorklet,
    createWorkletNode: (name: string, options: object) => new AudioWorkletNode(ctx, name, options as AudioWorkletNodeOptions),
    createBuffer: (ch: number, len: number, r: number) => ctx.createBuffer(ch, len, r),
  }) as any;

const makeSine = (ctx: OfflineAudioContext, seconds: number, hz = 1000, db = -18) => {
  const buf = ctx.createBuffer(1, Math.round(seconds * RATE), RATE);
  const d = buf.getChannelData(0);
  const a = Math.pow(10, db / 20);
  for (let i = 0; i < d.length; i++) d[i] = a * Math.sin((2 * Math.PI * hz * i) / RATE);
  return buf;
};

const makeSilent = (ctx: OfflineAudioContext, seconds: number) => ctx.createBuffer(1, Math.round(seconds * RATE), RATE);

const mkRow = (r: any) => ({
  tick: 0, action: "play", at: null, source: null, gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...r,
});

const kept: unknown[] = [];
const loadPlaces = async (waitMs: number) => {
  const hold = new OfflineAudioContext(2, 128, RATE);
  const p = hold.createPanner();
  p.panningModel = "HRTF";
  kept.push(hold, p);
  await new Promise((r) => setTimeout(r, waitMs));
  const ctx = new OfflineAudioContext(2, 2400, RATE);
  const s = ctx.createBufferSource();
  const b = ctx.createBuffer(1, 240, RATE);
  b.getChannelData(0).fill(0.25);
  s.buffer = b;
  const pan = ctx.createPanner();
  pan.panningModel = "HRTF";
  pan.positionX.value = 1;
  pan.positionZ.value = -1;
  s.connect(pan);
  pan.connect(ctx.destination);
  s.start();
  await ctx.startRendering();
  return true;
};

const renderScript = async (opts: {
  totalSeconds: number;
  buffers: { id: string; kind: "tone" | "silent" | "file"; seconds?: number; hz?: number; db?: number; lufs?: number; peakDb?: number }[];
  rows: any[];
  openMasterAtZero?: boolean;
  actions?: { atSeconds: number; what: "resume" | "standUp" }[];
}) => {
  const ctx = new OfflineAudioContext(2, Math.round(opts.totalSeconds * RATE), RATE);
  const pieces = new Map<string, any[]>();
  const bufs = new Map<string, any>();
  let manifest: any = null;
  for (const b of opts.buffers) {
    if (b.kind === "file") {
      if (!manifest) manifest = readManifest(await (await fetch("audio/manifest.json")).json()).manifest;
      const item = manifest.items[b.id];
      const url = urlOfFile(manifest, "first", item.pieces[0].file, "audio/manifest.json");
      const raw = await (await fetch(url!)).arrayBuffer();
      const dec = await ctx.decodeAudioData(raw);
      pieces.set(b.id, item.pieces);
      bufs.set(b.id + "#0", dec);
    } else if (b.kind === "tone") {
      const sec = b.seconds ?? opts.totalSeconds;
      const buf = makeSine(ctx, sec, b.hz ?? 1000, b.db ?? -18);
      pieces.set(b.id, [{ file: "made-up", seconds: sec, loop: null, lufs: b.lufs ?? -18, peakDb: b.peakDb ?? -18 }]);
      bufs.set(b.id + "#0", buf);
    } else {
      const sec = b.seconds ?? 1;
      const buf = makeSilent(ctx, sec);
      pieces.set(b.id, [{ file: "made-up", seconds: sec, loop: null, lufs: config.mix.voiceLufs, peakDb: -24 }]);
      bufs.set(b.id + "#0", buf);
    }
  }
  const loader = {
    pieces: (id: string) => pieces.get(id) ?? [],
    buffer: (id: string, n: number) => bufs.get(id + "#" + n),
    want: () => {},
    release: () => {},
    fileState: (id: string, n: number) => (bufs.has(id + "#" + n) ? "loaded" : pieces.has(id) ? "missing" : "absent"),
  };
  const player = createPlayer({ audio: asAudio(ctx), loader, config, clock, guard: false });
  await player.limiterReady;
  player.room.back.gain.cancelScheduledValues(0);
  player.room.back.gain.setValueAtTime(0, 0);
  if (opts.openMasterAtZero !== false) {
    await player.resume();
    player.master.gain.cancelScheduledValues(0);
    player.master.gain.setValueAtTime(player.masterLevel, 0);
  }
  const allRows = opts.rows.map(mkRow).sort((a: any, b: any) => a.tick - b.tick);
  const events: any[] = [];
  let idx = 0;
  const syncAt = (tick: number) => {
    while (idx < allRows.length && allRows[idx].tick <= tick) events.push(allRows[idx++]);
    player.sync({ tick, hands: { head }, things: { list: [] }, sound: { events } } as any);
  };
  // Collect all suspend times: ticks where rows happen + extra ticks for voice drop + explicit actions
  const ticks = Math.floor(opts.totalSeconds * clock.tickHz);
  const actionMap = new Map<number, ("resume" | "standUp")[]>();
  for (const act of opts.actions ?? []) {
    const t = Math.round(act.atSeconds * clock.tickHz);
    if (!actionMap.has(t)) actionMap.set(t, []);
    actionMap.get(t)!.push(act.what);
  }
  if (actionMap.has(0)) {
    for (const w of actionMap.get(0)!) {
      if (w === "resume") await player.resume();
      else player.standUp();
    }
  }
  syncAt(0);
  for (let t = 1; t <= ticks; t++) {
    const acts = actionMap.get(t);
    const hasRow = allRows.some((r: any) => r.tick === t || r.tick === t - 1);
    const needSync = hasRow || acts || (t % 1 === 0);
    if (!needSync) continue;
    void ctx.suspend(t / clock.tickHz).then(async () => {
      if (acts) {
        for (const w of acts) {
          if (w === "resume") await player.resume();
          else player.standUp();
        }
      }
      syncAt(t);
      void ctx.resume();
    });
  }
  const out = await ctx.startRendering();
  return [out.getChannelData(0), out.getChannelData(1)];
};

const rms = (ch0: Float32Array, ch1: Float32Array, from: number, n: number) => {
  let s = 0;
  for (let i = from; i < from + n; i++) s += ch0[i] * ch0[i] + ch1[i] * ch1[i];
  return Math.sqrt(s / (2 * n));
};

const analyzeRatioFade = (
  faded: Float32Array[],
  plain: Float32Array[],
  eventSec: number,
  fadeSec: number,
  fromGain: number,
  toGain: number,
  searchFromSec?: number,
) => {
  const stepFrames = 48; // 1 ms
  const eventFrame = Math.round(eventSec * RATE);
  const searchStart = Math.max(0, Math.round((searchFromSec ?? Math.max(0, eventSec - 0.005)) * RATE));
  const searchEnd = Math.min(faded[0].length, Math.round((eventSec + 0.05) * RATE));
  let startFrame = -1;
  for (let i = searchStart; i < searchEnd; i++) {
    if (Math.abs(faded[0][i] - plain[0][i]) > 1e-7 || Math.abs(faded[1][i] - plain[1][i]) > 1e-7) {
      startFrame = i;
      break;
    }
  }
  if (startFrame < 0) startFrame = eventFrame;
  const fadeMs = Math.round(fadeSec * 1000);
  const steps: any[] = [];
  for (let k = -2; k < fadeMs + 15; k++) {
    const f = startFrame + k * stepFrames;
    if (f < 0 || f + stepFrames > faded[0].length) continue;
    const rf = rms(faded[0], faded[1], f, stepFrames);
    const rp = rms(plain[0], plain[1], f, stepFrames);
    const measDb = rp > 0 ? dbOf(rf / rp) : NaN;
    // Exact straight-line RMS over [k, k+1] ms
    const t0 = k / 1000;
    const t1 = (k + 1) / 1000;
    const gAt = (t: number) => (t <= 0 ? fromGain : t >= fadeSec ? toGain : fromGain + ((toGain - fromGain) * t) / fadeSec);
    // RMS of linear ramp over [t0, t1] (exact midpoint or 10-point integral)
    let gSq = 0;
    for (let m = 0; m < 48; m++) {
      const g = gAt(t0 + (m + 0.5) / RATE);
      gSq += g * g;
    }
    const lineDb = dbOf(Math.sqrt(gSq / 48));
    const errDb = Number.isFinite(measDb) && Number.isFinite(lineDb) ? measDb - lineDb : NaN;
    steps.push({ ms: k, measDb, lineDb, errDb, fadedDb: dbOf(rf), plainDb: dbOf(rp) });
  }
  const inside = steps.filter((s) => s.ms >= 0 && s.ms < fadeMs);
  const over1 = inside.filter((s) => !Number.isFinite(s.errDb) || Math.abs(s.errDb) > 1.0);
  const maxAbsErr = inside.reduce((m, s) => (Number.isFinite(s.errDb) ? Math.max(m, Math.abs(s.errDb)) : m), 0);
  const firstZero = steps.find((s) => s.ms >= 0 && s.fadedDb === -Infinity)?.ms ?? null;
  return {
    eventFrame,
    startFrame,
    startOffsetMs: ((startFrame - eventFrame) / RATE) * 1000,
    fadeMs,
    within1Db: inside.length - over1.length,
    totalSteps: inside.length,
    maxAbsErrDb: maxAbsErr,
    over1Db: over1.map((s) => ({ ms: s.ms, measDb: Number(s.measDb.toFixed(3)), lineDb: Number(s.lineDb.toFixed(3)), errDb: Number(s.errDb.toFixed(3)) })),
    firstZeroMs: firstZero,
    samples: [0, 1, 5, 10, Math.floor(fadeMs / 4), Math.floor(fadeMs / 2), Math.floor((3 * fadeMs) / 4), fadeMs - 2, fadeMs - 1, fadeMs, fadeMs + 2].filter((k, i, a) => k >= 0 && a.indexOf(k) === i).map((k) => {
      const s = steps.find((x) => x.ms === k);
      return s ? { ms: s.ms, measDb: Number.isFinite(s.measDb) ? Number(s.measDb.toFixed(3)) : s.measDb, lineDb: Number.isFinite(s.lineDb) ? Number(s.lineDb.toFixed(3)) : s.lineDb, errDb: Number.isFinite(s.errDb) ? Number(s.errDb.toFixed(3)) : s.errDb } : null;
    }).filter(Boolean),
  };
};

const analyzeRateFade = (ramped: Float32Array[], plain: Float32Array[], eventSec: number, fadeSec: number, fromHz: number, toHz: number) => {
  const eventFrame = Math.round(eventSec * RATE);
  let startFrame = -1;
  for (let i = Math.max(0, eventFrame - 240); i < Math.min(ramped[0].length, eventFrame + 2400); i++) {
    if (Math.abs(ramped[0][i] - plain[0][i]) > 1e-6) {
      startFrame = i;
      break;
    }
  }
  if (startFrame < 0) startFrame = eventFrame;
  // Sub-sample rising zero-crossings of channel 0
  const x = ramped[0];
  const fadeMs = Math.round(fadeSec * 1000);
  const steps: any[] = [];
  for (let k = 0; k < fadeMs; k++) {
    const f0 = startFrame + k * 48;
    const f1 = f0 + 48;
    // Collect rising zero crossings in [f0 - 48, f1 + 48] to get accurate instantaneous frequency at step midpoint
    const zc: number[] = [];
    for (let i = Math.max(1, f0 - 48); i < Math.min(x.length, f1 + 48); i++) {
      if (x[i - 1] <= 0 && x[i] > 0) {
        const frac = -x[i - 1] / (x[i] - x[i - 1]);
        zc.push(i - 1 + frac);
      }
    }
    const mid = f0 + 24;
    let measHz = NaN;
    for (let j = 0; j + 1 < zc.length; j++) {
      if (zc[j] <= mid && zc[j + 1] >= mid) {
        measHz = RATE / (zc[j + 1] - zc[j]);
        break;
      }
    }
    const lineHz = fromHz + ((toHz - fromHz) * (k + 0.5)) / fadeMs;
    const errPct = Number.isFinite(measHz) ? ((measHz - lineHz) / lineHz) * 100 : NaN;
    const errHz = Number.isFinite(measHz) ? measHz - lineHz : NaN;
    steps.push({ ms: k, measHz, lineHz, errHz, errPct });
  }
  const over1Pct = steps.filter((s) => !Number.isFinite(s.errPct) || Math.abs(s.errPct) > 1.0);
  const maxAbsErrHz = steps.reduce((m, s) => (Number.isFinite(s.errHz) ? Math.max(m, Math.abs(s.errHz)) : m), 0);
  const maxAbsErrPct = steps.reduce((m, s) => (Number.isFinite(s.errPct) ? Math.max(m, Math.abs(s.errPct)) : m), 0);
  return {
    eventFrame,
    startFrame,
    startOffsetMs: ((startFrame - eventFrame) / RATE) * 1000,
    fadeMs,
    within1Pct: steps.length - over1Pct.length,
    totalSteps: steps.length,
    maxAbsErrHz: Number(maxAbsErrHz.toFixed(2)),
    maxAbsErrPct: Number(maxAbsErrPct.toFixed(3)),
    over1PctCount: over1Pct.length,
    samples: [0, 1, 5, 10, 50, 150, 250, 295, 299].map((k) => {
      const s = steps[k];
      return { ms: s.ms, measHz: Number(s.measHz.toFixed(2)), lineHz: Number(s.lineHz.toFixed(2)), errHz: Number(s.errHz.toFixed(2)), errPct: Number(s.errPct.toFixed(3)) };
    }),
  };
};

const runAll = async () => {
  const out: Record<string, any> = {
    tickHz: clock.tickHz,
    stopFadeSeconds: TUNING.stopFadeSeconds,
    lineCutFadeSeconds: TUNING.lineCutFadeSeconds,
    duckSeconds: TUNING.duckSeconds,
    voiceOverRestMinDb: config.mix.voiceOverRestMinDb,
    bedFadeSeconds: TUNING.bedFadeSeconds,
  };

  // 1a. Steady-tone stopped key (50 ms = 3 ticks), unplaced, 10 s in
  {
    const plain = await renderScript({ totalSeconds: 10.3, buffers: [{ id: "made.tone", kind: "tone" }], rows: [{ id: "made.tone", kind: "sound", tick: 0, key: "k" }] });
    const stopped = await renderScript({
      totalSeconds: 10.3,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [
        { id: "made.tone", kind: "sound", tick: 0, key: "k" },
        { id: "made.tone", kind: "sound", tick: 600, action: "stop", key: "k", gain: 0, fadeTicks: 3 },
      ],
    });
    out.stoppedKeySteadyUnplaced = analyzeRatioFade(stopped, plain, 10.0, 3 / clock.tickHz, 1, 0);
  }

  // 1b. Steady-tone stopped key (50 ms = 3 ticks), placed at RADIO (HRTF), 10 s in
  {
    const plain = await renderScript({ totalSeconds: 10.3, buffers: [{ id: "made.tone", kind: "tone" }], rows: [{ id: "made.tone", kind: "sound", tick: 0, at: RADIO, key: "k" }] });
    const stopped = await renderScript({
      totalSeconds: 10.3,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [
        { id: "made.tone", kind: "sound", tick: 0, at: RADIO, key: "k" },
        { id: "made.tone", kind: "sound", tick: 600, action: "stop", key: "k", gain: 0, fadeTicks: 3 },
      ],
    });
    out.stoppedKeySteadyPlaced = analyzeRatioFade(stopped, plain, 10.0, 3 / clock.tickHz, 1, 0);
  }

  // 2a. Cut line (0.06 s -> cutFade = Math.round(0.06 * 60) = 4 ticks = 66.667 ms), steady tone 10 s in
  const cutTicks = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * clock.tickHz));
  {
    const plain = await renderScript({ totalSeconds: 10.3, buffers: [{ id: "line.tone", kind: "tone", lufs: config.mix.voiceLufs }], rows: [{ id: "line.tone", kind: "line", tick: 0, key: "voice:Sal" }] });
    const cut = await renderScript({
      totalSeconds: 10.3,
      buffers: [{ id: "line.tone", kind: "tone", lufs: config.mix.voiceLufs }],
      rows: [
        { id: "line.tone", kind: "line", tick: 0, key: "voice:Sal" },
        { id: "line.tone", kind: "line", tick: 600, action: "stop", key: "voice:Sal", gain: 0, fadeTicks: cutTicks },
      ],
    });
    out.cutLineSteady = analyzeRatioFade(cut, plain, 10.0, cutTicks / clock.tickHz, 1, 0);
  }

  // 2b. Cut line on real line A5.16 (3.54 s), cut at tick 60 (1.0 s), fadeTicks 4 (66.667 ms), unplaced
  {
    const plain = await renderScript({ totalSeconds: 1.5, buffers: [{ id: "A5.16", kind: "file" }], rows: [{ id: "A5.16", kind: "line", tick: 0, key: "voice:Sal" }] });
    const cut = await renderScript({
      totalSeconds: 1.5,
      buffers: [{ id: "A5.16", kind: "file" }],
      rows: [
        { id: "A5.16", kind: "line", tick: 0, key: "voice:Sal" },
        { id: "A5.16", kind: "line", tick: 60, action: "stop", key: "voice:Sal", gain: 0, fadeTicks: cutTicks },
      ],
    });
    out.cutLineRealA516 = analyzeRatioFade(cut, plain, 1.0, cutTicks / clock.tickHz, 1, 0);
  }

  // 3. Table's turn under a voice (turnTable, duckSeconds = 0.08 s = 80 ms, -10 dB): duck down at 10 s, duck up at 11 s
  {
    const duckGain = Math.pow(10, -config.mix.voiceOverRestMinDb / 20);
    const plain = await renderScript({
      totalSeconds: 11.4,
      buffers: [{ id: "sfx.tone", kind: "tone" }],
      rows: [{ id: "sfx.tone", kind: "sound", tick: 0, key: "fx" }],
    });
    const ducked = await renderScript({
      totalSeconds: 11.4,
      buffers: [
        { id: "sfx.tone", kind: "tone" },
        { id: "voice.silent", kind: "silent", seconds: 1.0 },
      ],
      rows: [
        { id: "sfx.tone", kind: "sound", tick: 0, key: "fx" },
        { id: "voice.silent", kind: "line", tick: 600, key: "voice:Sal", gain: 0 },
      ],
    });
    out.tableDuckDown = analyzeRatioFade(ducked, plain, 10.0, TUNING.duckSeconds, 1, duckGain);
    // For duck up: plain is at 1, ducked starts at duckGain until voice ends (~11.0 s) and ramps back to 1
    // Find first frame after 10.95 s where ducked rises above duckGain * plain (i.e. |ducked - duckGain*plain| > 1e-6)
    const upSearchStart = Math.round(10.95 * RATE);
    const upSearchEnd = Math.round(11.15 * RATE);
    let upStart = -1;
    for (let i = upSearchStart; i < upSearchEnd; i++) {
      if (Math.abs(ducked[0][i] - duckGain * plain[0][i]) > 1e-6) {
        upStart = i;
        break;
      }
    }
    const upSec = upStart > 0 ? upStart / RATE : 11.0;
    // Measure duck-up by comparing ducked against plain from upStart
    const fadeMs = Math.round(TUNING.duckSeconds * 1000);
    const upSteps: any[] = [];
    for (let k = -2; k < fadeMs + 10; k++) {
      const f = upStart + k * 48;
      const rf = rms(ducked[0], ducked[1], f, 48);
      const rp = rms(plain[0], plain[1], f, 48);
      const measDb = dbOf(rf / rp);
      let gSq = 0;
      for (let m = 0; m < 48; m++) {
        const t = k / 1000 + (m + 0.5) / RATE;
        const g = t <= 0 ? duckGain : t >= TUNING.duckSeconds ? 1 : duckGain + ((1 - duckGain) * t) / TUNING.duckSeconds;
        gSq += g * g;
      }
      const lineDb = dbOf(Math.sqrt(gSq / 48));
      upSteps.push({ ms: k, measDb, lineDb, errDb: measDb - lineDb });
    }
    const upInside = upSteps.filter((s) => s.ms >= 0 && s.ms < fadeMs);
    const upOver1 = upInside.filter((s) => Math.abs(s.errDb) > 1.0);
    out.tableDuckUp = {
      startFrame: upStart,
      startSec: Number(upSec.toFixed(5)),
      fadeMs,
      within1Db: upInside.length - upOver1.length,
      totalSteps: upInside.length,
      maxAbsErrDb: Number(upInside.reduce((m, s) => Math.max(m, Math.abs(s.errDb)), 0).toFixed(4)),
      over1Db: upOver1.map((s) => ({ ms: s.ms, measDb: Number(s.measDb.toFixed(3)), lineDb: Number(s.lineDb.toFixed(3)), errDb: Number(s.errDb.toFixed(3)) })),
      samples: [0, 1, 5, 10, 20, 40, 60, 78, 79, 80].map((k) => {
        const s = upSteps.find((x) => x.ms === k)!;
        return { ms: s.ms, measDb: Number(s.measDb.toFixed(3)), lineDb: Number(s.lineDb.toFixed(3)), errDb: Number(s.errDb.toFixed(3)) };
      }),
    };
  }

  // 4a. Row that sets level (1 -> 0.25 over 300 ms = 18 ticks, 10 s in) and rate (1 -> 2 over 300 ms = 18 ticks, 10 s in)
  {
    const plain = await renderScript({ totalSeconds: 10.5, buffers: [{ id: "made.tone", kind: "tone" }], rows: [{ id: "made.tone", kind: "sound", tick: 0, key: "k" }] });
    const setLevel = await renderScript({
      totalSeconds: 10.5,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [
        { id: "made.tone", kind: "sound", tick: 0, key: "k" },
        { id: "made.tone", kind: "sound", tick: 600, action: "set", key: "k", gain: 0.25, rate: 1, fadeTicks: 18 },
      ],
    });
    out.setRowLevel = analyzeRatioFade(setLevel, plain, 10.0, 18 / clock.tickHz, 1, 0.25);

    const setRate = await renderScript({
      totalSeconds: 10.5,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [
        { id: "made.tone", kind: "sound", tick: 0, key: "k" },
        { id: "made.tone", kind: "sound", tick: 600, action: "set", key: "k", gain: 1, rate: 2, fadeTicks: 18 },
      ],
    });
    out.setRowRate = analyzeRateFade(setRate, plain, 10.0, 18 / clock.tickHz, 1000, 2000);
  }

  // 4b. One real pass of street.siren_pass (1 play + 119 set rows every 6 ticks, fadeTicks 0, moving along streetPath)
  {
    const from = [-9, 1, 5];
    const to = [7, 1, 5];
    const lasts = 720; // 12 s at 60 Hz
    const rows: any[] = [];
    for (let into = 0; into < lasts; into += 6) {
      const share = into / lasts;
      const at = [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, from[2] + (to[2] - from[2]) * share];
      rows.push({ id: "street.siren_pass", kind: "sound", tick: into, action: into === 0 ? "play" : "set", key: "street.siren_pass", at, gain: 1, rate: 1, fadeTicks: 0 });
    }
    const siren = await renderScript({ totalSeconds: 12.2, buffers: [{ id: "street.siren_pass", kind: "file" }], rows });
    // Store 1 ms RMS array across the 12 s pass (12000 steps) -> compact summary + checksum/peaks so we can diff before vs after!
    const rms1ms: number[] = [];
    let peak = 0;
    for (let k = 0; k < 12000; k++) {
      const r = rms(siren[0], siren[1], k * 48, 48);
      rms1ms.push(Number(dbOf(r).toFixed(4)));
      if (r > peak) peak = r;
    }
    out.sirenPass = { rows: rows.length, peakRmsDb: Number(dbOf(peak).toFixed(4)), rms1ms };
  }

  // 5a. Master at Sit down: first Sit down at t = 0 (0.5 s fade from 0 to masterLevel)
  {
    const plain = await renderScript({
      totalSeconds: 0.7,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [{ id: "made.tone", kind: "sound", tick: 0, key: "k" }],
      openMasterAtZero: true,
    });
    const sitDown = await renderScript({
      totalSeconds: 0.7,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [{ id: "made.tone", kind: "sound", tick: 0, key: "k" }],
      openMasterAtZero: false,
      actions: [{ atSeconds: 0, what: "resume" }],
    });
    out.masterSitDownAtZero = analyzeRatioFade(sitDown, plain, 0.0, TUNING.bedFadeSeconds, 0, 1, 0);
  }

  // 5b. Master at Sit down: second Sit down at t = 5.0 s (after resume at 0, standUp at 2.0 s)
  {
    const plain = await renderScript({
      totalSeconds: 5.7,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [{ id: "made.tone", kind: "sound", tick: 300, key: "k" }],
      openMasterAtZero: true,
    });
    const sitDown2 = await renderScript({
      totalSeconds: 5.7,
      buffers: [{ id: "made.tone", kind: "tone" }],
      rows: [{ id: "made.tone", kind: "sound", tick: 300, key: "k" }],
      openMasterAtZero: false,
      actions: [
        { atSeconds: 0, what: "resume" },
        { atSeconds: 2.0, what: "standUp" },
        { atSeconds: 5.0, what: "resume" },
      ],
    });
    out.masterSitDownAt5s = analyzeRatioFade(sitDown2, plain, 5.0, TUNING.bedFadeSeconds, 0, 1, 4.99);
  }

  return out;
};

Object.assign(globalThis, { fadesAll: { loadPlaces, runAll } });
`;

const started = Date.now();
const dir = mkdtempSync(join(tmpdir(), "sound-fadesall-"));
let code = 0;
try {
  const entry = join(dir, "entry.ts");
  writeFileSync(entry, harnessCode);
  await build({
    root: tree,
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry, formats: ["iife"], name: "fadesAllPage", fileName: () => "fadesall.js" } },
  });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="fadesall.js"></script>');
  const served = await serveDirs([dir, join(root, "public")]);
  const { browser, page } = await launch({ width: 320, height: 200 });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    await page.evaluate(() => fadesAll.loadPlaces(2000));
    const res = await page.evaluate(() => fadesAll.runAll());
    const outDir = join(root, "out/work/sound");
    mkdirSync(outDir, { recursive: true });
    const outFile = join(outDir, `fadesall.${label}.json`);
    writeFileSync(outFile, JSON.stringify({ label, tree, linesTimed: "no night; made-up ticks (no line timed from the list or silent lengths)", ...res }, null, 1));
    // Print concise summary (without the 12000-element siren array)
    const { sirenPass, ...rest } = res;
    console.log(`=== FADES ALL (${label}) === ${((Date.now() - started) / 1000).toFixed(1)} s`);
    for (const [k, v] of Object.entries(rest)) {
      if (typeof v !== "object" || v === null) continue;
      if ("within1Db" in v) {
        console.log(`  ${k}: ${v.within1Db}/${v.totalSteps} within 1 dB, maxAbsErr=${Number(v.maxAbsErrDb).toFixed(4)} dB, over1Db=${v.over1Db.length}, startOffset=${v.startOffsetMs !== undefined ? v.startOffsetMs.toFixed(3) + " ms" : v.startSec + " s"}, firstZero=${v.firstZeroMs ?? "n/a"}`);
        if (v.over1Db.length > 0) console.log(`    over1Db (first 6): ${JSON.stringify(v.over1Db.slice(0, 6))}`);
        console.log(`    samples: ${JSON.stringify(v.samples)}`);
      } else if ("within1Pct" in v) {
        console.log(`  ${k}: ${v.within1Pct}/${v.totalSteps} within 1%, maxAbsErr=${v.maxAbsErrHz} Hz (${v.maxAbsErrPct}%), over1Pct=${v.over1PctCount}, startOffset=${v.startOffsetMs.toFixed(3)} ms`);
        console.log(`    samples: ${JSON.stringify(v.samples)}`);
      }
    }
    console.log(`  sirenPass: ${sirenPass.rows} rows, peakRmsDb=${sirenPass.peakRmsDb} dB`);
    console.log(`Record: ${outFile}`);
  } finally {
    await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
    await served.close();
  }
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
