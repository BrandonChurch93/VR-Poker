// B9001: three real Buy taps, then W / H / hold L as Sal serves the second order.
// No game state changes, injected moves, skipped service or synthetic hand steps.
//
// MIGRATED to the payment-first timeline (the lead's B9386, B9401, B9421, B9455, B9463; Dec 16, 2026). What
// changed in the product: a price is charged, then the dealer takes its stacks off the player's pile, and only
// then is the thing handed over (the shop names the order whose price is due, world.shop.priceDue; the table's
// row is aimed at once: src/scenes/table/owed.ts). A price taken and then given back by the game (a leave, the
// night's end) comes back off the dealer as the very stacks he took (src/scenes/table/owedback.ts, said once in
// world.things.owedBack). Each expectation that changed, and why:
//  1. At a take the order is NOT yet handed over (it was: handed first). It must still be the shop's (in its
//     queue, held by the cap, or in its serve).
//  2. The leave is pressed at a state of the night (a milestone read off the world), not at a counted delay
//     (B9463): "in the reach", "taken", "handed" for the lighters; "first of four", "all four", "due lapsed"
//     for the full table. The ticks are logged, not asserted.
//  3. "A refunded second lighter stays unpaid" is now two cases: left in the dealer's reach (never touched: no
//     stack leaves the pile) and left after the take (the taken stack comes back, once).
//  4. The full table: the ninth price is due at once (the old "Premature collection" throw named the pay-first
//     rule itself). The guard kept: its row keeps its spend and its date, never grows, and is aimed or reached
//     only while the shop names it due. Its stacks are taken 1 then 3 (1, 2, 1 with the refused ante), and
//     every one taken comes back on the leave.
//  5. NOT REACHED in this script any more, stated not hidden: the ninth thing handed over. Paid for and held by
//     the cap (src/shop/cap.ts: it waits for room, to the night's end, where its price is given back), it is
//     not handed over before the keys offer ends the night; the old "delivered" branches (delay 750, 650, and
//     the no-leave case) are replaced by what is measured: given back in full, once, the stacks back.
//  6. The drift guard: the dollars are exact on every tick after the night's end (bank, card); the stacks are
//     counted with those due back (owedBackOf); once the pile is shown whole it stays whole.
// Every case: charged once per order, each order handed over or given back and never both, each stack taken
// at most once, each stack that comes back one that was taken for a price given back, said once.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, type Thing, type Vec3, type World } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { isPastLineOf, moneyOf, potOf, stacksWorth, worthOf } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { oweOf, stepOwed, takeNowOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";
import { makeThing } from "../src/scenes/table/things";
import { stepPaths } from "../src/scenes/table/cards";

/** What a milestone reads: the world, and what the run has seen so far. */
type Seen = { w: World; spends: number[]; takes: number[]; taken: Map<number, string[]> };
type Plan = {
  full?: boolean;
  /** Try to ante a stack during the keys offer first (refused by the game). */
  refusedAnte?: boolean;
  /** B12121, charged cash is reserved for its price. "held" (the refused-ante rows): the stack is gripped BEFORE
   * the ninth debit, no price standing, and held through it. "refuse": the press comes after the debit, as this
   * file first made it, and takes nothing. */
  route?: "held" | "refuse";
  /** "refuse" only. A lighter put by the test this far [x, z] from the stack, metres, 60 ticks before the press. */
  lighter?: readonly [number, number];
  /** "refuse" with a lighter. After the press the lighter itself is taken off by a fresh grip and laid aside. */
  lift?: boolean;
  /** "refuse" only. The press is made on empty felt this far [x, z] from the stack and dragged by the file's own
   * way on the screen: nothing under the pointer, so it is the mouse's look. */
  empty?: readonly [number, number];
  /** The watch and its help are opened when this is first so (default: when `at` is). */
  open?: (s: Seen) => boolean;
  /** Leave is held from the first tick this is so, the help open. Absent: the player never leaves. */
  at?: (s: Seen) => boolean;
  /** Ticks stood after the last tap before anything else (the lighters; default 55). */
  settle?: number;
};

