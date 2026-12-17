// THE KEYS' OWN PLACE, EMPTY AND TAKEN, BY THE HANDS (the lead's B10424, B10428 and B10430, Dec 17, 2026: "isolate
// the blocked keys proof in a separate file/row ... with a real obstacle and an empty-spot sibling, not a
// conditional waiver on the ordinary throws").
//
// kit/13-SHOP.md, section 7: the things in shop.alwaysComeBack are never lost; one that leaves the table is back
// within shop.returnSeconds. The keys have a place of their own (data.homeX, data.homeZ). This file plays two
// nights that are the same night (night.later, seed 1987, the cards played by the game's made-up player) and the
// same hands to the tick, but for ONE thing: where the right hand stands the player's own whiskey bottle before
// the left hand throws the keys off the table.
//   THE SIBLING, the place empty: the bottle is stood back where it was. Nothing lies on the keys' place when they
//   leave the hand or when they arrive. They are at rest within 5 mm of their place inside shop.returnSeconds and
//   lie on it to 1 mm for 240 ticks: the old bars, as they are.
//   THE OBSTACLE, the place taken: the bottle is stood on the keys' place. It is at rest there, the right hand home,
//   before the keys leave the left; it is read on every tick from then to the end and must not move at all. The
//   keys are at rest inside shop.returnSeconds on a free place: whole on the felt, in the player's reach,
//   LANDING.clearM clear of every thing on the table; and lie there to 1 mm for 240 ticks.
// No thing is written, no field set: the bottle and the keys move by the hands' own take, put and toss. No tick
// of a night is written here. Bars are in ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { footprintOf, gapBetween, LANDING } from "../src/scenes/table/landing";
import { insideReach, TABLE } from "../src/scenes/table/layout";
import { LET_GO } from "../src/scenes/table/letgo";
import { alwaysComesBack, homeOf } from "../src/scenes/table/queries";
import { isFlat } from "../src/scenes/table/things";

const RETURN_TICKS = Math.round(config.shop.returnSeconds * config.clock.tickHz);
const LIE_TICKS = 240;
const mm = (m: number): string => (m * 1000).toFixed(1);
const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
const at3 = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;

/** The other things at rest on the table that lie on `t`'s own place, as the table reads a taken home (letgo.ts). */
const onItsPlace = (world: World, t: Thing): string[] => {
  const home = homeOf(world.things, t)!;
  const poly = footprintOf({ ...t, p: [home.at[0], t.p[1], home.at[1]], q: home.q, data: { ...t.data, tip: false } } as Thing);
  const reach = Math.max(...poly.map((c) => Math.hypot(c[0] - home.at[0], c[1] - home.at[1])));
  const k = Math.max(0, reach - LET_GO.homeLapM) / Math.max(reach, 1e-9);
  const inner = poly.map((c): [number, number] => [home.at[0] + (c[0] - home.at[0]) * k, home.at[1] + (c[1] - home.at[1]) * k]);
  return world.things.list
    .filter((g) => g !== t && g.where === "table" && g.heldBy === null && g.data.path !== true)
    .filter((g) => (isFlat(g) ? gapBetween(inner, footprintOf(g)) <= 0 : gapBetween(poly, footprintOf(g)) < LET_GO.homeClearM))
    .map((g) => g.id);
};

/** What is wrong with where `t` lies as a place the player can see and take it from, or nothing. */
const faultsOfThePlace = (world: World, t: Thing): string[] => {
  const poly = footprintOf(t);
  const faults: string[] = [];
  const out = Math.max(...poly.map((c) => Math.hypot(c[0], c[1])));
  if (out > TABLE.feltRadius + 1e-6) faults.push(`it reaches ${mm(out)} mm from the table's middle, past the felt's ${mm(TABLE.feltRadius)}`);
  if (!insideReach([t.p[0], t.p[2]])) faults.push("it lies out of the player's reach");
  for (const g of world.things.list) {
    if (g === t || g.where !== "table") continue;
    const gap = gapBetween(poly, footprintOf(g));
    if (gap < LANDING.clearM - 1e-6) faults.push(`${g.id} is ${mm(gap)} mm from it, under ${mm(LANDING.clearM)}`);
  }
  return faults;
};

