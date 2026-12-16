// THE GENERIC PINCH HOLDS A THING BY ITS OWN OUTLINE (src/hands/grips.ts: the generic level hold of a flat thing,
// isLevelGeneric; a small thing between the pads, isPadPinched; a thick one where it lies under the fingertips,
// pinchOn; kit/03-METHOD.md, The hands: "hands.genericGrips with the thing held firmly and nothing passing through").
// MEASURED before this on the hands' bench (the made-up player takes each thing, looks at it, holds it a second and
// puts it down; the right hand; the whole skin of the five fingers against the thing's own box or round, the table's
// size of it): the bill 11.16 mm in it, the matchbook 10.63, the cap 2.94, the dart 14.78, the quarter 2.26, the
// print 11.68, the flare 27.60, the firecracker 13.01, the bottle rocket 27.56, and the roll of quarters 6.93 against
// a round of 24.3 by 24.3 mm (the port's reading of it; it lies 70 mm long). The flat things lay under both tips,
// face to the palm, with nothing under them.
// This file measures the skin by its own reckoning of each kind's outline, not by the engine's.
// THE BARS. A flat thing and a thick one: the whole skin out of its outline to 0.1 mm at every tick. A thing between
// the pads (the dart, the firecracker, the roll of quarters): hands.checks.skinDeepMm, the bar of every grip between
// the pads (the peanut's own hold has the flesh of the thumb's pad 1.31 mm in it); what is measured is printed.
// UNDER A FLAT THING. The thumb's pad is under it: the middle of the thumb's tip, seen from above, on or inside its
// edge (a disc: its rim), and the pad within LEVEL_PAD_M of its under face; and the forefinger's nearest skin is over
// its top face. This file reckons both from the kind's own sizes. (The hold first offered did not do this and its
// test did not measure it: it read only on which side of the thing's middle plane the two tips were. MEASURED on
// that hold: the thumb's tip 2.8 mm (the bill) to 9.2 mm (the quarter) outside the edge seen from above, its pad
// against the under edge from outside, and nothing under the thing.) The pad is under it by a millimetre or two and
// no more: the numbers are printed.
// WHAT IT DOES NOT SAY. The flare and the bottle rocket (38 and 40 mm thick) are not between the thumb and the
// forefinger: both stop on the same side of them, the hand lies on them, and nothing passes through; that is all.
// And that a person would call any of these a good hold: that is seen in a game, and no test sees it.
// Ticks are what is asserted; wall time is not read. A headset is UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { InputSource, Inputs, Quat, Vec3, World } from "../src/core/world";
import { handsBench, skinDepth, thumbFromSeat } from "../src/hands/bench";
import { LEVEL_FOUND, LEVEL_PAD_M, LYING_ROUNDS, PINCH_FOUND, flatBox, gripFor, isLevelGeneric, isPadPinched, isPinchOutlined, levelSearch, padHalf, padSearch, skinPoints, PAD_GRIPS } from "../src/hands/grips";
import { dist, qAxis, qConj, rot, sub } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { HAND, shownCurls, thumbChain } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { KINDS, plainRadius, type Kind } from "../src/scenes/table/kinds";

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
    ...(k.flat ? { flatHalf: [k.size[0] / 2, k.size[2] / 2] as [number, number] } : {}),
    ...(!k.flat && k.shape === "box" && k.size[0] !== k.size[2] ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] as Vec3 } : {}),
  };
};
/**
 * How far a point, in the kind's own frame, is outside the kind's own outline (below 0: inside). This file's own
 * reckoning: a box of its three sizes; a round of its across and its height; and a round whose across and deep
 * differ (the roll of quarters) the round that lies along its own x, as long as its across and as thick as its height.
 */
