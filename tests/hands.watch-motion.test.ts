// A correct tap alone did not catch the wrist folding back under the dial.
// Measure the two drawn arms, not just the solved endpoints or the button events.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Vec3 } from "../src/core/world";
import { clearances, underFelt } from "../src/hands/bench";
import { builtHandPose } from "../src/hands/built";
import { dist, dot, norm, qSafe, rot, sub } from "../src/hands/math";
import { armEnd, elbowFor, headLean, shoulderFor, SLEEVE, type ArmPose } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { handsTuning } from "../src/hands/tuning";
import { readTheList } from "../src/sound/testing/listread";

const hz = config.clock.tickHz;
const hold = Math.round(hz * handsTuning.watchHoldSeconds);
const deg = 180 / Math.PI;
const angle = (a: Vec3, b: Vec3) => deg * Math.acos(Math.min(1, Math.max(-1, dot(norm(a), norm(b)))));
const night = () => startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false });

beforeAll(async () => {
  await readTheList();
  expect([hz, hold, SLEEVE.forearmM, SLEEVE.upperArmM, SLEEVE.elbowOwnSideM, SLEEVE.elbowBelowEyesM]).toEqual([60, 60, 0.26, 0.30, 0.02, 0.205]);
});

function follow(n: ReturnType<typeof night>) {
  const w = n.engine.world;
  const events: [number, string][] = [];
  const last: Partial<Record<HandSide, { p: Vec3; dir: Vec3 }>> = {};
  const faults: Record<string, { tick: number; value: number }> = {};
  const limit = (name: string, value: number, bar: number, min = false) => {
    if (Number.isFinite(value) && (min ? value >= bar : value <= bar)) return;
    const prev = faults[name];
    if (!prev || (min ? value < prev.value : value > prev.value)) faults[name] = { tick: w.tick, value };
  };
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      for (const event of w.hands.presses) events.push([w.tick, event]);
      const lean = headLean(w);
      const arm = (wr: Pose): ArmPose => lean ? { ...wr, lean, withHead: true } : wr;
      const { hands, head } = clearances(w);
      const depth = underFelt(w, { port: tablePort });
      limit("hands", hands, 0, true);
      limit("head", head, 0, true);
      if (depth !== -Infinity) limit("felt", depth, 0);
      const history = n.wristsBefore();
      for (const side of ["left", "right"] as const) {
        const g = builtHandPose(w, side).wrist;
        const wrist = arm({ p: g.p, q: qSafe(g.q) });
        const before = history.map(row => arm(row[side]));
        const { elbow, middle } = armEnd(side, wrist, config, 0, SLEEVE.forearmM + SLEEVE.upperArmM, before);
        const solved = elbowFor(side, wrist);
        const dir = norm(sub(elbow, wrist.p));
        const x = norm(rot(wrist.q, [1, 0, 0]));
        const prev = last[side];
        // A recorded wrist is rounded to seven places. Its non-unit rotation
        // changes a world-space length by at most a fraction of a micrometre.
        limit(side + " forearm error", Math.abs(dist(elbow, wrist.p) - SLEEVE.forearmM), 1e-7);
        limit(side + " upper error", Math.abs(dist(elbow, middle) - SLEEVE.upperArmM), 1e-7);
        limit(side + " reach", dist(wrist.p, shoulderFor(side, wrist)), SLEEVE.forearmM + SLEEVE.upperArmM);
        limit(side + " own", (side === "left" ? -1 : 1) * elbow[0], SLEEVE.elbowOwnSideM, true);
        limit(side + " below eyes", w.hands.head.p[1] - elbow[1], SLEEVE.elbowBelowEyesM, true);
        limit(side + " bend", angle(dir, rot(wrist.q, [0, 0, 1])), 75);
        limit(side + " sideways", Math.abs(Math.asin(dot(x, dir))) * deg, 25);
        limit(side + " solved sideways", Math.abs(solved.side) * deg, 25);
        if (prev) {
          limit(side + " turn", angle(dir, prev.dir), 15);
          limit(side + " speed", hz * dist(prev.p, wrist.p), 2.2);
        }
        last[side] = { p: [...wrist.p], dir };
      }
    }
  };
  return { w, step, events, check: () => expect(faults).toEqual({}) };
}

function desktop() {
  const n = night();
  const aspect = 16 / 9;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  const run = follow(n);
  const key = (code: string, down: boolean) => mouse.push(run.w.tick, { type: "key", code, down });
  const tap = (code: string, gap: number) => {
    key(code, true);
    run.step(6);
    key(code, false);
    run.step(gap - 6);
  };
  // First four keys of the recorded 1280 x 720 desktop hand: W 3569,
  // H 3665, H 3771, W 3877. Include idle history on both sides.
  n.engine.step(3539);
  run.step(30);
  tap("KeyW", 96);
  tap("KeyH", 106);
  expect(run.w.ui.helpOpen).toBe(true);
  return { ...run, key, tap };
}

it("opens and closes Help on the original ticks, then lowers the watch without snapping the elbow", () => {
  const { w, events, tap, check } = desktop();
  tap("KeyH", 106);
  expect(w.ui.helpOpen).toBe(false);
  tap("KeyW", 78);
  expect(w.ui.watchUp).toBe(false);
  expect(events).toEqual([[3716, "watch.help"], [3819, "watch.help"]]);
  check();
});

for (const [code, item] of [["KeyR", "seat"], ["KeyL", "leave"]] as const) {
  it(item + ": withdraws from an early release and a canceled hold, then presses exactly once", () => {
    const { w, events, key, step, check } = desktop();
    key(code, true);
    step(11);
    key(code, false);
    step(105);
    const touch = () => {
      key(code, true);
      for (let i = 0; i < 120 && moreOf(w).watch.touching !== item; i++) step();
      expect(moreOf(w).watch.touching).toBe(item);
      return w.tick;
    };
    touch();
    step(hold - 1);
    key(code, false);
    step();
    expect(moreOf(w).watch.touching).toBeNull();
    step(85);
    expect(events).toEqual([[3716, "watch.help"]]);
    const at = touch();
    step(hold + 8);
    key(code, false);
    step(100);
    expect(events).toEqual([[3716, "watch.help"], [at + hold, "watch." + item]]);
    expect(w.game.view?.nightOver).toBe(item === "leave");
    check();
  });
}

it("the scripted player's reach to the dial and Leave also clears the watch on the way back", () => {
  const n = night();
  const source = scriptedHands(config, tablePort, n.engine.ctx.random, [
    { do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.2 },
    { do: "press", item: "leave", seconds: 1.3 }, { do: "rest", hand: "right" }, { do: "watch", up: false },
  ]);
  n.setSource(source);
  const { step, events, check } = follow(n);
  for (let i = 0; i < 650 && !source.idle(); i++) step();
  expect(source.idle()).toBe(true);
  expect(source.skipped).toEqual([]);
  expect(events.map(e => e[1])).toEqual(["watch.help", "watch.leave"]);
  check();
});
