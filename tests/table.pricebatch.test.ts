// HOUSE PRICES THAT STAND ONE AFTER THE OTHER ARE PAID BY ONE TOUCH OF THE DEALER'S (owed.ts; the lead's
// B8551, Dec 16, 2026: "a bounded batch for contiguous house receipts ... one action = one real take, touch
// only, max one reachable column (up to OWED.columnMost). Preserve per-purchase identity, receipt
// counts/history, partial rows, spent, destination, one physical cue per touch; do not mix with fines or add
// fake cash. Show no duplicated transfer across retries/cuts, changed top stack, conservation and next hand").
//
// The table's part, as tests/table.fine: night.first, seed 1987, autoplay to the first betting round with Sal
// idle; from there the rows are stepped by hand (stepOwed and stampMen, the table's own order) with a MADE-UP
// giver whose hold is at the aimed stack at the touch. No man's arm and no shop is tested here.
//
// BEFORE (MEASURED on D d436a9f3b6, this file, red): two prices of 2 and 1 stacks: the aim is 2 stacks, his
// touch takes 2, the second row has no aim and waits for his next action.
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManState, Thing, ThingsSlice, Vec3, World } from "../src/core/world";
import { forgetNoSteps, registerHandSteps, stampMen, type StepsGiver } from "../src/scenes/table/handsteps";
import { OWED, freeTopsOf, oweOf, owedStacksOf, priceRoomOf, stepOwed, takeNowOf } from "../src/scenes/table/owed";

vi.setConfig({ testTimeout: 600_000 });
const clock = clockNumbers();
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
/** The player's stacks that lie one under the other from `top` down, the top first (this file's own reading). */
const columnOf = (things: ThingsSlice, top: Thing): Thing[] => {
  const out = [top];
  for (;;) {
    const last = out[out.length - 1]!;
    const under = stacksOf(things, "You").find((x) => !out.includes(x) && Math.abs(last.p[1] - x.p[1] - 0.006) < 0.002 && Math.hypot(x.p[0] - last.p[0], x.p[2] - last.p[2]) < 0.012);
    if (!under) return out;
    out.push(under);
  }
};

