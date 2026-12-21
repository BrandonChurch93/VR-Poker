// Topology and executing the registered processor, not a native measurement.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createPlayer } from "../../src/sound/player";
import { createLoader } from "../../src/sound/loader";
import { limiterSource } from "../../src/sound/limiter";
import { FakeAudio, FakeNode, giveWorklet } from "../../src/sound/testing/fake-audio";

function graph(guard: boolean | "curve" | "limiter", hold?: Promise<void>) {
  const audio = new FakeAudio();
  const kit = giveWorklet(audio, { hold });
  const loader = createLoader({ fetchBytes: async () => { throw Error("unexpected fetch"); },
    decode: b => audio.decodeAudioData(b), log: () => {}, now: () => 0 });
  const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard });
  return { audio, player, ...kit };
}
const fake = (n: unknown) => n as FakeNode;
function paths(node: FakeNode, end: FakeNode): number {
  return node === end ? 1 : node.outputs.reduce((n, out) => n + paths(fake(out), end), 0);
}

for (const mode of [true, false, "curve", "limiter"] as const) {
  it("frozen exits renew only sound history, guard=" + mode, async () => {
    const { audio, player: p, nodes, loaded } = graph(mode);
    await p.limiterReady;
    const limited = mode === true || mode === "limiter";
    const split = audio.made.find(n => n.kind === "splitter");
    const { room, master } = p;
    for (let i = 0; i < 3; i++) {
      await p.resume();
      const old = room.node, curve = p.guard, work = nodes.at(-1);
      await audio.suspend();
      await audio.resume();
      expect(room.node).toBe(old);
      expect(p.guard).toBe(curve);
      p.standUp();
      expect(room.node).toBe(old);
      expect(p.guard).toBe(curve);
      expect(nodes.at(-1)).toBe(work);
      await p.resume();
      await audio.suspend();
      p.standUp();
      expect(room.node).not.toBe(old);
      expect(room.node.buffer).toBe(old.buffer);
      expect(room.node).toMatchObject({ normalize: false, channelCount: 1, channelCountMode: "explicit", channelInterpretation: "speakers" });
      expect(fake(old).outputs).toHaveLength(0);
      for (const feed of Object.values(room.feeds)) {
        expect(fake(feed).outputs).toHaveLength(1);
        expect(fake(feed).outputs[0]).toBe(room.node);
        expect(paths(fake(feed), audio.destination)).toBe(1);
      }
      expect(fake(room.node).outputs[0]).toBe(room.back);
      expect(fake(room.back).outputs[0]).toBe(master);
      expect(paths(fake(master), audio.destination)).toBe(1);
      expect(audio.made.filter(n => n.outputs.includes(audio.destination))).toHaveLength(1);
      if (mode !== false) {
        expect(fake(master).outputs).toContain(split);
        expect(split?.outputs).toHaveLength(2);
      }
      if (mode === true || mode === "curve") {
        expect(p.guard).not.toBe(curve);
        expect(fake(curve).outputs).toHaveLength(0);
        expect(p.guard?.oversample).toBe("4x");
        expect(Buffer.from(p.guard!.curve!.buffer).equals(Buffer.from(curve!.curve!.buffer))).toBe(true);
        expect(fake(p.guard).outputs[0]).toBe(audio.destination);
      } else expect(p.guard).toBeNull();
      expect(loaded).toHaveLength(limited ? 1 : 0);
      expect(nodes).toHaveLength(limited ? i + 2 : 0);
      expect(p.stats().limiter).toBe(limited ? "on" : "off");
      if (work) {
        expect(work.node.outputs).toHaveLength(0);
        expect(nodes.at(-1)?.options).toEqual(work.options);
        expect(fake(master).outputs).toContain(nodes.at(-1)?.node);
        expect(nodes.at(-1)?.node.reaches(audio.destination)).toBe(true);
      }
    }
  });
}

it("late joins on sit; stale processor error ignored, active failure drops to current curve", async () => {
  let finish!: () => void;
  const { player: p, audio, nodes } = graph(true, new Promise<void>(resolve => { finish = resolve; }));
  await p.resume();
  await audio.suspend();
  p.standUp();
  expect(p.stats().limiter).toBe("loading");
  await p.resume();
  finish();
  await p.limiterReady;
  expect(p.stats().limiter).toBe("late");
  await audio.suspend();
  p.standUp();
  expect(p.stats().limiter).toBe("late");
  await p.resume();
  expect(p.stats().limiter).toBe("on");
  expect(nodes).toHaveLength(1);
  const fail = (i: number) => (nodes[i].node as FakeNode & { onprocessorerror(): void }).onprocessorerror();
  await audio.suspend();
  p.standUp();
  fail(0);
  expect(p.stats().limiter).toBe("on");
  expect(nodes[1].node.reaches(audio.destination)).toBe(true);
  fail(1);
  expect(p.stats().limiter).toBe("off");
  expect(fake(p.master).reaches(p.guard!)).toBe(true);
  p.standUp();
  expect(nodes).toHaveLength(2);
  expect(paths(fake(p.master), audio.destination)).toBe(1);
});

it("replacement constructor failure uses the fresh fixed curve", async () => {
  const { audio, player: p } = graph(true);
  await p.limiterReady;
  const old = p.guard;
  audio.createWorkletNode = () => { throw Error("no more"); };
  p.standUp();
  expect(p.stats().limiter).toBe("off");
  expect(p.guard).not.toBe(old);
  expect(fake(p.master).reaches(p.guard!)).toBe(true);
  expect(paths(fake(p.master), audio.destination)).toBe(1);
});

it("retirement ends processing, fresh sample zero emerges at exactly the normal 240-frame delay", async () => {
  const { audio, player: p, nodes } = graph(true);
  await p.limiterReady;
  class Base {
    port = { onmessage: (_: { data: string }) => {}, close: () => { this.closed = true; } };
    closed = false;
  }
  type Processor = Base & { process(input: Float32Array[][], output: Float32Array[][]): boolean };
  let Make!: new (options: object) => Processor;
  new Function("registerProcessor", "AudioWorkletProcessor", "sampleRate", limiterSource())(
    (_: string, ctor: typeof Make) => { Make = ctor; }, Base, audio.sampleRate);
  const old = new Make(nodes[0].options);
  Object.assign(nodes[0].node, { port: { postMessage: (data: string) => old.port.onmessage({ data }) } });
  const block = (v = 0) => new Float32Array(128).fill(v);
  expect(old.process([[block(.32)]], [[block(), block()]])).toBe(true);
  await p.resume();
  await audio.suspend();
  p.standUp();
  expect(old.closed).toBe(true);
  expect(old.process([], [])).toBe(false);
  const fresh = new Make(nodes[1].options);
  const input = block();
  input[0] = .125;
  const first = block(), next = block();
  expect(fresh.process([[input]], [[first, block()]])).toBe(true);
  expect(fresh.process([[block()]], [[next, block()]])).toBe(true);
  expect(first.every(x => x === 0)).toBe(true);
  expect(next[112]).toBe(.125);
  expect(next.filter(x => x !== 0)).toHaveLength(1);
});
