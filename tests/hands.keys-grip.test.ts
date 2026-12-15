// THE CAR KEYS ARE HELD LEVEL: THE FINGERS LIE ON THEM AND THE THUMB CLOSES UNDER THEM (src/hands/grips.ts, FLAT_GRIPS.keys).
// The table knows the keys as a disc of 90 x 8 mm; the thing drawn is a ring with two keys on it, 80.7 x 60 mm and
// 5.4 mm thick at the most, off the disc's middle. The hold's outline is one box about the model (FLAT_GRIPS.keys.box),
// held here to both tiers of the model; the skin is measured here against the model's own parts too: five boxes (the
// ring, the two keys' heads, their shanks, their tips), held to both tiers as well.
// MEASURED before this (tools/lib/gate-hands.ts, the same seed): the keys were held in the generic "fist", whose
// skin stood 8.14 to 12.32 mm from them (it touched nothing), and the bench held a stand-in of 50 x 16 mm, not the
// table's own. MEASURED between the two, a hold between the two pads on the ring: the keys stood 50.8 degrees off the
// palm's level, were laid so, and the table sent them home (3 rows red in tests/hands.mouse-freeplace and
// hands.mouse-reach); that hold is not in the tree.
// Ticks are what is asserted; wall time is printed. A headset is UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { InputSource, Inputs, Vec3, World } from "../src/core/world";
import { depthInHeld, FLAT_GRIPS, flatBox, flatMidY, genericGripFor, gripFor, isFlatCore, skinPoints } from "../src/hands/grips";
import { readGlb } from "../src/faces/glb";
import { dist, qAxis, qConj, qMul, rot, sub } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { HAND, shownCurls, thumbChain } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { KINDS, plainRadius } from "../src/scenes/table/kinds";

const checks = config.hands.checks;
const BLEND_TICKS = Math.round(checks.blendInSeconds * config.clock.tickHz);
/** The model's own parts, each a box in the keys' own frame [middle, half sizes]: the ring, the two keys' heads, their shanks, their tips. */
const boxes: [Vec3, Vec3][] = [
  [[-0.01715, -0.00135, 0.001], [0.01315, 0.00265, 0.0155]],
  [[0.0008, -0.0018, -0.0217], [0.0115, 0.0014, 0.0072]],
  [[0.0009, -0.002, 0.0238], [0.0116, 0.0014, 0.0073]],
  [[0.015, -0.0013, 0], [0.019, 0.0027, 0.0179]],
  [[0.0422, -0.00075, -0.0012], [0.0082, 0.00195, 0.0061]],
];
const PARTS = ["the ring", "a key's head", "the other key's head", "the shanks", "the tips"];
/** How far a point is outside one box (below 0: inside), metres. */
const outsideOne = (p: Vec3, [at, h]: [Vec3, Vec3]) => {
  const d = [0, 1, 2].map((k) => Math.abs(p[k]! - at[k]!) - h[k]!);
  return Math.hypot(...d.map((v) => Math.max(v, 0))) + Math.min(Math.max(...d), 0);
};
/** How far a point is outside the nearest of the boxes (below 0: inside one), metres, by the largest of the three ways. */
const outside = (p: Vec3) => Math.min(...boxes.map(([at, h]) => Math.max(Math.abs(p[0] - at[0]) - h[0], Math.abs(p[1] - at[1]) - h[1], Math.abs(p[2] - at[2]) - h[2])));
const tableShape = () => ({ id: "x", kind: "keys", p: [0, 0, 0] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number], radius: plainRadius(KINDS.keys!), halfHeight: KINDS.keys!.size[1] / 2, flat: false, where: "table" });