describe("house prices that stand one after the other are paid by one touch of the dealer's hand (owed.ts, B8551)", () => {
  it("stepped by hand: one aimed top, one column, each stack the row it paid; a fine is never in it; cuts, a changed top, a late row; nothing made and nothing twice", () => {
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world;
    for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
    for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
    expect(quiet(w)).toBe(true);
    const kept = structuredClone(w.things);
    const sal0 = structuredClone(w.men.Sal);
    let tick = w.tick + 1;
    /** Every stack that ever paid a row: the row, its spend, the tick; a stack that pays twice or another row is a fault. */
    let paidBy = new Map<string, string>();
    let cues: { tick: number; cue: string; id: string }[] = [];
    const fresh = () => {
      const copy = structuredClone(kept);
      for (const key of Object.keys(w.things) as (keyof ThingsSlice)[]) delete (w.things as unknown as Record<string, unknown>)[key];
      Object.assign(w.things, copy);
      w.men.Sal = structuredClone(sal0);
      paidBy = new Map();
      cues = [];
      return w.things;
    };
    const run = (n: number, each?: () => void) => {
      for (let i = 0; i < n; i++) {
        const said = w.things.happened.length;
        stepOwed(w, tick, clock);
        stampMen(w.things.list, w.men, tick, clock.tickHz, clock.tickHz / clock.puppetStepHz);
        for (const h of w.things.happened.slice(said)) if (h.what === "activity" && String(h.cue).startsWith("money.")) cues.push({ tick, cue: String(h.cue), id: String(h.id) });
        for (const t of w.things.list) {
          if (!t || typeof t.data.owedRow !== "number") continue;
          const now = `${t.data.owedRow} ${t.data.owedKind} ${t.data.owedSpent} ${t.data.owedTick}`;
          const was = paidBy.get(t.id);
          expect(was === undefined || was === now, `${t.id} paid ${was}, then ${now}`).toBe(true);
          paidBy.set(t.id, now);
        }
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
    const rowsPaid = () => {
      const by = new Map<number, number>();
      for (const v of paidBy.values()) by.set(Number(v.split(" ")[0]), (by.get(Number(v.split(" ")[0])) ?? 0) + 1);
      return [...by.entries()].sort((a, b) => a[0] - b[0]);
    };
    const said: string[] = [];

    // A. Two prices, 2 and 1 stacks, written one after the other: one aim, three stacks of one column, one touch.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = { you: ids(things, "You"), sal: ids(things, "Sal"), all: things.list.filter((t) => t && t.kind === "stack").length };
      const s1 = tick - 4;
      const s2 = tick - 1;
      oweOf(things, { to: "house", stacks: 2, what: "beer", tick: s1 }, tick);
      oweOf(things, { to: "house", stacks: 1, what: "quarters", tick: s2 }, tick);
      run(2);
      const aim = things.owed![0]!.aim!;
      const top = things.list.find((t) => t.id === aim.thing)!;
      const column = columnOf(things, top);
      const reach = Math.min(OWED.columnMost, column.length);
      said.push(`A: the player's free tops ${freeTopsOf(things).map((t) => `${t.id} (column ${columnOf(things, t).length})`).join(", ")}; aimed ${top.id}, reach ${reach}`);
      expect(reach, "the aimed column is three stacks or more, so the case is a real one").toBeGreaterThanOrEqual(3);
      expect([aim.of, things.owed![1]!.aim], "the aim is the whole column his one touch takes; the second row has none of its own").toEqual([3, null]);
      expect([takeNowOf(things, "Sal"), priceRoomOf(things, "Sal"), takeNowOf(things, "Vince"), owedStacksOf(things)]).toEqual([3, reach - 3, 0, 3]);
      const since = act();
      const lay = column.slice(0, 3).map((t): Vec3 => [t.p[0], t.p[1], t.p[2]]);
      run(since + TOUCH - tick, () => {
        expect(column.slice(0, 3).map((t) => [t.owner, t.data.spot, t.data.path === true])).toEqual([["You", "pile", false], ["You", "pile", false], ["You", "pile", false]]);
        expect([takeNowOf(things, "Sal"), priceRoomOf(things, "Sal")], "his take is on its way: what it takes is fixed, a new price waits for his next action").toEqual([3, 0]);
      });
      expect(things.owed![0]!.take!.things).toEqual(column.slice(0, 3).map((t) => t.id));
      expect(cues).toEqual([]);
      run(1);
      const touch = since + TOUCH;
      expect(column.slice(0, 3).map((t) => [t.data.spot, t.data.path, t.data.mvSeat, t.data.mvKind, t.data.mvFirst, t.data.mvNth, t.data.mvOf, t.data.owedRow, t.data.owedKind, t.data.owedSpent, t.data.owedTick])).toEqual([
        ["gone", true, "Sal", "purchase", touch, 0, 3, 1, "purchase", s1, touch],
        ["gone", true, "Sal", "purchase", touch, 1, 3, 1, "purchase", s1, touch],
        ["gone", true, "Sal", "purchase", touch, 2, 3, 2, "purchase", s2, touch],
      ]);
      expect(things.owed ?? []).toEqual([]);
      // One cue for the touch; a record for each price, its own stacks; the old record is the oldest price.
      expect(cues).toEqual([{ tick: touch, cue: "money.price", id: top.id }]);
      expect(things.owedTakes).toEqual([
        { tick: touch, n: 1, kind: "purchase", to: "house", hand: "Sal", what: "beer", spent: s1, things: [column[0]!.id, column[1]!.id], at: lay[0], left: 0 },
        { tick: touch, n: 2, kind: "purchase", to: "house", hand: "Sal", what: "quarters", spent: s2, things: [column[2]!.id], at: lay[2], left: 0 },
      ]);
      expect(things.owedTaken).toEqual(things.owedTakes![0]);
      expect(ids(things, "You")).toEqual(had.you.filter((id) => !column.slice(0, 3).some((t) => t.id === id)));
      expect(ids(things, "Sal")).toEqual(had.sal);
      // Nothing more by his next action, nothing made, nothing twice.
      idle();
      run(3);
      act();
      run(60);
      expect(ids(things, "You").length).toBe(had.you.length - 3);
      expect(cues.length).toBe(1);
      expect(rowsPaid()).toEqual([[1, 2], [2, 1]]);
      expect(things.list.filter((t) => t && t.kind === "stack").length).toBeLessThanOrEqual(had.all);
      said.push(`A: prices 2 + 1: aim of 3, one touch on tick +${TOUCH}, stacks ${column.slice(0, 3).map((t) => `${t.id} row ${t.data.owedRow}`).join(", ")}; one cue; the player's pile ${had.you.length} -> ${ids(things, "You").length}`);
    }

    // B. More owed than one column: the column pays the rows in order, the row it does not cover whole stays with
    // what is left; the next action takes the rest. Each row is paid its price, no more.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = ids(things, "You");
      const second = Math.min(4, had.length - 4);
      expect(second).toBeGreaterThanOrEqual(2);
      oweOf(things, { to: "house", stacks: 3, what: "beer" }, tick);
      oweOf(things, { to: "house", stacks: second, what: "cigar" }, tick);
      const touches: string[] = [];
      for (let round = 0; round < 8 && (things.owed ?? []).length > 0; round++) {
        idle();
        run(2);
        const row = things.owed![0]!;
        const top = things.list.find((t) => t.id === row.aim!.thing)!;
        const reach = Math.min(OWED.columnMost, columnOf(things, top).length);
        const owes = owedStacksOf(things);
        expect(row.aim!.of).toBe(Math.min(owes, reach));
        expect([takeNowOf(things, "Sal"), priceRoomOf(things, "Sal")]).toEqual([Math.min(owes, reach), Math.max(0, reach - owes)]);
        const before = ids(things, "You").length;
        const since = act();
        run(since + TOUCH + 1 - tick);
        const took = before - ids(things, "You").length;
        expect(took).toBe(Math.min(owes, reach));
        expect(owedStacksOf(things)).toBe(owes - took);
        expect(things.owedTakes!.reduce((sum, r) => sum + r.things.length, 0)).toBe(took);
        expect(things.owedTakes!.every((r) => r.tick === since + TOUCH)).toBe(true);
        touches.push(`${took} (${things.owedTakes!.map((r) => `row ${r.n}: ${r.things.length}, left ${r.left}`).join("; ")})`);
        run(50);
      }
      expect(things.owed ?? []).toEqual([]);
      expect(rowsPaid()).toEqual([[1, 3], [2, second]]);
      expect(cues.length).toBe(touches.length);
      expect(ids(things, "You").length).toBe(had.length - 3 - second);
      said.push(`B: prices 3 + ${second}: touches ${touches.join(", then ")}; cues ${cues.length}`);
    }

    // C. A fine is never in a batch, and a batch stops at one: of the dealer's, or of another man's.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = { you: ids(things, "You"), sal: ids(things, "Sal") };
      oweOf(things, { to: "house", stacks: 1, what: "beer" }, tick);
      oweOf(things, { to: "Sal", stacks: 1, what: "fine" }, tick);
      oweOf(things, { to: "house", stacks: 1, what: "quarters" }, tick);
      const kinds: string[] = [];
      for (let round = 0; round < 3; round++) {
        idle();
        run(2);
        // No room for a new price while a fine waits; with the fine paid, the rest of the aimed column.
        const reach = Math.min(OWED.columnMost, columnOf(things, things.list.find((t) => t.id === things.owed![0]!.aim!.thing)!).length);
        expect([things.owed![0]!.aim!.of, takeNowOf(things, "Sal"), priceRoomOf(things, "Sal")]).toEqual([1, 1, round < 2 ? 0 : reach - 1]);
        const since = act();
        run(since + TOUCH + 1 - tick);
        expect(things.owedTakes!.length).toBe(1);
        kinds.push(`${things.owedTakes![0]!.n} ${things.owedTakes![0]!.kind} ${things.owedTakes![0]!.things.length}`);
        run(50);
      }
      expect(kinds).toEqual(["1 purchase 1", "2 fine 1", "3 purchase 1"]);
      expect(things.owed ?? []).toEqual([]);
      expect(ids(things, "You").length).toBe(had.you.length - 3);
      expect(ids(things, "Sal").length).toBe(had.sal.length + 1);
      expect(cues.map((c) => c.cue)).toEqual(["money.price", "money.fine", "money.price"]);

      const two = fresh();
      oweOf(two, { to: "house", stacks: 1, what: "beer" }, tick);
      oweOf(two, { to: "Vince", stacks: 1, what: "fine" }, tick);
      oweOf(two, { to: "house", stacks: 1, what: "quarters" }, tick);
      run(2);
      expect([two.owed![0]!.aim!.of, takeNowOf(two, "Sal"), priceRoomOf(two, "Sal"), takeNowOf(two, "Vince")]).toEqual([1, 1, 0, 1]);
      const s = act();
      run(s + TOUCH + 1 - tick);
      expect(two.owedTakes!.map((r) => [r.n, r.things.length])).toEqual([[1, 1]]);
      expect(two.owed!.map((r) => [r.n, r.kind, r.stacks, r.takes])).toEqual([[2, "fine", 1, 0], [3, "purchase", 1, 0]]);

      const three = fresh();
      oweOf(three, { to: "Sal", stacks: 2, what: "fine" }, tick);
      oweOf(three, { to: "house", stacks: 2, what: "beer" }, tick);
      run(2);
      expect([takeNowOf(three, "Sal"), priceRoomOf(three, "Sal")]).toEqual([Math.min(2, three.owed![0]!.aim!.of), 0]);
      const s3 = act();
      run(s3 + TOUCH + 1 - tick);
      expect(three.owedTakes!.map((r) => r.kind)).toEqual(["fine"]);
      expect(three.owed!.some((r) => r.kind === "purchase" && r.stacks === 2 && r.takes === 0)).toBe(true);
      expect([...paidBy.values()].every((v) => v.split(" ")[1] === "fine")).toBe(true);
      said.push(`C: price, the dealer's fine, price: three touches, ${kinds.join(" | ")}; a fine of Vince's between: the touch takes row 1 alone; a fine first: the fine alone`);
    }

    // D. His action cut before the touch, and a hold that is not at the stack: nothing goes and both rows are
    // whole; his next action takes both, once.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp([0.08, 0.01, 0])));
      const had = ids(things, "You");
      oweOf(things, { to: "house", stacks: 1, what: "beer" }, tick);
      oweOf(things, { to: "house", stacks: 2, what: "cigar" }, tick);
      run(2);
      act();
      run(60);
      takeAway.pop()!();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      idle();
      run(2);
      const s1 = act();
      run(10);
      expect(things.owed![0]!.take?.things.length).toBe(3);
      act("push a bet");
      run(40);
      expect(ids(things, "You")).toEqual(had);
      expect(things.owed!.map((r) => [r.stacks, r.noHand, r.takes, r.take])).toEqual([[1, 2, 0, null], [2, 0, 0, null]]);
      expect([cues.length, paidBy.size, things.owedTakes, s1 > 0]).toEqual([0, 0, undefined, true]);
      idle();
      run(2);
      const s2 = act();
      run(s2 + TOUCH + 1 - tick);
      expect(things.owed ?? []).toEqual([]);
      expect(rowsPaid()).toEqual([[1, 1], [2, 2]]);
      for (let k = 0; k < 2; k++) {
        idle();
        run(3);
        act();
        run(60);
      }
      expect([ids(things, "You").length, cues.length, paidBy.size]).toEqual([had.length - 3, 1, 3]);
      said.push(`D: a hold 80 mm off, then an action cut 10 ticks in: nothing moved, rows 1 and 2 whole; the next action takes 3 once; two more actions take nothing`);
    }

    // E. The aimed top is in the player's hand at the touch: the column from the one that lay under it pays the
    // rows, the oldest first; the held one stays his.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = ids(things, "You");
      oweOf(things, { to: "house", stacks: 2, what: "beer" }, tick);
      oweOf(things, { to: "house", stacks: 1, what: "quarters" }, tick);
      run(2);
      const top = things.list.find((t) => t.id === things.owed![0]!.aim!.thing)!;
      const column = columnOf(things, top);
      expect(column.length).toBeGreaterThanOrEqual(3);
      const since = act();
      run(5);
      top.heldBy = "right";
      top.where = "hand";
      top.p = [0.1, 0.95, 0.5];
      run(since + TOUCH + 1 - tick);
      const went = column.slice(1, 4);
      expect([top.owner, top.heldBy, top.data.owedRow]).toEqual(["You", "right", undefined]);
      expect(went.map((t) => [t.data.spot, t.data.owedRow, t.data.mvNth, t.data.mvOf])).toEqual(went.map((_, k) => ["gone", k < 2 ? 1 : 2, k, went.length]));
      expect(things.owedTakes!.map((r) => [r.n, r.things, r.left])).toEqual(went.length === 3 ? [[1, [went[0]!.id, went[1]!.id], 0], [2, [went[2]!.id], 0]] : [[1, went.map((t) => t.id), 2 - went.length]]);
      expect(owedStacksOf(things)).toBe(3 - went.length);
      // The held one is still counted the player's (its spot is his pile): only what went from under it is gone.
      expect(ids(things, "You").length + went.length).toBe(had.length);
      expect(ids(things, "You")).toContain(top.id);
      expect(cues.length).toBe(1);
      said.push(`E: the aimed top ${top.id} held at the touch: ${went.map((t) => `${t.id} row ${t.data.owedRow}`).join(", ")} go from under it; the held one is the player's; owed after ${owedStacksOf(things)}`);
    }

    // F. A price written after his action began is not in that take: it waits whole for his next action.
    {
      const things = fresh();
      takeAway.push(registerHandSteps("Sal", madeUp()));
      const had = ids(things, "You");
      oweOf(things, { to: "house", stacks: 1, what: "beer" }, tick);
      run(2);
      const since = act();
      run(3);
      oweOf(things, { to: "house", stacks: 2, what: "cigar" }, tick);
      run(since + TOUCH + 1 - tick, () => expect(priceRoomOf(things, "Sal") === 0 || tick >= since + TOUCH).toBe(true));
      expect(things.owedTakes!.map((r) => [r.n, r.things.length])).toEqual([[1, 1]]);
      expect(things.owed!.map((r) => [r.n, r.stacks, r.takes])).toEqual([[2, 2, 0]]);
      run(50, () => expect(things.owed![0]!.take).toBeNull());
      idle();
      run(2);
      const s2 = act();
      run(s2 + TOUCH + 1 - tick);
      expect(things.owed ?? []).toEqual([]);
      expect(rowsPaid()).toEqual([[1, 1], [2, 2]]);
      expect([ids(things, "You").length, cues.length]).toEqual([had.length - 3, 2]);
      said.push(`F: a price written 3 ticks into his action: that touch takes row 1 alone (1 stack), the next action row 2 (2 stacks)`);
    }
    for (const line of said) console.log(`PRICEBATCH ${line}`);
  });
});
