// A NOTICE BEFORE ONE MAN'S PUSH DOES NOT HOLD HIS PUSH BACK A TICK (the lead's B9614, Dec 16, 2026: "implement the
// narrow fix to let pure notices before a single man's push pass. Explicitly exclude changes to
// ownership/card/stack/game state and competing moves; prove the seed 3 LATEBUY t11124 case and a blocking
// counterexample").
//
// MEASURED before, on 0c2ddfacda (tests head 8a169ada36): the engine's night of seed 3 with a lighter bought late
// in a played hand (awardride's LATEBUY: the press `shop.buy:lighter` 30 ticks after the game says the last bets of
// a hand from the second on are begun). On tick 11124 the game said "thing_done" (the shop's list buying it), then
// Vince's call of 2, then Sal's turn; the table's road for a man's push takes only the head of the tick's list, and
// the head was the notice: for that tick the table had Vince 14 and the pot 9, the game 12 and 11.
//
// WHAT IS HELD HERE
//   1. That night, read to tick 11,400 (ticks named as awardride names them: the tick stepped): the table's count
//      of every seat and of the pot is the game's at the end of every tick but ONE, which is not this road's and is
//      named: tick 10592, the buy's own money ("money_spent 1": the table writes its row owed a tick after; from
//      then on the player's count is read less what the felt still owes, as awardride reads it). Red before on 11124.
//   2. Nothing moved in time: the two stacks of Vince's call have the same tick written on their ways and lie in
//      the pot on the tick they did. MEASURED ON THE BASE, before the mend, and the same after.
//   3. What must not go this road does not (CONSTRUCTED on the real world of the engine's night after the first
//      ante, the system stepped by hand): a notice alone; a roll broken, money spent, a turn or a deal before the
//      push; a second man's push after it, also behind a notice; a payment of the player's after it; a pot pushed, a
//      roll broken or a refusal after it; a fold or a check for the push. The world is the same after all of them.
//      And the same world with a notice and one push does go (the control: red before), also with a turn and a
//      check of another seat after it, which are not shown early. The head's old road is as it was (two pushes at
//      the head: both; a push, a notice, a push: the first).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { stillInputs, type Ctx, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { showsSystem } from "../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";
import { landingWitness } from "./table.landing.witness";

const SEED = 3;
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const counts = (w: World) => ({
  table: [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))],
  game: [...SEATS.map((s) => w.game.view!.seats[s].stacks), w.game.view!.potStacks],
});
const said = (w: World) => (w.game.happenings as { kind: string; seat?: string; move?: string; stacks?: number }[]).map((h) => `${h.kind}${h.seat ? " " + h.seat : ""}${h.move ? " " + h.move : ""}${h.stacks !== undefined ? " " + h.stacks : ""}`).join(", ");

// MEASURED ON THE BASE 0c2ddfacda, before the mend:
// [the tick the game took Vince's call after the notice, its stacks, the tick written on their ways as begun, the tick the last lies in the pot]
const CALL: readonly [number, number, number, number] = [11124, 2, 11125, 11158];
const BUY_TICK = 10592;