describe("the car keys' boxes are the model's own outline (public/models/table/table_props.{rough,film}.glb, node table.thing.car-keys)", () => {
  const own = FLAT_GRIPS.keys!.box!;
  for (const tier of ["rough", "film"])
    it(`${tier}: every point of every triangle of the model is inside the five boxes, and the boxes together are no larger than the model by more than 0.3 mm`, () => {
      expect(boxes.length).toBe(5);
      const part = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`))).parts.get("table.thing.car-keys")!;
      expect(part.translation).toEqual([0, 0, 0]);
      expect(part.rotation).toEqual([0, 0, 0, 1]);
      expect(part.scale).toEqual([1, 1, 1]);
      let worst = -Infinity;
      let points = 0;
      const low: Vec3 = [Infinity, Infinity, Infinity];
      const high: Vec3 = [-Infinity, -Infinity, -Infinity];
      for (const prim of part.primitives) {
        const at = (i: number): Vec3 => [prim.positions[i * 3]!, prim.positions[i * 3 + 1]!, prim.positions[i * 3 + 2]!];
        for (let t = 0; t + 2 < prim.indices.length; t += 3) {
          const [a, b, c] = [at(prim.indices[t]!), at(prim.indices[t + 1]!), at(prim.indices[t + 2]!)];
          for (let u = 0; u <= 4; u++)
            for (let v = 0; u + v <= 4; v++) {
              const p = [0, 1, 2].map((k) => a[k]! + ((b[k]! - a[k]!) * u) / 4 + ((c[k]! - a[k]!) * v) / 4) as Vec3;
              worst = Math.max(worst, outside(p));
              points++;
              for (let k = 0; k < 3; k++) {
                low[k] = Math.min(low[k]!, p[k]!);
                high[k] = Math.max(high[k]!, p[k]!);
              }
            }
        }
      }
      const boxLow = [0, 1, 2].map((k) => Math.min(...boxes.map(([at, h]) => at[k]! - h[k]!)));
      const boxHigh = [0, 1, 2].map((k) => Math.max(...boxes.map(([at, h]) => at[k]! + h[k]!)));
      console.log(
        `MEASURED the car keys' model, ${tier}: ${points} points on its triangles; the farthest outside the five boxes ${(worst * 1000).toFixed(3)} mm; the model x ${(low[0] * 1000).toFixed(1)} to ${(high[0] * 1000).toFixed(1)}, y ${(low[1] * 1000).toFixed(1)} to ${(high[1] * 1000).toFixed(1)}, z ${(low[2] * 1000).toFixed(1)} to ${(high[2] * 1000).toFixed(1)} mm; the boxes x ${(boxLow[0]! * 1000).toFixed(1)} to ${(boxHigh[0]! * 1000).toFixed(1)}, y ${(boxLow[1]! * 1000).toFixed(1)} to ${(boxHigh[1]! * 1000).toFixed(1)}, z ${(boxLow[2]! * 1000).toFixed(1)} to ${(boxHigh[2]! * 1000).toFixed(1)} mm; the hold's one box x ${(-own.half[0] * 1000).toFixed(1)} to ${(own.half[0] * 1000).toFixed(1)}, y ${((own.midY - own.half[1]) * 1000).toFixed(1)} to ${((own.midY + own.half[1]) * 1000).toFixed(1)}, z ${(-own.half[2] * 1000).toFixed(1)} to ${(own.half[2] * 1000).toFixed(1)} mm`,
      );
      expect(points).toBeGreaterThan(1000);
      // nothing of the model is outside the boxes
      expect(worst * 1000).toBeLessThanOrEqual(0.05);
      // and the boxes together are the model's size
      for (let k = 0; k < 3; k++) {
        expect(Math.abs(boxLow[k]! - low[k]!) * 1000).toBeLessThanOrEqual(0.3);
        expect(Math.abs(boxHigh[k]! - high[k]!) * 1000).toBeLessThanOrEqual(0.3);
      }
      // the hold's one box: as thick as the model, where the model is (to 0.3 mm each face); as long as the model
      // (to 0.3 mm each end); and as wide either way as the model's farther reach, so that it holds the model at
      // the grip's turn and at the half turn about its own up
      expect(Math.abs(own.midY - own.half[1] - low[1]) * 1000).toBeLessThanOrEqual(0.3);
      expect(Math.abs(own.midY + own.half[1] - high[1]) * 1000).toBeLessThanOrEqual(0.3);
      expect(Math.abs(own.half[2] - Math.max(-low[2], high[2])) * 1000).toBeLessThanOrEqual(0.3);
      expect(Math.abs(own.half[0] - Math.max(-low[0], high[0])) * 1000).toBeLessThanOrEqual(0.3);
    });
});

/** How far the skin of one finger is in the nearest of the model's parts (0 or less: clear of all), metres, the keys at `q` and `p` in the hand's frame; and which part. */
const inModel = (side: "right" | "left", finger: number, curl: number, p: Vec3, q: [number, number, number, number]) => {
  const back = qConj(q);
  let deep = -Infinity, part = "";
  for (const pnt of skinPoints(side, finger, curl, 0)) {
    const d = rot(back, sub(pnt.at, p)) as Vec3;
    boxes.forEach((b, i) => {
      const v = pnt.skin - outsideOne(d, b);
      if (v > deep) (deep = v), (part = PARTS[i]!);
    });
  }
  return { deep, part };
};

describe("the car keys' own grip", () => {
  it('each hand: the grip is the core grip "car keys" and no generic one; the keys lie level under the fingers; and at both turns they come to in the hand (they are not turned over) the thumb\'s skin is within 2.5 mm under a part of the model, the forefinger\'s and the middle finger\'s within 2 mm over one, and no skin is in any part', () => {
    for (const side of ["right", "left"] as const) {
      const shape = tableShape();
      expect(isFlatCore(shape)).toBe(true);
      const grip = gripFor(side, shape);
      expect(grip.core).toBe("car keys");
      // still named for the whole hand (the catch is the palm's), as the generic grip before it
      expect(grip.name).toBe("fist");
      expect(genericGripFor(side, shape).name).toBe("fist");
      // taken and laid straight under their place in the hold
      expect(grip.takeAt![0]).toBe(grip.thingInHand.p[0]);
      expect(grip.takeAt![2]).toBe(grip.thingInHand.p[2]);
      expect(grip.takeAt![1]).toBeLessThan(grip.thingInHand.p[1]);
      // level: the keys' own up is the hand's
      const up = rot(grip.thingInHand.q, [0, 1, 0]);
      expect(up[1]).toBeGreaterThan(0.999999);
      // the thumb's seat is on the under face of the hold's box
      expect(Math.abs(grip.thumbSeat[1] - (grip.thingInHand.p[1] + flatMidY(shape) - flatBox(shape)[1])) * 1000).toBeLessThanOrEqual(1e-6);
      for (const [turn, q] of [["the grip's turn", grip.thingInHand.q], ["the half turn", qMul(grip.thingInHand.q, qAxis([0, 1, 0], Math.PI))]] as const) {
        const at = [0, 1, 2, 3, 4].map((f) => inModel(side, f, grip.curl[f]!, grip.thingInHand.p, q));
        console.log(`MEASURED the car keys in the ${side} hand, ${turn}: the skin from the model's nearest part, mm (above 0: in it): ${at.map((a, f) => `${["thumb", "forefinger", "middle", "ring", "little"][f]} ${(a.deep * 1000).toFixed(2)} (${a.part})`).join("; ")}`);
        for (const a of at) expect(a.deep * 1000).toBeLessThanOrEqual(0.05);
        expect(at[0]!.deep * 1000).toBeGreaterThanOrEqual(-2.5);
        expect(at[1]!.deep * 1000).toBeGreaterThanOrEqual(-2);
        expect(at[2]!.deep * 1000).toBeGreaterThanOrEqual(-2);
        // the thumb is under the part it is by and the two fingers over theirs
        const tip = rot(qConj(q), sub(thumbChain(side, grip.curl[0])[3]!, grip.thingInHand.p));
        expect(tip[1]).toBeLessThan(flatMidY(shape) - flatBox(shape)[1] + 1e-6);
      }
    }
  });
});