const outside = (k: Kind, d: Vec3): number => {
  if (k.shape === "box") {
    const q = [Math.abs(d[0]) - k.size[0] / 2, Math.abs(d[1]) - k.size[1] / 2, Math.abs(d[2]) - k.size[2] / 2];
    return Math.hypot(Math.max(q[0]!, 0), Math.max(q[1]!, 0), Math.max(q[2]!, 0)) + Math.min(Math.max(q[0]!, q[1]!, q[2]!), 0);
  }
  const lying = k.size[0] !== k.size[2];
  const dr = lying ? Math.hypot(d[1], d[2]) - k.size[1] / 2 : Math.hypot(d[0], d[2]) - k.size[0] / 2;
  const dy = lying ? Math.abs(d[0]) - k.size[0] / 2 : Math.abs(d[1]) - k.size[1] / 2;
  return Math.hypot(Math.max(dr, 0), Math.max(dy, 0)) + Math.min(Math.max(dr, dy), 0);
};
/** How deep the skin of the five fingers, the whole length of each, is in the kind's outline held at `p`, `q` in the hand's frame, metres (0 or less: clear), which finger is deepest, and how far the forefinger's skin is from it (0 or more). */
const skinIn = (k: Kind, side: Side, curl: readonly number[], p: Vec3, q: Quat) => {
  const back = qConj(q);
  let deep = -Infinity, finger = 0, fore = Infinity, foreAt: Vec3 = [0, 0, 0];
  for (let f = 0; f <= 4; f++)
    for (const pnt of skinPoints(side, f, curl[f]!, 0)) {
      const out = outside(k, rot(back, sub(pnt.at, p)) as Vec3) - pnt.skin;
      if (-out > deep) (deep = -out), (finger = f);
      if (f === 1 && out < fore) (fore = out), (foreAt = rot(back, sub(pnt.at, p)) as Vec3);
    }
  return { deep, finger, fore, foreAt };
};
/** How far a point, in a flat kind's own frame, is in from the kind's edge seen from above (a disc: from its rim; under 0: outside it), metres. */
const inFromEdge = (k: Kind, d: Vec3): number => (k.shape === "box" ? Math.min(k.size[0] / 2 - Math.abs(d[0]), k.size[2] / 2 - Math.abs(d[2])) : k.size[0] / 2 - Math.hypot(d[0], d[2]));
/** Where the thumb's tip is under a flat kind held at `p`, `q` in the hand's frame: how far its middle is in from the kind's edge seen from above, and how far its pad is below the under face, metres. */
const thumbBelow = (k: Kind, side: Side, curl: number, p: Vec3, q: Quat) => {
  const d = rot(qConj(q), sub(thumbChain(side, curl)[3]!, p)) as Vec3;
  return { inside: inFromEdge(k, d), off: -d[1] - k.size[1] / 2 - HAND.tipRadius };
};
/** How far the pad of the thumb's tip is from the kind's outline, metres. */
const thumbOff = (k: Kind, side: Side, curl: number, p: Vec3, q: Quat) => outside(k, rot(qConj(q), sub(thumbChain(side, curl)[3]!, p)) as Vec3) - HAND.tipRadius;

/** The kinds of the table with a row of their own in the register, held in a pinch of their own or flagged by their own row: not the generic pinch's. */
const OWN_ROWS = ["card", "cigar", "house_card", "ranking_card"];
/** The kinds of the table the generic pinch holds: no grip of their own, taken between the thumb and the fingers. (The peanut bowl has a hold of its own between the pads, by its rim, that is no core grip of the kit's: grips.ts, PAD_GRIPS; tests/hands.bowl-rim.test.ts.) */
const PINCH = Object.keys(KINDS)
  .filter((kind) => gripFor("right", shapeOf(kind)).core === undefined && gripFor("right", shapeOf(kind)).name === "pinch" && !OWN_ROWS.includes(kind) && !(kind in PAD_GRIPS))
  .sort();
const LEVEL = PINCH.filter((kind) => KINDS[kind]!.flat);
/** Those of them held between the pads, and those too thick for the pads, which the hand lies on. */
const PADS = PINCH.filter((kind) => isPadPinched(shapeOf(kind)));
const LAIN_ON = PINCH.filter((kind) => !KINDS[kind]!.flat && !PADS.includes(kind));

