// A FINE FOLLOWED TO THE MAN WHO GETS IT: DEBIT, COLLECTION AND RECEIPT, ALL FOUR SEATS AND THE POT (the lead's B9640
// and B9642, Dec 16, 2026: "follow a fine (debit paid to a seated man) on a real night to ensure all four balances
// and the pot reconcile at the time the cash is physically received"; "Use the production shop action in the
// real-fine fixture; follow all four players, the pot and the money owed until received. Distinguish debit,
// physical collection and credit, and check the total and owner at each step. No forcing the game. Then look for
// any mismatch after the physical handoff using real shop inputs"). Tests only: no source is changed for it.
//
// THE NIGHT is the fixture of tests/table.fine.test.ts ("a real fine"), its setup copied word for word: the
// engine's night.first, seed 1987, autoplay, to the first betting round with the dealer idle and nothing on a way;
// then the shop's own two calls of that fixture. No bet, card, stack or count is set by the test: the shop's last
// step queues the spend, the game debits it, the table writes its row, the dealer's hand takes the stack.
// NO POKER MOVE MAKES A FINE (read in the source: one place writes a spend to a seated man, src/shop/temper.ts, and
// the game takes spends only from the shop's list), so the shop's call is the only real way to one.
//
// TWO GIVERS OF THE DEALER'S HAND, each its own night:
//   "made up"  the fixture's giver (touch 21 ticks into "take the money"), as tests/table.fine.test.ts has it;
//   "built"    the dealer's own steps (registerSalHandSteps on the three men seated, as awardride seats them).
// Ticks are named as awardride names them (the tick stepped).
//
// B12326: dialogue, and even a poker wager, may precede the debit. The shop does not
// promise a fixed timestamp. Observe debit D, first action A, physical touch T and
// landing L. All amounts and all timing relative to the actual hand remain binding.
//
// WHAT IS HELD HERE, for each giver
//   1. THE TOTAL: the felt's four seats and pot sum to the game's on EVERY tick, the debit's tick too.
//   2. THE DEBIT AND THE CREDIT are one tick in the game. On that tick alone the felt is not the game's, by the fine,
//      over at the player's seat and under at the dealer's; the other two seats and the pot are never off.
//   3. THE ROW closes both sides on the next tick and until the collection: the player's felt less what is owed is
//      the game's, the dealer's felt and what is owed to him is the game's. The paying stack is the player's, lying
//      in his pile, all that time.
//   4. THE COLLECTION is one tick, said once (the table's take: fine, to the dealer, by the dealer's hand, the game's
//      tick of the spend, nothing left), in the dealer's "take the money". On that tick the stack's owner is the
//      dealer and both seats' felt is the game's without any row. From there to its rest the owner does not change.
//   5. RECEIVED: the stack lies on the table in the dealer's pile; all four seats and the pot are the game's.
//   6. AFTER THE HANDOFF: the night goes on by itself for 30,000 ticks; no tick is off at any seat or the pot.
//   7. RED CONTROL: the same ticks read with the row NOT counted are off on every tick from the debit to the tick
//      before the collection, at both seats, and on no other.
// NOT HELD: a second fine, a fine while a price is owed, a fine the player cannot pay, a seed other than 1987.
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, World } from "../src/core/world";
import { secondsToTicks } from "../src/shop";
import { forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });

// The fixture's made-up giver (tests/table.fine.test.ts), word for word.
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
const quiet = (w: World): boolean => w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const AFTER = 30_000;
const LIMIT = 1500; // includes the line, Sal's response and the entire path of the stack

