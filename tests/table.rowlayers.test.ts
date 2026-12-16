// THE CARDS OF ONE SEAT'S ROW LIE ON ONE ANOTHER, NEVER THROUGH ONE ANOTHER (the lead's B8383, Dec 16, 2026:
// "five playing cards ... checking the hidden backs during a deal and draw"; the first table's answer of
// 3:20 AM Dec 16, 2026: "I have no reason against outlines for two cards of one seat's row. Keep it to that
// pair only: both kind card, data.spot "row", the same data.seat.").
// A man's row is stepped 22 mm and a card is 63.5 mm wide: two cards two slots apart are 44 mm apart and their
// outlines share 19.5 mm, yet neither's middle lies on the other. By the middle's rule they lay in one plane
// through one another when the card between them had gone (a draw, a fold, a show).
//   MADE ROWS: cards laid by `layAt` on an empty table, each man's row: three kept cards in four orders, five
//     cards, five cards and one taken out from under; and the pairs the rule is not for, which are read by the
//     middle as before.
//   NIGHT ROWS: `hand.deal` stepped tick by tick with the made-up player, the world alone (nothing drawn). On
//     every tick every card lying in a row (on the table, in no hand, on no way, in no fan and not shown up)
//     is read by the table's own plane (`groundAt`):
//       - NOT WHOLE: a card not a whole number of card thicknesses over the plane (to 0.01 of one);
//       - ONE PLANE: two cards of one row in one layer whose outlines are more than 1 mm in one another;
//       - ON NOTHING: a raised card with no card of its row in the layer right under it under its outline.
// The outlines are read here from each card's own turn, not by the table's `yawOf`.
// Asserted by counts; the pile rule's own tally is printed as a measure. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import type { SeatName } from "../src/game/events";
import { PILE_TALLY, ROWS, SEAT_NAMES, groundAt, kindOf, layAt, makeThing, qLying, rowPlace, settlePiles } from "../src/scenes/table";

const TICKS = 20000;
const SEEDS = [1987, 3];
const IN_M = 0.001;
const THICK = kindOf("card").size[1];
const HALF_W = kindOf("card").size[0] / 2;
const HALF_L = kindOf("card").size[2] / 2;
type Flat = [number, number];
/** The card's two level ways (its width's and its length's), from its own turn. */
const ways = (t: Thing): [Flat, Flat] => {
  const [x, y, z, w] = t.q;
  const n = (v: Flat): Flat => {
    const l = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / l, v[1] / l];
  };
  return [n([1 - 2 * (y * y + z * z), 2 * (x * z - w * y)]), n([2 * (x * z + w * y), 1 - 2 * (x * x + y * y)])];
};
/** How far two lying cards' outlines are in one another seen from above, metres (0 or less: apart). */
const inOneAnother = (a: Thing, b: Thing): number => {
  const d: Flat = [b.p[0] - a.p[0], b.p[2] - a.p[2]];
  const A = ways(a);
  const B = ways(b);
  let least = Infinity;
  for (const u of [...A, ...B]) {
    const ra = HALF_W * Math.abs(A[0][0] * u[0] + A[0][1] * u[1]) + HALF_L * Math.abs(A[1][0] * u[0] + A[1][1] * u[1]);
    const rb = HALF_W * Math.abs(B[0][0] * u[0] + B[0][1] * u[1]) + HALF_L * Math.abs(B[1][0] * u[0] + B[1][1] * u[1]);
    least = Math.min(least, ra + rb - Math.abs(d[0] * u[0] + d[1] * u[1]));
  }
  return least;
};
const lying = (t: Thing): boolean => t.where === "table" && t.data.spot === "row" && !t.data.path && typeof t.data.fanUp !== "number" && typeof t.data.showUp !== "number" && t.heldBy === null;
const layer = (t: Thing): number => (t.p[1] - (groundAt(t.p[0], t.p[2]).y + THICK / 2)) / THICK;
const layers = (cards: readonly Thing[]): string => cards.map((t) => layer(t).toFixed(2)).join(" ");

