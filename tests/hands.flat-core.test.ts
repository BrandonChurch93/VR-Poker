// THE BANDED STACK IS HELD LEVEL BETWEEN THE THUMB UNDER IT AND THE FINGERS LYING ON IT (src/hands/grips.ts,
// FLAT_GRIPS). The page's own night (night.later, seed 1987), the player's own stack taken by the scripted hands,
// looked at, held a second and laid down, each hand. At every tick it is held, the way in too, the skin of the five
// fingers along their whole length is measured against the stack's own box (the port's flatHalf and halfHeight) two
// ways: by the hands' own measure (depthInHeld) and by this file's (the chains of src/hands/skeleton.ts and the
// skin's half thicknesses written here), so that the measure is not only the code's word about itself.
//
// MEASURED before this (the generic pinch, the same night, this file's measure): the middle finger 14.1 mm in the
// stack at the hold and the ring 9.8, the thumb's tip and the forefinger's on the same face of it, and the stack
// turned over through the fingers on its way in (13 mm in at the half turn).
// The stack is taken where the open hand comes to it on the felt (the grip's takeAt) and comes up into the hold as
// the grip blends in, turned level first. Printed and not judged: how far the table's flat of the hand
// (src/scenes/table/queries.ts, pushWith) had pushed it across the felt before it was held (MEASURED the same before
// this: 6.0 mm the right hand, 11.5 mm the left).
// Ticks are what is asserted; a headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { InputSource, Inputs, Vec3, World } from "../src/core/world";
import { depthInHeld, gripFor } from "../src/hands/grips";
import { dist, qConj, rot, sub } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import {
  HAND,
  fingerChain,
  shownCurls,
  thumbChain,
} from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";

const checks = config.hands.checks;
const BLEND_TICKS = Math.round(checks.blendInSeconds * config.clock.tickHz);
/** Half the thickness of the clay's thumb and four fingers, metres (src/hands/grips.ts, SKIN: read on the clay model). */
const SKIN = [0.011, 0.0113, 0.0116, 0.0109, 0.0095];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far a point is outside a box of half sizes `h` (negative: inside), in the box's own frame. */
const outsideBox = (d: Vec3, h: Vec3): number => {
  const x = Math.abs(d[0]) - h[0];
  const y = Math.abs(d[1]) - h[1];
  const z = Math.abs(d[2]) - h[2];
  return (
    Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) +
    Math.min(Math.max(x, y, z), 0)
  );
};
/** The points along one finger (0 the thumb) with the skin's half thickness at each: every quarter of every bone past the knuckle's own ball. */
const skinOf = (side: "right" | "left", finger: number, curl: number) => {
  const chain =
    finger === 0 ? thumbChain(side, curl, 0) : fingerChain(side, finger, curl);
  const out: { at: Vec3; skin: number }[] = [];
  for (let s = finger === 0 ? 1 : 0; s < 3; s++) {
    const a = chain[s]!;
    const b = chain[s + 1]!;
    const from = finger === 0 ? (s === 1 ? 1 : 0) : s === 0 ? 1 : 0;
    for (let i = from; i <= 4; i++) {
      const tip = s === 2 && i === 4;
      out.push({
        at: [
          lerp(a[0], b[0], i / 4),
          lerp(a[1], b[1], i / 4),
          lerp(a[2], b[2], i / 4),
        ],
        skin: tip ? Math.min(SKIN[finger]!, HAND.tipRadius) : SKIN[finger]!,
      });
    }
  }
  return out;
};

