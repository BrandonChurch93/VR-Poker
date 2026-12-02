// The framing checks of kit/02-SUBJECT.md against picture T, as tests (kit/03-METHOD.md, The table).
// The measured places are in src/scenes/table/layout.ts; the tolerance and the reach are the config's.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type ThingsSlice } from "../src/core/world";
import {
  LINE, PLACES, REACH_LINE, SEATS, SEAT_NAMES, TABLE, cardsAt, edgeOf, insideReach, isPastTheLine, kindOf, lineFromPlayersEdgeM, potOf,
  reachPastPlayersEdgeM, setPictureT, setTable, moneyOf, undersideOf, supportOf, type Flat, type Place,
} from "../src/scenes/table";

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
  it("gives the ranking card and the house card a spot on the player's side that covers nothing in T's key", () => {
    const things = pictureT();
    for (const id of ["ranking_card", "house_card"]) {
      const card = things.list.find((t) => t.id === id)!;
      expect(card, id).toBeDefined();
      const size = kindOf(card.kind).size;
      expect(card.p[2], `${id} on the player's side`).toBeGreaterThan(LINE.radius);
      expect(insideReach(flat(card)), `${id} inside the reach`).toBe(true);
      expect(Math.hypot(Math.abs(card.p[0]) + size[0] / 2, Math.abs(card.p[2]) + size[2] / 2), `${id} on the felt`).toBeLessThanOrEqual(TABLE.feltRadius);
      for (const other of things.list) {
        if (other === card || other.where !== "table") continue;
        const o = kindOf(other.kind).size;
        // Seen from above, as boxes: the two do not overlap.
        const apartX = Math.abs(other.p[0] - card.p[0]) - (size[0] + Math.max(o[0], o[2])) / 2;
        const apartZ = Math.abs(other.p[2] - card.p[2]) - (size[2] + Math.max(o[0], o[2])) / 2;
        const roundApart = far(flat(other), flat(card)) - Math.hypot(size[0], size[2]) / 2 - Math.min(o[0], o[2]) / 2;
        expect(apartX >= 0 || apartZ >= 0 || roundApart >= 0, `${id} covers ${other.id}`).toBe(true);
      }
    }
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