/**
 * The night played to its first dealt hand; the left hand takes the keys and keeps them; the right hand takes the
 * whiskey bottle and stands it at `standAt(keys' place, where the bottle was)`; when the bottle is at rest with
 * the right hand home, 120 ticks are let go by; the left hand throws the keys off the table. Played until the keys
 * have lain at rest LIE_TICKS ticks (or 300 ticks and twice shop.returnSeconds have gone).
 */
const play = (standAt: (place: readonly [number, number], was: readonly [number, number]) => [number, number]) => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w),
  } as unknown as InputSource);
  const rows: { tick: number; what: string; id: string; on: string | null }[] = [];
  const step = (ticks: number, until?: () => boolean): boolean => {
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      for (const h of world.things.happened) rows.push({ tick: world.tick, what: h.what, id: h.id, on: h.on ?? null });
      if (until?.()) return true;
    }
    return false;
  };
  const thing = (id: string): Thing => world.things.list.find((t) => t.id === id)!;
  const dealt = step(20_000, () => world.game.view?.stage === "before_draw" && (world.game.view?.potDollars ?? 0) > 0
    && world.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where === "table" && t.asleep && t.data.spot === "row" && t.data.path !== true).length === 5);
  expect(dealt, "no hand lay dealt with the player's five cards at rest in 20,000 ticks").toBe(true);

  const keys = thing("keys");
  const bottle = thing("whiskey_bottle");
  const home = homeOf(world.things, keys)!.at;
  const place: Vec3 = [home[0], 0, home[1]];
  expect(alwaysComesBack(keys), "the keys are of shop.alwaysComeBack").toBe(true);
  expect(`${keys.owner} ${keys.where} ${keys.asleep ? "at rest" : "moving"} ${keys.heldBy}`, "the keys before any hand").toBe("You table at rest null");
  expect(flat(keys.p, place), "the keys lie on their own place before any hand, to 1 mm").toBeLessThanOrEqual(0.001);
  expect(`${bottle.owner} ${bottle.where} ${bottle.asleep ? "at rest" : "moving"} ${bottle.heldBy}`, "the bottle before any hand").toBe("You table at rest null");
  const bottleWas: [number, number] = [bottle.p[0], bottle.p[2]];
  const to = standAt(home, bottleWas);

  // THE LEFT HAND TAKES THE KEYS AND KEEPS THEM. Their place is empty now.
  hands.add([{ do: "take", hand: "left", thing: "keys" }, { do: "rest", hand: "left" }]);
  expect(step(600, () => keys.heldBy === "left" && hands.idle()), "the left hand took the keys inside 600 ticks").toBe(true);
  expect(onItsPlace(world, keys), "what lies on the keys' place with the keys in the hand and the bottle not yet moved").toEqual([]);

  // THE RIGHT HAND TAKES THE BOTTLE AND STANDS IT. "Stood" is at rest on the table in no hand with the right hand
  // home again (the script run out): as the hand lets it go and draws back the bottle is still settling.
  hands.add([{ do: "take", hand: "right", thing: bottle.id }, { do: "put", hand: "right", at: to }, { do: "rest", hand: "right" }]);
  let bottleHeld = 0;
  const stands = step(900, () => {
    if (bottle.heldBy === "right") bottleHeld++;
    return bottleHeld > 0 && bottle.where === "table" && bottle.asleep && bottle.heldBy === null && bottle.data.path !== true && world.hands.right.holds === null && hands.idle();
  });
  expect(bottleHeld, "ticks the right hand held the bottle").toBeGreaterThan(0);
  expect(stands, `the bottle at rest on the table inside 900 ticks: it is ${bottle.where}, ${bottle.asleep ? "at rest" : "moving"}, at ${at3(bottle.p)}`).toBe(true);
  const stoodFrom = world.tick;
  const stood = [...bottle.p];
  const stoodQ = [...bottle.q];
  const onPlaceStood = onItsPlace(world, keys);

  // The bottle is read on every tick from here to the end: on the table, at rest, in no hand, where it was stood
  // and as it was turned, to the last bit.
  const moved: string[] = [];
  const watch = (): void => {
    if (bottle.where !== "table" || !bottle.asleep || bottle.heldBy !== null || bottle.p.some((v, i) => v !== stood[i]) || bottle.q.some((v, i) => v !== stoodQ[i])) moved.push(`tick ${world.tick}: ${bottle.where}, ${bottle.asleep ? "at rest" : "moving"}, at (${bottle.p.join(", ")})`);
  };
  step(120, () => { watch(); return false; });
  expect(keys.heldBy, "the keys are in the left hand still").toBe("left");

  // THE LEFT HAND THROWS THE KEYS OFF THE TABLE.
  const rowsFrom = rows.length;
  hands.add([{ do: "toss", hand: "left", toward: [-1.4, 1.1] }, { do: "rest", hand: "left" }]);
  let letGo = -1, back = -1, furthest = 0;
  let lay: Vec3 | null = null;
  let onPlaceAtLetGo: string[] = [];
  for (let i = 0; i < 300 + 2 * RETURN_TICKS && !(back >= 0 && world.tick - back >= LIE_TICKS); i++) {
    step(1);
    watch();
    if (letGo < 0 && keys.heldBy !== "left") { letGo = world.tick; onPlaceAtLetGo = onItsPlace(world, keys); }
    if (letGo < 0) continue;
    furthest = Math.max(furthest, flat(keys.p, place));
    const atRest = keys.where === "table" && keys.asleep && keys.heldBy === null && keys.data.path !== true;
    // At rest, and no more than 1 mm from where it first lay at rest: a thing that is moved again begins again.
    const there: boolean = atRest && (lay === null || flat(keys.p, lay) <= 0.001);
    if (!there) { back = -1; lay = null; }
    else if (back < 0) { back = world.tick; lay = [...keys.p] as Vec3; }
  }
  const mine = rows.slice(rowsFrom).filter((r) => r.id === "keys");
  const taken = mine.find((r) => r.what === "came_back");
  const fromHome = flat(keys.p, place);
  const said = `the bottle taken from (${bottleWas.map((v) => v.toFixed(3)).join(", ")}) and stood at rest from tick ${stoodFrom} at ${at3(stood)} (asked for (${to.map((v) => v.toFixed(3)).join(", ")})), on the keys' place (${home.map((v) => v.toFixed(3)).join(", ")}) then: ${onPlaceStood.join(", ") || "nothing"}; the left hand let the keys go on tick ${letGo}, ${letGo - stoodFrom} ticks later, on their place then: ${onPlaceAtLetGo.join(", ") || "nothing"}; ${mm(furthest)} mm at the furthest; the table's rows: ${[...new Set(mine.map((r) => `${r.what} on ${r.on}`))].join(", ") || "none"}; at rest from tick ${back} (${back - letGo} ticks after the let-go${taken ? `, ${back - taken.tick} after ${taken.on} took them` : ""}) at ${at3(keys.p)}, ${mm(fromHome)} mm from their place; lay ${world.tick - back} ticks; on their place at the end: ${onItsPlace(world, keys).join(", ") || "nothing"}; the bottle moved on ${moved.length} ticks`;
  return { world, keys, bottle, home, place, stoodFrom, onPlaceStood, onPlaceAtLetGo, letGo, back, lay, furthest, fromHome, taken, moved, said };
};

