// THE PEANUT AND THE DIE BETWEEN THE TWO PADS (config hands.coreGrips "peanut" and "dice"; src/hands/grips.ts, padGrip).
// kit/03-METHOD.md, The hands: "Verification test, at every tick and never by sampling: for each grip, a scripted
// reach, grab, use and put-down passes hands.checks". Here each of the two things stands on the hands' bench at the
// table's own size (src/scenes/table/kinds.ts), a scripted hand takes it, looks at it, waits and puts it down, and at
// EVERY tick it is held the hand's skin, along the whole length of all five fingers, is measured against the thing's
// own shape (a disc, a box) where and as it is turned in the hand; not the fingertips against a ball.
// Then the page's own night: a hand led into the bowl takes a peanut, and it is held in the same grip.
// All by ticks; no wall clock is read. MEASURED in Node on the hands' own skeleton and skin (grips.ts, SKIN); the
// clay model's two tiers are not measured here. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type {
  HandSide,
  Inputs,
  InputSource,
  Quat,
  Vec3,
  World,
} from "../src/core/world";
import {
  clearances,
  handsBench,
  skinDepth,
  thumbFromSeat,
  underFelt,
} from "../src/hands/bench";
import {
  depthInHeld,
  fingerDepthInPadded,
  genericGripFor,
  gripFor,
  isPadded,
  PAD_FOUND,
  PAD_GRIPS,
  padHalf,
  padSearch,
  turnInto,
} from "../src/hands/grips";
import { qAxis, qConj, qMul, rot } from "../src/hands/math";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { shownCurls } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { gripPointOf } from "../src/scenes/table";
import { KINDS, plainRadius } from "../src/scenes/table/kinds";

const checks = config.hands.checks;
const hz = config.clock.tickHz;
const BLEND_TICKS = Math.round(checks.blendInSeconds * hz);
const TO: [number, number] = [0.05, 0.2];
const angleBetween = (a: Quat, b: Quat) =>
  2 *
  Math.acos(
    Math.min(
      1,
      Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]),
    ),
  );

const run = (kind: string, hand: HandSide, turned?: Quat) => {
  const bench = handsBench({ seed: 11 });
  const thing = bench.table.put(
    bench.world,
    kind,
    hand === "right" ? 0.2 : -0.2,
    0.3,
  );
  if (turned) thing.q = turned;
  const script: ScriptStep[] = [
    { do: "take", hand, thing: thing.id },
    { do: "look", hand },
    { do: "wait", seconds: 1 },
    { do: "put", hand, at: TO },
    { do: "rest", hand },
  ];
  const source = scriptedHands(
    config,
    bench.table.port,
    createRandom(11),
    script,
  );
  bench.engine.setSource(source);
  const first = bench.table.port.shape(bench.world, thing.id)!;
  const seen = {
    deepest: -Infinity,
    thumb: 0,
    blendTicks: 0,
    grabbedAt: -1,
    hands: Infinity,
    head: Infinity,
    under: -Infinity,
    held: 0,
    cores: new Set<string>(),
    takenAt: null as Quat | null,
    inHand: null as Quat | null,
  };
  let ticks = 0;
  while (!source.idle() && ticks < 3000) {
    const world = bench.tick();
    ticks++;
    const h = world.hands[hand];
    if (h.holds !== null) {
      seen.held++;
      const shape = bench.table.port.shape(world, h.holds)!;
      seen.cores.add(gripFor(hand, shape).core ?? `generic ${h.grip}`);
      const m = moreOf(world)[hand];
      if (seen.grabbedAt < 0)
        ((seen.grabbedAt = world.tick),
          (seen.takenAt = m.thingFrom ? ([...m.thingFrom.q] as Quat) : null));
      if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
      else if (m.thingInHand) seen.inHand = [...m.thingInHand.q] as Quat;
      seen.deepest = Math.max(
        seen.deepest,
        skinDepth(world, hand, bench.table),
      );
      const t = thumbFromSeat(world, hand, bench.table);
      if (t !== null) seen.thumb = Math.max(seen.thumb, t);
    }
    const c = clearances(world);
    seen.hands = Math.min(seen.hands, c.hands);
    seen.head = Math.min(seen.head, c.head);
    seen.under = Math.max(seen.under, underFelt(world, bench.table));
  }
  for (let i = 0; i < 30; i++) bench.tick();
  const t = bench.world.things.list.find((x) => x.id === thing.id)!;
  return {
    first,
    seen,
    ticks,
    source,
    t,
    lagAfter: moreOf(bench.world)[hand].lag,
    restMm: Math.hypot(t.p[0] - TO[0], t.p[2] - TO[1]) * 1000,
  };
};

