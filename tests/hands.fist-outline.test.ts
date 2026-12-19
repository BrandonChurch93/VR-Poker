// THE GENERIC FIST HOLDS A THING BY ITS OWN OUTLINE (src/hands/grips.ts, fistOn; kit/03-METHOD.md, The hands:
// "hands.genericGrips with the thing held firmly and nothing passing through").
// MEASURED before this on the hands' bench (the made-up player takes each thing, looks at it, holds it a second and
// puts it down; the whole skin of the five fingers against the thing's own box or round, the table's size of it):
// the ashtray 19.61 mm in it, the cigar box 29.61, the peanut bowl 27.57, the beer case 104.00, the ball 11.83, the
// camera 37.45, the boombox 91.74, the hairspray 26.23, the firecrackers 11.76, the extinguisher 63.82, the clippers
// 26.93, the tonic 31.70; and the engine's own measure of each (five fingertips against a ball of 40 mm at the most)
// read -0.01 to -0.09: clear.
// This file measures the skin by its own reckoning of each kind's outline, not by the engine's.
// What it does not say: that the hand has hold of a thing wider than it can close round. On the cigar box, the beer
// case, the boombox the fingers lie on the top and the thumb beside them; nothing passes through, and that is all.
// Ticks are what is asserted; wall time is not read. A headset is UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { InputSource, Inputs, Quat, Vec3, World } from "../src/core/world";
import { handsBench, skinDepth, thumbFromSeat } from "../src/hands/bench";
import { fistOn, genericGripFor, gripFor, isFistOutlined, skinPoints } from "../src/hands/grips";
import { qAxis, qConj, qMul, rot, sub } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { HAND, shownCurls, thumbChain } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { KINDS, plainRadius, type Kind } from "../src/scenes/table/kinds";
import { extinguisherSkin } from "./helpers/extinguisher-skin";

const checks = config.hands.checks;
const BLEND_TICKS = Math.round(checks.blendInSeconds * config.clock.tickHz);
type Side = "right" | "left";
const SIDES: Side[] = ["right", "left"];
const FINGERS = ["thumb", "forefinger", "middle", "ring", "little"];

/** The kind's size as the table's port gives it to the hands (src/hands/table-port.ts, shapeOf). */
const shapeOf = (kind: string) => {
  const k = KINDS[kind]!;
  return {
    id: "x",
    kind,
    p: [0, 0, 0] as Vec3,
    q: [0, 0, 0, 1] as Quat,
    radius: plainRadius(k),
    halfHeight: k.flat ? Math.min(k.size[1] / 2, 0.004) : k.size[1] / 2,
    flat: k.flat,
    where: "table",
    ...(!k.flat && k.shape === "box" && k.size[0] !== k.size[2] ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] as Vec3 } : {}),
  };
};
/**
 * How far a point, in the kind's own frame, is outside the kind's own outline (below 0: inside): a box of its three
 * sizes, or a round of its across and its height. This file's own reckoning.
 * (A round's across is the lesser of its across and its deep, as the table's port reads it (plainRadius). The
 * kinds of the fist that are round are as deep as across; the roll, 66 x 54 x 54 mm, is read as a round of 54, which
 * is the reading its own grip holds it by.)
 */
const outside = (k: Kind, d: Vec3): number => {
  if (k.shape === "box") {
    const q = [Math.abs(d[0]) - k.size[0] / 2, Math.abs(d[1]) - k.size[1] / 2, Math.abs(d[2]) - k.size[2] / 2];
    return Math.hypot(Math.max(q[0]!, 0), Math.max(q[1]!, 0), Math.max(q[2]!, 0)) + Math.min(Math.max(q[0]!, q[1]!, q[2]!), 0);
  }
  const dr = Math.hypot(d[0], d[2]) - plainRadius(k), dy = Math.abs(d[1]) - k.size[1] / 2;
  return Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0);
};
/** How deep the skin of the five fingers, the whole length of each, is in the kind's outline held at `p`, `q` in the hand's frame, metres (0 or less: clear), and which finger is deepest. */
const skinIn = (k: Kind, side: Side, curl: readonly number[], p: Vec3, q: Quat) => {
  const back = qConj(q);
  let deep = -Infinity, finger = 0;
  for (let f = 0; f <= 4; f++)
    for (const pnt of skinPoints(side, f, curl[f]!, 0)) {
      const v = pnt.skin - outside(k, rot(back, sub(pnt.at, p)) as Vec3);
      if (v > deep) (deep = v), (finger = f);
    }
  return { deep, finger };
};
/** How far the pad of the thumb's tip is from the kind's outline, metres. */
const thumbOff = (k: Kind, side: Side, curl: number, p: Vec3, q: Quat) => outside(k, rot(qConj(q), sub(thumbChain(side, curl)[3]!, p)) as Vec3) - HAND.tipRadius;