describe("the keys thrown off the table by the left hand, their own place empty or taken by the player's bottle stood by his right hand (kit/13-SHOP.md, section 7)", () => {
  it("THE SIBLING, the place empty at the let-go and at the arrival: the keys are at rest within 5 mm of their own place inside shop.returnSeconds and lie on it to 1 mm", { timeout: 120_000 }, () => {
    const r = play((_place, was) => [was[0], was[1]]);
    console.log(`MEASURED the sibling, the keys' place empty: ${r.said}`);
    expect(r.onPlaceStood, `${r.said}: on the keys' place when the bottle stood`).toEqual([]);
    expect(r.letGo, r.said).toBeGreaterThan(r.stoodFrom);
    expect(r.onPlaceAtLetGo, `${r.said}: on the keys' place as they left the hand`).toEqual([]);
    expect(r.moved, "the ticks on which the bottle was not at rest exactly where it was stood").toEqual([]);
    expect(r.furthest, r.said).toBeGreaterThan(0.3);
    expect(r.back, r.said).toBeGreaterThan(0);
    expect(r.back - (r.taken ? r.taken.tick : r.letGo), r.said).toBeLessThanOrEqual(RETURN_TICKS);
    expect(flat(r.lay!, r.place), `${r.said}: where they first lay at rest, from their own place`).toBeLessThanOrEqual(0.005);
    expect(r.world.tick - r.back, `${r.said}: ticks they lay`).toBeGreaterThanOrEqual(LIE_TICKS);
    expect(r.fromHome, `${r.said}: from their own place at the end`).toBeLessThanOrEqual(0.001);
    expect(`${r.keys.owner} ${r.keys.where} ${r.keys.asleep ? "at rest" : "moving"} ${r.keys.heldBy}`, r.said).toBe("You table at rest null");
    expect(onItsPlace(r.world, r.keys), `${r.said}: on the keys' place at the end`).toEqual([]);
  });

  it("THE OBSTACLE, the bottle stood on the place before the keys leave the hand and not moved at all from then on: the keys are at rest inside shop.returnSeconds whole on the felt, in reach and clear of every thing, and lie there to 1 mm", { timeout: 120_000 }, () => {
    const r = play((place) => [place[0], place[1]]);
    console.log(`MEASURED the obstacle, the keys' place taken: ${r.said}`);
    // The obstruction was there before the keys left the hand, and stayed still.
    expect(r.onPlaceStood, `${r.said}: on the keys' place when the bottle stood`).toEqual([r.bottle.id]);
    expect(r.letGo, r.said).toBeGreaterThan(r.stoodFrom);
    expect(r.onPlaceAtLetGo, `${r.said}: on the keys' place as they left the hand`).toEqual([r.bottle.id]);
    expect(r.moved, "the ticks on which the bottle was not at rest exactly where it was stood").toEqual([]);
    expect(onItsPlace(r.world, r.keys), `${r.said}: on the keys' place at the end`).toEqual([r.bottle.id]);
    // The keys left the table and are back in time on a free place the player can see and reach.
    expect(r.furthest, r.said).toBeGreaterThan(0.3);
    expect(r.back, r.said).toBeGreaterThan(0);
    expect(r.back - (r.taken ? r.taken.tick : r.letGo), r.said).toBeLessThanOrEqual(RETURN_TICKS);
    expect(faultsOfThePlace(r.world, r.keys), `${r.said}: what is wrong with where they lie`).toEqual([]);
    expect(r.world.tick - r.back, `${r.said}: ticks they lay`).toBeGreaterThanOrEqual(LIE_TICKS);
    expect(flat(r.keys.p, r.lay!), `${r.said}: from where they first lay at rest`).toBeLessThanOrEqual(0.001);
    expect(`${r.keys.owner} ${r.keys.where} ${r.keys.asleep ? "at rest" : "moving"} ${r.keys.heldBy}`, r.said).toBe("You table at rest null");
  });
});
