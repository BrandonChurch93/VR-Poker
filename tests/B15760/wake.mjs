import { createPlayer, liveLevelOf } from "../../src/sound/player";
import { talkJoin } from "../../src/talk/system";
import { createSoundSystem, noteWordCut } from "../../src/sound/system";
import { lineSecondsFrom } from "../../src/sound/manifest";
import { createRandom } from "../../src/core/random";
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
const begin = 48, freeze = 96, cut = 240, retry = 276, ticks = 384;
const wake = frame(freeze), clear = wake + Math.round(0.65 * RATE), length = frame(ticks);
const floor = 10 ** (-75 / 20);
const db = x => x > 0 ? 20 * Math.log10(x) : null;
const arms = [
  { name: "continuous", continuous: true },
  { name: "bed" },
  { name: "siren", siren: true },
  { name: "natural", old: true },
  ...["immediate", "delayed", "current"].flatMap(name => {
    const timing = { delay: name === "delayed" ? 6 : 0, resumeAt: name === "current" ? cut : retry };
    return [{ name, old: true, fresh: true, ...timing }, { name: name + "Vince", fresh: true, ...timing }];
  }),
];

// Capture the production writer. No synthesized stop or edited timing.
function sequence(loader) {
  const world = emptyWorld(config, config.seed), ctx = { config, clock, random: createRandom(config.seed) };
  const join = talkJoin({ lineSeconds: lineSecondsFrom(loader.manifest()), wordCut: noteWordCut });
  const sound = createSoundSystem({ gameSounds: false, markSounds: [], thingSounds: [] });
  join.hook(world, ctx);
  join.system.init(world, ctx);
  sound.init(world, ctx);
  const starts = [];
  for (let t = 0; t < cut; t++) {
    world.tick = t;
    if (t === begin - 1 || t === cut - 1) {
      if (!join.say(world, ctx, t === begin - 1 ? oldId : newId)) throw Error("request rejected");
    }
    join.system.step(world, {}, t, ctx);
    starts.push(...world.talk.started.map(l => ({...l})));
    sound.step(world, {}, t, ctx);
  }
  const rows = world.sound.events.filter(r => r.kind === "line");
  const [a,b,c] = rows;
  if (rows.length !== 3 || a.id !== oldId || a.tick !== begin-1 || a.key !== "line:Sal" ||
      b.action !== "stop" || b.tick !== cut-1 || b.id !== a.id || b.key !== a.key || "atWord" in b ||
      b.fadeTicks !== 4 || c.id !== newId || c.tick !== b.tick || c.key !== "line:Vince" ||
      starts[0].endTick <= cut || starts[0].endTick >= retry) throw Error(JSON.stringify({rows, starts}));
  return { starts, rows };
}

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
      // In delayed arms the driver resumes rendering before the first draw.
    },
  };
  for (const key of ["createGain", "createPanner", "createBufferSource", "createBuffer", "createWaveShaper",
    "createConvolver", "createChannelSplitter", "createAnalyser", "createBiquadFilter"]) audio[key] = ctx[key].bind(ctx);
  const owner = soundVisibility(() => audio);
  const player = createPlayer({ audio, loader, clock, config, ownsPause: owner.ownsPause });
  player.room.feeds.voice.connect(merge, 0, 2);
  pair(player.master, 3);
  return { owner, player };
}

