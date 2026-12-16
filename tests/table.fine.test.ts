// SAL'S FINE AND THE HOUSE'S PRICE ARE TAKEN OUT OF THE PLAYER'S PILE BY A HAND, OR NOT AT ALL (owed.ts; the
// lead's B8259 and B8265, Dec 16, 2026). The table's part, with a MADE-UP giver whose hold is at the aimed
// stack at the touch: no man's arm is tested here (the men's scene tests its own reach).
//
// Night.first, seed 1987, autoplay, to the first betting round with Sal idle and the cards at rest; from
// there the rows are stepped by hand (stepOwed and stampMen, the table's own order) on that world, each from
// the same kept things; then one real fine through the shop, the game and Sal's own "take the money".
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine, stillSource } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type ManState, type Thing, type ThingsSlice, type Vec3, type World } from "../src/core/world";
import { secondsToTicks } from "../src/shop";
import { STEPS, forgetNoSteps, registerHandSteps, stampMen, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { freeTopsOf, oweOf, owedStacksOf, stepOwed } from "../src/scenes/table/owed";
import { isPastTheLine } from "../src/scenes/table/money";

vi.setConfig({ testTimeout: 600_000 });
const clock = clockNumbers();
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The made-up giver: touch 21 ticks into his action, let go at 42, the hold `off` from the top at the touch and half the way to the landing place by the let go. */
const TOUCH = 21;
const LET_GO = 42;
const madeUp = (off: Vec3 = [0, 0.01, 0]): StepsGiver => (m) => {
  if ((m.kind !== "fine" && m.kind !== "purchase") || m.action !== "take the money") return null;
  const top = m.top ?? m.from;
  const touch = m.actionSince + TOUCH;
  return {
    touch,
    letGo: m.actionSince + LET_GO,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / (LET_GO - TOUCH)));
      return [top[0] + off[0] + (m.to[0] - top[0]) * 0.5 * u, top[1] + off[1] + 0.04 * u, top[2] + off[2] + (m.to[2] - top[2]) * 0.5 * u];
    },
  };
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const stacksOf = (things: ThingsSlice, seat: string): Thing[] => things.list.filter((t) => t && t.kind === "stack" && t.owner === seat && t.data.spot === "pile");
const quiet = (w: World): boolean => w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);
const start = () => {
  const set = makeSystems();
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = engine.world;
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
  for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
  return { engine, w, shop: set.shop.engine() };
};

