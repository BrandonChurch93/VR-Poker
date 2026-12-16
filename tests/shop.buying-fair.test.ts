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
import { moneyOf } from "../src/scenes/table/money";
import { OWED, owedStacksOf, priceRoomOf } from "../src/scenes/table/owed";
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
/** The burst: this many things pressed, one every BURST_EVERY ticks from PRESS_FROM (the batch, B8551). */
const BURST_PRESSES = 6;
const BURST_EVERY = 30;
/** His body's present action is this old before a serve begins in front of a due step of his (src/shop/system.ts, SAL_BODY_FOLLOWS_TICKS). */
const BODY_FREE_TICKS = 4;

type Presses = "none" | "one" | "all" | "burst";
interface Begin { tick: number; item: string; next: string; due: boolean; salSpeaks: boolean; salAction: string; salActionAge: number; salBusy: boolean; owedFree: boolean; fineFree: boolean; room: number; stacks: number }
interface Take { tick: number; next: string; steps: number }
/** One touch of Sal's hand: the tick, and for each row it paid the row's number, what was bought and the stacks taken. */
interface Touch { tick: number; rows: { n: number; what: string; stacks: number; left: number }[] }
interface Spend { tick: number; what: string; stacks: number }
interface Played {
  order: string[];
  first: Record<string, number>;
  antes: string[];
  begins: Begin[];
  takes: Take[];
  touches: Touch[];
  spends: Spend[];
  downs: { tick: number; item: string }[];
  serveInATake: number[];
  dollars: number;
  over: boolean;
  ticks: number;
}

const items = SHOP_ITEMS.map((i) => i.id);
const his = (next: string): boolean => next.startsWith("Sal:");

