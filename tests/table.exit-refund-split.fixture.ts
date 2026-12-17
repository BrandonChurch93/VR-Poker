// THE HARNESS of tests/table.exit-refund.test.ts, COPIED so that the six original full-table cases stay as they are
// (the lead's B9740 "no repinning", B9768 "preserve all six original tests and independently prove every one of
// those milestones with Leave"). Not a test itself. Copied from the file as of 88d5283055, lines 29 to 282: the same
// night (seed 5, the mouse's hands, real Buy taps, W / H / hold L), the same guards thrown or expected inside it.
// ADDED, marked "ADDED": what the copy also gives back, so that a case can name the very stacks: the ids of each
// take of the ninth price, the ids that came back, the refused stack, the ticks of the takes and of the Leave; and
// two things the player may do with the mouse first, neither a move of the game: `ante: "aimed"` (the stack he
// tries to ante is the free top nearest the dealer) and `setApart` (he lifts that top and lets it go to the side).
// Nothing of the original is taken out or made wider.
import { expect } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { type Thing, type Vec3, type World } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { isPastLineOf, moneyOf, potOf, stacksWorth, worthOf } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { SEATS } from "../src/scenes/table/layout";
import { freeTopsOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";

/** What a milestone reads: the world, and what the run has seen so far. */
export type Seen = { w: World; spends: number[]; takes: number[]; taken: Map<number, string[]> };
export type Plan = {
  full?: boolean;
  /** Try to ante a stack during the keys offer first (refused by the game). */
  refusedAnte?: boolean;
  /** ADDED: which stack he tries to ante. Absent: the original's (the highest, then the farthest right). "aimed":
   *  the free top nearest the dealer's seat, the one his next take is aimed at. */
  ante?: "aimed";
  /** ADDED: before anything else, lift the free top nearest the dealer and let it go this many metres to the side. */
  setApart?: number;
  /** The watch and its help are opened when this is first so (default: when `at` is). */
  open?: (s: Seen) => boolean;
  /** Leave is held from the first tick this is so, the help open. Absent: the player never leaves. */
  at?: (s: Seen) => boolean;
  /** Ticks stood after the last tap before anything else (the lighters; default 55). */
  settle?: number;
};

/** The order whose price the shop names due (written by src/shop/engine.ts; read by src/scenes/table/owed.ts). */
export const dueOf = (w: World): string | undefined => (w.shop as { priceDue?: string }).priceDue;

export const leave = (plan: Plan) => {
  const full = plan.full === true;
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 5, mode: "live", systems, autoplay: false });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const handedTicks: number[] = []; // ADDED
  const spends: number[] = [], takes: number[] = [], refunds: number[] = [], ended: number[] = [];
  const drift: number[] = [], miscount: number[] = [], banks = new Set<number>();
  const paid = new Set<string>();
  const taken = new Map<number, string[]>();
  const backs: { tick: number; things: string[]; stacks: number }[] = [];
  const lastPrice: number[] = [];
  const ninthIds: string[][] = []; // ADDED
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
          if (r.n === 9) { lastPrice.push(r.things.length); ninthIds.push([...r.things]); } // ADDED: the ids
          for (const id of r.things) {
            expect(paid.has(id)).toBe(false);
            paid.add(id);
          }
          taken.set(r.n, [...(taken.get(r.n) ?? []), ...r.things]);
        }
      }
      // ADDED (the lead's B9853): a price kept out of the roll is said hand to hand in the trial's own list, never
      // as a take off the felt. The same checks as a take's rows; its tick is kept apart from the takes' ticks.
      for (const r of ((w.things as { owedHanded?: NonNullable<World["things"]["owedTakes"]> }).owedHanded ?? []).filter(x => x.tick === w.tick - 1)) {
        const uid = "bought." + r.n;
        handedTicks.push(r.tick);
        expect(r.spent).toBe(spends[r.n - 1]);
        expect(w.shop.bought.some(o => o.uid === uid)).toBe(false);
        expect([...w.shop.orders, ...w.shop.held].some(o => o.uid === uid) || w.shop.serve?.uid === uid).toBe(true);
        for (const id of r.things) {
          expect(paid.has(id)).toBe(false);
          paid.add(id);
        }
        taken.set(r.n, [...(taken.get(r.n) ?? []), ...r.things]);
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
  if (full) {
    step(8000, () => w.shop.held.some(o => o.uid === "bought.9"));
    expect(w.shop.held).toEqual([{ uid: "bought.9", item: "extinguisher", stacks: 4 }]);
    expect(w.shop.bought).toHaveLength(8);
    expect(w.shop.serve).toBeNull();
    expect(offered).toBe(true);
    expect(w.game.view!.seats.You.dollars).toBe(0);
  } else step(plan.settle ?? 55);
  let refusedStack: string | undefined;
  let apart: { id: string; from: number[]; to: number[]; held: boolean; owner: unknown; where: unknown; pastLine: boolean; tick: number } | undefined; // ADDED
  if (plan.setApart) {
    // ADDED: no move of the game. With the mouse the player lifts the free top nearest the dealer's seat (the one
    // his next take is aimed at) off its column and lets it go a hand's breadth to the side, on his own side of
    // the line. Where it comes to lie is the table's own rule; nothing is placed by this file.
    const far = (t: Thing) => Math.hypot(t.p[0] - SEATS.Sal.at[0], t.p[2] - SEATS.Sal.at[1]);
    const top = freeTopsOf(w.things).slice().sort((a, b) => far(a) - far(b) || (a.id < b.id ? -1 : 1))[0]!;
    const from = [...top.p];
    const others = moneyOf(w.things, "You").filter(t => t !== top && t.kind === "stack" && t.where === "table");
    const side = top.p[0] >= others.reduce((sum, t) => sum + t.p[0], 0) / others.length ? 1 : -1;
    move(top.p);
    button(true);
    step(80);
    const held = [w.hands.left.holds, w.hands.right.holds].includes(top.id);
    move([from[0]! + side * plan.setApart, config.seat.tableHeightM, from[2]!]);
    button(false);
    step(200, () => top.asleep && top.heldBy === null);
    const mm = (v: readonly number[]) => v.map(x => Math.round(x * 1000));
    apart = { id: top.id, from: mm(from), to: mm(top.p), held, owner: top.owner, where: top.where, pastLine: isPastLineOf("You", [top.p[0], top.p[2]]), tick: w.tick };
  }
  if (plan.refusedAnte) {
    // The nine taps exhausted the bank, but physical stacks of the last price are still
    // in the pile. Try to ante one during the keys offer.
    expect(w.game.pending?.what).toBe("stake_keys");
    const pot = () => potOf(w.things).map(t => t.id);
    const initial = pot();
    const first = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0]!;
    // ADDED: the free top nearest the dealer's seat, as src/scenes/table/owed.ts topFor has it for a row with no aim.
    const far = (t: Thing) => Math.hypot(t.p[0] - SEATS.Sal.at[0], t.p[2] - SEATS.Sal.at[1]);
    const nearest = freeTopsOf(w.things).slice().sort((a, b) => far(a) - far(b) || (a.id < b.id ? -1 : 1))[0]!;
    const cash = plan.ante === "aimed" ? nearest : first; // ADDED
    move(cash.p);
    button(true);
    step(80);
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
    bank: w.game.view!.seats.You.dollars, paid: paid.size, back: back.length, lastPrice, kept,
    ninthIds, eighthIds: taken.get(8) ?? [], backIds: back.slice().sort(), refusedStack, takeTicks: takes.slice(), handedTicks, over, apart, pressed: when.pressed }; // ADDED
};

export const ninth = (s: Seen): number => s.taken.get(9)?.length ?? 0;
