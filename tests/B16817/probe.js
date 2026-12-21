import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, addSound } from "../../src/core/world";
import { createPlayer } from "../../src/sound/player";
import { placeOf } from "../../src/sound/places";
import { TUNING } from "../../src/sound/tuning";

// A native suspension supplies a stationary clock. Chromium has not reported
// a device interruption: only the player's state reader sees that label.
async function measure() {
  const manifest = await (await fetch("audio/manifest.json")).json();
  const format = manifest.sets.first, clock = clockNumbers(config);
  const ctx = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" });
  const rate = ctx.sampleRate;
  const line = "D2.01", effect = "watch.button", key = "line:Donnie";
  const files = new Map();
  for (const id of [line, effect]) {
    const file = manifest.items[id].pieces[0].file;
    const response = await fetch("audio/" + format.dir + "/" + file + "." + format.ext);
    if (!response.ok) throw Error("Missing " + file);
    files.set(id, await ctx.decodeAudioData(await response.arrayBuffer()));
  }
  const loader = {
    pieces: id => manifest.items[id]?.pieces ?? [],
    buffer: (id, n) => n === 0 ? files.get(id) : undefined,
    fileState: id => files.has(id) ? "loaded" : "absent",
    want() {}, release() {},
  };
  let adapted = false;
  const audio = new Proxy(ctx, {
    get(target, k) {
      if (k === "state" && adapted && target.state === "suspended") return "interrupted";
      if (k === "createWorkletNode") return (name, options) => new AudioWorkletNode(target, name, options);
      const value = Reflect.get(target, k, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  const p = createPlayer({ audio, loader, config, clock });
  await p.limiterReady;
  await ctx.audioWorklet.addModule("tap.js");
  const tap = new AudioWorkletNode(ctx, "seat-tap", {
    numberOfInputs: 5, numberOfOutputs: 1, outputChannelCount: [2],
    channelCount: 2, channelCountMode: "explicit",
  });
  tap.connect(ctx.destination);
  [p.buses.voice, p.buses.effects, p.room.back, p.guard].forEach((node, i) => node.connect(tap, 0, i));
  p.room.feeds.effects.connect(tap, 0, 4);
  const chunks = [];
  let received = 0, notify;
  tap.port.onmessage = ({ data }) => {
    chunks.push(data);
    received = data.frame + data.frames;
    notify?.();
  };
  // Synchronize to captured native frames, not a wall timer.
  const until = t => new Promise(resolve => {
    notify = () => { if (received >= Math.ceil(t * rate)) { notify = null; resolve(); } };
    notify();
  });
  const data = [];
  await p.resume();
  await until(ctx.currentTime + TUNING.bedFadeSeconds + .1);
  const duration = files.get(line).duration;
  const age = Math.ceil(duration * clock.tickHz);
  for (const mode of ["running", "seated", "new-seat"]) {
    let w = emptyWorld(config, 16817, "live");
    w.tick = 100;
    addSound(w, { id: line, kind: "line", key, source: "Donnie.mouth",
      at: placeOf("Donnie.mouth", w, config) });
    w.tick++;
    const began = ctx.currentTime;
    p.sync(w);
    await until(began + .65);
    const marks = { mode, began, before: p.sounding(), limiter: p.stats().limiter };
    if (mode !== "running") {
      await ctx.suspend();
      adapted = true;
      marks.native = ctx.state;
      marks.adapter = audio.state;
      marks.at = ctx.currentTime;
      if (mode === "seated") {
        w.tick = 100 + age;
        p.sync(w);
        marks.previous = p.sounding();
        w.tick++;
        p.sync(w);
        marks.remaining = p.sounding();
        marks.frozen = ctx.currentTime;
        adapted = false;
        await ctx.resume();
      } else {
        const oldGuard = p.guard;
        p.standUp();
        if (p.guard === oldGuard) throw Error("Old guard still active");
        p.guard.connect(tap, 0, 3);
        marks.remaining = p.sounding();
        marks.frozen = ctx.currentTime;
        adapted = false;
        await p.resume();
        w = emptyWorld(config, 16818, "live");
        p.sync(w);
      }
    } else {
      marks.at = ctx.currentTime;
      w.tick += Math.round((marks.at - began) * clock.tickHz);
      p.sync(w);
    }
    await until(marks.at + .75);
    marks.effectGain = [p.buses.effects.gain.value, p.room.feeds.effects.gain.value];
    marks.master = p.master.gain.value;
    w.tick += Math.round(.75 * clock.tickHz);
    addSound(w, { id: effect, take: 0 });
    w.tick++;
    marks.button = ctx.currentTime;
    p.sync(w);
    await until(marks.button + .045);
    marks.activeGain = [p.buses.effects.gain.value, p.room.feeds.effects.gain.value];
    await until(marks.button + .8);
    if (mode === "running") {
      await until(began + duration + .1);
      w.tick = 101 + age + 6;
      p.sync(w);
      await until(ctx.currentTime + .75);
    }
    data.push(marks);
  }
  await ctx.close();
  const sum = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)))
    .map(n => n.toString(16).padStart(2, "0")).join("");
  const stereo = async (bus, from, to) => {
    const start = Math.round(from * rate), end = Math.round(to * rate);
    const pcm = new Float32Array(2 * (end - start));
    let count = 0, peak = [0, 0], energy = [0, 0], loud = 0;
    for (const { frame, frames, samples } of chunks) {
      if (frame >= end || frame + frames <= start) continue;
      for (let f = Math.max(start, frame); f < Math.min(end, frame + frames); f++) {
        if (start + count !== f) throw Error("Noncontiguous PCM");
        for (let c = 0; c < 2; c++) {
          const x = samples[(2 * bus + c) * frames + f - frame];
          pcm[2 * count + c] = x;
          energy[c] += x * x;
          if (Math.abs(x) > Math.max(...peak)) loud = count;
          peak[c] = Math.max(peak[c], Math.abs(x));
        }
        count++;
      }
    }
    if (count !== end - start) throw Error("Incomplete PCM");
    const excerpt = Math.max(0, Math.min(count - 4, loud - 1));
    return { start, count, peak, rms: energy.map(x => Math.sqrt(x / count)),
      sha256: await sum(pcm), excerptAt: start + excerpt, LR: [...pcm.slice(2 * excerpt, 2 * excerpt + 8)] };
  };
  for (const m of data) {
    const t = m.at;
    m.preVoice = await stereo(0, t - .45, t);
    m.voice = await stereo(0, t, t + .7);
    m.wet = await stereo(2, t, t + .7);
    m.outEarly = await stereo(3, t, t + .02);
    m.first20msByMs = [];
    for (let i = 0; i < 20; i++) {
      const left = t + i / 1000;
      m.first20msByMs.push({
        wet: (await stereo(2, left, left + .001)).rms,
        out: (await stereo(3, left, left + .001)).rms,
      });
    }
    m.outTail = await stereo(3, t + .02, t + .5);
    m.outLate = await stereo(3, t + .55, t + .7);
    m.watch = await stereo(1, m.button, m.button + .25);
    m.feed = await stereo(4, m.button, m.button + .25);
  }
  return { rate, mime: format.mime, age, duration, expectedDuck: 10 ** (-config.mix.voiceOverRestMinDb / 20),
    decoded: [...files].map(([id, b]) => ({ id, frames: b.length, channels: b.numberOfChannels })), data };
}
window.measure = measure;