describe("the generic pinch: which things it holds", () => {
  it("ten kinds of the table are held in the generic pinch: the five that are flat level, three between the pads, and two too thick for the pads where they lie under the fingertips", () => {
    expect(PINCH).toEqual(["bill", "bottle_rocket", "cap", "dart", "firecracker", "flare", "matchbook", "print", "quarter", "quarters"]);
    expect(LEVEL).toEqual(["bill", "cap", "matchbook", "print", "quarter"]);
    expect(PADS).toEqual(["dart", "firecracker", "quarters"]);
    expect(LAIN_ON).toEqual(["bottle_rocket", "flare"]);
    for (const kind of PINCH) for (const side of SIDES) expect(gripFor(side, shapeOf(kind)).padsAt !== undefined).toBe(PADS.includes(kind));
    // (the cigar has a row of its own and is not held between the pads by this rule)
    expect(isPadPinched(shapeOf("cigar"))).toBe(false);
    for (const kind of PINCH) {
      const shape = shapeOf(kind);
      expect(isLevelGeneric(shape)).toBe(KINDS[kind]!.flat === true);
      expect(isPinchOutlined(shape)).toBe(KINDS[kind]!.flat !== true);
      for (const side of SIDES) expect(gripFor(side, shape).level === true).toBe(KINDS[kind]!.flat === true);
    }
    // the kinds with a row of their own are not held by these rules
    for (const kind of OWN_ROWS.filter((kind) => kind !== "cigar")) expect(isLevelGeneric(shapeOf(kind)) || isPinchOutlined(shapeOf(kind))).toBe(false);
  });
  it("the roll of quarters is held by the box it lies in, at the table's own size of it", () => {
    const k = KINDS.quarters!;
    expect(k.shape).toBe("disc");
    expect(LYING_ROUNDS.quarters).toEqual({ radius: plainRadius(k), box: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] });
  });
  it("no call in src flags the generic pinch as a stand-in, and the engine brings a thing into it by its outline", () => {
    const grips = readFileSync("src/hands/grips.ts", "utf8");
    expect(grips).not.toMatch(/standIn\("hands\.grip\.pinch"\)/);
    const system = readFileSync("src/hands/system.ts", "utf8");
    expect(system).toMatch(/const pads = isPadded\(heldShape\) && grip\.padsAt !== undefined;/);
    expect(system).toMatch(/const pinched = !pads && grip\.core === undefined && grip\.name === "pinch" && isPinchOutlined\(heldShape\);/);
    expect(system).toMatch(/const level = isFlatCore\(heldShape\) && \(grip\.core !== undefined \|\| grip\.level === true\);/);
  });
  it("the places written out in LEVEL_FOUND are the search's own answers at the table's sizes, both hands, so the game reckons no search on the tick a hand first closes on one", () => {
    expect(Object.keys(LEVEL_FOUND).sort()).toEqual(LEVEL);
    for (const kind of LEVEL) {
      const shape = shapeOf(kind);
      expect(LEVEL_FOUND[kind]!.half.map((x) => Math.round(x * 1e7))).toEqual(flatBox(shape).map((x) => Math.round(x * 1e7)));
      for (const side of SIDES) {
        const found = levelSearch(side, shape);
        expect(found).not.toBeNull();
        expect(found!.map((x) => Math.round(x * 1e7))).toEqual(LEVEL_FOUND[kind]!.at.map((x) => Math.round(x * 1e7)));
        // and the grip is at that place
        const grip = gripFor(side, shape);
        expect(grip.thingInHand.p.map((x) => Math.round(x * 1e7))).toEqual([(side === "right" ? -1 : 1) * LEVEL_FOUND[kind]!.at[0], LEVEL_FOUND[kind]!.at[1], LEVEL_FOUND[kind]!.at[2]].map((x) => Math.round(x * 1e7)));
      }
    }
  });
});