const play = (presses: Presses, upTo: number): Played => {
  const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({
    name: "scripted",
    at: (tick: number) => {
      const inputs = stillInputs(tick, config);
      const n = (tick - night.startTick - PRESS_FROM) / (presses === "burst" ? BURST_EVERY : PRESS_EVERY);
      const press = presses === "all" ? n >= 0 && Number.isInteger(n) : presses === "one" ? n === 0 : presses === "burst" ? n >= 0 && n < BURST_PRESSES && Number.isInteger(n) : false;
      if (press) inputs.presses.push(`shop.buy:${items[(n + SEED) % items.length]}`);
      return inputs;
    },
  } as never);
  const out: Played = { order: [], first: {}, antes: [], begins: [], takes: [], touches: [], spends: [], downs: [], serveInATake: [], dollars: 0, over: false, ticks: 0 };
  const inService = new Map<string, string>();
  let touchWas = -1;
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
    for (const h of w.game.happenings as readonly { kind: string; seat?: string; to?: string; what?: string; stacks?: number }[]) {
      if (out.first[h.kind] === undefined) out.first[h.kind] = t;
      if (h.kind === "ante_paid" && h.seat) out.antes.push(h.seat);
      if (h.kind === "money_spent" && h.to === "house") out.spends.push({ tick: t, what: String(h.what), stacks: Number(h.stacks) });
    }
    // The touch of this tick: every row it paid (the table's owedTakes; one row where the table gives no list).
    const taken = w.things.owedTaken;
    if (taken && taken.tick !== touchWas && taken.hand === "Sal") {
      touchWas = taken.tick;
      const list = (w.things as { owedTakes?: readonly (typeof taken)[] }).owedTakes ?? [taken];
      out.touches.push({ tick: taken.tick - night.startTick, rows: list.map((r) => ({ n: r.n, what: r.what, stacks: r.things.length, left: r.left })) });
    }
    const serving = shop.buying.queue.filter((o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding");
    if (w.men.Sal.action === "take the money" && serving.length > 0) out.serveInATake.push(t);
    for (const [id, item] of inService) if (!shop.buying.queue.some((o) => o.orderId === id)) { inService.delete(id); out.downs.push({ tick: t, item }); }
    for (const o of serving) inService.set(o.orderId, o.itemId);
    const sal = w.men.Sal;
    const salBusy = sal.busyUntil !== null && w.tick < sal.busyUntil;
    for (const o of shop.buying.queue) {
      if (begun.has(o.orderId) || o.phase === "queued" || o.phase === "waiting") continue;
      begun.add(o.orderId);
      const owedFree = (w.things.owed ?? []).some((row) => row.hand === "Sal" && row.stacks > 0 && row.aim !== null);
      const dueTick = w.game.nextStepTick;
      const due = his(next) && typeof dueTick === "number" && w.tick >= dueTick;
      const salSpeaks = w.talk.speaking.some((l) => l.speaker === "Sal" && l.what === "line");
      const fineFree = (w.things.owed ?? []).some((row) => row.hand === "Sal" && row.stacks > 0 && row.aim !== null && row.kind === "fine");
      // The room his one touch has for a new price, read on the tick the serve began: the order's own price is written on the next (MEASURED: in the taking on 31, spent on 32).
      out.begins.push({ tick: t, item: o.itemId, next, due, salSpeaks, salAction: sal.action, salActionAge: w.tick - sal.actionSince, salBusy, owedFree, fineFree, room: priceRoomOf(w.things, "Sal"), stacks: o.paidStacks });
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
  let burst: Played;
  beforeAll(async () => {
    await readTheList();
    none = play("none", RUN_TICKS);
    one = play("one", RUN_TICKS);
    all = play("all", RUN_TICKS);
    burst = play("burst", RUN_TICKS);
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

  // RESTATED BY THE LEAD'S B8551 (Dec 16, 2026). The row was "not with a price untaken". Now a serve may begin with
  // prices untaken when its own price still fits the one touch that will take them (the table's priceRoomOf), so
  // that one touch takes a column and the queue costs the table one take, not one a thing. A fine untaken, a
  // take on its way and a price that does not fit hold a serve as before.
  it("NO SERVE BEGINS WHILE THE TABLE WAITS ON SAL: not with a step of his due and held by his own line, not with his body in a take, not with a fine untaken, not with a price untaken that his one touch has no room to take with the new one (B8551)", () => {
    for (const run of [all, burst]) {
      const wrong = run.begins.filter((b) => (b.due && b.salSpeaks) || b.salAction === "take the money" || b.salBusy || b.fineFree || (b.owedFree && b.room < b.stacks));
      expect(wrong).toEqual([]);
    }
    // The batch is real on this night: a serve began with a price untaken, and a touch took more than one price.
    expect(burst.begins.filter((b) => b.owedFree).length).toBeGreaterThanOrEqual(1);
    expect(burst.touches.filter((touch) => touch.rows.length > 1).length).toBeGreaterThanOrEqual(1);
  });

  it("NO TAKE FOLLOWS A TAKE IN FRONT OF HIS STEP: between two takes of a price begun on a step of his, the game has stepped", () => {
    expect(all.takes.length).toBeGreaterThanOrEqual(2);
    const stalled = all.takes.filter((take, i) => i > 0 && his(all.takes[i - 1]!.next) && take.steps === all.takes[i - 1]!.steps);
    expect(stalled).toEqual([]);
  });

  it("NO SERVE BEGINS ON THE TICK HIS BODY COMES FREE IN FRONT OF A DUE STEP OF HIS: his step comes first, with a press every 300 ticks and with six things pressed from tick 30; no serve runs in a take", () => {
    // BEFORE (MEASURED, a press every 300 ticks): the peanuts' serve began on tick 1588, the tick his body came
    // free, with his shuffle due; the game steps before the men in a tick, so the shuffle came on 1589 and the
    // thing was reached for and slid with his hands in the shuffle.
    expect(burst.begins.length).toBeGreaterThanOrEqual(4);
    for (const run of [burst, all]) {
      expect(run.begins.filter((b) => b.due && b.salActionAge < BODY_FREE_TICKS)).toEqual([]);
      expect(run.serveInATake).toEqual([]);
    }
    // Every price is charged once and taken once: six charges, each row's stacks its charge's, the stacks taken
    // the stacks charged, no touch of more than a column (OWED.columnMost), and a serve after every charge.
    const taken = burst.touches.flatMap((touch) => touch.rows);
    expect(burst.spends.map((sp) => sp.what)).toEqual(burst.begins.map((b) => b.item));
    expect(burst.spends).toHaveLength(BURST_PRESSES);
    for (const row of taken) expect(taken.filter((r) => r.n === row.n).reduce((sum, r) => sum + r.stacks, 0)).toBe(burst.spends.find((sp) => sp.what === row.what)!.stacks);
    expect(taken.reduce((sum, r) => sum + r.stacks, 0)).toBe(burst.spends.reduce((sum, sp) => sum + sp.stacks, 0));
    for (const touch of burst.touches) expect(touch.rows.reduce((sum, r) => sum + r.stacks, 0)).toBeLessThanOrEqual(OWED.columnMost);
    expect(burst.downs.map((d) => d.item)).toEqual(burst.begins.map((b) => b.item));
    // The same night twice is the same night (the replay).
    expect(play("burst", RUN_TICKS)).toEqual(burst);
    expect(burst.first.deal_started).toBeLessThanOrEqual(FIRST_DEAL_BY_TICKS);
    expect(burst.order).toEqual(none.order);
    console.log(
      `MEASURED six things pressed every ${BURST_EVERY} ticks from ${PRESS_FROM}: serves begun ${burst.begins.map((b) => `${b.item}@${b.tick} (${b.next}${b.due ? ", due" : ""})`).join(", ")}; ` +
        `touches ${burst.touches.map((touch) => `${touch.tick}: ${touch.rows.map((r) => `${r.what} ${r.stacks}`).join(" + ")}`).join("; ")}; first card ${burst.first.deal_started}; the player at ${burst.dollars} dollars.`,
    );
  });

  it("REAL SERVICE AT A GAP: the first press is paid for at once, and serves begin inside the hand, in a wait for another seat and in the pause before a step of his", () => {
    expect(all.begins[0]!.tick - PRESS_FROM).toBeLessThanOrEqual(GAP_PAID_BY_TICKS);
    expect(all.first.money_spent! - PRESS_FROM).toBeLessThanOrEqual(GAP_PAID_BY_TICKS);
    const atATurn = all.begins.filter((b) => !his(b.next) && b.next !== "none");
    expect(atATurn.length).toBeGreaterThanOrEqual(1);
    const inHisPause = all.begins.filter((b) => his(b.next) && b.next !== "Sal:start_hand" && !b.due);
    expect(inHisPause.length).toBeGreaterThanOrEqual(1);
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

// THE FIRST NIGHT (the lead's B8527, Dec 16, 2026). On night.first the game's own level-1 talk, E1.01 to E1.13,
// holds Sal's start_hand from the tick it is due (120) to tick 2078 (MEASURED, seed 1987, no press), with gaps of
// 12 ticks between its lines. A due step held by that talk, with Sal silent, is no wait of the table on his hands:
// the first thing bought is served in the first gap, as kit/13-SHOP.md, section 4 says and as it was before the
// guard. The guard as first written held it past the start of the first hand (STATED, B8527: it landed on tick 2307).
describe("shop.buying-fair: the batch at the queue's gate (B8551)", () => {
  const free = { level1TalkActive: false, salDealing: false } as const;
  it("an order not paid for whose price is more stacks than his one touch has room for waits and does not age; one that fits begins at once; with no price owed there is no wait", () => {
    // The darts are 2 stacks, the beer 1 (the catalog's prices, 10 dollars a stack).
    for (const row of [
      { item: "darts", room: 1 as number | null, begins: false },
      { item: "darts", room: 0, begins: false },
      { item: "darts", room: 2, begins: true },
      { item: "beer", room: 1, begins: true },
      { item: "beer", room: 0, begins: false },
      { item: "darts", room: null, begins: true },
    ] as const) {
      const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
      shop.buyDirect(row.item);
      const order = shop.buying.queue[0]!;
      const since = order.phaseSinceTick;
      const stacks = order.paidStacks;
      shop.advanceTicks(600, { ...free, salPriceRoom: row.room });
      const told = `${row.item} (${stacks} stacks), room ${row.room}`;
      if (row.begins) {
        expect(shop.buying.queue.some((o) => o.orderId === order.orderId && (o.phase === "queued" || o.phase === "waiting")), told).toBe(false);
        continue;
      }
      expect(shop.buying.queue, told).toHaveLength(1);
      expect({ phase: order.phase, since: order.phaseSinceTick, spends: shop.pendingSpends.length }, told).toEqual({ phase: "queued", since, spends: 0 });
      // It did not age: the guard's limit of 1,800 ticks is not nearer for the 600 it was kept.
      expect(order.behindTicks, told).toBeGreaterThanOrEqual(599);
      // His take done, the room is his whole touch again: it begins on that tick.
      const { serve } = shop.step({ ...free, salPriceRoom: null });
      expect(serve.spends, told).toEqual([{ stacks, to: "house", what: row.item }]);
    }
  });
});

// THE FIRST NIGHT (the lead's B8527, Dec 16, 2026). On night.first the game's own level-1 talk, E1.01 to E1.13,
// holds Sal's start_hand from the tick it is due (120) to tick 2078 (MEASURED, seed 1987, no press), with gaps of
// 12 ticks between its lines. A due step held by that talk, with Sal silent, is no wait of the table on his hands:
// the first thing bought is served in the first gap, as kit/13-SHOP.md, section 4 says and as it was before the
// guard. The guard as first written held it past the start of the first hand (STATED, B8527: it landed on tick 2307).
//
// THE BATCH (the lead's B8551, Dec 16, 2026). A second thing no longer waits for the first price to be taken: it is
// served in the next gap, and one touch of Sal's hand takes the prices that stand one after the other, as far as
// the column under the stack he aims at goes (src/scenes/table/owed.ts, priceRoomOf). Never past a fine, never
// with his take on its way; a single purchase is taken as before.
describe("shop.buying-fair: the first night, things bought while the game's own talk holds the first hand (B8527, B8551)", () => {
  const SEED_FIRST = 1987;
  // The list is read here too, so the rows' night is the page's night when a row is run alone.
  beforeAll(async () => { await readTheList(); });
  /** The first order is in the taking by this many ticks after the first tick with no line said (MEASURED 1: gap 240, begun 241). */
  const BEGUN_AFTER_GAP_TICKS = 2;
  /** The first gap after the press comes by this tick (MEASURED 240). */
  const FIRST_GAP_BY_TICKS = 300;
  /** A serve, from the taking to the thing set down (MEASURED 229: begun 241, down 470). */
  const SERVE_TICKS = 240;
  /** The second of two is in the taking this many ticks after the first is down, at the most (MEASURED below). */
  const SECOND_AFTER_DOWN_TICKS = 100;
  /** His touch comes this many ticks after the last thing of a batch is down, at the most (MEASURED below; alone and of two). */
  const TOUCH_AFTER_DOWN_TICKS = 300;
  /** The first hand starts by this tick with the two things bought (MEASURED 2078, the same tick as with no press). */
  const FIRST_HAND_BY_TICKS = 2400;
  const RUN_FIRST = FIRST_HAND_BY_TICKS + 200;
  /** The tick the money is counted on: every price taken, the first hand not begun (MEASURED: last touch below, hand 2078). */
  const COUNTED_ON = 2000;

  interface FirstTouch { tick: number; rows: { n: number; kind: string; what: string; stacks: number; left: number }[] }
  interface FirstBegin { tick: number; item: string; next: string; due: boolean; salSpeaks: boolean; salAction: string; salBusy: boolean; room: number | null; stacks: number; down: number | null }
  const playFirst = (pressed: readonly (readonly [number, string])[], fineOn: number | null = null, upTo = RUN_FIRST) => {
    const night = startNight({ preset: "night.first", seed: SEED_FIRST, autoplay: true });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    night.setSource({
      name: "scripted",
      at: (tick: number) => {
        const inputs = stillInputs(tick, config);
        for (const [on, item] of pressed) if (on === tick - night.startTick) inputs.presses.push(`shop.buy:${item}`);
        return inputs;
      },
    } as never);
    const begun = new Map<string, FirstBegin>();
    const out = {
      begun, firstGap: null as number | null, dueFrom: null as number | null, handStarted: null as number | null,
      touches: [] as FirstTouch[], takesBegun: [] as number[], spends: [] as { tick: number; to: string; what: string; stacks: number }[],
      serveInATake: [] as number[], fineCounted: null as boolean | null, counted: null as { dollars: number; felt: number; owed: number } | null,
    };
    let touchWas = -1;
    let takeWas = -1;
    while (w.tick - night.startTick < upTo) {
      // A fine of one stack to Sal, by the game's own player(): the game counts it and says money_spent, as for a fine of the temper's.
      if (fineOn !== null && w.tick - night.startTick === fineOn) out.fineCounted = night.set.game.night()!.game.player({ do: "spend", stacks: 1, to: "Sal", what: "fine" } as never) as boolean;
      night.engine.step(1);
      const t = w.tick - night.startTick;
      const pending = w.game.pending;
      const next = pending ? `${pending.actor}:${pending.what}` : "none";
      const dueTick = w.game.nextStepTick;
      const due = next.startsWith("Sal:") && typeof dueTick === "number" && w.tick >= dueTick;
      if (out.dueFrom === null && next === "Sal:start_hand" && due) out.dueFrom = t;
      if (out.firstGap === null && pressed.length > 0 && t > pressed[0]![0] && w.talk.speaking.length === 0) out.firstGap = t;
      // The hand has started on the first tick start_hand is no longer the step that waits.
      if (out.handStarted === null && out.dueFrom !== null && next !== "Sal:start_hand") out.handStarted = t;
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number }[]) if (h.kind === "money_spent") out.spends.push({ tick: t, to: String(h.to), what: String(h.what), stacks: Number(h.stacks) });
      const sal = w.men.Sal;
      const inLine = new Set<string>();
      for (const o of shop.buying.queue) {
        inLine.add(o.orderId);
        if (begun.has(o.orderId) || o.phase === "queued" || o.phase === "waiting") continue;
        const his = (w.things.owed ?? []).filter((row) => row.hand === "Sal" && row.stacks > 0);
        begun.set(o.orderId, {
          tick: t, item: o.itemId, next, due, salSpeaks: w.talk.speaking.some((l) => l.speaker === "Sal" && l.what === "line"),
          salAction: sal.action, salBusy: sal.busyUntil !== null && w.tick < sal.busyUntil,
          room: his.length === 0 || his[0]!.aim === null ? null : priceRoomOf(w.things, "Sal"), stacks: o.paidStacks, down: null,
        });
      }
      for (const [id, b] of begun) if (b.down === null && !inLine.has(id)) b.down = t;
      const taken = w.things.owedTaken;
      if (taken && taken.tick !== touchWas) {
        touchWas = taken.tick;
        out.touches.push({ tick: taken.tick - night.startTick, rows: (w.things.owedTakes ?? [taken]).filter((r) => r.tick === taken.tick).map((r) => ({ n: r.n, kind: r.kind, what: r.what, stacks: r.things.length, left: r.left })) });
      }
      if (sal.action === "take the money" && sal.actionSince !== takeWas) { takeWas = sal.actionSince; out.takesBegun.push(t); }
      if (sal.action === "take the money" && shop.buying.queue.some((o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding")) out.serveInATake.push(t);
      if (t === COUNTED_ON) out.counted = { dollars: w.game.view?.seats.You.dollars ?? -1, felt: moneyOf(w.things, "You").filter((thing) => thing.kind === "stack").length, owed: owedStacksOf(w.things) };
    }
    return out;
  };
  const told = (run: ReturnType<typeof playFirst>): string =>
    `served ${[...run.begun.values()].map((b) => `${b.item} ${b.tick} to ${b.down}`).join(", ")}; his takes begun on ${run.takesBegun.join(", ")}; ` +
    `touches ${run.touches.map((touch) => `${touch.tick}: ${touch.rows.map((r) => `${r.kind} ${r.what} ${r.stacks}`).join(" + ")}`).join("; ")}; the first hand started on ${run.handStarted}`;

  it("the first thing is served in the first gap of the talk that holds start_hand; the second in the next gap with the first price untaken; ONE touch takes both prices; nothing is taken from the table's time", () => {
    const bare = playFirst([]);
    const two = playFirst([[200, "beer"], [230, "beer"]]);
    const [first, second] = [...two.begun.values()];
    expect(two.begun.size).toBe(2);
    expect(two.dueFrom).not.toBeNull();
    expect(two.dueFrom!).toBeLessThan(200);
    expect(two.firstGap!).toBeLessThanOrEqual(FIRST_GAP_BY_TICKS);
    // In the first gap, with start_hand his, due, and held by the talk with him silent.
    expect(first!.tick - two.firstGap!).toBeLessThanOrEqual(BEGUN_AFTER_GAP_TICKS);
    expect({ next: first!.next, due: first!.due, salSpeaks: first!.salSpeaks, room: first!.room }).toEqual({ next: "Sal:start_hand", due: true, salSpeaks: false, room: null });
    expect(first!.down! - first!.tick).toBeLessThanOrEqual(SERVE_TICKS);
    // The second: after the first is down, before any touch, with room for its price in his one touch.
    expect(second!.tick).toBeGreaterThanOrEqual(first!.down!);
    expect(second!.tick - first!.down!).toBeLessThanOrEqual(SECOND_AFTER_DOWN_TICKS);
    expect(second!.room).not.toBeNull();
    expect(second!.room!).toBeGreaterThanOrEqual(second!.stacks);
    expect(second!.down! - second!.tick).toBeLessThanOrEqual(SERVE_TICKS);
    // One action of his, one touch, two rows: each price its own receipt, each stack once.
    expect(two.takesBegun).toHaveLength(1);
    expect(two.touches).toHaveLength(1);
    expect(two.touches[0]!.rows.map((r) => ({ kind: r.kind, what: r.what, stacks: r.stacks, left: r.left }))).toEqual([
      { kind: "purchase", what: "beer", stacks: 1, left: 0 },
      { kind: "purchase", what: "beer", stacks: 1, left: 0 },
    ]);
    expect(new Set(two.touches[0]!.rows.map((r) => r.n)).size).toBe(2);
    expect(two.touches[0]!.tick).toBeGreaterThan(second!.down!);
    expect(two.touches[0]!.tick - second!.down!).toBeLessThanOrEqual(TOUCH_AFTER_DOWN_TICKS);
    expect(two.spends.filter((sp) => sp.to === "house").map((sp) => `${sp.what} ${sp.stacks}`)).toEqual(["beer 1", "beer 1"]);
    expect(two.serveInATake).toEqual([]);
    // The money: two stacks less in the game's count and on the felt than on the night with no press, nothing owed.
    expect(two.counted).toEqual({ dollars: bare.counted!.dollars - 2 * config.game.stackValue, felt: bare.counted!.felt - 2, owed: 0 });
    // The first hand still starts, no later than on the night with no press.
    expect(bare.handStarted).not.toBeNull();
    expect(two.handStarted).not.toBeNull();
    expect(two.handStarted!).toBeLessThanOrEqual(FIRST_HAND_BY_TICKS);
    expect(two.handStarted!).toBeLessThanOrEqual(bare.handStarted!);
    console.log(`MEASURED night.first seed ${SEED_FIRST}, beer pressed on 200 and 230: start_hand due from tick ${two.dueFrom}; first gap ${two.firstGap}; ${told(two)} (no press ${bare.handStarted}).`);
  });

  it("A SINGLE PURCHASE GETS NO DELAY, AND THE SAME NIGHT TWICE IS THE SAME: one beer is taken by one touch of one row; the two-beer night replays tick for tick", () => {
    const one = playFirst([[200, "beer"]], null, COUNTED_ON);
    const [only] = [...one.begun.values()];
    expect(one.begun.size).toBe(1);
    expect(only!.room).toBeNull();
    expect(one.touches).toHaveLength(1);
    expect(one.touches[0]!.rows.map((r) => `${r.kind} ${r.what} ${r.stacks} left ${r.left}`)).toEqual(["purchase beer 1 left 0"]);
    expect(one.touches[0]!.tick - only!.down!).toBeLessThanOrEqual(TOUCH_AFTER_DOWN_TICKS);
    const a = playFirst([[200, "beer"], [230, "beer"]], null, COUNTED_ON);
    const b = playFirst([[200, "beer"], [230, "beer"]], null, COUNTED_ON);
    expect({ begun: [...a.begun.values()], touches: a.touches, takes: a.takesBegun, spends: a.spends, counted: a.counted }).toEqual({ begun: [...b.begun.values()], touches: b.touches, takes: b.takesBegun, spends: b.spends, counted: b.counted });
    console.log(`MEASURED one beer pressed on 200: ${told(one)}.`);
  });

  it("A PRICE DOES NOT GO ROUND A FINE: with a price untaken and a fine of Sal's behind it, the next thing waits for both touches, and no touch takes a fine with a price", () => {
    // Beer on 200 (its price is written on 242, MEASURED), a fine of one stack to Sal by the game on 245, beer on 250.
    const run = playFirst([[200, "beer"], [250, "beer"]], 245);
    const [first, second] = [...run.begun.values()];
    expect(run.fineCounted).toBe(true);
    expect(run.spends.map((sp) => `${sp.to} ${sp.what} ${sp.stacks}`).slice(0, 2)).toEqual(["house beer 1", "Sal fine 1"]);
    expect(run.begun.size).toBe(2);
    const price = run.touches.find((touch) => touch.rows.some((r) => r.kind === "purchase"))!;
    const fine = run.touches.find((touch) => touch.rows.some((r) => r.kind === "fine"))!;
    expect(price).toBeDefined();
    expect(fine).toBeDefined();
    for (const touch of run.touches) expect(new Set(touch.rows.map((r) => r.kind)).size, `the touch on ${touch.tick}`).toBe(1);
    expect(price.rows).toHaveLength(1);
    expect(fine.rows).toHaveLength(1);
    // The second beer began after the first price and the fine were both in his hand, with nothing of his untaken.
    expect(second!.tick).toBeGreaterThan(first!.down!);
    expect(second!.tick).toBeGreaterThan(price.tick);
    expect(second!.tick).toBeGreaterThan(fine.tick);
    expect(second!.room).toBeNull();
    expect(second!.salBusy).toBe(false);
    expect(run.serveInATake).toEqual([]);
    // Its own price is taken by a third touch: three touches of one row each.
    expect(run.touches.map((touch) => touch.rows.map((r) => `${r.kind} ${r.what} ${r.stacks}`).join(" + "))).toEqual(["purchase beer 1", "fine fine 1", "purchase beer 1"]);
    console.log(`MEASURED a fine behind a price (beer on 200, the fine on 245, beer on 250): ${told(run)}.`);
  });

  it("A PRICE DOES NOT JOIN A TAKE ALREADY ON ITS WAY: a thing pressed 10 ticks into his take waits for the take's end and is paid for by a touch of its own", () => {
    const one = playFirst([[200, "beer"]], null, COUNTED_ON);
    const takeFrom = one.takesBegun[0]!;
    const run = playFirst([[200, "beer"], [takeFrom + 10, "beer"]], null, COUNTED_ON);
    const [first, second] = [...run.begun.values()];
    expect(run.begun.size).toBe(2);
    expect(run.takesBegun[0]).toBe(takeFrom);
    expect(second!.tick).toBeGreaterThan(run.touches[0]!.tick);
    expect({ salAction: second!.salAction === "take the money", salBusy: second!.salBusy, room: second!.room }).toEqual({ salAction: false, salBusy: false, room: null });
    expect(run.serveInATake).toEqual([]);
    expect(run.touches.map((touch) => touch.rows.map((r) => `${r.kind} ${r.what} ${r.stacks}`).join(" + "))).toEqual(["purchase beer 1", "purchase beer 1"]);
    expect(run.takesBegun).toHaveLength(2);
    expect(first!.down!).toBeLessThan(takeFrom);
    console.log(`MEASURED a press 10 ticks into his take (beer on 200 and ${takeFrom + 10}): ${told(run)}.`);
  });
});