/** The order whose price the shop names due (written by src/shop/engine.ts; read by src/scenes/table/owed.ts). */
const dueOf = (w: World): string | undefined => (w.shop as { priceDue?: string }).priceDue;

const leave = (plan: Plan) => {
  const full = plan.full === true;
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 5, mode: "live", systems, autoplay: false });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const spends: number[] = [], takes: number[] = [], refunds: number[] = [], ended: number[] = [];
  const drift: number[] = [], miscount: number[] = [], banks = new Set<number>();
  const paid = new Set<string>();
  const taken = new Map<number, string[]>();
  const backs: { tick: number; things: string[]; stacks: number }[] = [];
  const lastPrice: number[] = [];
  const refused: string[] = [];
  const seen: Seen = { w, spends, takes, taken };
  let kept = false;
  let offered = false;
  let reached = false, left = -1, over = -1, landed = -1, dueBefore = 0, nineDue = false;
  let boughtAtOver: string[] | null = null;
  const step = (n: number, until?: () => boolean) => {
    for (let i = 0; i < n && !w.game.over; i++) {
      engine.step(1);
      const v = w.game.view!;
      if (w.hands.autoplay) throw Error("Lost human control");
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") spends.push(e.tick);
        if (e.kind === "keys_offered") offered = true;
        if (e.kind === "keys_kept") kept = true;
        if (e.kind === "move_refused") refused.push(e.tried + ":" + e.reason);
        if (e.kind === "player_left") { left = w.tick; refunds.push(e.givenBack ?? 0); }
        if (e.kind === "night_ended") ended.push(e.givenBack ?? 0);
      }
      const receipt = w.things.owedTaken;
      if (receipt?.tick === w.tick - 1) {
        takes.push(receipt.tick);
        for (const r of w.things.owedTakes!) {
          const uid = "bought." + r.n;
          expect(r.spent).toBe(spends[r.n - 1]);
          // Pay first (1): taken before it is handed over, and for an order the shop still has.
          expect(w.shop.bought.some(o => o.uid === uid)).toBe(false);
          expect([...w.shop.orders, ...w.shop.held].some(o => o.uid === uid) || w.shop.serve?.uid === uid).toBe(true);
          if (r.n === 9) lastPrice.push(r.things.length);
          for (const id of r.things) {
            expect(paid.has(id)).toBe(false);
            paid.add(id);
          }
          taken.set(r.n, [...(taken.get(r.n) ?? []), ...r.things]);
        }
      }
      const back = w.things.owedBack;
      if (back && back.tick !== backs[backs.length - 1]?.tick) backs.push({ tick: back.tick, things: [...back.things], stacks: back.stacks });
      if (full && w.shop.held.some(o => o.uid === "bought.9")) {
        // (4) The ninth price's row: its spend and date kept, never more than its four stacks, never fewer than
        // those not yet taken; aimed or reached only while the shop names it due (read a step behind).
        const row = w.things.owed?.find(r => r.n === 9);
        const got = taken.get(9)?.length ?? 0;
        if (row && (row.spent !== spends[8] || row.since !== spends[8]! + 1 || row.stacks !== 4 - got))
          throw Error("The ninth price's row changed at " + w.tick + ": " + JSON.stringify([row.spent, row.since, row.stacks, got]));
        if (!row && got !== 4 && w.tick > spends[8]! + 1) throw Error("The ninth price's row lost at " + w.tick + " with " + got + " taken");
        const due = dueOf(w) === "bought.9";
        if (row && (row.aim || row.take) && !due && !nineDue) throw Error("Reached for a price not due at " + w.tick);
        nineDue = due;
      }
      if (!v.nightOver && w.things.owed?.some(r => r.n === 2 && r.take)) reached = true;
      if (v.nightOver) {
        if (over < 0) { over = w.tick; boughtAtOver = w.shop.bought.map(o => o.uid); }
        // (6) Dollars exact; stacks counted with those due back; the pile once shown whole stays whole.
        const bank = v.seats.You.dollars;
        banks.add(bank);
        if (w.shop.card.dollars !== bank) drift.push(w.tick);
        const mine = moneyOf(w.things, "You");
        const due = worthOf(owedBackOf(w) as Thing[]);
        const count = worthOf(mine);
        if ((count + due) * config.game.stackValue !== bank && (count + dueBefore) * config.game.stackValue !== bank) miscount.push(w.tick);
        dueBefore = due;
        const shown = mine.filter(t => t.where === "table" && t.data.path !== true && !drawnOnMove(w, t, w.tick)?.hidden);
        const whole = worthOf(shown) * config.game.stackValue === bank && !w.hands.left.holds && !w.hands.right.holds;
        if (whole && landed < 0) landed = w.tick;
        if (!whole && landed >= 0) drift.push(w.tick);
      }
      if (until?.()) break;
    }
  };
  const button = (down: boolean) => mouse.push(w.tick, { type: down ? "down" : "up" });
  const key = (code: string, wait: number) => {
    mouse.push(w.tick, { type: "key", code, down: true });
    step(3);
    mouse.push(w.tick, { type: "key", code, down: false });
    step(wait);
  };
  const move = (p: Vec3) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    step(30);
  };
  const tap = (name: string, first = false) => {
    const spot = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === name)!;
    const [u, v, r, b] = spot.uv;
    move(cardPointOfUv(cardPoseOfWorld(w)!, (u + r) / 2, (v + b) / 2));
    button(true);
    step(8);
    button(false);
    if (first) step(1600, () => w.shop.held.length > 0);
    else step(full ? 95 : 90);
  };
  step(8000, () => w.game.pending?.actor === "You");
  move(w.things.list.find(t => t.kind === "house_card")!.p);
  button(true);
  step(90);
  key("KeyF", 60);
  key("Tab", 10);
  button(false);
  step(30);
  if (full) {
    tap("shop.category:Bad ideas");
    tap("shop.tile:hairspray");
    for (let i = 0; i < 8; i++) tap("shop.buy");
    tap("shop.back");
    tap("shop.tile:extinguisher");
    tap("shop.buy");
  } else {
    tap("shop.tile:lighter");
    tap("shop.buy", true);
    for (let i = 0; i < 2; i++) { step(75); tap("shop.buy"); }
    expect(w.shop.orders.map(o => o.uid)).toEqual(["bought.2", "bought.3"]);
  }
  key("Tab", 1);
  button(true);
  step(3);
  button(false);
  let heldEarly: Thing | undefined;
  if (full) {
    if (plan.route === "held") {
      // The eighth price is taken and no price stands: his money is his to grip. The press this file makes,
      // on the stack it always named (the top of his pile), 60 ticks after the eighth take.
      step(8000, () => takes.length >= 8 || spends.length >= 9);
      step(60);
      expect(spends).toHaveLength(8);
      expect(w.things.owed ?? []).toEqual([]);
      const top = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table")
        .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0]!;
      move(top.p);
      button(true);
      step(80);
      expect([w.hands.left.holds, w.hands.right.holds]).toContain(top.id);
      expect(spends).toHaveLength(8);
      heldEarly = top;
    }
    step(8000, () => w.shop.held.some(o => o.uid === "bought.9"));
    // Held through the ninth debit: a stack in his hand is his own, whatever is charged after.
    if (heldEarly) expect([w.hands.left.holds, w.hands.right.holds]).toContain(heldEarly.id);
    expect(w.shop.held).toEqual([{ uid: "bought.9", item: "extinguisher", stacks: 4 }]);
    expect(w.shop.bought).toHaveLength(8);
    expect(w.shop.serve).toBeNull();
    expect(offered).toBe(true);
    expect(w.game.view!.seats.You.dollars).toBe(0);
  } else step(plan.settle ?? 55);
  let refusedStack: string | undefined;
  if (plan.refusedAnte) {
    // The nine taps exhausted the bank, but physical stacks of the last price are still
    // in the pile. Try to ante one during the keys offer.
    expect(w.game.pending?.what).toBe("stake_keys");
    const pot = () => potOf(w.things).map(t => t.id);
    const initial = pot();
    const cash = heldEarly ?? moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0]!;
    // The stack the press after the debit took before charged cash was reserved (MEASURED, seed 5, 8007d0c40
    // and ac4dfcd85): the three routes follow this one stack.
    expect(cash.id).toBe("stack.You.19");
    if (plan.route === "refuse") {
      // THE PRESS AFTER THE DEBIT, as this file first made it, tick for tick: it takes nothing. No hand holds
      // this stack, another stack or any other thing on any tick; no move is made, so none is refused.
      const lighter = plan.lighter ? makeThing(w.things, "lighter", [cash.p[0] + plan.lighter[0], cash.p[1], cash.p[2] + plan.lighter[1]], {}) : undefined;
      if (lighter) step(60);
      const heldBefore = new Set(w.things.list.filter(t => t.heldBy === "left" || t.heldBy === "right").map(t => t.id));
      const got: string[] = [];
      const watch = (n: number) => {
        for (let i = 0; i < n && !w.game.over; i++) {
          step(1);
          for (const s of ["left", "right"] as const) if (w.hands[s].holds) got.push(w.tick + ":" + s + ":" + w.hands[s].holds);
          for (const t of w.things.list) if ((t.heldBy === "left" || t.heldBy === "right") && !heldBefore.has(t.id)) got.push(w.tick + ":" + t.id);
        }
      };
      const [sx, sy] = mouse.screenOf(cash.p)!;
      const [x, y] = plan.empty ? mouse.screenOf([cash.p[0] + plan.empty[0], config.seat.tableHeightM, cash.p[2] + plan.empty[1]])! : [sx, sy];
      mouse.push(w.tick, { type: "move", x, y });
      watch(30);
      button(true);
      watch(80);
      expect(got).toEqual([]);
      const [mx, my] = mouse.screenOf([0, config.seat.tableHeightM, 0.09])!;
      const [x2, y2] = plan.empty ? [x + (mx - sx), y + (my - sy)] : [mx, my];
      mouse.push(w.tick, { type: "move", x: x2, y: y2 });
      watch(30 + 23);
      button(false);
      watch(300);
      expect(got).toEqual([]);
      expect(refused).toEqual([]);
      if (lighter && plan.lift) {
        // The lighter is his to take: the mouse on the left hand (Tab; his right arm does not come to it), a fresh
        // grip on the lighter itself, carried 150 mm along the row and let go; the mouse back on the right hand.
        // The pile is clear, and the dealer takes the three stacks he left under it.
        key("Tab", 10);
        move(lighter.p);
        button(true);
        step(80);
        expect([w.hands.left.holds, w.hands.right.holds]).toContain(lighter.id);
        move([cash.p[0] + 0.15, config.seat.tableHeightM, cash.p[2]]);
        step(23);
        button(false);
        step(100);
        key("Tab", 10);
        expect([lighter.heldBy, lighter.where, w.hands.left.holds, w.hands.right.holds]).toEqual([null, "table", null, null]);
        expect(Math.hypot(lighter.p[0] - cash.p[0], lighter.p[2] - cash.p[2])).toBeGreaterThan(0.06);
      }
      // It never left the pile by a hand of his: it lies his, or the dealer has taken it for the price.
      if (!paid.has(cash.id)) expect([cash.owner, cash.where, cash.heldBy, isPastLineOf("You", [cash.p[0], cash.p[2]])])
        .toEqual(["You", "table", null, false]);
      expect(w.shop.held.map(o => o.uid)).toEqual(["bought.9"]);
      expect(pot()).toEqual(initial);
      if (!plan.at) {
        step(2700);
        expect(kept).toBe(true);
      }
    } else {
    if (heldEarly) step(30 + 80); // in his hand already: the ticks of the press as written, stood, so the release falls as written
    else {
      move(cash.p);
      button(true);
      step(80);
    }
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(cash.id);
    move([0, config.seat.tableHeightM, 0.09]);
    step(23);
    button(false);
    step(300, () => refused.length > 0);
    expect(refused).toEqual(["push_stacks:not_now"]);
    expect(isPastLineOf("You", [cash.p[0], cash.p[2]])).toBe(true);
    step(200, () => cash.asleep && !isPastLineOf("You", [cash.p[0], cash.p[2]]));
    expect([cash.asleep, cash.owner, cash.where, cash.heldBy, isPastLineOf("You", [cash.p[0], cash.p[2]])])
      .toEqual([true, "You", "table", null, false]);
    expect(w.shop.held.map(o => o.uid)).toEqual(["bought.9"]);
    expect(pot()).toEqual(initial);
    refusedStack = cash.id;
    if (!plan.at) {
      step(2700);
      expect(kept).toBe(true);
    }
    }
  }
  const when = { open: -1, pressed: -1 };
  if (plan.at) {
    const first = plan.open ?? plan.at;
    if (!first(seen)) step(8000, () => first(seen));
    expect(first(seen)).toBe(true);
    when.open = w.tick;
    key("KeyW", 60);
    key("KeyH", 90);
    expect(w.ui.helpOpen).toBe(true);
    if (!plan.at(seen)) step(8000, () => plan.at!(seen));
    expect(plan.at(seen)).toBe(true);
    expect(w.game.view?.nightOver).toBeFalsy(); // the milestone is one of the night, not of its end
    when.pressed = w.tick;
    mouse.push(w.tick, { type: "key", code: "KeyL", down: true });
    step(350, () => !!w.game.view?.nightOver);
    mouse.push(w.tick, { type: "key", code: "KeyL", down: false });
  }
  step(5000);
  const bought = w.shop.bought.map(o => o.uid);
  const pile = moneyOf(w.things, "You").reduce((s, t) => s + stacksWorth(t), 0);
  const back = backs.flatMap(b => b.things);
  console.log(JSON.stringify({ when, left, over, reached, spends, takes, refunds, ended, pile, bought, lastPrice, paid: paid.size,
    backs: backs.map(b => [b.tick, b.things.length]), landed, firstDrift: drift[0], miscount: [miscount[0], miscount.length], end: w.tick }));
  expect(w.game.over).toBe(true);
  expect(w.shop.held).toEqual([]);
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.serve).toBeNull();
  expect(w.things.owed ?? []).toEqual([]);
  // Once each: an order is handed over or its price is given back, never both; nothing is handed over after the
  // night's end; each stack that came back was taken, for an order not handed over, and came back once.
  expect(bought).toEqual(boughtAtOver);
  expect(backs.length).toBeLessThanOrEqual(1);
  expect(new Set(back).size).toBe(back.length);
  const notHanded = [...taken.entries()].filter(([n]) => !bought.includes("bought." + n)).flatMap(([, ids]) => ids);
  expect(back.slice().sort()).toEqual(notHanded.slice().sort());
  for (const id of back) expect(moneyOf(w.things, "You").filter(t => t.id === id && t.where === "table")).toHaveLength(1);
  // The stacks the house keeps are the dollars the player is down, exactly.
  const start = config.game.startMoney / config.game.stackValue;
  expect(paid.size - back.length).toBe(start - pile);
  expect(pile * config.game.stackValue).toBe(w.game.view!.seats.You.dollars);
  expect([...banks]).toEqual([w.game.view!.seats.You.dollars]);
  expect(miscount).toEqual([]);
  expect(landed).toBeGreaterThanOrEqual(0);
  if (refusedStack !== undefined) {
    expect(refused).toEqual(["push_stacks:not_now"]);
    // The refused stack: the last of the four the dealer takes. Taken or not, it ends in the pile (5).
    expect(paid.has(refusedStack)).toBe(lastPrice.reduce((sum, n) => sum + n, 0) === 4);
    expect(back.includes(refusedStack)).toBe(paid.has(refusedStack));
    expect(moneyOf(w.things, "You").filter(t => t.id === refusedStack && t.where === "table")).toHaveLength(1);
  }
  return { left, reached, spends: spends.length, takes: takes.length, refunds, ended, pile, bought, firstDrift: drift[0],
    bank: w.game.view!.seats.You.dollars, paid: paid.size, back: back.length, lastPrice, kept };
};

