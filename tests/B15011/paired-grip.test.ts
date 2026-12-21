import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { HAND_SIDES, type FiveFingers, type HandSide, type Pose, type Quat, type Vec3 } from "../../src/core/world";
import { gripFor, skinPoints } from "../../src/hands/grips";
import { add, dist, qAxis, qConj, qMul, rot, toLocal } from "../../src/hands/math";
import { shownCurls } from "../../src/hands/skeleton";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { kindOf } from "../../src/scenes/table/kinds";
import { takeMateAlong } from "../../src/scenes/table/dice";
import { readTheList } from "../../src/sound/testing/listread";

// Independent signed distance from every skin sample to the actual oriented
// body, not the hands' singular thingInHand or the selected companion face.
const half = kindOf("die").size[0] / 2;
const depth = (hand: HandSide, wrist: Pose, curls: FiveFingers, die: Pose) => {
  let worst = -Infinity;
  for (let f = 0; f < 5; f++) for (const point of skinPoints(hand, f, curls[f], 0)) {
    const local = toLocal(die, add(wrist.p, rot(wrist.q, point.at)));
    const gaps = local.map(x => Math.abs(x) - half);
    const signed = Math.hypot(...gaps.map(x => Math.max(0, x))) + Math.min(0, Math.max(...gaps));
    worst = Math.max(worst, 1000 * (point.skin - signed));
  }
  return worst;
};

for (const hand of HAND_SIDES) for (const id of ["dice.0", "dice.1"]) {
  it("both dice from pickup through return: " + hand + " takes " + id, async () => {
    await readTheList();
    const { engine } = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
    const w = engine.world;
    while (w.tick < 2400 && w.game.pending?.actor !== "You") engine.step(1);
    expect(w.game.pending?.what).toBe("ante");
    const primary = w.things.list.find(t => t.id === id)!;
    const mate = w.things.list.find(t => t.kind === "die" && t.id !== id)!;
    const at: [number, number] = [primary.p[0], primary.p[2]];
    const source = scriptedHands(config, tablePort, createRandom(11), []);
    source.at(w.tick - 1, w);
    source.add([
      { do: "take", hand, thing: id }, { do: "look", hand }, { do: "wait", seconds: 1 },
      { do: "put", hand, at }, { do: "rest", hand },
    ]);
    engine.setSource(source);
    let held = 0, closed = 0, released = false, settle = 0, jitter = 0;
    let initial: Vec3 | undefined;
    const worst = [-Infinity, -Infinity];
    for (let i = 0; i < 1200; i++) {
      if (source.idle() && ++settle > 90) break;
      engine.step(1);
      const h = w.hands[hand];
      if (h.holds === null) {
        if (held) released = true;
        expect(primary.heldBy).toBeNull();
        expect(mate.heldBy).toBeNull();
        continue;
      }
      expect(released).toBe(false);
      expect([h.holds, primary.heldBy, mate.heldBy, mate.data.with]).toEqual([id, hand, hand, id]);
      held++;
      if (h.gripBlend === 1) closed++;
      const local = toLocal(primary, mate.p);
      initial ??= local;
      jitter = Math.max(jitter, dist(initial, local));
      expect(dist(primary.p, mate.p)).toBeCloseTo(0.017, 8);
      for (const [j, die] of [primary, mate].entries()) {
        const d = depth(hand, h.wrist, shownCurls(h.pinch, h.curl), die);
        expect(d, die.id + " tick " + w.tick).toBeLessThanOrEqual(config.hands.checks.skinDeepMm);
        worst[j] = Math.max(worst[j], d);
      }
    }
    expect(source.skipped).toEqual([]);
    expect(settle).toBeGreaterThan(90);
    expect(closed).toBeGreaterThanOrEqual(config.clock.tickHz);
    expect(jitter).toBeLessThan(1e-8);
    expect(released).toBe(true);
    expect(mate.data.with).toBeUndefined();
    expect(mate.data.besideFace).toBeUndefined();
    for (const die of [primary, mate]) expect([die.where, die.asleep]).toEqual(["table", true]);
    const rest = 1000 * Math.hypot(primary.p[0] - at[0], primary.p[2] - at[1]);
    expect(rest).toBeLessThanOrEqual(config.hands.checks.returnToleranceMm);
    console.log("B15011", JSON.stringify({ hand, id, held, closed, worst, jitter, rest }));
  }, 30000);
}

// Isolated pose test, not a substitute for the unmodified night above.
// Re-label the cube's faces in every equivalent turn of the closed grip.
it("all 24 cube turns per hand leave both bodies outside the fingers", () => {
  const { world } = startNight({ preset: "night.later", seed: 1987 }).engine;
  const wrist: Pose = { p: [0, 0, 0], q: [0, 0, 0, 1] };
  const up: Quat[] = [wrist.q, qAxis([1,0,0], Math.PI)];
  for (const a of [1, -1]) up.push(qAxis([1,0,0], a * Math.PI / 2), qAxis([0,0,1], a * Math.PI / 2));
  for (const side of HAND_SIDES) {
    const grip = gripFor(side, tablePort.shape(world, "dice.0")!);
    const turns = new Set<string>();
    for (const face of up) for (let i = 0; i < 4; i++) {
      const things = structuredClone(world.things);
      const a = things.list.find(t => t.id === "dice.0")!;
      const b = things.list.find(t => t.id === "dice.1")!;
      a.heldBy = side;
      a.where = "hand";
      a.p = [...grip.thingInHand.p];
      a.q = qMul(grip.thingInHand.q, qMul(face, qAxis([0,1,0], i * Math.PI / 2)));
      turns.add(rot(qConj(a.q), [1,2,3]).map(x => x.toFixed(5)).join());
      takeMateAlong(things, a.id, b, side, a.q);
      expect(b.heldBy).toBe(side);
      expect(dist(a.p, b.p)).toBeCloseTo(0.017, 8);
      for (const die of [a, b]) {
        const d = depth(side, wrist, grip.curl, die);
        expect(d).toBeLessThanOrEqual(config.hands.checks.skinDeepMm);
        expect(d).toBeGreaterThanOrEqual(0); // no floating companion
      }
    }
    expect(turns.size).toBe(24);
  }
});