const MEN: readonly SeatName[] = SEAT_NAMES.filter((s) => s !== "You");
/** A card of `seat`'s row laid at `slot`'s place, `off` metres on along the row. */
const rowCard = (world: World, seat: SeatName, slot: number, data: Record<string, unknown> = {}, off = 0): Thing => {
  const at = rowPlace(seat, slot);
  const step = ROWS[seat].step;
  const far = Math.hypot(step[0], step[1]) || 1;
  const t = makeThing(world.things, "card", [0, 2, 0], { where: "air", data: { spot: "row", seat, slot, faceUp: false, ...data } });
  layAt(world.things, t, at[0] + (step[0] / far) * off, at[1] + (step[1] / far) * off, qLying(ROWS[seat].yaw, false));
  return t;
};

describe("made rows: a row card lies on the cards of its row its outline lies over", () => {
  // Slots 0 and 4 are 88 mm apart and do not meet: each lies on slot 2 or slot 2 on both, by the order laid.
  const KEPT: readonly { order: number[]; layers: string }[] = [
    { order: [0, 2, 4], layers: "0.00 1.00 2.00" },
    { order: [4, 2, 0], layers: "0.00 1.00 2.00" },
    { order: [2, 0, 4], layers: "0.00 1.00 1.00" },
    { order: [0, 4, 2], layers: "0.00 0.00 1.00" },
  ];
  it.each(MEN)("%s: of the cards kept at slots 0, 2 and 4 each lies on the one laid before it that it lies over, whatever order they are laid in", (seat) => {
    for (const { order, layers: want } of KEPT) {
      const world = emptyWorld(config, config.seed);
      const cards = order.map((slot) => rowCard(world, seat, slot));
      expect(layers(cards), `${seat} laid ${order.join(" ")}`).toBe(want);
      settlePiles(world.things);
      expect(layers(cards), `${seat} laid ${order.join(" ")}, settled`).toBe(want);
      for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) {
        if (Math.round(layer(cards[a]!)) === Math.round(layer(cards[b]!))) expect(inOneAnother(cards[a]!, cards[b]!), `${seat} ${order.join(" ")}`).toBeLessThanOrEqual(IN_M);
      }
    }
  });
  it.each(MEN)("%s: five cards lie in layers 0 1 2 3 4, and with slot 1 taken out from under them in 0 1 2 3", (seat) => {
    const world = emptyWorld(config, config.seed);
    const cards = [0, 1, 2, 3, 4].map((slot) => rowCard(world, seat, slot));
    expect(layers(cards)).toBe("0.00 1.00 2.00 3.00 4.00");
    world.things.list.splice(world.things.list.indexOf(cards[1]!), 1);
    settlePiles(world.things);
    expect(layers([cards[0]!, cards[2]!, cards[3]!, cards[4]!])).toBe("0.00 1.00 2.00 3.00");
  });
  it.each(MEN)("%s: cards three slots apart (66 mm; apart by 2.5 mm) both lie on the felt", (seat) => {
    const world = emptyWorld(config, config.seed);
    expect(layers([rowCard(world, seat, 0), rowCard(world, seat, 3)])).toBe("0.00 0.00");
  });
  it("the pairs the rule is not for are read by the middle as before: 44 mm apart, both on the felt", () => {
    const other: Record<string, SeatName> = { Sal: "Vince", Vince: "Donnie", Donnie: "Sal" };
    for (const seat of MEN) {
      // A card of another seat's row; a card of the discard pile; a card of no spot; a bill.
      for (const data of [{ seat: other[seat] }, { spot: "discard" }, { spot: undefined }]) {
        const world = emptyWorld(config, config.seed);
        const under = rowCard(world, seat, 0);
        const over = rowCard(world, seat, 2, data);
        expect(layers([under, over]), `${seat} under ${JSON.stringify(data)}`).toBe("0.00 0.00");
        const world2 = emptyWorld(config, config.seed);
        const under2 = rowCard(world2, seat, 0, data);
        const over2 = rowCard(world2, seat, 2);
        expect(layers([under2, over2]), `${seat} over ${JSON.stringify(data)}`).toBe("0.00 0.00");
      }
      const world = emptyWorld(config, config.seed);
      const under = rowCard(world, seat, 0);
      const at = rowPlace(seat, 2);
      const bill = makeThing(world.things, "bill", [0, 2, 0], { where: "air", data: { spot: "row", seat } });
      layAt(world.things, bill, at[0], at[1], qLying(ROWS[seat].yaw));
      expect(bill.p[1] - groundAt(bill.p[0], bill.p[2]).y, `${seat} bill`).toBeCloseTo(kindOf("bill").size[1] / 2, 9);
      expect(layers([under])).toBe("0.00");
    }
  });
  it("a card whose middle lies on another lies on it as before, row card or not", () => {
    for (const seat of MEN) for (const data of [{}, { spot: "discard" }]) {
      const world = emptyWorld(config, config.seed);
      expect(layers([rowCard(world, seat, 0), rowCard(world, seat, 1, data)]), `${seat} ${JSON.stringify(data)}`).toBe("0.00 1.00");
    }
  });
});

