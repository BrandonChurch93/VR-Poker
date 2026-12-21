import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, addSound } from "../../src/core/world";
import { createNight } from "../../src/game/night";
import { createPlayer } from "../../src/sound/player";
import { createLoader } from "../../src/sound/loader";
import { liveGestures } from "../../src/sound/wordless";
import { readPerformance } from "../../src/faces/performance";
import { giveActFile } from "../../src/faces/acts";
import { stepWitness } from "../../src/faces/witness";
import { gesturePairReady, gestureMouth, installGesturePairs } from "../../src/faces/gesture-pulse";

const rate = 48000, start = 46080, frames = rate * 5;
const faces = new Map();
const ensure = (ok, label) => { if (!ok) throw Error(label); };
const fetchFile = async url => {
  const r = await fetch(url);
  ensure(r.ok, url);
  return r;
};
const peak = (pcm, a = 0, b = frames) => {
  let v = 0;
  for (let i = a; i < b; i++) v = Math.max(v, Math.abs(pcm[i]));
  return v;
};
const cases = [
  { id: "F1.07", seed: 1987, tick: 16847, raise: true, reply: "A6.54", age: 12,
    mouth: [.0153148734274644, 1.0289154931548485, -.5273011562756893] },
  { id: "F1.09", seed: 2, tick: 14264, raise: false, reply: "A7.11", age: 45,
    mouth: [.03745014850992411, 1.1561845096965864, -.5619801796841731] },
];
const at = t => Math.floor((start + t * 800) / 128) * 128;
// Isolate the five relevant real files. Only ordinary speech is demanded.
async function load(raw, set, accepted) {
  const ctx = new OfflineAudioContext(1, 1, rate);
  const ids = ["A6.54", "A7.11", "A9.09", "F1.07", "F1.09"];
  const list = { version: raw.version, sets: { first: set },
    items: Object.fromEntries(ids.map(id => [id, raw.items[id]])) };
  const loader = createLoader({
    fetchBytes: async url => url === "audio/manifest.json" ? new TextEncoder().encode(JSON.stringify(list)).buffer :
      (await fetchFile(url)).arrayBuffer(), decode: bytes => ctx.decodeAudioData(bytes),
  }, { gestureCuts: accepted, decodedLineBytesPerSecond: rate * 4 });
  ensure((await loader.start()).state === "ready", "probe");
  loader.begin();
  await loader.idle();
  for (const id of ids.slice(0, 3)) await loader.demand(id, 0);
  await loader.idle();
  for (let n = 0; n < 3; n++) { loader.readBlockedPrefix(true); await loader.idle(); }
  for (const id of ids) ensure(loader.isLineLoaded(id), id + " " + loader.fileState(id));
  return loader;
}

function cue(w, c, mode) {
  const g = w.game;
  g.view = { ...createNight({ seed: c.seed }).game.view(), handNumber: c.raise ? 3 : 2,
    stage: c.raise ? "before_draw" : "pot", round: "before_draw" };
  const tick = w.tick - (mode === "stale" ? 2 : 1);
  if (c.raise) {
    w.men.Sal.cards = "held";
    g.pending = { actor: "You", what: "turn" };
    g.happenings = [{ kind: "move", tick, hand: 3, round: "before_draw", seat: "Donnie",
      move: "raise", raisedWhose: mode === "other" ? "Vince" : "Sal" }];
  } else {
    g.pending = { actor: "Sal", what: mode === "other" ? "end_hand" : "push_pot" };
    g.waitingSince = w.tick - 1;
    g.view.showdown = { endedBy: "showdown", winners: ["You"], potStacks: 8, tie: null,
      shown: ["Donnie", "You", "Vince"].map(seat => ({ seat, handKind: seat === "You" ? "pair" : "high_card" })) };
    g.happenings = [{ kind: "pot_ended", tick }];
  }
}

