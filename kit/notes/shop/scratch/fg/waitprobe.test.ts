// SCRATCH, NOT COMMITTED (the lead's B5020 (2)): the smallest broken row of the wait's trial (tests/shop.wiring.test.ts:103),
// tick by tick from the buy to the guard's taking. No src line is changed; this file is copied in, run and taken out.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type InputSource } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop";
import { guardClockTicks } from "../src/shop/buying";
import { firstClear } from "../src/scenes/table/landing";
import { orderChoice, orderKind, servePlacesOf, serveSide, serveStart } from "../src/scenes/table/bought";

vi.setConfig({ testTimeout: 300_000 });
const press = (pressTick: number, presses: string[]): InputSource => ({ name: "scripted", at: (tick) => ({ ...stillInputs(tick, config), presses: tick === pressTick ? presses : [] }) });

describe("SCRATCH the wait, tick by tick", () => {
  it("the whiskey bottle of shop.wiring:103", () => {
    const startRolls = 20;
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config: { ...config, game: { ...config.game, startRolls, startStacks: 0, startMoney: startRolls * config.game.rollValue } }, systems: set.systems, autoplay: true });
    const shop = set.shop.engine() as any;
    const w = engine.world as any;
    const until = (pred: () => boolean, most: number, each?: () => void): boolean => { for (let i = 0; i < most; i++) { if (pred()) return true; engine.step(1); each?.(); } return pred(); };
    expect(until(() => w.game.view?.stage === "before_draw", 15_000)).toBe(true);
    engine.setSource(press(w.tick, ["shop.card.pick"]));
    engine.step(2);
    const r3 = (v: number): string => v.toFixed(3);
    const onTable = (): any[] => (w.things.list as any[]).filter((t) => t && t.where !== "away" && t.where !== "man" && t.where !== "hand" && t.where !== "floor" && t.heldBy === null && Math.hypot(t.p[0], t.p[2]) <= 0.8);
    const say = (s: string): void => console.log(`PROBE ${s}`);
    for (const item of SHOP_ITEMS) {
      const before = w.shop.bought.length;
      const buyTick = w.tick;
      engine.setSource(press(buyTick, [`shop.buy:${item.id}`]));
      if (item.id !== "whiskey_bottle") {
        const ok = until(() => w.shop.bought.length > before, 2_000);
        say(`${item.id}: pressed on tick ${buyTick}, handed over by tick ${w.tick}: ${ok}; places in its list ${servePlacesOf(item.id).length}; its things: ${(w.things.list as any[]).filter((t) => t?.data?.item === item.id || String(t?.data?.bought ?? "").length > 0).map((t) => `${t.id} ${t.kind} ${t.where} at ${r3(t.p[0])}, ${r3(t.p[2])}`).join("; ")}`);
        expect(ok).toBe(true);
        continue;
      }
      // The whiskey bottle: what the table's own choice says as the world lies, place by place, and what holds each place.
      const kind = orderKind(item.id)!;
      const from = (at: readonly [number, number]) => serveStart(kind, serveSide(at[0]));
      const places = servePlacesOf(item.id);
      const read = (): string => {
        const list = w.things.list as any[];
        const things = onTable();
        return places.map((p, n) => {
          const clear = firstClear(list, kind, [p], from as any).landing !== null;
          if (clear) return `place ${n + 1} (${r3(p.at[0])}, ${r3(p.at[1])}) CLEAR`;
          const ids: string[] = things.filter((t) => firstClear([t], kind, [p], from as any).landing === null).map((t) => String(t.id));
          const groups = new Map<string, number>();
          for (const id of ids) { const g = /^(stack|roll|card)\./.test(id) ? id.replace(/\.\d+$/, "").replace(/^card$/, "cards") + "*" : id; groups.set(g, (groups.get(g) ?? 0) + 1); }
          const holders = [...groups].map(([g, n]) => (n > 1 || g.endsWith("*") ? `${g} x${n}` : g));
          const alone = firstClear([], kind, [p], from as any).landing !== null;
          return `place ${n + 1} (${r3(p.at[0])}, ${r3(p.at[1])}) held by ${holders.join(" and ") || (alone ? "no one thing alone (things together, or the arc over them)" : "nothing that lies: the place is not clear on a bare table")}`;
        }).join(" | ");
      };
      say(`whiskey_bottle: pressed on tick ${buyTick}; its list holds ${places.length} places; things on the table at the press: ${onTable().map((t) => `${t.id} ${t.kind} at ${r3(t.p[0])}, ${r3(t.p[2])}`).join("; ")}`);
      let last = "";
      let lastPlaces = "";
      let gone = -1;
      for (let i = 0; i < 12_000; i++) {
        engine.step(1);
        const o = (shop.buying.queue as any[]).find((q) => q.itemId === "whiskey_bottle");
        const full = (shop.fullOrders as any[]).find((f) => f.itemId === "whiskey_bottle");
        const cap = shop.roomThings ? shop.capOn(shop.roomThings, "whiskey_bottle") : null;
        const choice = orderChoice(w.things.list, "whiskey_bottle");
        const line = o ? `in the line: ${o.phase}, paid ${o.paid}; the cap says waits ${cap?.waits}, go ${JSON.stringify(cap?.go ?? [])}; the table's choice ${choice?.landing.on} after ${choice?.tried} places` : full ? `OUT OF THE LINE, in the guard's list since tick ${full.tick}` : w.shop.bought.length > before ? "handed over" : "out of the line, not in the guard's list";
        const pl = read();
        if (line !== last) { say(`tick ${w.tick} (press + ${w.tick - buyTick}): ${line}${o ? `; the guard's clock ${guardClockTicks(o, w.tick)}` : ""}`); last = line; }
        if (o && (w.tick - buyTick) % 300 === 0) say(`tick ${w.tick} (press + ${w.tick - buyTick}): the guard's clock ${guardClockTicks(o, w.tick)} (ticks not counted so far ${o.behindTicks}); stage ${w.game.view?.stage}, hand ${w.game.view?.hand ?? w.game.view?.handNumber ?? "?"}; serve ${JSON.stringify(w.shop.serve ? w.shop.serve.item ?? true : null)}`);
        if (pl !== lastPlaces) { if (!/cards?\b|card\./.test(pl.replace(lastPlaces, "")) || lastPlaces === "") say(`tick ${w.tick} (press + ${w.tick - buyTick}): ${pl}`); lastPlaces = pl; }
        if (!o && gone < 0) { gone = w.tick; }
        if (gone >= 0 && w.tick - gone > 5) break;
      }
      say(`whiskey_bottle: ${w.shop.bought.length > before ? "handed over" : "NOT handed over"}; left the line by tick ${gone} (press + ${gone - buyTick}); the plate ${JSON.stringify(w.shop.plates?.whiskey_bottle ?? null)}; dollars ${w.game.view?.seats?.You?.dollars}`);
      break;
    }
  });
});
