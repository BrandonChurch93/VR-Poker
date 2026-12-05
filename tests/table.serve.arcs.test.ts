// How high a served thing is lifted over what lies in its way (ruling B411, 5): an arc rises no higher than
// the top of what it clears plus 50 mm (`LANDING.overTopMostM`). Where a place can only be reached by a
// higher arc, that place is out for that thing and the next place of its list is taken.
//
// Held here, measured without `arcOver`'s own bookkeeping:
//   the way's highest point is read off the way itself (cards.ts, `pathAt`: straight from the start to the
//   place where it comes down, lifted in the middle by `arc`), in 2,001 steps;
//   what it clears is every thing on the table whose outline is within `LANDING.clearM` of what the carried
//   outline sweeps from its start to where it comes down, each at its own top.
// The tables: the ten played nights (tests/table.helpers.ts, `PLAYED_NIGHTS`: the engine's night.later, seeds
// 1 to 10, the made-up player's hands playing), each read at 600, 1,200, 1,800, 2,400, 3,000 and 3,600 ticks
// after the preset's start (60 tables); every order of the menu on each, every place of its list that is clear
// there and the place it takes.
//
// The arc every way of its length has (`PATH.arcPerMetre` x its length + 0.02 m) is not a lift, and is not
// weighed by the rule: it is the way of every carried thing with nothing between.
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import {
  BOUGHT, LANDING, PATH, TABLE, arcOver, comeDownOf, firstClear, footprintOf, gapBetween, hasKind, hullOf, kindOf, orderChoice, orderKind, qTurn, qUnit, riseOf, servePlacesOf, serveSide, serveStart, shapeAt,
  type Flat, type Kind,
} from "../src/scenes/table";
import { PLAYED_NIGHTS } from "./table.helpers";

const ITEMS = Object.keys(BOUGHT);
const plainArc = (far: number): number => PATH.arcPerMetre * far + 0.02;

/** The underside's most over the felt on the way, read off the way in steps. */
const riseRead = (kind: Kind, from: Vec3, arc: number): number => {
  const start = from[1] - kind.size[1] / 2 - TABLE.feltY;
  let most = -Infinity;
  for (let i = 0; i <= 2000; i++) {
    const s = i / 2000;
    most = Math.max(most, start * (1 - s) + arc * 4 * s * (1 - s));
  }
  return most;
};
/** The top, over the felt, of the tallest thing the carried outline passes over, and which thing it is. */
const tallestUnder = (list: readonly Thing[], kind: Kind, from: Vec3, down: Flat, yaw: number): { top: number; id: string } => {
  const swept = hullOf([...shapeAt(kind, from[0], from[2], yaw), ...shapeAt(kind, down[0], down[1], yaw)]);
  let best = { top: -Infinity, id: "nothing" };
  for (const t of list) {
    if (!hasKind(t.kind) || t.heldBy !== null || (t.where !== "table" && t.where !== "air")) continue;
    if (gapBetween(swept, footprintOf(t)) > LANDING.clearM) continue;
    const k = kindOf(t.kind);
    const upright = Math.abs(qTurn(qUnit(t.q), [0, 1, 0])[1]) > 0.99;
    const top = t.p[1] + (upright ? k.size[1] : Math.max(k.size[0], k.size[1], k.size[2])) / 2 - TABLE.feltY;
    if (top > best.top) best = { top, id: `${t.id} (${t.kind})` };
  }
  return best;
};

/** Each table as it lies: the night's seed, the tick it is read on, and a copy of its things. */
const tables: { name: string; list: Thing[] }[] = [];
for (const seed of PLAYED_NIGHTS.seeds) {
  const night = startNight({ preset: PLAYED_NIGHTS.preset, seed, autoplay: PLAYED_NIGHTS.autoplay, script: [] });
  let at = 0;
  for (const tick of PLAYED_NIGHTS.looks) {
    night.engine.step(tick - at);
    at = tick;
    tables.push({ name: `seed ${seed}, tick ${tick}`, list: structuredClone(night.engine.world.things.list) });
  }
}

