// VINCE'S ROW COMES UP WHEN HIS HAND IS AT IT (the men's builder's ask of Dec 15, 2026; src/scenes/table/index.ts,
// `syncSwapFan`). After a swap the new cards lie face down in a man's row. Vince's swap of cards is drawn after
// his ask for them, and `fanUpAt` (src/scenes/men/holds.ts) says from which step of it his hand is at the row:
// the table takes the row up on the first such tick. Donnie's swap is not drawn: his row comes up on his turn,
// as every row did (the game's `turn_started`), and that call stays for Vince where a start cuts his swap.
// A CHANGED CLAIM (the men's builder's word of Dec 15, 2026, 1:17 PM MT, "the wait is yours"): the row comes up
// on the first tick his hand is at it AND no card of it carries a "deal" stamp younger than `DEAL_DRAWN_TICKS`
// (a card is drawn on Sal's deal after the world has landed it; taken up then it stepped 239 mm in a tick,
// tests/table.fansteps, seed 2, tick 37,508). It was "on the first tick his hand is at it". MEASURED on this
// night: three of the four rows come up on that first tick still, one 31 ticks after it (23,236 to 23,267).
// The rows read ticks only (kit/05-ARCHITECTURE.md); the ticks printed are measures.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { fanUpAt } from "../src/scenes/men/holds";
import { DEAL_DRAWN_TICKS } from "../src/scenes/table";
import { CLIP_NAMES, performanceAt } from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const TO = 30_000;
type Man = "Vince" | "Donnie";
type Swap = { swapped: number; rowWhole: number; up: number; turn: number; saidAt: number; freeAt: number };

const cardsOf = (world: World, man: Man, spot: string): Thing[] =>
  world.things.list.filter((t) => t.kind === "card" && t.data.seat === man && t.data.spot === spot);

/** The night to the tick TO: for each swap of a man's, the ticks on which it was said, his row lay whole, and came up. */
const swapsOf = async (seed: number): Promise<Record<Man, Swap[]>> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const out: Record<Man, Swap[]> = { Vince: [], Donnie: [] };
  const open: Record<Man, Swap | null> = { Vince: null, Donnie: null };
  while (!world.game.over && world.tick < TO) {
    const tick = world.tick;
    // The wait, as the table's step meets the row on this tick: a card of it with a "deal" stamp younger than DEAL_DRAWN_TICKS.
    const young = cardsOf(world, "Vince", "row").some((t) => t.data.mvKind === "deal" && typeof t.data.mvFirst === "number" && tick - t.data.mvFirst < DEAL_DRAWN_TICKS);
    night.engine.step(1);
    for (const h of world.game.happenings) {
      const seat = (h as { seat?: string }).seat;
      if (seat !== "Vince" && seat !== "Donnie") continue;
      if (h.kind === "cards_swapped") open[seat] = { swapped: tick, rowWhole: -1, up: -1, turn: -1, saidAt: -1, freeAt: -1 };
      const o = open[seat];
      if (h.kind === "turn_started" && o && o.turn < 0) o.turn = tick;
    }
    for (const man of ["Vince", "Donnie"] as const) {
      const o = open[man];
      if (!o) continue;
      const row = cardsOf(world, man, "row");
      const fan = cardsOf(world, man, "fan");
      const whole = row.length > 0 && fan.length === 0 && row.every((t) => !t.data.path && t.data.faceUp !== true);
      if (o.rowWhole < 0 && whole) o.rowWhole = tick;
      const said = man === "Vince" && o.rowWhole >= 0 && fanUpAt("Vince", performanceAt(world.men.Vince, tick, k, CLIP_NAMES));
      if (said && o.saidAt < 0) o.saidAt = tick;
      if (said && !young && o.freeAt < 0) o.freeAt = tick;
      if (o.rowWhole >= 0 && o.up < 0 && fan.length > 0) o.up = tick;
      if (o.up >= 0 && o.turn >= 0) {
        out[man].push(o);
        open[man] = null;
      }
    }
  }
  return out;
};

describe("a man's row after his swap of cards", () => {
  it("Vince's comes up on the first tick his hand is at it, before his turn; Donnie's on his turn", async () => {
    const swaps = await swapsOf(1987);
    for (const man of ["Vince", "Donnie"] as const)
      for (const s of swaps[man]) console.log(`${man}: swap said on tick ${s.swapped}, row whole from ${s.rowWhole}, hand at the row from ${s.saidAt}, no young deal stamp from ${s.freeAt}, row up on ${s.up}, his turn on ${s.turn}`);
    expect(swaps.Vince.length).toBeGreaterThanOrEqual(3);
    expect(swaps.Donnie.length).toBeGreaterThanOrEqual(1);
    for (const s of swaps.Vince) {
      // The row lay whole before his hand came to it, and came up on the tick the men said so: not earlier, not later.
      expect(s.rowWhole).toBeGreaterThanOrEqual(0);
      expect(s.saidAt).toBeGreaterThan(s.rowWhole);
      // (and with no card of it still young from the deal; never longer after his hand than the wait.)
      expect(s.freeAt).toBeGreaterThanOrEqual(s.saidAt);
      expect(s.up).toBe(s.freeAt);
      expect(s.up - s.saidAt).toBeLessThan(DEAL_DRAWN_TICKS);
      expect(s.up).toBeLessThan(s.turn);
    }
    // The wait bites on this night and is not the rule of every row: one row waits, the others do not.
    expect(swaps.Vince.filter((s) => s.up > s.saidAt).length).toBeGreaterThanOrEqual(1);
    expect(swaps.Vince.filter((s) => s.up === s.saidAt).length).toBeGreaterThanOrEqual(1);
    // The table is shown the game's `turn_started` on the tick it is said or the tick after (the engine's order).
    for (const s of swaps.Donnie) {
      expect(s.up).toBeGreaterThanOrEqual(s.turn);
      expect(s.up).toBeLessThanOrEqual(s.turn + 1);
    }
  }, 300_000);
});
