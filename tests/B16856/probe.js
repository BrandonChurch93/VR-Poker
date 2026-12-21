import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, addSound } from "../../src/core/world";
import { createPlayer } from "../../src/sound/player";
import { liveGestures } from "../../src/sound/wordless";
import { readManifest } from "../../src/sound/manifest";
import { readPerformance } from "../../src/faces/performance";
import { giveActFile } from "../../src/faces/acts";
import { stepWitness } from "../../src/faces/witness";
import { gesturePairReady, installGesturePairs } from "../../src/faces/gesture-pulse";

const rate = 48000, onset = 30720, length = rate * 3;
const check = (ok, why) => { if (!ok) throw Error(why); };
const get = async file => {
  const r = await fetch(file);
  check(r.ok, file);
  return r;
};
const peak = (a, start = 0, end = a.length) => {
  let p = 0;
  for (let i = start; i < end; i++) p = Math.max(p, Math.abs(a[i]));
  return p;
};
const stereo = (a, n, ...range) => Math.max(peak(a[n], ...range), peak(a[n+1], ...range));
const last = (a, n, from) => {
  for (let i = length - 1; i >= from; i--)
    if (Math.max(Math.abs(a[n][i]), Math.abs(a[n+1][i])) > 1e-5) return i + 1 - from;
  return 0;
};
const lines = { Donnie: "A5.13", Sal: "A1.01" };
const step = (a, start, end) => {
  let peak = 0;
  for (const c of [0, 1]) for (let i = start; i < end; i++)
    peak = Math.max(peak, Math.abs(a[c][i] - a[c][i-1]));
  return peak;
};
const excerpt = [];
window.excerpt = () => excerpt;
async function render(manifest, buffers, id, accepted, man, age, miss = false) {
  const ctx = new OfflineAudioContext(8, length, rate);
  const merge = ctx.createChannelMerger(8);
  merge.connect(ctx.destination);
  function tap(node, index) {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    for (let i = 0; i < 2; i++) split.connect(merge, i, index + i);
  }
  const final = ctx.createGain();
  final.channelCount = 2;
  final.channelCountMode = "explicit";
  tap(final, 0);
  // Offline suspension is a frame boundary, not a modeled device interruption.
  const audio = new Proxy(ctx, { get(target, key) {
    if (key === "state") return "running";
    if (key === "destination") return final;
    if (key === "createWorkletNode") return (name, opts) => new AudioWorkletNode(target, name, opts);
    const value = Reflect.get(target, key, target);
    return typeof value === "function" ? value.bind(target) : value;
  } });
  const w = emptyWorld(config, 16856, "live"), s = w.men.Donnie;
  w.game.started = true;
  w.ui.screen = "seated";
  for (const [name, x] of [["Donnie", .45], ["Sal", -.45]])
    w.men[name].headDrawn = { mouth: [x, 1.25, -.7], p: [x, 1.25, -.8], q: [0,0,0,1], halfM: [.1,.1,.1], radiusM: .1 };
  let ready = !miss;
  const g = liveGestures(manifest, config, key => ready && gesturePairReady(key), accepted);
  if (!accepted || accepted.length > 2) check(!g, "negative gate");
  const loader = { pieces: key => manifest.items[key]?.pieces ?? [], buffer: key => buffers.get(key),
    fileState: key => buffers.has(key) ? "loaded" : "absent", want() {}, release() {} };
  const p = createPlayer({ audio, config, clock: clockNumbers(config), canResumeBed: () => true, loader });
  await p.limiterReady;
  await p.resume();
  tap(p.room.feeds.voice, 2);
  tap(p.buses.voice, 4);
  tap(p.room.back, 6);
  w.tick = 399;
  p.sync(w, g);
  const stops = [0, 1, age, age + 2, 72, 76, 83, 88].map(t => {
    const at = Math.floor((onset + t * 800) / 128) * 128;
    return { t, at, wait: ctx.suspend((at + .1) / rate) };
  });
  const result = ctx.startRendering();
  let previous = -1, held;
  for (const { t, at, wait } of stops) {
    await wait;
    check(Math.round(ctx.currentTime * rate) === at, "suspend alignment");
    for (let k = previous + 1; k <= t; k++) {
      w.tick = 400 + k;
      if (!k) s.witness = { id, since: 400 };
      else stepWitness(w, "Donnie", w.tick, config);
    }
    previous = t;
    if (man && t === age) {
      const line = lines[man], mouth = w.men[man].headDrawn.mouth;
      w.tick--;
      addSound(w, { id: line, kind: "line", key: "line:" + man, source: man + ".mouth", at: mouth });
      w.tick++;
      w.talk.speaking = [{ speaker: man, lineId: line, what: "line", startTick: w.tick - 1,
        endTick: w.tick + 60, cutTick: null, momentId: null }];
    }
    p.sync(w, g);
    if (!t) { ready = true; p.sync(w, g); } // same draw: no second start or retry
    if (t === 76) held = p.sounding().includes("gesture:Donnie");
    await ctx.resume();
  }
  const pcm = await result;
  return { channels: Array.from({ length: 8 }, (_, i) => pcm.getChannelData(i)),
    starts: p.stats().started, limiter: p.stats().limiter, held };
}