/** The kinds of the table the generic fist holds: not flat, no grip of their own, taken by the whole hand. */
const FIST = Object.keys(KINDS)
  .filter((kind) => !KINDS[kind]!.flat && gripFor("right", shapeOf(kind)).core === undefined && gripFor("right", shapeOf(kind)).name === "fist")
  .sort();
/** The kinds a whole-hand core grip goes round: the generic fist takes them where the hand comes to them the other way (from above). */
const WRAPPED = ["beer_bottle", "glass", "roll", "whiskey_bottle"];

describe("the generic fist: which things it holds", () => {
  // (the peanut bowl was the twelfth until Dec 16, 2026: it is held by its rim now, a hold of its own, the lead's B8045; tests/hands.bowl-rim.test.ts)
  it("eleven kinds of the table are held in the generic fist, and every one of them by its own outline", () => {
    expect(FIST).toEqual(["ashtray", "ball", "beer_case", "boombox", "camera", "cigar_box", "clippers", "extinguisher", "firecrackers", "hairspray", "tonic"]);
    for (const kind of [...FIST, ...WRAPPED]) expect(isFistOutlined(shapeOf(kind))).toBe(true);
    // a box whose across and deep differ is held by its box; every other by its round, which is the kind's own
    for (const kind of FIST) {
      const k = KINDS[kind]!;
      if (k.shape === "box") expect(shapeOf(kind).boxHalf ?? [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2]).toEqual([k.size[0] / 2, k.size[1] / 2, k.size[2] / 2]);
      else expect(k.size[0]).toBe(k.size[2]);
    }
  });
  it("no call in src flags the fist as a stand-in, and the engine places and closes the fist by fistOn", () => {
    const grips = readFileSync("src/hands/grips.ts", "utf8");
    expect(grips).not.toMatch(/standIn\("hands\.grip\.fist"\)/);
    const system = readFileSync("src/hands/system.ts", "utf8");
    expect(system).toMatch(/fistOf\(side, heldShape, from\.q\)/);
    expect(system).toMatch(/const on = fistOn\(side, shape, q\);/);
  });
});

