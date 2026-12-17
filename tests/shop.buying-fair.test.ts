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
import { computeServeGate } from "../src/shop/system";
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
/** The burst: this many things pressed, one every BURST_EVERY ticks from PRESS_FROM (the batch, B8551). */
const BURST_PRESSES = 6;
const BURST_EVERY = 30;
/** His body's present action is this old before a serve begins in front of a due step of his (src/shop/system.ts, SAL_BODY_FOLLOWS_TICKS). */
const BODY_FREE_TICKS = 4;

type Presses = "none" | "one" | "all" | "burst";
interface Begin { tick: number; item: string; next: string; due: boolean; salSpeaks: boolean; salAction: string; salActionAge: number; salBusy: boolean; owedFree: boolean }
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
  /** The ticks on which a reach began for an order not paid for (none: the price first), and the reaches begun. */
  reachUnpaid: number[];
  reaches: number;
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
  const out: Played = { order: [], first: {}, antes: [], begins: [], takes: [], touches: [], spends: [], downs: [], serveInATake: [], reachUnpaid: [], reaches: 0, dollars: 0, over: false, ticks: 0 };
  const inService = new Map<string, string>();
  let touchWas = -1;
  let last = "";
  let steps = 0;
  let yours = 0;
  let takeWas = "";
  const begun = new Set<string>();
  const reached = new Set<string>();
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
    // The price first (the lead's B9264, B9325, B9353): an order in "taking_payment" is the take itself, Sal's
    // hand on its price. The serve is the reach and the slide, and none of either runs with his body in a take.
    if (w.men.Sal.action === "take the money" && serving.some((o) => o.phase !== "taking_payment")) out.serveInATake.push(t);
    for (const o of serving) if (o.phase !== "taking_payment" && !reached.has(o.orderId)) { reached.add(o.orderId); out.reachUnpaid.push(...(o.paid ? [] : [t])); out.reaches += 1; }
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
      out.begins.push({ tick: t, item: o.itemId, next, due, salSpeaks, salAction: sal.action, salActionAge: w.tick - sal.actionSince, salBusy, owedFree });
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

  it("NO SERVE BEGINS WHILE THE TABLE WAITS ON SAL: not with a step of his due and held by his own line, not with his body in a take, not with a price untaken", () => {
    const wrong = all.begins.filter((b) => (b.due && b.salSpeaks) || b.salAction === "take the money" || b.salBusy || b.owedFree);
    expect(wrong).toEqual([]);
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
      // the price first: every reach is for an order paid for
      expect(run.reaches).toBeGreaterThanOrEqual(3);
      expect(run.reachUnpaid).toEqual([]);
    }
    // Every price is paid once and taken once, by one touch each where the table takes one row a touch.
    const taken = burst.touches.flatMap((touch) => touch.rows);
    for (const row of taken) expect(taken.filter((r) => r.n === row.n).reduce((sum, r) => sum + r.stacks, 0)).toBe(burst.spends.find((sp) => sp.what === row.what)!.stacks);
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
describe("shop.buying-fair: the first night, a thing bought while the game's own talk holds the first hand (B8527)", () => {
  const SEED_FIRST = 1987;
  // The list is read here too, so the row's night is the page's night when the row is run alone.
  beforeAll(async () => { await readTheList(); });
  const PRESSED = [200, 230] as const;
  /** The first order is in the taking by this many ticks after the first tick with no line said (MEASURED 1: gap 240, begun 241). */
  const BEGUN_AFTER_GAP_TICKS = 2;
  /** The first gap after the press comes by this tick (MEASURED 240). */
  const FIRST_GAP_BY_TICKS = 300;
  /** A serve, the reach and the slide, to the thing set down (MEASURED 229 when the price was taken after it: begun 241, down 470; now 228 from the reach). */
  const SERVE_TICKS = 240;
  // The price first (B9264, B9353): the first price is in Sal's hand before he reaches, so the second order can
  // no longer be in the taking by tick 1000 (it was 965 while the price was taken after the serve). What is held
  // instead, by state: from a price in his hand to its reach, and from the first thing set down to the second
  // order's taking, no more than this many ticks pass on which nothing of the shop's gate holds him (his body in
  // a take or a serve, a level-1 line said, the table waiting on him, a deal). No idle wait.
  const FREE_TICKS_MOST = 2;
  /** The first hand starts by this tick with the two things bought (MEASURED 2078, the same tick as with no press). */
  const FIRST_HAND_BY_TICKS = 2400;

  const playFirst = (pressed: readonly number[], upTo: number) => {
    const night = startNight({ preset: "night.first", seed: SEED_FIRST, autoplay: true });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    night.setSource({
      name: "scripted",
      at: (tick: number) => {
        const inputs = stillInputs(tick, config);
        if (pressed.includes(tick - night.startTick)) inputs.presses.push("shop.buy:beer");
        return inputs;
      },
    } as never);
    const begun = new Map<string, { tick: number; next: string; due: boolean; salSpeaks: boolean; down: number | null; paid: number | null; reach: number | null; reachPaid: boolean }>();
    const out = { begun, firstGap: null as number | null, dueFrom: null as number | null, handStarted: null as number | null, receipts: [] as number[], serveInATake: [] as number[], free: [] as number[] };
    let lastReceipt = -1;
    while (w.tick - night.startTick < upTo) {
      night.engine.step(1);
      const t = w.tick - night.startTick;
      const pending = w.game.pending;
      const next = pending ? `${pending.actor}:${pending.what}` : "none";
      const dueTick = w.game.nextStepTick;
      const due = next.startsWith("Sal:") && typeof dueTick === "number" && w.tick >= dueTick;
      if (out.dueFrom === null && next === "Sal:start_hand" && due) out.dueFrom = t;
      if (out.firstGap === null && t > pressed[0]! && w.talk.speaking.length === 0) out.firstGap = t;
      // The hand has started on the first tick start_hand is no longer the step that waits.
      if (out.handStarted === null && out.dueFrom !== null && next !== "Sal:start_hand") out.handStarted = t;
      const inLine = new Set<string>();
      for (const o of shop.buying.queue) {
        inLine.add(o.orderId);
        if (begun.has(o.orderId) || o.phase === "queued" || o.phase === "waiting") continue;
        begun.set(o.orderId, { tick: t, next, due, salSpeaks: w.talk.speaking.some((l) => l.speaker === "Sal" && l.what === "line"), down: null, paid: null, reach: null, reachPaid: false });
      }
      for (const o of shop.buying.queue) {
        const b = begun.get(o.orderId);
        if (!b) continue;
        if (b.paid === null && o.paid) b.paid = t;
        if (b.reach === null && (o.phase === "reaching_under" || o.phase === "sliding")) { b.reach = t; b.reachPaid = o.paid === true; }
      }
      // A tick on which nothing of the shop's own gate holds Sal.
      const g = computeServeGate(w, config);
      if (!(g.level1TalkActive === true || g.salDealing === true || g.salTakesMoney === true || g.tableWaitsOnSal === true || typeof g.salServes === "string")) out.free.push(t);
      for (const [id, b] of begun) if (b.down === null && !inLine.has(id)) b.down = t;
      const taken = w.things.owedTaken;
      if (taken && taken.tick !== lastReceipt) { lastReceipt = taken.tick; out.receipts.push(taken.tick - night.startTick); }
      if (w.men.Sal.action === "take the money" && shop.buying.queue.some((o) => o.phase === "reaching_under" || o.phase === "sliding")) out.serveInATake.push(t);
    }
    return out;
  };

  it("the first thing is served in the first gap of the talk that holds start_hand, the second after the first price is taken, and no serve runs in a take", () => {
    const bare = playFirst([], FIRST_HAND_BY_TICKS + 200);
    const two = playFirst(PRESSED, FIRST_HAND_BY_TICKS + 200);
    const [first, second] = [...two.begun.values()];
    expect(two.begun.size).toBe(2);
    expect(two.dueFrom).not.toBeNull();
    expect(two.dueFrom!).toBeLessThan(PRESSED[0]);
    expect(two.firstGap!).toBeLessThanOrEqual(FIRST_GAP_BY_TICKS);
    // In the first gap, with start_hand his, due, and held by the talk with him silent.
    expect(first!.tick - two.firstGap!).toBeLessThanOrEqual(BEGUN_AFTER_GAP_TICKS);
    expect({ next: first!.next, due: first!.due, salSpeaks: first!.salSpeaks }).toEqual({ next: "Sal:start_hand", due: true, salSpeaks: false });
    // The price first: paid for in the taking, the price in his hand before the reach, the reach and the slide
    // inside the serve's own ticks, and no idle tick between the price in his hand and the reach.
    const freeIn = (from: number, to: number): number => two.free.filter((t) => t > from && t < to).length;
    expect(two.receipts.length).toBe(2);
    for (const [i, b] of [first!, second!].entries()) {
      expect(b.paid! - b.tick, `order ${i + 1}: paid for in the taking`).toBeLessThanOrEqual(BEGUN_AFTER_GAP_TICKS);
      expect(two.receipts[i]!, `order ${i + 1}: the price is taken after it is paid`).toBeGreaterThan(b.paid!);
      expect(b.reach!, `order ${i + 1}: the reach after the price is in his hand`).toBeGreaterThan(two.receipts[i]!);
      expect(b.reachPaid, `order ${i + 1}`).toBe(true);
      expect(freeIn(two.receipts[i]!, b.reach!), `order ${i + 1}: idle ticks from the price in his hand to the reach`).toBeLessThanOrEqual(FREE_TICKS_MOST);
      expect(b.down! - b.reach!, `order ${i + 1}: the reach and the slide`).toBeLessThanOrEqual(SERVE_TICKS);
    }
    // The second, the same thing again: after the first is set down (and so after the first price is in his
    // hand), with no idle tick between.
    expect(second!.tick).toBeGreaterThan(two.receipts[0]!);
    expect(second!.tick).toBeGreaterThanOrEqual(first!.down!);
    expect(freeIn(first!.down!, second!.tick), "idle ticks from the first set down to the second's taking").toBeLessThanOrEqual(FREE_TICKS_MOST);
    expect(two.serveInATake).toEqual([]);
    // The first hand still starts.
    expect(bare.handStarted).not.toBeNull();
    expect(two.handStarted).not.toBeNull();
    expect(two.handStarted!).toBeLessThanOrEqual(FIRST_HAND_BY_TICKS);
    // Buying takes no tick from the table: the hand starts no later than on the night with no press.
    expect(two.handStarted!).toBeLessThanOrEqual(bare.handStarted!);
    console.log(
      `MEASURED night.first seed ${SEED_FIRST}: start_hand due from tick ${two.dueFrom}; beer pressed on ${PRESSED.join(" and ")}; first gap ${two.firstGap}; ` +
        `taking, paid, reach, down ${[...two.begun.values()].map((b) => `${b.tick}, ${b.paid}, ${b.reach}, ${b.down}`).join(" and ")}; prices taken on ${two.receipts.join(", ")}; ` +
        `idle ticks from price to reach ${[first!, second!].map((b, i) => freeIn(two.receipts[i]!, b.reach!)).join(" and ")}, from the first down to the second taking ${freeIn(first!.down!, second!.tick)}; ` +
        `the first hand started on ${two.handStarted} (no press ${bare.handStarted}).`,
    );
  });
});
