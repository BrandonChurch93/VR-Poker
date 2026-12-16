// The lists of places a bought thing may land on (ruling B371, 4): src/scenes/table/serve-places.json, made
// ahead of time by src/scenes/table/serve-list.ts with the search, read while the game plays by
// `servePlacesOf` and `firstClear`. Held here:
//   the file is what its maker makes now (one test an order of the menu);
//   on T's table the first place of every list is the place the whole search finds; but the first place of
//   an order named in the maker's `LEAVES` (the flare and the bottle rocket, the lead's B4071, 2) leaves each
//   order named beside it a felt place by the search, and no place of its list with more room does;
//   every place of every list, measured here without the maker: inside the reach line, within Sal's reach,
//   its room on the felt with nothing loose on it as the file says and LANDING.clearLeastM or more, and not
//   under a resting hand (promise 2 of tests/table.serve.promises.test.ts, for every place there is).
//   THE FULL ROOM (the maker's F; the shop's builder's ask of Dec 15, 2026): with four orders standing on the
//   felt as the shop's night of eight and its made night lay them, a fifth still finds the felt by its list.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { serveOrder } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import {
  BOUGHT, LANDING, SAL_REACH, comeDownOf, footprintOf, gapBetween, insideReach, landingFor, orderChoice, orderKind, roomAt, serveCarry, servePalm, servePlacesOf, serveSide, serveStart, setPictureT, shapeAt, type Flat,
} from "../src/scenes/table";
import { LEAVES, makeServePlaces, serveFileText } from "../src/scenes/table/serve-list";
import file from "../src/scenes/table/serve-places.json";

const ITEMS = Object.keys(BOUGHT);
const listed = file.places as Record<string, number[][]>;
const pictureT = () => {
  const world = emptyWorld(config, config.seed);
  setPictureT(world.things);
  return world.things.list;
};
const handBoxes = (): Flat[][] => {
  const h = LANDING.handBox;
  return [1, -1].map((s) => [[s * h.x0, h.z0], [s * h.x1, h.z0], [s * h.x1, h.z1], [s * h.x0, h.z1]] as Flat[]);
};

describe("the file of places (src/scenes/table/serve-places.json)", () => {
  it("has a list for every order of the menu and for nothing else, none longer than config.table.serve.placesTriedMost", () => {
    expect(Object.keys(listed)).toEqual(ITEMS);
    for (const item of ITEMS) {
      expect(listed[item].length, item).toBeLessThanOrEqual(config.table.serve.placesTriedMost);
      expect(servePlacesOf(item).length, item).toBe(listed[item].length);
      for (const row of listed[item]) expect(row.length, item).toBe(4);
    }
    // Only what goes by the floor has no place: the boombox (ruling B380, 6).
    expect(ITEMS.filter((item) => listed[item].length === 0)).toEqual(["boombox"]);
  });

  it.each(ITEMS)("%s: the list in the file is the list its maker makes now", { timeout: 60_000 }, (item) => {
    expect(listed[item]).toEqual(makeServePlaces(item));
  });

  it("the file is written as the maker writes it", () => {
    // The rows are compared above; here the text around them, so that `--check` and this test say the same.
    const text = serveFileText({ about: file.about, places: listed as never });
    expect(JSON.parse(text)).toEqual(file);
  });
});