describe("a fine followed to the man who gets it (B9640, B9642)", () => {
  for (const giver of ["made up", "built"] as const) it(`the ${giver} giver: debit and credit on one tick in the game, the row, the collection, the receipt; all four seats, the pot and the total on every tick; 30,000 ticks after`, async () => {
    if (giver === "built") {
      await readTheList();
      const seated = await seatThree("rough");
      takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
    }
    // The fixture's start, word for word.
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world as World;
    for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
    for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
    const shop = set.shop.engine();
    if (giver === "made up") takeAway.push(registerHandSteps("Sal", madeUp()));

    type Row = { game: number[]; felt: number[]; owed: number; toSal: number; rows: string; act: string; since: number };
    const at = new Map<number, Row>();
    const his = new Map<number, Map<string, string>>(); // the player's pre-debit stacks, only through landing
    let watched: string[] = [];
    const read = (): Row => ({
      game: [...SEATS.map((s) => w.game.view!.seats[s].stacks), w.game.view!.potStacks],
      felt: [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))],
      owed: owedStacksOf(w.things),
      toSal: (w.things.owed ?? []).filter((r) => r.to === "Sal").reduce((n, r) => n + Math.max(0, r.stacks), 0),
      rows: (w.things.owed ?? []).map((r) => `${r.n} ${r.kind} to ${String(r.to)} hand ${r.hand} stacks ${r.stacks} since ${r.since} spent ${r.spent}`).join("; "),
      act: w.men.Sal.action,
      since: w.men.Sal.actionSince,
    });
    const stateOf = (id: string): string => {
      const t = w.things.list.find((x) => x && x.id === id);
      return t ? `${String(t.owner)} ${t.where} ${String(t.data.spot)} ${t.data.path === true ? "way" : "lies"}` : "none";
    };
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
    const N = config.shop.fineStacks;
    const total = SEATS.length * config.game.startMoney;
    expect([N, config.game.stackValue, total]).toEqual([1, 10, 800]);
    const debits: string[] = [], takes: string[] = [], cues: string[] = [];
    const totalOff: number[] = [], off: string[] = [], offBare: number[] = [], offOthers: number[] = [];
    let D = -1, A = -1, T = -1, L = -1, touch = -1;
    let taken: string[] = [];
    const each = () => {
      const tick = w.tick - 1;
      const r = read();
      for (const h of w.game.happenings) if (h.kind === "money_spent") {
        debits.push(`t${tick} ${h.stacks} to ${h.to} ${h.what}`);
        expect(h).toMatchObject({ to: "Sal", what: "fine", tick, stacks: N, dollars: 10 });
        if (D < 0) D = tick;
      }
      for (const h of w.things.happened) if (h.what === "activity" && (h.cue === "money.fine" || h.cue === "money.price")) {
        cues.push(`t${tick} ${h.cue} ${h.id} on ${h.on}`);
      }
      // Roll one pre-debit snapshot. Never retain tens of thousands of full
      // stack maps just to compare the balances after the handoff.
      if (D < 0) {
        at.delete(tick - 1);
        his.delete(tick - 1);
        watched = w.things.list.filter((t) => t && t.kind === "stack" && t.owner === "You").map((t) => t.id);
      }
      if (L < 0) {
        at.set(tick, r);
        his.set(tick, new Map(watched.map((id) => [id, stateOf(id)])));
        if (D >= 0 && A < 0 && r.act === "take the money") A = tick;
        const plan = w.things.owed?.find(row => row.kind === "fine" && row.spent === D)?.take;
        if (plan && touch < 0) touch = plan.touch;
      }
      for (const t of w.things.owedTakes ?? []) if (t.tick === tick) {
        takes.push(`t${tick} row ${t.n} ${t.kind} to ${String(t.to)} hand ${t.hand} ${t.what} spent ${t.spent} left ${t.left} things ${t.things.length}`);
        expect(w.things.owedTaken).toEqual(t);
        expect(t).toMatchObject({ kind: "fine", spent: D, hand: "Sal", to: "Sal", left: 0 });
        if (T < 0) T = tick;
        taken = [...t.things];
      }
      if (L < 0 && taken.length === N && taken.every(id => stateOf(id) === "Sal table pile lies")) L = tick;
      if (sum(r.felt) * config.game.stackValue !== total || sum(r.game) * config.game.stackValue !== total) totalOff.push(tick);
      // Earlier poker moves are not a collection. The fine reconciliation
      // begins at D - 1 (checked explicitly below) and never stops after D.
      if (D < 0) return;
      const counted = [r.felt[0]! - r.owed, r.felt[1]! + r.toSal, r.felt[2]!, r.felt[3]!, r.felt[4]!];
      if (counted.join() !== r.game.join()) off.push(`t${tick}: felt ${r.felt.join(" ")} owed ${r.owed}, game ${r.game.join(" ")}`);
      if (r.felt.join() !== r.game.join()) offBare.push(tick);
      if (r.felt.slice(2).join() !== r.game.slice(2).join()) offOthers.push(tick);
    };
    // The fixture's two shop calls, word for word; the reading begins before the second.
    shop.handOnMan({ kind: "fist", man: "Sal" });
    engine.step(secondsToTicks(config.talk.betweenCausesSeconds) + 2);
    for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
    expect(quiet(w)).toBe(true);
    const handAtFine = w.game.view!.handNumber;
    each();
    const first = w.tick - 1;
    shop.handOnMan({ kind: "slap", man: "Sal" });
    for (let i = 0; i < LIMIT && L < 0 && !w.game.over; i++) { engine.step(1); each(); }
    expect(D, "missing debit after slap").toBeGreaterThan(first);
    expect(A, "missing dealer action after debit").toBeGreaterThan(D);
    expect(T, "no collection by the first matching hand action").toBeGreaterThan(A);
    expect(T, "collection must occur on the planned touch").toBe(touch);
    expect(L, "the collected stack did not land in Sal's pile").toBeGreaterThan(T);
    for (let i = 0; i < AFTER && !w.game.over; i++) { engine.step(1); each(); }
    const last = w.tick - 1;
    const g = (t: number) => at.get(t)!;
    console.log(`B9642 ${giver}: read t${first} to t${last} (hand ${handAtFine} to hand ${w.game.view!.handNumber}); debits ${debits.join(", ") || "none"}; takes ${takes.join("; ") || "none"}: ${taken.join(",")}; the game's total ${sum(g(D).game)}; ticks the total is off ${totalOff.length}; ticks off with the row counted ${off.length}${off.length ? `: ${off.join(" | ")}` : ""}; ticks off with the row NOT counted ${offBare.length}${offBare.length ? ` (t${offBare[0]} to t${offBare.at(-1)})` : ""}; ticks Vince, Donnie or the pot is off ${offOthers.length}`);
    for (const [name, t] of [["before", D - 1], ["debit", D], ["row", D + 1], ["before collection", T - 1], ["collection", T], ["received", L]] as const) console.log(`B9642 ${giver} ${name} t${t}: game ${g(t).game.join(" ")} | felt ${g(t).felt.join(" ")} | owed ${g(t).owed} [${g(t).rows}] | the dealer: ${g(t).act} | the stack: ${taken.map((id) => `${id} ${his.get(t)!.get(id)}`).join(", ")}`);

    // The night was not ended and was read to its end; one debit, the fine, and one take, said once.
    expect([w.game.over, last]).toEqual([false, L + AFTER]);
    expect(debits).toEqual([`t${D} ${N} to Sal fine`]);
    expect(takes).toEqual([`t${T} row 1 fine to Sal hand Sal fine spent ${D} left 0 things ${N}`]);
    expect(cues).toEqual([`t${T} money.fine ${taken[0]} on Sal`]);
    expect(taken.length).toBe(N);
    expect(set.shop.dispatchedEvents().filter(e => e.event === "temper.sal.3")).toMatchObject([
      { raisedTick: T, dispatchedTick: T, givenTick: T + 1, answerTo: { event: "hands.slap.sal", tick: first + 1 } },
    ]);
    // 1. THE TOTAL, on every tick.
    expect(totalOff, "ticks the felt's four seats and pot do not sum to the game's").toEqual([]);
    // 2. THE DEBIT AND THE CREDIT: one tick in the game; the felt as it was; no row; the stack where it lay.
    expect(g(D).game, "the game on the debit's tick").toEqual([g(D - 1).game[0]! - N, g(D - 1).game[1]! + N, ...g(D - 1).game.slice(2)]);
    expect([g(D).felt, g(D).owed, g(D).rows], "the felt on the debit's tick").toEqual([g(D - 1).felt, 0, ""]);
    expect(g(D - 1).felt, "the tick before the debit").toEqual(g(D - 1).game);
    expect([...his.get(D)!], "the player's stacks on the debit's tick").toEqual([...his.get(D - 1)!]);
    expect(off.map((x) => x.split(":")[0]), "ticks a seat or the pot is not the game's, the row counted").toEqual([`t${D}`]);
    expect(offOthers, "ticks Vince, Donnie or the pot is not the game's").toEqual([]);
    // 3. THE ROW, from the next tick to the tick before the collection: both sides closed, the stack the player's and lying.
    for (let t = D + 1; t < T; t++) {
      expect([t, g(t).rows, g(t).owed, g(t).toSal, g(t).felt.join()]).toEqual([t, `1 fine to Sal hand Sal stacks ${N} since ${D + 1} spent ${D}`, N, N, g(D - 1).felt.join()]);
      expect([t, ...taken.map((id) => his.get(t)!.get(id))]).toEqual([t, ...taken.map(() => "You table pile lies")]);
    }
    expect([...his.get(D + 1)!], "the player's stacks on the tick the row is written").toEqual([...his.get(D - 1)!]);
    // 4. THE COLLECTION: in the dealer's "take the money", begun on tick A; the owner changes on that tick and not again.
    expect([g(A - 1).act === "take the money", g(A).act, g(T).act, g(T).since], "the dealer's action").toEqual([false, "take the money", "take the money", g(A).since]);
    if (giver === "made up") expect(T).toBe(g(A).since + TOUCH);
    expect([g(T).felt, g(T).owed, g(T).rows], "the tick of the collection").toEqual([g(T).game, 0, ""]);
    expect(g(T).game).toEqual(g(D).game);
    for (let t = T; t < L; t++) expect([t, ...taken.map((id) => his.get(t)!.get(id))]).toEqual([t, ...taken.map(() => "Sal air pile way")]);
    // 5. RECEIVED: it lies in the dealer's pile; all five are the game's.
    expect(taken.map((id) => his.get(L)!.get(id)), "the stack on the tick it is received").toEqual(taken.map(() => "Sal table pile lies"));
    expect([g(L).felt, g(L).owed], "the tick it is received").toEqual([g(L).game, 0]);
    expect(g(L).game).toEqual(g(D).game);
    // 6. AFTER THE HANDOFF: the night goes on; nothing is off. (Asked above for every tick but the debit's; here the hands.)
    expect(off.filter((x) => Number(x.slice(1).split(":")[0]) > L)).toEqual([]);
    expect(w.game.view!.handNumber, "hands begun by the end of the reading").toBeGreaterThan(handAtFine + 1);
    // 7. RED CONTROL: without the row the felt is off from the debit to the tick before the collection, and nowhere else.
    expect(offBare).toEqual(Array.from({ length: T - D }, (_, k) => D + k));
  });
});
