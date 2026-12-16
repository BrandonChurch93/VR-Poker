// The framing checks of kit/02-SUBJECT.md against picture T, as tests (kit/03-METHOD.md, The table).
// The measured places are in src/scenes/table/layout.ts; the tolerance and the reach are the config's.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type ThingsSlice } from "../src/core/world";
import {
  LINE, PLACES, REACH_LINE, REST_CLEAR_M, SEATS, SEAT_NAMES, TABLE, cardsAt, edgeOf, footprintOf, gapBetween, insideReach, isPastTheLine, kindOf,
  lineFromPlayersEdgeM, potOf, reachPastPlayersEdgeM, setPictureT, setTable, shapeAt, moneyOf, undersideOf, supportOf, type Flat, type Place,
} from "../src/scenes/table";
import { yawOf } from "../src/scenes/table/kinds";

const seat = config.seat;
const tol = seat.layoutToleranceM;
const pictureT = (): ThingsSlice => {
  const world = emptyWorld(config, config.seed);
  setPictureT(world.things);
  return world.things;
};
const flat = (t: Thing): Flat => [t.p[0], t.p[2]];
const far = (a: Flat, b: Flat) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** How far a place is from the dashed line, whichever side it is on. */
const fromReachLine = (at: Flat): number => {
  let least = Infinity;
  for (let i = 1; i < REACH_LINE.length; i++) {
    const a = REACH_LINE[i - 1];
    const b = REACH_LINE[i];
    const len2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    const s = Math.max(0, Math.min(1, ((at[0] - a[0]) * (b[0] - a[0]) + (at[1] - a[1]) * (b[1] - a[1])) / len2));
    least = Math.min(least, far(at, [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]));
  }
  return least;
};

/** The things that stand at a place of T's key, in the table as T shows it. */
const thingsAt = (things: ThingsSlice, place: Place): Thing[] => {
  if (place.id === "cards.You") return cardsAt(things, "row", "You");
  if (place.id === "deck") return cardsAt(things, "deck");
  if (place.id === "discards") return cardsAt(things, "discards");
  if (place.id === "pot") return potOf(things);
  if (place.id.startsWith("money.")) return moneyOf(things, place.seat!);
  return things.list.filter((t) => t.data.place === place.id);
};
const numbered = PLACES.filter((p) => p.key !== null);
const mine = numbered.filter((p) => p.madeBy === "table");

describe("picture T: the table", () => {
  it("is the config's table: its diameter and its height", () => {
    expect(TABLE.radius * 2).toBe(seat.tableDiameterM);
    expect(TABLE.feltY).toBe(seat.tableHeightM);
    expect(TABLE.feltRadius).toBeLessThan(TABLE.radius);
  });
  it("has the four seats round it, the player at +z looking to -z (the contract's room space)", () => {
    expect(SEATS.You.at[1]).toBeGreaterThan(TABLE.radius);
    expect(SEATS.Sal.at[1]).toBeLessThan(-TABLE.radius);
    expect(SEATS.Vince.at[0]).toBeLessThan(-TABLE.radius);
    expect(SEATS.Donnie.at[0]).toBeGreaterThan(TABLE.radius);
    expect(far(edgeOf("You"), [0, TABLE.radius])).toBe(0);
  });
  it("has one line for every seat, by one rule and one number", () => {
    expect(lineFromPlayersEdgeM).toBeCloseTo(TABLE.radius - LINE.radius, 12);
    for (const name of SEAT_NAMES) {
      const f = SEATS[name].facing;
      // Along each seat's own centre line the line is the same distance from his edge.
      const edge = edgeOf(name);
      const onLine: Flat = [-f[0] * LINE.radius, -f[1] * LINE.radius];
      expect(far(edge, onLine)).toBeCloseTo(lineFromPlayersEdgeM, 12);
      expect(isPastTheLine([onLine[0] + f[0] * 0.001, onLine[1] + f[1] * 0.001])).toBe(true);
      expect(isPastTheLine([onLine[0] - f[0] * 0.001, onLine[1] - f[1] * 0.001])).toBe(false);
    }
    // The pot's pale disc of T lies inside the line.
    expect(LINE.potDiscRadius).toBeLessThan(LINE.radius);
  });
  it("has the dashed reach line where T draws it: it crosses the centre line within the tolerance of seat.reachM", () => {
    expect(REACH_LINE.length).toBe(48);
    expect(Math.abs(reachPastPlayersEdgeM() - seat.reachM)).toBeLessThanOrEqual(tol);
    // Drawn about the player: the same to his left and to his right, within the tolerance.
    const left = Math.min(...REACH_LINE.map((p) => p[0]));
    const right = Math.max(...REACH_LINE.map((p) => p[0]));
    expect(Math.abs(left + right)).toBeLessThanOrEqual(tol);
  });
});

