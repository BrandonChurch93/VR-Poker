// M49, THE ENGINE'S SIDE (the manager's call; the lead, Dec 2, 2026, 10:23 AM MT): for every card dealt, at
// the deal and at the draw, the table writes one row into `world.things.happened` on the tick the card's way
// is written: which card, the seat, the tick it leaves, the tick it comes to rest, and the place it stops.
// The sound's side (not here, not built) can then start a piece early enough for its stop to fall on the
// landing. Whole hands of the engine, stepped tick by tick. Nothing waits.
import { describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { ThingHappening, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { cardsOf } from "../src/scenes/table";

const clock = clockNumbers();

interface Row {
  /** The tick of the step that wrote it. */
  written: number;
  row: ThingHappening;
  fly: number;
  slide: number;
  /** "deal" or "draw". */
  when: string;
}

const readHand = (preset: string, seed?: number) => {
  const n = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world: World = n.engine.world;
  const rows: Row[] = [];
  const landed = new Map<string, { tick: number; at: readonly number[] }[]>();
  let dealt = 0;
  let swapped = 0;
  let dealDone = false;
  let drawing = false;
  let ended = false;
  for (let i = 0; i < 60000 && !ended; i++) {
    n.engine.step(1);
    const tick = world.tick - 1;
    for (const e of world.game.happenings as GameEvent[]) {
      if (e.kind === "deal_done") { dealDone = true; dealt += e.seatsDealt.length * 5; }
      if (e.kind === "cards_swapped") { drawing = true; swapped += e.count; }
      if (e.kind === "hand_ended") ended = true;
    }
    for (const h of world.things.happened) {
      if (h.what === "dealt") {
        const t = cardsOf(world.things).find((x) => x.id === h.id)!;
        rows.push({ written: tick, row: { ...h }, fly: Number(t.data.pathFly), slide: Number(t.data.pathSlide), when: drawing ? "draw" : "deal" });
      }
      if (h.what === "landed" && h.id.startsWith("card.")) landed.set(h.id, [...(landed.get(h.id) ?? []), { tick, at: h.at }]);
    }
    void dealDone;
  }
  // On, until every way written has come to its end.
  for (let i = 0; i < 600; i++) {
    n.engine.step(1);
    const tick = world.tick - 1;
    for (const h of world.things.happened) if (h.what === "landed" && h.id.startsWith("card.")) landed.set(h.id, [...(landed.get(h.id) ?? []), { tick, at: h.at }]);
  }
  return { world, rows, landed, dealt, swapped, ended, seed: n.seed };
};

describe("M49, the engine's side: a row for every card dealt, written before it leaves", () => {
  for (const [preset, seed] of [["night.first", 2], ["review.hand", undefined], ["night.first", 3]] as const) {
    it(`${preset}${seed === undefined ? "" : `, seed ${seed}`}: one row a card at the deal and at the draw, with its seat, its leaving tick, its rest tick and the place it stops`, () => {
      const r = readHand(preset, seed);
      expect(r.ended).toBe(true);
      const deal = r.rows.filter((x) => x.when === "deal");
      const draw = r.rows.filter((x) => x.when === "draw");
      // One row a card: as many as the game dealt, and as many as the men and the player drew.
      expect(deal.length).toBe(r.dealt);
      expect(draw.length).toBe(r.swapped);
      expect(new Set(deal.map((x) => x.row.id)).size).toBe(deal.length);
      // The deal's rows are all written on one tick: the tick Sal's hands begin.
      expect(new Set(deal.map((x) => x.written)).size).toBe(1);
      let high = 0;
      for (const x of r.rows) {
        const h = x.row;
        const name = `${x.when} ${h.id} to ${h.seat}`;
        expect(["You", "Sal", "Vince", "Donnie"], name).toContain(h.seat);
        expect(h.speed, name).toBe(0);
        // Written before it leaves, or on that tick; and the rest tick is the leaving, the flight and the slide.
        expect(h.leaveTick!, name).toBeGreaterThanOrEqual(x.written);
        expect(h.restTick!, name).toBe(h.leaveTick! + x.fly + x.slide);
        // The card does come to rest on that tick, at that place: the table's own "landed" row says so.
        const hit = (r.landed.get(h.id) ?? []).find((l) => l.tick === h.restTick);
        expect(hit, `${name}: a "landed" row on tick ${h.restTick}`).toBeDefined();
        // The same place on the felt; in height the row says the felt's own top, and the card may come to lie
        // on the edge of its neighbours in the row (a card is 0.3 mm thick, five lie in a row).
        expect(Math.hypot(hit!.at[0] - h.at[0], hit!.at[2] - h.at[2]), name).toBeLessThan(1e-9);
        expect(hit!.at[1] - h.at[1], name).toBeGreaterThanOrEqual(-1e-9);
        expect(hit!.at[1] - h.at[1], name).toBeLessThan(0.0015);
        high = Math.max(high, hit!.at[1] - h.at[1]);
      }
      const span = (list: Row[], f: (x: Row) => number) => (list.length ? `${Math.min(...list.map(f))} to ${Math.max(...list.map(f))}` : "none");
      const line = (label: string, list: Row[]) =>
        `${label}: ${list.length} cards, pathFly ${span(list, (x) => x.fly)} ticks, pathSlide ${span(list, (x) => x.slide)} ticks, from leaving to rest ${span(list, (x) => x.row.restTick! - x.row.leaveTick!)} ticks, from the row to the rest ${span(list, (x) => x.row.restTick! - x.written)} ticks`;
      console.log(`The card rows, MEASURED (${preset}, seed ${r.seed}, the first hand, ticks at ${clock.tickHz} a second). ${line("The deal", deal)}. ${line("The draw", draw)}. The card's own "landed" row is at the same place on the felt and at most ${high.toFixed(4)} m higher.`);
      // How early the row comes before the rest. MEASURED at the deal: 58 ticks for the first card (it leaves
      // 28 ticks after the row and is 30 on its way), more for every later one. At the draw the first new card
      // leaves at least 12 ticks after the row and is at least 30 ticks on its way: 42 by the code's numbers,
      // 48 MEASURED in these hands. Neither is the whole second (60 ticks) the lead asked for; both are said to him.
      for (const x of deal) expect(x.row.restTick! - x.written, `deal ${x.row.id}`).toBeGreaterThanOrEqual(58);
      for (const x of draw) expect(x.row.restTick! - x.written, `draw ${x.row.id}`).toBeGreaterThanOrEqual(42);
      for (const x of r.rows) {
        expect(x.row.draw, x.row.id).toBe(x.when === "draw");
        expect(x.row.on, x.row.id).toBe("felt");
        expect(x.row.slot! >= 0 && x.row.slot! <= 4, x.row.id).toBe(true);
      }
    }, 120000);
  }
});