describe("money the game took from the player is taken out of his pile by a man's hand (owed.ts)", () => {
  it("stepped by hand: rows, the aim, the take on the tick of the touch, and every way it comes to nothing", () => {
    const { w } = start();
    expect(quiet(w)).toBe(true);
    const kept = structuredClone(w.things);
    const sal0 = structuredClone(w.men.Sal);
    const fresh = () => {
      const copy = structuredClone(kept);
      for (const key of Object.keys(w.things) as (keyof ThingsSlice)[]) delete (w.things as unknown as Record<string, unknown>)[key];
      Object.assign(w.things, copy);
      w.men.Sal = structuredClone(sal0);
      return w.things;
    };
    let tick = w.tick + 1;
    const run = (n: number, each?: () => void) => {
      for (let i = 0; i < n; i++) {
        stepOwed(w, tick, clock);
        stampMen(w.things.list, w.men, tick, clock.tickHz, clock.tickHz / clock.puppetStepHz);
        each?.();
        tick++;
      }
    };
    const act = (name = "take the money"): number => {
      const since = tick - 1;
      w.men.Sal = { ...w.men.Sal, action: name, variant: 0, actionSince: since, actionUntil: since + 54, busyUntil: since + 54, args: [] } as ManState;
      return since;
    };
    const idle = () => {
      w.men.Sal = { ...structuredClone(sal0), actionSince: tick - 1 };
    };
    const ids = (things: ThingsSlice, seat: string) => stacksOf(things, seat).map((t) => t.id).sort();

    // 1. Money thrown at a man is cashkept's: no row. A fine and a price: a row each, the oldest first; nothing moves.
    {
      const things = fresh();
      const had = { you: ids(things, "You"), sal: ids(things, "Sal") };
      expect(had.you.length).toBeGreaterThanOrEqual(6);
      expect(oweOf(things, { to: "Sal", stacks: 1, what: `hands.cash:${had.you[0]}` }, tick)).toBeNull();
      expect(oweOf(things, { to: "Sal", stacks: 0, what: "fine" }, tick)).toBeNull();
      expect(oweOf(things, { to: "nobody", stacks: 1, what: "fine" }, tick)).toBeNull();
      expect(things.owed ?? []).toEqual([]);
      const fine = oweOf(things, { to: "Sal", stacks: 1, what: "fine" }, tick)!;
      const price = oweOf(things, { to: "house", stacks: 2, what: "quarters" }, tick)!;
      expect([fine.kind, fine.hand, fine.stacks, price.kind, price.hand, price.stacks]).toEqual(["fine", "Sal", 1, "purchase", config.game.dealer, 2]);
      expect(owedStacksOf(things)).toBe(3);
      // With no giver at his seat and Sal in his action: nothing moves, nothing changes seats, the debts stay whole.
      run(3);
      expect(things.owed![0]!.aim).not.toBeNull();
      expect(things.owed![1]!.aim).toBeNull();
      const aimed = things.owed![0]!.aim!;
      const top = things.list.find((t) => t.id === aimed.thing)!;
      expect(top.owner).toBe("You");
      expect(far(aimed.at, top.p)).toBe(0);
      expect(freeTopsOf(things).map((t) => t.id)).toContain(aimed.thing);
      act();
      run(60);
      act();
      run(60);
      expect(ids(things, "You")).toEqual(had.you);
      expect(ids(things, "Sal")).toEqual(had.sal);
      expect(things.list.some((t) => t.kind === "stack" && t.data.path === true)).toBe(false);
      expect(things.owed!.map((r) => [r.stacks, r.noHand, r.takes])).toEqual([[1, 2, 0], [2, 0, 0]]);
    }

    // 2. A giver whose hold is not at the stack (80 mm off): nothing moves. One whose hold is: the stack is the
    // player's until the tick of the touch and Sal's from it, one stack, once.
    {
      const things = fresh();
      const had = { you: ids(things, "You"), sal: ids(things, "Sal") };
      const spentTick = tick - 1;
      oweOf(things, { to: "Sal", stacks: 1, what: "fine", tick: spentTick }, tick);
      takeAway.push(registerHandSteps("Sal", madeUp([0.08, 0.01, 0])));
      run(2);
      act();
      run(60);
      expect(ids(things, "You")).toEqual(had.you);
      expect(things.owed!.map((r) => [r.stacks, r.noHand])).toEqual([[1, 1]]);
      takeAway.pop()!();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      idle();
      run(2);
      const aim = things.owed![0]!.aim!;
      const since = act();
      const t = things.list.find((x) => x.id === aim.thing)!;
      const lay: Vec3 = [t.p[0], t.p[1], t.p[2]];
      run(since + TOUCH - tick, () => {
        expect([t.owner, t.data.path === true, far(t.p, lay)]).toEqual(["You", false, 0]);
      });
      expect(things.owed![0]!.take).toEqual({ since, touch: since + TOUCH, letGo: since + LET_GO, hold: [lay[0], lay[1] + 0.01, lay[2]], things: [t.id] });
      expect(tick).toBe(since + TOUCH);
      run(1);
      expect([t.owner, t.data.spot, t.data.path, t.data.mvSeat, t.data.mvKind, t.data.mvFirst, t.data.mvSince, t.data.mvAction, t.data.mvNth, t.data.mvOf]).toEqual(["Sal", "pile", true, "Sal", "fine", since + TOUCH, since, "take the money", 0, 1]);
      expect([t.data.mvFx, t.data.mvFy, t.data.mvFz]).toEqual(lay);
      expect(things.owed ?? []).toEqual([]);
      // The transfer is said once: one row of `happened` and the record of the take, with the spend it pays.
      expect(things.happened.filter((h) => h.what === "activity" && String(h.cue).startsWith("money."))).toEqual([{ what: "activity", cue: "money.fine", id: t.id, at: lay, speed: 0, on: "Sal" }]);
      expect(things.owedTaken).toEqual({ tick: since + TOUCH, n: 1, kind: "fine", to: "Sal", hand: "Sal", what: "fine", spent: spentTick, things: [t.id], at: lay, left: 0 });
      expect([t.data.owedRow, t.data.owedKind, t.data.owedSpent, t.data.owedTick]).toEqual([1, "fine", spentTick, since + TOUCH]);
      expect(ids(things, "You")).toEqual(had.you.filter((id) => id !== t.id));
      expect(ids(things, "Sal")).toEqual([...had.sal, t.id].sort());
      // As drawn: it stands where it lay until the touch and is at the hold from it, no step over 60 mm.
      const at = drawnOnMove(w, t, since + TOUCH)!;
      expect(far(at.p, lay)).toBeLessThanOrEqual(1e-9);
      let was = at.p;
      for (let k = since + TOUCH + 1; k <= since + LET_GO + 60; k++) {
        const d = drawnOnMove({ ...w, tick: k } as World, t, k);
        if (!d) break;
        expect(far(d.p, was)).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
        was = d.p;
      }
      // Nothing more is taken by his next action.
      idle();
      run(3);
      act();
      run(60);
      expect(ids(things, "You")).toEqual(had.you.filter((id) => id !== t.id));
    }

    // 3. The player has the aimed top in his hand at the touch: the one that lay under it goes, not the held one.
    // With the one under it held too: nothing goes, the debt stays, and his next action takes a free one.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      oweOf(things, { to: "Sal", stacks: 1, what: "fine" }, tick);
      run(2);
      const aim = things.owed![0]!.aim!;
      const top = things.list.find((x) => x.id === aim.thing)!;
      const under = stacksOf(things, "You").find((x) => x !== top && Math.abs(top.p[1] - x.p[1] - 0.006) < 0.002 && Math.hypot(x.p[0] - top.p[0], x.p[2] - top.p[2]) < 0.012)!;
      expect(under).toBeDefined();
      const since = act();
      run(5);
      top.heldBy = "right";
      top.where = "hand";
      top.p = [0.1, 0.95, 0.5];
      run(since + TOUCH + 1 - tick);
      expect([top.owner, top.heldBy, under.owner, under.data.mvKind, under.data.path]).toEqual(["You", "right", "Sal", "fine", true]);
      expect(things.owed ?? []).toEqual([]);

      const again = fresh();
      oweOf(again, { to: "Sal", stacks: 1, what: "fine" }, tick);
      run(2);
      const aim2 = again.owed![0]!.aim!;
      const top2 = again.list.find((x) => x.id === aim2.thing)!;
      // The whole pile under the aimed top is in his hands (lifted as one): no free stack is within 30 mm of the hold.
      const pile2 = stacksOf(again, "You").filter((x) => Math.hypot(x.p[0] - top2.p[0], x.p[2] - top2.p[2]) < 0.012);
      expect(pile2.length).toBeGreaterThanOrEqual(2);
      const had = ids(again, "You");
      const s2 = act();
      run(5);
      pile2.forEach((t, k) => {
        t.heldBy = "right";
        t.where = "hand";
        t.p = [0.1, 0.95 + 0.006 * k, 0.5];
      });
      run(s2 + 60 - tick);
      expect(ids(again, "You")).toEqual(had);
      expect(again.list.some((t) => t.kind === "stack" && t.data.mvKind === "fine")).toBe(false);
      expect(again.owed!.map((r) => [r.stacks, r.noHand, r.takes])).toEqual([[1, 1, 0]]);
      // The aim is chosen anew: a free top of his other pile, never one in his hand.
      expect(pile2.map((t) => t.id)).not.toContain(again.owed![0]!.aim!.thing);
      idle();
      run(2);
      const s3 = act();
      run(s3 + TOUCH + 1 - tick);
      expect(again.owed ?? []).toEqual([]);
      expect(ids(again, "You").length).toBe(had.length - 1);
      expect(pile2.every((t) => t.owner === "You" && t.heldBy === "right")).toBe(true);
    }

    // 4. His action is cut before the touch (a move of the game takes his hand): nothing goes, the debt is whole,
    // his next action takes it. Another action than his take never does.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      oweOf(things, { to: "Sal", stacks: 1, what: "fine" }, tick);
      const had = ids(things, "You");
      run(2);
      act("deal");
      run(60);
      expect(things.owed!.map((r) => [r.stacks, r.noHand, r.take])).toEqual([[1, 0, null]]);
      const s1 = act();
      run(10);
      expect(things.owed![0]!.take?.since).toBe(s1);
      act("push a bet");
      run(40);
      expect(ids(things, "You")).toEqual(had);
      expect(things.owed!.map((r) => [r.stacks, r.noHand, r.take])).toEqual([[1, 1, null]]);
      const s2 = act();
      run(s2 + TOUCH + 1 - tick);
      expect(things.owed ?? []).toEqual([]);
      expect(ids(things, "You").length).toBe(had.length - 1);
    }

    // 5. More than one stack: a column from one top down in one take, five at the most, the rest by his next
    // action; never more than is owed. A wager, a stack past his line and a stack on a way are not taken.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = { you: ids(things, "You"), sal: ids(things, "Sal") };
      const owe = Math.min(7, had.you.length - 1);
      oweOf(things, { to: "Sal", stacks: owe, what: "fine" }, tick);
      let taken = 0;
      for (let round = 0; round < 12 && (things.owed ?? []).length > 0; round++) {
        idle();
        run(2);
        const row = things.owed![0]!;
        const of = row.aim!.of;
        expect(of).toBeGreaterThanOrEqual(1);
        expect(of).toBeLessThanOrEqual(Math.min(5, row.stacks));
        const s = act();
        run(s + TOUCH + 1 - tick);
        const went = things.list.filter((t) => t.kind === "stack" && t.data.mvKind === "fine" && t.data.mvFirst === s + TOUCH);
        expect(went.length).toBe(of);
        // One column: the top first, each 6 mm under the last, all stamped with the top's place.
        went.sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
        went.forEach((t, k) => {
          expect([t.data.mvNth, t.data.mvOf, t.owner]).toEqual([k, of, "Sal"]);
          expect([t.data.mvTx, t.data.mvTy, t.data.mvTz]).toEqual([went[0]!.data.mvFx, went[0]!.data.mvFy, went[0]!.data.mvFz]);
          if (k > 0) expect(Number(went[k - 1]!.data.mvFy) - Number(t.data.mvFy)).toBeCloseTo(0.006, 3);
        });
        taken += of;
        // The world lays them in his pile: the ways are run to their ends by hand here (owner and count only).
        for (const t of went) t.data.path = false;
      }
      expect(taken).toBe(owe);
      expect(things.owed ?? []).toEqual([]);
      expect(ids(things, "You").length).toBe(had.you.length - owe);
      expect(ids(things, "Sal").length).toBe(had.sal.length + owe);

      const one = fresh();
      // The player's piles down to ONE free stack, the rest past his line, on a way, or in his hand: that one is the aim.
      const mine = stacksOf(one, "You").sort((a, b) => b.p[1] - a.p[1]);
      const tops = freeTopsOf(one);
      const last = tops[0]!;
      mine.filter((t) => t !== last).forEach((t, k) => {
        if (k % 3 === 0) t.p = [0.02 * (k % 4), t.p[1], 0.08];
        else if (k % 3 === 1) t.data.path = true;
        else {
          t.heldBy = "left";
          t.where = "hand";
        }
      });
      expect(isPastTheLine([0.06, 0.08])).toBe(true);
      oweOf(one, { to: "Sal", stacks: 3, what: "fine" }, tick);
      run(2);
      expect(one.owed![0]!.aim).toEqual({ thing: last.id, at: [last.p[0], last.p[1], last.p[2]], of: 1 });
      const s = act();
      run(s + TOUCH + 1 - tick);
      expect(last.owner).toBe("Sal");
      expect(one.owed!.map((r) => [r.stacks, r.takes, r.aim])).toEqual([[2, 1, null]]);
      last.data.path = false;
      // No free stack is left: no aim, and his next actions take nothing; the debt of 2 stays.
      for (let k = 0; k < 2; k++) {
        idle();
        run(2);
        act();
        run(60);
      }
      expect(one.owed!.map((r) => [r.stacks, r.takes, r.aim])).toEqual([[2, 1, null]]);
      expect(stacksOf(one, "You").filter((t) => t.owner === "You").length).toBe(mine.length - 1);
      // A stack comes to lie free (a roll's stack landed, a wager came back): it is the aim, and it is taken.
      const back = mine.find((t) => t.data.path === true)!;
      back.data.path = false;
      idle();
      run(2);
      expect(one.owed![0]!.aim?.thing).toBeDefined();
      const s2 = act();
      run(s2 + TOUCH + 1 - tick);
      expect(one.owed!.map((r) => r.stacks)).toEqual([1]);
    }

    // 6. A fine and then a price: one action of his is one take, the oldest first; the price goes out of the
    // game by his hand. What left the player's piles is what was owed, no more.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = { you: ids(things, "You"), sal: ids(things, "Sal") };
      oweOf(things, { to: "Sal", stacks: 1, what: "fine" }, tick);
      run(1);
      oweOf(things, { to: "house", stacks: 2, what: "quarters" }, tick);
      run(2);
      const s1 = act();
      run(60);
      expect(things.owed!.map((r) => [r.kind, r.stacks])).toEqual([["purchase", 2]]);
      expect(things.list.filter((t) => t.kind === "stack" && t.data.mvFirst === s1 + TOUCH).map((t) => t.data.mvKind)).toEqual(["fine"]);
      for (const t of things.list) if (t.kind === "stack" && t.data.mvKind === "fine") t.data.path = false;
      idle();
      run(2);
      const s2 = act();
      run(s2 + TOUCH + 1 - tick);
      const bought = things.list.filter((t) => t.kind === "stack" && t.data.mvKind === "purchase");
      expect(bought.map((t) => [t.data.spot, t.data.pathThen, t.data.mvSeat, t.data.mvFirst])).toEqual([["gone", "away", "Sal", s2 + TOUCH], ["gone", "away", "Sal", s2 + TOUCH]]);
      expect(things.owed ?? []).toEqual([]);
      expect(ids(things, "You").length).toBe(had.you.length - 3);
      expect(ids(things, "Sal").length).toBe(had.sal.length + 1);
      idle();
      run(2);
      act();
      run(60);
      expect(ids(things, "You").length).toBe(had.you.length - 3);
    }
  });

  it("a real fine: the shop's slap, the game's money_spent, Sal's own action; the felt is the game's count plus what is owed, and the game's count once his hand has it", () => {
    const { engine, w, shop } = start();
    takeAway.push(registerHandSteps("Sal", madeUp()));
    const felt = () => stacksOf(w.things, "You").length;
    const game = () => w.game.view!.player.looseStacks;
    const owed = () => owedStacksOf(w.things);
    shop.handOnMan({ kind: "fist", man: "Sal" });
    engine.step(secondsToTicks(config.talk.betweenCausesSeconds) + 2);
    for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
    expect(felt()).toBe(game());
    const before = { felt: felt(), sal: stacksOf(w.things, "Sal").length, salGame: w.game.view!.seats.Sal.stacks };
    shop.handOnMan({ kind: "slap", man: "Sal" });
    let spentAt = -1;
    let rowAt = -1;
    let tookAt = -1;
    let actAt = -1;
    let took: Thing | null = null;
    const said: { tick: number; cue: string; id: string; on: string }[] = [];
    let gameTick = -1;
    for (let i = 0; i < 400; i++) {
      engine.step(1);
      for (const h of w.game.happenings) if (h.kind === "money_spent" && h.what === "fine") gameTick = h.tick;
      for (const h of w.things.happened) if (h.what === "activity" && String(h.cue).startsWith("money.")) said.push({ tick: w.things.owedTaken!.tick, cue: String(h.cue), id: h.id, on: h.on });
      if (spentAt < 0 && w.game.happenings.some((h) => h.kind === "money_spent" && h.what === "fine")) spentAt = w.tick;
      if (rowAt < 0 && owed() > 0) rowAt = w.tick;
      if (actAt < 0 && spentAt >= 0 && w.men.Sal.action === "take the money") actAt = w.men.Sal.actionSince;
      if (tookAt < 0 && rowAt >= 0 && owed() === 0) {
        tookAt = w.tick;
        took = w.things.list.find((t) => t.kind === "stack" && t.data.mvKind === "fine") ?? null;
      }
      // The table's total: what lies in the player's piles is what the game counts and what is still owed.
      if (spentAt >= 0 && w.tick > spentAt) expect(felt()).toBe(game() + owed());
    }
    console.log(`fine: money_spent tick ${spentAt}; row +${rowAt - spentAt}; his action began +${actAt - spentAt}; taken +${tookAt - spentAt} (${took?.id}); felt ${before.felt} -> ${felt()}, game ${game()}, Sal's felt ${before.sal} -> ${stacksOf(w.things, "Sal").length}, Sal's game ${before.salGame} -> ${w.game.view!.seats.Sal.stacks}`);
    expect(spentAt).toBeGreaterThan(0);
    expect(rowAt - spentAt).toBe(1);
    expect(took).not.toBeNull();
    expect(took!.data.mvFirst).toBe(actAt + TOUCH);
    // Said once in the 400 ticks, on the tick of the touch, with the game's own tick of the spend.
    expect(said).toEqual([{ tick: actAt + TOUCH, cue: "money.fine", id: took!.id, on: "Sal" }]);
    expect(w.things.owedTaken).toMatchObject({ tick: actAt + TOUCH, kind: "fine", to: "Sal", hand: "Sal", what: "fine", spent: gameTick, things: [took!.id], left: 0 });
    expect(took!.data.owedSpent).toBe(gameTick);
    expect([took!.data.mvSince, took!.data.mvAction, took!.data.mvSeat]).toEqual([actAt, "take the money", "Sal"]);
    expect([took!.owner, took!.data.spot, took!.where, took!.data.path === true]).toEqual(["Sal", "pile", "table", false]);
    expect(felt()).toBe(before.felt - 1);
    expect(felt()).toBe(game());
    expect(stacksOf(w.things, "Sal").length).toBe(before.sal + 1);
    expect(w.things.owed ?? []).toEqual([]);

    // A price, then the night goes on (wagers, pots, antes, the next hands): Sal serves and does not play his
    // take for a price today (the men's), so the price stays owed, whole, and the total holds all the while.
    const b0 = w.tick;
    engine.setSource({ name: "scripted", at: (tick) => ({ ...stillInputs(tick, config), presses: tick === b0 ? ["shop.buy:quarters"] : [] }) });
    let priceAt = -1;
    let off = 0;
    let offMost = 0;
    let moves = 0;
    const seen: string[] = [];
    for (let i = 0; i < 6000; i++) {
      engine.step(1);
      for (const h of w.game.happenings) {
        if (h.kind === "money_spent" && h.to === "house" && priceAt < 0) priceAt = w.tick;
        if ((h.kind === "move" || h.kind === "ante_paid") && h.seat === "You" && h.stacks > 0) moves++;
        if ((h.kind === "roll_broken" || h.kind === "pot_pushed" || h.kind === "stacks_returned" || h.kind === "hand_started") && !seen.includes(h.kind)) seen.push(h.kind);
      }
      // What the game said on a tick the table shows on the next: the two may differ for that long, no longer.
      off = felt() === game() + owed() ? 0 : off + 1;
      offMost = Math.max(offMost, off);
    }
    engine.setSource(stillSource(config));
    console.log(`price: money_spent +${priceAt - b0} after the press; owed ${JSON.stringify((w.things.owed ?? []).map((r) => [r.kind, r.what, r.stacks, r.takes, r.noHand]))}; the player's pushes since: ${moves}; seen ${seen.join(", ")}; felt ${felt()}, game ${game()}, owed ${owed()}; longest run of ticks with felt != game + owed: ${offMost}`);
    expect(priceAt).toBeGreaterThan(0);
    expect(moves).toBeGreaterThan(0);
    expect(offMost).toBeLessThanOrEqual(2);
    expect(felt()).toBe(game() + owed());
  });
  it("the ante cuts in: a fine raised 4 to 90 ticks before the player's next ante is taken once or stays owed, no stack is lost or moved twice, and the felt is the game's count plus what is owed", () => {
    // Where the player's next ante falls with no fine at all (the same night, the same fist before).
    const anteOf = (slapAt: number | null) => {
      const { engine, w, shop } = start();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const felt = () => stacksOf(w.things, "You").length;
      const game = () => w.game.view!.player.looseStacks;
      const owed = () => owedStacksOf(w.things);
      const all = () => w.things.list.filter((t) => t && t.kind === "stack" && t.where !== "away").length;
      shop.handOnMan({ kind: "fist", man: "Sal" });
      engine.step(secondsToTicks(config.talk.betweenCausesSeconds) + 2);
      let ended = -1, ante = -1, spent = -1, gameSpent = -1, act = -1, slapped = -1;
      const takes: { tick: number; things: string[]; left: number; spent: number }[] = [];
      const seen: string[] = [];
      let wrong = 0, run = 0, longest = 0;
      const stacks0 = all();
      const salBefore = { felt: 0, game: 0 };
      let noHand = 0;
      for (let i = 0; i < 20000; i++) {
        if (slapAt !== null && slapped < 0 && w.tick >= slapAt) {
          salBefore.felt = stacksOf(w.things, "Sal").length;
          salBefore.game = w.game.view!.seats.Sal.stacks;
          shop.handOnMan({ kind: "slap", man: "Sal" });
          slapped = w.tick;
        }
        engine.step(1);
        const tick = w.tick - 1;
        for (const h of w.game.happenings) {
          if (h.kind === "hand_ended" && ended < 0) ended = h.tick;
          if (h.kind === "ante_paid" && ended >= 0 && ante < 0 && (h as unknown as { seat?: string }).seat === "You") ante = h.tick;
          if (h.kind === "money_spent" && h.what === "fine" && gameSpent < 0) (gameSpent = h.tick), (spent = tick);
          if (spent >= 0 && tick - spent < 120 && (h.kind === "ante_paid" || h.kind === "hand_started" || h.kind === "deal_started" || h.kind === "ante_called" || h.kind === "move")) seen.push(`${h.kind}${(h as unknown as { seat?: string }).seat ? ":" + (h as unknown as { seat?: string }).seat : ""}+${h.tick - gameSpent}`);
        }
        if (spent >= 0 && act < 0 && w.men.Sal.action === "take the money" && w.men.Sal.actionSince >= spent) act = w.men.Sal.actionSince;
        if (w.things.owedTaken && w.things.owedTaken.tick === tick) takes.push({ tick, things: w.things.owedTaken.things.slice(), left: w.things.owedTaken.left, spent: w.things.owedTaken.spent });
        for (const r of w.things.owed ?? []) noHand = Math.max(noHand, r.noHand);
        if (spent >= 0 && tick > spent) {
          if (felt() !== game() + owed()) (wrong += 1), (run += 1), (longest = Math.max(longest, run));
          else run = 0;
        }
        if (slapAt === null && ante >= 0) break;
        if (spent >= 0 && tick - spent >= 900) break;
      }
      return { ended, ante, slapped, spent, gameSpent, act, takes, seen, wrong, longest, noHand, owed: owed(), felt: felt(), game: game(), stacks0, stacks1: all(), sal: { before: salBefore, felt: stacksOf(w.things, "Sal").length, game: w.game.view!.seats.Sal.stacks } };
    };
    const dry = anteOf(null);
    expect(dry.ante, "the player's ante after the hand's end").toBeGreaterThan(dry.ended);
    console.log(`ante: with no fine the hand ended on tick ${dry.ended} and the player's next ante was paid on tick ${dry.ante}`);
    for (const before of [90, 60, 40, 30, 24, 16, 8, 4]) {
      const r = anteOf(dry.ante - before);
      const took = r.takes.reduce((n, t) => n + t.things.length, 0);
      console.log(
        `ante: slap ${before} ticks before the ante (tick ${r.slapped}): money_spent game tick ${r.gameSpent} (the table saw it on ${r.spent}); his action since ${r.act < 0 ? "none" : "+" + (r.act - r.gameSpent)}; ` +
          `takes ${JSON.stringify(r.takes.map((t) => [t.tick - r.gameSpent, t.things, t.left]))}; refused tries ${r.noHand}; owed at the end ${r.owed}; felt ${r.felt} = game ${r.game} + owed ${r.owed}; ticks unequal ${r.wrong} (longest run ${r.longest}); ` +
          `stacks on the table ${r.stacks0} -> ${r.stacks1}; Sal felt ${r.sal.before.felt} -> ${r.sal.felt}, game ${r.sal.before.game} -> ${r.sal.game}; the game then: ${r.seen.slice(0, 8).join(", ")}`,
      );
      expect(r.gameSpent, "the fine was charged").toBeGreaterThan(0);
      // Taken once in full, or still owed in full: never both, never twice.
      expect(took + r.owed).toBe(1);
      expect(r.takes.length).toBeLessThanOrEqual(1);
      for (const t of r.takes) expect(t.spent).toBe(r.gameSpent);
      expect(r.felt).toBe(r.game + r.owed);
      expect(r.longest, "the longest run of ticks with the felt not the game's count plus what is owed").toBeLessThanOrEqual(1);
    }
  });
});