describe("a notice before one man's push (B9614)", () => {
  it("the engine's night with a lighter bought late: the table's count is the game's on every tick but the buy's own, and no way or landing moved", async () => {
    // (the sound's list read, the men seated as on the page and Sal's own giver registered, as awardride has them:
    // its night, its ticks)
    await readTheList();
    const seated = await seatThree("rough");
    const offSal = registerSalHandSteps(seated.men.Sal as never, config);
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never);
    const presses: string[] = [];
    const still = scriptedSource([], config);
    night.setSource({ name: "scripted", at: (tick, w) => { const inputs = still.at(tick, w); inputs.presses.push(...presses.splice(0)); return inputs; } });
    const engine = night.engine;
    const w = engine.world as World;
    const off: string[] = [];
    const spentOn: number[] = [];
    const witness = landingWitness();
    let due = -1, pressed = -1;
    let call: { tick: number; stacks: number; his: Set<string>; ids: string[]; begun: number; lies: number } | null = null;
    for (let i = 0; i < 11_400 && !w.game.over; i++) {
      const his = new Set(moneyOf(w.things, "Vince").map((t) => t.id));
      engine.step(1);
      const tick = w.tick - 1;
      const hs = w.game.happenings as { kind: string; round?: string; seat?: string; move?: string; stacks?: number }[];
      // (awardride's LATEBUY, its rule and its numbers: the last bets of a hand from the second on, 30 ticks held)
      if (pressed < 0) {
        if (hs.some((h) => h.kind === "betting_round_started" && h.round === "after_draw") && w.game.view!.handNumber >= 2) due = tick + 30;
        if (due === tick && String(w.game.view!.round) === "after_draw") { presses.push("shop.buy:lighter"); pressed = tick + 1; }
      }
      const c = counts(w);
      c.table[0] = c.table[0]! - owedStacksOf(w.things);
      if (c.table.join() !== c.game.join()) off.push(`t${tick}: table ${c.table.join(" ")}, game ${c.game.join(" ")} (You less what is owed, Sal, Vince, Donnie, the pot); the game said ${said(w)}`);
      if (call && call.tick === tick - 1) {
        call.ids = w.things.list.filter((t) => t.data.spot === "pot" && call!.his.has(t.id)).map((t) => t.id);
        call.begun = Math.min(...call.ids.map((id) => Number(w.things.list.find((t) => t.id === id)!.data.pathT0)));
      }
      if (call) witness.see(w.things.list, call.ids, tick);
      if (call && call.lies < 0 && call.tick < tick && call.ids.length > 0 && call.ids.every((id) => w.things.list.find((t) => t.id === id)?.data.path !== true)) call.lies = tick;
      if (hs.some((h) => h.kind === "money_spent")) spentOn.push(tick);
      const k = hs.findIndex((h) => h.kind === "move" && h.seat !== "You" && (h.stacks ?? 0) > 0);
      if (!call && pressed > 0 && k > 0 && hs.slice(0, k).every((h) => h.kind === "thing_done")) call = { tick, stacks: hs[k]!.stacks!, his, ids: [], begun: -1, lies: -1 };
    }
    offSal();
    console.log(`B9614 night: ${w.tick} ticks, the lighter pressed on tick ${pressed}; ticks off ${off.length}${off.length ? ":\n" + off.join("\n") : ""}`);
    console.log(`B9614 the call after the notice: ${JSON.stringify(call && [call.tick, call.ids.length, call.begun, call.lies])} (${call?.ids.join(", ")})`);
    expect(pressed).toBeGreaterThan(0);
    // TIED TO EACH PAYMENT'S OWN EVENT (the lead's B11033 and B11068, Dec 17, 2026: "Do not move magic stamps, use
    // the observed event, same route and landing intervals"; "not accepting any travel time"). The tick the game
    // says a payment on is the night's clock, which a line or a shuffle elsewhere moves; what is this road's is
    // asked of the payment's own event: its stacks, the ticks from the game's tick to its way's first, and its
    // way's length to the tick all of them lie. The calendar above is not changed and no way's length is let go.
    expect(call && [call.ids.length, call.begun - call.tick, call.lies - call.begun]).toEqual([CALL[1], CALL[2] - CALL[0], CALL[3] - CALL[2]]);
    expect(call!.stacks).toBe(CALL[1]);
    // EACH STACK, BY ITS ID (the lead's B11068 and B11091: "each id, count, landing, no late or detached contact";
    // "Report timings for the actual action and each way rather than bless a new literal"). The rows are said, not
    // held to a number; what is held is that each stack of each payment went a way, lay on its own way's end, on
    // the table as the pot's, in no hand, and no way of a hand's piece began more than a step before its action.
    console.log(`B11091 the call after the notice, ${call!.ids.length} stack(s), from its own tick:\n  ${witness.rows(call!.ids, call!.tick).join("\n  ")}`);
    expect(witness.faults(call!.ids), "stacks of the call gone, late, early, detached, in a hand or before their action").toEqual([]);
    expect(off.map((x) => x.split(":")[0]), "ticks off: only the buy's own money, which is not this road's").toEqual(spentOn.map((t) => `t${t}`));
    expect(spentOn.length, `ticks the game said money spent on (the buy; ${BUY_TICK} when measured)`).toBe(1);
    expect(off[0]).toContain("money_spent");
  }, 900_000);

  it("what is not a notice and then one man's push is not shown on the game's tick; the same world with them is", () => {
    const engine = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never).engine;
    const w = engine.world as World;
    const paidByYou = (e: GameEvent): boolean => (e.kind === "ante_paid" || e.kind === "move") && e.seat === "You" && e.stacks > 0;
    for (let i = 0; i < 12000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "ante"); i++) engine.step(1);
    for (let i = 0; i < 600 && !w.game.happenings.some(paidByYou); i++) engine.step(1);
    for (let i = 0; i < 600 && ((w.things.shownEarly?.n ?? 0) > 0 || w.game.happenings.length > 0); i++) engine.step(1);
    expect(w.things.shownEarly?.n ?? 0).toBe(0);
    expect(w.game.happenings.length).toBe(0);
    const tick = w.tick;
    const ctx = engine.ctx as Ctx;
    const at = { tick, hand: w.game.view!.handNumber };
    const round = w.game.view!.round ?? "before_draw";
    const move = (seat: string, kind: string, stacks: number) => ({ ...at, kind: "move", seat, round, move: kind, stacks, dollars: stacks * config.game.stackValue, lastRaiseAllowed: false, allIn: false, raisedWhose: null, foldedWhenCheckWasFree: false }) as unknown as GameEvent;
    const thing = { ...at, kind: "thing_done", name: "buy.lighter", man: null } as unknown as GameEvent;
    const nudge = { ...at, kind: "nudge_due", about: "ante", which: 1, seconds: 1 } as unknown as GameEvent;
    const broken = { ...at, kind: "roll_broken", rollsLeft: 0, looseStacks: 5 } as unknown as GameEvent;
    const spent = { ...at, kind: "money_spent", to: "house", stacks: 1, dollars: config.game.stackValue, what: "lighter" } as unknown as GameEvent;
    const turn = (seat: string) => ({ ...at, kind: "turn_started", seat, round, toCallStacks: 0, toCallDollars: 0, mayCheck: true, mayBet: true }) as unknown as GameEvent;
    const deal = { ...at, kind: "deal_started" } as unknown as GameEvent;
    const potPushed = { ...at, kind: "pot_pushed", to: ["Vince"] } as unknown as GameEvent;
    const refused = { ...at, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "" } as unknown as GameEvent;
    const ante = (stacks: number) => ({ ...at, kind: "ante_paid", seat: "You", stacks, dollars: stacks * config.game.stackValue, allIn: false }) as unknown as GameEvent;
    const state = () => JSON.stringify([w.things.list.map((t) => [t.id, t.owner, t.where, t.p, t.data]), w.things.happened]);
    const was = state();
    const kept = { moves: w.hands.moves, happenings: w.game.happenings };
    const tried = (name: string, happenings: GameEvent[], want: number, moves: World["hands"]["moves"] = []): [string, number] => {
      w.hands.moves = moves;
      w.game.happenings = happenings;
      showsSystem.step(w, stillInputs(tick, config), tick, ctx);
      const n = w.things.shownEarly?.n ?? 0;
      expect(n, name).toBe(want);
      return [name, n];
    };
    const call = move("Vince", "call", 2);
    const rows = [
      tried("a notice and no push", [thing], 0),
      tried("a roll broken before the push", [thing, broken, call], 0),
      tried("money spent before the push", [thing, spent, call], 0),
      tried("a turn begun before the push", [thing, turn("Vince"), call], 0),
      tried("a deal begun before the push", [thing, deal, call], 0),
      tried("a second man's push after it", [thing, call, move("Sal", "call", 2)], 0),
      tried("a second man's push after it, behind a notice", [thing, call, nudge, move("Sal", "call", 2)], 0),
      tried("a payment of the player's after it", [thing, call, ante(1)], 0, [{ do: "push_stacks", stacks: 1 }]),
      tried("a pot pushed after it", [thing, call, potPushed], 0),
      tried("a roll broken after it", [thing, call, broken], 0),
      tried("a refusal after it", [thing, call, refused], 0),
      tried("a fold where the push would be", [thing, move("Vince", "fold", 0)], 0),
      tried("a check where the push would be", [thing, move("Vince", "check", 0)], 0),
    ];
    console.log(`B9614 kept off the road: ${rows.map(([name, n]) => `${name} ${n}`).join("; ")}`);
    expect(state()).toBe(was);
    // The controls, the same world.
    const say = () => { const c = counts(w).table; return `Vince ${c[2]}, Sal ${c[1]}, the pot ${c[4]}`; };
    const c0 = counts(w).table;
    const [, a] = tried("the control: a notice and one push", [thing, call], 2);
    console.log(`B9614 the control: shown ${a} as of tick ${w.things.shownEarly?.tick}; before Vince ${c0[2]}, Sal ${c0[1]}, the pot ${c0[4]}; after ${say()}`);
    expect(w.things.shownEarly?.tick).toBe(tick + 1);
    expect(counts(w).table).toEqual([c0[0], c0[1], c0[2]! - 2, c0[3], c0[4]! + 2]);
    w.things.shownEarly = undefined;
    const [, b] = tried("the control: two notices, one push, then a turn and a check of another seat", [nudge, thing, move("Vince", "call", 1), turn("Sal"), move("Sal", "check", 0)], 3);
    console.log(`B9614 the control with a turn and a check after: shown ${b}; ${say()}`);
    expect(counts(w).table).toEqual([c0[0], c0[1], c0[2]! - 3, c0[3], c0[4]! + 3]);
    // The head's old road, as it was (the same on the base).
    w.things.shownEarly = undefined;
    const [, c] = tried("as it was: two pushes at the head", [move("Vince", "call", 1), move("Sal", "call", 1)], 2);
    w.things.shownEarly = undefined;
    const [, d] = tried("as it was: a push, a notice, a push", [move("Vince", "call", 1), thing, move("Sal", "call", 1)], 1);
    console.log(`B9614 the head's old road: two pushes shown ${c}; a push, a notice, a push shown ${d}; ${say()}`);
    expect(counts(w).table).toEqual([c0[0], c0[1]! - 1, c0[2]! - 5, c0[3], c0[4]! + 6]);
    w.hands.moves = kept.moves;
    w.game.happenings = kept.happenings;
  }, 120_000);
});