describe("the generic fist on the hands' bench: taken, looked at, held a second and put down", () => {
  for (const kind of FIST)
    it(`${kind}: at every tick it is held, each hand, the whole skin of the fingers is out of its own outline to 0.1 mm; the thumb's pad is within hands.checks.thumbSeatMm of it; the grip is in within the blend's ticks; it is laid where it was aimed`, () => {
      const k = KINDS[kind]!;
      const tank = kind === "extinguisher" ? extinguisherSkin(false) : null;
      for (const side of SIDES) {
        const bench = handsBench({ seed: 11 });
        const sign = side === "right" ? 1 : -1;
        const thing = bench.table.put(bench.world, kind, sign * 0.2, 0.3);
        const aim: [number, number] = [sign * 0.05, 0.2];
        const script: ScriptStep[] = [
          { do: "take", hand: side, thing: thing.id },
          { do: "look", hand: side },
          { do: "wait", seconds: 1 },
          { do: "put", hand: side, at: aim },
          { do: "rest", hand: side },
        ];
        const source = scriptedHands(config, bench.table.port, createRandom(11), script);
        bench.engine.setSource(source);
        const seen = { held: 0, deepest: -Infinity, finger: 0, engine: -Infinity, apart: 0, thumb: 0, seat: 0, blendTicks: 0, grabbedAt: -1, names: new Set<string>() };
        let ticks = 0;
        while (!source.idle() && ticks < 3000) {
          const w = bench.tick();
          ticks++;
          const h = w.hands[side];
          const m = moreOf(w)[side];
          if (h.holds === null || !m.thingInHand) continue;
          seen.held++;
          seen.names.add(`${h.grip}${gripFor(side, bench.table.port.shape(w, h.holds)!).core ?? ""}`);
          if (seen.grabbedAt < 0) seen.grabbedAt = w.tick;
          if (h.gripBlend < 1) seen.blendTicks = w.tick - seen.grabbedAt + 1;
          const curls = shownCurls(h.pinch, h.curl);
          const contact = tank?.(side,curls,m.thingInHand);
          const mine = contact ? {deep:contact.deepest, finger:contact.pads.findIndex(p=>-p.gap===contact.deepest)}
            : skinIn(k, side, curls, m.thingInHand.p, m.thingInHand.q);
          if (mine.deep > seen.deepest) (seen.deepest = mine.deep), (seen.finger = mine.finger);
          const engine = skinDepth(w, side, bench.table);
          seen.engine = Math.max(seen.engine, engine);
          seen.apart = Math.max(seen.apart, Math.abs(engine - mine.deep));
          if (h.gripBlend >= 1) {
            // Measure the tip itself, not the closest point along the thumb.
            seen.thumb = Math.max(seen.thumb, contact ? contact.pads[0]!.tipGap : thumbOff(k, side, h.curl[0], m.thingInHand.p, m.thingInHand.q));
            if (contact) {
              const thumb = contact.pads[0]!, finger = contact.pads[2]!;
              expect(Math.max(thumb.lever,finger.lever)).toBeLessThanOrEqual(.001);
              expect(thumb.n.dot(finger.n)).toBeLessThan(-.5);
            }
            seen.seat = Math.max(seen.seat, thumbFromSeat(w, side, bench.table) ?? 0);
          }
        }
        for (let i = 0; i < 30; i++) bench.tick();
        const t = bench.world.things.list.find((x) => x.id === thing.id)!;
        const rest = Math.hypot(t.p[0] - aim[0], t.p[2] - aim[1]);
        console.log(
          `MEASURED the generic fist on the bench, ${kind} (${k.shape}, ${k.size.map((v) => (v * 1000).toFixed(0)).join(" x ")} mm), the ${side} hand: held ${seen.held} of ${ticks} ticks; the skin deepest in its own outline ${(seen.deepest * 1000).toFixed(2)} mm (the ${FINGERS[seen.finger]}; above 0: in it; hands.checks gives ${checks.skinDeepMm}), the engine's own measure ${(seen.engine * 1000).toFixed(2)} mm, the two at most ${(seen.apart * 1000).toFixed(3)} mm apart on a tick; the thumb's pad at most ${(seen.thumb * 1000).toFixed(2)} mm off the outline (${checks.thumbSeatMm} given), ${(seen.seat * 1000).toFixed(2)} mm from its seat by the bench; the grip in over ${seen.blendTicks} ticks of ${BLEND_TICKS}; at rest on the ${t.where} ${(rest * 1000).toFixed(2)} mm from the aim`,
        );
        expect(source.skipped).toEqual([]);
        expect([...seen.names]).toEqual(["fist"]);
        expect(seen.held).toBeGreaterThanOrEqual(120);
        // nothing passes through: the whole skin, at every tick, the way in too
        expect(seen.deepest * 1000).toBeLessThanOrEqual(0.1);
        // the engine's own measure is this one, to 0.01 mm
        expect(seen.apart * 1000).toBeLessThanOrEqual(0.01);
        expect(seen.thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.seat * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
        expect(t.where).toBe("table");
        expect(rest * 1000).toBeLessThanOrEqual(1);
      }
    });
});

const TILTS: [string, Quat, boolean][] = [
  ["level", [0, 0, 0, 1], true],
  ["0.15 rad about the hand's x, fingers up", qAxis([1, 0, 0], -0.15), true],
  ["0.15 rad about x, fingers down", qAxis([1, 0, 0], 0.15), true],
  ["0.15 rad about z, one way", qAxis([0, 0, 1], -0.15), true],
  ["0.15 rad about z, the other", qAxis([0, 0, 1], 0.15), true],
  ["0.4 rad about x", qAxis([1, 0, 0], -0.4), false],
  ["0.4 rad about z, one way", qAxis([0, 0, 1], -0.4), false],
  ["0.4 rad about z, the other", qAxis([0, 0, 1], 0.4), false],
];
describe("the generic fist at the turn a thing is taken at", () => {
  for (const kind of [...FIST, ...WRAPPED])
    it(`${kind}: at twelve turns about its own up and eight tilts of the hand over it, each hand, no skin of a finger is in its outline at the hold; at the tilts of 0.15 radians and less the thumb's pad is within hands.checks.thumbSeatMm of it`, () => {
      const k = KINDS[kind]!;
      const shape = shapeOf(kind);
      const worst = { deep: -Infinity, near: 0, nearAt: "", far: 0, farAt: "" };
      for (const side of SIDES)
        for (const [name, tilt, near] of TILTS)
          for (let yaw = 0; yaw < 360; yaw += 30) {
            const q = qMul(tilt, qAxis([0, 1, 0], (yaw * Math.PI) / 180));
            const on = fistOn(side, shape, q);
            expect(on.thingInHand.q).toEqual(q);
            const deep = skinIn(k, side, on.curl, on.thingInHand.p, q).deep;
            const off = thumbOff(k, side, on.curl[0], on.thingInHand.p, q);
            worst.deep = Math.max(worst.deep, deep);
            if (near && off > worst.near) (worst.near = off), (worst.nearAt = `${side}, ${name}, ${yaw} degrees`);
            if (!near && off > worst.far) (worst.far = off), (worst.farAt = `${side}, ${name}, ${yaw} degrees`);
            expect(deep * 1000).toBeLessThanOrEqual(0.001);
            if (near) expect(off * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
          }
      console.log(
        `MEASURED the generic fist by turn, ${kind}: 192 holds; the skin deepest in the outline ${(worst.deep * 1000).toFixed(3)} mm (0 or less: clear); the thumb's pad farthest off it at tilts of 0.15 rad and less ${(worst.near * 1000).toFixed(2)} mm (${worst.nearAt}), at 0.4 rad ${(worst.far * 1000).toFixed(2)} mm (${worst.farAt}; not asserted)`,
      );
    });
  it("the grip the reaching hands read (genericGripFor) is the fist at the turn of a thing that stands under a hand come from above: the same place and curls", () => {
    for (const kind of FIST)
      for (const side of SIDES) {
        const grip = genericGripFor(side, shapeOf(kind));
        const on = kind === "extinguisher" ? gripFor(side,shapeOf(kind)) : fistOn(side, shapeOf(kind), qAxis([1, 0, 0], -0.15));
        expect(grip.core).toBeUndefined();
        expect(grip.name).toBe("fist");
        expect(grip.thingInHand.p).toEqual(on.thingInHand.p);
        expect(grip.curl).toEqual(on.curl);
        if (kind === "extinguisher") {
          // This grip targets the lever, not the top of the enclosing round.
          // Keep the same bounds and the generic round's 192 turn checks.
          expect(shapeOf(kind).radius).toBe(.065);
          expect(shapeOf(kind).halfHeight).toBe(.19);
          const contact = extinguisherSkin(false)(side,grip.curl,grip.thingInHand);
          expect(contact.deepest).toBeLessThanOrEqual(.0001);
          expect(Math.max(contact.pads[0]!.lever,contact.pads[2]!.lever)).toBeLessThanOrEqual(.001);
          expect(contact.pads[0]!.n.dot(contact.pads[2]!.n)).toBeLessThan(-.5);
          expect(contact.pads[1]!.lever).toBeGreaterThan(.004);
        }
      }
  });
});

/** The page's own night: one of the table's own things taken off the felt by the scripted hands. */
const nightTake = (kind: string, side: Side) => {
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
  const thing = world.things.list.find((t) => t.kind === kind && t.where === "table")!;
  const k = KINDS[kind]!;
  hands.add([
    { do: "take", hand: side, thing: thing.id },
    { do: "look", hand: side },
    { do: "wait", seconds: 1 },
    { do: "rest", hand: side },
  ]);
  const seen = { id: thing.id, held: 0, deepest: -Infinity, engine: -Infinity, thumb: 0, blendTicks: 0, grabbedAt: -1, names: new Set<string>(), skipped: [] as string[] };
  for (let i = 0; i < 400; i++) {
    night.engine.step(1);
    const h = world.hands[side];
    const m = moreOf(world)[side];
    if (h.holds !== thing.id || !m.thingInHand) continue;
    const shape = tablePort.shape(world, thing.id)!;
    seen.held++;
    seen.names.add(`${h.grip}${gripFor(side, shape).core ?? ""}`);
    if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
    if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
    const curl = shownCurls(h.pinch, h.curl);
    seen.deepest = Math.max(seen.deepest, skinIn(k, side, curl, m.thingInHand.p, m.thingInHand.q).deep);
    if (h.gripBlend >= 1) seen.thumb = Math.max(seen.thumb, thumbOff(k, side, h.curl[0], m.thingInHand.p, m.thingInHand.q));
  }
  seen.skipped = [...(hands as unknown as { skipped: string[] }).skipped];
  return seen;
};
describe("the page's own night: the table's own things the generic fist holds", () => {
  for (const kind of ["ashtray", "cigar_box", "beer_case"])
    it(`night.later, seed 1987, the table's own ${kind}: a scripted take, a look and a second's hold, each hand: in the fist, the whole skin out of its own outline to 0.1 mm at every tick it is held, the thumb's pad within hands.checks.thumbSeatMm of it, the grip in within the blend's ticks`, () => {
      for (const side of SIDES) {
        const seen = nightTake(kind, side);
        console.log(
          `MEASURED the page's night (night.later, seed 1987), ${seen.id}, the ${side} hand: held ${seen.held} of 400 ticks in the grip ${[...seen.names].join(", ")}; the skin deepest in its own outline ${(seen.deepest * 1000).toFixed(2)} mm (above 0: in it); the thumb's pad at most ${(seen.thumb * 1000).toFixed(2)} mm off it; the grip in over ${seen.blendTicks} ticks of ${BLEND_TICKS}; steps the script skipped: ${seen.skipped.length}`,
        );
        expect(seen.skipped).toEqual([]);
        expect(seen.held).toBeGreaterThanOrEqual(120);
        expect([...seen.names]).toEqual(["fist"]);
        expect(seen.deepest * 1000).toBeLessThanOrEqual(0.1);
        expect(seen.thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
      }
    });
});
