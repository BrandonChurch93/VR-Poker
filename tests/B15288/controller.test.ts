// B15288: same-session, same-kind controllers. No injected command, world
// edits, missing viewer, altered clock, browser, GPU or external device.
import { tablePort } from "../../src/hands/table-port";
import type { WebGLRenderer } from "three";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { HAND_SIDES, stillInputs, type HandSide, type Pose } from "../../src/core/world";
import { add, lerp3, qAxis, qMul, qSlerp, rot, scale, sub, toRoom } from "../../src/hands/math";
import { graspPose, watchPose, wristFor } from "../../src/hands/poses";
import { handPoints, palmPointLocal } from "../../src/hands/skeleton";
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


const gaps = ["no grip between ticks", "active removed", "inactive removed", "addition only"] as const;
type Gap = typeof gaps[number];
const interrupted = (gap: Gap) => gap === "no grip between ticks" || gap === "active removed";

async function visit(gap: Gap, lostSide: HandSide, task: "glass" | "seat") {
  const night = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, rest = stillInputs(0, config);
  const wrists = { left: rest.hands.left.wrist, right: rest.hands.right.wrist };

  const other = lostSide === "left" ? "right" : "left";
  const buttons = { left: [{ value: 0 }, { value: 0 }], right: [{ value: 0 }, { value: 0 }] };
  const pad = (side: HandSide, id: string, spare = false) => ({
    handedness: side, gripSpace: { side, id, spare }, gamepad: { buttons: spare ? [{ value: .1 }, { value: .1 }] : buttons[side] },
  });
  const active = { left: pad("left", "L"), right: pad("right", "R") };
  const unused = pad(lostSide, "spare", true);
  // readHeadsetFrame chooses the last valid controller for this side.
  // The first controller's distinct trigger and rest pose identify it.
  const device = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    inputSources: [...(gap === "inactive removed" ? [unused] : []), active.left, active.right],
  });
  const changes: { removed: string[], added: string[] }[] = [];
  type Pad = typeof unused;
  const change = (removed: Pad[], added: Pad[]) => {
    device.inputSources = device.inputSources.filter(s => !removed.includes(s)).concat(added);
    changes.push({ removed: removed.map(s => s.gripSpace.id), added: added.map(s => s.gripSpace.id) });
    device.dispatchEvent(Object.assign(new Event("inputsourceschange"), { session: device, removed, added }));
  };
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
    getViewerPose: () => ({ ...pose(head), views: [] }),
    getPose: ({ side, spare }: Pad["gripSpace"]) =>
      missing && side === lostSide ? null : pose(grip(spare ? rest.hands[side].wrist : wrists[side])),
  });
  current = frame(false);
  expect(session.frame(current)).toBe(false);
  const watch = () => moreOf(w).watch;
  const presses: [number, string][] = [];
  const ms = 1000 / config.clock.tickHz;
  const status = () => ({
    tick: w.tick, reads, counts: session.counts(), tracked: HAND_SIDES.map(s => w.hands[s].tracked),
    held: HAND_SIDES.map(s => w.hands[s].holds), awaiting: HAND_SIDES.map(s => !!moreOf(w)[s].awaitingOpen),
    touching: watch().touching, since: watch().touchingSince, given: watch().given, presses,
  });
  const trace = (label: string) => console.log(JSON.stringify({
    task, gap, lostSide, label, ...status(), changes, sources: device.inputSources.map(s => s.gripSpace?.id ?? "ray-only"),
    raw: session.latest(), kinds: source.kinds(),
  }));
  const callback = (dt: number, missing = false) => {
    current = frame(missing);
    if (!session.frame(current)) throw Error("unexpected frame rejection at " + w.tick);
    const raw = session.latest()!;
    if (!raw.head || !raw[other].grip || (raw[lostSide].grip === null) !== missing)
      throw Error("unexpected grip or head at " + w.tick);
    const ticks = night.engine.follow(dt);
    if (ticks) {
      const sample = night.engine.lastInputs!;
      if (ticks !== 1 || sample.presses.length || !sample.hands[other].tracked || !w.hands[other].tracked)
        throw Error("other side interrupted or bad input at " + w.tick);
      if (w.game.view && w.game.view.totalDollars !== 800) throw Error("cash changed at " + w.tick);
      for (const p of w.hands.presses) presses.push([w.tick, p]);
    }
    session.drawn();
    current = null; // the callback has returned, not an XR frame
    return ticks;
  };
  const step = (count = 1) => {
    for (let i = 0; i < count; i++)
      if (callback(ms) !== 1) throw Error("expected one tick at " + w.tick);
  };
  const split = () => {
    const before = [w.tick, reads, session.counts().frames];
    expect(session.latest()![lostSide].trigger).toBe(0);
    expect(session.latest()![lostSide].grip).toEqual(grip(wrists[lostSide]));
    trace("armed");
    if (gap === "no grip between ticks") {
      expect(callback(ms / 2, true)).toBe(0);
      expect([w.tick, reads]).toEqual(before.slice(0, 2));
      expect(session.latest()![lostSide].grip).toBeNull();
      trace("zero tick");
      expect(callback(ms / 2)).toBe(1);
    } else {
      expect(current).toBeNull();
      if (gap === "active removed") {
        change([active[lostSide]], []);
        change([], [pad(lostSide, "new")]);
      } else if (gap === "inactive removed") {
        change([unused], []);
      } else {
        // Added input without grip space cannot supplant a selected controller.
        const added = { handedness: lostSide, targetRaySpace: {}, targetRayMode: "tracked-pointer" };
        const sources: unknown[] = device.inputSources;
        sources.push(added);
        changes.push({ removed: [], added: ["ray-only"] });
        device.dispatchEvent(Object.assign(new Event("inputsourceschange"), { session: device, removed: [], added: [added] }));
      }
      expect([w.tick, reads, session.counts().frames]).toEqual(before);
      step();
    }
    expect([w.tick, reads]).toEqual([before[0] + 1, before[1] + 1]);
    trace("first tick after gap");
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


  return { w, step, split, go, point, watch, presses, trace, buttons, head };
}

