// Physical cash state -> game's own row -> shipped decoder -> GAME graph -> stereo.
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, addSound } from "../../src/core/world";
import { makeMoney } from "../../src/scenes/table/money";
import { hold, carry } from "../../src/scenes/table/queries";
import { createLoader } from "../../src/sound/loader";
import { stepTaken } from "../../src/sound/things";
import { createPlayer, busOf, liveLevelOf } from "../../src/sound/player";
import { plannedBook } from "../../src/sound/book";
import { pieceOfForce } from "../../src/sound/log";
import { trimGainOf, trimDbOf } from "../../src/sound/levels";
import { TUNING as T } from "../../src/sound/tuning";
import { takepeakVerdict } from "../../src/sound/testing/peaks.mjs";
import { RATE, truePeakDb, levelLufs } from "../../tools/lib/mixer.mjs";

const id = "money.handle", bed = "bed.room_tone";
const clock = clockNumbers(config), hz = clock.tickHz;
const lift = 47, ticks = 192, n = ticks * RATE / hz;
const grace = Math.floor(T.lateSeconds * hz);
const db = v => v > 0 ? 20 * Math.log10(v) : null;
const delay = Math.round(RATE * T.limiterLookSeconds);
const check = (ok, reason) => { if (!ok) throw Error(reason); };

async function load(fallback) {
  await freeBytes();
  const ctx = new OfflineAudioContext(2, 128, RATE);
  const requests = [], reject = new WeakSet();
  const loader = createLoader({
    async fetchBytes(url) {
      requests.push(url);
      const r = await fetch(url);
      if (!r.ok) return null;
      const bytes = await r.arrayBuffer();
      if (fallback && url.endsWith("/opus/decode-test.ogg")) reject.add(bytes);
      return bytes;
    },
    async decode(bytes) {
      if (reject.has(bytes)) throw Error("injected first-probe rejection only");
      return ctx.decodeAudioData(bytes);
    },
  });
  const start = await loader.start();
  check(start.state === "ready", JSON.stringify(start));
  // Demand only the measured assets. No game startup or background loading.
  for (const name of [bed, id]) {
    for (const [i] of loader.pieces(name).entries()) {
      await loader.demand(name, i);
      check(loader.buffer(name, i), "missing " + name + i + JSON.stringify(requests));
    }
  }
  return { loader, start, requests };
}

// Pick seeds, not row overrides. Each row below must still come from stepTaken.
function seedFor(piece) {
  for (let seed = 1; seed <= 256; seed++) {
    const stream = createRandom(seed).stream("sound.piece." + id);
    if (pieceOfForce(plannedBook.ranked(id), T.plainForce, undefined, () => stream.next()) === piece) return seed;
  }
  throw Error("no seed for " + piece);
}

// The player sees the same methods as in src/sound/testing/offline.ts. The
// offline clock is driven below. Only the native context produces samples.
function graph(ctx, loader) {
  const merger = ctx.createChannelMerger(5);
  ctx.destination.channelInterpretation = "discrete";
  merger.connect(ctx.destination);
  const destination = ctx.createGain();
  destination.channelCountMode = "explicit";
  destination.channelCount = 2;
  function stereo(node, ch) {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    split.connect(merger, 0, ch);
    split.connect(merger, 1, ch + 1);
  }
  stereo(destination, 0);
  const audio = {
    get currentTime() { return ctx.currentTime; },
    state: "running", sampleRate: ctx.sampleRate, listener: ctx.listener,
    destination, audioWorklet: ctx.audioWorklet,
    createWorkletNode: (name, options) => new AudioWorkletNode(ctx, name, options),
  };
  for (const key of ["createGain", "createPanner", "createBufferSource", "createBuffer", "createWaveShaper",
    "createConvolver", "createChannelSplitter", "createAnalyser", "createBiquadFilter"]) audio[key] = ctx[key].bind(ctx);
  const player = createPlayer({ audio, loader, config, clock });
  stereo(player.master, 2);
  // ChannelMerger inputs fold to mono, like the room's own input.
  player.room.feeds.effects.connect(merger, 0, 4);
  return player;
}

