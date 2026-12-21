// B15275: synthetic XR frames, not a browser, headset or external session.
// Controller approach geometry from hands.watch-reconnect. No injected presses,
// world writes or hand loss. The sole fault is a null viewer at the deadline.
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

it.each(["no stereo", "withdraw early", "null viewer"] as const)("Leave deadline: %s", async scenario => {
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
  night.setSource(sessionInputs({
    get name() { return source.name; },
    at(tick, world) {
      const sample = desktopEyesInput(source.at(tick, world), tick, 1280, 720, false);
      sample.stereoView = session.stereoAt(sample, tick);
      return sample;
    },
  }, () => session.latest()));
  // Tiny non-default yaw distinguishes a carried head from a fresh stillInputs.
  const head: Pose = { p: rest.head.p, q: qAxis([0, 1, 0], 0.02) };
  const frame = (missing: boolean) => ({
    session: device,
    getViewerPose: () => missing ? null : pose(head),
    getPose: ({ handedness }: { handedness: HandSide }) => pose(grip(wrists[handedness])),
  });
  current = frame(false);
  expect(session.frame(current)).toBe(false);
  const presses: [number, string][] = [], exits: number[] = [], moves: number[] = [];
  const watch = () => moreOf(w).watch;
  const state = () => ({
    tick: w.tick, touching: watch().touching, since: watch().touchingSince, given: watch().given,
    waitForClear: !!watch().waitForClear, presses: [...presses], moves: [...moves], exits: [...exits],
    nightOver: w.game.view?.nightOver,
  });
  const step = (count = 1, missing = false) => {
    for (let i = 0; i < count; i++) {
      current = frame(missing);
      if (!session.frame(current)) throw Error("seated frame rejected at " + w.tick);
      if (night.engine.follow(1000 / config.clock.tickHz) !== 1) throw Error("not one tick");
      const raw = session.latest()!, sample = night.engine.lastInputs!;
      if ((raw.head === null) !== missing || sample.stereoView !== null || sample.presses.length)
        throw Error("wrong viewer, stereo or queued input at " + w.tick);
      for (const side of HAND_SIDES) {
        if (!raw[side].grip || source.kinds()[side] !== "controller" ||
            !sample.hands[side].tracked || !w.hands[side].tracked) throw Error("lost " + side + " at " + w.tick);
      }
      for (const p of w.hands.presses) presses.push([w.tick, p]);
      for (const m of w.hands.moves) if (m.do === "leave") moves.push(w.tick);
      for (const e of w.game.happenings) if (e.kind === "player_left") exits.push(w.tick);
      if (w.tick === 734 || w.tick === 735 || missing || w.hands.presses.length || exits.includes(w.tick))
        console.log(JSON.stringify({ scenario, ...state(), raw, head: sample.head, kinds: source.kinds(),
          tracked: HAND_SIDES.map(s => w.hands[s].tracked), stereo: sample.stereoView }));
      session.discardView(); // no picture submitted by this node test
    }
  };
  const go = (side: HandSide, to: Pose, count: number) => {
    const from = wrists[side];
    for (let i = 1; i <= count; i++) {
      wrists[side] = { p: lerp3(from.p, to.p, i/count), q: qSlerp(from.q, to.q, i/count) };
      step();
    }
  };
  const point = (item: "watch" | "leave", height: number, count: number) => {
    const l = w.hands.left.wrist, dial = item === "watch", rad = Math.PI / 180;
    const q = qMul(qMul(qAxis([0, 1, 0], (dial ? -20 : -45)*rad),
      qAxis([1, 0, 0], (dial ? 40 : 55)*rad)), qAxis([0, 0, 1], (dial ? -120 : -30)*rad));
    const target = toRoom(l, add(watchSpots(config, l)[item].at, scale(dial ? watchButton(l, config).out : [0, 1, 0], height)));
    const origin: Pose = { q, p: [0, 0, 0] };
    const c = controllerHand("right", { grip: grip(origin), trigger: 0, squeeze: 0 }, rest.hands.right);
    go("right", { q, p: sub(target, handPoints("right", origin, c.pinch, c.curl).tips[1]) }, count);
  };
  const pending = () => {
    expect(state()).toMatchObject({ touching: "leave", given: false, presses: [[504, "watch.help"]],
      moves: [], exits: [], nightOver: false });
    expect(w.tick - 1 - watch().touchingSince).toBe(59);
  };
  const finish = () => {
    pending();
    step();
    expect(state()).toMatchObject({ presses: [[504, "watch.help"], [w.tick, "watch.leave"]],
      moves: [w.tick], exits: [w.tick], nightOver: true });
  };
  step(445);
  go("left", watchPose(config, rest.head.p), 36);
  step();
  point("watch", 0.080, 18);
  point("watch", 0.018, 4);
  expect(w.ui.helpOpen).toBe(true);
  point("watch", 0.080, 4);
  step(634 - w.tick);
  point("leave", 0.068, 26);
  point("leave", 0.018, 16);
  expect(watch().touching).toBe("leave");
  if (scenario === "withdraw early") {
    step(40);
  } else {
    step(58);
    expect(w.tick).toBe(734);
    if (scenario === "no stereo") return finish();
    pending();
    const prior = night.engine.lastInputs!.head;
    expect(prior.q).not.toEqual(rest.head.q);
    step(1, true);
    expect(night.engine.lastInputs!.head).toEqual(prior);
    expect(session.latest()!.head).toBeNull();
    const cancelled = () => expect(state()).toMatchObject({
      touching: null, presses: [[504, "watch.help"]], moves: [], exits: [], nightOver: false,
    });
    cancelled();
    // Even a full hold with tracking restored may not count without withdrawal.
    for (let i = 0; i < 85; i++) { step(); cancelled(); }
  }
  point("leave", 0.068, 16);
  expect(watch().touching).toBeNull();
  point("leave", 0.018, 16);
  step(58);
  finish();
}, 60000);
