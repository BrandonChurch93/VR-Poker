// A playable hand can still twist the sleeve sideways between two good grips.
// Replay the desktop inputs, using the renderer's wrist history on every tick.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Pose, Vec3 } from "../src/core/world";
import { clearances } from "../src/hands/bench";
import { builtHandPose } from "../src/hands/built";
import { clamp, dist, dot, norm, qSafe, rot, sub } from "../src/hands/math";
import { armEnd, elbowFor, headLean, shoulderFor, SLEEVE, type ArmPose } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import visit from "./fixtures/two-tens-mouse.json";

const hz = config.clock.tickHz;
const deg = 180 / Math.PI;
const angle = (a: Vec3, b: Vec3) => deg * Math.acos(clamp(dot(norm(a), norm(b)), -1, 1));
// Continuation of the 1280 x 720 recording after the two stacks. Turn the
// fan to read, put it back, then turn it face out and release it to show.
const show = [
  [8606, "pointermove", 640, 700.9544067382812],
  [8646, "pointerdown", 640, 700.9544067382812],
  [8736, "keydown", "KeyF"], [8739, "keyup", "KeyF"],
  [8775, "keydown", "KeyF"], [8778, "keyup", "KeyF"],
  [8814, "keydown", "KeyF"], [8817, "keyup", "KeyF"],
  [8853, "pointermove", 640, 626.2085571289062],
  [8919, "pointerup", 640, 626.2085571289062],
  [9014, "pointermove", 856.8890991210938, 673.7612915039062],
];

beforeAll(async () => {
  await readTheList();
  expect([hz, config.clock.physicsSubsteps, SLEEVE.forearmM, SLEEVE.upperArmM,
    SLEEVE.elbowOwnSideM, SLEEVE.elbowBelowEyesM]).toEqual([60, 2, 0.26, 0.30, 0.02, 0.205]);
});