const CASES: [kind: string, core: string][] = [
  ["peanut", "peanut"],
  ["die", "dice"],
  ["cigar_cutter", "cigar cutter"],
];
/** A thing of the table as the hands' port gives its shape (src/hands/table-port.ts, shapeOf). */
const shapeOfKind = (kind: string) => {
  const k = KINDS[kind]!;
  return {
    id: "x",
    kind,
    p: [0, 0, 0] as Vec3,
    q: [0, 0, 0, 1] as Quat,
    radius: plainRadius(k),
    halfHeight: k.size[1] / 2,
    flat: false,
    where: "table",
    ...(k.shape === "box" && k.size[0] !== k.size[2]
      ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] as Vec3 }
      : {}),
  };
};

describe("the peanut, the die and the cigar cutter between the pads of the thumb and the forefinger: their core grips, at every tick", () => {
  for (const [kind, core] of CASES)
    for (const hand of ["right", "left"] as const) {
      it(`${kind}, the ${hand} hand: reach, grab, look, wait and put down in the core grip "${core}", on the table's own size, every tick inside hands.checks`, () => {
        const { first, seen, ticks, source, t, lagAfter, restMm } = run(
          kind,
          hand,
        );
        const k = KINDS[kind]!;
        console.log(
          `MEASURED ${kind}, ${hand} hand, ${(first.radius * 2000).toFixed(1)} x ${(first.halfHeight * 2000).toFixed(1)} mm (the table's ${(k.size[0] * 1000).toFixed(1)} x ${(k.size[1] * 1000).toFixed(1)} x ${(k.size[2] * 1000).toFixed(1)}): ${ticks} ticks, held ${seen.held}; grip ${[...seen.cores].join(", ")}; skin deepest ${(seen.deepest * 1000).toFixed(2)} mm (the bar ${checks.skinDeepMm}); thumb from seat ${(seen.thumb * 1000).toFixed(2)} mm (${checks.thumbSeatMm}); grip in over ${seen.blendTicks} ticks (${BLEND_TICKS}); put down ${restMm.toFixed(2)} mm from the aim (${checks.returnToleranceMm}). Headset: UNKNOWN.`,
        );
        // the thing on the bench is the table's own
        expect(config.hands.coreGrips).toContain(core);
        expect(k.grip).toBe(core);
        expect(first.radius).toBeCloseTo(plainRadius(k), 9);
        expect(first.halfHeight).toBeCloseTo(k.size[1] / 2, 9);
        expect(
          PAD_GRIPS[kind]!.body === "plate" ? "box" : PAD_GRIPS[kind]!.body,
        ).toBe(k.shape);
        if (PAD_GRIPS[kind]!.body === "plate")
          expect(first.boxHalf).toEqual([
            k.size[0] / 2,
            k.size[1] / 2,
            k.size[2] / 2,
          ]);
        // held, and in its own grip at every tick it was held
        expect(source.skipped).toEqual([]);
        expect(seen.held).toBeGreaterThan(30);
        expect([...seen.cores]).toEqual([core]);
        // hands.checks, the worst tick
        expect(seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
        expect(seen.thumb * 1000).toBeLessThanOrEqual(checks.thumbSeatMm);
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
        expect(t.heldBy).toBeNull();
        expect(t.where).toBe("table");
        expect(restMm).toBeLessThanOrEqual(checks.returnToleranceMm);
        // the clay hand never in the table, the hands and the head clear, the clay hand back on the real one
        expect(seen.under * 1000).toBeLessThanOrEqual(0.001);
        expect(seen.hands).toBeGreaterThan(0);
        expect(seen.head).toBeGreaterThan(0);
        expect(lagAfter * 1000).toBeLessThanOrEqual(checks.returnToleranceMm);
      });
    }

  it("the grip itself: the two pads stand the thing's thickness apart, the last three fingers are clear of it, and the generic pinch is not what holds it", () => {
    for (const [kind, core] of CASES)
      for (const side of ["right", "left"] as const) {
        const shape = shapeOfKind(kind);
        expect(isPadded(shape)).toBe(true);
        const grip = gripFor(side, shape);
        expect(grip.core).toBe(core);
        expect(genericGripFor(side, shape).core).toBeUndefined();
        const deep = grip.curl.map(
          (c, f) =>
            fingerDepthInPadded(side, f, c, grip.thingInHand, shape) * 1000,
        );
        console.log(
          `MEASURED the grip "${core}", ${side} hand: curls ${grip.curl.map((c) => c.toFixed(3)).join(", ")}; skin in the thing, thumb first, mm (negative: clear): ${deep.map((d) => d.toFixed(2)).join(", ")}`,
        );
        // thumb and forefinger on it: within 2 mm of its skin, and no deeper than the check allows
        for (const f of [0, 1]) {
          expect(deep[f]!).toBeGreaterThan(-2);
          expect(deep[f]!).toBeLessThanOrEqual(checks.skinDeepMm);
        }
        // the last three fingers clear of it
        for (const f of [2, 3, 4]) expect(deep[f]!).toBeLessThan(0);
        expect(
          depthInHeld(side, grip.curl, grip.thingInHand, shape) * 1000,
        ).toBeCloseTo(Math.max(...deep), 9);
      }
  });

  it("a die keeps the face it showed as nearly as its shape allows: taken at 24 turns, it comes to rest in the hand at a turn that fills the grip's space, never more than 63 degrees from the turn it was taken at", () => {
    const k = KINDS.die!;
    const shape = {
      kind: "die",
      radius: plainRadius(k),
      halfHeight: k.size[1] / 2,
    };
    const grip = gripFor("right", {
      id: "x",
      p: [0, 0, 0],
      q: [0, 0, 0, 1],
      flat: false,
      where: "table",
      ...shape,
    });
    let worst = 0;
    for (let i = 0; i < 24; i++) {
      const from: Quat = qMul(
        qAxis([0, 1, 0], i * 0.41),
        qMul(qAxis([1, 0, 0], i * 0.77), qAxis([0, 0, 1], i * 1.3)),
      );
      const to = turnInto(shape, from, grip.thingInHand.q);
      worst = Math.max(worst, angleBetween(from, to));
      // the same space as at the grip's own turn: each of the die's axes lies along one of the grip's
      const rel = qMul(qConj(grip.thingInHand.q), to);
      for (const axis of [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ] as Vec3[])
        expect(Math.max(...rot(rel, axis).map(Math.abs))).toBeCloseTo(1, 6);
    }
    console.log(
      `MEASURED a die taken at 24 turns: the farthest it turns into the grip is ${((worst * 180) / Math.PI).toFixed(1)} degrees`,
    );
    expect((worst * 180) / Math.PI).toBeLessThanOrEqual(63);
    // on the bench: a die lying turned comes to the hand, and the whole skin is still inside the check at every tick
    const got = run("die", "right", qAxis([0, 1, 0], 0.6));
    expect([...got.seen.cores]).toEqual(["dice"]);
    expect(got.seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
    expect(
      angleBetween(got.seen.takenAt!, got.seen.inHand!) * (180 / Math.PI),
    ).toBeLessThanOrEqual(63);
  });

  it("the holds written out in PAD_FOUND are the search's own answers at the table's sizes, both hands, so the game reckons no search on the tick a hand first closes on one", () => {
    for (const kind of Object.keys(PAD_FOUND)) {
      const k = KINDS[kind === "dice" ? "die" : kind]!;
      const shape = { ...shapeOfKind(kind === "dice" ? "die" : kind), kind };
      expect(PAD_FOUND[kind]!.half).toEqual(padHalf(shape));
      expect(padHalf(shape)[1]).toBeCloseTo(k.size[1] / 2, 9);
      for (const side of ["right", "left"] as const) {
        const t0 = performance.now();
        const found = padSearch(side, shape);
        const searchMs = performance.now() - t0;
        expect(found).not.toBeNull();
        expect([...found!].map((x) => Math.round(x * 1e6))).toEqual(
          [...PAD_FOUND[kind]![side]].map((x) => Math.round(x * 1e6)),
        );
        const t1 = performance.now();
        const grip = gripFor(side, shape);
        // a measure, printed and not asserted: wall time is the machine's
        console.log(
          `MEASURED ${kind}, ${side} hand: the search ${searchMs.toFixed(1)} ms; gripFor ${(performance.now() - t1).toFixed(2)} ms (the first call of this run is the written hold, later ones the kept grip); hold ${JSON.stringify(PAD_FOUND[kind]![side])}`,
        );
        expect(grip.curl[0]).toBe(PAD_FOUND[kind]![side][0]);
        expect(grip.curl[1]).toBe(PAD_FOUND[kind]![side][1]);
      }
    }
  });

  it("a cigar cutter taken at 24 turns comes to rest in the hand at a turn that fills the grip's space and keeps the held point between the pads: as the grip has it or turned half about its own depth, the nearer of the two", () => {
    const shape = shapeOfKind("cigar_cutter");
    const grip = gripFor("right", shape);
    expect(grip.padsAt).toEqual([0, 0, (2 / 3) * 0.015]);
    let worst = 0;
    for (let i = 0; i < 24; i++) {
      const from: Quat = qMul(
        qAxis([0, 1, 0], i * 0.41),
        qMul(qAxis([1, 0, 0], i * 0.77), qAxis([0, 0, 1], i * 1.3)),
      );
      const to = turnInto(shape, from, grip.thingInHand.q, grip.padsAt);
      const rel = qMul(qConj(grip.thingInHand.q), to);
      // each of the cutter's own axes lies along the same axis of the grip, and the held point is where it was
      (
        [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ] as Vec3[]
      ).forEach((axis, n) =>
        expect(Math.abs(rot(rel, axis)[n]!)).toBeCloseTo(1, 6),
      );
      const held = rot(rel, grip.padsAt!);
      for (let n = 0; n < 3; n++)
        expect(held[n]!).toBeCloseTo(grip.padsAt![n]!, 9);
      const other = angleBetween(
        from,
        qMul(grip.thingInHand.q, qAxis([0, 0, 1], Math.PI)),
      );
      expect(angleBetween(from, to)).toBeLessThanOrEqual(
        Math.min(angleBetween(from, grip.thingInHand.q), other) + 1e-9,
      );
      worst = Math.max(worst, angleBetween(from, to));
    }
    console.log(
      `MEASURED a cigar cutter taken at 24 turns: the farthest it turns into the grip is ${((worst * 180) / Math.PI).toFixed(1)} degrees`,
    );
    // on the bench: a cutter lying turned comes to the hand, and the whole skin is still inside the check at every tick
    const got = run("cigar_cutter", "right", qAxis([0, 1, 0], 0.6));
    expect([...got.seen.cores]).toEqual(["cigar cutter"]);
    expect(got.seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
  });
});

/** The page's own night, the right hand led by its grip point to `lift` metres over the first thing of kind `over` and closed for 60 ticks: what it held, tick by tick. */
const nightTake = (over: string, lift: number) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let places: Vec3[] = [];
  let n = 0;
  let from = -1;
  let closedFrom = -1;
  const CLOSED = 60;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (
        hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }
      ).at(tick, w);
      const k = n - from;
      if (from >= 0 && k >= 0 && k < places.length) {
        const hand = inputs.hands.right;
        hand.wrist = { p: places[k]!, q: hand.wrist.q };
        delete hand.holds;
        if (k >= closedFrom && k < closedFrom + CLOSED) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === over)!;
  const wrist = world.hands.right.wrist;
  const rest: Vec3 = [wrist.p[0], wrist.p[1], wrist.p[2]];
  const grip = gripPointOf(wrist);
  const to: Vec3 = [
    bowl.p[0] - (grip[0] - rest[0]),
    bowl.p[1] + lift - (grip[1] - rest[1]),
    bowl.p[2] - (grip[2] - rest[2]),
  ];
  const inWay: Vec3[] = Array.from(
    { length: 50 },
    (_, i) =>
      [
        rest[0] + ((to[0] - rest[0]) * (i + 1)) / 50,
        rest[1] + ((to[1] - rest[1]) * (i + 1)) / 50,
        rest[2] + ((to[2] - rest[2]) * (i + 1)) / 50,
      ] as Vec3,
  );
  places = [
    ...inWay,
    ...Array.from({ length: CLOSED }, () => [to[0], to[1], to[2]] as Vec3),
  ];
  closedFrom = inWay.length;
  from = n;
  const seen = {
    held: 0,
    deepest: -Infinity,
    cores: new Set<string>(),
    ids: new Set<string>(),
    blendTicks: 0,
    grabbedAt: -1,
  };
  for (let k = 0; k < places.length; k++) {
    night.engine.step(1);
    const h = world.hands.right;
    if (h.holds === null) continue;
    const shape = tablePort.shape(world, h.holds);
    const m = moreOf(world).right;
    if (!shape || !m.thingInHand) continue;
    seen.held++;
    seen.ids.add(h.holds);
    seen.cores.add(gripFor("right", shape).core ?? `generic ${h.grip}`);
    if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
    if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
    seen.deepest = Math.max(
      seen.deepest,
      depthInHeld(
        "right",
        shownCurls(h.pinch, h.curl),
        m.thingInHand,
        shape,
        m.wrapped === true,
        m.around ?? 0,
      ),
    );
  }
  return seen;
};

describe("the page's own night: a peanut taken out of the bowl and a die taken off the felt are held in their core grips", () => {
  it('night.later, seed 1987: the right hand led into the bowl and closed takes peanut.0, holds it in the grip "peanut", and at every tick it is held the skin is no deeper in the peanut than hands.checks.skinDeepMm', () => {
    const seen = nightTake("peanut_bowl", 0.02);
    console.log(
      `MEASURED the page's night (night.later, seed 1987): the right hand held ${[...seen.ids].join(", ")} for ${seen.held} ticks in the grip ${[...seen.cores].join(", ")}; skin deepest ${(seen.deepest * 1000).toFixed(2)} mm (the bar ${checks.skinDeepMm}); grip in over ${seen.blendTicks} ticks (${BLEND_TICKS}). Headset: UNKNOWN.`,
    );
    expect([...seen.ids]).toEqual(["peanut.0"]);
    expect(seen.held).toBeGreaterThan(30);
    expect([...seen.cores]).toEqual(["peanut"]);
    expect(seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
    expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
  }, 60000);
  it('night.later, seed 1987: the right hand led by its grip point to 60 mm over a die on the felt (the pinch point of the fingers is then at the die) and closed takes dice.0, holds it in the grip "dice", and at every tick it is held the skin is no deeper in the die than hands.checks.skinDeepMm', () => {
    const seen = nightTake("die", 0.06);
    console.log(
      `MEASURED the page's night (night.later, seed 1987): the right hand held ${[...seen.ids].join(", ")} for ${seen.held} ticks in the grip ${[...seen.cores].join(", ")}; skin deepest ${(seen.deepest * 1000).toFixed(2)} mm (the bar ${checks.skinDeepMm}); grip in over ${seen.blendTicks} ticks (${BLEND_TICKS}). Headset: UNKNOWN.`,
    );
    expect([...seen.ids]).toEqual(["dice.0"]);
    expect(seen.held).toBeGreaterThan(30);
    expect([...seen.cores]).toEqual(["dice"]);
    expect(seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
    expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
  }, 60000);
  it('night.later, seed 1987: the right hand led by its grip point to 60 mm over the cigar cutter and closed takes it, holds it in the grip "cigar cutter", and at every tick it is held the skin is no deeper in it than hands.checks.skinDeepMm', () => {
    const seen = nightTake("cigar_cutter", 0.06);
    console.log(
      `MEASURED the page's night (night.later, seed 1987): the right hand held ${[...seen.ids].join(", ")} for ${seen.held} ticks in the grip ${[...seen.cores].join(", ")}; skin deepest ${(seen.deepest * 1000).toFixed(2)} mm (the bar ${checks.skinDeepMm}); grip in over ${seen.blendTicks} ticks (${BLEND_TICKS}). Headset: UNKNOWN.`,
    );
    expect(seen.ids.size).toBe(1);
    expect(seen.held).toBeGreaterThan(30);
    expect([...seen.cores]).toEqual(["cigar cutter"]);
    expect(seen.deepest * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
    expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
  }, 60000);
});
