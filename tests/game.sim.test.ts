// The gate of Phase 1 (kit/08-BUILD-ORDER.md): 10,000 simulated hands with legal and illegal moves,
// in which no illegal move is accepted and no hand fails to finish, and money that is never made or
// lost except where the rules say, checked after every action of every hand.
// The player here is a storm: on every step he may try anything, in turn and out of turn. Three
// separate things watch him:
//   1. expected(): this file's own reading of kit/02-SUBJECT.md, How the player makes a move. It says,
//      before each try, whether the try must count and as what; the game must agree every time.
//   2. the Referee (src/game/referee.ts): follows the happenings alone and writes down every one the
//      rules do not allow, and keeps its own count of the money.
//   3. a plain sum of every seat's money and the middle, taken from the table view after every happening.
// No test here waits on wall time: the test steps the tick itself.
import { describe, expect, it } from "vitest";
import { createRandom, type Stream } from "../src/core/random";
import { Game, type PlayerInput, type Step } from "../src/game/game";
import { Referee } from "../src/game/referee";
import { gameNumbers } from "../src/game/numbers";
import type { GameEvent, ManName, TableView } from "../src/game/events";

const n = gameNumbers();
const MEN: ManName[] = ["Donnie", "Vince", "Sal"];

/** What the rules say a try of the player's must come to, read from the table as it is before the try. */
const expected = (v: TableView, step: Step | null, input: PlayerInput, showedAfterWin: boolean): string => {
  const you = v.seats.You;
  const money = you.stacks;
  switch (input.do) {
    case "leave":
      return "left";
    case "thing":
      return "thing";
    case "pour_for":
      return "poured";
    case "show_cards_to":
      return you.inHand && you.cards.length === 5 ? "seen" : "refused not_now";
    case "spend":
      return input.stacks >= 1 && input.stacks <= money ? "spent" : "refused not_now";
    case "stake_keys":
      return v.stage === "keys_offer" ? "staked" : money > 0 ? "refused not_out_of_money" : "refused not_now";
    default:
      break;
  }
  const mine = step?.actor === "You";
  if (v.stage === "ante") {
    if (input.do !== "push_stacks" || !mine || step?.what !== "ante") {
      // Before his own ante is asked for (the men pay first in this program) a push still counts as the ante.
      if (input.do === "push_stacks" && !you.inHand && !v.keysHand) return Math.min(v.player.stacksPastTheLine + input.stacks, money) >= Math.min(n.anteStacks, money) ? "ante" : "refused too_few";
      return "refused not_now";
    }
    return Math.min(v.player.stacksPastTheLine + input.stacks, money) >= Math.min(n.anteStacks, money) ? "ante" : "refused too_few";
  }
  if (v.stage === "pot") {
    const s = v.showdown;
    return input.do === "show" && s?.endedBy === "everyone_folded" && s.winners[0] === "You" && !showedAfterWin ? "showed after win" : "refused not_now";
  }
  const turns = v.stage === "before_draw" || v.stage === "draw" || v.stage === "after_draw" || v.stage === "showdown";
  if (!turns || !you.inHand) return "refused not_now";
  if (!mine) return v.turn && v.turn !== "You" ? "refused out_of_turn" : "refused not_now";
  if (step!.what === "show") return input.do === "show" ? "shown" : "refused not_now";
  if (step!.what === "draw") {
    if (input.do === "knock") return "swap 0";
    if (input.do !== "cards_past_line") return "refused not_now";
    const c = input.cards;
    if (c.length === 0 || new Set(c).size !== c.length || c.some((x) => x < 0 || x > 4)) return "refused bad_cards";
    return c.length > n.maxSwap ? "refused too_many_cards" : `swap ${c.length}`;
  }
  // His turn in a betting round.
  const toCall = v.toCallStacks;
  const bet = v.betStacks;
  if (input.do === "knock") return toCall === 0 ? "check 0 back 0" : "refused knock_facing_a_bet";
  if (input.do === "cards_past_line") return "fold 0 back 0";
  if (input.do !== "push_stacks") return "refused not_now";
  const total = Math.min(v.player.stacksPastTheLine + input.stacks, money);
  const raiseOpen = toCall > 0 && v.raisesLeftThisRound > 0;
  const most = toCall === 0 ? bet : raiseOpen ? toCall + bet : toCall;
  if (total >= money && money <= most) return `${toCall === 0 ? "bet" : money > toCall ? "raise" : "call"} ${money} back 0 all in`;
  if (toCall === 0) return total < bet ? "refused too_few" : `bet ${bet} back ${total - bet}`;
  if (total < toCall) return "refused too_few";
  if (raiseOpen && total >= toCall + bet) return `raise ${toCall + bet} back ${total - toCall - bet}`;
  return `call ${toCall} back ${total - toCall}`;
};