async function run(loader, proposed, c, mode) {
  const ctx = new OfflineAudioContext(3, frames, rate);
  const merge = ctx.createChannelMerger(3), output = ctx.createGain(), split = ctx.createChannelSplitter(2);
  output.channelCount = 2;
  output.channelCountMode = "explicit";
  output.connect(split);
  split.connect(merge, 0, 0); split.connect(merge, 1, 1); merge.connect(ctx.destination);
  const audio = new Proxy(ctx, { get(target, k) {
    if (k === "state") return "running";
    if (k === "destination") return output;
    if (k === "createWorkletNode") return (name, opts) => new AudioWorkletNode(target, name, opts);
    const x = Reflect.get(target, k, target);
    return typeof x === "function" ? x.bind(target) : x;
  } });
  const w = emptyWorld(config, c.seed, "live"), s = w.men.Sal;
  w.game.started = true; w.ui.screen = "seated";
  s.headDrawn = { mouth: c.mouth, p: c.mouth, q: [0,0,0,1], radiusM: .1, halfM: [.1,.1,.1] };
  const control = mode === "speech", handoff = mode === "joined" || control;
  const accepts = control || mode === "default" ? undefined : mode === "duplicate" ? [...proposed,...proposed] : proposed;
  const gate = liveGestures(loader.manifest(), config, id => (mode !== "cold" || w.tick > c.tick)
    && gesturePairReady(id) && loader.isLineLoaded(id), accepts);
  const p = createPlayer({ audio, config, clock: clockNumbers(config), canResumeBed: () => true, loader });
  await p.limiterReady;
  await p.resume();
  p.room.feeds.voice.connect(merge, 0, 2);
  w.tick = c.tick - 46;
  p.sync(w, gate);
  const checkpoints = [-45, -1, 0, 1, c.age, c.age + 2, 74].map(t => ({ t, wait: ctx.suspend((at(t) + .1) / rate) }));
  const rendered = ctx.startRendering();
  const speak = (man, id) => {
    w.tick--;
    addSound(w, { id, kind: "line", key: "line:" + man, source: man + ".mouth", at: man === "Sal" ? c.mouth : [.55, 1, -.4] });
    w.tick++;
  };
  let prev = -46, jaw = 0;
  for (const { t, wait } of checkpoints) {
    await wait;
    ensure(Math.round(ctx.currentTime * rate) === at(t), "quantum");
    for (let k = prev + 1; k <= t; k++) {
      w.tick = c.tick + k;
      if (!k) cue(w, c, mode);
      else w.game.happenings = [];
      if (c.raise && k === 1) s.action = "turn to the player";
      if (k >= 0) stepWitness(w, "Sal", w.tick, config);
      if (k === 0) ensure((s.witness?.id === c.id) === !["other","stale"].includes(mode), "public edge " + mode);
      if (k >= 0 && k < c.age && mode === "joined") {
        const face = gestureMouth(w, w.tick, { man: "Sal", layers: { mouth: "live" }, shapes: {} }, config, faces, false);
        jaw = Math.max(jaw, face.shapes.jawOpen ?? 0);
      }
    }
    prev = t;
    if (t === -45 && handoff && !c.raise) speak("Vince", "A9.09");
    if (t === c.age && handoff) {
      const man = c.raise ? "Donnie" : "Sal";
      speak(man, c.reply);
      w.talk.speaking = [{ speaker: man, lineId: c.reply, what: "line", startTick: w.tick - 1,
        endTick: w.tick + Math.ceil(loader.buffer(c.reply, 0).duration * 60), cutTick: null, momentId: null }];
    }
    p.sync(w, gate);
    if (!t) p.sync(w, gate);
    if (t === c.age && handoff) ensure(!p.sounding().includes("gesture:Sal"), "key retirement");
    await ctx.resume();
  }
  const b = await rendered;
  ensure(p.stats().limiter === "on", "limiter");
  return { starts: p.stats().started, jaw, feed: b.getChannelData(2),
    output: Math.max(peak(b.getChannelData(0)), peak(b.getChannelData(1))) };
}
window.measure = async proposed => {
  const raw = await (await fetchFile("audio/manifest.json")).json(), rows = [];
  for (const a of proposed) {
    const alias = a.id + "." + a.cut;
    for (const key of [a.id, alias]) faces.set(key, readPerformance(await (await fetchFile("faces/" + key + ".json")).json()));
    giveActFile(faces.get(a.id));
  }
  installGesturePairs(faces);
  for (const set of Object.values(raw.sets)) {
    const loader = await load(raw, set, proposed);
    for (const c of cases) {
      const test = mode => run(loader, proposed, c, mode);
      let negative = 0;
      for (const mode of ["default", "duplicate", "other", "stale", "cold"]) {
        const result = await test(mode);
        negative = Math.max(negative, result.starts, result.output, peak(result.feed));
      }
      const full = await test("full"), control = await test("speech"), joined = await test("joined");
      const pcm = loader.buffer(c.id, 0).getChannelData(0), end = at(c.age);
      const gain = 10 ** ((config.mix.voiceLufs - raw.items[c.id].pieces[0].lufs) / 20);
      let speedError = 0, fadeError = 0;
      for (let i = 0; i < pcm.length; i++) speedError = Math.max(speedError, Math.abs(full.feed[start + i] - pcm[i] * gain));
      ensure(full.starts === 1 && speedError < .00001 && peak(full.feed, start + pcm.length) === 0, "rate or gain " + speedError);
      const diff = joined.feed.map((x,i) => x - control.feed[i]);
      for (let i = start; i < end + 240; i++)
        fadeError = Math.max(fadeError, Math.abs(diff[i] - full.feed[i] * Math.min(1, (end + 240 - i) / 240)));
      rows.push({ id: c.id, codec: set.dir, frames: pcm.length, negative, starts: joined.starts,
        jaw: joined.jaw, level: peak(diff, start, end), output: joined.output, speech: peak(control.feed, end),
        speedError, fadeError, after: peak(diff, end + 240) });
    }
  }
  return rows;
};