async function render(loader, spec, rows) {
  const gap = (spec.resumeAt ?? retry) - freeze;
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
  function advance(t) {
    world.tick = t - 1;
    for (const r of rows) if (r.tick === world.tick && (r.id === newId ? spec.fresh : spec.old && (r.action === "play" || spec.fresh)))
      world.sound.events.push(r);
    if (spec.siren && t === begin) addSound(world, { id: siren, source: "street", at: placeOf("street", world, config),
      gain: trimGainOf(siren, config.mix) });
    world.tick = t;
    if (spec.delay && t > retry && t < retry + spec.delay) return;
    player.sync(world);
    if (spec.delay && t === retry + spec.delay) receipt.draw = snap();
  }
  const snap = () => ({ tick: world.tick, nativeFrame: Math.round(ctx.currentTime * RATE), nativeState: ctx.state,
    owned: owner.ownsPause(), gesture: visibility.needsGesture(), keys: player.sounding(), started: player.stats().started,
    waitingFile: player.stats().waitingForFile, waitingLine: player.stats().waitingForLine });
  async function interrupt() {
    receipt.before = snap();
    receipt.hide = await visibility(true);
    receipt.restore = await visibility(false);
    receipt.refused = snap();
    // Deliberately advance the log while the render thread is physically stopped.
    for (let t = freeze + 1; t <= freeze + gap; t++) advance(t);
    receipt.waiting = snap();
    receipt.accepted = await visibility.retryStart();
    if (!spec.delay) player.sync(world);
    receipt.recovered = snap();
    if (!spec.delay) receipt.draw = receipt.recovered;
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
  return expected;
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
  const trace = sequence(loader);
  const data = {};
  for (const spec of arms) {
    const { receipt: r, pcm } = data[spec.name] = await render(loader, spec, trace.rows);
    const insist = (ok, why) => check(ok, spec.name + ": " + why);
    if (!spec.continuous) {
      insist(r.hide && r.restore === false && r.refused.owned && r.refused.gesture && r.waiting.owned && r.waiting.gesture,
        "restore was not refused while owned");
      insist(r.calls.join(",") === "hide:suspended,show:rejected,retry:accepted" &&
        r.accepted && !r.recovered.owned && !r.recovered.gesture, "retry sequence");
      insist([r.before, r.refused, r.waiting, r.recovered].every(s => s.nativeFrame === wake && s.nativeState === "suspended") &&
        r.waiting.tick - r.refused.tick === (spec.resumeAt ?? retry) - freeze, "frozen clock or world gap");
      insist(r.waiting.started === r.before.started && !r.waiting.keys.includes("line:Vince"), "early line");
      if (spec.old) insist(r.before.keys.includes("line:Sal") && !r.before.waitingFile && !r.before.waitingLine, "preloaded state");
      if (spec.fresh) insist(r.draw.keys.includes("line:Vince") && r.draw.started === r.waiting.started + 1, "fresh voice missing");
    }
    insist(r.stats.started === r.rows.filter(x => x.action === "play").length && !r.stats.late && !r.stats.notLoaded && !r.stats.unknown && !r.stats.skipped.length,
      "extra or missing starts");
    insist(r.stats.finalKeys.includes(bed) && !r.stats.finalKeys.some(k => k.startsWith("line:")), "lingering voice or missing loop");
    r.stereo = pcm.slice(0, 2).map(x => meter(x));
    r.postVoice = meter(pcm[2], wake);
    r.truePeakDb = truePeakDb(pcm.slice(0, 2));
    const verdict = takepeakVerdict({ guard: true, truePeakDb: r.truePeakDb, topSampleDb: Math.max(...r.stereo.map(m => m.peakDb)),
      takeMaxDb: config.mix.truePeakMaxDb, pageTruePeakMaxDb: TUNING.pageTruePeakMaxDb, hairDb: TUNING.pageSampleHairDb });
    insist(r.stats.limiter === "on" && !verdict.exit, "guard " + verdict.faults.join(", "));
    if (!spec.fresh) insist(r.postVoice.peak < floor, "unexpected post-wake voice feed");
  }

  const { continuous, bed: room, siren: street, natural, current } = data;
  const armsOut = Object.values(data).map(a => a.receipt);
  const wanted = donor(loader, natural, oldId, frame(begin), 0, length);
  const exact = c => c.correlation > .999 && c.gainDb !== null && Math.abs(c.gainDb) < .1;
  const pre = compare(natural.pcm[2], wanted, frame(begin)+4800, wake);
  check(exact(pre), "Sal before");
  check(!natural.receipt.waiting.keys.includes("line:Sal"), "natural expiry");
  const verify = c => c.correlation > .99 && c.gainDb !== null && Math.abs(c.gainDb) < .1;
  const controls = [0,1].map(ch => {
    const x = room.pcm[ch];
    const m = { bed: meter(x, wake), drift: compare(x, continuous.pcm[ch], wake, length),
      siren: meter(minus(street.pcm[ch], x), clear), before: meter(minus(natural.pcm[ch], x), frame(begin), wake),
      tail: meter(minus(natural.pcm[ch], x), clear) };
    check(m.bed.peak > floor && m.drift.residual < floor && verify(m.drift) && m.tail.peak < floor &&
      m.siren.peak > .001 && m.before.peak > .001, "ambient/natural " + ch);
    return m;
  });
  const results = {};
  for (const name of ["current","immediate","delayed"]) {
    const pair = data[name], solo = data[name+"Vince"];
    const draw = pair.receipt.draw.nativeFrame, end = draw + frame(4);
    const age = pair.receipt.draw.tick - cut;
    const old = minus(pair.pcm[2], solo.pcm[2]);
    const fade = wanted.map((v,i) => v * Math.max(0, Math.min(1,(end-i)/frame(4))));
    const fresh = donor(loader, solo, newId, draw, frame(age), length);
    const r = results[name] = {
      draw, age, end, firstQuantum: meter(old,wake,wake+128), firstSample: [old[wake],wanted[wake]],
      beforeDraw: draw > wake ? compare(old,wanted,wake,draw) : null,
      ramp: compare(old,fade,draw,end), oldFeed: meter(old,wake), afterFade: meter(old,end),
      vince: compare(solo.pcm[2],fresh,draw+4800,length), cleanPair: compare(pair.pcm[2],fresh,draw+4800,length),
      vinceDuringFade: meter(solo.pcm[2],draw,end),
      ears: [0,1].map(ch => {
        const delta = minus(pair.pcm[ch], natural.pcm[ch]);
        const ref = minus(solo.pcm[ch],room.pcm[ch]);
        return { beforeDraw: draw > wake ? meter(minus(delta,ref),wake,draw) : null,
          early: meter(minus(delta,ref),wake,clear), later: meter(minus(delta,ref),clear),
          isolated: compare(delta,ref,clear,length), freshPeak: meter(ref,draw),
          preGuard: meter(minus(minus(pair.pcm[ch+3], natural.pcm[ch+3]),minus(solo.pcm[ch+3],room.pcm[ch+3])),wake,clear) };
      })
    };
    check(age === ({current:0, immediate:36, delayed:42})[name] &&
      Math.abs(draw-wake-(name==="delayed"?4800:0)) < 128 && draw === solo.receipt.draw.nativeFrame, name+" timing");
    check(exact(r.vince) && exact(r.cleanPair) && r.afterFade.peak < floor, name+" donor/tail");
    if (name === "current") check(exact(r.ramp) && r.oldFeed.peak > .001, "current fade");
    else check(r.oldFeed.peak < floor, name+" expired feed");
    for (const [ch,e] of r.ears.entries()) {
      check(e.later.peak < floor && verify(e.isolated) && e.freshPeak.peak > .001, name+" late ear "+ch);
      check(name === "current" ? e.early.peak > .001 : e.early.peak < floor, name+" early ear "+ch);
    }
  }
  return { fallback, route, requests, assets, trace, faults, arms: armsOut, controls, pre, results,
    rate: RATE, hz: clock.tickHz, begin, freeze, cut, retry, wake, clear, length, floor };
}

export async function run() {
  return [await batch(false), await batch(true)];
}
