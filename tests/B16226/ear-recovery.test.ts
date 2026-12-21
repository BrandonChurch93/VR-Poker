// Simulated session, controller, files and audio clock. These checks observe the live
// player's graph and scheduling, not rendered audio, hardware or headset perception.
import { afterEach, expect, it, vi } from "vitest";
import type { WebGLRenderer } from "three";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { clockNumbers, config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { headsetSource, seatFromHead } from "../../src/core/headset";
import { addSound, stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { fakeTable } from "../../src/hands/fake-table";
import { handsSystem } from "../../src/hands/system";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeNode, FakePanner, type FakeSource, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import sal from "../../src/scenes/sal/built/places.json";

afterEach(() => { vi.unstubAllGlobals(); });

const transform = ({ p: [x,y,z], q }: Pose) => ({
  transform: { position: { x,y,z }, orientation: { x:q[0], y:q[1], z:q[2], w:q[3] } },
});
const pose = (p: Vec3): Pose => ({ p, q: [0,0,0,1] });
const ears = ({ listener: l }: FakeAudio) => ({
  p: [l.positionX.value, l.positionY.value, l.positionZ.value],
  forward: [l.forwardX.value, l.forwardY.value, l.forwardZ.value],
  up: [l.upX.value, l.upY.value, l.upZ.value],
});
const panner = (start: FakeSource) => {
  let node: FakeNode | undefined = start;
  for (let i = 0; node && i < 12; i++) {
    if (node instanceof FakePanner) return node;
    node = node.outputs.find((n): n is FakeNode => n instanceof FakeNode);
  }
  throw new Error("No panner on the direct branch");
};

it.each(["release", "stop"] as const)("a delayed line at viewer recovery: %s", async action => {
  // Like capture.headset.seatagain: the stub supplies poses in the requested space.
  // The production session owns the seat, reference-space selection and gap serial.
  vi.stubGlobal("XRRigidTransform", class {
    constructor(readonly position: unknown, readonly orientation: unknown) {}
  });
  const base = { getOffsetReferenceSpace: () => ({}) };
  let room: unknown = base;
  const renderer = { xr: {
    enabled: false, setReferenceSpaceType() {}, async setSession() {},
    getReferenceSpace: () => room, setReferenceSpace: (s: unknown) => { room = s; },
  } } as unknown as WebGLRenderer;
  const session = { addEventListener() {}, inputSources: [{ handedness: "right", gripSpace: {} }], async end() {} };
  const xr = await startHeadsetSession({ xr: { requestSession: async () => session }, renderer, config, onEnd() {} });
  const frame = (head: Pose | null, x: number, floor = head) => ({
    getViewerPose(space: unknown) {
      expect(space === base || space === room).toBe(true);
      const view = space === base ? floor : head;
      return view && transform(view);
    },
    getPose: () => transform(pose([x, 1, .55])),
  });
  const source = sessionInputs(headsetSource(xr.latest, stillInputs(0, config)), xr.latest);
  const table = fakeTable(config);
  const engine = createEngine({ seed: config.seed, mode: "live", source, systems: [handsSystem(table.port), table.system] });
  const { world } = engine;
  const { tickHz } = config.clock;
  const audio = new FakeAudio();
  const snapshots: ReturnType<typeof ears>[] = [];
  const make = audio.createBufferSource.bind(audio);
  audio.createBufferSource = () => {
    const src = make(), start = src.start.bind(src);
    src.start = (when, offset) => { snapshots.push(ears(audio)); start(when, offset); };
    return src;
  };
  const id = "E2.04", key = "line:Sal";
  let release!: () => void;
  const gate = new Promise<void>(open => { release = open; });
  const site = madeUpSite({ sounds: ["pour.stream"], lines: [id], music: [] });
  const loader = createLoader({
    async fetchBytes(url, ...rest) {
      if (url.includes("voice/" + id + ".")) await gate;
      return site.fetchBytes(url, ...rest);
    },
    decode: b => audio.decodeAudioData(b), log() {}, now: () => 0,
  }, { decodedLineBytesPerSecond: audio.sampleRate * 4 });
  loader.begin();
  await settle();
  const player = createPlayer({ audio, loader, config, clock: clockNumbers(), guard: false });
  await player.resume();
  const tick = async (head: Pose | null, x: number) => {
    expect(xr.frame(frame(head, x))).toBe(true);
    engine.step();
    audio.advance(1 / tickHz);
    player.sync(world);
    await settle();
    expect(ears(audio).p).toEqual(world.hands.head.p);
  };
  const initial = pose([0, 1.2, .85]);
  expect(xr.frame(frame(initial, .16))).toBe(false);
  await tick(initial, .16);
  addSound(world, { id: "pour.stream", loop: true, key: "pour", source: "hand:right", at: [...world.hands.right.wrist.p] });
  addSound(world, { id, key, kind: "line", source: "Sal.mouth", at: sal.mouth as Vec3 });
  await tick(initial, .16);
  await tick(initial, .16);
  expect(audio.starts).toHaveLength(1);
  const loop = audio.starts[0], carried = panner(loop), first = carried.at;
  expect(loop.loop).toBe(true);
  expect(carried.panningModel).toBe("HRTF");
  expect(first).toEqual(world.hands.right.wrist.p);
  expect(player.stats().waitingForFile).toBe(1);
  const lean = pose([.09, 1.16, .75]);
  await tick(lean, .31);
  expect(carried.at).not.toEqual(first);
  expect(carried.at).toEqual(world.hands.right.wrist.p);
  expect(ears(audio).p).toEqual(lean.p);

  // A draw with no viewer holds the last head. A recenter request with no
  // viewer then blocks simulation until a seat can be placed (B8022).
  if (action === "stop") addSound(world, { id, key, kind: "line", action: "stop" });
  await tick(null, .31);
  expect(engine.lastInputs?.xrViewerGap).toBe(true);
  expect(ears(audio).p).toEqual(lean.p);
  expect(player.stats().waitingForFile).toBe(action === "stop" ? 0 : 1);
  const oldRoom = room, floor = pose([.48, 1.25, -.24]);
  expect(xr.frame(frame(null, .31), true)).toBe(false);
  expect(xr.counts().seated).toBe(1);
  expect(xr.frame(frame(initial, .24, floor))).toBe(false);
  expect(xr.counts().seated).toBe(2);
  expect(xr.seat()).toEqual(seatFromHead(floor, config));
  expect(room).not.toBe(oldRoom);
  release();
  await settle();
  expect(audio.starts).toHaveLength(1);
  expect(ears(audio).p).toEqual(lean.p);
  const recovered: Pose = { p: [-.12, 1.18, .8], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
  await tick(recovered, .22);
  expect(engine.lastInputs?.xrViewerGap).toBeUndefined();
  const now = ears(audio);
  expect(now.p).toEqual(recovered.p);
  expect(now.forward[0]).toBeCloseTo(-1, 4);
  expect(now.forward[2]).toBeCloseTo(0, 4);
  expect(now.up).toEqual([0,1,0]);
  expect(player.stats().waitingForFile).toBe(0);
  expect(audio.starts).toHaveLength(action === "stop" ? 1 : 2);
  if (action === "release") {
    const voice = audio.starts[1];
    expect(snapshots[1]).toEqual(now);
    expect(voice.started).toEqual({ when: audio.currentTime, offset: 0 });
    expect(panner(voice).at).toEqual(sal.mouth);
    expect(panner(voice).panningModel).toBe("HRTF");
  } else {
    expect(player.stats().unheardRows).toContainEqual(expect.objectContaining({ id, key, why: "its stop row came" }));
  }
  await tick(initial, .18);
  expect(ears(audio).forward).toEqual([0,0,-1]);
  expect(audio.starts).toHaveLength(action === "stop" ? 1 : 2);
  expect(loop.stopped).toBeNull();
  expect(panner(loop)).toBe(carried);
  expect(carried.at).toEqual(world.hands.right.wrist.p);
  console.log({ action, first, last: carried.at, recovered: now, atVoiceStart: snapshots[1] ?? null, starts: audio.starts.length });
});