for (const watch of [false, true]) {
  it("keeps the right card arm in reach through the draw, lowering and show " + (watch ? "with the watch" : "without the watch"), () => {
    const n = startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false });
    const w = n.engine.world, v = gameViews["room.v1"], aspect = 1280 / 720;
    const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(v.aim, v.from), fovDegrees: eyesFovDegrees(config, aspect) });
    n.setSource(mouse);
    const input = [...visit, ...show];
    if (watch) {
      input.splice(input.findIndex(([tick]) => Number(tick) > 7493), 0, [7490, "keydown", "KeyW"], [7493, "keyup", "KeyW"]);
    }
    for (const [tick, type, x, y] of input) {
      const t = watch && tick === 7691 ? 7710 : Number(tick);
      if (type === "keydown" || type === "keyup") {
        mouse.push(t, { type: "key", code: String(x), down: type === "keydown" });
      } else {
        mouse.push(t, { type: "move", x: Number(x) / 640 - 1, y: 1 - Number(y) / 360 });
        if (type === "pointerdown") mouse.push(t, { type: "down" });
        else if (type === "pointerup") mouse.push(t, { type: "up" });
        else expect(type).toBe("pointermove");
      }
    }

    const actions: unknown[] = [], results: unknown[] = [], presses: unknown[] = [];
    const faults: Record<string, { tick: number; value: number }> = {};
    let prev: { t: number; dir: Vec3; p: Vec3; eye: Vec3 } | undefined;
    let fanHeld = false;
    const grips: number[] = [];
    while (w.tick < 10041) {
      n.engine.step(1);
      const t = w.tick;
      for (const name of w.hands.presses) presses.push([t, name]);
      for (const move of w.hands.moves) actions.push([t, move]);
      for (const event of w.game.happenings) {
        if (event.kind === "move_refused") results.push([t, event.kind]);
        if (event.kind === "cards_swapped" && event.seat === "You") results.push([t, event.kind, event.count]);
        if (event.kind === "hand_shown" && event.seat === "You") results.push([t, event.kind]);
        if (event.kind === "pot_pushed") results.push([t, event.kind, event.to]);
        if (event.kind === "hand_ended") results.push([t, event.kind, event.dollarsAfter.You]);
      }
      if ((w.hands.right.holds === "fan.You") !== fanHeld) {
        fanHeld = !fanHeld;
        grips.push(t);
      }
      // Stop before aiming for cash, not at the first frame the fan goes
      // down. The loose left card and the cash reach have their own paths.
      if (!(t >= 5770 && t < 7517) && !(t >= 8570 && t <= 9014)) continue;
      const part = t >= 8570 ? "show" : t >= 7299 ? "lower" : "draw";
      const limit = (name: string, value: number, bar: number, min = false) => {
        if (Number.isFinite(value) && (min ? value >= bar : value <= bar)) return;
        const key = part + " " + name, old = faults[key];
        if (!old || (min ? value < old.value : value > old.value)) faults[key] = { tick: t, value };
      };
      const lean = headLean(w);
      const arm = (pose: Pose): ArmPose => lean ? { ...pose, lean, withHead: true } : pose;
      const g = builtHandPose(w, "right").wrist;
      const wrist = arm({ p: g.p, q: qSafe(g.q) });
      const history = n.wristsBefore().map(row => arm(row.right));
      const reach = SLEEVE.forearmM + SLEEVE.upperArmM;
      const { elbow, middle } = armEnd("right", wrist, config, 0, reach, history);
      const dir = norm(sub(elbow, wrist.p)), eye = w.hands.head.p;
      const gaps = clearances(w);
      if (part === "show") limit("show wrist gap", dist(wrist.p, builtHandPose(w, "left").wrist.p), 0.2, true);
      limit("hands", gaps.hands, 0, true);
      limit("head", gaps.head, 0, true);
      limit("forearm length error", Math.abs(dist(elbow, wrist.p) - SLEEVE.forearmM), 1e-7);
      limit("upper arm length error", Math.abs(dist(middle, elbow) - SLEEVE.upperArmM), 1e-7);
      limit("reach", dist(wrist.p, shoulderFor("right", wrist)), reach);
      limit("own side", elbow[0], SLEEVE.elbowOwnSideM, true);
      limit("below eyes", eye[1] - elbow[1], SLEEVE.elbowBelowEyesM, true);
      limit("bend", angle(dir, rot(wrist.q, [0, 0, 1])), 75);
      limit("drawn lateral", Math.abs(Math.asin(clamp(dot(norm(rot(wrist.q, [1, 0, 0])), dir), -1, 1))) * deg, 25);
      limit("solved lateral", Math.abs(elbowFor("right", wrist).side) * deg, 25);
      if (prev && t === prev.t + 1) {
        limit("turn", angle(dir, prev.dir), 15);
        limit("speed", dist(wrist.p, prev.p) * hz, 2.2);
        limit("eye speed", dist(eye, prev.eye) * hz, 0.7);
      }
      prev = { t, dir, p: [...wrist.p], eye: [...eye] };
    }
    expect(presses).toEqual([[3716, "watch.help"], [3819, "watch.help"]]);
    expect(actions).toEqual([
      [3716, { do: "thing", name: "watch.help", man: null, happenedTick: 3715 }],
      [4263, { do: "push_stacks", stacks: 1 }], [5189, { do: "knock" }],
      [6509, { do: "cards_past_line", cards: [1, 3] }],
      [watch ? 7919 : 7918, { do: "push_stacks", stacks: 2 }], [watch ? 9012 : 9013, { do: "show" }],
    ]);
    expect(results).toEqual([
      [6509, "cards_swapped", 2], [watch ? 9012 : 9013, "hand_shown"],
      [watch ? 9903 : 9904, "pot_pushed", ["You"]], [10041, "hand_ended", 270],
    ]);
    expect(grips).toHaveLength(4);
    expect(grips[0]).toBeLessThan(5949);
    expect(grips[1]).toBe(7466);
    expect(grips[2]).toBeLessThan(8736);
    expect(grips[3]).toBeGreaterThan(8919);
    expect(grips).toEqual([5875, 7466, 8662, watch ? 8935 : 8936]);
    expect(faults).toEqual({});
  }, 120_000);
}
