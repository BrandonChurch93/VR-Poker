// THE ENGINE'S OWN PAYMENT OF THE PLAYER'S SEAT IS THE POT'S ON THE GAME'S OWN TICK (the lead's B9586, Dec 16, 2026:
// "the engine's autoplay payment at the player's seat must follow accepted cash on the same tick just as the
// keyboard. Tight guards as proposed, no second movement").
//
// MEASURED before, on 7187d58318 (the keyed payment mended, B9543): a capture night the engine plays alone
// (startNight, autoplay: the film's own road, and awardride's), night.first of seed 3, 40,000 ticks. On each of the
// 18 ticks the game took a payment the engine made for the player's seat, the table still had the stacks his:
//   t3726 table You 20 pot 3, game 19 and 4 ... t29797 (a roll broken for it) table 6 and 7, game 4 and 9 ...
// and on no other tick. On 29797 the roll's change was therefore made in things a tick after the dealer began
// "break a roll" (men_builder's row of awardride seed 3, the pot's part let go through the player's).
//
// WHAT IS HELD HERE
//   1. The night the engine plays: the table's count of the player's money and of the pot is the game's at the
//      end of every tick. Red before on the 18 ticks.
//   2. No second movement, nothing moved in time: each payment's stacks begin their ways and lie in the pot on the
//      ticks they did. The calendar below was MEASURED ON THE BASE, before the mend, and is the same after.
//      (Laid side by side, base night and mended night, a line a tick of every slice of the world: the men, the
//      talk, the sound, the hands, the shop, the room, the game and what the things said happened are the same on
//      all 40,000 ticks; the things differ on the 18 payment ticks alone, in whose the stacks are and the way
//      written on them; on 29797 the roll's five change stacks are there one tick sooner, where they were made.)
//   3. On the tick of the roll broken for a bet of 2 (29797) the roll's five change stacks lie in things at the end
//      of the game's own tick with their stamps, four for his pile and one the pot's (his one loose stack is the
//      other): what the dealer's step of that tick can read. Before: none of them until the tick after.
//   4. What must not go this road does not (CONSTRUCTED on the real world after the real ante, the system stepped by
//      hand): a roll break with no payment; a refusal; a payment of FEWER stacks than the push; a second move beside
//      it; no push; an offer of his lying past the line; a stack of an offer unsettled; another man's happening
//      first. And the same world with nothing in the way does go, and so does a payment of MORE than the push
//      (the engine's short push the game kept: seed 3 tick 36554, a push of 1 and a call of 2). Controls red before.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Ctx, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { showsSystem } from "../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { pastTheLine } from "../src/scenes/table/queries";

const SEED = 3;
const TICKS = 40_000;
const night = () => {
  const engine = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never).engine;
  const w = engine.world as World;
  const counts = () => ({
    table: [worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))],
    game: [w.game.view!.seats.You.stacks, w.game.view!.potStacks],
  });
  return { engine, w, counts };
};
const paidByYou = (e: GameEvent): boolean => (e.kind === "ante_paid" || e.kind === "move") && e.seat === "You" && e.stacks > 0;

// MEASURED ON THE BASE 7187d58318, before the mend:
// [the tick the game took the payment, its stacks, the tick their ways begin, the tick the last of them lies in the pot]
const CALENDAR: readonly (readonly [number, number, number, number])[] = [
  [3726, 1, 3726, 3759],
  [7863, 1, 7863, 7896],
  [11813, 1, 11813, 11846],
  [12750, 1, 12750, 12781],
  [16603, 1, 16603, 16636],
  [17663, 1, 17663, 17694],
  [18535, 1, 18535, 18566],
  [20082, 2, 20082, 20118],
  [20734, 2, 20734, 20768],
  [22328, 1, 22328, 22361],
  [26829, 1, 26829, 26862],
  [28136, 1, 28136, 28181],
  [29797, 2, 29797, 30033],
  [32348, 1, 32348, 32381],
  [34866, 1, 34866, 34898],
  [36554, 2, 36554, 36588],
  [37957, 1, 37957, 37990],
  [39832, 1, 39832, 39863],
];
const ROLL_TICK = 29797;

