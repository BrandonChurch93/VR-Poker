// THE CARRIED THINGS WITH NO WAY OF THEIR OWN, LET GO BY THE PLAYER IN THE AIR (the lead's B1295, 3, Dec 5, 2026):
// the roll, the keys, the house card, the ranking card and the player's own glass.
//
// The lead's bar, in his words: "for each of the five things 120 let-goes at places and hand speeds over and
// beyond the felt; every one ends at rest on the felt inside the rail and outside every kept place; no step
// over 60 mm a tick; the glass never over 15 degrees from upright at any tick; no standing thing touched."
//
// What this file reads, for each thing, on a night with every seat's five cards lying in its row:
//   10 places (over free felt, over a glass, beside the bottle, over the ashtray, over the pot, over the
//   player's money, by the rail, over the rail, beyond the table, over the far half) x 3 heights x 4 hand
//   speeds (still; gentle; 2.6 m/s; 6 m/s outward, which is over the cap) = 120 let-goes, each with the
//   wrist turned (level, 20 degrees, on its side, 50 degrees).
//   - every tick from the let-go to its rest: the step of its middle, mm; for the glass, its lean;
//     whether its outline is over a standing thing's while it is lower than that thing's top.
//   - at rest: asleep, free, on the table, the whole outline on the felt, and either at its own home, or
//     LANDING.clearM clear of every thing, of the pot's disc and of the twenty card places (landing.ts,
//     blockersOf, read here with gapBetween, not with the code under test), or, for the roll and the keys,
//     past the player's line (his bet, his stake: counted apart and printed).
//   - no other thing of the list has moved or turned.
// Nothing is drawn. The numbers printed are read from the run (MEASURED), in Node, not in a headset.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import {
  HAND, LANDING, SEAT_NAMES, TABLE, blockersOf, cardOfThing, dealHands, deckCards, footprintOf, gapBetween, groundAt, halfOf, hasKind, homeOf, insideASolid, isFlat, isFree,
  isPastLineOf, kindOf, qAxis, radiusOf, system, wake, LET_GO,
} from "../src/scenes/table";
import { AHEAD_IN_AIR, AHEAD_TALLY, LET_GO_TRIAL, SEARCH_TALLY, freeGridPlaceByRows, freeGridPlaceNear } from "../src/scenes/table/letgo";
import { yawOf, qLying } from "../src/scenes/table/kinds";
import { PILE_TALLY, aheadBegins, aheadEnds, footprintHolds, pileAt, pileUnder, stepAlone, stepAloneInAir, topsBegin } from "../src/scenes/table/things";

const clock = clockNumbers();
const BAR_MM = 60;
const LEAN_BAR_DEGREES = 15;
const handsOf = (deck: readonly Card[]): Record<SeatName, Card[]> =>
  Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
/** A night with the five cards dealt and lying in every row. */
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  const end = dealHands(world.things, handsOf(deckCards(world.things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
  step(end + 2);
  return { world, step };
};
const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, q: Quat) => {
  const turned = turn(q, HAND.gripOffset);
  world.hands[side].wrist = { p: [grip[0] - turned[0], grip[1] - turned[1], grip[2] - turned[2]], q };
  world.hands[side].holds = holds;
};
const leanOf = (q: Quat): number => (Math.acos(Math.max(-1, Math.min(1, turn(q, [0, 1, 0])[1]))) * 180) / Math.PI;
/** Half of how tall a thing is as it is turned, from its eight corners. */
const halfTall = (t: Thing): number => {
  const [w, h, d] = kindOf(t.kind).size;
  let most = 0;
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) most = Math.max(most, Math.abs(turn(t.q, [sx * w, sy * h, sz * d])[1]));
  return most;
};

/** Where the grip is when he lets go: [x, z] and what lies under it. */
const PLACES: { at: [number, number]; what: string }[] = [
  { at: [0.1, 0.36], what: "over the felt by his row and the house card" },
  { at: [0.238, 0.328], what: "over his glass's place" },
  { at: [0.27, 0.215], what: "beside the bottle" },
  { at: [-0.15, 0.188], what: "over the ashtray" },
  { at: [0, 0.02], what: "over the pot" },
  { at: [-0.29, 0.335], what: "over his money" },
  { at: [0, 0.5], what: "by the rail, over his row" },
  { at: [0.02, 0.57], what: "over the rail" },
  { at: [0.45, 0.5], what: "beyond the table" },
  { at: [-0.12, -0.22], what: "over the far half of the felt" },
];
/** The grip's height over the felt, m: every one over the top of every thing but the bottle. */
const OVER_M = [0.16, 0.28, 0.42];
/** The hand's speed as it lets go, m/s (the last by the place: 6 m/s straight outward, over the cap), and the wrist's turn. */
const SPEEDS_ALL: { name: string; v: (at: [number, number]) => Vec3; q: Quat }[] = [
  { name: "still, level", v: () => [0, 0, 0], q: [0, 0, 0, 1] },
  { name: "1.1 m/s forward and down, tipped 20 degrees", v: () => [0.3, -0.2, -1.0], q: qAxis([1, 0, 0], (20 * Math.PI) / 180) },
  { name: "2.6 m/s left, up and forward, on its side", v: () => [-1.5, 0.8, -2.0], q: qAxis([0, 0, 1], Math.PI / 2) },
  {
    name: "6 m/s straight outward, tipped 50 degrees",
    v: (at) => {
      const far = Math.hypot(at[0], at[1]);
      return far > 0.05 ? [(6 * at[0]) / far, 0, (6 * at[1]) / far] : [0, 0, 6];
    },
    q: qAxis([0, 0, 1], (50 * Math.PI) / 180),
  },
];

/** Farther than his arm, where the older tests of the unit let things go: beside and behind the men (things.ts, MEN_SOLIDS: a man is solid at every height). */
const AT_THE_MEN: { at: [number, number]; what: string }[] = [
  { at: [0, -1.25], what: "behind Sal" },
  { at: [0.4, -0.95], what: "beside Sal" },
  { at: [-1.25, 0.05], what: "behind Vince" },
  { at: [1.25, 0.1], what: "behind Donnie" },
  { at: [0.8, -0.8], what: "between Sal and Donnie, beyond the table" },
  { at: [-1.0, 0.9], what: "beside the player's seat, beyond the table" },
];
const OVER_MEN_M = [0.28, 0.62];
const SPEEDS_MEN = [SPEEDS_ALL[0], SPEEDS_ALL[2]];

const THINGS: { id: string; name: string }[] = [
  { id: "roll.You.0", name: "the roll" },
  { id: "keys", name: "the keys" },
  { id: "house_card", name: "the house card" },
  { id: "ranking_card", name: "the ranking card" },
  { id: "glass.You", name: "the player's glass" },
];

