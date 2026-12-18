// A MAN'S TOP-UP, A NOTICE, HIS OWN PAYMENT: THE ROAD AND WHAT IS KEPT OFF IT (the lead's B10970 and B10991, Dec 17,
// 2026: "Proceed on that narrow basis, including rejecting a second transfer elsewhere, wrong person, player money,
// intervening state events, and a second man_tops_up"). src/scenes/table/index.ts, `topUpThenPaid`.
//
// CONSTRUCTED, as tests/table.noticed-push.test.ts does it: the real world of the engine's night after the first
// ante, the table's second system stepped by hand with a list written here. Each list is asked what the system
// shows on the game's own tick (`shownEarly.n`) and what the table then counts.
//   KEPT OFF: the head goes its old road (the top-up alone: 1 shown, his money the top-up's stacks more, the pot
//   and every other seat as they were).
//   THE HEAD'S OLD ROAD, as it was: his payment next after the top-up; a push, a notice, a push; the player's own
//   accepted payment after a notice (the player's road).
//   THE ROAD, asked last (red before the mend): the top-up, the notices and his payment shown; his money the
//   top-up's stacks more and his payment less, the pot his payment more; the turn after it not shown early.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Ctx, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { showsSystem } from "../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

const SEED = 3;
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const UP = 20;