const lighterTaken = (s: Seen): boolean => s.takes.length >= 2;
const ninth = (s: Seen): number => s.taken.get(9)?.length ?? 0;

describe("the dealer collects only the prices still charged at goodbye", () => {
  it("a second lighter given back in the dealer's reach is never touched", () => {
    // The watch is up before the second price is charged (no settle), so that Leave, held about 95 ticks, ends
    // inside the dealer's reach of 119.
    const result = leave({ settle: 0, open: s => s.takes.length >= 1, at: s => !!s.w.things.owed?.some(r => r.n === 2 && r.take) });
    expect(result).toMatchObject({ reached: true, spends: 2, takes: 1, refunds: [10], ended: [10], bank: 190,
      bought: ["bought.1"], pile: 19, paid: 1, back: 0, firstDrift: undefined });
  }, 120_000);

  it("a second lighter paid for and then given back comes back off the dealer, once", () => {
    const result = leave({ at: lighterTaken });
    expect(result).toMatchObject({ reached: true, spends: 2, takes: 2, refunds: [10], ended: [10], bank: 190,
      bought: ["bought.1"], pile: 19, paid: 2, back: 1, firstDrift: undefined });
  }, 120_000);

  it("if delivered just before leaving, the second lighter is still collected", () => {
    // Leave is held from the tick the second lighter begins to slide: the hold ends after it is handed over and
    // before the third is charged.
    const result = leave({ open: lighterTaken, at: s => s.w.shop.serve?.uid === "bought.2" && s.w.shop.serve.phase === "sliding" });
    expect(result).toMatchObject({ reached: true, spends: 2, takes: 2, refunds: [0], ended: [0], bank: 180,
      bought: ["bought.1", "bought.2"], pile: 18, paid: 2, back: 0, firstDrift: undefined });
  }, 120_000);

  it("left as the third is charged: the second stays collected, the third is given back untouched", () => {
    const result = leave({ open: lighterTaken, at: s => s.w.shop.bought.some(o => o.uid === "bought.2") });
    expect(result).toMatchObject({ reached: true, spends: 3, takes: 2, refunds: [10], ended: [10], bank: 180,
      bought: ["bought.1", "bought.2"], pile: 18, paid: 2, back: 0, firstDrift: undefined });
  }, 120_000);

  it("the refused ante is taken last for the ninth price; the keys time out and all four come back", () => {
    const result = leave({ full: true, refusedAnte: true, route: "held" });
    expect(result).toMatchObject({ spends: 9, refunds: [], ended: [40], bank: 40, pile: 4, paid: 20, back: 4,
      lastPrice: [1, 2, 1], kept: true, firstDrift: undefined });
    expect(result.bought).toHaveLength(8);
  }, 120_000);

  it.each([["at once", 19, 3, [1, 2]], ["after the fourth stack is taken", 20, 4, [1, 2, 1]]] as const)(
    "follows the same refused stack through goodbye (%s)", (name, paid, back, lastPrice) => {
      const result = leave({ full: true, refusedAnte: true, route: "held", at: name === "at once" ? () => true : s => ninth(s) === 4 });
      expect(result.bought).toHaveLength(8);
      expect(result).toMatchObject({ spends: 9, refunds: [40], ended: [40], bank: 40, pile: 4, paid, back,
        lastPrice: [...lastPrice], firstDrift: undefined });
    }, 120_000);

  // B12121/B12128. The press AFTER the ninth debit (the one the three rows above made before charged cash was
  // reserved) takes nothing: not the stack, not another stack, not a thing beside it; and it is not the mouse's
  // look, so the drag turns no head. Sal takes the price whole, 1 then 3; the ninth thing still has no room and
  // every exit gives all 40 back, as in "last four stacks" below. MEASURED Dec 18, 2026 (seed 5).
  const allBack = { spends: 9, ended: [40], bank: 40, pile: 4, paid: 20, back: 4, lastPrice: [1, 3], firstDrift: undefined };
  it.each([
    ["the keys time out", {}, undefined, { refunds: [], kept: true }],
    ["goodbye at once", {}, () => true, { refunds: [40] }],
    ["goodbye after the fourth stack is taken", {}, (s: Seen) => ninth(s) === 4, { refunds: [40] }],
    ["a lighter 45 mm behind the stack; the keys time out", { lighter: [0, -0.045] }, undefined, { refunds: [], kept: true }],
    // B12134. A lighter of no one's lying on the pile (38 mm over the stack, 30 mm off its middle) frees no stack
    // under it for his hand, and the dealer does not reach through it: he takes the one stack that lies clear.
    ["a lighter lying on the pile: the dealer takes only the stack that lies clear; the keys time out", { lighter: [0.03, 0] }, undefined, { refunds: [], kept: true, paid: 17, back: 1, lastPrice: [1] }],
    ["a lighter lying on the pile, then taken off by a fresh grip: the dealer takes the rest; the keys time out", { lighter: [0.03, 0], lift: true }, undefined, { refunds: [], kept: true }],
  ] as const)("a press on charged cash after the debit takes nothing (%s)", (_name, more, at, want) => {
    const result = leave({ full: true, refusedAnte: true, route: "refuse", ...more, ...(at ? { at } : {}) });
    expect(result.bought).toHaveLength(8);
    expect(result).toMatchObject({ ...allBack, ...want });
  }, 120_000);

  // The same press and the same drag on EMPTY felt beside the pile is the mouse's look: his head turns, the
  // hairspray of bought.7 by the floor leaves his view, the cap lets it go (src/shop/cap.ts) and the ninth
  // thing IS handed over: nine bought, nothing given back.
  it("a press on empty felt beside the charged pile, dragged the same way, is the look: the ninth thing is handed over", () => {
    const result = leave({ full: true, refusedAnte: true, route: "refuse", empty: [0.1, -0.06] });
    expect(result.bought).toHaveLength(9);
    expect(result).toMatchObject({ spends: 9, refunds: [], ended: [0], bank: 0, pile: 0, paid: 20, back: 0, lastPrice: [1, 3], kept: true, firstDrift: undefined });
  }, 120_000);

  // With the ante still due the shop charges the last dollars and names the price due BEFORE it makes room:
  // Sal takes one stack, then three, while the thing waits under the table. Every exit gives all 40 back.
  it.each([
    ["first of four", (s: Seen) => ninth(s) >= 1, 17, 1, [1]],
    ["all four", (s: Seen) => ninth(s) === 4, 20, 4, [1, 3]],
    ["due lapsed", (s: Seen) => ninth(s) === 4 && dueOf(s.w) === undefined, 20, 4, [1, 3]],
  ] as const)("last four stacks, full table and keys offer (left: %s)", (name, at, paid, back, lastPrice) => {
    const result = leave({ full: true, at, ...(name === "due lapsed" ? { open: (s: Seen) => ninth(s) === 4 } : {}) });
    expect(result.bought).toHaveLength(8);
    expect(result).toMatchObject({ spends: 9, refunds: [40], ended: [40], bank: 40, pile: 4, paid, back,
      lastPrice: [...lastPrice], firstDrift: undefined });
  }, 120_000);
});

