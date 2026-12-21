import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { initRoom, stepRoom, fanTurnTicks, fanAt } from "../../src/scenes/room/room";
import { createSoundSystem } from "../../src/sound/system";
import { sounding } from "../../src/sound/log";
import { createLoader } from "../../src/sound/loader";
import { createPlayer, busOf, liveLevelOf } from "../../src/sound/player";
import { TUNING } from "../../src/sound/tuning";

const rate = 48000, clock = clockNumbers(config), turn = fanTurnTicks(clock.tickHz);
const frame = tick => 12288 + tick * rate / clock.tickHz;
const frames = frame(4 * turn), seed = 1987;
const fan = "fan.tick", effect = "money.push", motor = "bed.fan_motor";
const beds = [motor, "bed.room_tone", "bed.neon", "bed.street"];
const ids = [fan, effect, ...beds];
const check = (ok, msg) => { if (!ok) throw Error(msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function peak(channels, a = 0, b = frames) {
  let p = 0;
  for (const x of channels) for (let i = a; i < b; i++) p = Math.max(p, Math.abs(x[i]));
  return p;
}
const minus = (a, b) => a.map((x, c) => x.map((v, i) => v - b[c][i]));
const first = (channels, a) => channels[0].findIndex((_, i) => i >= a && channels.some(x => Math.abs(x[i]) > 1e-7));

// Step real systems, not room's standalone fallback or a hand-authored gain.
function trace() {
  const w = emptyWorld(config, seed, "live"), ctx = { config, clock, random: createRandom(seed) };
  const sound = createSoundSystem();
  initRoom(w, ctx);
  sound.init(w, ctx);
  for (let t = 0; t < 3 * turn; t++) {
    w.tick = t;
    const inputs = stillInputs(t, config);
    stepRoom(w, inputs, t, ctx);
    sound.step(w, inputs, t, ctx);
    if (t === turn - 1) sounding(w, ctx, { id: effect, force: .5, at: [.1, .85, -.3] });
  }
  const rows = w.sound.events.filter(e => ids.includes(e.id));
  const ticks = rows.filter(e => e.id === fan);
  check(turn === 80 && same(ticks.map(e => e.tick), [79,159,239]), "fan turn phase");
  check(ticks.every(e => !e.loop && !e.key && e.source === "fan" && same(e.at, fanAt)
    && e.gain > 0 && e.gain < 1 && e.rate === 1 && busOf(e) === "beds"), "fan event");
  check(beds.every(id => rows.some(e => e.id === id && e.loop && e.action === "play")), "room loops");
  return rows;
}

async function load(codec) {
  const raw = await (await fetch("audio/manifest.json")).json();
  const set = Object.values(raw.sets).find(s => s.dir === codec);
  const list = { version: raw.version, sets: { first: set }, items: Object.fromEntries(ids.map(id => [id, raw.items[id]])) };
  const ctx = new OfflineAudioContext(2, 1, rate);
  const loader = createLoader({
    fetchBytes: async url => {
      if (url === "audio/manifest.json") return new TextEncoder().encode(JSON.stringify(list)).buffer;
      const r = await fetch(url);
      check(r.ok && url.includes("/" + codec + "/"), url);
      return r.arrayBuffer();
    }, decode: bytes => ctx.decodeAudioData(bytes),
  });
  check((await loader.start()).state === "ready", "probe");
  loader.begin();
  await loader.idle();
  const buffers = new Map();
  for (const id of ids) for (const [take, piece] of list.items[id].pieces.entries()) {
    const b = loader.buffer(id, take);
    check(b && (id !== fan || piece.loop === null), "unloaded or loop: " + id);
    buffers.set(b, { id, take });
  }
  return { loader, buffers };
}

async function play(rows, { loader, buffers }) {
  const ctx = new OfflineAudioContext(10, frames, rate), output = ctx.createGain();
  output.channelCountMode = "explicit";
  output.channelCount = 2;
  const merge = ctx.createChannelMerger(10), starts = [];
  merge.connect(ctx.destination);
  const tap = (node, n) => {
    const split = ctx.createChannelSplitter(2);
    node.connect(split);
    split.connect(merge, 0, n);
    split.connect(merge, 1, n + 1);
  };
  // Only adapt the offline clock/destination and record real native start calls.
  const audio = new Proxy(ctx, { get(target, key) {
    if (key === "state") return "running";
    if (key === "destination") return output;
    if (key === "createWorkletNode") return (name, opts) => new AudioWorkletNode(target, name, opts);
    if (key === "createBufferSource") return () => {
      const node = target.createBufferSource(), start = node.start.bind(node);
      node.start = (...args) => {
        starts.push({ ...buffers.get(node.buffer), frame: Math.round(args[0] * rate), offset: args[1], loop: node.loop });
        return start(...args);
      };
      return node;
    };
    const x = Reflect.get(target, key, target);
    return typeof x === "function" ? x.bind(target) : x;
  } });
  const p = createPlayer({ audio, config, clock, loader, canResumeBed: () => true });
  await p.limiterReady;
  await p.resume();
  check(p.stats().limiter === "on" && p.guard && p.masterLevel === 1, "page chain");
  tap(output, 0); tap(p.buses.beds, 2); tap(p.master, 4); tap(p.buses.effects, 6);
  p.room.feeds.effects.connect(merge, 0, 8);
  p.room.feeds.voice.connect(merge, 0, 9);
  const w = emptyWorld(config, seed, "live");
  w.game.started = true;
  p.sync(w);
  const times = [0, turn, 2 * turn, 3 * turn];
  const waits = times.map(t => ctx.suspend((frame(t) + .1) / rate));
  const done = ctx.startRendering();
  for (const [i, t] of times.entries()) {
    await waits[i];
    check(Math.round(ctx.currentTime * rate) === frame(t), "draw timing");
    w.sound.events.push(...rows.filter(e => i === 0 ? e.tick === 0 : e.tick >= Math.max(1, times[i-1]) && e.tick < t));
    w.tick = t;
    p.sync(w);
    await ctx.resume();
  }
  const b = await done;
  const pair = n => [b.getChannelData(n), b.getChannelData(n+1)];
  return { starts, out: pair(0), beds: pair(2), master: pair(4), fx: pair(6), send: [b.getChannelData(8)], voice: [b.getChannelData(9)] };
}

window.checkFan = async codec => {
  const env = await load(codec), rows = trace(), ticks = rows.filter(e => e.id === fan);
  const alone = await play(ticks, env);
  const off = await play(rows.filter(e => beds.includes(e.id)), env);
  const on = await play(rows.filter(e => e.id !== effect), env);
  const control = await play(rows.filter(e => e.id === effect), env);
  const blank = await play([], env);
  const motorOnly = await play(rows.filter(e => e.id === motor), env);
  const motorPlus = await play(rows.filter(e => e.id === motor || e.id === fan), env);
  const repeat = await play(rows.filter(e => beds.includes(e.id)), env);
  const motorDiff = minus(motorPlus.out, motorOnly.out);
  const errors = [];
  const gate = (ok, label) => { if (!ok) errors.push(codec + ": " + label); };
  const expected = ticks.map(e => ({ id: fan, take: e.take, frame: frame(e.tick+1), offset: 0, loop: false }));
  const other = r => r.starts.filter(s => s.id !== fan);
  check(same(alone.starts, expected) && same(on.starts.filter(s => s.id === fan), expected), "fan scheduling");
  check(same(other(on), off.starts) && beds.every(id => off.starts.some(s => s.id === id && s.loop)), "control starts");
  for (const r of [alone, off, on]) check(!peak(r.send) && !peak(r.fx) && !peak(r.voice), "dry only");
  check(peak(control.send) > 0 && peak(control.fx) > 0 && peak(control.out) > 0 && peak(control.beds) === 0, "effects control");
  const diff = minus(on.out, off.out), bedDelta = minus(on.beds, off.beds);
  const err = peak(minus(bedDelta, alone.beds)), outErr = peak(minus(diff, alone.out));
  const delay = Math.round(rate * TUNING.limiterLookSeconds);
  gate(!blank.starts.length && peak(blank.beds) === 0 && peak(blank.out) === 0, "empty graph");
  gate(peak(alone.out, 0, frame(turn) + delay) === 0 && peak(alone.beds, 0, frame(turn)) === 0, "isolated early");
  gate(same(other(motorPlus), motorOnly.starts) && motorOnly.starts.length === 1 && motorOnly.starts[0].loop &&
    same(motorPlus.starts.filter(s => s.id === fan), expected), "motor scheduling");
  gate(peak(motorDiff, 0, frame(turn) + delay) === 0 && peak(minus(motorDiff, alone.out)) < 1e-5, "motor differential");
  const turns = ticks.map(e => {
    const a = frame(e.tick + 1), b = a + rate;
    const piece = env.loader.pieces(fan)[e.take], level = liveLevelOf(e, piece, config.mix);
    const entry = { tick: e.tick, take: e.take, gain: e.gain, levelDb: level.gainDb, a,
      bedAt: first(alone.beds, a), outputAt: first(alone.out, a), deltaAt: first(diff, a),
      bed: peak(alone.beds, a, b), master: peak(alone.master, a, b), output: peak(alone.out, a, b),
      background: peak(off.out, a, b), delta: peak(diff, a, b),
      motorAt: first(motorDiff, a), motorDelta: peak(motorDiff, a, b),
      isolatedGap: peak(alone.out, b, a + 64000), deltaGap: peak(diff, b, a + 64000) };
    gate(entry.bedAt >= a && entry.bedAt < a + 4800 && entry.outputAt >= a + delay &&
      entry.outputAt < a + delay + 4800 && entry.deltaAt >= a + delay && entry.deltaAt < a + delay + 4800, "timing " + e.tick);
    gate(entry.bed > 1e-5 && entry.master === entry.bed && entry.delta > 1e-5 && entry.output > 1e-5 &&
      entry.background > 1e-5 && !peak(alone.out, b, a + 64000) && !peak(diff, b, a + 64000), "levels/gap " + e.tick);
    gate(entry.motorAt >= a + delay && entry.motorAt < a + delay + 4800 && entry.motorDelta > 1e-5 &&
      peak(motorDiff, b, a + 64000) === 0, "motor output " + e.tick);
    return entry;
  });
  gate(peak(alone.beds, 0, frame(turn)) === 0 && peak(diff, 0, frame(turn)+delay) === 0, "premature signal");
  gate(err < 1e-7 && outErr < 1e-5, "differential error");
  return { codec, turns, err, outErr, fxControl: peak(control.send), fxFan: peak(alone.send), bedStarts: off.starts,
    blank: peak(blank.out), motorErr: peak(minus(motorDiff, alone.out)), early: peak(diff, 0, frame(turn)+delay),
    earlyBed: peak(bedDelta, 0, frame(turn)), backgroundNull: peak(minus(off.out, repeat.out)),
    bedNull: peak(minus(off.beds, repeat.beds)), errors };
};