type Place = (typeof PLACES)[number];
type Speed = (typeof SPEEDS_ALL)[number];
/** The let-goes of one thing at these places, heights and speeds, every one read tick by tick to its rest against the bar. */
const readLetGoes = (id: string, name: string, places: readonly Place[], overs: readonly number[], speeds: readonly Speed[]): void => {
  const n = night();
  const things = n.world.things;
  const t = things.list.find((g) => g.id === id)!;
  const others = things.list.filter((g) => g !== t && hasKind(g.kind));
  const standing = others.filter((g) => !isFlat(g) && g.where === "table");
  expect(standing.length, "standing things on the table").toBeGreaterThanOrEqual(8);
  /** The standing things whose outline `t`'s is over while it is lower than their top and higher than their foot. */
  const touching = (t: Thing): Thing[] => {
    const half = halfTall(t);
    const mine = footprintOf(t);
    return standing.filter(
      (g) =>
        Math.hypot(g.p[0] - t.p[0], g.p[2] - t.p[2]) <= 0.3 &&
        t.p[1] - half < g.p[1] + halfOf(g) - 1e-9 &&
        g.p[1] - halfOf(g) < t.p[1] + half - 1e-9 &&
        gapBetween(mine, footprintOf(g)) <= 0,
    );
  };
  let heldInside = 0;
  let fell = 0;
  let letGoes = 0;
  let longestMm = 0;
  let greatestLean = 0;
  let greatestTurnAtLetGo = 0;
  let mostTicks = 0;
  const ends = { home: 0, free: 0, hisMove: 0 };
  let wentOn = 0;
  let lifted = 0;
  for (const place of places) {
    for (const over of overs) {
      for (const speed of speeds) {
        const what = `${name} let go ${place.what} [${place.at[0]}, ${place.at[1]}], ${over} m over the felt, ${speed.name}`;
        const v = speed.v(place.at);
        const per: Vec3 = [v[0] / clock.tickHz, v[1] / clock.tickHz, v[2] / clock.tickHz];
        const at = (k: number): Vec3 => [place.at[0] - per[0] * (4 - k), TABLE.feltY + over - per[1] * (4 - k), place.at[1] - per[2] * (4 - k)];
        // Taken up, held still (so that the hand's way to this place is no throw), then moved at the hand's speed for four ticks.
        setHand(n.world, "right", at(0), id, speed.q);
        n.step(8);
        expect(t.heldBy, `${what}: it is in his hand`).toBe("right");
        for (let k = 1; k <= 4; k++) {
          setHand(n.world, "right", at(k), id, speed.q);
          n.step();
        }
        const before = others.map((g) => JSON.stringify([g.p, g.q, g.where]));
        const inside = new Set(touching(t).map((g) => g.id));
        if (inside.size > 0) heldInside++;
        const leanHeld = leanOf(t.q);
        let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
        // Let go, the hand still moving on that tick; then the hand stays where it is.
        setHand(n.world, "right", at(5), null, speed.q);
        const liftedBefore = Number(t.data.letGoLifted ?? 0);
        let ticks = 0;
        let returned = 0;
        let fromHand = 0;
        let onAWay = false;
        for (; ticks < 900; ) {
          n.step();
          ticks++;
          returned += things.happened.filter(e => e.what === "came_back" && e.id === id).length;
          if (t.where === "man") fromHand++;
          if (ticks === 1) setHand(n.world, "right", at(5), null, speed.q);
          expect(t.heldBy, `${what}: in no hand, tick ${ticks}`).toBe(null);
          const stepMm = Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]) * 1000;
          expect(stepMm, `${what}: its step in tick ${ticks} after the let-go, mm`).toBeLessThanOrEqual(BAR_MM);
          longestMm = Math.max(longestMm, stepMm);
          was = [t.p[0], t.p[1], t.p[2]];
          if (id === "glass.You") {
            const lean = leanOf(t.q);
            expect(lean, `${what}: the glass's lean in tick ${ticks} after the let-go, degrees`).toBeLessThanOrEqual(LEAN_BAR_DEGREES);
            greatestLean = Math.max(greatestLean, lean);
            if (ticks === 1) greatestTurnAtLetGo = Math.max(greatestTurnAtLetGo, Math.abs(leanHeld - lean));
          }
          // No standing thing touched: its outline is not over a standing thing's while it is lower than that thing's top.
          // (A thing the hand held INSIDE a standing thing when it let go is not counted against that thing until it has come clear of it.)
          for (const g of touching(t)) {
            if (inside.has(g.id)) continue;
            expect(g.id, `${what}: its outline is over this standing thing's, beside it, in tick ${ticks}`).toBe("");
          }
          expect(insideASolid(t.p, halfOf(t), radiusOf(t)), `${what}: it is inside this solid in tick ${ticks}`).toBeNull();
          for (const id of [...inside]) if (!touching(t).some((g) => g.id === id)) inside.delete(id);
          if (ticks === 1 && t.data.path !== true) fell++;
          if (t.data.path === true) onAWay = true;
          if (t.asleep && t.data.path !== true && t.data.letGo !== true) break;
        }
        // At rest.
        expect(t.asleep && t.data.path !== true, `${what}: it lies at rest within ${ticks} ticks`).toBe(true);
        expect(t.data.letGo === true, `${what}: it is no longer a thing let go`).toBe(false);
        expect(isFree(t), `${what}: it lies free`).toBe(true);
        expect("goN" in t.data || "homeN" in t.data, `${what}: it keeps no number of a way`).toBe(false);
        expect(t.where, `${what}: it lies on the table`).toBe("table");
        expect(groundAt(t.p[0], t.p[2]).name, `${what}: it lies on the felt`).toBe("felt");
        const outline = footprintOf(t);
        for (const p of outline) expect(Math.hypot(p[0], p[1]), `${what}: every point of its outline lies on the felt, m from the middle`).toBeLessThanOrEqual(TABLE.feltRadius + 1e-6);
        const home = homeOf(things, t);
        const atHome = home !== null && Math.hypot(t.p[0] - home.at[0], t.p[2] - home.at[1]) < 1e-4;
        // B10219: these throws finish beyond reach. The collisions used to be on the
        // return itself (Vince's roll during pickup, ashtray and dice during landing).
        if ((id === "house_card" && place === PLACES[2] && over === 0.42 && speed === SPEEDS_ALL[2]) ||
            (id === "ranking_card" && place === PLACES[3] && over === 0.28 && speed === SPEEDS_ALL[1])) {
          expect(returned, what).toBe(1);
          expect(fromHand, what).toBeGreaterThan(1);
          expect(atHome, what).toBe(true);
          expect(ticks, what).toBeLessThanOrEqual(config.shop.returnSeconds * clock.tickHz);
          console.log("MEASURED guide back", what, { ticks, fromHand, returned, atHome });
        }
        const hisMove = (t.kind === "roll" || t.kind === "keys") && isPastLineOf("You", [t.p[0], t.p[2]]);
        let gap = Infinity;
        let nearest = "";
        for (const b of blockersOf(things.list, false, new Set([t.id]))) {
          const g = gapBetween(outline, b.poly);
          if (g < gap) { gap = g; nearest = b.what; }
        }
        if (atHome) ends.home++;
        else if (hisMove) ends.hisMove++;
        else {
          expect(gap, `${what}: at rest at [${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)}], not its home: its gap to ${nearest}, m`).toBeGreaterThanOrEqual(LANDING.clearM - 1e-6);
          ends.free++;
        }
        if (id === "glass.You") expect(leanOf(t.q), `${what}: the glass stands upright at rest, degrees`).toBeLessThan(0.01);
        // Nothing else has moved.
        others.forEach((g, i) => expect(JSON.stringify([g.p, g.q, g.where]), `${what}: ${g.id} lies as it lay`).toBe(before[i]));
        if (onAWay) wentOn++;
        lifted += Number(t.data.letGoLifted ?? 0) - liftedBefore;
        mostTicks = Math.max(mostTicks, ticks);
        letGoes++;
        n.step(2);
      }
    }
  }
  console.log(
    `${name}: ${letGoes} let-goes; at rest ${ends.home} at its home, ${ends.free} elsewhere on the felt ${LANDING.clearM * 1000} mm clear of every kept place, ${ends.hisMove} past the player's line (his bet or stake, left there); ` +
      `${heldInside} were held inside a standing thing when let go; ${fell} fell by the table's physics from the hand; ${wentOn} went a computed way at some tick (${lifted} of them over a standing thing, not on the felt); longest step ${longestMm.toFixed(1)} mm (bar ${BAR_MM}); longest to rest ${mostTicks} ticks` +
      (id === "glass.You" ? `; greatest lean after the let-go ${greatestLean.toFixed(2)} degrees (bar ${LEAN_BAR_DEGREES}); greatest turn on the let-go tick ${greatestTurnAtLetGo.toFixed(1)} degrees` : ""),
  );
  expect(letGoes, "let-goes read").toBe(places.length * overs.length * speeds.length);
  expect(longestMm).toBeLessThanOrEqual(BAR_MM);
};

describe("the roll, the keys, the house card, the ranking card and the player's glass let go in the air end on the felt, clear of every kept place (B1295, 3)", () => {
  it("the five things are on the table at the start of a night, each with a home", () => {
    const n = night();
    for (const { id, name } of THINGS) {
      const t = n.world.things.list.find((g) => g.id === id);
      expect(t, `${name} (${id}) is a thing of the night`).toBeDefined();
      expect(homeOf(n.world.things, t!), `${name} has a home`).not.toBeNull();
    }
  });

  for (const { id, name } of THINGS) {
    // RESTATED Dec 15, 2026 (the lead's B8064: "keep glass gentle set-down but supersede B3359 for a deliberate
    // fast throw"): the player's glass let go at GLASS_THROW.mps (3 m/s) or faster is thrown, so its bar is read
    // at the three speeds under that (90 let-goes, not 120); a faster let-go is read in tests/table.glassthrow.test.ts. The other
    // four things keep all four speeds.
    const SPEEDS = id === "glass.You" ? SPEEDS_ALL.filter((s) => !s.name.startsWith("6 m/s")) : SPEEDS_ALL;
    it(`THE BAR, ${name}: ${PLACES.length * OVER_M.length * SPEEDS.length} let-goes; each ends at rest on the felt, at its home or clear of every kept place; no step over ${BAR_MM} mm a tick; no standing thing touched${id === "glass.You" ? `; never over ${LEAN_BAR_DEGREES} degrees from upright` : ""}`, () => {
      readLetGoes(id, name, PLACES, OVER_M, SPEEDS);
    });
    it(`${name} let go beside and behind the three men: ${AT_THE_MEN.length * OVER_MEN_M.length * SPEEDS_MEN.length} let-goes; the same bar, and it is inside no man and no wall at any tick`, () => {
      readLetGoes(id, name, AT_THE_MEN, OVER_MEN_M, SPEEDS_MEN);
    });
  }
});