describe("the places of the lists, measured one by one", () => {
  const onT = pictureT();

  it.each(ITEMS.filter((item) => LEAVES[item]))("%s: on T's table the first place leaves each order named beside it in LEAVES a felt place by the search, and no place of its list with more room on T's table does", (item) => {
    // MEASURED before the rule (Dec 8, 2026, tests/table.rocketflare.test.ts): the flare's first place was the
    // whole search's, (0.2, 0.16) turned 105, and with the flare on it the search found the rocket no felt place.
    const kind = orderKind(item)!;
    const places = servePlacesOf(item);
    const leaves = (p: { at: Flat; yaw: number }) => LEAVES[item].every((other) => {
      const k = orderKind(other)!;
      return landingFor(onT, k, serveCarry(k), [shapeAt(kind, p.at[0], p.at[1], p.yaw)]).on === "felt";
    });
    const roomOnT = (p: { at: Flat; yaw: number }) => roomAt(onT, kind, p.at, p.yaw, serveStart(kind, serveSide(p.at[0])));
    expect(leaves(places[0])).toBe(true);
    const first = roomOnT(places[0]);
    expect(first).toBeGreaterThanOrEqual(LANDING.clearLeastM);
    for (const p of places.slice(1)) if (roomOnT(p) > first + 1e-9) expect(leaves(p), `(${p.at[0]}, ${p.at[1]})`).toBe(false);
    const choice = orderChoice(onT, item)!;
    expect(choice.tried).toBe(1);
    expect(choice.landing.at).toEqual(places[0].at);
  });

  it.each(ITEMS.filter((item) => !LEAVES[item]))("%s: on T's table the first place is the place the whole search finds", (item) => {
    const kind = orderKind(item)!;
    const whole = landingFor(onT, kind, serveCarry(kind));
    const places = servePlacesOf(item);
    if (whole.on !== "felt") {
      expect(places.length).toBe(0);
      expect(orderChoice(onT, item)!.landing.on).toBe("floor");
      return;
    }
    expect([places[0].at[0], places[0].at[1]]).toEqual([Number(whole.at[0].toFixed(4)), Number(whole.at[1].toFixed(4))]);
    expect(places[0].yaw).toBeCloseTo(whole.yaw, 9);
    const choice = orderChoice(onT, item)!;
    expect(choice.tried).toBe(1);
    expect(choice.landing.at).toEqual(places[0].at);
    // The room the choice reads on T's table is the search's own, or the file's number for the bare felt
    // where that is the less: at most a hundredth of a millimetre under the search's. Where the nearest is a
    // pile, the search reads the one outline round the whole pile (landing.ts, blockersOf) and the choice each
    // thing of the pile by itself (firstClear), so the choice's room is the gap to the nearest single thing of
    // that pile and may be the greater by what the outline round the pile bulges between its things (MEASURED,
    // Dec 15, 2026, Donnie's first pile at [0.3335, 0.074]: the whiskey bottle's place at (0.22, 0.13), 31.071
    // mm to the pile's outline and 31.417 mm to stack.Donnie.2, and six orders more: 0.16 to 0.35 mm).
    const least = whole.room - 1e-5 - 1e-12;
    expect(choice.landing.room).toBeGreaterThan(least);
    if (choice.landing.room > whole.room + 1e-12) {
      const pile = onT.find((t) => t.id === whole.nearest)!;
      expect(pile, `${item}: the search's nearest, ${whole.nearest}, is a thing of a pile`).toBeDefined();
      const inPile = onT.filter((t) => t.kind === pile.kind && Math.hypot(t.p[0] - pile.p[0], t.p[2] - pile.p[2]) <= LANDING.pileM);
      expect(inPile.length).toBeGreaterThan(1);
      const outline = shapeAt(kind, choice.landing.at[0], choice.landing.at[1], choice.landing.yaw);
      const single = Math.min(...inPile.map((t) => gapBetween(outline, footprintOf(t))));
      expect(choice.landing.room).toBeLessThanOrEqual(single + 1e-12);
      // The nearest it names is a thing of that pile, or another thing that is nearer than every thing of the pile.
      if (!inPile.some((t) => t.id === choice.landing.nearest)) expect(choice.landing.room).toBeLessThan(single);
      console.log(`${item}: the choice's room ${(choice.landing.room * 1000).toFixed(3)} mm to ${choice.landing.nearest}, the search's ${(whole.room * 1000).toFixed(3)} mm to the outline round the pile of ${inPile.length} that ${whole.nearest} is in`);
    }
    expect(choice.landing.arc).toBeCloseTo(whole.arc, 6);
  });

  it.each(ITEMS)("%s: every place is on the felt inside the reach line, within Sal's reach, as roomy as the file says, and not under a resting hand", (item) => {
    const kind = orderKind(item)!;
    const places = servePlacesOf(item);
    const seen = new Set<string>();
    places.forEach((place, n) => {
      const name = `${item}, place ${n + 1} at ${place.at}`;
      // No place is twice in a list.
      const key = `${place.at[0]} ${place.at[1]} ${place.yaw}`;
      expect(seen.has(key), name).toBe(false);
      seen.add(key);
      const side = serveSide(place.at[0]);
      const from = serveStart(kind, side);
      const down = comeDownOf(from, place.at);
      const rest = shapeAt(kind, place.at[0], place.at[1], place.yaw);
      for (const p of rest) expect(insideReach(p), name).toBe(true);
      // Sal's hand on that side: his palm on it as it comes down, his fingertips on it at rest (ruling B380, 2).
      const palm = servePalm(kind, side, down, place.yaw);
      expect(palm.far, `${name}: palm`).toBeLessThanOrEqual(SAL_REACH.palmM);
      expect(palm.middle, `${name}: middle`).toBeLessThanOrEqual(SAL_REACH.fingertipM);
      // Its room with nothing loose on the felt: the file's number (rounded down to a hundredth of a millimetre).
      const room = roomAt([], kind, place.at, place.yaw, from);
      expect(room, name).toBeGreaterThanOrEqual(LANDING.clearLeastM);
      expect(place.room, name).toBeLessThanOrEqual(room + 1e-12);
      expect(place.room, name).toBeGreaterThan(room - 1e-5 - 1e-12);
      // Not under a hand at rest, at its place or where it comes down.
      for (const hand of handBoxes()) {
        expect(gapBetween(rest, hand), name).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
        expect(gapBetween(shapeAt(kind, down[0], down[1], place.yaw), hand), name).toBeGreaterThanOrEqual(LANDING.clearLeastM - 1e-9);
      }
    });
  });
});