describe("picture T: the framing checks", () => {
  it("lists every number of T's key once, 1 to 26", () => {
    expect(numbered.map((p) => p.key).sort((a, b) => a! - b!)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
    for (const p of PLACES) expect(p.read.length, p.id).toBeGreaterThan(10);
    // Two of them are other units' things that T happens to number: the lamp's chain and Sal's cigar.
    expect(numbered.filter((p) => p.madeBy !== "table").map((p) => p.id).sort()).toEqual(["cigar.Sal", "lamp_chain"]);
  });
  it("has every numbered thing present and within seat.layoutToleranceM of its place, seen from above", () => {
    const things = pictureT();
    const report: string[] = [];
    for (const place of mine) {
      const here = thingsAt(things, place);
      expect(here.length, `${place.key} ${place.name}: present`).toBeGreaterThan(0);
      // The middle of the thing, or of the group, as T's key marks it.
      const xs = here.map((t) => t.p[0]);
      const zs = here.map((t) => t.p[2]);
      const middle: Flat = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
      const off = far(middle, place.at);
      report.push(`${place.key} ${place.id} ${off.toFixed(3)}`);
      expect(off, `${place.key} ${place.name}: ${off.toFixed(3)} m from its place`).toBeLessThanOrEqual(tol);
      // Each single thing T draws there has a thing of its kind at its own measured spot.
      for (const part of place.parts) {
        const nearest = Math.min(...here.filter((t) => t.kind === part.kind).map((t) => far(flat(t), part.at)));
        expect(nearest, `${place.key} ${place.name}: a ${part.kind} at ${part.at}`).toBeLessThanOrEqual(tol);
      }
    }
    expect(report.length).toBe(24);
  });
  it("has every amber-numbered thing inside the seated reach and every white-numbered one outside it", () => {
    const things = pictureT();
    for (const place of numbered) {
      expect(insideReach(place.at), `${place.key} ${place.name} (${place.colour})`).toBe(place.colour === "amber");
      if (place.madeBy !== "table") continue;
      for (const t of thingsAt(things, place)) {
        // A single thing of a group may lie on the dashed line itself: never further over it than the tolerance.
        const ok = insideReach(flat(t)) === (place.colour === "amber") || fromReachLine(flat(t)) <= tol;
        expect(ok, `${t.id} of ${place.key} ${place.name} (${place.colour}) at ${flat(t)}`).toBe(true);
      }
    }
  });
  // A laid card against the table, seen from above, each thing as it lies and turned as it is turned: the
  // outlines are the ones the serve's own search lays things by (landing.ts, footprintOf and gapBetween), and
  // the gap asked for is the one number the search for the ranking card's place keeps (layout.ts, REST_CLEAR_M).
  // What is wrong with an outline at a place, as words; nothing when it lies clear and whole on the felt.
  type Outline = Flat[];
  const wrongWith = (outline: Outline, things: ThingsSlice, self: Thing | null): string[] => {
    const wrong: string[] = [];
    if (outline.some((corner) => Math.hypot(corner[0], corner[1]) > TABLE.feltRadius)) wrong.push("a corner off the felt");
    for (const other of things.list) {
      if (other === self || other.where !== "table") continue;
      const gap = gapBetween(outline, footprintOf(other));
      if (gap < REST_CLEAR_M) wrong.push(`${gap === 0 ? "covers" : "too near"} ${other.id}`);
    }
    return wrong;
  };
  const leastGap = (outline: Outline, things: ThingsSlice, self: Thing | null): number =>
    Math.min(...things.list.filter((o) => o !== self && o.where === "table").map((o) => gapBetween(outline, footprintOf(o))));
  it("gives the ranking card and the house card a spot on the player's side that covers nothing in T's key", () => {
    // Changed Dec 4, 2026 (the lead's B476). Before, this read every card as unturned (its box's x side along
    // the room's x whatever its yaw) and took the other thing's longer side on both axes: wrong about a turned
    // card both ways (the cases below). Now each thing is measured as it lies, the gap is REST_CLEAR_M or more,
    // and every corner is on the felt.
    const things = pictureT();
    expect(REST_CLEAR_M).toBe(0.003);
    for (const id of ["ranking_card", "house_card"]) {
      const card = things.list.find((t) => t.id === id)!;
      expect(card, id).toBeDefined();
      expect(card.p[2], `${id} on the player's side`).toBeGreaterThan(LINE.radius);
      expect(insideReach(flat(card)), `${id} inside the reach`).toBe(true);
      // Its outline is its box as it lies: four corners, the box's half diagonal from its middle.
      const size = kindOf(card.kind).size;
      const outline = footprintOf(card);
      for (const corner of outline) expect(far(corner, flat(card)), `${id}'s outline`).toBeCloseTo(Math.hypot(size[0], size[2]) / 2, 9);
      expect(wrongWith(outline, things, card), id).toEqual([]);
    }
  });
  it("keeps the ranking card at (0, 0.161) turned 90 degrees, 5.0 mm or more from every thing at rest (B1235 1; B1899 2)", () => {
    // The lead's B1235 (1), Dec 5, 2026: the place stays and does not go across the gold line; the bar for
    // it is no overlap with any thing of picture T at rest and 5.0 mm or more to each.
    // The lead's B1897 (1, 2) and B1899 (2), Dec 6, 2026: "The B1235 (1) bar on the ranking card's middle stands
    // ... the ranking card's middle to z 0.161, the house card to (0.000, z)"; "Lay the ranking card's middle at
    // z 0.161 and the house card at (0.000, 0.281), the ashtray after it ... The 5.0 mm bar and the gold line's
    // bar both hold there." The ashtray (B1897, 3: "its least move that keeps 5.0 mm
    // from every thing"; B1931, 2: "The ashtray's place is (-0.163, 0.184), 13.60 mm from where it lay") lies at
    // (-0.163, 0.184). MEASURED there: 5.68 mm from the player's roll, 6.71 mm from the house card, 19.95 mm from
    // the ranking card. The least move on a 1 mm grid that keeps 5.0 mm is 11.40 mm, to (-0.159, 0.181); MEASURED
    // with the ashtray there three rows that are not of this file fail (tests/table.serve.promises: the darts
    // lose their place (-0.18, 0.04) and go by the floor, 2 rows; tests/table.cardstop: the house card pushed
    // left goes 0.958 mm against more than 1 mm). With it at (-0.162, 0.184), 12.65 mm, tests/table.rankingput's
    // own row for the ashtray fails at 1.5 m/s by 0.9 mm; of the 99 places of the grid within 18 mm that keep
    // 5.0 mm, 41 fail that row. Before: the ranking card at (0, 0.170), the house card at (0.010, 0.29), the
    // ashtray at (-0.150, 0.188). MEASURED then: the house card 5.0 mm, a die 6.0, a stack of Sal's 6.9.
    // The lead's B2219 and B2240, Dec 7, 2026: with the ashtray at (-0.163, 0.184) two rows of tests/room.views
    // failed (the ashtray 165.56 px from where V3 draws it against its stated 140, V3's fit at yaw -69.15 against
    // -68.9; from V1's pixel 545.07 px against a stated 570 held to 15 px). "The approved pictures are the bar ...
    // If one of the three places needs the room the ashtray stands in ... move that place and not the ashtray."
    // The ashtray's places where the room's rows hold are a band 3 to 7 mm wide (125 places of a 1 mm grid);
    // the house card at (0.000, 0.281) lay 1.45 mm or less from every one of them. So the ashtray lies at
    // (-0.152, 0.182), 6.3 mm from T's (-0.150, 0.188), and the house card at (0.005, 0.286), 7.07 mm from
    // where it lay. MEASURED there: the ashtray 5.61 mm from the house card, 8.95 mm from the ranking card;
    // the house card 10.0 mm from the ranking card. With x held at 0.000 the house card must lie at z 0.293 and
    // tests/table.letgo's row of the house card with its home taken fails (0.256 m from its home against 0.25).
    // MEASURED here: a die 6.0 mm, a stack of Sal's 6.9, the ashtray 8.9.
    const things = pictureT();
    const card = things.list.find((t) => t.id === "ranking_card")!;
    expect([card.p[0], card.p[2]]).toEqual([0, 0.161]);
    const house = things.list.find((t) => t.id === "house_card")!;
    expect([house.p[0], house.p[2]], "the house card's place").toEqual([0.005, 0.286]);
    const ashtray = things.list.find((t) => t.id === "ashtray")!;
    expect([ashtray.p[0], ashtray.p[2]], "the ashtray's place").toEqual([-0.152, 0.182]);
    const ashtrayGaps = things.list.filter((o) => o !== ashtray && o.where === "table").map((o) => gapBetween(footprintOf(ashtray), footprintOf(o)) * 1000);
    expect(Math.min(...ashtrayGaps), "the ashtray 5.0 mm or more from every thing").toBeGreaterThanOrEqual(5 - 1e-6);
    expect((yawOf(card.q) * 180) / Math.PI).toBeCloseTo(90, 9);
    expect(card.p[2], "its middle on the player's side of the gold line").toBeGreaterThan(LINE.radius);
    const outline = footprintOf(card);
    const gaps = things.list
      .filter((o) => o !== card && o.where === "table")
      .map((o) => ({ id: o.id, mm: gapBetween(outline, footprintOf(o)) * 1000 }))
      .sort((a, b) => a.mm - b.mm);
    for (const g of gaps) expect(g.mm, `the ranking card and ${g.id}`).toBeGreaterThanOrEqual(5 - 1e-6);
    // A row of record. Dec 15, 2026 (B8037 item 4): the pot's pieces lie in the heap's row (potheap.ts), whose
    // places are 6 mm or more from the card, and T's four antes are none of the card's three nearest. Before,
    // on the pot's four piles (B8025 4 i), the nearest ante was 9.3 mm from the card; on the spiral, 6.9.
    expect(gaps.slice(0, 3).map((g) => `${g.id} ${g.mm.toFixed(1)}`)).toEqual(["dice.0 6.0", "ashtray 8.9", "house_card 10.0"]);
  });
  it("measures a laid card as it lies: cases that must fail, and the one the old arithmetic passed wrongly", () => {
    const things = pictureT();
    const ranking = things.list.find((t) => t.id === "ranking_card")!;
    // The ranking card's box of the lead's B464 (0.105 by 0.1454 m), laid by hand here so the cases stand
    // whatever box and place the layout holds; the layout's own ranking card is left out of the table.
    const box = { ...kindOf("ranking_card"), size: [0.105, 0.0008, 0.1454] as [number, number, number] };
    const laid = (x: number, z: number, yawDeg: number): Outline => shapeAt(box, x, z, (yawDeg * Math.PI) / 180);
    const turned = 90;
    // At [0, 0.161] (B1899, 2), lying sideways: clear of everything, 6.0 mm from a die and 10.0 mm from the
    // house card (the house card lay 5.0 mm from it until B2219 took it 5 mm on toward the player; the cases
    // below are laid 5 mm on with it, so each is as near the house card as it was).
    expect(wrongWith(laid(0, 0.161, turned), things, ranking)).toEqual([]);
    expect(leastGap(laid(0, 0.161, turned), things, ranking)).toBeCloseTo(0.006, 4);
    // 1. The card 11 mm nearer the house card: it lies on it. Must fail.
    expect(wrongWith(laid(0, 0.172, turned), things, ranking)).toEqual(["covers house_card"]);
    // 2. The card at the same place, not turned: its long side runs into the house card. Must fail.
    expect(wrongWith(laid(0, 0.161, 0), things, ranking)).toContain("covers house_card");
    // The gap is REST_CLEAR_M, not "more than nothing": 2.5 mm from the house card fails, 3.5 mm passes.
    expect(wrongWith(laid(0, 0.1685, turned), things, ranking)).toEqual(["too near house_card"]);
    expect(wrongWith(laid(0, 0.1675, turned), things, ranking)).toEqual([]);
    // A corner past the felt's edge fails.
    expect(wrongWith(laid(0, TABLE.feltRadius - 0.04, turned), things, ranking)).toContain("a corner off the felt");
    // 3. A card turned 90 degrees beside the ashtray. The old arithmetic, kept here to show what it got wrong,
    // read the card's box unturned: by it the card and the ashtray are apart. As the card lies, it is on the ashtray.
    const ashtray = things.list.find((t) => t.kind === "ashtray" && t.where === "table")!;
    const at: Flat = [ashtray.p[0] + 0.125, ashtray.p[2]];
    const o = kindOf("ashtray").size;
    const unturnedApartX = Math.abs(ashtray.p[0] - at[0]) - (box.size[0] + Math.max(o[0], o[2])) / 2;
    expect(unturnedApartX).toBeGreaterThanOrEqual(0);
    expect(gapBetween(laid(at[0], at[1], turned), footprintOf(ashtray))).toBe(0);
    expect(wrongWith(laid(at[0], at[1], turned), things, ranking)).toContain(`covers ${ashtray.id}`);
    // And the same card there unturned is clear of the ashtray, as the old arithmetic said of it.
    expect(gapBetween(laid(at[0], at[1], 0), footprintOf(ashtray))).toBeGreaterThan(0);
  });
  it("stands every thing on something at the start of a night: nothing in the air, nothing in the table", () => {
    const world = emptyWorld(config, config.seed);
    setTable(world.things);
    expect(world.things.list.filter((t) => t.kind === "card").length).toBe(52);
    for (const t of world.things.list) expect(Math.abs(undersideOf(t) - supportOf(world.things.list, t)), t.id).toBeLessThan(1e-6);
    for (const name of SEAT_NAMES) {
      const money = moneyOf(world.things, name);
      expect(money.filter((t) => t.kind === "stack").length).toBe(config.game.startStacks);
      expect(money.filter((t) => t.kind === "roll").length).toBe(config.game.startRolls);
    }
  });
});