async function render(loader, spec) {
  const free = await freeBytes();
  const { side, pile = 0, piece = 0, lag = 0, mirror = false } = spec;
  const seed = seedFor(piece);
  const world = emptyWorld(config, seed), env = { config, clock, random: createRandom(seed) };
  makeMoney(world.things, "You", 2, 1);
  const thing = world.things.list.find(t => t.data.pile === pile);
  const home = [...thing.p], pose = { p: [...home], q: [...thing.q] };
  if (mirror) pose.p[0] *= -1;
  pose.p[1] += 0.025;
  const ctx = new OfflineAudioContext(5, n, RATE);
  const player = graph(ctx, loader);
  await player.limiterReady;
  await player.resume();
  // The same shipped, unplaced, non-silent bed in every arm of the pair.
  addSound(world, { id: bed, source: "room", key: bed, loop: true, gain: trimGainOf(bed, config.mix),
    fadeTicks: Math.round(T.bedFadeSeconds * hz) });
  player.sync(world);
  let heldTicks = 0, at = null, readFrame = null, error;
  function step(t) {
    world.tick = t - 1;
    if (side && world.tick >= lift) {
      if (world.tick === lift) {
        check(hold(world.things, thing.id, side, pose), "table refused " + thing.id);
        at = [...thing.p];
      } else {
        pose.p[1] = home[1] + Math.min(0.12, 0.025 + (world.tick - lift) * 0.005);
        carry(world.things, thing.id, side, pose);
      }
      if (thing.heldBy === side && thing.where === "hand") heldTicks++;
    }
    stepTaken(world, env);
    world.tick = t;
    // A stalled consumer, not a changed event timestamp or a shifted file.
    if (t > lift && t <= lift + lag) return;
    if (t === lift + lag + 1) readFrame = Math.round(ctx.currentTime * RATE);
    player.sync(world);
  }
  const jobs = [];
  for (let t = 1; t < ticks; t++) jobs.push(ctx.suspend(t / hz).then(() => {
    try { if (!error) step(t); } catch (e) { error = e; }
    return ctx.resume();
  }));
  const rendered = await ctx.startRendering();
  await Promise.all(jobs);
  if (error) throw error;
  const pcm = Array.from({ length: 5 }, (_, i) => rendered.getChannelData(i));
  const stats = player.stats();
  const { started, late, lateRows, unknown, notLoaded, limiter, limiterWhy } = stats;
  const rows = world.sound.events.slice(1);
  return { pcm, row: rows[0], info: { ...spec, free, seed, thing: thing.id, home, at, head: world.hands.head,
    heldTicks, rows, expectedReadFrame: (lift + 1 + lag) * RATE / hz, readFrame,
    player: { started, late, lateRows, unknown, notLoaded, limiter, limiterWhy } } };
}

function meter(a) {
  let peak = 0, peakFrame = -1, sum = 0, onset = -1, last = -1;
  for (let i = 0; i < a.length; i++) {
    const v = Math.abs(a[i]);
    check(Number.isFinite(v), "nonfinite PCM");
    if (v > peak) { peak = v; peakFrame = i; }
    if (v >= 1e-4) { if (onset < 0) onset = i; last = i; }
    sum += v * v;
  }
  return { onset, last, peakFrame, peak, peakDb: db(peak), rmsDb: db(Math.sqrt(sum / a.length)) };
}

// Estimate the guard's extra oversampling delay from the stronger ear.
function align(before, after, from) {
  let best = { correlation: -1 };
  for (let shift = delay; shift <= delay + 256; shift++) {
    let xx = 0, xy = 0, yy = 0;
    for (let i = from; i < n - shift; i += 4) {
      const x = before[i], y = after[i + shift];
      xx += x * x; xy += x * y; yy += y * y;
    }
    const correlation = xy / Math.sqrt(xx * yy);
    if (correlation > best.correlation) best = { shift, correlation, gainDb: db(Math.sqrt(yy / xx)) };
  }
  return best;
}

