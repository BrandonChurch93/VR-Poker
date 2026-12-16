// BUYING DOES NOT STALL THE TABLE (the lead's B8470 and B8472, Dec 16, 2026). kit/13-SHOP.md, section 4: "Buying is
// allowed at any time. Sal serves at the next gap in the game's own talk (level 1) and never while he is dealing.
// Buying never takes or skips the player's turn."
//
// THE NIGHT: night.later, seed 93, autoplay, the list read, the menu pressed every 300 ticks from tick 30 (the
// presses of tests/shop.nomoney-nights.ts, with a still head). BEFORE (MEASURED): each price's take by Sal's hand
// began on the tick the last ended (324, 624, 924 ...), things were served with his body in a take, his own ante
// (his from tick 427) never came, no card was dealt, and the player's 200 dollars were gone in the shop by tick
// 2732. The rows read the game's own steps by ticks; no wall time is asserted.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 180_000 });

const SEED = 93;
const PRESS_FROM = 30;
const PRESS_EVERY = 300;
/** The first card of the pressed night is dealt by this tick (MEASURED 2439; the unpressed night's, 1542). */
const FIRST_DEAL_BY_TICKS = 2700;
/** A press at a gap is paid for by this many ticks after it (MEASURED 2: in the taking on 31, spent on 32). */
const GAP_PAID_BY_TICKS = 2;
/** The game's order is read through the player's second turn of the first hand. */
const TURNS_OF_YOURS = 2;
const RUN_TICKS = 4200;

type Presses = "none" | "one" | "all";
interface Begin { tick: number; item: string; next: string; salAction: string; salBusy: boolean; owedFree: boolean }
interface Take { tick: number; next: string; steps: number }
interface Played {
  order: string[];
  first: Record<string, number>;
  antes: string[];
  begins: Begin[];
  takes: Take[];
  dollars: number;
  over: boolean;
  ticks: number;
}

const items = SHOP_ITEMS.map((i) => i.id);
const inHand = (next: string): boolean => next.startsWith("Sal:") && next !== "Sal:start_hand" && next !== "Sal:end_night";

const play = (presses: Presses, upTo: number): Played => {
  const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({
    name: "scripted",
    at: (tick: number) => {
      const inputs = stillInputs(tick, config);
      const n = (tick - night.startTick - PRESS_FROM) / PRESS_EVERY;
      const press = presses === "all" ? n >= 0 && Number.isInteger(n) : presses === "one" ? n === 0 : false;
      if (press) inputs.presses.push(`shop.buy:${items[(n + SEED) % items.length]}`);
      return inputs;
    },
  } as never);
  const out: Played = { order: [], first: {}, antes: [], begins: [], takes: [], dollars: 0, over: false, ticks: 0 };
  let last = "";
  let steps = 0;
  let yours = 0;
  let takeWas = "";
  const begun = new Set<string>();
  while (w.tick - night.startTick < upTo && !w.game.over) {
    night.engine.step(1);
    const t = w.tick - night.startTick;
    const pending = w.game.pending;
    const next = pending ? `${pending.actor}:${pending.what}` : "none";
    if (next !== last) {
      steps += 1;
      if (yours < TURNS_OF_YOURS) out.order.push(next);
      if (next === "You:turn") yours += 1;
      last = next;
    }
    for (const h of w.game.happenings as readonly { kind: string; seat?: string }[]) {
      if (out.first[h.kind] === undefined) out.first[h.kind] = t;
      if (h.kind === "ante_paid" && h.seat) out.antes.push(h.seat);
    }
    const sal = w.men.Sal;
    const salBusy = sal.busyUntil !== null && w.tick < sal.busyUntil;
    for (const o of shop.buying.queue) {
      if (begun.has(o.orderId) || o.phase === "queued" || o.phase === "waiting") continue;
      begun.add(o.orderId);
      const owedFree = (w.things.owed ?? []).some((row) => row.hand === "Sal" && row.stacks > 0 && row.aim !== null);
      out.begins.push({ tick: t, item: o.itemId, next, salAction: sal.action, salBusy, owedFree });
    }
    // One take is one action of his with its own price named (the men's args), so a take that follows a take on
    // the next tick is read as a second one.
    const take = sal.action === "take the money" ? `take ${(sal.args ?? []).join(" ")}` : "";
    if (take !== "" && take !== takeWas) out.takes.push({ tick: t, next, steps });
    takeWas = take;
  }
  out.dollars = w.game.view?.seats.You.dollars ?? 0;
  out.over = w.game.over;
  out.ticks = w.tick - night.startTick;
  return out;
};