const nightKeys = (side: "right" | "left") => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      return (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
    },
  } as unknown as InputSource);
  night.engine.step(150);
  const keys = world.things.list.find((t) => t.kind === "keys" && t.where === "table")!;
  const lay: Vec3 = [keys.p[0], keys.p[1], keys.p[2]];
  hands.add([
    { do: "take", hand: side, thing: keys.id },
    { do: "look", hand: side },
    { do: "wait", seconds: 1 },
    { do: "rest", hand: side },
  ]);
  const seen = { id: keys.id, held: 0, deepest: -Infinity, deepestInModel: -Infinity, cores: new Set<string>(), blendTicks: 0, grabbedAt: -1, movedBeforeM: 0, thumbFromSeatM: 0, holdTicks: 0, leastUp: 1, leastUpHigh: 1, highTicks: 0, skipped: [] as string[] };
  for (let i = 0; i < 600; i++) {
    night.engine.step(1);
    const h = world.hands[side];
    const t = world.things.list.find((x) => x.id === keys.id)!;
    if (h.holds !== keys.id) {
      if (seen.held === 0) seen.movedBeforeM = Math.max(seen.movedBeforeM, dist(t.p as Vec3, lay));
      continue;
    }
    const shape = tablePort.shape(world, keys.id);
    const m = moreOf(world)[side];
    if (!shape || !m.thingInHand) continue;
    seen.held++;
    const grip = gripFor(side, shape);
    seen.cores.add(grip.core ?? `generic ${h.grip}`);
    if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
    if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
    const curl = shownCurls(h.pinch, h.curl);
    seen.deepest = Math.max(seen.deepest, depthInHeld(side, curl, m.thingInHand, shape, m.wrapped === true, m.around ?? 0));
    // against the model's own parts, where the keys are in the hand on this tick
    for (let f = 0; f < 5; f++) seen.deepestInModel = Math.max(seen.deepestInModel, inModel(side, f, curl[f]!, m.thingInHand.p, m.thingInHand.q).deep);
    // the keys' own up against the hand's: they are not turned over in the fingers
    seen.leastUp = Math.min(seen.leastUp, rot(m.thingInHand.q, [0, 1, 0])[1]!);
    // (in its place in the hold, not lying low under the hand: there it is level in the room)
    if (h.gripBlend >= 1 && dist(m.thingInHand.p, grip.thingInHand.p) < 1e-6) {
      seen.highTicks++;
      seen.leastUpHigh = Math.min(seen.leastUpHigh, rot(m.thingInHand.q, [0, 1, 0])[1]!);
    }
    // the thumb's skin from its seat on the under face of the hold's box, in the hand's frame, on every tick the keys are in their place in the hold
    if (h.gripBlend >= 1 && dist(m.thingInHand.p, grip.thingInHand.p) < 1e-6) {
      seen.holdTicks++;
      seen.thumbFromSeatM = Math.max(seen.thumbFromSeatM, Math.max(0, dist(thumbChain(side, curl[0])[3]!, grip.thumbSeat) - HAND.tipRadius));
    }
  }
  seen.skipped = [...(hands as unknown as { skipped: string[] }).skipped];
  return seen;
};

