import { createPlayer, liveLevelOf } from "../../src/sound/player";
import { createPlayer as bePlayer } from "be-control";
import { soundVisibility } from "../../src/sound/visibility";
import { createLoader } from "../../src/sound/loader";
import { trimGainOf } from "../../src/sound/levels";
import { TUNING } from "../../src/sound/tuning";
import { placeOf } from "../../src/sound/places";
import { addSound, emptyWorld } from "../../src/core/world";
import { config, clockNumbers } from "../../src/core/config";
import { RATE, truePeakDb } from "../../tools/lib/mixer.mjs";
import { takepeakVerdict } from "../../src/sound/testing/peaks.mjs";

const clock = clockNumbers(config);
const frame = tick => Math.round(tick * RATE / clock.tickHz);
const oldId = "A5.31", newId = "B7.02", bed = "bed.room_tone", siren = "street.siren_pass";
const begin = 48, freeze = 96, gap = 264, retry = freeze + gap, seek = 36, ticks = 384;
const wake = frame(freeze), clear = wake + Math.round(0.65 * RATE), length = frame(ticks);
const floor = 10 ** (-75 / 20);
const db = x => x > 0 ? 20 * Math.log10(x) : null;
const arms = [
  { name: "continuous", continuous: true },
  { name: "bed" },
  { name: "siren", siren: true },
  { name: "expired", old: true },
  { name: "fresh", fresh: true },
  { name: "both", old: true, fresh: true },
  { name: "BE", old: true, earlier: true },
];

async function shipped(fallback) {
  await freeBytes();
  const decoder = new OfflineAudioContext(2, 128, RATE);
  const fail = new WeakSet(), requests = [];
  const loader = createLoader({
    async fetchBytes(url) {
      requests.push(url);
      const r = await fetch(url);
      if (!r.ok) return null;
      const bytes = await r.arrayBuffer();
      if (fallback && url.endsWith("opus/decode-test.ogg")) fail.add(bytes);
      return bytes;
    },
    async decode(bytes) {
      if (fail.has(bytes)) throw Error("deliberate rejection of first format probe only");
      return decoder.decodeAudioData(bytes);
    },
  });
  const route = await loader.start();
  if (route.state !== "ready") throw Error(JSON.stringify(route));
  const assets = {};
  for (const id of [bed, siren, oldId, newId]) {
    await loader.demand(id, 0);
    const b = loader.buffer(id, 0);
    if (!b) throw Error("missing " + id + ": " + loader.fileState(id, 0));
    assets[id] = { file: loader.pieces(id)[0].file, frames: b.length, channels: b.numberOfChannels, rate: b.sampleRate };
  }
  return { loader, assets, route, requests };
}

function graph(ctx, loader, spec, calls) {
  // Output 0/1 is stereo *after* the limiter and curve. Tracks 2/3/4 are
  // simultaneous taps, never fed back: voice feed and pre-guard stereo.
  const merge = ctx.createChannelMerger(5);
  ctx.destination.channelInterpretation = "discrete";
  merge.connect(ctx.destination);
  function pair(node, start) {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    split.connect(merge, 0, start);
    split.connect(merge, 1, start + 1);
  }
  const destination = ctx.createGain();
  destination.channelCountMode = "explicit";
  destination.channelCount = 2;
  pair(destination, 0);
  // Offline ticks have native scheduled suspensions. Only the designated
  // suspension is exposed as an owned pause; permission is injected here.
  let state = "running", refused = false;
  const audio = {
    get currentTime() { return ctx.currentTime; },
    get state() { return state; },
    sampleRate: ctx.sampleRate, listener: ctx.listener, destination, audioWorklet: ctx.audioWorklet,
    createWorkletNode: (name, options) => new AudioWorkletNode(ctx, name, options),
    async suspend() {
      if (ctx.state !== "suspended" || ctx.currentTime * RATE !== wake) throw Error("not at native freeze");
      state = "suspended";
      calls.push("hide:suspended");
    },
    async resume() {
      if (!refused) {
        refused = true;
        calls.push("show:rejected");
        throw new DOMException("injected visibility denial", "NotAllowedError");
      }
      calls.push("retry:accepted");
      state = "running";
      // The driver resumes native rendering after player.sync at this same frame.
    },
  };
  for (const key of ["createGain", "createPanner", "createBufferSource", "createBuffer", "createWaveShaper",
    "createConvolver", "createChannelSplitter", "createAnalyser", "createBiquadFilter"]) audio[key] = ctx[key].bind(ctx);
  const owner = soundVisibility(() => audio);
  const factory = spec.earlier ? bePlayer : createPlayer;
  const player = factory({ audio, loader, clock, config, ownsPause: owner.ownsPause });
  player.room.feeds.voice.connect(merge, 0, 2);
  pair(player.master, 3);
  return { owner, player };
}

