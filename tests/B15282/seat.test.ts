// B15282: real session.frame and live clock; synthetic visible device, no external XR.
// The controller approach is from hands.watch-reconnect. No queued command,
// edited world or missing grip. The two callbacks always have frame objects.
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { HAND_SIDES, stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { add, lerp3, qAxis, qMul, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { watchPose } from "../../src/hands/poses";
import { handPoints } from "../../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { handsTuning } from "../../src/hands/tuning";
import { watchSpots } from "../../src/hands/watch";
import { watchButton } from "../../src/hands/watch-seat";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => {
  await readTheList();
  expect([config.clock.tickHz, handsTuning.watchHoldSeconds, handsTuning.watchTouchM]).toEqual([60, 1, 0.022]);
});
afterEach(() => { vi.unstubAllGlobals(); });

const pose = ({ p: [x, y, z], q }: Pose) => ({
  transform: { position: { x, y, z }, orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } },
});
const grip = ({ p, q }: Pose): Pose => ({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });

it.each(["valid viewer", "lost viewer"] as const)("Seat across a zero-tick callback: %s", async scenario => {
  const night = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, rest = stillInputs(0, config);
  const wrists = { left: rest.hands.left.wrist, right: rest.hands.right.wrist };
  const device = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    inputSources: HAND_SIDES.map(handedness => ({
      handedness, gripSpace: { handedness }, gamepad: { buttons: [{ value: 0 }, { value: 0 }] },
    })),
  });
  let space: unknown = { getOffsetReferenceSpace: () => new EventTarget() };
  let current: unknown;
  const renderer = { xr: {
    enabled: false, isPresenting: true, setSession: async () => {}, setReferenceSpaceType() {},
    getReferenceSpace: () => space, setReferenceSpace: (next: unknown) => { space = next; },
    getFrame: () => current,
  } } as unknown as WebGLRenderer;
  vi.stubGlobal("XRRigidTransform", class {
    constructor(public position: unknown, public orientation: unknown) {}
  });
  const session = await startHeadsetSession({
    xr: { requestSession: async () => device }, renderer, config,
    onEnd() { throw Error("unexpected session end"); },
  });
  const source = headsetSource(() => session.latest(), rest);
  let reads = 0;
  night.setSource(sessionInputs({
    get name() { return source.name; },
    at(tick, world) {
      reads++;
      const sample = desktopEyesInput(source.at(tick, world), tick, 1280, 720, false);
      sample.stereoView = session.stereoAt(sample, tick);
      return sample;
    },
  }, () => session.latest()));

  const head: Pose = { p: rest.head.p, q: qAxis([0, 1, 0], 0.02) };
  const frame = (missing: boolean) => ({
    session: device,
    getViewerPose: () => missing ? null : { ...pose(head), views: [] },
    getPose: ({ handedness }: { handedness: HandSide }) => pose(grip(wrists[handedness])),
  });
  current = frame(false);
  expect(session.frame(current)).toBe(false);
  expect(session.counts().seated).toBe(1);
  const watch = () => moreOf(w).watch;
  const presses: [number, string][] = [];
  const tickMs = 1000 / config.clock.tickHz;
  let stamp = 0, seatOwed = false;
  const trace = (label: string) => console.log(JSON.stringify({
    scenario, label, stamp, reads, tick: w.tick, counts: session.counts(), raw: session.latest(),
    head: night.engine.lastInputs?.head, stereo: night.engine.lastInputs?.stereoView,
    tracked: HAND_SIDES.map(side => w.hands[side].tracked), kinds: source.kinds(),
    touching: watch().touching, since: watch().touchingSince, given: watch().given,
    waitForClear: !!watch().waitForClear, seatOwed, presses,
  }));
  // capture/api.ts:657-701: real frames, before advanced even if the seat
  // is placed again. No callback can owe more than one tick in this test.
  const callback = (duration: number, missing = false) => {
    const before = stamp;
    stamp += duration;
    current = frame(missing);
    const handOver = seatOwed;
    seatOwed = false;
    if (!session.frame(current, handOver)) {
      if (!handOver) throw Error("unexpected seated frame rejection at " + w.tick);
      trace("applied recenter");
      return 0;
    }
    const raw = session.latest()!;
    if ((raw.head === null) !== missing || raw.stereo != null || !raw.left.grip || !raw.right.grip)
      throw Error("wrong viewer, pair or grips at " + w.tick);
    const followed = night.engine.follow(stamp - before);
    if (followed) {
      const sample = night.engine.lastInputs!;
      if (followed !== 1 || sample.stereoView !== null || sample.presses.length)
        throw Error("unexpected input at " + w.tick);
      for (const side of HAND_SIDES) {
        if (source.kinds()[side] !== "controller" || !sample.hands[side].tracked || !w.hands[side].tracked)
          throw Error("lost controller at " + w.tick);
      }
      for (const p of w.hands.presses) presses.push([w.tick, p]);
      seatOwed = w.hands.presses.includes("watch.seat");
      if (w.hands.presses.length) trace("physical command");
    }
    session.drawn(); // renderer submission acknowledged, no stereo pair or GPU
    return followed;
  };
  const step = (count = 1) => {
    for (let i = 0; i < count; i++)
      if (callback(tickMs) !== 1) throw Error("expected one tick at " + w.tick);
  };
  const go = (side: HandSide, to: Pose, count: number) => {
    const from = wrists[side];
    for (let i = 1; i <= count; i++) {
      wrists[side] = { p: lerp3(from.p, to.p, i/count), q: qSlerp(from.q, to.q, i/count) };
      step();
    }
  };
  const point = (item: "watch" | "leave" | "seat", height: number, count: number) => {
    const l = w.hands.left.wrist, dial = item === "watch", rad = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], (dial ? -20 : -45)*rad),
      qAxis([1, 0, 0], (dial ? 40 : 55)*rad)), qAxis([0, 0, 1], (dial ? -120 : -30)*rad));
    const target = toRoom(l, add(watchSpots(config, l)[item].at, scale(dial ? watchButton(l, config).out : [0, 1, 0], height)));
    const origin: Pose = { q, p: [0, 0, 0] };
    const c = controllerHand("right", { grip: grip(origin), trigger: 0, squeeze: 0 }, rest.hands.right);
    go("right", { q, p: sub(target, handPoints("right", origin, c.pinch, c.curl).tips[1]) }, count);
  };

  const pending = () => {
    expect(watch().touching).toBe("seat");
    expect(watch().given).toBe(false);
    expect(w.tick - 1 - watch().touchingSince).toBe(59);
  };
  step(445);
  go("left", watchPose(config, rest.head.p), 36);
  step();
  point("watch", 0.080, 18);
  point("watch", 0.018, 4);
  expect(w.ui.helpOpen).toBe(true);
  point("watch", 0.080, 4);
  // Travel above both labels to avoid the left hand, then descend onto Seat.
  point("leave", 0.068, 16);
  point("seat", 0.068, 10);
  point("seat", 0.018, 16);
  step(58);
  pending();
  expect(presses).toEqual([[504, "watch.help"]]);
  const before = { reads, tick: w.tick };
  trace("age 59");
  expect(callback(tickMs / 2, scenario === "lost viewer")).toBe(0);
  trace("between ticks");
  expect({ reads, tick: w.tick }).toEqual(before);
  expect(session.latest()!.head === null).toBe(scenario === "lost viewer");
  // A new orientation proves the recovery tick uses current, not stale, head data.
  head.q = qAxis([0, 1, 0], 0.03);
  expect(callback(tickMs / 2)).toBe(1);
  trace("first resumed tick");
  expect([reads, w.tick]).toEqual([before.reads + 1, before.tick + 1]);
  expect(night.engine.lastInputs!.head).toEqual(session.latest()!.head);
  expect(night.engine.lastInputs!.head.q[1]).toBeCloseTo(Math.sin(0.015), 10);
  const confirmSeat = () => {
    const fired = w.tick;
    expect(presses).toEqual([[504, "watch.help"], [fired, "watch.seat"]]);
    expect(seatOwed).toBe(true);
    expect(callback(tickMs)).toBe(0);
    expect(w.tick).toBe(fired);
    expect(session.counts().seated).toBe(2);
    step(5);
    expect(presses).toEqual([[504, "watch.help"], [fired, "watch.seat"]]);
    expect(session.counts().seated).toBe(2);
  };
  if (scenario === "valid viewer") return confirmSeat();
  // Follow through the next actual frame even on red: distinguish an unwanted
  // request from one that really placed the seat. A recenter takes no tick.
  const first = { touching: watch().touching, seatOwed };
  const nextTicks = callback(tickMs);
  trace("after handoff");
  expect({ ...first, nextTicks, seated: session.counts().seated, presses }).toEqual({
    touching: null, seatOwed: false, nextTicks: 1, seated: 1, presses: [[504, "watch.help"]],
  });
  for (let i = 0; i < 85; i++) {
    expect(watch().touching).toBeNull();
    expect(presses).toEqual([[504, "watch.help"]]);
    step();
  }
  trace("continued contact");
  expect(watch().touching).toBeNull();
  point("seat", 0.068, 16);
  expect(watch().touching).toBeNull();
  point("seat", 0.018, 16);
  step(58);
  pending();
  expect(presses).toEqual([[504, "watch.help"]]);
  step();
  confirmSeat();
}, 60000);