describe("night rows: no two cards of one row lie through one another", () => {
  it.each(SEEDS)(`hand.deal seed %i, ${TICKS} ticks: whole layers, none in one plane, none on nothing`, (seed) => {
    const night = startNight({ preset: "hand.deal", seed, autoplay: true });
    const world: World = night.engine.world;
    const tallyAt = { ...PILE_TALLY };
    const got = Object.fromEntries(SEAT_NAMES.map((m) => [m, { ticks: 0, cardTicks: 0, notWhole: 0, onePlane: 0, planeRows: 0, onNothing: 0, most: 0, first: [] as string[], last: "" }]));
    for (let i = 0; i < TICKS; i++) {
      night.engine.step(1);
      for (const man of SEAT_NAMES) {
        const g = got[man]!;
        const his = world.things.list.filter((t) => t && t.kind === "card" && t.data.seat === man && lying(t)).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
        if (his.length === 0) { g.last = ""; continue; }
        g.ticks++;
        g.cardTicks += his.length;
        const ls = his.map(layer);
        const whole = ls.map((v) => Math.round(v));
        let bad = "";
        ls.forEach((v, k) => {
          g.most = Math.max(g.most, whole[k]!);
          if (Math.abs(v - whole[k]!) >= 0.01 || whole[k]! < 0) { g.notWhole++; bad += `n${his[k]!.data.slot}`; }
        });
        let plane = "";
        for (let a = 0; a < his.length; a++) {
          let under = false;
          for (let b = 0; b < his.length; b++) {
            if (a === b) continue;
            const o = inOneAnother(his[a]!, his[b]!);
            if (o > IN_M && b > a && whole[a] === whole[b]) { g.onePlane++; plane += `p${his[a]!.data.slot}-${his[b]!.data.slot}`; }
            if (o > 0 && whole[b] === whole[a]! - 1) under = true;
          }
          if (whole[a]! > 0 && !under) { g.onNothing++; bad += `u${his[a]!.data.slot}`; }
        }
        bad += plane;
        if (bad && bad !== g.last) {
          if (plane) g.planeRows++;
          if (g.first.length < 6) g.first.push(`tick ${world.tick} ${bad} slots ${his.map((t) => t.data.slot).join("")} layers ${layers(his)}`);
        }
        g.last = bad;
      }
    }
    const lines: string[] = [];
    for (const man of SEAT_NAMES) {
      const g = got[man]!;
      lines.push(`ROWS seed ${seed} ${man}: ticks with lying cards ${g.ticks}, card ticks ${g.cardTicks}, most layer ${g.most}, not whole ${g.notWhole}, one plane ${g.onePlane} pair ticks in ${g.planeRows} rows, on nothing ${g.onNothing}${g.first.length ? "\n   " + g.first.join("\n   ") : ""}`);
    }
    const t = PILE_TALLY as unknown as Record<string, number>;
    const was = tallyAt as unknown as Record<string, number>;
    lines.push(`PILE_TALLY seed ${seed}: ${Object.keys(t).map((k) => `${k} ${t[k]! - was[k]!}`).join(", ")}`);
    console.log(lines.join("\n"));
    for (const man of SEAT_NAMES) {
      const g = got[man]!;
      expect({ man, notWhole: g.notWhole, onePlane: g.onePlane, onNothing: g.onNothing }).toEqual({ man, notWhole: 0, onePlane: 0, onNothing: 0 });
    }
  }, 600000);
});
