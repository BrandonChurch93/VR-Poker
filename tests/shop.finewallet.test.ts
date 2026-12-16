// A FINE ASKED OF THE GAME IS NOT TAKEN FROM THE WALLET BEFORE THE GAME COUNTS IT (the lead's B8563, Dec 16, 2026).
//
// BEFORE (MEASURED on lead/gameplay d436a9f3, tests/shop.engine-integration.test.ts, both nights): Sal's fine for
// a third step was taken from the shop's wallet on the step it was asked (src/shop/laststep.ts, the answer begun ->
// engine.beginAnswer -> temper's answerLastStep -> takePayment on the wallet itself), one step before the game
// counted the spend. For that one tick the wallet read 490 dollars and the game's view 500 (tick 142).
// NOW: where the wallet is the game's view (src/shop/system.ts copies it on every step, engine.mirrorWallet) the
// fine is worked out on a copy and asked of the game; the wallet stays the view, and the rest of the shop's step
// (availableDollars, the card's dollars, an order's price) counts the fine as gone. A shop that stands alone
// (no view copied: the engine's own tests, src/shop/laststep.ts's rows) takes the fine at once, as before.
//
// The rows assert by ticks (the game's own steps); no wall time is asserted.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import { nonPotDollars, type ServeGate } from "../src/shop/buying";
import type { LastStep } from "../src/shop/temper";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 120_000 });

const STACK = config.game.stackValue;
const ROLL = config.game.rollValue;
const FINE_STACKS = config.shop.fineStacks;
const FINE = FINE_STACKS * STACK;
const third: LastStep = { event: "hands.slap.sal", tick: 10, man: "Sal", heldItem: null };
const quiet: ServeGate = { level1TalkActive: false, salDealing: false, deferSpendToGame: true, gameMoneySpent: [], gameSpendRefused: false };
const theFine = { stacks: FINE_STACKS, to: "Sal", what: "fine" };