describe("the engine's own payment of the player's seat (B9586)", () => {
  it("the night the engine plays: the table's count is the game's on every tick, and no way or landing moved", () => {
    const { engine, w, counts } = night();
    expect(w.hands.autoplay).toBe(true);
    const off: string[] = [];
    const paid: { tick: number; stacks: number; ids: string[]; his: Set<string>; all: Set<string>; begun: number; lies: number }[] = [];
    // (the lead's B9599: what a payment is MORE than its push by is the game's own count, on the tick before, of
    // stacks past the line it kept of a push too short. The table has no copy of that count on the game's tick:
    // `world.game.view` is made again after the move and says 0 by then, so it is held here, from outside.)
    const more: string[] = [];
    const notTheCredit: string[] = [];
    let change: string[] = [];
    for (let i = 0; i < TICKS && !w.game.over; i++) {
      // (his before the step, whatever seat's name is on the stack: he pays with what he has won too)
      const his = new Set(moneyOf(w.things, "You").map((t) => t.id));
      const all = new Set(w.things.list.map((t) => t.id));
      const credit = w.game.view?.player.stacksPastTheLine ?? 0;
      engine.step(1);
      const c = counts();
      if (c.table[0] !== c.game[0] || c.table[1] !== c.game[1]) off.push(`t${w.tick} table You ${c.table[0]} pot ${c.table[1]}, game ${c.game[0]} and ${c.game[1]}`);
      const last = paid[paid.length - 1];
      if (last && last.tick === w.tick - 1) {
        // the tick after the game's: the payment's stacks are the pot's by now on either base
        // (and the stacks of a roll broken for it, made on the payment's tick as the pot's)
        last.ids = w.things.list.filter((t) => t.data.spot === "pot" && (last.his.has(t.id) || (!last.all.has(t.id) && t.id.startsWith("stack.You.")))).map((t) => t.id);
        last.begun = Math.min(...last.ids.map((id) => Number(w.things.list.find((t) => t.id === id)!.data.pathT0)));
      }
      for (const row of paid) {
        if (row.lies >= 0 || row.tick >= w.tick) continue;
        if (row.ids.length > 0 && row.ids.every((id) => w.things.list.find((t) => t.id === id)?.data.path !== true)) row.lies = w.tick;
      }
      const pay = w.game.happenings.find(paidByYou);
      if (pay && w.hands.moves.some((m) => m.do === "push_stacks")) paid.push({ tick: w.tick, stacks: (pay as { stacks: number }).stacks, ids: [], his, all, begun: -1, lies: -1 });
      const pushed = w.hands.moves.find((m) => m.do === "push_stacks");
      if (pay && pushed && pushed.do === "push_stacks") {
        const over = (pay as { stacks: number }).stacks - pushed.stacks;
        const row = `t${w.tick} push ${pushed.stacks}, paid ${(pay as { stacks: number }).stacks}, kept past the line the tick before ${credit}, after ${w.game.view!.player.stacksPastTheLine}`;
        if (over !== 0) more.push(row);
        if (over !== credit) notTheCredit.push(row);
      }
      if (w.tick === ROLL_TICK) {
        change = w.things.list
          .filter((t) => t.kind === "stack" && t.data.mvKind === "change_out" && Number(t.data.mvFirst) === ROLL_TICK)
          .map((t) => `${t.id.replace("stack.", "")} ${t.data.mvNth}/${t.data.mvOf} ${t.data.spot}`);
      }
    }
    const calendar = paid.map((r) => [r.tick, r.ids.length, r.begun, r.lies]);
    console.log(`B9586 night: ${w.tick} ticks; payments the engine made for him ${paid.length}; ticks off ${off.length}${off.length ? ":\n" + off.join("\n") : ""}`);
    console.log(`B9586 calendar ${JSON.stringify(calendar)}`);
    console.log(`B9586 the roll's change in things at the end of tick ${ROLL_TICK}: ${change.join(", ") || "NONE"}`);
    console.log(`B9599 payments of another count than their push ${more.length}: ${more.join("; ") || "none"}; of all ${paid.length}, those whose difference is not the game's stacks past the line of the tick before: ${notTheCredit.length}`);
    expect(more.length, "payments of more than their push on this night").toBe(1);
    expect(notTheCredit, "a payment is more than its push by just what the game kept past the line, and by nothing else").toEqual([]);
    expect(paid.length).toBe(18);
    expect(paid.map((r) => r.stacks)).toEqual(paid.map((r) => r.ids.length));
    expect(calendar).toEqual(CALENDAR);
    expect(change.length, "the roll's change stacks in things on the game's own tick").toBe(5);
    expect(change.filter((x) => x.endsWith(" pot")).length, "of them the pot's (a bet of 2: one loose stack of his and one of the change)").toBe(1);
    expect(off).toEqual([]);
  }, 900_000);

  it("what is not his payment on its own is not shown on the game's tick; the same world with nothing in the way is", () => {
    const { engine, w, counts } = night();
    for (let i = 0; i < 12000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "ante"); i++) engine.step(1);
    expect(w.game.pending?.what).toBe("ante");
    // (on past the engine's own ante, to the first tick with nothing of the game shown early and waiting to be said)
    for (let i = 0; i < 600 && !w.game.happenings.some(paidByYou); i++) engine.step(1);
    for (let i = 0; i < 600 && ((w.things.shownEarly?.n ?? 0) > 0 || w.game.happenings.length > 0); i++) engine.step(1);
    expect(w.things.shownEarly?.n ?? 0).toBe(0);
    expect(w.game.happenings.length).toBe(0);
    expect(pastTheLine(w.things, "You").stacks).toBe(0);
    const tick = w.tick;
    const ctx = engine.ctx as Ctx;
    const at = { tick, hand: w.game.view!.handNumber };
    const ante = (stacks: number): GameEvent => ({ ...at, kind: "ante_paid", seat: "You", stacks, dollars: stacks * config.game.stackValue, allIn: false });
    const nudge: GameEvent = { ...at, kind: "nudge_due", about: "ante", which: 1, seconds: 1 };
    const broken: GameEvent = { ...at, kind: "roll_broken", rollsLeft: 0, looseStacks: 5 };
    const refused = { ...at, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "" } as GameEvent;
    const push = (stacks: number) => ({ do: "push_stacks" as const, stacks });
    const r = w.hands.more.reader;
    const state = () => JSON.stringify([w.things.list.map((t) => [t.id, t.owner, t.where, t.p, t.data]), w.things.happened]);
    const was = state();
    const kept = { moves: w.hands.moves, happenings: w.game.happenings, unsettled: r.unsettledStacks };
    const tried = (name: string, moves: World["hands"]["moves"], happenings: GameEvent[], want: number, more?: () => () => void): [string, number] => {
      const undo = more?.();
      w.hands.moves = moves;
      w.game.happenings = happenings;
      showsSystem.step(w, stillInputs(tick, config), tick, ctx);
      const n = w.things.shownEarly?.n ?? 0;
      undo?.();
      expect(n, name).toBe(want);
      return [name, n];
    };
    const offer = moneyOf(w.things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!;
    const lay = () => {
      const p: [number, number, number] = [offer.p[0], offer.p[1], offer.p[2]];
      offer.p[0] = 0.02;
      offer.p[2] = 0.05;
      expect(pastTheLine(w.things, "You").stacks).toBe(1);
      return () => {
        offer.p[0] = p[0];
        offer.p[2] = p[2];
      };
    };
    const rows = [
      tried("a roll break and no payment", [push(1)], [broken], 0),
      tried("a refusal", [push(1)], [refused], 0),
      tried("a payment of fewer stacks than the push", [push(2)], [ante(1)], 0),
      tried("a second move beside the push", [push(1), { do: "leave" }], [ante(1)], 0),
      tried("no push among the moves", [], [ante(1)], 0),
      tried("an offer of his lying past the line", [push(1)], [ante(1)], 0, lay),
      tried("a stack of an offer still unsettled", [push(1)], [ante(1)], 0, () => {
        r.unsettledStacks = 1;
        return () => {
          if (kept.unsettled === undefined) delete r.unsettledStacks;
          else r.unsettledStacks = kept.unsettled;
        };
      }),
      tried("another man's happening before it", [push(1)], [{ ...at, kind: "turn_started", seat: "Vince" } as GameEvent, ante(1)], 0),
      tried("the engine not playing, and no key", [push(1)], [ante(1)], 0, () => {
        w.hands.autoplay = false;
        return () => {
          w.hands.autoplay = true;
        };
      }),
    ];
    console.log(`B9586 kept off the road: ${rows.map(([name, n]) => `${name} ${n}`).join("; ")}`);
    expect(state()).toBe(was);
    // The controls: the same world, a notice and then the payment of the push; and a payment of more than the push.
    const before = counts();
    const [, n] = tried("the control", [push(1)], [nudge, ante(1)], 2);
    console.log(`B9586 the control: shown ${n} as of tick ${w.things.shownEarly?.tick}, the table's You ${before.table[0]} to ${counts().table[0]}, pot ${before.table[1]} to ${counts().table[1]}`);
    expect(w.things.shownEarly?.tick).toBe(tick + 1);
    expect(counts().table).toEqual([before.table[0]! - 1, before.table[1]! + 1]);
    w.things.shownEarly = undefined;
    const [, more] = tried("the control: a short push the game kept, paid with this one", [push(1)], [ante(2)], 1);
    console.log(`B9586 the control of more: shown ${more}, the table's You ${counts().table[0]}, pot ${counts().table[1]}`);
    expect(counts().table).toEqual([before.table[0]! - 3, before.table[1]! + 3]);
    w.hands.moves = kept.moves;
    w.game.happenings = kept.happenings;
  }, 120_000);
});
