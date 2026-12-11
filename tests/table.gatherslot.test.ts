/**
 * A CARD THAT LEAVES A MAN'S FAN IS STAMPED AS THE CARD OF THE FAN IT WAS IN (the lead's B5949 (2); found
 * Dec 10, 2026 by print on the joined tip 3d532969, seed 18 with the men's own givers).
 *
 * The drawer draws a card on its way from a built man's hand as "card `fanI` of a fan of `fanN`" in that
 * hand (draw.ts, the riders of `carryFan`; cards.ts, `wayFromOf`). When the dealer gathers, `gatherCards`
 * counted the fan anew for each card after the cards before it had been taken out of it: of a fan of five
 * the last card was stamped card 0 of 1. MEASURED on the tip: card.42 was card 0 of 5 in Donnie's fan and
 * was stamped 0 of 1; as drawn it stepped 56.9 mm on the tick after it left (34.0 mm a tick after that),
 * and 31.1 mm with its slot put back; on seed 17 such a card stepped 61.7 mm.
 *
 * Read here on the world alone (no drawer, no giver): the short nights of seeds 2, 5, 9 and 15. Before each
 * tick the men's fans are read; after it, every card that was in a fan, is no longer in it and carries a
 * stamp of that seat must carry the place it had in the fan before the tick. MEASURED Dec 10, 2026 on the
 * short nights of seeds 1 to 24: the dealer gathers from a man's fan on seed 15 alone (tick 8,691, Donnie's
 * five cards, four of them stamped 2 of 4, 1 of 3 and so on); on the other seeds every card read was laid
 * down by its own man and is stamped right.
 */
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { clockNumbers } from "../src/core/config";
import type { Thing } from "../src/core/world";

const clock = clockNumbers();

describe("a card that leaves a man's fan is stamped as the card of the fan it was in (B5949 (2))", () => {
  for (const seed of [2, 5, 9, 15]) {
    it(`seed ${seed}: every card stamped on the tick it leaves a man's fan carries its place in that fan; at least one is read`, () => {
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world = night.engine.world;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      let read = 0;
      const wrong: string[] = [];
      for (let n = 0; n < ticks; n++) {
        const fans = new Map<string, Thing[]>();
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "card" || t.data.spot !== "fan" || typeof t.data.seat !== "string" || t.data.seat === "You" || t.data.seat === "") continue;
          const fan = fans.get(t.data.seat) ?? [];
          fan.push(t);
          fans.set(t.data.seat, fan);
        }
        const was = new Map<string, { seat: string; i: number; n: number }>();
        for (const [seat, fan] of fans) {
          fan.sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
          fan.forEach((t, i) => was.set(t.id, { seat, i, n: fan.length }));
        }
        night.engine.step(1);
        for (const t of world.things.list as Thing[]) {
          const w = was.get(t.id);
          if (!w || t.data.spot === "fan") continue;
          if (t.data.fanSeat !== w.seat || typeof t.data.fanI !== "number" || typeof t.data.fanN !== "number") continue;
          read += 1;
          if (t.data.fanI !== w.i || t.data.fanN !== w.n) wrong.push(`${t.id} tick ${world.tick}: was card ${w.i} of ${w.n} in ${w.seat}'s fan, stamped ${t.data.fanI} of ${t.data.fanN} (now ${String(t.data.spot)})`);
        }
      }
      console.log(`MEASURED seed ${seed}, ${ticks} ticks, the world alone: ${read} cards stamped on the tick they left a man's fan, ${wrong.length} with another place than they had in it${wrong.length > 0 ? `: ${wrong.slice(0, 6).join("; ")}` : ""}`);
      expect(read, "cards stamped on the tick they left a man's fan").toBeGreaterThan(0);
      expect(wrong.length, `stamped with another place than it had in the fan: ${wrong.slice(0, 6).join("; ")}`).toBe(0);
    });
  }
});