async function render(loader, spec) {
  const free = await freeBytes();
  const ctx = new OfflineAudioContext(5, length, RATE);
  const world = emptyWorld(config, config.seed);
  const calls = [], receipt = { name: spec.name, free, calls };
  const { player, owner } = graph(ctx, loader, spec, calls);
  const visibility = owner.visibility;
  await player.limiterReady;
  const opened = player.resume();
  owner.start(opened, player.resume);
  await opened;
  addSound(world, { id: bed, key: bed, loop: true, source: "room", gain: trimGainOf(bed, config.mix),
    fadeTicks: Math.round(TUNING.bedFadeSeconds * clock.tickHz) });
  player.sync(world);
  function line(id, speaker) {
    const source = speaker + ".mouth";
    addSound(world, { id, kind: "line", key: "line:" + speaker, source, at: placeOf(source, world, config) });
  }
  function advance(t) {
    world.tick = t - 1;
    if (spec.old && t === begin) line(oldId, "Sal");
    if (spec.siren && t === begin) addSound(world, { id: siren, source: "street", at: placeOf("street", world, config),
      gain: trimGainOf(siren, config.mix) });
    if (spec.fresh && t === retry - seek) line(newId, "Vince");
    world.tick = t;
    player.sync(world);
  }
  const snap = () => ({ tick: world.tick, nativeFrame: Math.round(ctx.currentTime * RATE), nativeState: ctx.state,
    owned: owner.ownsPause(), gesture: visibility.needsGesture(), keys: player.sounding(), started: player.stats().started });
  async function interrupt() {
    receipt.before = snap();
    receipt.hide = await visibility(true);
    receipt.restore = await visibility(false);
    receipt.refused = snap();
    // Deliberately advance the log while the render thread is physically stopped.
    for (let t = freeze + 1; t <= retry; t++) advance(t);
    receipt.waiting = snap();
    receipt.accepted = await visibility.retryStart();
    player.sync(world);
    receipt.recovered = snap();
  }
  let error;
  const jobs = [];
  for (let t = 1; t < ticks; t++) {
    jobs.push(ctx.suspend(t / clock.tickHz).then(async () => {
      try {
        if (!error) {
          advance(t + (!spec.continuous && t > freeze ? gap : 0));
          if (t === freeze && !spec.continuous) await interrupt();
        }
      } catch (e) { error = e; }
      await ctx.resume();
    }));
  }
  const buf = await ctx.startRendering();
  await Promise.all(jobs);
  if (error) throw error;
  const pcm = Array.from({ length: 5 }, (_, ch) => buf.getChannelData(ch));
  const { started, late, notLoaded, unknown, skipped, limiter, limiterWhy } = player.stats();
  receipt.stats = { started, late, notLoaded, unknown, skipped, limiter, limiterWhy, finalKeys: player.sounding() };
  receipt.rows = world.sound.events;
  return { receipt, pcm };
}