describe("shop.buying-fair: the menu pressed all night does not stall the table (B8470)", () => {
  let none: Played;
  let one: Played;
  let all: Played;
  beforeAll(async () => {
    await readTheList();
    none = play("none", RUN_TICKS);
    one = play("one", RUN_TICKS);
    all = play("all", RUN_TICKS);
  }, 180_000);

  it("THE ANTE GOES ON: all four seats pay, the pack is shuffled and the first card is dealt, with a press every 300 ticks", () => {
    expect([...all.antes].sort()).toEqual(["Donnie", "Sal", "Vince", "You"]);
    expect(all.first.shuffle_started).toBeGreaterThan(all.first.ante_called!);
    expect(all.first.deal_started).toBeGreaterThan(all.first.shuffle_started!);
    expect(all.first.deal_started).toBeLessThanOrEqual(FIRST_DEAL_BY_TICKS);
    expect(all.first.keys_offered).toBeUndefined();
    expect(all.over).toBe(false);
    expect(all.dollars).toBeGreaterThan(0);
    expect(all.begins.length).toBeGreaterThanOrEqual(3);
    console.log(
      `MEASURED first card dealt on tick: no press ${none.first.deal_started}, one press ${one.first.deal_started}, ` +
        `a press every ${PRESS_EVERY} ticks ${all.first.deal_started} (limit ${FIRST_DEAL_BY_TICKS}); ` +
        `${all.begins.length} serves begun in ${all.ticks} ticks, the player at ${all.dollars} dollars.`,
    );
  });

  it("BUYING NEVER TAKES A TURN: the game's steps come in the unpressed night's order, through the player's second turn", () => {
    expect(none.order.filter((s) => s === "You:turn")).toHaveLength(TURNS_OF_YOURS);
    expect(all.order).toEqual(none.order);
    expect(one.order).toEqual(none.order);
  });

  it("NO SERVE BEGINS WHILE THE TABLE WAITS ON SAL: not on a step of a hand that is his, not with his body in a take, not with a price untaken", () => {
    const wrong = all.begins.filter((b) => inHand(b.next) || b.salAction === "take the money" || b.salBusy || b.owedFree);
    expect(wrong).toEqual([]);
  });

  it("NO TAKE FOLLOWS A TAKE IN FRONT OF HIS STEP: between two takes of a price begun on a step of his, the game has stepped", () => {
    expect(all.takes.length).toBeGreaterThanOrEqual(2);
    const stalled = all.takes.filter((take, i) => i > 0 && inHand(all.takes[i - 1]!.next) && take.steps === all.takes[i - 1]!.steps);
    expect(stalled).toEqual([]);
  });

  it("REAL SERVICE AT A GAP: the first press is paid for at once, and a serve begins inside the hand while the table waits on another seat", () => {
    expect(all.begins[0]!.tick - PRESS_FROM).toBeLessThanOrEqual(GAP_PAID_BY_TICKS);
    expect(all.first.money_spent! - PRESS_FROM).toBeLessThanOrEqual(GAP_PAID_BY_TICKS);
    const atATurn = all.begins.filter((b) => !b.next.startsWith("Sal:") && b.next !== "none");
    expect(atATurn.length).toBeGreaterThanOrEqual(1);
    console.log(`MEASURED serves begun: ${all.begins.map((b) => `${b.item}@${b.tick} (${b.next})`).join(", ")}.`);
  });
});

describe("shop.buying-fair: the queue's own gate", () => {
  it("an order waits, and does not age, while Sal takes money or the table waits on him; it begins on the tick both are over", () => {
    for (const held of [{ salTakesMoney: true }, { tableWaitsOnSal: true }] as const) {
      const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
      shop.buyDirect("beer");
      const since = shop.buying.queue[0]!.phaseSinceTick;
      shop.advanceTicks(600, { level1TalkActive: false, salDealing: false, ...held });
      expect(shop.buying.queue).toHaveLength(1);
      expect(shop.buying.queue[0]!.phase).toBe("queued");
      expect(shop.buying.queue[0]!.phaseSinceTick).toBe(since);
      expect(shop.pendingSpends).toHaveLength(0);
      const { serve } = shop.step({ level1TalkActive: false, salDealing: false });
      expect(serve.spends).toEqual([{ stacks: 1, to: "house", what: "beer" }]);
    }
  });
});