// Separate table contract. In the ordinary mouse run Sal cannot start his take
// while he is serving. Supply the harder ordering here, without changing a live
// engine: the hand is on the way when the game gives the pending price back.
describe("a refund that arrives between reach and touch", () => {
  it("keeps consecutive identical receipts distinct at aim, retry and touch, with an unpaid fine behind", () => {
    const w = emptyWorld(config, 5), clock = clockNumbers();
    const pile = Array.from({ length: 4 }, (_, i) => makeThing(w.things, "stack",
      [-0.26, config.seat.tableHeightM + 0.003 + i * 0.006, 0.34],
      { owner: "You", data: { spot: "pile", pile: 0 } }));
    const price = (tick: number) => oweOf(w.things, { to: "house", what: "lighter", stacks: 1 }, tick)!;
    const first = price(1);
    const second = price(2);
    w.shop.held = [{ uid: "bought.2", item: "lighter", stacks: 1 }];
    stepOwed(w, 2, clock);
    expect(first.aim?.of).toBe(1);
    expect(takeNowOf(w.things, "Sal")).toBe(1);
    const third = price(3);
    w.shop.held = [{ uid: "bought.3", item: "lighter", stacks: 1 }];
    const fine = oweOf(w.things, { to: "Sal", what: "fine", stacks: 1 }, 3)!;
    stepOwed(w, 3, clock);
    expect(first.aim?.of).toBe(2);
    expect(takeNowOf(w.things, "Sal")).toBe(2);
    const reach = (since: number) => {
      first.take = { since, touch: since + 2, letGo: since + 6, things: pile.slice().reverse().map(t => t.id), hold: first.aim!.at };
      w.men.Sal.actionSince = since;
      stepOwed(w, since, clock);
      expect(first.take!.things).toHaveLength(2);
    };
    reach(4);
    w.men.Sal.actionSince = 5;
    stepOwed(w, 5, clock);
    expect(first.noHand).toBe(1);
    expect(w.things.owedTaken).toBeUndefined();
    stepOwed(w, 6, clock);
    reach(7);
    stepOwed(w, 9, clock);
    expect(w.things.owedTakes?.map(r => [r.n, r.spent, r.things])).toEqual([
      [first.n, 0, [pile[3]!.id]], [second.n, 1, [pile[2]!.id]],
    ]);
    expect(w.things.owed).toEqual([third, fine]);
    for (let tick = 10; tick <= 64; tick++) {
      stepPaths(w.things, tick);
      stepOwed(w, tick, clock);
    }
    expect(takeNowOf(w.things, "Sal")).toBe(0);
    expect(moneyOf(w.things, "You")).toEqual(pile.slice(0, 2));
    expect(third).toMatchObject({ since: 3, spent: 2, stacks: 1, aim: null, take: null, takes: 0 });
    expect(fine).toMatchObject({ kind: "fine", stacks: 1, takes: 0, aim: null });
    w.shop.held = [];
    stepOwed(w, 65, clock);
    expect(third.aim?.of).toBe(1);
    expect(fine.aim).toBeNull();
  });

  it("keeps the reach until the refund, drops only that price, and never cancels an unpaid fine", () => {
    const clock = clockNumbers();
    const w = {
      things: { list: [], made: {} },
      men: { Sal: { actionSince: 21 } },
      game: { view: { nightOver: false, totalDollars: 800, potDollars: 30,
        seats: { You: { dollars: 170 }, Sal: { dollars: 210 }, Vince: { dollars: 190 }, Donnie: { dollars: 190 } } } },
    } as unknown as World;
    const price = oweOf(w.things, { to: "house", what: "lighter", stacks: 1 }, 10)!;
    const fine = oweOf(w.things, { to: "Sal", what: "fine", stacks: 2 }, 11)!;
    price.aim = { thing: "stack.You.12", at: [0, 0, 0], of: 1 };
    price.take = { since: 21, touch: 30, letGo: 40, things: ["stack.You.12"], hold: [0, 0, 0] };
    stepOwed(w, 29, clock);
    expect(w.things.owed).toEqual([price, fine]);
    expect(price.take?.touch).toBe(30);
    const before = w.game.view!;
    w.game.view = { ...before, nightOver: true, nightEndReason: "left",
      seats: { ...before.seats, You: { ...before.seats.You, dollars: 180 } } };
    for (const tick of [30, 31, 40, 100]) {
      stepOwed(w, tick, clock);
      expect(w.things.owed).toEqual([fine]);
      expect(fine).toMatchObject({ stacks: 2, to: "Sal", kind: "fine", takes: 0 });
      expect(w.things.owedTaken).toBeUndefined();
    }
  });
});