/** One finger at the hold: how far its skin, along its whole length, is from the stack's box (mm; below 0: in it), the middle of the part of the skin nearest it in the stack's own frame, and how far the skin that is over the stack's outline is off its top face and off its under face (mm; Infinity: none of it is over that face). */
interface Touch {
  gapMm: number;
  at: Vec3;
  topMm: number;
  underMm: number;
}
const nightStack = (
  side: "right" | "left",
  kind = "stack",
  core = "banded stack",
) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      return (
        hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }
      ).at(tick, w);
    },
  } as unknown as InputSource);
  night.engine.step(150);
  const thing = world.things.list.find(
    (t) =>
      t.kind === kind &&
      t.where === "table" &&
      (kind !== "stack" || t.owner === "You"),
  )!;
  const shape0 = tablePort.shape(world, thing.id)!;
  const half: Vec3 = [
    shape0.flatHalf![0],
    shape0.halfHeight,
    shape0.flatHalf![1],
  ];
  hands.add([
    { do: "take", hand: side, thing: thing.id },
    { do: "look", hand: side },
    { do: "wait", seconds: 1 },
    { do: "rest", hand: side },
  ]);
  const seen = {
    id: thing.id,
    half,
    held: 0,
    cores: new Set<string>(),
    deepestOwn: -Infinity,
    deepestHere: -Infinity,
    deepestAt: "",
    blendTicks: 0,
    grabbedAt: -1,
    /** the least, over every held tick, of how far the stack's own up stands with its up on the first held tick, in the hand's frame (1: the same; below 0: turned over) */
    leastUp: 1,
    upFirst: null as Vec3 | null,
    /** at the hold: the thumb's tip and each finger's, in the stack's own frame */
    tips: [] as Vec3[],
    /** at the hold, each finger (thumb first): how far its skin, along its whole length, is from the stack's box (mm; below 0: in it) and the middle of the part of the skin nearest it, in the stack's own frame */
    touch: [] as Touch[],
    thumbFromSeatM: 0,
    holdTicks: 0,
    /** of them, the ticks the thing is where the grip has it */
    levelTicks: 0,
    skipped: [] as string[],
    /** how far across the felt the stack lay from where it lay before the take, on the last tick before it was held, metres */
    pushedM: 0,
    /** of the stacks on the table at the take: how many, and how many of them this hand's grip is the stack's own for */
    stacks: 0,
    stacksOwn: 0,
  };
  const lay: Vec3 = [thing.p[0], thing.p[1], thing.p[2]];
  for (const t of world.things.list) {
    if (t.kind !== kind || t.where !== "table") continue;
    const s = tablePort.shape(world, t.id);
    if (!s) continue;
    seen.stacks++;
    if (gripFor(side, s).core === core) seen.stacksOwn++;
  }
  for (let i = 0; i < 600; i++) {
    night.engine.step(1);
    const h = world.hands[side];
    const m = moreOf(world)[side];
    const shape = tablePort.shape(world, thing.id);
    if (h.holds !== thing.id && seen.held === 0)
      seen.pushedM = Math.hypot(thing.p[0] - lay[0], thing.p[2] - lay[2]);
    if (h.holds !== thing.id || !m.thingInHand || !shape) continue;
    seen.held++;
    const grip = gripFor(side, shape);
    seen.cores.add(grip.core ?? `generic ${h.grip}`);
    if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
    if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
    const curl = shownCurls(h.pinch, h.curl);
    seen.deepestOwn = Math.max(
      seen.deepestOwn,
      depthInHeld(
        side,
        curl,
        m.thingInHand,
        shape,
        m.wrapped === true,
        m.around ?? 0,
      ),
    );
    const back = qConj(m.thingInHand.q);
    const touch: Touch[] = [];
    for (let f = 0; f < 5; f++) {
      let most = -Infinity;
      let at: Vec3 = [0, 0, 0];
      let top = Infinity;
      let under = Infinity;
      for (const pnt of skinOf(side, f, curl[f]!)) {
        const d = rot(back, sub(pnt.at, m.thingInHand.p));
        const deep = pnt.skin - outsideBox(d, half);
        if (deep > most) {
          most = deep;
          at = d;
        }
        // the skin over the stack's outline: how far it is off the face it is over
        if (Math.abs(d[0]) <= half[0] && Math.abs(d[2]) <= half[2]) {
          if (d[1] > 0) top = Math.min(top, d[1] - half[1] - pnt.skin);
          else under = Math.min(under, -d[1] - half[1] - pnt.skin);
        }
      }
      touch.push({
        gapMm: -most * 1000,
        at,
        topMm: top * 1000,
        underMm: under * 1000,
      });
      if (most > seen.deepestHere) {
        seen.deepestHere = most;
        seen.deepestAt = `held tick ${seen.held}, grip blend ${h.gripBlend.toFixed(2)}, finger ${f}`;
      }
    }
    const up = rot(m.thingInHand.q, [0, 1, 0]);
    if (seen.upFirst === null) seen.upFirst = up;
    seen.leastUp = Math.min(
      seen.leastUp,
      up[0] * seen.upFirst[0] +
        up[1] * seen.upFirst[1] +
        up[2] * seen.upFirst[2],
    );
    if (h.gripBlend >= 1) {
      seen.holdTicks++;
      const tips: Vec3[] = [
        thumbChain(side, h.curl[0], 0)[3]!,
        ...[1, 2, 3, 4].map((f) => fingerChain(side, f, h.curl[f]!)[3]!),
      ];
      // (the fingers' places are read at the hold itself: the thing where the grip has it, not on its way up from
      // the felt or down to it, where it goes round the thumb. MEASURED with the last tick of a full blend read: the
      // left hand's ranking card was read on its way down, the thumb 5.7 mm over it.)
      if (dist(m.thingInHand.p, grip.thingInHand.p) < 1e-6) {
        seen.levelTicks++;
        seen.tips = tips.map((t) => rot(back, sub(t, m.thingInHand!.p)));
        seen.touch = touch;
      }
      seen.thumbFromSeatM = Math.max(
        seen.thumbFromSeatM,
        Math.max(0, dist(tips[0]!, grip.thumbSeat) - HAND.tipRadius),
      );
    }
  }
  seen.skipped = [...(hands as unknown as { skipped: string[] }).skipped];
  return seen;
};