describe("the full room (serve-list.ts, F)", () => {
  // MEASURED before the rule, on 7df684ca79 (each seat's two piles laid apart): the same four stood and neither
  // list had a clear place; the quarters and the ball went by the floor, the fourth order there, and the shop's
  // cap (SHOP_CAP.floorOrders 3) held the eighth thing back for its whole wait.
  it.each(["quarters", "ball"])("with the lighter, a glass, the hairspray and a beer served in turn on T's table, each on the first clear place of its list, a fifth order (%s) finds the felt by its list", (fifth) => {
    const world = emptyWorld(config, config.seed);
    setPictureT(world.things);
    const clock = clockNumbers();
    let tick = 0;
    const stood: string[] = [];
    for (const item of ["lighter", "glass", "hairspray", "beer"]) {
      const made = serveOrder(world.things, `bought.${stood.length + 1}`, item, tick, tick, clock);
      for (let n = 0; n < 2000 && made.some((t) => t.data.path); n++) stepPaths(world.things, ++tick);
      expect(made.every((t) => t.where === "table" && !t.data.path), `${item} stands on the felt`).toBe(true);
      stood.push(`${item} (${made[0]!.p[0].toFixed(2)}, ${made[0]!.p[2].toFixed(2)})`);
    }
    const choice = orderChoice(world.things.list, fifth)!;
    console.log(`MEASURED the full room: ${stood.join(", ")}; ${fifth} by its list: ${choice.landing.on} at (${choice.landing.at[0]}, ${choice.landing.at[1]}), place ${choice.tried} of ${servePlacesOf(fifth).length}, ${(choice.landing.room * 1000).toFixed(2)} mm clear of ${choice.landing.nearest}`);
    expect(choice.landing.on).toBe("felt");
    expect(choice.landing.room).toBeGreaterThanOrEqual(LANDING.clearLeastM);
  });
});