function meter(x, start = 0, end = x.length) {
  let peak = 0, sum = 0, peakFrame = -1, first = -1, last = -1;
  for (let i = start; i < end; i++) {
    const v = Math.abs(x[i]);
    if (!Number.isFinite(v)) throw Error("nonfinite PCM");
    sum += v * v;
    if (v > peak) { peak = v; peakFrame = i; }
    if (v > floor) { if (first < 0) first = i; last = i; }
  }
  return { first, last, peakFrame, peak, peakDb: db(peak), rmsDb: db(Math.sqrt(sum / (end - start))) };
}

// Paired differences retain signed samples. Correlations are normalized dot
// products, with no best-lag search, pitch correction or level matching.
const minus = (x, y) => x.map((v, i) => v - y[i]);
function compare(x, y, start, end) {
  let xy = 0, xx = 0, yy = 0, residual = 0;
  for (let i = start; i < end; i++) {
    xy += x[i] * y[i]; xx += x[i] ** 2; yy += y[i] ** 2;
    residual = Math.max(residual, Math.abs(x[i] - y[i]));
  }
  return { start, end, correlation: xx && yy ? xy / Math.sqrt(xx * yy) : null,
    gainDb: yy ? db(Math.sqrt(xx / yy)) : null, residual };
}

function donor(loader, arm, id, at, offset, end) {
  const buffer = loader.buffer(id, 0);
  const row = arm.receipt.rows.find(r => r.id === id);
  const gainDb = liveLevelOf(row, loader.pieces(id)[0], config.mix).gainDb;
  const expected = new Float32Array(length);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const src = buffer.getChannelData(ch);
    for (let i = at; i < end && i - at + offset < src.length; i++)
      expected[i] += src[i - at + offset] * row.gain * 10 ** (gainDb / 20) / buffer.numberOfChannels;
  }
  // Skip the production seek fade (50 ms); retain the rest through silence.
  const start = at + Math.round(RATE * 0.10);
  return { id, gainDb, at, offset, ...compare(arm.pcm[2], expected, start, end) };
}