// THE RANKING CARD (the card of words on the table, 105 x 0.8 x 145.4 mm) is held the same way, core "ranking card".
// MEASURED before it on the hands' bench (tools/lib/gate-hands.ts, the generic pinch): a finger 10.0 mm in the card.
const CASES = [
  ["stack", "banded stack", "the player's own banded stack"],
  ["ranking_card", "ranking card", "the ranking card"],
] as const;
for (const [kind, core, name] of CASES)
  describe(`the page's own night: ${name} taken by the scripted hands is held level between the thumb under it and the fingers on it`, () => {
    for (const side of ["right", "left"] as const)
      it(`night.later, seed 1987, the ${side} hand: a scripted take, look, wait and rest holds it in the grip "${core}"; at every tick it is held, the way in too, the whole skin is no deeper in its own box than hands.checks.skinDeepMm by two measures; it is not turned over; and at the hold the thumb is under it and three fingers or more lie on it`, () => {
        const seen = nightStack(side, kind, core);
        const mm = (v: number) => (v * 1000).toFixed(2);
        console.log(
          `MEASURED the page's night (night.later, seed 1987), the ${side} hand: held ${seen.id} (box ${seen.half.map((v) => (v * 2000).toFixed(1)).join(" x ")} mm) for ${seen.held} of 600 ticks, ${seen.holdTicks} of them at a full blend and ${seen.levelTicks} where the grip has it, in the grip ${[...seen.cores].join(", ")}; the whole skin deepest ${mm(seen.deepestHere)} mm by this file's measure (${seen.deepestAt}) and ${mm(seen.deepestOwn)} mm by the hands' own, of ${checks.skinDeepMm}; grip in ${seen.blendTicks} ticks of ${BLEND_TICKS}; the stack's up against its up on the first held tick, least ${seen.leastUp.toFixed(3)}; the thumb ${mm(seen.thumbFromSeatM)} mm from its seat, of ${checks.thumbSeatMm}; at the hold the skin of each finger is ${seen.touch.map((t) => t.gapMm.toFixed(1)).join(", ")} mm off the stack (thumb first), the skin over its outline ${seen.touch.map((t) => (Number.isFinite(t.topMm) ? `${t.topMm.toFixed(1)} off the top` : Number.isFinite(t.underMm) ? `${t.underMm.toFixed(1)} off the under face` : "none")).join(", ")}, the nearest of it ${seen.touch.map((t) => (t.at[1] * 1000).toFixed(1)).join(", ")} mm off its middle plane, and the thumb's tip is ${(seen.tips[0]?.[1] ?? 0) * 1000 < 0 ? "under" : "over"} it, ${seen.tips[0] ? Math.min(seen.half[0] - Math.abs(seen.tips[0][0]), seen.half[2] - Math.abs(seen.tips[0][2])).toFixed(3) : "?"} m inside its outline; pushed ${mm(seen.pushedM)} mm across the felt before it was held (printed, not judged); ${seen.stacksOwn} of the ${seen.stacks} stacks on the table have this grip; skipped ${JSON.stringify(seen.skipped)}`,
        );
        expect(seen.skipped).toEqual([]);
        expect(seen.stacks).toBeGreaterThan(0);
        expect(seen.stacksOwn).toBe(seen.stacks);
        expect(seen.held).toBeGreaterThanOrEqual(360);
        expect(seen.holdTicks).toBeGreaterThanOrEqual(300);
        expect(seen.levelTicks).toBeGreaterThanOrEqual(240);
        expect([...seen.cores]).toEqual([core]);
        expect(seen.deepestHere * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
        expect(seen.deepestOwn * 1000).toBeLessThanOrEqual(checks.skinDeepMm);
        expect(seen.blendTicks).toBeLessThanOrEqual(BLEND_TICKS);
        expect(seen.thumbFromSeatM * 1000).toBeLessThanOrEqual(
          checks.thumbSeatMm,
        );
        // not turned over in the fingers: its up never leaves the half of the turns its first up is in
        expect(seen.leastUp).toBeGreaterThan(0.7);
        // a hold, not a thing hung under the fingertips: the thumb goes under the stack, its tip under it and inside
        // its outline, its skin no farther than 2 mm off the under face and none of it over the top; the skin of three
        // fingers or more lies on the top face, over the outline, no farther off it than 1.5 mm, none of it under
        const over = (t: Vec3) =>
          Math.abs(t[0]) <= seen.half[0] && Math.abs(t[2]) <= seen.half[2];
        const [thumb, ...fingers] = seen.touch as [Touch, ...Touch[]];
        expect(thumb.gapMm).toBeLessThanOrEqual(1.5);
        expect(thumb.at[1]).toBeLessThan(-seen.half[1]);
        expect(seen.tips[0]![1]).toBeLessThan(-seen.half[1]);
        expect(over(seen.tips[0]!)).toBe(true);
        expect(thumb.topMm).toBe(Infinity);
        expect(thumb.underMm).toBeLessThanOrEqual(2);
        const lying = fingers.filter(
          (f) => f.topMm <= 1.5 && f.underMm === Infinity,
        );
        expect(lying.length).toBeGreaterThanOrEqual(3);
      }, 120000);
  });
