import { config, clockNumbers } from "@game/core/config";
import { emptyWorld, addSound } from "@game/core/world";
import { createRandom } from "@game/core/random";
import { readManifest, bookFromManifest } from "@game/sound/manifest";
import { useBook } from "@game/sound/log";
import { WATCH_PRESS, stepWatch } from "@game/sound/watch";
import { createPlayer } from "@game/sound/player";
import { soundVisibility } from "@game/sound/visibility";

// Read-only render-thread branch, no output and no sample storage. Each
// message contains just the first frame and absolute peak on each input.
const meterCode = `
class Meter extends AudioWorkletProcessor {
  process(inputs) {
    this.port.postMessage([currentFrame, ...inputs.map(input => {
      let peak = 0;
      for (const channel of input)
        for (const x of channel) peak = Math.max(peak, Math.abs(x));
      return peak;
    })]);
    return true;
  }
}
registerProcessor("meter", Meter);`;

const sleep = ms => new Promise(ok => setTimeout(ok, ms));
window.measureSeat = async name => {
  const { manifest, problems } = readManifest(await (await fetch("/manifest")).json());
  if (problems.length) throw Error(problems[0]);
  useBook(bookFromManifest(manifest));
  const clock = clockNumbers(config), ctx = { clock, config, random: createRandom(16432) };
  const audio = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" });
  const rate = audio.sampleRate, now = () => audio.currentTime;
  const wait = async time => {
    const started = performance.now();
    while (now() < time) {
      if (performance.now() - started > 4000) throw Error("audio clock not advancing");
      await sleep(2);
    }
  };
  const buffers = new Map(), bufferFile = new Map(), durations = {};
  for (const id of ["watch.button", "E1.01", "bed.radio_static", "tape.hiss"]) {
    for (const { file } of manifest.items[id].pieces) {
      const data = await (await fetch("/audio/opus/" + file + ".ogg")).arrayBuffer();
      const b = await audio.decodeAudioData(data);
      buffers.set(file, b);
      bufferFile.set(b, file);
      durations[file] = b.duration;
    }
  }
  const pieces = id => manifest.items[id]?.pieces ?? [];
  const buffer = (id, take = 0) => buffers.get(pieces(id)[take]?.file);
  const loader = { pieces, buffer, fileState: (id, take) => buffer(id, take) ? "loaded" : "absent",
    lineTiming: id => manifest.items[id]?.timing, want() {}, release() {} };
  const visibility = soundVisibility(() => audio);
  const player = createPlayer({ audio, loader, config, clock, ownsPause: visibility.ownsPause });
  await player.limiterReady;
  const limiter = player.stats().limiter;
  const nodes = { dryEffect: player.buses.effects, dryVoice: player.buses.voice, dryRadio: player.buses.radio,
    feedEffect: player.room.feeds.effects, feedVoice: player.room.feeds.voice,
    feedRadio: player.room.feeds.radio, wet: player.room.back, master: player.master, guarded: player.guard };
  const blocks = [], taps = Object.keys(nodes);
  const url = URL.createObjectURL(new Blob([meterCode], { type: "text/javascript" }));
  await audio.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const meter = new AudioWorkletNode(audio, "meter", { numberOfInputs: taps.length, numberOfOutputs: 0 });
  meter.port.onmessage = e => blocks.push(e.data);
  taps.forEach((k, i) => nodes[k].connect(meter, 0, i));

  // Observe successful calls without replacing native scheduling or graph semantics.
  const trace = [], sources = [];
  function observe(obj, method, after) {
    const run = obj[method].bind(obj);
    obj[method] = (...args) => {
      const result = run(...args);
      after(result, args);
      return result;
    };
  }
  observe(audio, "createBufferSource", node => {
    const row = { started: null, stops: [], disconnected: [], ended: null };
    sources.push(row);
    observe(node, "start", (_, args) => {
      row.started = args; row.file = bufferFile.get(node.buffer);
    });
    observe(node, "stop", (_, args) => row.stops.push({ at: now(), target: args[0] }));
    observe(node, "disconnect", () => row.disconnected.push(now()));
    node.addEventListener("ended", () => { row.ended = now(); });
  });
  const params = ["master", "dryEffect", "feedEffect", "dryRadio", "feedRadio"];
  for (const k of params)
    for (const method of ["setValueAtTime", "linearRampToValueAtTime", "cancelAndHoldAtTime", "cancelScheduledValues"])
      if (nodes[k].gain[method]) observe(nodes[k].gain, method, (_, args) => trace.push([now(), k, method, ...args]));
  function snapshot() {
    return { at: now(), state: audio.state, starts: sources.length,
      gains: Object.fromEntries(params.map(k => [k, nodes[k].gain.value])),
      stops: sources.map(s => s.stops.length), disconnects: sources.map(s => s.disconnected.length) };
  }
  async function sit() {
    const open = player.resume();
    visibility.start(open, player.resume);
    await open;
  }
  let world = emptyWorld(config, 16432, "live");
  world.tick = 100;
  const sync = () => { world.tick++; player.sync(world); };
  const watch = () => {
    world.hands.presses = [WATCH_PRESS];
    const press = stepWatch(world, ctx);
    world.hands.presses = [];
    if (!press) throw Error("watch missing");
    sync();
  };
  const line = { id: "E1.01", kind: "line", key: "line:Donnie", source: "Donnie.mouth" };
  const radio = { id: "bed.radio_static", key: "bed.radio_static", source: "radio", loop: true };
  await sit();
  await wait(now() + 0.62);
  const start = snapshot();
  if (name === "watch") {
    watch();
    await wait(now() + 0.01);
  } else {
    addSound(world, name === "handoff" ? radio : line);
    sync();
    await wait(now() + 0.25);
    world.tick += 15;
    if (name === "voiceRelease") {
      addSound(world, { ...line, action: "stop" });
      sync();
      await wait(now() + 0.01);
    } else if (name === "handoff") {
      addSound(world, { id: "tape.hiss", key: "boombox.hiss", loop: true, at: [0, 1, -1] });
      sync();
    }
  }
  if (!await visibility.visibility(true)) throw Error("not suspended");
  const paused = snapshot();
  await sleep(90);
  const frozen = snapshot();
  let control = null;
  if (name === "pauseThenRunningLeave") {
    if (!await visibility.visibility(false)) throw Error("not resumed");
    player.sync(world);
    await wait(now() + 0.15);
    control = snapshot();
  }
  const beforeExit = snapshot();
  visibility.leave();
  player.standUp();
  const afterExit = snapshot();
  if (control) await wait(now() + 0.15);
  const beforeSit = snapshot();
  await sit();
  await wait(beforeSit.at + 0.02);
  const early = snapshot();
  await wait(beforeSit.at + 0.72);
  const recovered = snapshot();
  world = emptyWorld(config, 16433, "live");
  watch();
  await wait(now() + 0.25);
  const next = snapshot();
  await audio.suspend();
  await sleep(50);
  await audio.close();
  const peaks = (a, b) => {
    const samples = blocks.filter(([f]) => f >= Math.round(a * rate) && f < Math.round(b * rate));
    return { quanta: samples.length, ...Object.fromEntries(taps.map((k, i) =>
      [k, Math.max(0, ...samples.map(s => s[i + 1]))])) };
  };
  return { name, rate, limiter, durations, taps, blocks, trace, sources, start, paused, frozen, control,
    beforeExit, afterExit, beforeSit, early, recovered, next, peaks: {
      prePause: peaks(start.at, paused.at),
      pauseOnly: control && peaks(frozen.at, control.at),
      runningFade: control && peaks(beforeExit.at, beforeSit.at),
      reopen50: peaks(beforeSit.at, beforeSit.at + 0.05),
      reopen50to250: peaks(beforeSit.at + 0.05, beforeSit.at + 0.25),
      quiet: peaks(beforeSit.at + 0.60, beforeSit.at + 0.70),
      fresh: peaks(recovered.at, next.at - 0.03)
    } };
};