describe("a man's top-up, a notice, his own payment (B10970)", () => {
  it("only one top-up, notices, that man's own payment and no other money of the tick is shown on the game's tick; everything else as it was", () => {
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
    const up = (man: string) => ({ ...at, kind: "man_tops_up", man, dollars: UP * config.game.stackValue, firstTonight: false }) as unknown as GameEvent;
    const line = { ...at, kind: "line_said", who: "Sal", id: "D2.83", words: "" } as unknown as GameEvent;
    const nudge = { ...at, kind: "nudge_due", about: "ante", which: 1, seconds: 1 } as unknown as GameEvent;
    const thing = { ...at, kind: "thing_done", name: "buy.lighter", man: null } as unknown as GameEvent;
    const broken = { ...at, kind: "roll_broken", rollsLeft: 0, looseStacks: 5 } as unknown as GameEvent;
    const spent = { ...at, kind: "money_spent", to: "house", stacks: 1, dollars: config.game.stackValue, what: "lighter" } as unknown as GameEvent;
    const turn = (seat: string) => ({ ...at, kind: "turn_started", seat, round, toCallStacks: 0, toCallDollars: 0, mayCheck: true, mayBet: true }) as unknown as GameEvent;
    const deal = { ...at, kind: "deal_started" } as unknown as GameEvent;
    const potPushed = { ...at, kind: "pot_pushed", to: ["Vince"] } as unknown as GameEvent;
    const refused = { ...at, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "" } as unknown as GameEvent;
    const anteOf = (seat: string, stacks: number) => ({ ...at, kind: "ante_paid", seat, stacks, dollars: stacks * config.game.stackValue, allIn: false }) as unknown as GameEvent;
    const counts = (): number[] => [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
    const kept = { moves: w.hands.moves, happenings: w.game.happenings };
    const rows: string[] = [];
    /** `list` shown by the second system: `want` things shown early, the table's counts changed by `delta` (You, Sal, Vince, Donnie, the pot). */
    const tried = (name: string, list: GameEvent[], want: number, delta: number[], moves: World["hands"]["moves"] = []): void => {
      w.things.shownEarly = undefined;
      w.hands.moves = moves;
      w.game.happenings = list;
      const c0 = counts(), happened = w.things.happened.length;
      showsSystem.step(w, stillInputs(tick, config), tick, ctx);
      const early = (w.things as { shownEarly?: { tick: number; n: number } }).shownEarly;
      const n = early?.n ?? 0;
      rows.push(`${name}: shown ${n}, counts ${counts().map((x, i) => x - c0[i]!).join(" ")}`);
      expect(n, name).toBe(want);
      expect(counts().map((x, i) => x - c0[i]!), name).toEqual(delta);
      // What it made happen is kept for the table's next step and said on no list now.
      expect(early?.tick, name).toBe(tick + 1);
      expect(w.things.happened.length, name).toBe(happened);
    };
    const raise = move("Sal", "raise", 6);
    const ALONE = [0, UP, 0, 0, 0];
    // KEPT OFF THE ROAD: the top-up alone, as it was.
    tried("a top-up and a notice, no payment", [up("Sal"), line], 1, ALONE);
    tried("a top-up, a notice, a turn", [up("Sal"), line, turn("Sal")], 1, ALONE);
    tried("WRONG PERSON: another man's payment after the notice", [up("Sal"), line, move("Vince", "call", 2)], 1, ALONE);
    tried("PLAYER MONEY: the player's payment after his", [up("Sal"), line, raise, anteOf("You", 1)], 1, ALONE, [{ do: "push_stacks", stacks: 1 }]);
    tried("STATE BETWEEN: a turn begun before his payment", [up("Sal"), line, turn("Sal"), raise], 1, ALONE);
    tried("STATE BETWEEN: a deal begun before his payment", [up("Sal"), line, deal, raise], 1, ALONE);
    tried("STATE BETWEEN: a roll broken before his payment", [up("Sal"), line, broken, raise], 1, ALONE);
    tried("STATE BETWEEN: money spent before his payment", [up("Sal"), line, spent, raise], 1, ALONE);
    tried("A SECOND TRANSFER: a second man's push after his", [up("Sal"), line, raise, move("Vince", "call", 6)], 1, ALONE);
    tried("A SECOND TRANSFER: a second man's push after his, behind a notice", [up("Sal"), line, raise, nudge, move("Vince", "call", 6)], 1, ALONE);
    tried("A SECOND TRANSFER: a pot pushed after his", [up("Sal"), line, raise, potPushed], 1, ALONE);
    tried("A SECOND TRANSFER: a roll broken after his", [up("Sal"), line, raise, broken], 1, ALONE);
    tried("A SECOND TRANSFER: a refusal after his", [up("Sal"), line, raise, refused], 1, ALONE);
    tried("A SECOND TOP-UP: of another man, after his payment", [up("Sal"), line, raise, up("Donnie")], 1, ALONE);
    tried("A SECOND TOP-UP: his own again, after the notice", [up("Sal"), line, up("Sal"), raise], 1, ALONE);
    tried("A SECOND TOP-UP: two at the head, then a notice and the second man's payment", [up("Sal"), up("Donnie"), line, move("Donnie", "call", 4)], 2, [0, UP, 0, UP, 0]);
    tried("a fold where his payment would be", [up("Sal"), line, move("Sal", "fold", 0)], 1, ALONE);
    tried("a check where his payment would be", [up("Sal"), line, move("Sal", "check", 0)], 1, ALONE);
    console.log(`B10970 kept off the road:\n${rows.splice(0).join("\n")}`);
    // THE HEAD'S OLD ROAD, as it was (the same before the mend).
    tried("as it was: a top-up and his payment next", [up("Sal"), raise, turn("Vince")], 2, [0, UP - 6, 0, 0, 6]);
    tried("as it was: a push, a notice, a push", [move("Vince", "call", 1), thing, move("Sal", "call", 1)], 1, [0, 0, -1, 0, 1]);
    tried("as it was: a payment, then a top-up of another, a line, his payment", [move("Vince", "call", 1), up("Sal"), line, raise], 2, [0, UP, -1, 0, 1]);
    tried("as it was: a top-up, a notice, the player's own payment the engine made (the player's road, B9586)", [up("Sal"), line, anteOf("You", 1)], 3, [-1, UP, 0, 0, 1], [{ do: "push_stacks", stacks: 1 }]);
    console.log(`B10970 the head's old road:\n${rows.splice(0).join("\n")}`);
    // THE ROAD (red before the mend: 1 shown, his money 20 more, the pot as it was).
    tried("THE ROAD: a top-up, a line, his raise, a turn", [up("Sal"), line, raise, turn("Vince")], 3, [0, UP - 6, 0, 0, 6]);
    tried("THE ROAD: a top-up, two notices, his call, a turn and a check of another seat", [up("Donnie"), line, thing, move("Donnie", "call", 4), turn("Sal"), move("Sal", "check", 0)], 4, [0, 0, 0, UP - 4, 4]);
    tried("THE ROAD: a top-up, a line, his ante", [up("Vince"), line, anteOf("Vince", 1)], 3, [0, 0, UP - 1, 0, 1]);
    console.log(`B10970 the road:\n${rows.splice(0).join("\n")}`);
    w.things.shownEarly = undefined;
    w.hands.moves = kept.moves;
    w.game.happenings = kept.happenings;
  }, 120_000);
});