describe("shop.finewallet: the engine, its wallet the game's view (B8563)", () => {
  const joined = (loose: number, rolls: number, pot = 0) => {
    const shop = createShopEngine({ config, startTick: 11, deferAnswer: () => {} });
    shop.mirrorWallet({ looseStacks: loose, rolls, potDollars: pot });
    return shop;
  };

  it("THE STEP IT IS ASKED: the wallet is still the view, the fine is asked once, and what may be spent is less by the fine; THE NEXT: the view has it, nothing is taken twice", () => {
    const shop = joined(10, 8);
    const whole = 10 * STACK + 8 * ROLL;
    const act = shop.beginAnswer(third);
    expect(act).toEqual({ kind: "sal_fine", stacksTaken: FINE_STACKS, dollarsTaken: FINE });
    expect(shop.wallet).toEqual({ looseStacks: 10, rolls: 8, potDollars: 0 });
    expect(nonPotDollars(shop.wallet, config)).toBe(whole);
    expect(shop.availableDollars).toBe(whole - FINE);
    expect(shop.pendingSpends).toEqual([theFine]);
    // The game counted it: its view is one stack less, and so is the wallet, once.
    shop.mirrorWallet({ looseStacks: 10 - FINE_STACKS, rolls: 8, potDollars: 0 });
    expect(shop.wallet).toEqual({ looseStacks: 10 - FINE_STACKS, rolls: 8, potDollars: 0 });
    expect(shop.availableDollars).toBe(whole - FINE);
  });

  it("THE GAME REFUSES OR NEVER STEPS (an interruption): the view is as it was, and so are the wallet and what may be spent; nothing is held apart", () => {
    const shop = joined(10, 8);
    const whole = 10 * STACK + 8 * ROLL;
    shop.beginAnswer(third);
    expect(shop.availableDollars).toBe(whole - FINE);
    shop.mirrorWallet({ looseStacks: 10, rolls: 8, potDollars: 0 });
    expect(shop.wallet).toEqual({ looseStacks: 10, rolls: 8, potDollars: 0 });
    expect(shop.availableDollars).toBe(whole);
  });

  it("A ROLL TO BREAK: no loose stack and one roll; the wallet stays no stack and one roll, one fine is asked with no roll named (the game breaks it), and what may be spent is the roll less the fine", () => {
    const shop = joined(0, 1);
    expect(shop.beginAnswer(third)).toEqual({ kind: "sal_fine", stacksTaken: FINE_STACKS, dollarsTaken: FINE });
    expect(shop.wallet).toEqual({ looseStacks: 0, rolls: 1, potDollars: 0 });
    expect(shop.pendingSpends).toEqual([theFine]);
    expect(shop.availableDollars).toBe(ROLL - FINE);
  });

  it("THE BARE FELT: no stack and no roll before him, 200 dollars in the pot: no fine is asked, the pot is not touched, the wallet is the view", () => {
    const shop = joined(0, 0, 200);
    expect(shop.beginAnswer(third)).toEqual({ kind: "sal_bare_felt" });
    expect(shop.pendingSpends).toEqual([]);
    expect(shop.wallet).toEqual({ looseStacks: 0, rolls: 0, potDollars: 200 });
    expect(shop.availableDollars).toBe(0);
  });

  it("TOO LITTLE FOR BOTH, AN ORDER OF THE SAME STEP: one stack, a beer ordered, then the fine: the fine is asked, the beer's price is not (buy.short), and the wallet is still the view's one stack", () => {
    const shop = joined(FINE_STACKS, 0);
    expect(shop.buyDirect("beer").order).not.toBeNull();
    shop.beginAnswer(third);
    expect(shop.availableDollars).toBe(0);
    const out = shop.step(quiet);
    expect(out.serve.events).toContain("buy.short");
    expect(shop.pendingSpends).toEqual([theFine]);
    expect(shop.buying.queue).toEqual([]);
    expect(shop.wallet).toEqual({ looseStacks: FINE_STACKS, rolls: 0, potDollars: 0 });
    // A Buy struck after the fine was asked, in the same step: refused for want of dollars, no order.
    const late = joined(FINE_STACKS, 0);
    late.beginAnswer(third);
    expect(late.buyDirect("beer").order).toBeNull();
  });

  it("ENOUGH FOR BOTH, AN ORDER OF THE SAME STEP: the fine's stacks and one more: the fine and the beer's price are both asked, in that order, once each, and the wallet is still the view", () => {
    const shop = joined(FINE_STACKS + 1, 0);
    expect(shop.buyDirect("beer").order).not.toBeNull();
    shop.beginAnswer(third);
    shop.step(quiet);
    expect(shop.pendingSpends).toEqual([theFine, { stacks: 1, to: "house", what: "beer" }]);
    expect(shop.buying.queue.map((o) => `${o.itemId} ${o.phase}`)).toEqual(["beer taking_payment"]);
    expect(shop.wallet).toEqual({ looseStacks: FINE_STACKS + 1, rolls: 0, potDollars: 0 });
    expect(shop.availableDollars).toBe(0);
  });

  it("A SHOP THAT STANDS ALONE takes the fine at once, as before: ten stacks are nine on the step it is asked; no loose stack and a roll are the roll's change", () => {
    const alone = createShopEngine({ config, startTick: 11, deferAnswer: () => {}, wallet: { looseStacks: 10, rolls: 2, potDollars: 0 } });
    alone.beginAnswer(third);
    expect(alone.wallet).toEqual({ looseStacks: 10 - FINE_STACKS, rolls: 2, potDollars: 0 });
    expect(alone.pendingSpends).toEqual([theFine]);
    const roll = createShopEngine({ config, startTick: 11, deferAnswer: () => {}, wallet: { looseStacks: 0, rolls: 1, potDollars: 0 } });
    roll.beginAnswer(third);
    expect(roll.wallet).toEqual({ looseStacks: ROLL / STACK - FINE_STACKS, rolls: 0, potDollars: 0 });
    // And a view that is gone after the asking (no game to count it): the fine is the wallet's own debit.
    const gone = createShopEngine({ config, startTick: 11, deferAnswer: () => {} });
    gone.mirrorWallet({ looseStacks: 10, rolls: 2, potDollars: 0 });
    gone.beginAnswer(third);
    gone.mirrorWallet(null);
    expect(gone.wallet).toEqual({ looseStacks: 10 - FINE_STACKS, rolls: 2, potDollars: 0 });
    expect(gone.availableDollars).toBe((10 - FINE_STACKS) * STACK + 2 * ROLL);
  });
});