/**
 * ITS HOME TAKEN. Found Dec 6, 2026 on tests/hands.playthrough.test.ts as the heads' branch (5a4a6001) has it:
 * the player's glass, shoved by his hand, stood on the house card's home at (0.115, 0.25); the house card, let
 * go 29 mm over its home with no speed, went 0.55 m to (0.16, -0.25), the nearest free place of all, at Sal's
 * side; and on the hands' bench (their mail of 12:30 AM): the ashtray, shoved to (-0.143, 0.154), stood on the
 * ranking card's home. A thing whose home is taken rests no farther than LET_GO.nearHomeM from its home, or
 * no farther from its home than where the hand let it go.
 */
describe("a let-go thing whose home is taken rests near its home, or no farther from it than the hand let it go (letgo.ts, LET_GO.nearHomeM)", () => {
  const NEAR_HOME_BAR_M = 0.25;
  it(`LET_GO.nearHomeM is no more than ${NEAR_HOME_BAR_M} m`, () => {
    expect(LET_GO.nearHomeM).toBeLessThanOrEqual(NEAR_HOME_BAR_M);
  });
  const CASES: { id: string; name: string; shoved: string; to: [number, number]; from: [number, number]; over: number }[] = [
    { id: "house_card", name: "the house card", shoved: "glass.You", to: [0.115, 0.25], from: [0.055, 0.29], over: 0.029 },
    { id: "house_card", name: "the house card", shoved: "glass.You", to: [0.115, 0.25], from: [0.1, -0.05], over: 0.12 },
    { id: "ranking_card", name: "the ranking card", shoved: "ashtray", to: [-0.13, 0.154], from: [0.077, 0.058], over: 0.03 },
    { id: "house_card", name: "the house card", shoved: "glass.You", to: [0.115, 0.25], from: [0, 0], over: 0.05 },
    { id: "roll.You.0", name: "the roll", shoved: "ashtray", to: [-0.172, 0.292], from: [0.1, 0.0], over: 0.12 },
    { id: "keys", name: "the keys", shoved: "glass.Vince", to: [-0.39, 0.2], from: [0.1, 0.0], over: 0.12 },
  ];
  for (const c of CASES) {
    it(`${c.name}, with ${c.shoved} standing at [${c.to}] on its home, let go with no speed over [${c.from}], ${c.over} m over the felt: at rest no farther from its home than ${NEAR_HOME_BAR_M} m, or than where the hand let it go; no step over ${BAR_MM} mm a tick; ${c.shoved} not moved`, () => {
      const n = night();
      const things = n.world.things;
      const t = things.list.find((g) => g.id === c.id)!;
      const s = things.list.find((g) => g.id === c.shoved)!;
      const home = homeOf(things, t)!;
      const q = t.q;
      setHand(n.world, "right", [c.from[0], TABLE.feltY + c.over, c.from[1]], c.id, q);
      n.step(12);
      expect(t.heldBy, "it is in his hand").toBe("right");
      // With the thing in his hand, the other is shoved on to its home and comes to stand there.
      s.p = [c.to[0], s.p[1], c.to[1]];
      wake(s);
      n.step(40);
      expect(s.asleep, `${c.shoved} stands at rest`).toBe(true);
      expect(Math.hypot(s.p[0] - c.to[0], s.p[2] - c.to[1]), `${c.shoved} stands at [${s.p[0].toFixed(4)}, ${s.p[2].toFixed(4)}]: from where it was shoved to, m`).toBeLessThanOrEqual(0.01);
      expect(t.heldBy, "it is still in his hand").toBe("right");
      const stood = JSON.stringify([s.p[0], s.p[2]]);
      setHand(n.world, "right", [c.from[0], TABLE.feltY + c.over, c.from[1]], null, q);
      let was: Vec3 = [t.p[0], t.p[1], t.p[2]];
      let longest = 0;
      let ticks = 0;
      for (; ticks < 900; ) {
        n.step();
        ticks++;
        const stepMm = Math.hypot(t.p[0] - was[0], t.p[1] - was[1], t.p[2] - was[2]) * 1000;
        expect(stepMm, `its step in tick ${ticks} after the let-go, mm`).toBeLessThanOrEqual(BAR_MM);
        longest = Math.max(longest, stepMm);
        was = [t.p[0], t.p[1], t.p[2]];
        if (t.asleep && t.data.path !== true && t.data.letGo !== true) break;
      }
      expect(t.asleep && t.data.path !== true, `it lies at rest within ${ticks} ticks`).toBe(true);
      expect(t.where, "it lies on the table").toBe("table");
      const far = Math.hypot(t.p[0] - home.at[0], t.p[2] - home.at[1]);
      console.log(`MEASURED ${c.name}, ${c.shoved} on its home at [${s.p[0].toFixed(3)}, ${s.p[2].toFixed(3)}], let go over [${c.from}]: at rest at [${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)}], ${far.toFixed(3)} m from its home, ${Math.hypot(t.p[0] - c.from[0], t.p[2] - c.from[1]).toFixed(3)} m from where the hand let it go, after ${ticks} ticks; longest step ${longest.toFixed(1)} mm`);
      const handFar = Math.hypot(c.from[0] - home.at[0], c.from[1] - home.at[1]);
      expect(far, `at rest at [${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)}]: from its home, m (the hand let it go ${handFar.toFixed(3)} m from its home)`).toBeLessThanOrEqual(Math.max(NEAR_HOME_BAR_M, handFar) + 1e-6);
      expect(JSON.stringify([s.p[0], s.p[2]]), `${c.shoved} is where it stood`).toBe(stood);
    });
  }
});

// THE FALLS PLAYED AHEAD IN THE TICK THE HAND LETS GO (the lead's B3150 (4), Dec 7, 2026). A let-go tries the
// hand's speed in shares (LET_GO.shares), each by a fall played ahead (AHEAD_TALLY.falls counts them). The
// places are six of the 576 round Vince's leaning head where that tick read slowest (tests/table.throwman).
const SLOW_AT: readonly Vec3[] = [566, 563, 0, 397, 564, 146].map((n): Vec3 => {
  const rad = [0.05, 0.1, 0.2, 0.3][Math.floor((n % 48) / 12)]!;
  const turn12 = ((n % 12) * Math.PI) / 6;
  return [-0.859 + 0.296 + rad * Math.cos(turn12), 1.0 + 0.05 * Math.floor(n / 48), rad * Math.sin(turn12)];
});
/** The keys carried 20 ticks to `from` by a hand going `by` a tick, let go there, and 400 ticks more. */
const keysLetGo = (from: Vec3, by: Vec3) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const go = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 3; i++) go();
  const keys = world.things.list.find((t) => t.kind === "keys") as Thing;
  world.hands.right.pinch = 1;
  world.hands.right.holds = keys.id;
  for (let i = 19; i >= 0; i--) {
    world.hands.right.wrist = { p: [from[0] - HAND.gripOffset[0] - i * by[0], from[1] - HAND.gripOffset[1] - i * by[1], from[2] - HAND.gripOffset[2] - i * by[2]], q: [0, 0, 0, 1] };
    go();
  }
  world.hands.right.pinch = 0;
  world.hands.right.holds = null;
  const listLong = world.things.list.length;
  // The things that stand on the table or the floor: what a falling piece can come down on the edge of (things.ts, movePiece).
  const standing = world.things.list.filter((g) => g && g !== keys && g.heldBy === null && (g.where === "table" || g.where === "floor") && !g.data?.path && hasKind(g.kind) && !isFlat(g)).length;
  const before = AHEAD_TALLY.falls;
  const tally = { ...AHEAD_TALLY };
  const pile = { ...PILE_TALLY };
  go();
  const atOnce = AHEAD_TALLY.falls - before;
  const ahead = { ticks: AHEAD_TALLY.ticks - tally.ticks, engine: AHEAD_TALLY.engine - tally.engine, walks: AHEAD_TALLY.walks - tally.walks, things: AHEAD_TALLY.things - tally.things, edgeWalks: AHEAD_TALLY.edgeWalks - tally.edgeWalks, edgeThings: AHEAD_TALLY.edgeThings - tally.edgeThings, sameAsks: AHEAD_TALLY.sameAsks - tally.sameAsks, sameLooks: AHEAD_TALLY.sameLooks - tally.sameLooks, talls: AHEAD_TALLY.talls - tally.talls, gaps: AHEAD_TALLY.gaps - tally.gaps, reaches: AHEAD_TALLY.reaches - tally.reaches, holds: PILE_TALLY.holds - pile.holds, turns: PILE_TALLY.turns - pile.turns, listLong, standing };
  let mostLater = 0;
  let owedTicks = 0;
  let movedOwedMm = 0;
  for (let i = 0; i < 400; i++) {
    const owed = keys.data.letGoOwed !== undefined;
    const was: Vec3 = [keys.p[0], keys.p[1], keys.p[2]];
    const f = AHEAD_TALLY.falls;
    go();
    mostLater = Math.max(mostLater, AHEAD_TALLY.falls - f);
    if (owed) {
      owedTicks++;
      if (keys.data.letGoOwed !== undefined) movedOwedMm = Math.max(movedOwedMm, 1000 * Math.hypot(keys.p[0] - was[0], keys.p[1] - was[1], keys.p[2] - was[2]));
    }
  }
  return { atOnce, ahead, mostLater, owedTicks, movedOwedMm, end: [keys.p[0], keys.p[1], keys.p[2]] as Vec3, asleep: keys.asleep, where: keys.where, rule: String(keys.data.letGoRule ?? "") };
};