describe("the page's own night: the car keys taken off the felt by the scripted hands are held level in their own grip", () => {
  for (const side of ["right", "left"] as const)
    it(`night.later, seed 1987, the ${side} hand: a scripted take, a look, a second's hold and the rest hold the keys in the grip "car keys", not pushed first, and at every tick they are held the skin is no deeper in the hold's box nor in the model's own parts than hands.checks.skinDeepMm, the way in too, and they lie level in the hand`, () => {
      const seen = nightKeys(side);
      console.log(
        `MEASURED the page's night (night.later, seed 1987), the car keys, the ${side} hand: held ${seen.id} for ${seen.held} of 600 ticks in the grip ${[...seen.cores].join(", ")}; skin deepest ${(seen.deepest * 1000).toFixed(2)} mm in the hold's box and ${(seen.deepestInModel * 1000).toFixed(2)} mm in the model's own parts (hands.checks.skinDeepMm ${checks.skinDeepMm}); the keys' up off the hand's at most ${((Math.acos(Math.min(1, seen.leastUpHigh)) * 180) / Math.PI).toFixed(2)} degrees over the ${seen.highTicks} ticks in their place in the hold and ${((Math.acos(Math.min(1, seen.leastUp)) * 180) / Math.PI).toFixed(2)} at the most (lying low under the hand they are level in the room); the grip in ${seen.blendTicks} ticks (${BLEND_TICKS} allowed); the thumb's skin at most ${(seen.thumbFromSeatM * 1000).toFixed(2)} mm from its seat over ${seen.holdTicks} ticks of the hold (hands.checks.thumbSeatMm ${checks.thumbSeatMm}); moved ${(seen.movedBeforeM * 1000).toFixed(2)} mm before they were held`,
      );
      expect(seen.skipped).toEqual([]);
      expect(seen.held).toBeGreaterThanOrEqual(480);
      expect([...seen.cores]).toEqual(["car keys"]);
      expect(seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
      expect(seen.deepestInModel * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
      // level in the hand at every tick they are in their place in the hold (within 1 degree), and never turned over
      expect(seen.highTicks).toBeGreaterThanOrEqual(300);
      expect(seen.leastUpHigh).toBeGreaterThanOrEqual(Math.cos(Math.PI / 180));
      expect(seen.leastUp).toBeGreaterThanOrEqual(Math.cos((30 * Math.PI) / 180));
      expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
      expect(seen.holdTicks).toBeGreaterThanOrEqual(400);
      expect(seen.thumbFromSeatM * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
      expect(seen.movedBeforeM).toBeLessThanOrEqual(0.001);
    }, 120000);
});