/** What the game says the try came to, from the happenings it raised. */
const came = (events: GameEvent[], input: PlayerInput): string => {
  for (const e of events) {
    if (e.kind === "move_refused") return `refused ${e.reason}`;
    if (e.kind === "move" && e.seat === "You") return `${e.move} ${e.stacks} back ${e.stacksSlidBack}${e.allIn ? " all in" : ""}`;
    if (e.kind === "ante_paid" && e.seat === "You") return "ante";
    if (e.kind === "cards_swapped" && e.seat === "You") return `swap ${e.count}`;
    if (e.kind === "hand_shown" && e.seat === "You") return "shown";
    if (e.kind === "player_showed_after_win") return "showed after win";
    if (e.kind === "keys_staked") return "staked";
    if (e.kind === "player_left") return "left";
    if (e.kind === "thing_done") return "thing";
    if (e.kind === "drink_poured_for") return "poured";
    if (e.kind === "cards_seen") return "seen";
    if (e.kind === "money_spent") return "spent";
  }
  return `nothing came of ${input.do}`;
};

const anyInput = (r: Stream, v: TableView, spend: boolean): PlayerInput => {
  const roll = r.int(spend ? 22 : 20);
  if (roll < 7) return { do: "push_stacks", stacks: 1 + r.int(roll === 0 ? 30 : 4) };
  if (roll < 10) return { do: "knock" };
  if (roll < 14) {
    const count = r.int(7);
    const cards = Array.from({ length: count }, () => r.int(roll === 13 ? 6 : 5));
    return { do: "cards_past_line", cards: roll === 12 ? cards : [...new Set(cards)] };
  }
  if (roll < 16) return { do: "show" };
  if (roll < 17) return { do: "stake_keys" };
  if (roll < 18) return { do: "show_cards_to", men: [MEN[r.int(3)]] };
  if (roll < 19) return { do: "pour_for", man: MEN[r.int(3)] };
  if (roll < 20) return { do: "thing", name: "use.dice.roll", man: null };
  return { do: "spend", stacks: 1 + r.int(3), to: r.chance(0.5) ? "house" : MEN[r.int(3)], what: "a thing" };
};

interface Tally {
  hands: number;
  nights: number;
  tries: number;
  counted: number;
  refused: Record<string, number>;
  problems: string[];
  ends: Record<string, number>;
  allIns: number;
  keysHands: number;
  topUps: number;
  redeals: number;
  splits: number;
  actions: number;
  happenings: number;
}

