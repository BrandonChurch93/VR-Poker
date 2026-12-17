// B9416 (the lead's): Sal's own step of the game goes before the next of his words on a buy, while an order
// whose price is counted waits for his reach. The night is the shop builder's own recipe (its probe
// tests/zz.longwait.test.ts on scratch/shop_builder-longwait-probe-on-b0f80993cf): the page's live night,
// seed 1 with silent lengths, by hands, a still player, six presses on ticks 200 to 204 and 1598. No
// tick is pinned: the test reads when the game begins to wait on "Sal: ante" and when his ante is paid.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { MOMENT } from "../src/talk/data";

const BUYS: Record<number, string> = { 200: "boombox", 201: "camera", 202: "extinguisher", 203: "clippers", 204: "tonic", 1598: "lighter" };
// The shop's own word in the world that an order's price is counted and Sal has not reached for it yet
// (world.shop.priceDue, src/shop/engine.ts). Read here by itself, so that the test also runs on a tree without the change.
const paidOrderWaitsIn = (w: World): boolean => typeof (w.shop as { priceDue?: unknown }).priceDue === "string";
// THIS TEST'S OWN NUMBER, in no config: the night is given up as "never anted" after this many ticks.
const MOST = 9000;

describe("B9416: Sal's due ante and his words on a buy, in the shop builder's night", () => {
  it("while a paid order waits and his body is idle, no new line of his on a buy begins before his ante; the line then begins at once", () => {
    const night = startNight({ mode: "live", seed: 1, byHands: true });
    const w = night.engine.world as World;
    const source: InputSource = { name: "keys", at: (tick) => { const i = stillInputs(tick, config); if (BUYS[tick]) i.presses.push("shop.buy:" + BUYS[tick]); return i; } };
    night.setSource(source);
    let due = -1, ante = -1, reach = -1, paidAtDue = false;
    const begun: string[] = []; // Sal's lines on a buy begun while the game waited on his ante, an order paid, his body idle
    const all: string[] = [];
    let next: { id: string; tick: number } | null = null;
    while (w.tick < MOST && !w.game.over && (ante < 0 || reach < 0 || next === null)) {
      const idleBefore = w.men.Sal.action === "idle";
      night.engine.step(1);
      const p = w.game.pending;
      if (due < 0 && p && p.actor === "Sal" && p.what === "ante") { due = w.tick; paidAtDue = paidOrderWaitsIn(w); }
      for (const h of w.game.happenings) if (ante < 0 && h.kind === "ante_paid" && (h as { seat?: string }).seat === "Sal") ante = h.tick;
      for (const l of w.talk.started) {
        if (l.speaker !== "Sal" || l.what !== "line") continue;
        const m = l.momentId ? MOMENT.get(l.momentId) : undefined;
        const onABuy = !!m && /^You buy /.test(m.when);
        if (due >= 0 && ante < 0) {
          all.push(`${l.lineId}@${l.startTick}`);
          if (onABuy && idleBefore && paidOrderWaitsIn(w)) begun.push(`${l.lineId}@${l.startTick}`);
        } else if (ante >= 0 && next === null) next = { id: l.lineId, tick: l.startTick };
      }
      if (ante >= 0 && reach < 0 && w.shop.serve && w.shop.serve.phase === "reaching_under") reach = w.tick;
    }
    const told = `the game waits on "Sal: ante" from tick ${due} (a paid order waits: ${paidAtDue}); his ante is paid on ${ante}; lines of his begun in between: [${all.join(", ")}], of them on a buy with his body idle and an order paid: [${begun.join(", ")}]; his next line ${next ? `${next.id}@${next.tick}` : "none"}; the reach on ${reach}`;
    console.log(`MEASURED ${told}`);
    expect(due, told).toBeGreaterThan(0);
    expect(paidAtDue, told).toBe(true);
    expect(ante, told).toBeGreaterThan(due);
    expect(begun, told).toEqual([]);
    // The line that waited for his step is not lost and not late: it begins on the ante's tick or the one after.
    expect(next, told).not.toBeNull();
    expect(next!.tick - ante, told).toBeGreaterThanOrEqual(0);
    expect(next!.tick - ante, told).toBeLessThanOrEqual(1);
    expect(reach, told).toBeGreaterThan(ante);
  }, 120_000);
});
