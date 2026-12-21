import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { ASK_AGAIN_SECONDS, LOAD_ASKS, createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import type { AudioLike } from "../../src/sound/audio-types";
import format from "../../audio/FORMAT.json";

type Params = { mode: "control" | "held" | "released"; target: string; file: string; manifest: string };
type Block = { frame: number; n: number; left: number; right: number; peak: number };
const page = window as unknown as { params: Params; proof: Promise<unknown> };
const key = "spray.stream";
const check = (value: unknown, label: string) => { if (!value) throw Error(label); };
const nap = (ms: number) => new Promise<void>(done => setTimeout(done, ms));
const sha = async (bytes: ArrayBuffer) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
  b => b.toString(16).padStart(2, "0")).join("");

async function run({ mode, target, file, manifest }: Params) {
  const audio = new AudioContext({ sampleRate: format.game.effectsAndLoops.sampleRate });
  await audio.resume();
  const clock = clockNumbers(config), hz = clock.tickHz;
  const w = emptyWorld(config, 16474, "live", "night.later");
  const ctx = { config, clock, random: createRandom(w.seed) };
  const system = shopSystem({ config });
  system.init(w, ctx);
  const shop = system.engine(), wallet = shop.availableDollars;
  const origin = performance.now();
  const elapsed = () => (performance.now() - origin) / 1000;
  const stamp = () => ({ wall: elapsed(), audio: audio.currentTime, tick: w.tick });
  const requests: { status: number; at: number; end: number }[] = [];
  const decodes = new Map<AudioBuffer, string>();
  const starts: { tick: number; at: number; when: number; offset: number; hash?: string; loop: boolean;
    from: number; to: number; same: boolean }[] = [];
  const marks: unknown[] = [];
  const loader = createLoader({
    async fetchBytes(url) {
      const path = new URL(url, location.href).pathname;
      const at = elapsed(), response = await fetch(url);
      if (path === target) requests.push({ status: response.status, at, end: elapsed() });
      if (response.status === 404) return null;
      if (!response.ok) throw Error("HTTP " + response.status);
      const bytes = await response.arrayBuffer();
      if (path === "/audio/manifest.json") check(await sha(bytes) === manifest, "manifest");
      return bytes;
    },
    async decode(bytes) {
      // decodeAudioData detaches its input. Hash those exact bytes before handing them over.
      const hash = await sha(bytes);
      const decoded = await audio.decodeAudioData(bytes);
      decodes.set(decoded, hash);
      return decoded;
    },
  });
  const codec = await loader.start();
  console.log(JSON.stringify(codec));
  check(codec.state === "ready" && codec.set === "first", "native Opus probe");
  const piece = loader.pieces(key)[0];
  check(piece.file === "sfx/" + key && piece.loop, "shipped loop");
  const player = createPlayer({ audio: audio as unknown as AudioLike, loader, config, clock,
    canResumeBed: () => audio.state === "running" && !document.hidden });
  await player.limiterReady;
  await audio.audioWorklet.addModule("/tap.js");
  const blocks: Block[] = [];
  const meter = new AudioWorkletNode(audio, "final-meter", { numberOfOutputs: 0,
    channelCount: 2, channelCountMode: "explicit" });
  meter.port.onmessage = e => blocks.push(e.data);
  const guard = player.guard as unknown as WaveShaperNode;
  check(guard instanceof WaveShaperNode && player.stats().limiter === "on", "stock final chain");
  guard.connect(meter);
  await player.resume();
  // Observe the browser's own start call. Forward receiver, arguments and return
  // unaltered; no replacement source, clock, buffer or scheduling decision.
  const native = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const result = Reflect.apply(native, this, args);
    const hash = this.buffer ? decodes.get(this.buffer) : undefined;
    starts.push({ tick: w.tick, at: audio.currentTime, when: args[0] ?? 0, offset: args[1] ?? 0,
      hash, loop: this.loop, from: this.loopStart, to: this.loopEnd,
      same: hash === file && this.buffer === loader.buffer(key) });
    return result;
  };
  const rows = () => w.sound.events.filter(e => e.id === key);
  // The complete shop log stays untouched. Feed just this sound's original
  // event objects (including stops) to the graph on one stable array. Without
  // isolation the purchase and the short initial burst contaminate the meter.
  const isolated: typeof w.sound.events = [];
  let cursor = 0;
  const sync = () => {
    while (cursor < w.sound.events.length) {
      const e = w.sound.events[cursor++];
      if (e.id === key || e.key === key) isolated.push(e);
    }
    player.sync({ ...w, sound: { events: isolated } });
  };
  const mark = (what: string) => {
    const sample = { what, ...stamp(), state: loader.fileState(key), waiting: player.stats().waitingForFile,
      playing: player.sounding(), requests: requests.length, starts: starts.length };
    marks.push(sample);
    console.log(JSON.stringify(sample));
  };
  const windowPCM = (a: number, b: number) => {
    const frames = blocks.filter(p => p.frame >= a * audio.sampleRate && p.frame + p.n <= b * audio.sampleRate);
    const n = frames.reduce((t, p) => t + p.n, 0);
    check(n > (b - a) * audio.sampleRate - 512, "missing meter samples");
    check(frames.every((p, i) => !i || p.frame === frames[i-1].frame + frames[i-1].n), "meter gap");
    return { a, b, n, peak: Math.max(...frames.map(p => p.peak)),
      left: Math.sqrt(frames.reduce((t, p) => t + p.left, 0) / n),
      right: Math.sqrt(frames.reduce((t, p) => t + p.right, 0) / n) };
  };
  try {
    shop.buyDirect("hairspray");
    // No background sweep. Real demand requests use the loader's own retry
    // eligibility; no internal state or time injection. The server alone faults.
    const fill = async () => {
      for (let i = 0; i < (mode === "control" ? 1 : LOAD_ASKS); i++) {
        await loader.demand(key);
        mark("preload");
        if (i + 1 < LOAD_ASKS && mode !== "control") await nap(1000 * ASK_AGAIN_SECONDS[i] + 80);
      }
    };
    const loaded = fill();
    // A direct shop order like B16463, but paced from real elapsed time.
    const t0 = performance.now();
    const pace = async (next: number) => {
      const due = t0 + next * 1000 / hz;
      while (performance.now() < due) await nap(Math.max(1, due - performance.now()));
    };
    for (let i = 1; i <= 10 * hz; i++) {
      await pace(i);
      shop.advanceTicks(1);
      w.tick = shop.tick;
    }
    await loaded;
    shop.syncWorld(w);
    const receipt = w.shop.bought.find(b => b.item === "hairspray")!;
    check(receipt && shop.availableDollars < wallet, "paid delivery");
    const id = receipt.uid;
    const can = makeThing(w.things, "hairspray", [-.27, .98, .24],
      { id, owner: "You", where: "hand", data: { bought: id, item: "hairspray" } });
    can.heldBy = "left";
    Object.assign(w.hands.left, { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more.left.thing = { p: can.p, q: can.q };
    const step = async (squeeze: boolean) => {
      await pace(w.tick + 1);
      const input = stillInputs(w.tick, config);
      input.hands.left.tracked = input.hands.right.tracked = true;
      input.hands.left.pinch = Number(squeeze);
      system.step(w, input, w.tick, ctx);
      w.tick++;
      sync();
    };
    await step(false);
    const baseline = windowPCM(audio.currentTime - .65, audio.currentTime - .15);
    check(baseline.peak < 1e-7, "baseline not quiet");
    const first = audio.currentTime;
    for (let i = 0; i < hz && !rows().length; i++) await step(true);
    mark("squeeze");
    const play = rows()[0];
    check(play?.action === "play" && play.source === "thing:" + id, "stock stream row");
    if (mode !== "control") {
      check(loader.fileState(key) === "failed" && player.stats().skipped.some(s => s.id === key && s.file === "failed"),
        "stock failed path");
      for (let i = 0; i < hz / 2; i++) await step(true);
      check(elapsed() - requests.at(-1)!.end >= ASK_AGAIN_SECONDS.at(-1)!, "retry cooldown");
      loader.broughtBack();
      await step(true);
      mark("returned");
      check(loader.fileState(key) === "waiting" && player.stats().waitingForFile > 0, "waiting retry");
      for (let i = 0; i < hz / 4; i++) await step(true);
      await step(mode === "held");
      mark("decision");
      check(loader.fileState(key) === "waiting" && !starts.length, "decision before response");
      for (let i = 0; i < 5 * hz && loader.fileState(key) !== "loaded"; i++) await step(mode === "held");
    }
    const recovered = audio.currentTime;
    mark("loaded");
    const buffer = loader.buffer(key) as AudioBuffer;
    check(buffer instanceof AudioBuffer && decodes.get(buffer) === file, "native decode identity");
    check(Math.abs(buffer.duration - piece.seconds) < .001, "decoded duration");
    const active = mode !== "released";
    for (let i = 0; i < 2 * hz; i++) await step(active);
    const pcm = windowPCM(recovered + .25, recovered + 1.75);
    const before = mode === "control" ? baseline : windowPCM(first + .1, recovered - .1);
    check(rows().length === isolated.length && rows().every((e, i) => e === isolated[i]), "all original loop rows");
    const excluded = w.sound.events.filter(e => !isolated.includes(e)).map(e => [e.tick, e.id, e.action]);
    const report = { mode, codec, file, manifest, requests, receipt, dollars: wallet - shop.availableDollars, excluded,
      sampleRate: audio.sampleRate, length: buffer.length, channels: buffer.numberOfChannels,
      limiter: player.stats().limiter, marks, baseline, before, pcm, starts, rows: rows(), end: stamp() };
    console.log("MEASURED " + JSON.stringify(report));
    check(requests.map(r => r.status).join() === (mode === "control" ? "200" : "503,503,503,200"), "HTTP path");
    if (mode !== "control") {
      const retry = requests[LOAD_ASKS];
      check(retry.end - retry.at > 1 && retry.at - requests[LOAD_ASKS - 1].end >= ASK_AGAIN_SECONDS.at(-1)!,
        "real delayed transfer after cooldown");
    }
    check(rows().map(e => e.action).join() === (active ? "play" : "play,stop"), "writer actions");
    check(before.peak < 1e-7, "PCM before file");
    check(starts.length === Number(active) && player.sounding().includes(key) === active, "source count");
    if (active) {
      const s = starts[0], loop = piece.loop!;
      const expected = loop.start + ((s.tick - play.tick - 1 + play.offsetTicks) * play.rate / hz) % (loop.end - loop.start);
      check(s.same && s.loop && s.from === loop.start && s.to === loop.end, "source identity and span");
      check(Math.abs(s.offset - expected) < 1e-7, "elapsed loop phase");
      check(pcm.left > 1e-5 && pcm.right > 1e-5 && pcm.peak > 1e-4, "positive post-master PCM");
    } else check(pcm.peak < 1e-7, "post-stop ghost PCM");
    return { ok: true, mode, pcm, starts };
  } finally {
    AudioBufferSourceNode.prototype.start = native;
    player.standUp();
    await audio.close();
  }
}

document.querySelector("button")!.onclick = () => {
  page.proof = run(page.params).catch(e => ({ ok: false, error: String(e), stack: e.stack }));
};