describe("the falls played ahead in the tick the hand lets go (B3150, 4)", () => {
  it("the keys let go from a still hand at six places round Vince's head: one fall is played ahead in that tick, not the same fall six times", () => {
    const lines: string[] = [];
    let most = 0;
    for (const at of SLOW_AT) {
      const r = keysLetGo(at, [0, 0, 0]);
      most = Math.max(most, r.atOnce);
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}): ${r.atOnce} in the let-go tick, at rest ${r.asleep} on the ${r.where}`);
      expect(r.asleep && r.where === "table", `at rest on the table after (${at.join(", ")})`).toBe(true);
    }
    console.log(`MEASURED falls played ahead, the keys let go with no speed and no spin:\n  ${lines.join("\n  ")}`);
    expect(most, "the most falls played ahead in one let-go tick").toBe(1);
  });
  // THE TICK PLAYED AHEAD (the lead's B3211 (3), Dec 7, 2026: "a row red first that counts list reads per tick
  // played ahead (a count, not a time)"). Nothing but the thing itself moves while its fall is played ahead, and
  // what can hold it up lies near it (things.ts, pileUnderAt: within FAR of the place asked of). AHEAD_TALLY
  // counts the walks the pile's rule makes in those ticks and the things the lists it walked held.
  it("a tick played ahead does not walk the whole list: the keys let go from a still hand at those six places, the pile's rule reads fewer things in a tick played ahead than the list holds", () => {
    const lines: string[] = [];
    let most = 0;
    let long = 0;
    for (const at of SLOW_AT) {
      const a = keysLetGo(at, [0, 0, 0]).ahead;
      most = Math.max(most, a.things / a.ticks);
      long = a.listLong;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}): ${a.ticks} ticks played ahead, ${a.walks} walks (${(a.walks / a.ticks).toFixed(2)} a tick) of ${a.things} things in all: ${(a.things / a.ticks).toFixed(1)} a tick, ${(a.things / a.walks).toFixed(1)} a walk; the list is ${a.listLong} long`);
      expect(a.ticks, `ticks played ahead after (${at.join(", ")})`).toBeGreaterThan(0);
      expect(a.walks, `walks of the pile's rule after (${at.join(", ")})`).toBeGreaterThanOrEqual(a.ticks);
    }
    console.log(`MEASURED the things read by the pile's rule in the ticks played ahead, the keys let go with no speed and no spin:\n  ${lines.join("\n  ")}`);
    expect(most, `the most things read in a tick played ahead, of a list ${long} long`).toBeLessThan(long);
  });
  // The other walk of a tick played ahead: a falling piece looks through the list for a standing thing's edge
  // to come down on (things.ts, movePiece; B3091). MEASURED by a probe (not in the repo, lone, load 0.47, 1,845
  // ticks played ahead): of 42.9 us a tick, 18.9 us in that walk.
  it("a tick played ahead does not walk the whole list for an edge to come down on: the keys let go from a still hand at those six places, a falling piece's walk reads fewer things in a tick played ahead than the list holds", () => {
    const lines: string[] = [];
    let most = 0;
    let long = 0;
    let walks = 0;
    for (const at of SLOW_AT) {
      const a = keysLetGo(at, [0, 0, 0]).ahead;
      most = Math.max(most, a.edgeThings / a.ticks);
      long = a.listLong;
      walks += a.edgeWalks;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}): ${a.ticks} ticks played ahead, ${a.edgeWalks} walks (${(a.edgeWalks / a.ticks).toFixed(2)} a tick) of ${a.edgeThings} things in all: ${(a.edgeThings / a.ticks).toFixed(1)} a tick; the list is ${a.listLong} long`);
    }
    console.log(`MEASURED the things read for an edge to come down on in the ticks played ahead, the keys let go with no speed and no spin:\n  ${lines.join("\n  ")}`);
    expect(walks, "walks for an edge in all").toBeGreaterThan(SLOW_AT.length);
    expect(most, `the most things read in a tick played ahead, of a list ${long} long`).toBeLessThan(long);
  });
  // The pile's rule asked twice at one place (the lead's B3241 (3), Dec 7, 2026). In a tick played ahead it is
  // asked at each step's start, after each piece, and at the tick's end; a thing that falls straight down is
  // asked of at one place (x, z) through its whole fall, at other heights. What covers a place does not change
  // with the height asked at, nor while the fall is played.
  it("the pile's rule, asked again at the place it was last asked at, does not look through the things again: the keys let go from a still hand at those six places", () => {
    const lines: string[] = [];
    let asks = 0;
    let looks = 0;
    for (const at of SLOW_AT) {
      const a = keysLetGo(at, [0, 0, 0]).ahead;
      asks += a.sameAsks;
      looks += a.sameLooks;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}): ${a.ticks} ticks played ahead, ${a.walks} walks, ${a.sameAsks} of them asked at the place last asked at, ${a.sameLooks} of those looked through the things again; ${(a.things / a.ticks).toFixed(1)} things a tick`);
    }
    console.log(`MEASURED the pile's rule asked again at one place in the ticks played ahead, the keys let go with no speed and no spin:\n  ${lines.join("\n  ")}`);
    expect(asks, "times asked at the place last asked at").toBeGreaterThan(100);
    expect(looks, "times of those the rule looked through the things again").toBe(0);
  });
  // The fall's own rule (the lead's B3211 (3), Dec 7, 2026). Before every tick played ahead the fall is asked
  // whether the thing is still over the table and off every standing thing (whyNoFall, `clear`). For that it
  // worked out, on every tick, how tall the thing is as it is turned, and the gap from its middle to a standing
  // thing's outline (to one at the least: the first is asked whatever its circle says). MEASURED in a probe
  // (not in the repo), 24 let-goes, 1,863 askings: 7.98 ms in the rule, beside the group. A thing that does not
  // turn is as tall on every tick; an outline is asked only where the thing's circle cannot tell.
  it("the fall's own rule works out how tall the thing is once a fall while it does not turn, and asks a standing thing's outline on fewer than one tick in ten: the keys let go from a still hand and from a hand 5 mm a tick down, at those six places", () => {
    const lines: string[] = [];
    let falls = 0;
    let ticks = 0;
    let talls = 0;
    let gaps = 0;
    for (const by of [[0, 0, 0], [0, -0.005, 0]] as [number, number, number][]) for (const at of SLOW_AT) {
      const got = keysLetGo(at, by);
      const a = got.ahead;
      falls += got.atOnce;
      ticks += a.ticks;
      talls += a.talls;
      gaps += a.gaps;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${by[1] === 0 ? "still" : "5 mm a tick down"}: ${got.atOnce} fall(s), ${a.ticks} ticks played ahead; how tall worked out ${a.talls} times, outlines asked ${a.gaps} times`);
    }
    console.log(`MEASURED the fall's own rule in the ticks played ahead, the keys:\n  ${lines.join("\n  ")}\n  in all: ${falls} falls, ${ticks} ticks, how tall ${talls} times, outlines ${gaps} times`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(talls, "times how tall it is was worked out, against the falls").toBeLessThanOrEqual(falls);
    expect(gaps, "times a standing thing's outline was asked, against a tenth of the ticks").toBeLessThan(ticks / 10);
  });
  // The thing's reach in the fall's own rule (the lead's B3282 (1), Dec 7, 2026: "The reach kept while the thing
  // does not turn: YES. It lands as a row red first and its mend"). Before every tick played ahead the rule
  // worked out the thing's reach again: its outline at the place it has come to, and the farthest of that
  // outline's corners from its middle. The outline of a thing that does not turn is the same outline at
  // another place, so its reach is the same but for the last bit of the sum. The 24 let-goes are read twice
  // on one seed, and where and how the keys end is the same both times.
  it("the fall's own rule works out the thing's reach once a fall while it does not turn: the keys let go at those six places from a still hand, a hand 5 mm a tick down, 5 mm a tick toward the middle and 20 mm a tick toward the middle; read twice on one seed, the 24 ends are the same both times", () => {
    const HOW: [string, [number, number, number]][] = [["still", [0, 0, 0]], ["5 mm a tick down", [0, -0.005, 0]], ["5 mm a tick toward the middle", [0.005, 0, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]];
    const hashOf = (ends: string): number => {
      let h = 0;
      for (let i = 0; i < ends.length; i++) h = (h * 31 + ends.charCodeAt(i)) | 0;
      return h;
    };
    const lines: string[] = [];
    const hashes: number[] = [];
    let falls = 0;
    let ticks = 0;
    let reaches = 0;
    for (let time = 0; time < 2; time++) {
      let ends = "";
      for (const at of SLOW_AT) for (const [how, by] of HOW) {
        const got = keysLetGo(at, by);
        ends += `${got.end[0]},${got.end[1]},${got.end[2]},${got.asleep},${got.where};`;
        if (time > 0) continue;
        const a = got.ahead;
        falls += got.atOnce;
        ticks += a.ticks;
        reaches += a.reaches;
        lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}: ${got.atOnce} fall(s), ${a.ticks} ticks played ahead; the reach worked out ${a.reaches} times`);
      }
      hashes.push(hashOf(ends));
    }
    console.log(`MEASURED the reach in the fall's own rule in the ticks played ahead, the keys:\n  ${lines.join("\n  ")}\n  in all: ${falls} falls, ${ticks} ticks, the reach ${reaches} times; the 24 ends' hash, read twice: ${hashes[0]} and ${hashes[1]}`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(hashes[1], "the 24 ends' hash on the second reading, against the first").toBe(hashes[0]);
    expect(reaches, "times the reach was worked out, against the falls").toBeLessThanOrEqual(falls);
  });
  // The in-air stretch of a fall played ahead (the lead's B3331 (2), Dec 8, 2026: "the in-air stretch of a fall
  // played ahead is worked out ... (no engine tick until the first touch) and the refusal checks run on those
  // points; a row red first"). MEASURED before (a probe, not in the repo): of the slowest let-go tick of the
  // keys (2.02 to 2.22 ms) 1,470 to 1,530 us are its 193 ticks played ahead, and each of its six falls is in
  // the air, over every top, for most of them. A tick on which the thing can meet nothing needs none of the
  // engine's reads (the top under it, the men, the table's side, the pile's rule, the edges). A count, not a
  // time: AHEAD_TALLY.engine, the ticks played ahead that the engine stepped.
  it("a tick played ahead on which the thing can meet nothing is not stepped by the engine: of the ticks played ahead for the keys let go at those six places from a still hand, a hand 5 mm a tick down, 5 mm a tick toward the middle and 20 mm a tick toward the middle, fewer than half are the engine's, in all and at the let-go with the most ticks", () => {
    const HOW: [string, [number, number, number]][] = [["still", [0, 0, 0]], ["5 mm a tick down", [0, -0.005, 0]], ["5 mm a tick toward the middle", [0.005, 0, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]];
    const lines: string[] = [];
    let ticks = 0;
    let engine = 0;
    let most = { ticks: 0, engine: 0, said: "" };
    for (const at of SLOW_AT) for (const [how, by] of HOW) {
      const got = keysLetGo(at, by);
      const a = got.ahead;
      ticks += a.ticks;
      engine += a.engine;
      const said = `(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}`;
      if (a.ticks > most.ticks) most = { ticks: a.ticks, engine: a.engine, said };
      lines.push(`${said}: ${got.atOnce} fall(s), ${a.ticks} ticks played ahead, the engine's ${a.engine}`);
    }
    console.log(`MEASURED the ticks played ahead that the engine stepped, the keys:\n  ${lines.join("\n  ")}\n  in all: ${ticks} ticks played ahead, the engine's ${engine}; the most at ${most.said}: ${most.ticks}, the engine's ${most.engine}`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(engine, `the engine's ticks of the ${ticks} played ahead, against half of them`).toBeLessThan(ticks / 2);
    expect(most.engine, `the engine's ticks of the ${most.ticks} played ahead at ${most.said}, against half of them`).toBeLessThan(most.ticks / 2);
  });
  // The same falls by the engine's tick and by the in-air sums (the lead's B3331 (2): "a print that the keys' 24
  // let-goes come to rest the same as before"). AHEAD_IN_AIR.on off is the fall as it was played before.
  it("the keys' 24 let-goes end the same with the in-air sums off and on: where the keys are, asleep or not, on what, and by which rule, number for number", () => {
    const HOW: [string, [number, number, number]][] = [["still", [0, 0, 0]], ["5 mm a tick down", [0, -0.005, 0]], ["5 mm a tick toward the middle", [0.005, 0, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]];
    const hashOf = (ends: string): number => {
      let h = 0;
      for (let i = 0; i < ends.length; i++) h = (h * 31 + ends.charCodeAt(i)) | 0;
      return h;
    };
    const read = (on: boolean) => {
      AHEAD_IN_AIR.on = on;
      try {
        let ends = "";
        let engine = 0;
        let ticks = 0;
        for (const at of SLOW_AT) for (const [, by] of HOW) {
          const got = keysLetGo(at, by);
          ends += `${got.end[0]},${got.end[1]},${got.end[2]},${got.asleep},${got.where},${got.rule},${got.atOnce};`;
          engine += got.ahead.engine;
          ticks += got.ahead.ticks;
        }
        return { ends, engine, ticks };
      } finally {
        AHEAD_IN_AIR.on = true;
      }
    };
    const off = read(false);
    const on = read(true);
    console.log(`MEASURED the keys' 24 let-goes with the in-air sums off and on: ${off.ticks} and ${on.ticks} ticks played ahead, the engine's ${off.engine} and ${on.engine}; the 24 ends' hash ${hashOf(off.ends)} and ${hashOf(on.ends)}`);
    expect(off.engine, "off: every tick played ahead is the engine's").toBe(off.ticks);
    expect(on.ticks, "ticks played ahead, on against off").toBe(off.ticks);
    expect(on.ends, "the 24 ends, on against off").toBe(off.ends);
  });
  // Tick against tick. A thing put anywhere over the table with any speed and spin: where the in-air sums take
  // the tick, the engine's tick of the same thing on the same table gives the same numbers, every one; where
  // they do not take it, they have changed nothing. The places are over the whole table and from the felt to
  // 0.5 m over it, so many of them are in reach of a top, a man or the felt in the tick.
  it("a tick the in-air sums take is the engine's tick to the last bit, and a tick they do not take is left untouched: the keys, the roll and the house card at 6,000 places over the table with speeds to 3.3 m/s and spins to 12 rad/s", () => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);
    for (let tick = 0; tick < 3; tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
    const rnd = createRandom(config.seed).stream("tests.table.letgo.in-air");
    const said = (t: Thing): string => JSON.stringify([t.p, t.q, t.v, t.w, t.where, t.asleep, t.heldBy, t.data]);
    const lines: string[] = [];
    let taken = 0;
    let left = 0;
    let differ = 0;
    let touchedWhenLeft = 0;
    let first = "";
    for (const kind of ["keys", "roll", "house_card"]) {
      const t = world.things.list.find((g) => g.kind === kind) as Thing;
      expect(t, kind).toBeTruthy();
      let took = 0;
      for (let n = 0; n < 2000; n++) {
        const far = rnd.range(0, TABLE.radius);
        const turn = rnd.range(0, 2 * Math.PI);
        const p: Vec3 = [far * Math.cos(turn), TABLE.feltY + rnd.range(0, 0.5), far * Math.sin(turn)];
        const speed = rnd.range(0, 3.3);
        const way = rnd.range(0, 2 * Math.PI);
        const v: Vec3 = [speed * Math.cos(way), rnd.range(-3.3, 2), speed * Math.sin(way)];
        const w: Vec3 = n % 3 === 0 ? [0, 0, 0] : [rnd.range(-12, 12), rnd.range(-12, 12), rnd.range(-12, 12)];
        const q4 = [rnd.range(-1, 1), rnd.range(-1, 1), rnd.range(-1, 1), rnd.range(-1, 1)];
        const len = Math.hypot(q4[0]!, q4[1]!, q4[2]!, q4[3]!) || 1;
        const q: Quat = n % 4 === 0 ? [t.q[0], t.q[1], t.q[2], t.q[3]] : [q4[0]! / len, q4[1]! / len, q4[2]! / len, q4[3]! / len];
        const make = (): Thing => ({ ...t, p: [p[0], p[1], p[2]], q: [q[0], q[1], q[2], q[3]], v: [v[0], v[1], v[2]], w: [w[0], w[1], w[2]], data: { ...t.data, letGo: n % 2 === 0, path: false }, heldBy: null, where: "air", asleep: false });
        const mine = make();
        const engines = make();
        const listMine = world.things.list.map((g) => (g === t ? mine : g));
        const listEngines = world.things.list.map((g) => (g === t ? engines : g));
        const before = said(mine);
        topsBegin(listMine, mine);
        const took1 = stepAloneInAir(mine, clock);
        stepAlone(listEngines, engines, clock);
        if (took1) {
          taken++;
          took++;
          if (said(mine) !== said(engines)) {
            differ++;
            if (first === "") first = `${kind} at (${p.map((x) => x.toFixed(3)).join(", ")}) with (${v.map((x) => x.toFixed(2)).join(", ")}): ${said(mine)} against ${said(engines)}`;
          }
        } else {
          left++;
          if (said(mine) !== before) touchedWhenLeft++;
        }
      }
      lines.push(`${kind}: taken ${took} of 2,000`);
    }
    console.log(`MEASURED the in-air sums against the engine's tick: ${lines.join("; ")}; in all taken ${taken}, left to the engine ${left}; of those taken, differing from the engine's tick in any number ${differ}; of those left, changed ${touchedWhenLeft}${first === "" ? "" : `\n  the first that differs: ${first}`}`);
    expect(differ, `ticks taken that differ from the engine's${first === "" ? "" : `: ${first}`}`).toBe(0);
    expect(touchedWhenLeft, "ticks not taken that changed the thing").toBe(0);
    expect(taken, "ticks taken, against a quarter of the 6,000").toBeGreaterThan(1500);
    expect(left, "ticks left to the engine, against a quarter of the 6,000").toBeGreaterThan(1500);
  });
  // A falling piece's walk for an edge, again (the lead's B3267 (2), Dec 7, 2026: "the slowest tick by parts").
  // After the fall's own rule was mended, what is left of the slowest let-go tick is the ticks played ahead
  // themselves; MEASURED in a probe (not in the repo, beside the group, 1,845 ticks played ahead, each part
  // with its own timer): of 16.2 us a tick in a piece's parts, 6.3 us in this walk. It walked every standing
  // thing on the table at each asking, about two askings a tick; a piece can come down only on a thing whose
  // circle reaches its own.
  it("a falling piece of a fall played ahead walks the standing things near it for an edge, not all of them: the keys let go from a still hand, from a hand 5 mm a tick down and from a hand 20 mm a tick toward the middle, at those six places, fewer things read in a tick played ahead than stand on the table", () => {
    const lines: string[] = [];
    let most = 0;
    let least = Infinity;
    let stand = Infinity;
    let ticks = 0;
    for (const [how, by] of [["still", [0, 0, 0]], ["5 mm a tick down", [0, -0.005, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]] as [string, [number, number, number]][]) for (const at of SLOW_AT) {
      const a = keysLetGo(at, by).ahead;
      ticks += a.ticks;
      most = Math.max(most, a.edgeThings / a.ticks);
      least = Math.min(least, a.edgeThings / a.ticks);
      stand = Math.min(stand, a.standing);
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}: ${a.ticks} ticks played ahead, ${a.edgeWalks} walks (${(a.edgeWalks / a.ticks).toFixed(2)} a tick) of ${a.edgeThings} things in all: ${(a.edgeThings / a.ticks).toFixed(1)} a tick; ${a.standing} things stand`);
    }
    console.log(`MEASURED the things read for an edge to come down on in the ticks played ahead, the keys:\n  ${lines.join("\n  ")}\n  in all ${ticks} ticks; things read in a tick, the least ${least.toFixed(1)}, the most ${most.toFixed(1)}; the fewest things that stand ${stand}`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(stand, "things that stand on the table or the floor").toBeGreaterThan(10);
    expect(most, `the most things read for an edge in a tick played ahead, against the ${stand} that stand`).toBeLessThan(stand);
  });
  // The pile's rule at a new place, with many lying things about (the lead's B3282, Dec 7, 2026: "the tick
  // played ahead with many things about, a count row first"). A thing that goes sideways asks the rule at a new
  // place on every tick, and at each the rule asks every lying thing within 0.13 m whether its outline holds
  // the place; for a box that is the thing's turn worked out (its yaw, a sine and a cosine). MEASURED in a
  // probe (not in the repo, 96 let-goes of the keys): of 55,496 outlines asked 6,856 held the place. A box
  // holds no place farther from its middle than its own corner is.
  it("the pile's rule works out a lying thing's turn only where the place is no farther from its middle than its corner: the keys let go from a hand 5 mm and 20 mm a tick toward the middle at those six places, the turn worked out for fewer than half the outlines asked in that tick", () => {
    const lines: string[] = [];
    let holds = 0;
    let turns = 0;
    for (const [how, by] of [["5 mm a tick toward the middle", [0.005, 0, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]] as [string, [number, number, number]][]) for (const at of SLOW_AT) {
      const a = keysLetGo(at, by).ahead;
      holds += a.holds;
      turns += a.turns;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}: ${a.ticks} ticks played ahead; outlines asked ${a.holds} (${(a.holds / Math.max(1, a.ticks)).toFixed(1)} a tick), the turn worked out ${a.turns}`);
    }
    console.log(`MEASURED the lying things' outlines asked in the tick the keys are let go:\n  ${lines.join("\n  ")}\n  in all: outlines asked ${holds}, the turn worked out ${turns} (${((100 * turns) / Math.max(1, holds)).toFixed(0)} in 100)`);
    expect(holds, "outlines asked").toBeGreaterThan(2000);
    expect(turns, "times the turn was worked out, against half the outlines asked").toBeLessThan(holds / 2);
  });
  // The guard of that mend: footprintHolds's answer against the sum it made before (the turn worked out at
  // every place), written out here.
  it("a lying box's outline holds a place or not as the turn worked out says, at every place asked: seven kinds of box at 41 turns, over a grid of 5 mm about each and at its four corners, a hair inside and a hair outside each", () => {
    const held = (g: Thing, x: number, z: number): boolean => {
      const size = kindOf(g.kind).size;
      const dx = x - g.p[0];
      const dz = z - g.p[2];
      if (Math.abs(dx) > 0.13 || Math.abs(dz) > 0.13) return false;
      const least = Math.min(size[0], size[2]) / 2;
      if (dx * dx + dz * dz <= least * least) return true;
      const yaw = yawOf(g.q);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      return Math.abs(dx * c - dz * s) <= size[0] / 2 && Math.abs(dx * s + dz * c) <= size[2] / 2;
    };
    const HAIRS = [0, 1e-15, -1e-15, 1e-12, -1e-12, 1e-9, -1e-9, 1e-6, -1e-6];
    let asked = 0;
    let yes = 0;
    let atCorners = 0;
    let differ = 0;
    let first = "";
    for (const kind of ["card", "stack", "bill", "ranking_card", "house_card", "matchbook", "print"]) {
      const size = kindOf(kind).size;
      for (let n = 0; n < 41; n++) {
        const yaw = n < 37 ? (n * Math.PI) / 18 : [1e-9, 0.7853981633974483, 1.5707963267948966, 2.1][n - 37]!;
        const g = { id: "lying", kind, p: [0.31 - 0.01 * n, 0.8, -0.17 + 0.007 * n], q: qLying(yaw), v: [0, 0, 0], w: [0, 0, 0], data: {}, heldBy: null, where: "table" } as unknown as Thing;
        const ask = (x: number, z: number) => {
          asked++;
          const was = held(g, x, z);
          const is = footprintHolds(g, x, z);
          if (was) yes++;
          if (was !== is) {
            differ++;
            first ||= `${kind} turned ${yaw.toFixed(4)} at (${x}, ${z}): ${is}, the turn worked out says ${was}`;
          }
        };
        for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) ask(g.p[0] + 0.005 * i + 0.0007, g.p[2] + 0.005 * j - 0.0011);
        const at = yawOf(g.q);
        const c = Math.cos(at);
        const s = Math.sin(at);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const hair of HAIRS) {
          const lx = (sx * size[0] * (1 + hair)) / 2;
          const lz = (sz * size[2] * (1 + hair)) / 2;
          atCorners++;
          ask(g.p[0] + lx * c + lz * s, g.p[2] - lx * s + lz * c);
        }
      }
    }
    console.log(`MEASURED a lying box's outline against the turn worked out: ${asked} places asked (${atCorners} of them at a corner or a hair from one), ${yes} held; ${differ} differ${first ? `; the first: ${first}` : ""}`);
    expect(asked, "places asked").toBeGreaterThan(500_000);
    expect(yes, "places held").toBeGreaterThan(10_000);
    expect(differ, `places where the answer differs${first ? `: ${first}` : ""}`).toBe(0);
  });
  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit: five things on a night with every seat's cards lying, walked over the felt in steps of 7 mm and in leaps, at six heights a place", () => {
    const { world } = night();
    let asked = 0;
    let held = 0;
    let differ = 0;
    let wholeRead = 0;
    let nearRead = 0;
    const lines: string[] = [];
    for (const kind of ["keys", "glass", "card", "house_card", "ranking_card"]) {
      const t = world.things.list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You")) as Thing;
      const copy: Thing = { ...t, p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]], v: [0, 0, 0], w: [0, 0, 0], data: { ...t.data }, heldBy: null };
      const list = world.things.list.map((g) => (g === t ? copy : g));
      // A way over the felt: from one side to the other through the rows of cards in steps of 7 mm, then leaps.
      const way: [number, number][] = [];
      for (let k = 0; k <= 160; k++) way.push([-0.56 + k * 0.007, 0.3 * Math.sin(k / 9)]);
      for (let k = 0; k < 40; k++) way.push([0.5 * Math.cos(k * 2.4), 0.5 * Math.sin(k * 2.4)]);
      way.push([t.p[0], t.p[2]], [NaN, 0], [t.p[0] + 0.001, t.p[2]]);
      const read = (near: boolean): number[] => {
        const out: number[] = [];
        const before = PILE_TALLY.things;
        if (near) aheadBegins(list, copy);
        try {
          for (const [x, z] of way) {
            // Six heights at one place, one after the other (asked again at the place last asked at), then a place beside it, twice.
            for (const y of [t.p[1], t.p[1] + 0.0005, t.p[1] + 0.02, 1.4, t.p[1] - 0.0003, TABLE.feltY + 0.0004]) {
              copy.p[0] = x;
              copy.p[1] = y;
              copy.p[2] = z;
              out.push(pileUnder(list, copy));
            }
            out.push(pileAt(list, copy, x + 0.003, z - 0.002), pileAt(list, copy, x + 0.003, z - 0.002));
          }
        } finally {
          aheadEnds();
        }
        if (near) nearRead += PILE_TALLY.things - before;
        else wholeRead += PILE_TALLY.things - before;
        return out;
      };
      const whole = read(false);
      const near = read(true);
      let d = 0;
      let h = 0;
      for (let i = 0; i < whole.length; i++) {
        if (!Object.is(whole[i], near[i])) d++;
        if (whole[i]! > 0) h++;
      }
      asked += whole.length;
      held += h;
      differ += d;
      lines.push(`${kind}: ${whole.length} asked, ${h} with something under, ${d} differ`);
    }
    console.log(`MEASURED the pile's rule, the things near against the whole list:\n  ${lines.join("\n  ")}\n  things read: ${wholeRead} from the whole list, ${nearRead} from the things near`);
    expect(asked, "numbers asked").toBeGreaterThan(8000);
    expect(held, "numbers with something under the place").toBeGreaterThan(200);
    expect(differ, "numbers that differ").toBe(0);
    expect(nearRead, "things read from the things near").toBeLessThan(wholeRead / 2);
  });
  it("a fall stepped alone comes out the same, tick for tick and to the last bit, read from the things near as from the whole list: the keys, a die, the player's glass, a card and the house card dropped over every standing thing's rim and over the felt between, on a night with every seat's cards lying", () => {
    const { world } = night();
    const standing = world.things.list.filter((g) => !isFlat(g) && g.heldBy === null && g.where === "table" && !g.data?.path);
    let falls = 0;
    let ticks = 0;
    let differ = 0;
    let onEdge = 0;
    let onPile = 0;
    let whole = 0;
    let near = 0;
    const lines: string[] = [];
    for (const kind of ["keys", "die", "glass", "card", "house_card"]) {
      const t = world.things.list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You")) as Thing;
      let d = 0;
      let n = 0;
      let e = 0;
      for (let k = 0; k < standing.length + 12; k++) for (let a = 0; a < 4; a++) {
        // Over a standing thing's rim, a little inside it; or over the felt, going sideways.
        const g = standing[k];
        const turn4 = (a * Math.PI) / 2 + 0.3;
        const from: Vec3 = g && g !== t
          ? [g.p[0] + 0.8 * radiusOf(g) * Math.cos(turn4), g.p[1] + halfOf(g) + 0.25, g.p[2] + 0.8 * radiusOf(g) * Math.sin(turn4)]
          : [0.45 * Math.cos(k * 1.7 + a), TABLE.feltY + 0.3, 0.45 * Math.sin(k * 1.7 + a)];
        const v: Vec3 = g && g !== t ? [0, 0, 0] : [0.9 * Math.cos(turn4), 0, 0.9 * Math.sin(turn4)];
        const read = (isNear: boolean): string[] => {
          const copy: Thing = { ...t, p: [from[0], from[1], from[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]], v: [v[0], v[1], v[2]], w: [0, 0, 0], data: { ...t.data, path: false }, heldBy: null, asleep: false, where: "air" };
          const list = world.things.list.map((h) => (h === t ? copy : h));
          const out: string[] = [];
          const before = PILE_TALLY.things + PILE_TALLY.edgeThings;
          if (isNear) aheadBegins(list, copy);
          try {
            for (let i = 0; i < 150; i++) {
              const lies = stepAlone(list, copy, clock);
              out.push(JSON.stringify([copy.p, copy.q, copy.v, copy.w, copy.where, copy.asleep, copy.data, lies].map((x) => (Object.is(x, -0) ? "-0" : x))));
              if (!isNear && typeof copy.data.edge === "string" && copy.data.edge !== "" && copy.data.edge !== "rail") e++;
              if (lies) break;
            }
          } finally {
            aheadEnds();
          }
          if (isNear) near += PILE_TALLY.things + PILE_TALLY.edgeThings - before;
          else {
            whole += PILE_TALLY.things + PILE_TALLY.edgeThings - before;
            if (pileUnder(list, copy) > 0) onPile++;
          }
          return out;
        };
        const one = read(false);
        const two = read(true);
        n += one.length;
        falls++;
        if (one.length !== two.length) d++;
        else for (let i = 0; i < one.length; i++) if (one[i] !== two[i]) { d++; break; }
      }
      ticks += n;
      differ += d;
      onEdge += e;
      lines.push(`${kind}: ${n} ticks, ${e} of them stopped on a standing thing's edge, ${d} falls differ`);
    }
    console.log(`MEASURED falls stepped alone, the things near against the whole list (${standing.length} things stand):\n  ${lines.join("\n  ")}\n  ${falls} falls, ${onPile} end with something flat under them; things read: ${whole} from the whole list, ${near} from the things near`);
    expect(falls, "falls").toBeGreaterThan(200);
    expect(onEdge, "ticks stopped on a standing thing's edge").toBeGreaterThan(20);
    expect(onPile, "falls that end with something flat under them").toBeGreaterThan(5);
    expect(differ, "falls that differ").toBe(0);
    expect(near, "things read from the things near").toBeLessThan(whole / 2);
  });
  it("THE TRIAL (LET_GO_TRIAL.spread, off in the night): the keys let go from a hand going 5 mm a tick down at those six places: no tick plays more than one fall ahead; while a fall is owed the keys do not move, for no more than five ticks; they end where they end with the trial off", () => {
    const lines: string[] = [];
    let most = 0;
    let longest = 0;
    let moved = 0;
    let apart = 0;
    try {
      for (const at of SLOW_AT) {
        LET_GO_TRIAL.spread = false;
        const off = keysLetGo(at, [0, -0.005, 0]);
        LET_GO_TRIAL.spread = true;
        const on = keysLetGo(at, [0, -0.005, 0]);
        const d = 1000 * Math.hypot(on.end[0] - off.end[0], on.end[1] - off.end[1], on.end[2] - off.end[2]);
        most = Math.max(most, on.atOnce, on.mostLater);
        longest = Math.max(longest, on.owedTicks);
        moved = Math.max(moved, on.movedOwedMm);
        apart = Math.max(apart, d);
        lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}): off ${off.atOnce} in the let-go tick; on ${on.atOnce} in it and at most ${on.mostLater} in a tick after, a fall owed over ${on.owedTicks} ticks, moved ${on.movedOwedMm.toFixed(3)} mm in them; ends ${d.toFixed(3)} mm apart`);
        expect(on.asleep && on.where === "table", `at rest on the table after (${at.join(", ")})`).toBe(true);
        expect(on.rule, `the rule named after (${at.join(", ")})`).toBe(off.rule);
      }
    } finally {
      LET_GO_TRIAL.spread = false;
    }
    console.log(`MEASURED the six falls spread over the ticks that follow (a trial, off in the night), the keys:\n  ${lines.join("\n  ")}`);
    expect(most, "the most falls played ahead in one tick").toBe(1);
    expect(longest, "ticks with a fall owed").toBeLessThanOrEqual(LET_GO.shares.length - 1);
    expect(moved, "mm moved while a fall is owed").toBe(0);
    expect(apart, "mm between the two ends").toBeLessThan(1e-6);
  });
});

// THE SEARCH FOR A FREE PLACE (the lead's B3172 (3), Dec 7, 2026): asked of the glass, the keys, the roll and the
// house card on a night with every seat's five cards lying, at 69 places over the felt, three ways: any distance;
// no farther than LET_GO.nearHomeM; any distance but not within 0.12 m of (-0.45, 0). SEARCH_TALLY.cells counts
// the grid's cells whose distance from the asked place a search works out.
describe("the search for a free place on the felt (B3172, 3)", () => {
  const ASKED: [number, number][] = [];
  for (let ix = -4; ix <= 4; ix++) for (let iz = -4; iz <= 4; iz++) if (Math.hypot(ix, iz) <= 4.5) ASKED.push([ix * 0.113 + 0.003, iz * 0.113 - 0.002]);
  const notThere = (x: number, z: number): boolean => Math.hypot(x + 0.45, z) >= 0.12;
  const WAYS: { name: string; most: number; may?: (x: number, z: number) => boolean }[] = [
    { name: "any distance", most: Infinity },
    { name: "no farther than nearHomeM", most: LET_GO.nearHomeM },
    { name: "not within 0.12 m of (-0.45, 0)", most: Infinity, may: notThere },
  ];
  const asked = () => {
    const { world } = night();
    const list = world.things.list;
    const out: { what: string; near: [number, number]; got: [number, number] | null; cells: number; asked: number; gaps: number }[] = [];
    for (const kind of ["glass", "keys", "roll", "house_card"]) {
      const t = list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You"));
      if (!t) continue;
      for (const way of WAYS) for (const near of ASKED) {
        const before = SEARCH_TALLY.cells;
        const asked0 = SEARCH_TALLY.asked;
        const gaps0 = SEARCH_TALLY.gaps;
        const got = freeGridPlaceNear(list, t, t.q, near, way.most, way.may);
        out.push({ what: `${kind}, ${way.name}, asked (${near[0].toFixed(3)}, ${near[1].toFixed(3)})`, near, got: got ? [got[0], got[1]] : null, cells: SEARCH_TALLY.cells - before, asked: SEARCH_TALLY.asked - asked0, gaps: SEARCH_TALLY.gaps - gaps0 });
      }
    }
    return out;
  };
  it("a search works out the distance of no more cells than the square that holds the circle from the asked place to the place it gives, a cell wider on each side", () => {
    const got = asked();
    const g = LET_GO.gridM;
    let over = 0;
    let most = 0;
    let sum = 0;
    let given = 0;
    let worst = "";
    for (const r of got) {
      if (!r.got) continue;
      given++;
      sum += r.cells;
      const d = Math.hypot(r.got[0] - r.near[0], r.got[1] - r.near[1]);
      const bar = (2 * (d / g) + 3) ** 2;
      if (r.cells > most) most = r.cells;
      if (r.cells > bar) {
        over++;
        if (!worst) worst = `${r.what}: ${r.cells} cells, the place given ${(d * 1000).toFixed(1)} mm away, the square ${Math.floor(bar)} cells`;
      }
    }
    console.log(`MEASURED the search for a free place, ${got.length} searches (${given} gave a place): ${Math.round(sum / Math.max(1, given))} cells a search that gave a place, the most ${most}; over the square: ${over}${worst ? `, the first: ${worst}` : ""}`);
    expect(got.length, "searches").toBeGreaterThanOrEqual(4 * 3 * 50);
    expect(given, "searches that gave a place").toBeGreaterThan(got.length / 2);
    expect(over, "searches that worked out more cells than the square").toBe(0);
  });
  // THE SEARCH'S WALK (the lead's B3211 (5), Dec 7, 2026: "Then the search's walk (1.56 ms a search for the
  // glass), its row first."). A cell is taken when a thing is nearer it than the room wanted. The search worked
  // out the gap between the two outlines corner by corner for every cell it asked (and for some, of two things):
  // a count, which does not move with the load. A cell that lies well in a thing is known taken by less.
  it("a cell that lies well in a thing is found taken with no gap between two outlines worked out: over those searches, by kind, the gaps worked out are fewer than half the cells asked", () => {
    const got = asked();
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const kind of ["glass", "keys", "roll", "house_card"]) {
      const mine = got.filter((r) => r.what.startsWith(`${kind},`));
      const cells = mine.reduce((n, r) => n + r.asked, 0);
      const gaps = mine.reduce((n, r) => n + r.gaps, 0);
      lines.push(`${kind}: ${mine.length} searches, ${cells} cells asked (${(cells / Math.max(1, mine.length)).toFixed(1)} a search), ${gaps} gaps worked out (${(gaps / Math.max(1, mine.length)).toFixed(1)} a search, ${((100 * gaps) / Math.max(1, cells)).toFixed(0)} to 100 cells)`);
      bars.push(() => {
        expect(cells, `${kind}: cells asked`).toBeGreaterThan(1000);
        expect(gaps, `${kind}: gaps worked out, against half the cells asked`).toBeLessThan(cells / 2);
      });
    }
    console.log(`MEASURED the search's walk, the gaps between two outlines worked out:\n  ${lines.join("\n  ")}`);
    for (const bar of bars) bar();
  });
  it("every one of those searches gives the place the whole grid laid out and put in order gives, to the last bit, or none where it gives none", () => {
    const { world } = night();
    const list = world.things.list;
    let read = 0;
    let none = 0;
    let differ = 0;
    let first = "";
    for (const kind of ["glass", "keys", "roll", "house_card"]) {
      const t = list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You"));
      if (!t) continue;
      // Asked from on the felt, and from beyond it (a thing on the floor, 1.3 m and 2.5 m out).
      for (const way of WAYS) for (const near of [...ASKED, [1.3, 0.2], [-0.4, -2.5], [0.6, 0.6]] as [number, number][]) {
        const a = freeGridPlaceNear(list, t, t.q, near, way.most, way.may);
        const b = freeGridPlaceByRows(list, t, t.q, near, way.most, way.may);
        read++;
        if (!b) none++;
        if ((a === null) !== (b === null) || (a && b && (a[0] !== b[0] || a[1] !== b[1]))) {
          differ++;
          if (!first) first = `${kind}, ${way.name}, asked (${near.join(", ")}): ${a ? a.join(", ") : "none"} against ${b ? b.join(", ") : "none"}`;
        }
      }
    }
    console.log(`MEASURED the search in rings against the whole grid in order: ${read} searches, ${none} with no place by either, ${differ} differ${first ? `, the first: ${first}` : ""}`);
    expect(read, "searches").toBeGreaterThanOrEqual(4 * 3 * 50);
    expect(differ, "searches whose place differs").toBe(0);
  });
  it("a search asks its caller's rule (`may`) of no cell that is not free: the rule can be dear (a man's head read down a whole leg), the gap to the things is not", () => {
    const { world } = night();
    const list = world.things.list;
    let searches = 0;
    let asked = 0;
    let notFree = 0;
    for (const kind of ["glass", "keys", "roll", "house_card"]) {
      const t = list.find((g) => g.kind === kind && (kind !== "glass" || g.owner === "You"));
      if (!t) continue;
      for (const near of ASKED) {
        const cells: [number, number][] = [];
        freeGridPlaceNear(list, t, t.q, near, Infinity, (x, z) => {
          cells.push([x, z]);
          return notThere(x, z);
        });
        searches++;
        asked += cells.length;
        // Free or not: a search with no rule, asked of that cell alone (no farther than a millionth of a mm).
        for (const c of cells) if (freeGridPlaceNear(list, t, t.q, c, 1e-9) === null) notFree++;
      }
    }
    console.log(`MEASURED the cells a search asks its caller's rule of: ${searches} searches, ${asked} cells asked, ${notFree} of them not free`);
    expect(searches, "searches").toBeGreaterThanOrEqual(4 * 50);
    expect(notFree, "cells asked that are not free").toBe(0);
  });
});