/** Plays whole nights, one after another, until the hands asked for have been played. */
const storm = (seed: number, handsWanted: number, spend: boolean): Tally => {
  const t: Tally = { hands: 0, nights: 0, tries: 0, counted: 0, refused: {}, problems: [], ends: {}, allIns: 0, keysHands: 0, topUps: 0, redeals: 0, splits: 0, actions: 0, happenings: 0 };
  const r = createRandom(seed).stream("test.storm");
  for (let night = 0; t.hands < handsWanted; night++) {
    const referee = new Referee(n);
    let fresh: GameEvent[] = [];
    const game = new Game({
      seed: seed * 100000 + night,
      onEvent: (e, g) => {
        fresh.push(e);
        referee.see(e);
        t.happenings++;
        // The plain sum, after every happening: every seat's money and the middle, against what was
        // sat down with and what the men pulled out since. Spent money is in the game's own total.
        const v = g.view();
        if (!spend) {
          const sum = v.seats.Donnie.stacks + v.seats.You.stacks + v.seats.Vince.stacks + v.seats.Sal.stacks + v.potStacks;
          if (sum !== g.expectedTotalStacks()) t.problems.push(`night ${night}, tick ${e.tick}, ${e.kind}: the seats and the middle hold ${sum} stacks, not ${g.expectedTotalStacks()}`);
        }
        if (g.totalStacks() !== g.expectedTotalStacks() || referee.total() !== referee.expectedTotal()) t.problems.push(`night ${night}, tick ${e.tick}, ${e.kind}: money was made or lost`);
        for (const s of v.order) if (referee.stacksOf(s) !== v.seats[s].stacks) t.problems.push(`night ${night}, tick ${e.tick}, ${e.kind}: the referee counts ${referee.stacksOf(s)} stacks for ${s}, the table ${v.seats[s].stacks}`);
        if (e.kind === "player_all_in") t.allIns++;
        if (e.kind === "keys_staked") t.keysHands++;
        if (e.kind === "man_tops_up") t.topUps++;
        if (e.kind === "keys_hand_tied") t.redeals++;
        if (e.kind === "pot_ended" && e.tie === "exact") t.splits++;
        if (e.kind === "night_ended") t.ends[e.reason] = (t.ends[e.reason] ?? 0) + 1;
      },
    });
    let showedAfterWin = false;
    const attempt = (input: PlayerInput) => {
      const v = game.view();
      const want = expected(v, game.pending(), input, showedAfterWin);
      fresh = [];
      const counted = game.player(input);
      const got = came(fresh, input);
      t.tries++;
      if (counted) t.counted++;
      else t.refused[got] = (t.refused[got] ?? 0) + 1;
      if (got !== want) t.problems.push(`night ${night}, tick ${game.tick}, hand ${v.handNumber}: the player tried ${JSON.stringify(input)}; the rules say "${want}", the game said "${got}"`);
      if (counted !== !want.startsWith("refused")) t.problems.push(`night ${night}, tick ${game.tick}: the game's answer to ${JSON.stringify(input)} was ${counted}, against "${want}"`);
      if (got === "showed after win") showedAfterWin = true;
    };
    game.startNight();
    let stepsInHand = 0;
    let hand = 0;
    // He gets up after a number of hands of his own if he is still in the game.
    const leaveAfter = 5 + r.int(60);
    while (!game.over) {
      game.tick++;
      const v = game.view();
      if (v.handNumber !== hand) {
        hand = v.handNumber;
        stepsInHand = 0;
        showedAfterWin = false;
      }
      // No hand fails to finish: a hand that has not ended after this many steps is stuck.
      if (++stepsInHand > 5000) {
        t.problems.push(`night ${night}, hand ${hand}: the hand did not finish in 5,000 steps (stage ${v.stage}, turn ${v.turn})`);
        break;
      }
      const step = game.pending()!;
      if (step.what === "end_night") {
        game.advance();
        continue;
      }
      if (v.stage === "none" && hand >= leaveAfter && !v.nightOver) {
        attempt({ do: "leave" });
        continue;
      }
      if (step.actor !== "You") {
        // While the men and the dealer work, he tries things out of turn now and then.
        if (r.chance(0.2)) attempt(anyInput(r, v, spend));
        if (!game.over && game.pending()?.actor !== "You" && game.pending()) game.advance();
        continue;
      }
      if (step.what === "stake_keys") {
        // He fumbles about, then stakes the keys, or keeps them until the hold runs out.
        if (r.chance(0.5)) attempt(anyInput(r, v, spend));
        else if (r.chance(0.8)) attempt({ do: "stake_keys" });
        else game.keysHoldRanOut();
        continue;
      }
      attempt(anyInput(r, v, spend));
    }
    t.nights++;
    t.hands += referee.handsFinished;
    t.actions += referee.actions;
    for (const p of referee.problems) t.problems.push(`night ${night}: ${p}`);
    // Every hand that started was played to its end, but for the one hand a night may be cut short in: by leaving, or by keeping the keys.
    const cut = referee.handsStarted - referee.handsFinished;
    if (cut < 0 || cut > 1 || (cut === 1 && game.view().nightEndReason === "lost_keys_hand")) t.problems.push(`night ${night}: ${referee.handsStarted} hands started and ${referee.handsFinished} finished`);
    if (t.problems.length > 20) break;
  }
  return t;
};

describe("10,000 simulated hands with legal and illegal moves", () => {
  const t = storm(1987, 10000, false);
  it("plays at least 10,000 hands to the end", () => {
    console.log(
      `MEASURED: ${t.hands} hands in ${t.nights} nights; ${t.happenings} happenings; ${t.actions} actions checked by the referee; ` +
        `${t.tries} tries by the player, ${t.counted} counted, ${t.tries - t.counted} refused ${JSON.stringify(t.refused)}; ` +
        `${t.allIns} all ins, ${t.keysHands} keys hands, ${t.redeals} keys hands dealt again, ${t.splits} split pots, ${t.topUps} top-ups; nights ended ${JSON.stringify(t.ends)}`,
    );
    expect(t.hands).toBeGreaterThanOrEqual(10000);
  });
  it("rule: no illegal move is ever accepted, and no hand fails to finish", () => {
    expect(t.problems.slice(0, 10)).toEqual([]);
  });
  it("rule: money is never made or lost except where the rules say (checked after every happening)", () => {
    expect(t.problems.filter((p) => p.includes("money") || p.includes("stacks"))).toEqual([]);
  });
  it("the storm reached the hard corners: every kind of refusal, all in, the keys, a top-up, every way a night ends", () => {
    for (const reason of ["out_of_turn", "too_few", "knock_facing_a_bet", "too_many_cards", "not_now", "not_out_of_money", "bad_cards"]) expect(t.refused[`refused ${reason}`] ?? 0, reason).toBeGreaterThan(0);
    expect(t.allIns).toBeGreaterThan(0);
    expect(t.keysHands).toBeGreaterThan(0);
    expect(t.topUps).toBeGreaterThan(0);
    expect(Object.keys(t.ends).sort()).toEqual(["kept_keys", "left", "lost_keys_hand"]);
  });
});

describe("the same storm with money spent at the table (kit/13-SHOP.md: money that runs out by spending is money lost at cards)", () => {
  const t = storm(31, 1500, true);
  it("rule: spending never makes or loses money, and no illegal move is accepted", () => {
    expect(t.problems.slice(0, 10)).toEqual([]);
    expect(t.hands).toBeGreaterThanOrEqual(1500);
  });
});
