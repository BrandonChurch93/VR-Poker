// A READER, NOT A TEST: every stamp the table writes on a thing a man's hand moves, over many nights, and the ones
// written with an action that is not the move's own (the lead's B9254 and B9287, Dec 16, 2026: "send ... your scan
// script"). It asserts nothing about the game and is skipped unless STAMPSCAN=1, so the suite's time is not its.
//
//   STAMPSCAN=1 npx vitest run tests/talk.stampscan.test.ts
//   STAMPSCAN=1 STAMPSCAN_OUT=/tmp/stamps.txt ...      also writes one line a stamp to that file (to diff two trees)
//   STAMPSCAN_SEEDS=2,7        the purchase nights' seeds (default 1 to 16)
//   STAMPSCAN_TICKS=8000       the length of a purchase night (default 8000)
//   STAMPSCAN_PLAIN=0          leaves out the eight nights with nothing bought (20,000 ticks each)
//
// THE NIGHTS. Purchase nights: night.later, autoplay, eight cheap things bought by script about 700 ticks apart
// from a start that moves with the seed. Plain nights: night.first seeds 1987, 2, 5, 8, 11 and night.later seeds
// 1987, 2, 5, nothing bought. All by the engine alone; nothing is placed or written into the world.
// THE LINES. "STAMPSCAN <night>: <thing>@<first tick> <seat> <kind> <action>.<variant> since <tick> [ALONE] | ..."
// names each stamp whose action is not one of the move's own (OWN below; the table's `moveOrders`), then one
// "STAMPTALLY" line counts every stamp by seat, kind and action. Kinds with no row in OWN are tallied only.
// MEASURED Dec 16, 2026 on 638c02e656 (all 24 nights, about 4 minutes on one core): payments and folds written
// with another action 0 of 715; cards dealt ("deal") written "take the money" 42, in 13 of the 16 purchase nights.
// Ticks are counted; nothing waits on wall time.
import { writeFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";

const OWN: Record<string, string[]> = {
  ante: ["ante"], bet: ["push a bet"], call: ["call"], raise: ["raise"], fold: ["fold"], top_up: ["top up"], show: ["show his cards"],
  deal: ["deal", "deal the draw", "dealer draws"], discard: ["ask for cards", "dealer draws"],
};
const ITEMS = ["ball", "darts", "dice", "peanuts", "beer", "lighter", "glass", "quarters"];
/** The buys of a purchase night: the same for a seed on every run. */
export const buysOf = (seed: number) => ITEMS.map((id, i) => ({ tick: 30 + 37 * seed + 700 * i + 13 * i * seed, presses: [`shop.buy:${id}`] }));

describe.skipIf(process.env.STAMPSCAN !== "1")("the stamps of many nights, read (STAMPSCAN=1)", () => {
  beforeAll(async () => { await readTheList(); }, 90_000);
  it("every stamp, and the ones written with an action that is not the move's own", () => {
    const seeds = (process.env.STAMPSCAN_SEEDS ?? Array.from({ length: 16 }, (_, i) => i + 1).join(",")).split(",").map(Number);
    const ticks = Number(process.env.STAMPSCAN_TICKS ?? 8000);
    const runs: [string, number, { tick: number; presses: string[] }[], number][] = seeds.map((seed) => ["night.later", seed, buysOf(seed), ticks]);
    if (process.env.STAMPSCAN_PLAIN !== "0") {
      for (const seed of [1987, 2, 5, 8, 11]) runs.push(["night.first", seed, [], 20000]);
      for (const seed of [1987, 2, 5]) runs.push(["night.later", seed, [], 20000]);
    }
    const tally = new Map<string, number>();
    const lines: string[] = [];
    let odd = 0;
    for (const [preset, seed, script, most] of runs) {
      const night = startNight({ preset, seed, mode: "capture", autoplay: true, script } as never);
      const w = night.engine.world as World;
      const seen = new Set<string>();
      const found: string[] = [];
      const name = `${preset} seed ${seed} ${script.length ? `buys ${script.map((s) => `${s.tick} ${s.presses[0]!.slice(9)}`).join(", ")}` : "nothing bought"}`;
      lines.push(`NIGHT ${name}`);
      for (let n = 0; n < most && !(w.game as { over?: boolean }).over; n++) {
        night.engine.step(1);
        for (const t of w.things.list as Thing[]) {
          const d = t?.data;
          if (!d || typeof d.mvSeat !== "string" || typeof d.mvSince !== "number") continue;
          const key = `${t.id}@${String(d.mvFirst)}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const line = `${key} ${d.mvSeat} ${String(d.mvKind)} ${String(d.mvAction)}.${String(d.mvVariant)} since ${d.mvSince}${d.mvAlone === true ? " ALONE" : ""}`;
          lines.push(line);
          const k = `${d.mvSeat} ${String(d.mvKind)} -> ${String(d.mvAction)}${d.mvAlone === true ? " ALONE" : ""}`;
          tally.set(k, (tally.get(k) ?? 0) + 1);
          const own = OWN[String(d.mvKind)];
          if (own && !own.includes(String(d.mvAction))) found.push(line);
        }
      }
      odd += found.length;
      console.log(`STAMPSCAN ${name}, to tick ${w.tick}, stamps ${seen.size}: ${found.join(" | ") || "none"}`);
    }
    console.log(`STAMPTALLY ${[...tally].sort().map(([k, v]) => `${k}: ${v}`).join("; ")}`);
    console.log(`STAMPSCAN nights ${runs.length}, stamps written with an action that is not the move's own: ${odd}`);
    if (process.env.STAMPSCAN_OUT) writeFileSync(process.env.STAMPSCAN_OUT, lines.join("\n") + "\n");
    // A reader: the one thing asked is that it read something.
    expect(lines.length).toBeGreaterThan(runs.length);
  }, 1_500_000);
});