it.each(gaps)("watch Seat with a valid viewer: %s", async gap => {
  const { w, step, split, go, point, watch, presses, trace } = await visit(gap, "right", "seat");
  step(445);
  go("left", watchPose(config, w.hands.head.p), 36);
  step();
  point("watch", 0.080, 18);
  point("watch", 0.018, 4);
  expect(w.ui.helpOpen).toBe(true);
  point("watch", 0.080, 4);
  step(37);
  point("leave", 0.068, 16);
  point("seat", 0.068, 10);
  point("seat", 0.018, 16);
  step(58);
  expect([watch().touching, w.tick - 1 - watch().touchingSince]).toEqual(["seat", 59]);
  expect(presses).toEqual([[504, "watch.help"]]);
  split();
  if (interrupted(gap)) {
    expect({ touching: watch().touching, presses }).toEqual({ touching: null, presses: [[504, "watch.help"]] });
    for (let i = 0; i < 75; i++) {
      step();
      expect(watch().touching).toBeNull();
    }
    point("seat", 0.068, 16);
    point("seat", 0.018, 16);
    step(58);
    expect([watch().touching, w.tick - 1 - watch().touchingSince]).toEqual(["seat", 59]);
    expect(presses).toEqual([[504, "watch.help"]]);
    step();
    trace("deliberate hold");
  }
  expect(presses).toEqual([[504, "watch.help"], [w.tick, "watch.seat"]]);
  expect(w.hands.left.tracked).toBe(true);
}, 60000);

const carries = [
  ...gaps.map(gap => ({ gap, side: "right" as const })),
  { gap: "no grip between ticks" as const, side: "left" as const },
  { gap: "active removed" as const, side: "left" as const },
];
it.each(carries)("closed right controller carrying glass: $gap on $side", async ({ gap, side }) => {
  const { w, step, split, go, presses, trace, buttons, head } = await visit(gap, side, "glass");
  const start = head.p;
  for (let i = 1; i <= 24; i++) {
    head.p = add(start, [0, 0, -.21 * i / 24]);
    step();
  }
  step(12);
  const id = "glass.You", glass = w.things.list.find(t => t.id === id)!;
  const shape = tablePort.shape(w, id)!;
  const target = graspPose("right", config, shape);
  // As in hands.glass-cash, approach from above and wrap the palm at the rim.
  const palm = toRoom(target, palmPointLocal("right"));
  const x = palm[0] - shape.p[0], z = palm[2] - shape.p[2], r = shape.radius / Math.hypot(x, z);
  target.p = wristFor(target.q, palmPointLocal("right"), add(shape.p, [x*r, shape.halfHeight, z*r]));
  go("right", { p: add(target.p, [0, .13, 0]), q: target.q }, 28);
  go("right", target, 18);
  step(24);
  expect(w.hands.right.holds).toBeNull();
  buttons.right[1].value = 1;
  step(15);
  expect([w.hands.right.holds, glass.heldBy]).toEqual([id, "right"]);
  const y = glass.p[1];
  go("right", { p: add(target.p, [0, .065, 0]), q: target.q }, 22);
  step(12);
  expect(glass.p[1]).toBeGreaterThan(y + .025);
  expect([w.hands.right.holds, glass.heldBy]).toEqual([id, "right"]);
  split();
  const mustDrop = interrupted(gap) && side === "right";
  const expected = mustDrop ? [null, null] : [id, "right"];
  expect([w.hands.right.holds, glass.heldBy]).toEqual(expected);
  for (let i = 0; i < 36; i++) {
    step();
    expect([w.hands.right.holds, glass.heldBy]).toEqual(expected);
  }
  if (mustDrop) expect(moreOf(w).right.awaitingOpen).toBe(true);
  trace("closed return");
  buttons.right[1].value = 0;
  step(24);
  expect(w.hands.right.holds).toBeNull();
  expect(!!moreOf(w).right.awaitingOpen).toBe(false);
  expect(presses).toEqual([]);
}, 60000);