// THE NIGHT: night.later, seed 93, autoplay, the list read. On tick 140 the player's hand is on Sal three times
// (his cigar grabbed, the cutter on it, a slap): his third step. The answer is begun when its line is done
// (MEASURED: the fine asked on the step that ends on tick 846, counted by the game on the next, his hand takes the
// stack on 992).
describe("shop.finewallet: a night with the game, Sal's third step (B8563)", () => {
  const SEED = 93;
  const HANDS_ON = 140;
  /** The fine is asked by this tick (MEASURED 846). */
  const ASKED_BY_TICKS = 1200;
  /** His hand has the stack this many ticks after the game counted it, at the most (MEASURED 145: 847 to 992). */
  const TAKEN_AFTER_TICKS = 400;
  const RUN = ASKED_BY_TICKS + TAKEN_AFTER_TICKS;
  beforeAll(async () => { await readTheList(); });

  interface Tick { t: number; wallet: number; view: number; available: number; card: number; asked: number; counted: { stamp: number; stacks: number; dollars: number }[]; refused: number; rows: string[]; said: number; taken: string | null; you: number; over: boolean }
  const play = (leaveOn: number | null, upTo = RUN): Tick[] => {
    const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    night.setSource({
      name: "scripted",
      at: (tick: number) => {
        const inputs = stillInputs(tick, config);
        if (leaveOn !== null && tick - night.startTick === leaveOn) inputs.presses.push('move:{"do":"leave"}');
        return inputs;
      },
    } as never);
    const ticks: Tick[] = [];
    let touchWas = -1;
    while (w.tick - night.startTick < upTo) {
      if (w.tick - night.startTick === HANDS_ON) {
        shop.handOnMan({ kind: "grab", man: "Sal", thing: "cigar" });
        shop.handOnMan({ kind: "cigar_cutter", man: "Sal" });
        shop.handOnMan({ kind: "slap", man: "Sal" });
      }
      night.engine.step(1);
      const v = w.game.view!;
      const taken = w.things.owedTaken;
      const fresh = taken && taken.tick !== touchWas ? taken : null;
      if (fresh) touchWas = fresh.tick;
      ticks.push({
        t: w.tick - night.startTick,
        wallet: nonPotDollars(shop.wallet, config),
        view: v.player.looseStacks * STACK + v.player.rolls * ROLL,
        available: shop.availableDollars,
        card: w.shop.card?.dollars ?? -1,
        asked: w.shop.spends.filter((sp) => sp.to === "Sal" && sp.what === "fine").length,
        counted: (w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number; dollars?: number; tick: number }[])
          .filter((h) => h.kind === "money_spent" && h.to === "Sal" && h.what === "fine")
          .map((h) => ({ stamp: h.tick - night.startTick, stacks: Number(h.stacks), dollars: Number(h.dollars) })),
        refused: (w.game.happenings as readonly { kind: string; tried?: string }[]).filter((h) => h.kind === "move_refused" && h.tried === "spend").length,
        rows: (w.things.owed ?? []).filter((r) => r.kind === "fine").map((r) => `fine ${r.stacks} spent ${r.spent - night.startTick}`),
        said: shop.raisedEvents.filter((e) => e.event === "temper.sal.3").length,
        taken: fresh ? `${fresh.kind} to ${fresh.to} spent ${fresh.spent - night.startTick} left ${fresh.left}` : null,
        you: v.seats.You.dollars,
        over: w.game.over || v.nightOver === true,
      });
    }
    return ticks;
  };
  const at = (ticks: readonly Tick[], t: number): Tick => ticks.find((x) => x.t === t)!;
  let whole: Tick[];
  let n: number;
  beforeAll(() => {
    whole = play(null);
    n = whole.find((x) => x.asked > 0)?.t ?? -1;
  });

  it("ALL THREE TICKS: asked (the wallet is the view, what may be spent is less by the fine), counted by the game on the next step with the stamp of the asking's tick (the wallet is the view, once less), the row of the fine on the third; on no tick of the night does the wallet differ from the view", () => {
    expect(n).toBeGreaterThan(HANDS_ON);
    expect(n).toBeLessThanOrEqual(ASKED_BY_TICKS);
    const [before, asked, counted, rowed] = [at(whole, n - 1), at(whole, n), at(whole, n + 1), at(whole, n + 2)];
    // The step it is asked on.
    expect({ asked: asked.asked, counted: asked.counted, wallet: asked.wallet, view: asked.view }).toEqual({ asked: 1, counted: [], wallet: before.view, view: before.view });
    expect({ available: asked.available, card: asked.card }).toEqual({ available: before.view - FINE, card: before.view - FINE });
    // The next: the game's own money_spent, stamped with the tick it stepped on, the matching spend.
    expect(counted.counted).toEqual([{ stamp: n, stacks: FINE_STACKS, dollars: FINE }]);
    expect({ asked: counted.asked, wallet: counted.wallet, view: counted.view, available: counted.available, card: counted.card, you: counted.you }).toEqual({
      asked: 0, wallet: before.view - FINE, view: before.view - FINE, available: before.view - FINE, card: before.view - FINE, you: asked.you - FINE,
    });
    // The third: the table's row of that very spend.
    expect(rowed.rows).toEqual([`fine ${FINE_STACKS} spent ${n}`]);
    expect({ wallet: rowed.wallet, view: rowed.view }).toEqual({ wallet: before.view - FINE, view: before.view - FINE });
    // The whole night: the wallet is the view on every tick, and what may be spent is never more than it.
    expect(whole.filter((x) => x.wallet !== x.view).map((x) => `${x.t}: wallet ${x.wallet}, view ${x.view}`)).toEqual([]);
    expect(whole.filter((x) => x.available > x.view).map((x) => x.t)).toEqual([]);
    console.log(`MEASURED night.later seed ${SEED}, his third step on tick ${HANDS_ON}: the fine asked on tick ${n} (wallet ${asked.wallet}, view ${asked.view}, may spend ${asked.available}); counted on ${n + 1} (wallet ${counted.wallet}, view ${counted.view}); the row on ${n + 2}.`);
  });

  it("ONE FINE, ONE ANSWER, ON THE MATCHING TAKE: the game counts one fine in the night, and temper.sal.3 is said once, on the tick his hand has the last stack of that very spend", () => {
    expect(whole.flatMap((x) => x.counted)).toHaveLength(1);
    expect(whole.reduce((sum, x) => sum + x.asked, 0)).toBe(1);
    expect(whole.reduce((sum, x) => sum + x.refused, 0)).toBe(0);
    const take = whole.find((x) => x.taken !== null && x.taken.startsWith("fine"))!;
    expect(take).toBeDefined();
    expect(take.taken).toBe(`fine to Sal spent ${n} left 0`);
    expect(take.t - (n + 1)).toBeLessThanOrEqual(TAKEN_AFTER_TICKS);
    const saidFrom = whole.find((x) => x.said > 0)!;
    expect(saidFrom.t).toBe(take.t);
    expect(whole[whole.length - 1]!.said).toBe(1);
    console.log(`MEASURED the take of the fine spent on ${n}: his hand has it and temper.sal.3 is said on tick ${take.t}.`);
  });

  it("INTERRUPTED BEFORE THE GAME COUNTS IT: the player leaves on the step the spend comes to the game: no fine is counted, none is said, no row, and the wallet is the view on every tick", () => {
    const run = play(n, n + 120);
    expect(at(run, n).asked).toBe(1);
    expect(run.flatMap((x) => x.counted)).toEqual([]);
    expect(run[run.length - 1]!.over).toBe(true);
    expect(run[run.length - 1]!.said).toBe(0);
    expect(run.flatMap((x) => x.rows)).toEqual([]);
    expect(run.filter((x) => x.wallet !== x.view).map((x) => `${x.t}: wallet ${x.wallet}, view ${x.view}`)).toEqual([]);
    expect(run[run.length - 1]!.you).toBe(at(run, n).you);
    console.log(`MEASURED the leave on the step after tick ${n}: spends refused by the game ${run.reduce((sum, x) => sum + x.refused, 0)}; the player's dollars ${at(run, n).you} before and ${run[run.length - 1]!.you} after.`);
  });

  it("INTERRUPTED AFTER THE GAME COUNTED IT: the player leaves on the next step: the fine is counted once and stays counted, no second is asked, none is said without the take, and the wallet is the view on every tick", () => {
    const run = play(n + 1, n + 120);
    expect(run.flatMap((x) => x.counted)).toEqual([{ stamp: n, stacks: FINE_STACKS, dollars: FINE }]);
    expect(run.reduce((sum, x) => sum + x.asked, 0)).toBe(1);
    expect(run[run.length - 1]!.over).toBe(true);
    expect(run[run.length - 1]!.said).toBe(0);
    expect(run.filter((x) => x.wallet !== x.view).map((x) => `${x.t}: wallet ${x.wallet}, view ${x.view}`)).toEqual([]);
    expect(run[run.length - 1]!.you).toBe(at(run, n).you - FINE);
  });
});
