// The lists of places a bought thing may land on (ruling B371, 4): src/scenes/table/serve-places.json, made
// ahead of time by src/scenes/table/serve-list.ts with the search, read while the game plays by
// `servePlacesOf` and `firstClear`. Held here:
//   the file is what its maker makes now (one test an order of the menu);
//   on T's table the first place of every list is the place the whole search finds; but the first place of
//   an order named in the maker's `LEAVES` (the flare and the bottle rocket, the lead's B4071, 2) leaves each
//   order named beside it a felt place by the search, and no place of its list with more room does;
//   every place of every list, measured here without the maker: inside the reach line, within Sal's reach,
//   its room on the felt with nothing loose on it as the file says and LANDING.clearLeastM or more, and not
//   under a resting hand (promise 2 of tests/table.serve.promises.test.ts, for every place there is);
//   with a die laid on the place a list gives, and on the next it gives, up to three dice (the maker's kind
//   F, the lead's B4654 (3)): the list holds a clear place wherever the search finds one;
//   with one of the eight small orders lying on its first place, every order with a list holds a clear place
//   of its list (the lead's B4760 (4)).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import {
  BOUGHT, LANDING, SAL_REACH, comeDownOf, gapBetween, insideReach, landingFor, orderChoice, orderKind, roomAt, serveCarry, servePalm, servePlacesOf, serveSide, serveStart, setPictureT, shapeAt, type Flat,
} from "../src/scenes/table";
import { layAt, landingQ, makeThing, orderLandings } from "../src/scenes/table";
import { LEAVES, LIST, makeServePlaces, serveFileText } from "../src/scenes/table/serve-list";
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
    // where that is the less: at most a hundredth of a millimetre under the search's.
    expect(choice.landing.room).toBeLessThanOrEqual(whole.room + 1e-12);
    expect(choice.landing.room).toBeGreaterThan(whole.room - 1e-5 - 1e-12);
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

describe("small things on a list's own places (the maker's kind F, B4654 (3))", () => {
  // A die is laid on the place the list gives as the table lies, as the game would take it, then on the next
  // it gives, up to LIST.onDice. Before each die: if the whole search finds a felt place with the dice
  // lying, the list holds a clear one. MEASURED on the lists before kind F, with the line: red, the
  // glass first (two dice lying, the search's place (0.270, 0.110) in no list); kind F added places to the
  // glass (2), the darts (1), the ball (1) and the flare (1), and none to any other list.
  it("with none, one, two and three dice lying on the places it gave, every list holds a clear place wherever the search finds one", { timeout: 60_000 }, () => {
    const lines: string[] = [];
    for (const item of ITEMS) {
      const kind = orderKind(item)!;
      const world = emptyWorld(config, config.seed);
      setPictureT(world.things);
      const took: string[] = [];
      for (let n = 0; n <= LIST.onDice; n++) {
        const list = orderChoice(world.things.list, item)!.landing;
        const search = landingFor(world.things.list, kind, serveCarry(kind));
        if (search.on === "felt") expect(list.on, `${item} with ${n} dice lying: the search finds (${search.at[0].toFixed(3)}, ${search.at[1].toFixed(3)})`).toBe("felt");
        if (list.on !== "felt") { took.push("none"); break; }
        took.push(`(${list.at[0].toFixed(3)}, ${list.at[1].toFixed(3)})`);
        if (n === LIST.onDice) break;
        const die = makeThing(world.things, "die", [0, 0, 0], { id: `in-the-way.${n}`, owner: "You" });
        layAt(world.things, die, list.at[0], list.at[1], landingQ(0));
      }
      lines.push(`${item} ${took.join(" ")}`);
    }
    console.log(`  DICE ON THE LIST'S PLACES, the place taken with 0, 1, 2, 3 dice lying: ${lines.join("; ")}`);
  });
});

describe("a small order bought first leaves every order a place (the lead's B4760 (4))", () => {
  // MEASURED on the lists before it (Dec 8, 2026, 289 ordered pairs of the 17 orders with a list, the first
  // lying on its first place): the second had no clear place of its list in 138 pairs. Nine orders have their
  // places in the one free patch at the player's right; each of these eight small orders took its first place
  // in that patch and had another place, outside it, that left all 17 a place. The maker's `LEAVES` now names
  // the nine beside each of the eight, so its first place is one that leaves them a felt place by the search.
  const SMALL = ["lighter", "glass", "beer", "dice", "ball", "quarters", "hairspray", "tonic"];
  it.each(SMALL)("%s lying on its first place on T's table: every order with a list holds a clear place of its list", (first) => {
    const world = emptyWorld(config, config.seed);
    setPictureT(world.things);
    const landings = orderLandings(world.things.list, first);
    expect(landings.length).toBeGreaterThan(0);
    expect(landings[0].on).toBe("felt");
    landings.forEach((l, k) => {
      const t = makeThing(world.things, BOUGHT[first].kind, [0, 0, 0], { id: `bought-first.${k}`, owner: "You", data: { bought: "bought-first" } });
      layAt(world.things, t, l.at[0], l.at[1], landingQ(l.yaw));
    });
    const none = ITEMS.filter((second) => (listed[second] ?? []).length > 0 && orderChoice(world.things.list, second)!.landing.on !== "felt");
    expect(none).toEqual([]);
  });
});