function compare(run, control, spec, loader, faults) {
  const { pcm, info, row } = run;
  const { lag = 0, side, pile = 0, piece = 0 } = spec;
  const active = !!side && pile !== -1;
  const plays = active && lag <= grace;
  const insist = (yes, reason) => { if (!yes) faults.push(spec.name + ": " + reason); };
  const { player, readFrame } = info;
  insist(player.limiter === "on" && !player.unknown && !player.notLoaded, "player readiness");
  insist(info.heldTicks === (side ? ticks - lift - 1 : 0), "not held throughout");
  insist(info.rows.length === Number(active), "event count");
  insist(player.started === 1 + Number(plays), "expected room plus at most one cash source");
  insist(player.late === Number(active && !plays), "late count");
  if (active && !plays) insist(player.lateRows[0]?.why === "came too late", "skip reason");
  insist(Math.abs(readFrame - info.expectedReadFrame) < 128, "read outside render quantum");
  if (active && row) {
    const draw = createRandom(info.seed).stream("sound.level." + id).next();
    const gain = T.softestGain ** (1 - T.plainForce) * 10 ** (((2 * draw - 1) * T.levelSpreadDb + trimDbOf(id, config.mix)) / 20);
    info.expectedGain = Math.round(Math.min(1, gain) * 1e6) / 1e6;
    insist(row.id === id && row.tick === lift && row.take === piece && row.action === "play" && !row.loop &&
      row.rate === 1 && row.offsetTicks === 0 && row.gain === info.expectedGain && busOf(row) === "effects", "wrong draw, tick, level or bus");
    insist(JSON.stringify(row.at) === JSON.stringify(info.at), "row does not freeze grip position");
    insist(liveLevelOf(row, loader.pieces(id)[piece], config.mix).gainDb === 0, "unexpected class gain");
  }
  const final = pcm.slice(0, 2);
  info.stereo = final.map(meter);
  info.truePeakDb = truePeakDb(final);
  const verdict = takepeakVerdict({ guard: true, truePeakDb: info.truePeakDb, topSampleDb: Math.max(...info.stereo.map(a => a.peakDb)),
    takeMaxDb: config.mix.truePeakMaxDb, pageTruePeakMaxDb: T.pageTruePeakMaxDb, hairDb: T.pageSampleHairDb });
  insist(!verdict.exit, verdict.faults.join("; "));
  insist(info.stereo.every(a => a.peak > 1e-4), "missing real bed");
  const diff = pcm.map((x, ch) => x.map((v, i) => v - control[ch][i]));
  info.delta = diff.slice(0, 2).map(meter);
  info.feed = meter(pcm[4]);
  if (!plays) {
    insist(info.delta.every(a => a.peak < 1e-5) && info.feed.peak === 0, "unexpected cash in controls");
    return info;
  }
  const source = loader.buffer(id, piece);
  const channels = Array.from({ length: source.numberOfChannels }, (_, i) => source.getChannelData(i));
  let maxError = 0;
  for (let i = 0; i < n; i++) {
    const j = i - readFrame;
    let sample = 0;
    if (j >= 0 && j < source.length) for (const x of channels) sample += x[j] / channels.length;
    maxError = Math.max(maxError, Math.abs(pcm[4][i] - sample * info.expectedGain));
  }
  info.source = { file: loader.pieces(id)[piece].file, frames: source.length, channels: channels.map(meter), maxError };
  insist(maxError < 1e-5 && info.feed.peak > 0.001, "source, level or feed timing mismatch");
  const [left, right] = info.delta;
  info.leftOverRightDb = left.rmsDb - right.rmsDb;
  info.deltaLufs = levelLufs(diff.slice(0, 2)).lufs;
  insist((spec.mirror ? -1 : 1) * info.leftOverRightDb > 0.2, "stereo bias");
  const ear = left.peak > right.peak ? 0 : 1;
  info.guard = align(diff[ear + 2], diff[ear], readFrame);
  insist(info.guard.correlation > 0.95 && Math.abs(info.guard.gainDb) < 0.5, "guard transfer");
  for (const a of info.delta) {
    insist(a.onset >= readFrame + delay && a.onset < readFrame + delay + 0.06 * RATE, "guarded onset");
    insist(a.peak > 0.001 && a.peakFrame >= a.onset && a.peakFrame < readFrame + source.length + 0.06 * RATE, "guarded peak");
    insist(a.last < readFrame + source.length + RATE * (config.mix.roomReverbSeconds + 0.06), "late duplicate");
  }
  return info;
}

export async function measure() {
  const results = [];
  const specs = [
    { name: "no-lift" }, { name: "roll", side: "right", pile: -1 },
    { name: "left", side: "left" }, { name: "right", side: "right", pile: 1 },
    { name: "mirror", side: "left", mirror: true },
    { name: "piece2", side: "left", piece: 1 }, { name: "piece3", side: "left", piece: 2 },
    { name: "last-accepted", side: "left", lag: grace }, { name: "expired", side: "left", lag: grace + 1 },
  ];
  for (const fallback of [false, true]) {
    const { loader, start, requests } = await load(fallback);
    const faults = [], cases = [];
    if (start.set !== (fallback ? "second" : "first") || start.probes.at(-1)?.result !== "decoded" ||
      (fallback && start.probes[0]?.result !== "not decoded")) faults.push("wrong probe route");
    const format = fallback ? "mp3" : "opus", ext = fallback ? "mp3" : "ogg";
    for (const name of ["bed.room_tone", "money.handle.1", "money.handle.2", "money.handle.3"]) {
      if (!requests.includes("audio/" + format + "/sfx/" + name + "." + ext)) faults.push("wrong mapping " + name);
    }
    let control;
    for (const spec of specs) {
      const run = await render(loader, spec);
      if (!control) control = run.pcm;
      cases.push(compare(run, control, spec, loader, faults));
    }
    results.push({ fallback, start, requests, hz, rate: RATE, frames: n, lift, grace, delay, faults, cases });
  }
  return results;
}