describe("the arc of a served thing (ruling B411, 5)", () => {
  it("`riseOf` is the highest point of the way as the way itself is read", () => {
    const kind = orderKind(ITEMS[0])!;
    const from = serveStart(kind, 1);
    for (const arc of [0, 0.01, 0.05, 0.1, 0.2, 0.45]) expect(riseOf(from[1] - kind.size[1] / 2 - TABLE.feltY, arc)).toBeCloseTo(riseRead(kind, from, arc), 6);
  });

  it("in the ten played nights, each read at six ticks, no lifted arc rises over the top of what it clears plus 50 mm: every clear place of every list, and the place each order takes", { timeout: 60_000 }, () => {
    expect(LANDING.overTopMostM).toBe(0.05);
    let lifted = 0;
    let places = 0;
    const weigh = (list: readonly Thing[], kind: Kind, at: Flat, yaw: number, down: Flat, arc: number, what: string) => {
      const from = serveStart(kind, serveSide(at[0]));
      places++;
      // The arc is the one the way would be given now, and it is one a thing may be given.
      expect(arc, what).toBe(arcOver(list, kind, from, down, new Set(), yaw));
      expect(arc, what).toBeLessThanOrEqual(LANDING.arcMostM);
      if (arc <= plainArc(Math.hypot(down[0] - from[0], down[1] - from[2])) + 1e-12) return;
      lifted++;
      const under = tallestUnder(list, kind, from, down, yaw);
      expect(under.top, `${what}: lifted over nothing`).toBeGreaterThan(-Infinity);
      expect(riseRead(kind, from, arc), `${what}: arc ${arc.toFixed(3)} m over ${under.id}, its top ${(under.top * 1000).toFixed(0)} mm over the felt`).toBeLessThanOrEqual(under.top + 0.05 + 1e-9);
    };
    for (const { name, list } of tables) {
      for (const item of ITEMS) {
        const kind = orderKind(item)!;
        const from = (at: Flat) => serveStart(kind, serveSide(at[0]));
        servePlacesOf(item).forEach((p, i) => {
          const one = firstClear(list, kind, [p], from).landing;
          if (one) weigh(list, kind, one.at, one.yaw, one.down, one.arc, `${name}, ${item}, place ${i + 1}`);
        });
        const taken = orderChoice(list, item)!.landing;
        if (taken.on === "felt") weigh(list, kind, taken.at, taken.yaw, taken.down, taken.arc, `${name}, ${item}, the place it takes`);
      }
    }
    console.log(`MEASURED over ${tables.length} tables (seeds 1 to 10, ticks ${PLAYED_NIGHTS.looks.join(", ")}): ${places} clear places and taken places weighed, ${lifted} of them reached by a lifted arc, 0 of those over the top of what it clears plus 50 mm`);
    // The test weighed something. (On these 60 tables no lifted arc is left: what lies between is cards, money
    // and glasses, and a lift over any of them carries the thing more than 50 mm over it. The next test has one.)
    expect(places).toBeGreaterThan(1000);
  });

  it("a lift is allowed where it stays within 50 mm of the top of what it clears: over a bottle at the middle of the way, and not over the same bottle further on, nor over a glass", () => {
    const kind = orderKind("flare")!;
    const at: Flat = [0.2, 0.1];
    const from = serveStart(kind, serveSide(at[0]));
    const down = comeDownOf(from, at);
    const far = Math.hypot(down[0] - from[0], down[1] - from[2]);
    const start = from[1] - kind.size[1] / 2 - TABLE.feltY;
    const alone = (who: string, s: number): Thing[] => {
      const t = structuredClone(tables[0].list.find((x) => x.kind === who && x.where === "table" && x.heldBy === null)!);
      t.p = [from[0] + (down[0] - from[0]) * s, t.p[1], from[2] + (down[1] - from[2]) * s];
      return [t];
    };
    // The bottle (0.28 m tall) at the middle: lifted, and its underside's highest point is under 0.28 + 0.05 m.
    const over = arcOver(alone("whiskey_bottle", 0.5), kind, from, down, new Set(), 0);
    expect(over).toBeGreaterThan(plainArc(far) + 0.01);
    expect(Number.isFinite(over)).toBe(true);
    expect(riseRead(kind, from, over)).toBeGreaterThan(0.28);
    expect(riseRead(kind, from, over)).toBeLessThanOrEqual(0.28 + LANDING.overTopMostM + 1e-9);
    expect(riseOf(start, over)).toBeCloseTo(riseRead(kind, from, over), 6);
    // The same bottle at 0.8 of the way: the lift that clears it there is higher than that, and no arc is allowed.
    expect(arcOver(alone("whiskey_bottle", 0.8), kind, from, down, new Set(), 0)).toBe(Infinity);
    // A glass (0.085 m) at 0.8 of the way: the same.
    expect(arcOver(alone("glass", 0.8), kind, from, down, new Set(), 0)).toBe(Infinity);
    // And at the middle the way every thing has goes over the glass with no lift.
    expect(arcOver(alone("glass", 0.5), kind, from, down, new Set(), 0)).toBeCloseTo(plainArc(far), 9);
  });

  it("a place that only a higher arc reaches is out for that thing, and the next place of the list is taken", { timeout: 60_000 }, () => {
    // Found on the played nights: a place the rule alone keeps out. No arc is allowed as the table lies
    // (`arcOver` says Infinity), and with the tallest thing under the way taken off the table the place is clear.
    let seen = 0;
    let nextTaken = 0;
    for (const { name, list } of tables) {
      for (const item of ITEMS) {
        const kind = orderKind(item)!;
        const from = (at: Flat) => serveStart(kind, serveSide(at[0]));
        const places = servePlacesOf(item);
        places.forEach((p, i) => {
          const what = `${name}, ${item}, place ${i + 1}`;
          const start = from(p.at);
          const down = comeDownOf(start, p.at);
          if (arcOver(list, kind, start, down, new Set(), p.yaw) !== Infinity) return;
          const under = tallestUnder(list, kind, start, down, p.yaw);
          const without = list.filter((t) => `${t.id} (${t.kind})` !== under.id);
          if (!firstClear(without, kind, [p], from).landing) return;
          seen++;
          // Out for this thing as the table lies.
          expect(firstClear(list, kind, [p], from).landing, what).toBeNull();
          // The list goes on from it: what is taken from this place on is another place, and this one was tried.
          const rest = firstClear(list, kind, places.slice(i), from);
          if (!rest.landing) return;
          nextTaken++;
          expect(rest.tried, what).toBeGreaterThan(1);
          expect(rest.landing.at, what).not.toEqual(p.at);
          expect(rest.landing.arc, what).toBeLessThanOrEqual(LANDING.arcMostM);
        });
      }
    }
    console.log(`MEASURED over ${tables.length} tables: ${seen} places that only a higher arc reaches; after ${nextTaken} of them a later place of the list is taken`);
    expect(seen).toBeGreaterThan(0);
    expect(nextTaken).toBeGreaterThan(0);
  });
});
