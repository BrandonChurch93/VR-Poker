// A PRICE OF SEVERAL STACKS TAKES ONE COLUMN THAT IS HIGH ENOUGH, WHEN ONE LIES FREE (owed.ts, topFor; the lead's
// B9662 and B9666, Dec 16, 2026: "take one column of sufficient height rather than start at a top of 1-2 stacks if a
// tall enough column lies free"; "not when moving, pending, a fine or counted twice; include a regression if
// feasible ... No change to held/owned piles or collection timing/wager priority").
//
// The table's part, as tests/table.fine.test.ts has it and with its setup word for word: night.first, seed 1987,
// autoplay, to the first betting round with the dealer idle and the cards at rest; from there the rows are stepped
// by hand (stepOwed and stampMen, the table's own order) on that world's things, with a MADE-UP giver whose hold
// is at the aimed stack at the touch. CONSTRUCTED in the fixture, one thing: a stack once taken is set off the table
// (the table's step that carries it away is not run here), so it does not hang over the pile it left. No man's arm is tested here: whether the dealer's own hand reaches the
// farther pile is the men's and is NOT asked in this file.
//
// THE PLAYER'S MONEY THERE (MEASURED): two piles of seven; the top of pile 0 is the nearer to the dealer's seat.
// A price of five is taken first (one take, five off pile 0, the same before and after the change): pile 0 has TWO,
// pile 1 SEVEN. Every case below begins from that.
//
// MEASURED BEFORE (owed.ts of 63e5385a69, this file run on it): case 1 and the last line of case 5 are red: the
// price of four is aimed at the top of pile 0 with two in its column, two are taken and two stay owed.
//   1. A price of four: aimed at the top of pile 1, four in its column; ONE take, four stacks, all of pile 1; said
//      once; nothing left owed; pile 0 untouched.
//   2. A FINE of four: aimed at the nearest top (pile 0), two in its column, as before.
//   3. NO column high enough (piles of two and three, a price of four): the nearest top, as before.
//   4. AN AIM IS KEPT: a price of one aimed at pile 0, then a price of three written after it (the batch owes four):
//      the aim does not move to pile 1.
//   5. A row that WAITS FOR ITS ORDER (the shop holds the order and does not name its price due) is not aimed and
//      counts nothing; once it no longer waits it is aimed at pile 1, four.
//   6. NOT COUNTED TWICE: a man's fine reaches for the top of pile 1; a price of four of the dealer's does not count
//      that column as free for it and is aimed at the nearest top, as before.
//   7. NOT WHEN MOVING: one of the four under the top of pile 1 is not at rest: that column is three, not four; the
//      nearest top, as before.
//   8. Two columns high enough (the piles of seven and seven): the nearer, as before.
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManState, Thing, ThingsSlice, Vec3, World } from "../src/core/world";
import { forgetNoSteps, registerHandSteps, stampMen, type StepsGiver } from "../src/scenes/table/handsteps";
import { freeTopsOf, oweOf, owedStacksOf, stepOwed, takeNowOf } from "../src/scenes/table/owed";

vi.setConfig({ testTimeout: 600_000 });
const clock = clockNumbers();

// The fixture of tests/table.fine.test.ts, word for word.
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
  return { engine, w };
};