window.measure = async accepted => {
  const raw = await (await get("audio/manifest.json")).json();
  const { manifest, problems } = readManifest(raw);
  check(!problems.length, "manifest");
  const files = new Map(), rows = [];
  for (const a of accepted) {
    const alias = a.id + "." + a.cut;
    for (const key of [a.id, alias]) files.set(key, readPerformance(await (await get("faces/" + key + ".json")).json()));
    giveActFile(files.get(a.id));
  }
  installGesturePairs(files);
  check(accepted.every(a => gesturePairReady(a.id)), "pair readiness");
  for (const { dir, ext } of Object.values(raw.sets)) {
    const decoder = new OfflineAudioContext(1, 1, rate), buffers = new Map();
    for (const id of [...accepted.map(a => a.id), ...Object.values(lines)]) {
      const file = manifest.items[id].pieces[0].file;
      buffers.set(id, await decoder.decodeAudioData(await (await get("audio/" + dir + "/" + file + "." + ext)).arrayBuffer()));
    }
    for (const { id } of accepted) {
      const age = id === "F1.36" ? 32 : 12;
      const run = (accept, man, miss) => render(manifest, buffers, id, accept, man, age, miss);
      let quiet = 0;
      for (const test of [() => run(undefined), () => run([...accepted, ...accepted]), () => run(accepted, null, true)]) {
        const negative = await test();
        check(negative.starts === 0, "unexpected start");
        quiet = Math.max(quiet, ...negative.channels.map(a => peak(a)));
      }
      const normal = await run(accepted);
      for (const mode of ["natural", "Donnie", "Sal"]) {
        const cut = mode !== "natural", actual = cut ? await run(accepted, mode) : normal;
        const line = cut ? (await run(undefined, mode)).channels : null;
        const a = actual.channels;
        const delta = line ? a.map((ch, j) => ch.map((v, i) => v - line[j][i])) : a;
        const frames = buffers.get(id).length, end = onset + (cut ? age * 800 : frames);
        if (dir === "opus" && mode === (id === "F1.36" ? "Donnie" : "Sal")) {
          const pcm = new Float32Array(2 * rate * 2);
          for (let i = 0; i < pcm.length; i++) pcm[i] = a[i % 2][onset - 4800 + Math.floor(i / 2)];
          const u = new Uint8Array(pcm.buffer);
          let text = "";
          for (let i = 0; i < u.length; i += 8192) text += String.fromCharCode(...u.subarray(i, i + 8192));
          excerpt.push(btoa(text));
        }
        let clips = 0;
        for (const ch of a.slice(0, 2)) for (const v of ch) if (!Number.isFinite(v) || Math.abs(v) >= 1) clips++;
        rows.push({ dir, id, mode, frames, starts: actual.starts, limiter: actual.limiter, held76: actual.held,
          quiet, gesture: stereo(a, 0, onset, end), reply: line ? stereo(line, 0) : null,
          output: stereo(a, 0), clips, feedStep: Math.abs(delta[2][end] - delta[2][end - 1]),
          after: stereo(delta, 2, end), dryFrames: last(delta, 4, end), wetFrames: last(delta, 6, end),
          finalFrames: last(delta, 0, end), residual: stereo(delta, 0, end),
          before: stereo(delta, 2, end - 2400, end), next50ms: stereo(delta, 2, end, end + 2400),
          late: stereo(delta, 0, end + 2400), step: step(a, end + 384, end + 512),
          local: step(a, end - 2400, end), feedIn: peak(delta[2], end - 128, end) });
      }
    }
  }
  return rows;
};
