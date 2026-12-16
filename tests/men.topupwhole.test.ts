// THE TOP UP WHOLE (the lead's B8233, Dec 15, 2026: "Fix the actual top-up timing; do not register a cut").
// MEASURED before, night.first seed 1987: Vince's top up was ended by his ante 24 ticks into its 104, and the
// money of the top up and of the ante went with no hand. The men's step now keeps the next order of the game in
// his queue until the top up's clip is whole, and the push after it begins when the table has sent its stacks
// (src/scenes/sal/puppet/system.ts, `orderedUntil`, `pushWaits`; the table's src/scenes/table/money.ts,
// `stepPotWaits`). This reads whole nights of the world alone, on every tick. Ticks are counted; nothing waits
// on wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";

/** The ticks of each man's top up clip: Vince's 26 steps, Donnie's 21, four ticks a step. */
const CLIP_TICKS = { Vince: 104, Donnie: 84 } as const;
/** The most ticks from the clip's end to the first tick of the order that waited behind it. */
const WAIT_MOST = 32;
const PUSHES = new Set(["ante", "call", "raise", "bet"]);

describe("a man's top up is played whole and the push after it finds its stacks", () => {
  for (const seed of [1987, 3]) {
    it(`night.first, seed ${seed}: every top up of Vince's and Donnie's runs its clip's ticks uncut, the order behind it begins after, and that push's stamps take its action`, async () => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
      const world = night.engine.world as World;
      const open: Partial<Record<"Vince" | "Donnie", { since: number; until: number }>> = {};
      const next: Partial<Record<"Vince" | "Donnie", { action: string; since: number; until: number }>> = {};
      const rows: string[] = [];
      let tops = 0, pushes = 0;
      for (let n = 0; n < 130000 && !(world.game as { over?: boolean }).over; n += 1) {
        night.engine.step(1);
        for (const man of ["Vince", "Donnie"] as const) {
          const s = world.men[man];
          const o = open[man];
          if (!o && s.action === "top up") { open[man] = { since: s.actionSince, until: s.actionUntil }; continue; }
          if (o && (s.action !== "top up" || s.actionSince !== o.since)) {
            // The first tick he does something else: the clip was whole, and nothing cut it.
            tops += 1;
            delete open[man];
            expect(o.until - o.since, `${man}, top up of tick ${o.since}: its ticks`).toBe(CLIP_TICKS[man]);
            expect(s.actionSince, `${man}, top up of tick ${o.since}: the next action (${s.action}) begins at its end or after`).toBeGreaterThanOrEqual(o.until);
            expect(s.actionSince - o.until, `${man}, top up of tick ${o.since}: ticks he waits on its last step`).toBeLessThanOrEqual(WAIT_MOST);
            expect(s.cutOf?.action === "top up", `${man}, top up of tick ${o.since}: written as cut`).toBe(false);
            rows.push(`${man} ${o.since}..${o.until}, then ${s.action} +${s.actionSince - o.until}`);
            if (ACTIONS[s.action]?.kind === "game") next[man] = { action: s.action, since: s.actionSince, until: s.actionUntil };
          }
          const p = next[man];
          if (p && world.tick === p.since + 8) {
            delete next[man];
            // Eight ticks into the order that waited: the stacks of a push of his that began with it say its action.
            const stamped = world.things.list.filter((t) => t && t.data && t.data.mvSeat === man && PUSHES.has(String(t.data.mvKind)) && Number(t.data.mvFirst) >= p.since - 8);
            if (stamped.length === 0) continue;
            pushes += 1;
            for (const t of stamped) {
              expect(t.data.mvSince, `${man}, ${p.action} of tick ${p.since}: ${t.id} is stamped with its action's first tick`).toBe(p.since);
              expect(t.data.mvFromHand === true, `${man}, ${p.action} of tick ${p.since}: ${t.id} goes out of the top up's hand`).toBe(false);
            }
          }
        }
      }
      console.log(`MEASURED night.first seed ${seed}, to tick ${world.tick}: ${tops} top ups of Vince's and Donnie's whole, ${pushes} pushes behind one stamped with their own action: ${rows.join("; ")}`);
      expect(tops, "top ups read").toBeGreaterThan(0);
    }, 600_000);
  }
});