describe("a price of several stacks takes one column that is high enough, when one lies free (owed.ts, B9666)", () => {
  it("stepped by hand on the engine's night: the price of four off the pile of seven in one take; a fine, no such column, a kept aim, a waiting row, a column another hand reaches for, a stack not at rest: as before", () => {
    const { w } = start();
    expect(quiet(w)).toBe(true);
    takeAway.push(registerHandSteps("Sal", madeUp()));
    const first = structuredClone(w.things);
    const sal0 = structuredClone(w.men.Sal);
    let kept = first;
    let tick = w.tick + 1;
    const fresh = () => {
      const copy = structuredClone(kept);
      for (const key of Object.keys(w.things) as (keyof ThingsSlice)[]) delete (w.things as unknown as Record<string, unknown>)[key];
      Object.assign(w.things, copy);
      w.men.Sal = { ...structuredClone(sal0), actionSince: tick - 1 };
      return w.things;
    };
    const run = (n: number) => {
      for (let i = 0; i < n; i++) {
        stepOwed(w, tick, clock);
        stampMen(w.things.list, w.men, tick, clock.tickHz, clock.tickHz / clock.puppetStepHz);
        tick++;
      }
    };
    const act = (): number => {
      const since = tick - 1;
      w.men.Sal = { ...w.men.Sal, action: "take the money", variant: 0, actionSince: since, actionUntil: since + 54, busyUntil: since + 54, args: [] } as ManState;
      return since;
    };
    const idle = () => {
      w.men.Sal = { ...structuredClone(sal0), actionSince: tick - 1 };
    };
    /** One action of the dealer's to the tick after his touch: what the table says was taken on that tick. */
    const take = () => {
      const since = act();
      run(since + TOUCH + 1 - tick);
      const said = w.things.owedTaken?.tick === since + TOUCH ? (w.things.owedTakes ?? []).map((t) => ({ n: t.n, things: [...t.things], left: t.left })) : [];
      const cues = w.things.happened.filter((h) => h.what === "activity" && String(h.cue).startsWith("money.")).length;
      // CONSTRUCTED: the table's step that carries a taken stack along its way is not run in this file, so what he
      // took would hang over the pile it left. It is set off the table here, where that way ends for a price.
      for (const s of said) for (const id of s.things) w.things.list.find((t) => t.id === id)!.where = "away";
      idle();
      run(2);
      return { said, cues };
    };
    const pileOf = (things: ThingsSlice, pile: number) => stacksOf(things, "You").filter((t) => t.data.pile === pile).sort((a, b) => b.p[1] - a.p[1]);
    const heights = (things: ThingsSlice) => [pileOf(things, 0).length, pileOf(things, 1).length];
    const topOf = (things: ThingsSlice, pile: number) => pileOf(things, pile)[0]!.id;
    const aimOf = (things: ThingsSlice, n = 0) => { const a = things.owed?.[n]?.aim; return a ? [a.thing, a.of] : null; };

    // 8 first, on the piles as the night left them: seven and seven, both high enough; the nearer, as before.
    {
      const things = fresh();
      expect(heights(things)).toEqual([7, 7]);
      const tops = freeTopsOf(things).map((t) => t.id).sort();
      expect(tops).toEqual([topOf(things, 0), topOf(things, 1)].sort());
      oweOf(things, { to: "house", stacks: 4, what: "camera" }, tick);
      run(2);
      expect(aimOf(things)).toEqual([topOf(things, 0), 4]);
    }

    // THE PILES OF TWO AND SEVEN: a price of five, one take, five off pile 0. Kept for every case below.
    {
      const things = fresh();
      const all = stacksOf(things, "You").length;
      oweOf(things, { to: "house", stacks: 5, what: "boombox" }, tick);
      run(2);
      expect(aimOf(things)).toEqual([topOf(things, 0), 5]);
      const got = take();
      expect(got.said.map((s) => [s.things.length, s.left])).toEqual([[5, 0]]);
      expect([heights(things), stacksOf(things, "You").length, things.owed ?? []]).toEqual([[2, 7], all - 5, []]);
      // Both tops lie free again: the nearer is pile 0's (else case 1 would prove nothing).
      expect(freeTopsOf(things).map((t) => t.id).sort()).toEqual([topOf(things, 0), topOf(things, 1)].sort());
      oweOf(things, { to: "Sal", stacks: 1, what: "fine" }, tick);
      run(2);
      expect(aimOf(things), "the nearest top of the piles of two and seven").toEqual([topOf(things, 0), 1]);
      things.owed = [];
      // What the take said on its tick is not kept into the cases (the table writes it anew each take).
      things.happened = [];
      kept = structuredClone(things);
    }
    const near = (things: ThingsSlice) => topOf(things, 0);
    const tall = (things: ThingsSlice) => topOf(things, 1);

    // 1. THE PRICE OF FOUR: the top of pile 1, four; one take; all four of pile 1; said once; nothing left.
    {
      const things = fresh();
      const before = { p0: pileOf(things, 0).map((t) => t.id), p1: pileOf(things, 1).map((t) => t.id), all: stacksOf(things, "You").length };
      oweOf(things, { to: "house", stacks: 4, what: "camera" }, tick);
      run(2);
      console.log(`B9666 case 1: piles ${heights(things).join(" and ")}; the price of four is aimed at ${JSON.stringify(aimOf(things))} (pile 0's top ${near(things)}, pile 1's top ${tall(things)}); his next touch would take ${takeNowOf(things, "Sal")}`);
      expect(aimOf(things), "the aim of a price of four with piles of two and seven").toEqual([tall(things), 4]);
      expect(takeNowOf(things, "Sal")).toBe(4);
      const got = take();
      console.log(`B9666 case 1: the take said ${JSON.stringify(got.said)}, cues ${got.cues}; piles after ${heights(things).join(" and ")}; owed ${owedStacksOf(things)}`);
      expect(got.said).toEqual([{ n: got.said[0]?.n, things: before.p1.slice(0, 4), left: 0 }]);
      expect(got.cues).toBe(1);
      expect([things.owed ?? [], heights(things), pileOf(things, 0).map((t) => t.id), stacksOf(things, "You").length]).toEqual([[], [2, 3], before.p0, before.all - 4]);
      // Each of the four went once, as a price, to the house; none was made and none is the dealer's.
      const gone = things.list.filter((t) => t.kind === "stack" && t.data.owedKind === "purchase" && before.p1.slice(0, 4).includes(t.id));
      expect(gone.map((t) => [t.owner, t.data.spot, t.data.pathThen])).toEqual([["You", "gone", "away"], ["You", "gone", "away"], ["You", "gone", "away"], ["You", "gone", "away"]]);

      // 3. NO COLUMN HIGH ENOUGH now (two and three): the next price of four is aimed at the nearest top, two; as before.
      oweOf(things, { to: "house", stacks: 4, what: "extinguisher" }, tick);
      run(2);
      expect(heights(things)).toEqual([2, 3]);
      expect(aimOf(things), "no column of four: the nearest top").toEqual([near(things), 2]);
      const two = take();
      expect(two.said.map((s) => [s.things.length, s.left])).toEqual([[2, 2]]);
      expect(owedStacksOf(things)).toBe(2);
    }

    // 2. A FINE of four: the nearest top, two in its column; two taken, two left. As before.
    {
      const things = fresh();
      oweOf(things, { to: "Sal", stacks: 4, what: "fine" }, tick);
      run(2);
      expect(aimOf(things), "a fine of four").toEqual([near(things), 2]);
      const got = take();
      expect(got.said.map((s) => [s.things.length, s.left])).toEqual([[2, 2]]);
      expect(heights(things)).toEqual([0, 7]);
    }

    // 4. AN AIM IS KEPT: a price of one is aimed at pile 0; a price of three after it does not move the aim.
    {
      const things = fresh();
      oweOf(things, { to: "house", stacks: 1, what: "lighter" }, tick);
      run(2);
      expect(aimOf(things)).toEqual([near(things), 1]);
      oweOf(things, { to: "house", stacks: 3, what: "clippers" }, tick);
      run(3);
      expect(aimOf(things), "the kept aim with the batch grown to four").toEqual([near(things), 2]);
      expect(things.owed![1]!.aim).toBeNull();
    }

    // 5. A ROW THAT WAITS FOR ITS ORDER: not aimed, nothing counted; aimed at pile 1, four, once it no longer waits.
    {
      const things = fresh();
      const held = w.shop.held;
      const row = oweOf(things, { to: "house", stacks: 4, what: "camera" }, tick)! as { pendingOrder?: string };
      row.pendingOrder = "bought.test";
      w.shop.held = [...held, { uid: "bought.test", item: "camera", stacks: 4 } as never];
      run(3);
      expect([aimOf(things), things.owed![0]!.take, takeNowOf(things, "Sal"), owedStacksOf(things)]).toEqual([null, null, 0, 4]);
      w.shop.held = held;
      run(2);
      expect(row.pendingOrder).toBeUndefined();
      expect(aimOf(things), "the row no longer waits").toEqual([tall(things), 4]);
    }

    // 6. NOT COUNTED TWICE: the column a man's fine reaches for is not free for the dealer's price.
    {
      const things = fresh();
      const who = (["Vince", "Donnie"] as const).map((man) => {
        const probe = fresh();
        oweOf(probe, { to: man, stacks: 1, what: "fine" }, tick);
        run(2);
        return { man, aim: aimOf(probe)?.[0], tall: tall(probe) };
      });
      console.log(`B9666 case 6: a fine's aim, by man: ${who.map((x) => `${x.man} ${x.aim}`).join(", ")}; pile 1's top ${who[0]!.tall}`);
      const other = who.find((x) => x.aim === x.tall);
      expect(other, "a man whose fine is aimed at the top of pile 1").toBeDefined();
      const again = fresh();
      void things;
      oweOf(again, { to: other!.man, stacks: 1, what: "fine" }, tick);
      oweOf(again, { to: "house", stacks: 4, what: "camera" }, tick);
      run(2);
      expect([aimOf(again, 0), aimOf(again, 1)], "the man's fine, then the dealer's price").toEqual([[tall(again), 1], [near(again), 2]]);
    }

    // 7. NOT WHEN MOVING: the fourth of pile 1 from its top is not at rest: three lie free under each other, not four.
    {
      const things = fresh();
      const fourth = pileOf(things, 1)[3]!;
      fourth.v = [0.2, 0, 0];
      oweOf(things, { to: "house", stacks: 4, what: "camera" }, tick);
      run(2);
      expect(aimOf(things), "a stack of the high column is moving").toEqual([near(things), 2]);
      fourth.v = [0, 0, 0];
    }
  });
});