describe("the generic pinch between the pads: the holds written out", () => {
  it("a hold is written out for each of the three and for no other", () => {
    expect(Object.keys(PINCH_FOUND).sort()).toEqual(PADS);
  });
  // (the search is the long one of the grips between the pads; its wall time is printed as a measure and asserted
  // nowhere, and the test's own time limit is the runner's, as in tests/hands.padgrips.test.ts)
  for (const kind of PADS)
    it(`${kind}: the hold written out in PINCH_FOUND is the search's own answer at the table's size, each hand, so the game reckons no search on the tick a hand first closes on one`, () => {
      const shape = shapeOf(kind);
      expect(PINCH_FOUND[kind]!.half.map((x) => Math.round(x * 1e7))).toEqual(padHalf(shape).map((x) => Math.round(x * 1e7)));
      for (const side of SIDES) {
        const t0 = performance.now();
        const found = padSearch(side, shape);
        const searchMs = performance.now() - t0;
        expect(found).not.toBeNull();
        expect([...found!].map((x) => Math.round(x * 1e6))).toEqual([...PINCH_FOUND[kind]![side]].map((x) => Math.round(x * 1e6)));
        console.log(`MEASURED the search for the hold between the pads, ${kind}, the ${side} hand: ${searchMs.toFixed(0)} ms of this machine's wall time (a measure, not a bar); the answer is the row written out.`);
      }
    }, 120000);
});