async function batch(fallback) {
  const { loader, assets, route, requests } = await shipped(fallback);
  const faults = [];
  const check = (value, message) => { if (!value) faults.push(message); };
  check(route.set === (fallback ? "second" : "first") && route.probes.at(-1)?.result === "decoded" &&
    (!fallback || route.probes[0].result === "not decoded"), "decoder route");
  for (const a of Object.values(assets)) {
    const url = "audio/" + (fallback ? "mp3/" : "opus/") + a.file + (fallback ? ".mp3" : ".ogg");
    check(requests.includes(url) && a.rate === RATE, "file mapping: " + url);
  }
  const data = {};
  for (const spec of arms) {
    const { receipt: r, pcm } = data[spec.name] = await render(loader, spec);
    const insist = (ok, why) => check(ok, spec.name + ": " + why);
    if (!spec.continuous) {
      insist(r.hide && r.restore === false && r.refused.owned && r.refused.gesture && r.waiting.owned && r.waiting.gesture,
        "restore was not refused while owned");
      insist(r.calls.join(",") === "hide:suspended,show:rejected,retry:accepted" &&
        r.accepted && !r.recovered.owned && !r.recovered.gesture, "retry sequence");
      insist([r.before, r.refused, r.waiting, r.recovered].every(s => s.nativeFrame === wake && s.nativeState === "suspended") &&
        r.waiting.tick - r.refused.tick === gap, "frozen clock or world gap");
      insist(r.waiting.started === r.before.started && !r.waiting.keys.includes("line:Vince"), "early line");
      if (spec.old) insist(r.before.keys.includes("line:Sal") && r.waiting.keys.includes("line:Sal") === !!spec.earlier, "expiry state");
      if (spec.fresh) insist(r.recovered.keys.includes("line:Vince") && r.recovered.started === r.waiting.started + 1, "fresh voice missing");
    }
    insist(r.stats.started === r.rows.length && !r.stats.late && !r.stats.notLoaded && !r.stats.unknown && !r.stats.skipped.length,
      "extra or missing starts");
    insist(r.stats.finalKeys.includes(bed) && !r.stats.finalKeys.some(k => k.startsWith("line:")), "lingering voice or missing loop");
    r.stereo = pcm.slice(0, 2).map(x => meter(x));
    r.postVoice = meter(pcm[2], wake);
    r.truePeakDb = truePeakDb(pcm.slice(0, 2));
    const verdict = takepeakVerdict({ guard: true, truePeakDb: r.truePeakDb, topSampleDb: Math.max(...r.stereo.map(m => m.peakDb)),
      takeMaxDb: config.mix.truePeakMaxDb, pageTruePeakMaxDb: TUNING.pageTruePeakMaxDb, hairDb: TUNING.pageSampleHairDb });
    insist(r.stats.limiter === "on" && !verdict.exit, "guard " + verdict.faults.join(", "));
    if (!spec.fresh && !spec.earlier) insist(r.postVoice.peak < floor, "unexpected post-wake voice feed");
  }

  const { continuous, bed: room, siren: street, expired, fresh, both, BE } = data;
  const donors = [
    donor(loader, both, oldId, frame(begin), 0, wake),
    donor(loader, both, newId, wake, frame(seek), length),
    donor(loader, fresh, newId, wake, frame(seek), length),
    donor(loader, BE, oldId, wake, wake - frame(begin), length),
  ];
  for (const d of donors)
    check(d.correlation > 0.999 && d.gainDb !== null && Math.abs(d.gainDb) < 0.1, "donor " + d.id + " at " + d.offset);
  const feedNull = compare(both.pcm[2], fresh.pcm[2], wake, length);
  check(feedNull.residual < floor && feedNull.correlation > 0.999, "ghost on direct feed, including first return frame");
  const ears = [];
  for (let ch = 0; ch < 2; ch++) {
    const bedSignal = room.pcm[ch];
    const now = minus(both.pcm[ch], expired.pcm[ch]);
    const wanted = minus(fresh.pcm[ch], bedSignal);
    const then = minus(BE.pcm[ch], bedSignal);
    const record = {
      bed: meter(bedSignal, wake), bedDrift: compare(bedSignal, continuous.pcm[ch], wake, length),
      siren: meter(minus(street.pcm[ch], bedSignal), clear),
      before: meter(minus(both.pcm[ch], bedSignal), frame(begin), wake),
      after: meter(now, wake), isolated: compare(now, wanted, clear, length),
      oldOnlyResidual: meter(minus(expired.pcm[ch], bedSignal), clear),
      pairedResidual: meter(minus(both.pcm[ch], fresh.pcm[ch]), clear),
      beGhost: meter(then, clear),
      preGuard: meter(minus(both.pcm[ch + 3], expired.pcm[ch + 3]), wake),
    };
    ears.push(record);
    const expect = (ok, msg) => check(ok, "ear " + ch + ": " + msg);
    expect(record.bed.peak > floor && record.bedDrift.residual < floor && record.bedDrift.correlation > 0.99, "bed discontinuity");
    expect(record.siren.peak > 0.001, "siren absent");
    expect(record.before.peak > 0.001 && record.after.peak > 0.001 && record.preGuard.peak > 0.001, "absent voice");
    expect(record.isolated.correlation > 0.99 && record.isolated.gainDb !== null && Math.abs(record.isolated.gainDb) < 0.1, "fresh comparison");
    expect(record.oldOnlyResidual.peak < floor && record.pairedResidual.peak < floor, "expired ghost");
    expect(record.beGhost.peak > 0.001, "BE positive control not detected");
  }
  return { fallback, route, requests, assets, faults, arms: Object.values(data).map(a => a.receipt), donors, feedNull, ears,
    rate: RATE, hz: clock.tickHz, begin, freeze, gap, retry, seek, wake, clear, length, floor };
}

export async function run() {
  return [await batch(false), await batch(true)];
}