describe("the generic pinch on the hands' bench: taken, looked at, held a second and put down", () => {
  for (const kind of PINCH)
    it(`${kind}: lying at twelve turns, each hand: at every tick it is held the whole skin of the fingers is ${PADS.includes(kind) ? "no deeper in its own outline than hands.checks.skinDeepMm" : "out of its own outline to 0.1 mm"}; in the hold the thumb's pad is within hands.checks.thumbSeatMm of it and the forefinger's skin too${LAIN_ON.includes(kind) ? "" : KINDS[kind]!.flat ? ", the thumb's tip seen from above on or inside its edge with the pad within LEVEL_PAD_M of its under face, the forefinger's nearest skin over its top face" : ", on another side of it"}; the grip is in within the blend's ticks; it is laid where it was aimed`, () => {
      const k = KINDS[kind]!;
      for (const side of SIDES) {
        const seen = { held: 0, inHold: 0, deepest: -Infinity, finger: 0, at: "", engine: -Infinity, thumb: 0, fore: 0, seat: 0, blendTicks: 0, rest: 0, between: 1, tipIn: Infinity, padOff: -Infinity, padIn: Infinity, foreOver: Infinity, foreIn: Infinity, names: new Set<string>() };
        let ticks = 0;
        for (let yaw = 0; yaw < 360; yaw += 30) {
          const bench = handsBench({ seed: 11 });
          const sign = side === "right" ? 1 : -1;
          const thing = bench.table.put(bench.world, kind, sign * 0.2, 0.3);
          thing.q = qAxis([0, 1, 0], (yaw * Math.PI) / 180);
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
          let grabbedAt = -1, held = 0, run = 0;
          while (!source.idle() && run < 3000) {
            const w = bench.tick();
            run++;
            const h = w.hands[side];
            const m = moreOf(w)[side];
            if (h.holds === null || !m.thingInHand) continue;
            held++;
            const grip = gripFor(side, bench.table.port.shape(w, h.holds)!);
            seen.names.add(`${h.grip}${grip.core ?? ""}`);
            if (grabbedAt < 0) grabbedAt = w.tick;
            if (h.gripBlend < 1) seen.blendTicks = Math.max(seen.blendTicks, w.tick - grabbedAt + 1);
            const mine = skinIn(k, side, shownCurls(h.pinch, h.curl), m.thingInHand.p, m.thingInHand.q);
            if (mine.deep > seen.deepest) (seen.deepest = mine.deep), (seen.finger = mine.finger), (seen.at = `lying at ${yaw} degrees, tick ${w.tick - grabbedAt} of the hold`);
            seen.engine = Math.max(seen.engine, skinDepth(w, side, bench.table));
            // in the hold: the grip is in and the thing is at the grip's own place in the hand
            if (h.gripBlend >= 1 && dist(m.thingInHand.p, grip.thingInHand.p) < 1e-6) {
              seen.inHold++;
              seen.thumb = Math.max(seen.thumb, thumbOff(k, side, h.curl[0], m.thingInHand.p, m.thingInHand.q));
              seen.fore = Math.max(seen.fore, mine.fore);
              seen.seat = Math.max(seen.seat, thumbFromSeat(w, side, bench.table) ?? 0);
              if (k.flat) {
                // the thumb's pad is under it and the forefinger's nearest skin over its top face
                const below = thumbBelow(k, side, shownCurls(h.pinch, h.curl)[0]!, m.thingInHand.p, m.thingInHand.q);
                seen.tipIn = Math.min(seen.tipIn, below.inside);
                seen.padOff = Math.max(seen.padOff, below.off);
                seen.padIn = Math.min(seen.padIn, below.off);
                seen.foreOver = Math.min(seen.foreOver, mine.foreAt[1] - k.size[1] / 2);
                seen.foreIn = Math.min(seen.foreIn, inFromEdge(k, mine.foreAt));
              }
              // the thing is between them: from its middle, the way to the thumb's tip and the way to the forefinger's
              // tip, less what of each lies along the thing's longest side, point apart (the cosine of the angle between them)
              const back = qConj(m.thingInHand.q);
              const long = k.size[0] >= k.size[2] ? 0 : 2;
              const across = (v: Vec3): Vec3 => (long === 0 ? [0, v[1], v[2]] : [v[0], v[1], 0]);
              const a = across(rot(back, sub(thumbChain(side, h.curl[0])[3]!, m.thingInHand.p)) as Vec3);
              const b = across(rot(back, sub(skinPoints(side, 1, shownCurls(h.pinch, h.curl)[1]!, 0).at(-1)!.at, m.thingInHand.p)) as Vec3);
              const cos = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b));
              seen.between = Math.min(seen.between, -cos);
            }
          }
          for (let i = 0; i < 30; i++) bench.tick();
          const t = bench.world.things.list.find((x) => x.id === thing.id)!;
          expect(source.skipped).toEqual([]);
          expect(held).toBeGreaterThanOrEqual(120);
          expect(t.where).toBe("table");
          seen.rest = Math.max(seen.rest, Math.hypot(t.p[0] - aim[0], t.p[2] - aim[1]));
          seen.held += held;
          ticks += run;
        }
        console.log(
          `MEASURED the generic pinch on the bench, ${kind} (${k.shape}, ${k.size.map((v) => (v * 1000).toFixed(1)).join(" x ")} mm), the ${side} hand, lying at 12 turns: held ${seen.held} of ${ticks} ticks, ${seen.inHold} of them in the hold; the skin deepest in its own outline ${(seen.deepest * 1000).toFixed(2)} mm (above 0: in it), the ${FINGERS[seen.finger]}, ${seen.at}; the engine's own measure ${(seen.engine * 1000).toFixed(2)} mm; in the hold the thumb's pad at most ${(seen.thumb * 1000).toFixed(2)} mm off its outline and ${(seen.seat * 1000).toFixed(2)} mm from its seat, the forefinger's skin at most ${(seen.fore * 1000).toFixed(2)} mm off it; ${k.flat ? `the middle of the thumb's tip, seen from above, at least ${(seen.tipIn * 1000).toFixed(2)} mm in from its edge (under 0: outside it) and its pad ${(seen.padIn * 1000).toFixed(2)} to ${(seen.padOff * 1000).toFixed(2)} mm below its under face; the middle of the forefinger's nearest skin point at least ${(seen.foreOver * 1000).toFixed(2)} mm over its top face and, seen from above, ${(seen.foreIn * 1000).toFixed(2)} mm in from its edge (under 0: outside it, the skin on the top's edge)` : `the thumb and the forefinger apart about it by a cosine of ${(-seen.between).toFixed(2)} at the nearest (-1: straight across it)`}; the grip in by tick ${seen.blendTicks} of ${BLEND_TICKS}; laid at most ${(seen.rest * 1000).toFixed(1)} mm from the aim.`,
        );
        expect([...seen.names]).toEqual(["pinch"]);
        expect(seen.inHold).toBeGreaterThanOrEqual(12 * 30);
        // nothing passes through: the whole skin, at every tick, the way in and the way out too
        const bar = PADS.includes(kind) ? checks.skinDeepMm : 0.1;
        expect(seen.deepest * 1000).toBeLessThanOrEqual(bar);
        expect(seen.engine * 1000).toBeLessThanOrEqual(bar);
        expect(seen.thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.fore * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.seat * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        // the thumb and the forefinger are on two sides of it, not on one (but for the two the hand lies on)
        if (k.flat) {
          // a flat thing: the thumb's pad under it, the forefinger's skin over its top
          expect(seen.tipIn).toBeGreaterThanOrEqual(0);
          expect(seen.padOff).toBeLessThanOrEqual(LEVEL_PAD_M + 1e-9);
          expect(seen.padIn).toBeGreaterThanOrEqual(-0.0001);
          expect(seen.foreOver).toBeGreaterThan(0);
        } else if (!LAIN_ON.includes(kind)) expect(seen.between).toBeGreaterThan(0.5);
        else expect(seen.between).toBeLessThan(0);
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
        expect(seen.rest * 1000).toBeLessThanOrEqual(1);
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
  const seen = { id: thing.id, held: 0, deepest: -Infinity, thumb: 0, fore: 0, inHold: 0, blendTicks: 0, grabbedAt: -1, names: new Set<string>(), skipped: [] as string[] };
  for (let i = 0; i < 400; i++) {
    night.engine.step(1);
    const h = world.hands[side];
    const m = moreOf(world)[side];
    if (h.holds !== thing.id || !m.thingInHand) continue;
    const grip = gripFor(side, tablePort.shape(world, thing.id)!);
    seen.held++;
    seen.names.add(`${h.grip}${grip.core ?? ""}`);
    if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
    if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
    const mine = skinIn(k, side, shownCurls(h.pinch, h.curl), m.thingInHand.p, m.thingInHand.q);
    seen.deepest = Math.max(seen.deepest, mine.deep);
    if (h.gripBlend >= 1 && dist(m.thingInHand.p, grip.thingInHand.p) < 1e-6) {
      seen.inHold++;
      seen.thumb = Math.max(seen.thumb, thumbOff(k, side, h.curl[0], m.thingInHand.p, m.thingInHand.q));
      seen.fore = Math.max(seen.fore, mine.fore);
    }
  }
  seen.skipped = [...(hands as unknown as { skipped: string[] }).skipped];
  return seen;
};
describe("the page's own night: the table's own things the generic pinch holds", () => {
  for (const kind of ["matchbook", "cap"])
    it(`night.later, seed 1987, the table's own ${kind}: a scripted take, a look and a second's hold, each hand: in the pinch, the whole skin out of its own outline to 0.1 mm at every tick it is held, the thumb's pad and the forefinger's skin within hands.checks.thumbSeatMm of it in the hold, the grip in within the blend's ticks`, () => {
      for (const side of SIDES) {
        const seen = nightTake(kind, side);
        console.log(
          `MEASURED the page's night (night.later, seed 1987), ${seen.id}, the ${side} hand: held ${seen.held} of 400 ticks in the grip ${[...seen.names].join(", ")}, ${seen.inHold} of them in the hold; the skin deepest in its own outline ${(seen.deepest * 1000).toFixed(2)} mm (above 0: in it); the thumb's pad at most ${(seen.thumb * 1000).toFixed(2)} mm off it, the forefinger's skin ${(seen.fore * 1000).toFixed(2)} mm; the grip in by tick ${seen.blendTicks} of ${BLEND_TICKS}.`,
        );
        expect(seen.skipped).toEqual([]);
        expect(seen.held).toBeGreaterThanOrEqual(120);
        expect(seen.inHold).toBeGreaterThanOrEqual(30);
        expect([...seen.names]).toEqual(["pinch"]);
        expect(seen.deepest * 1000).toBeLessThanOrEqual(0.1);
        expect(seen.thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.fore * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
      }
    });
});
