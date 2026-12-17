// One named test for each rule kit/02-SUBJECT.md states about the game (The game, All in, Running
// out, The end of a night, Leaving, How the men play, How the player makes a move). Each test's name
// starts with "rule:" and says the rule in the kit's words.
// The cards are stacked where a test needs a set hand; the men's chances are set to "never" or
// "always" where a test needs a man to do a set thing. Everything else is the game as it is.
// Money is checked after every happening of every test here. No test waits on wall time.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { compareHands, freshDeck, kindOf, strengthOf } from "../src/game/cards";
import type { Card, GameEvent, GameEventKind, ManName, SeatName } from "../src/game/events";
import { Game, type PlayerInput, type Step } from "../src/game/game";
import { chooseDraw } from "../src/game/men";
import { runNight } from "../src/game/night";
import { gameNumbers, phaseOfHand, ticksOf, type GameNumbers } from "../src/game/numbers";
import type { NightPlayer } from "../src/game/player";
import { Referee } from "../src/game/referee";

const n = gameNumbers();
const MEN: ManName[] = ["Donnie", "Vince", "Sal"];
const menSet = (looseness: number, bluff: number): GameNumbers["men"] => ({
  Sal: { ...n.men.Sal, looseness, bluff },
  Vince: { ...n.men.Vince, looseness, bluff },
  Donnie: { ...n.men.Donnie, looseness, bluff },
});
const oneMan = (man: ManName, looseness: number, bluff: number): GameNumbers => ({ ...n, men: { ...menSet(0, 0), [man]: { ...n.men[man], looseness, bluff } } });
/** The men never stay in with nothing and never bluff: with less than a pair they check and fold. */
const tight: GameNumbers = { ...n, men: menSet(0, 0) };

const RANKS: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 };
/** Cards from words: "Ah Kd 10s 9c 2d". */
const cards = (text: string): Card[] =>
  text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => ({ rank: RANKS[t.slice(0, -1)] ?? Number(t.slice(0, -1)), suit: t.slice(-1) as Card["suit"] }));
const same = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit;

type Hands = Record<SeatName, string>;
/** A deck that deals these hands (one card at a time round the table), then these cards for the draw, then the rest. */
const deckOf = (hands: Hands, draws = ""): Card[] => {
  const each = n.order.map((s) => cards(hands[s]));
  const top: Card[] = [];
  for (let round = 0; round < 5; round++) for (const hand of each) top.push(hand[round]);
  top.push(...cards(draws));
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) if (same(top[i], top[j])) throw new Error(`The test stacked the same card twice: ${JSON.stringify(top[i])}`);
  return [...top, ...freshDeck().filter((c) => !top.some((t) => same(t, c)))];
};

// Four hands of nothing. None shares a card with another.
const JUNK: Hands = { Donnie: "2c 4d 6h 8s 10c", You: "3c 5d 7h 9s Jc", Vince: "2d 4h 6s 8c Qd", Sal: "3d 5h 7s 9c Kd" };

interface Table {
  game: Game;
  events: GameEvent[];
  referee: Referee;
  /** Does the dealer's and the men's steps until the next thing is the player's, or the night is over. */
  run(): Step | null;
  /** Runs, then gives the player's input. True when it counted. */
  you(input: PlayerInput): boolean;
  /** Gives the player's input right now, whoever's turn it is. */
  now(input: PlayerInput): boolean;
  kinds(): GameEventKind[];
  of<K extends GameEventKind>(kind: K, from?: number): Extract<GameEvent, { kind: K }>[];
  last<K extends GameEventKind>(kind: K): Extract<GameEvent, { kind: K }>;
  /** Does the dealer's and the men's steps until a new happening of this kind has come. */
  until(kind: GameEventKind): void;
}

/** A table for a test. Decks are named by hand ("1"), by hand and deal ("1.2"), or for any hand ("*", "*.2"). */
const table = (options: { numbers?: GameNumbers; decks?: Record<string, Card[]>; seed?: number; nightNumber?: number; lastNightBust?: boolean } = {}): Table => {
  const events: GameEvent[] = [];
  const numbers = options.numbers ?? n;
  const referee = new Referee(numbers);
  const d = options.decks ?? {};
  const game: Game = new Game({
    seed: options.seed ?? 77,
    numbers,
    nightNumber: options.nightNumber,
    lastNightBust: options.lastNightBust,
    stackedDeck: (hand, deal) => d[`${hand}.${deal}`] ?? d[`${hand}`] ?? d[`*.${deal}`] ?? d["*"] ?? null,
    onEvent: (e, g) => {
      events.push(e);
      referee.see(e);
      if (g.totalStacks() !== g.expectedTotalStacks()) throw new Error(`Money was made or lost at ${e.kind}.`);
    },
  });
  const t: Table = {
    game,
    events,
    referee,
    run() {
      while (!game.over) {
        const step = game.pending();
        if (!step || step.actor === "You") return step;
        game.tick++;
        game.advance();
      }
      return null;
    },
    you(input) {
      t.run();
      game.tick++;
      return game.player(input);
    },
    now(input) {
      game.tick++;
      return game.player(input);
    },
    kinds: () => events.map((e) => e.kind),
    of: (kind, from = 0) => events.slice(from).filter((e) => e.kind === kind) as never,
    last: (kind) => [...events].reverse().find((e) => e.kind === kind) as never,
    until(kind) {
      const mark = events.length;
      while (!events.slice(mark).some((e) => e.kind === kind)) {
        const step = game.pending();
        if (!step || step.actor === "You") throw new Error(`The test waited for ${kind}, but ${step ? `the game waits for the player (${step.what})` : "the night is over"}.`);
        game.tick++;
        game.advance();
      }
    },
  };
  game.startNight();
  return t;
};

const ante: PlayerInput = { do: "push_stacks", stacks: n.anteStacks };
const knock: PlayerInput = { do: "knock" };
const push = (stacks: number): PlayerInput => ({ do: "push_stacks", stacks });
const fold: PlayerInput = { do: "cards_past_line", cards: [0, 1, 2, 3, 4] };
const swap = (...places: number[]): PlayerInput => ({ do: "cards_past_line", cards: places });
const show: PlayerInput = { do: "show" };
const stakeKeys: PlayerInput = { do: "stake_keys" };
const spend = (stacks: number): PlayerInput => ({ do: "spend", stacks, to: "house", what: "a test" });
const stacksOf = (t: Table, seat: SeatName) => t.game.view().seats[seat].stacks;
/** A plain legal move for whatever the player is asked for. */
const plain = (t: Table, step: Step): PlayerInput => {
  const v = t.game.view();
  if (step.what === "ante") return ante;
  if (step.what === "stake_keys") return stakeKeys;
  if (step.what === "show") return show;
  if (step.what === "draw") return knock;
  return v.toCallStacks > 0 ? push(v.toCallStacks) : knock;
};

// =================================================================================================
describe("The game: money, the ante, the deal", () => {
  it("rule: the player starts each night with game.startMoney dollars, as game.startRolls roll and game.startStacks stacks", () => {
    const v = table().game.view();
    expect(v.seats.You.stacks * n.stackValue).toBe(config.game.startMoney);
    expect(v.player.rolls).toBe(config.game.startRolls);
    expect(v.player.looseStacks).toBe(config.game.startStacks);
    expect(v.player.rolls * config.game.rollValue + v.player.looseStacks * config.game.stackValue).toBe(config.game.startMoney);
  });

  it("rule: each man starts a night with game.menStartMoney dollars", () => {
    const v = table().game.view();
    for (const m of MEN) expect(v.seats[m].stacks * n.stackValue).toBe(config.game.menStartMoney);
  });

  it("rule: Sal breaks a roll into stacks when the player needs them", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    // He pays out all of his loose stacks; the roll is still whole.
    expect(t.now(spend(n.startStacks))).toBe(true);
    expect(t.game.view().player).toMatchObject({ rolls: 1, looseStacks: 0 });
    expect(t.of("roll_broken")).toEqual([]);
    // The ante needs a stack: the roll is broken first.
    expect(t.you(ante)).toBe(true);
    const kinds = t.kinds();
    expect(kinds.indexOf("roll_broken")).toBeGreaterThan(-1);
    expect(kinds.indexOf("roll_broken")).toBeLessThan(kinds.lastIndexOf("ante_paid"));
    expect(t.game.view().player).toMatchObject({ rolls: 0, looseStacks: n.rollValue / n.stackValue - n.anteStacks });
  });

  it("rule: the ante: Sal calls for it and each player pushes game.anteStacks stack past the line", () => {
    const t = table();
    t.run();
    expect(t.of("ante_called")).toHaveLength(1);
    expect(t.last("ante_called").stacks).toBe(config.game.anteStacks);
    expect(t.you(ante)).toBe(true);
    const paid = t.of("ante_paid");
    expect(paid.map((e) => e.seat).sort()).toEqual(["Donnie", "Sal", "Vince", "You"]);
    for (const e of paid) expect(e.stacks).toBe(config.game.anteStacks);
    expect(t.game.view().potStacks).toBe(4 * config.game.anteStacks);
  });

  it("rule: the game never moves for the player: with his ante unpaid nothing is dealt", () => {
    const t = table();
    expect(t.run()).toEqual({ actor: "You", what: "ante" });
    expect(() => t.game.advance()).toThrow(/waits for the player/);
    expect(t.of("deal_started")).toEqual([]);
    expect(stacksOf(t, "You")).toBe(n.startTotalStacks);
  });

  it("rule: Sal shuffles and deals five cards to each player from one deck of 52 cards", () => {
    const t = table({ seed: 5 });
    t.you(ante);
    t.until("deal_done");
    const kinds = t.kinds();
    expect(kinds.indexOf("shuffle_started")).toBeGreaterThan(-1);
    expect(kinds.indexOf("shuffle_started")).toBeLessThan(kinds.indexOf("deal_started"));
    expect(kinds.indexOf("deal_started")).toBeLessThan(kinds.indexOf("deal_done"));
    const all = n.order.flatMap((s) => t.game.view().seats[s].cards);
    expect(all).toHaveLength(20);
    expect(new Set(all.map((c) => `${c.rank}${c.suit}`)).size).toBe(20);
    for (const s of n.order) expect(t.game.view().seats[s].cards).toHaveLength(5);
  });

  it("rule: the players' own cards are never left over from the hand before", () => {
    const t = table({ seed: 9 });
    for (let hand = 1; hand <= 6 && !t.game.over; hand++) {
      // Before the deal nobody holds a card.
      t.run();
      if (t.game.view().stage !== "ante") break;
      for (const s of n.order) expect(t.game.view().seats[s].cards).toEqual([]);
      t.now(ante);
      // Every card seen on the table in one hand is a different card: one deck, shuffled new.
      const seen = new Set<string>();
      let cardsSeen = 0;
      const mark = t.events.length;
      while (!t.game.over && t.of("hand_ended", mark).length === 0) {
        const step = t.game.pending()!;
        t.game.tick++;
        if (step.actor === "You") t.game.player(step.what === "draw" ? swap(0, 1, 2) : plain(t, step));
        else t.game.advance();
        for (const s of n.order) for (const c of t.game.view().seats[s].cards) seen.add(`${c.rank}${c.suit}`);
        cardsSeen = Math.max(cardsSeen, seen.size);
      }
      expect(cardsSeen).toBeGreaterThanOrEqual(20);
      expect(cardsSeen).toBeLessThanOrEqual(52);
    }
  });
});

// =================================================================================================
describe("The game: the two rounds of betting", () => {
  it("rule: the betting goes in the order game.order, and so does the draw, with Sal drawing last", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK, "Ah 3s 4s  Ad  As 3h 4c  Ac 2h 2s") } });
    t.you(ante);
    t.you(knock);
    t.you(swap(0));
    t.you(knock);
    t.until("showdown_started");
    const turns = t.of("turn_started");
    expect(turns.filter((e) => e.round === "before_draw").map((e) => e.seat)).toEqual(config.game.order);
    expect(turns.filter((e) => e.round === "after_draw").map((e) => e.seat)).toEqual(config.game.order);
    const draws = t.of("draw_turn_started").map((e) => e.seat);
    expect(draws).toEqual(config.game.order);
    expect(draws[draws.length - 1]).toBe(config.game.dealer);
  });

  it("rule: a bet is game.betStacksBeforeDraw stack in the first round and game.betStacksAfterDraw stacks in the second", () => {
    const hands = { ...JUNK, You: "Ac Ad 7h 9s Jc", Donnie: "Kc Kh 6h 8s 10c" };
    const t = table({ numbers: tight, decks: { 1: deckOf(hands, "2s 3s 4s  5c 5s 6c") } });
    t.you(ante);
    t.run();
    expect(t.last("betting_round_started")).toMatchObject({ round: "before_draw", betStacks: config.game.betStacksBeforeDraw });
    expect(t.now(push(config.game.betStacksBeforeDraw))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "bet", stacks: config.game.betStacksBeforeDraw, dollars: config.game.betStacksBeforeDraw * config.game.stackValue });
    // Donnie calls with his pair of kings; the others fold. After the draw the bet is the bigger one.
    t.you(knock);
    t.run();
    expect(t.last("betting_round_started")).toMatchObject({ round: "after_draw", betStacks: config.game.betStacksAfterDraw });
    expect(t.now(push(config.game.betStacksAfterDraw))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "bet", stacks: config.game.betStacksAfterDraw, dollars: config.game.betStacksAfterDraw * config.game.stackValue });
  });

  it("rule: with no bet in front of him a player may check or bet", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.run();
    expect(t.last("turn_started")).toMatchObject({ seat: "You", toCallStacks: 0, mayCheck: true, mayBet: true, mayRaise: false });
    expect(t.now(knock)).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "check", stacks: 0 });
  });

  it("rule: facing a bet he may call, raise by one bet, or fold", () => {
    const hands = { ...JUNK, Donnie: "Kc Kh Ks 8s 10c" };
    for (const [input, move, stacks] of [
      [push(1), "call", 1],
      [push(2), "raise", 2],
      [fold, "fold", 0],
    ] as const) {
      const t = table({ numbers: tight, decks: { 1: deckOf(hands) } });
      t.you(ante);
      t.run();
      expect(t.last("turn_started")).toMatchObject({ seat: "You", toCallStacks: 1, mayCheck: false, mayBet: false, mayRaise: true });
      expect(t.now(input)).toBe(true);
      const made = t.of("move").find((e) => e.seat === "You")!;
      expect(made).toMatchObject({ move, stacks });
      if (move === "raise") expect(made.raisedWhose).toBe("Donnie");
    }
  });

  it("rule: at most game.maxRaisesPerRound raises a round", () => {
    // Every man holds three of a kind and raises whenever a raise is open.
    const hands = { Donnie: "Kc Kh Ks 8s 10c", You: "Ac Ad Ah 9s Jc", Vince: "Qc Qh Qs 8c 2d", Sal: "Jd Jh Js 9c 3d" };
    const t = table({ numbers: tight, decks: { 1: deckOf(hands) } });
    t.you(ante);
    t.you(push(2));
    t.run();
    const raises = t.of("move").filter((e) => e.round === "before_draw" && e.move === "raise");
    expect(raises).toHaveLength(config.game.maxRaisesPerRound);
    expect(raises[raises.length - 1].lastRaiseAllowed).toBe(true);
    // After the last raise nobody is offered another.
    for (const e of t.of("turn_started", t.events.indexOf(raises[raises.length - 1]))) expect(e).toMatchObject({ mayRaise: false, raisesLeft: 0 });
    // The player pushes a raise all the same: it counts as a call and the rest is slid back to him.
    const before = stacksOf(t, "You");
    const toCall = t.game.view().toCallStacks;
    expect(toCall).toBeGreaterThan(0);
    expect(t.now(push(toCall + 3))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "call", stacks: toCall, stacksSlidBack: 3 });
    expect(stacksOf(t, "You")).toBe(before - toCall);
    expect(t.of("move").filter((e) => e.round === "before_draw" && e.move === "raise")).toHaveLength(config.game.maxRaisesPerRound);
  });

  it("rule: anyone may open; no pair is needed", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.run();
    expect(kindOf(t.game.view().seats.You.cards)).toBe("high_card");
    expect(t.now(push(1))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "bet" });
  });
});

// =================================================================================================
describe("The game: the draw", () => {
  const hands = { ...JUNK, Donnie: "Kc Kh 6h 8s 10c" };
  // The draw pile, in the order it is dealt: Donnie's three, then the player's.
  const draws = "2s 3s 4s  Ah As Ad Qc";
  const toDraw = () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(hands, draws) } });
    t.you(ante);
    t.you(knock);
    expect(t.run()).toEqual({ actor: "You", what: "draw" });
    return t;
  };

  it("rule: each player still in gives up to game.maxSwap cards and Sal deals him new ones", () => {
    const t = toDraw();
    expect(t.last("cards_swapped")).toMatchObject({ seat: "Donnie", count: 3 });
    const kept = t.game.view().seats.You.cards.slice(3);
    expect(t.now(swap(0, 1, 2))).toBe(true);
    expect(t.last("cards_swapped")).toMatchObject({ seat: "You", count: config.game.maxSwap });
    const mine = t.game.view().seats.You.cards;
    expect(mine).toHaveLength(5);
    // The two he kept are still his, and the three new ones are the next three of the deck.
    for (const c of [...kept, ...cards("Ah As Ad")]) expect(mine.some((m) => same(m, c))).toBe(true);
  });

  it("rule: more than game.maxSwap cards are not taken: they go back and it is still his draw", () => {
    const t = toDraw();
    const before = [...t.game.view().seats.You.cards];
    expect(t.now(swap(0, 1, 2, 3))).toBe(false);
    expect(t.last("move_refused").reason).toBe("too_many_cards");
    expect(t.game.view().seats.You.cards).toEqual(before);
    expect(t.game.pending()).toEqual({ actor: "You", what: "draw" });
    expect(t.now(swap(4))).toBe(true);
  });

  it("rule: keeping all five, he knocks", () => {
    const t = toDraw();
    const before = [...t.game.view().seats.You.cards];
    expect(t.now(knock)).toBe(true);
    expect(t.last("cards_swapped")).toMatchObject({ seat: "You", count: 0 });
    expect(t.game.view().seats.You.cards).toEqual(before);
  });

  it("rule: fold or swap: cards laid face down past the line are a fold in a betting round and a swap at the draw", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(hands, draws) } });
    t.you(ante);
    t.run();
    expect(t.now(swap(0, 1))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "fold" });
    expect(t.game.view().seats.You.inHand).toBe(false);
    // At the draw the same cards past the line are a swap, and he is still in.
    const d = toDraw();
    expect(d.now(swap(0, 1))).toBe(true);
    expect(d.last("cards_swapped")).toMatchObject({ seat: "You", count: 2 });
    expect(d.game.view().seats.You.inHand).toBe(true);
    expect(d.of("move").filter((e) => e.seat === "You" && e.move === "fold")).toEqual([]);
  });
});

// =================================================================================================
describe("The game: the showdown and the pot", () => {
  /** The player checks, calls and keeps all five, so the hands as dealt (and the men's draws as stacked) meet at the showdown. */
  const showdownOf = (hands: Hands, draws = "", numbers = tight) => {
    const t = table({ numbers, decks: { 1: deckOf(hands, draws), 2: deckOf(JUNK) } });
    t.you(ante);
    for (let guard = 0; guard < 40 && t.of("pot_ended").length === 0; guard++) {
      const step = t.run();
      if (!step || t.of("pot_ended").length) break;
      t.now(plain(t, step));
    }
    return t;
  };

  it("rule: the players still in show their cards, and the best poker hand takes the pot", () => {
    // Nine kinds of hand, one against the next: the better kind wins every time.
    const ladder = ["2c 4d 6h 8s 10c", "9c 9d 6s 8c Qd", "3d 3h 7s 7c Kd", "5c 5d 5h 2s Jc", "4c 5s 6c 7d 8h", "Ah 3h 8h 10h Qh", "Kc Kh Ks 2d 2h", "Jd Jh Js Jc 9h", "5s 6s 7s 8s 9s"];
    for (let i = 0; i + 1 < ladder.length; i++) expect(compareHands(cards(ladder[i + 1]), cards(ladder[i]))).toBeGreaterThan(0);
    // At the table: the player's pair of nines against three men who hold, and draw, nothing.
    const t = showdownOf({ Donnie: "2c 4d 6h 8s 10c", You: "9c 9d 6s 8c Qd", Vince: "3d 5h 7s 10d Kd", Sal: "2d 4h 7c Jc Ks" }, "3c 5c Jd  2h 4s 6c  3h 5s 8d");
    expect(t.of("hand_shown").map((e) => e.seat)).toEqual(t.last("showdown_started").seats);
    expect(t.of("hand_shown")).toHaveLength(4);
    expect(t.last("pot_ended")).toMatchObject({ endedBy: "showdown", winners: ["You"], winnerKind: "pair", tie: null });
    expect(t.of("pot_pushed")).toHaveLength(1);
    expect(stacksOf(t, "You")).toBe(n.startTotalStacks - n.anteStacks + t.last("pot_ended").potStacks);
    // And a better hand than his takes it from him: three of a kind for Sal.
    const lost = showdownOf({ Donnie: "2c 4d 6h 8s 10c", You: "9c 9d 6s 8c Qd", Vince: "3d 5h 7s 10d Kd", Sal: "Jd Jh Jc 2d Ks" }, "3c 5c 4h  2h 4s 6c  3h 5s");
    expect(lost.last("pot_ended")).toMatchObject({ winners: ["Sal"], winnerKind: "three_of_a_kind" });
    expect(lost.last("pot_ended").lostAtTheEnd).toContain("You");
  });

  it("rule: ties are broken the usual way down to the last card", () => {
    // Two flushes alike down to the fifth card: the player's four against Vince's three.
    const t = showdownOf({ Donnie: "2c 5d 6h 8s 10c", You: "Ah Kh 9h 7h 4h", Vince: "As Ks 9s 7s 3s", Sal: "2d 4d 6s 8c Qd" });
    expect(t.last("pot_ended")).toMatchObject({ endedBy: "showdown", winners: ["You"], winnerKind: "flush", tie: "high_card" });
    const flipped = showdownOf({ Donnie: "2c 5d 6h 8s 10c", You: "Ah Kh 9h 7h 3h", Vince: "As Ks 9s 7s 4s", Sal: "2d 4d 6s 8c Qd" });
    expect(flipped.last("pot_ended")).toMatchObject({ winners: ["Vince"], tie: "high_card" });
    // Hands of one pair: the pair first, then each side card in turn.
    expect(compareHands(cards("Ac Ad Kh 9s 4c"), cards("Ah As Kd 9c 3d"))).toBeGreaterThan(0);
    expect(compareHands(cards("Ac Ad Kh 9s 4c"), cards("Ah As Kd 8c 7d"))).toBeGreaterThan(0);
    expect(compareHands(cards("2c 2d Kh 9s 4c"), cards("Ah Qs Jd 9c 3d"))).toBeGreaterThan(0);
    expect(compareHands(cards("Ac Ad Kh 9s 4c"), cards("Ah As Kd 9c 4d"))).toBe(0);
  });

  it("rule: the ace plays high, and low only in the straight A-2-3-4-5", () => {
    const wheel = cards("Ac 2d 3h 4s 5c");
    expect(kindOf(wheel)).toBe("straight");
    // It is the lowest straight: a six-high straight beats it, and it beats any three of a kind.
    expect(compareHands(cards("2c 3d 4h 5s 6c"), wheel)).toBeGreaterThan(0);
    expect(compareHands(wheel, cards("Ac Ad Ah Ks Qc"))).toBeGreaterThan(0);
    // The ace does not go round the corner: Q-K-A-2-3 is no straight.
    expect(kindOf(cards("Qc Kd Ah 2s 3c"))).toBe("high_card");
    // And the ace is high everywhere else.
    expect(kindOf(cards("10c Jd Qh Ks Ac"))).toBe("straight");
    expect(compareHands(cards("Ac 9d 7h 5s 3c"), cards("Kc Qd Jh 9s 7c"))).toBeGreaterThan(0);
  });

  it("rule: a dead-even tie splits the pot, and a stack that cannot be shared evenly stays in the middle for the next hand", () => {
    // The player and Vince hold the same straight in other suits. Donnie stays in before the draw with nothing and folds after it.
    const numbers = oneMan("Donnie", 1, 0);
    const hands = { Donnie: "2c 4d 6h 8s Kc", You: "5c 6d 7h 8c 9s", Vince: "5d 6s 7c 8h 9d", Sal: "2d 3h Js 10c Qd" };
    const t = table({ numbers, decks: { 1: deckOf(hands, "3s 5h 10s"), 2: deckOf({ ...JUNK, You: "Ac Ad 7h 9s Jc" }, "2s 3s 4s") } });
    t.you(ante);
    t.you(knock); // Vince bets his straight, Sal folds, Donnie calls with nothing
    t.you(push(1));
    t.you(knock); // the draw: he keeps all five
    t.you(knock); // after the draw he checks; Vince bets, Donnie folds
    t.you(push(2));
    t.you(show);
    t.until("pot_ended");
    const pot = t.last("pot_ended");
    expect(pot.potStacks % 2).toBe(1);
    expect(pot).toMatchObject({ winners: ["You", "Vince"], tie: "exact", oddStacksLeft: 1 });
    expect(pot.shares).toEqual({ You: (pot.potStacks - 1) / 2, Vince: (pot.potStacks - 1) / 2 });
    const mineBefore = stacksOf(t, "You");
    const vinceBefore = stacksOf(t, "Vince");
    t.until("hand_ended");
    expect(stacksOf(t, "You") - mineBefore).toBe((pot.potStacks - 1) / 2);
    expect(stacksOf(t, "Vince") - vinceBefore).toBe((pot.potStacks - 1) / 2);
    expect(t.game.view().potStacks).toBe(1);
    // The next hand starts with that stack in the middle, and whoever wins that hand takes it with the pot.
    t.run();
    expect(t.last("hand_started")).toMatchObject({ carriedStacks: 1 });
    t.you(ante);
    expect(t.game.view().potStacks).toBe(1 + 4 * n.anteStacks);
    t.you(push(1)); // he bets his aces; Donnie calls with nothing, the others fold
    t.you(knock);
    t.you(push(2)); // Donnie folds
    t.until("pot_pushed");
    const next = t.last("pot_ended");
    expect(next).toMatchObject({ winners: ["You"], oddStacksLeft: 0 });
    expect(next.potStacks).toBe(1 + Object.values(next.putInStacks).reduce((a, b) => a + b, 0));
    expect(t.game.view().potStacks).toBe(0);
  });

  it("rule: if everyone else folds, the last player takes the pot and does not have to show", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.you(push(1));
    t.until("pot_pushed");
    expect(t.last("pot_ended")).toMatchObject({ endedBy: "everyone_folded", winners: ["You"], potStacks: 4 * n.anteStacks + 1 });
    expect(t.of("hand_shown")).toEqual([]);
    expect(t.of("showdown_started")).toEqual([]);
    expect(stacksOf(t, "You")).toBe(n.startTotalStacks + 3 * n.anteStacks);
  });

  it.each(["pot_ended", "pot_pushed"] as const)("rule: the winner can show a bluff once after %s, without changing the payout (block B13)", (when) => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.you(push(1));
    t.until(when);
    const before = t.game.view();
    const next = t.game.pending();
    expect(before.player.showedAfterWin).toBe(false);
    expect(before.showdown?.shown).toEqual([]);
    expect(t.now(show)).toBe(true);
    expect(t.last("player_showed_after_win")).toMatchObject({ handKind: "high_card", lessThanAPair: true });
    expect(t.game.pending()).toEqual(next);
    expect(t.game.view().player.showedAfterWin).toBe(true);
    expect(t.game.view().showdown).toEqual(before.showdown);
    expect(t.game.view().seats).toEqual(before.seats);
    expect(t.game.view().potStacks).toBe(before.potStacks);
    // Once is all there is to show.
    expect(t.now(show)).toBe(false);
    t.until("hand_ended");
    expect(t.of("player_showed_after_win")).toHaveLength(1);
    expect(t.of("hand_shown")).toEqual([]);
    expect(t.of("pot_pushed")).toHaveLength(1);
    expect(stacksOf(t, "You")).toBe(n.startTotalStacks + 3 * n.anteStacks);
    expect(t.game.view().potStacks).toBe(0);
    expect(t.now(show)).toBe(false);
    // Running all the way to our next decision also pays the men's next antes.
    expect(t.run()).toEqual({ actor: "You", what: "ante" });
    expect(t.game.view().player.showedAfterWin).toBe(false);
    expect(t.game.view().potStacks).toBe(n.menInOrder.length * n.anteStacks);
    expect(t.now(show)).toBe(false);
    expect(t.of("pot_pushed")).toHaveLength(1);
  });

  it("rule: a man who wins when everyone else folds does not have to show either", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }) } });
    t.you(ante);
    t.you(fold);
    t.until("pot_pushed");
    expect(t.last("pot_ended")).toMatchObject({ endedBy: "everyone_folded", winners: ["Donnie"] });
    expect(t.of("hand_shown")).toEqual([]);
  });

  it("rule: Sal pushes the pot to the winner, gathers the cards, and calls the next ante", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.you(push(1));
    t.run();
    const kinds = t.kinds().filter((k) => ["pot_ended", "pot_pushed", "hand_ended", "hand_started", "ante_called"].includes(k));
    expect(kinds).toEqual(["hand_started", "ante_called", "pot_ended", "pot_pushed", "hand_ended", "hand_started", "ante_called"]);
    expect(t.last("pot_pushed").to).toEqual(["You"]);
    expect(t.game.view().handNumber).toBe(2);
    for (const s of n.order) expect(t.game.view().seats[s].cards).toEqual([]);
  });
});

// =================================================================================================
describe("All in", () => {
  /** Leaves the player with this many stacks before the first hand starts. */
  const withStacks = (stacks: number, hands: Hands, draws = "") => {
    const t = table({ numbers: tight, decks: { 1: deckOf(hands, draws), "*": deckOf(JUNK) } });
    expect(t.now(spend(n.startTotalStacks - stacks))).toBe(true);
    expect(stacksOf(t, "You")).toBe(stacks);
    return t;
  };
  const KINGS = { ...JUNK, Donnie: "Kc Kh Ks 8s 10c" };

  it("rule: the player is all in when he pays with his last stacks, an ante included", () => {
    const t = withStacks(n.anteStacks, KINGS, "2s 3s 4s");
    expect(t.you(ante)).toBe(true);
    expect(t.of("ante_paid").find((e) => e.seat === "You")).toMatchObject({ allIn: true });
    expect(t.last("player_all_in")).toMatchObject({ by: "ante", firstTonight: true });
    expect(t.game.view().player.allIn).toBe(true);
    expect(t.game.view().seats.You.inHand).toBe(true);
    expect(stacksOf(t, "You")).toBe(0);
  });

  it("rule: all in, the hand is dealt out: the draw, if it has not happened, and then the showdown; Sal does not ask the player for another bet", () => {
    const t = withStacks(n.anteStacks, KINGS, "2s 3s 4s 5s");
    t.you(ante);
    expect(t.run()).toEqual({ actor: "You", what: "draw" });
    expect(t.now(swap(0))).toBe(true);
    expect(t.run()).toEqual({ actor: "You", what: "show" });
    t.now(show);
    t.until("pot_ended");
    expect(t.of("betting_round_skipped").map((e) => [e.round, e.why])).toEqual([
      ["before_draw", "player_all_in"],
      ["after_draw", "player_all_in"],
    ]);
    expect(t.of("turn_started")).toEqual([]);
    expect(t.of("draw_started")).toHaveLength(1);
    expect(t.of("showdown_started")).toHaveLength(1);
  });

  it("rule: all in, nobody bets or raises again, and no side pot is made", () => {
    // Donnie holds three kings and would bet and raise all night; the player is all in on the ante.
    const t = withStacks(n.anteStacks, KINGS, "2s 3s 4s 5s");
    t.you(ante);
    t.you(knock);
    t.you(show);
    t.until("pot_pushed");
    expect(t.of("move")).toEqual([]);
    expect(t.of("pot_ended")).toHaveLength(1);
    expect(t.last("pot_ended")).toMatchObject({ winners: ["Donnie"], potStacks: 4 * n.anteStacks });
  });

  it("rule: facing a bet he cannot cover he may push in all he has: it is not too few, he is all in, and it is said as a call", () => {
    // After the draw a bet is two stacks and he has one left. Donnie's pair becomes three kings at the draw and he bets.
    const t = withStacks(n.anteStacks + 1, { ...JUNK, Donnie: "Kc Kh 6h 8s 10c" }, "Ks 2s 3s  4s 2h 3h  4c 5c 6c");
    t.you(ante);
    t.you(knock);
    t.you(knock);
    t.run();
    expect(t.last("turn_started")).toMatchObject({ seat: "You", toCallStacks: n.betStacksAfterDraw });
    expect(stacksOf(t, "You")).toBe(1);
    expect(t.now(push(1))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "call", stacks: 1, allIn: true });
    expect(t.last("player_all_in")).toMatchObject({ by: "call", amountStacks: 1 });
    expect(t.of("move_refused")).toEqual([]);
    // He may also fold there.
    const f = withStacks(n.anteStacks + 1, { ...JUNK, Donnie: "Kc Kh 6h 8s 10c" }, "Ks 2s 3s  4s 2h 3h  4c 5c 6c");
    f.you(ante);
    f.you(knock);
    f.you(knock);
    f.run();
    expect(f.now(fold)).toBe(true);
    expect(f.of("player_all_in")).toEqual([]);
    expect(stacksOf(f, "You")).toBe(1);
  });

  it("rule: whatever a man put in beyond the player's amount in that round is returned to him, and a man who has not yet answered the player's amount calls it or folds", () => {
    // Vince and Sal hold a pair each and call: they owe the player's one stack, not Donnie's two.
    const hands = { Donnie: "Kc Kh 6h 8s 10c", You: "3c 5d 7h 9s Jc", Vince: "Qd Qh 6s 8c 2d", Sal: "Ad Ah 7s 9c 3d" };
    const t = withStacks(n.anteStacks + 1, hands, "Ks 2s 3s  4s 5c 7d  8h 10d Js");
    t.you(ante);
    t.you(knock);
    t.you(knock);
    t.run();
    expect(t.last("move")).toMatchObject({ seat: "Donnie", move: "bet", stacks: n.betStacksAfterDraw });
    const donnieBefore = stacksOf(t, "Donnie");
    t.now(push(1));
    t.run();
    expect(t.of("stacks_returned")).toHaveLength(1);
    expect(t.last("stacks_returned")).toMatchObject({ seat: "Donnie", stacks: n.betStacksAfterDraw - 1 });
    expect(stacksOf(t, "Donnie")).toBe(donnieBefore + n.betStacksAfterDraw - 1);
    const after = t.of("move").filter((e) => e.round === "after_draw" && e.seat !== "You" && e.seat !== "Donnie");
    expect(after.map((e) => [e.seat, e.move, e.stacks])).toEqual([
      ["Vince", "call", 1],
      ["Sal", "call", 1],
    ]);
    expect(t.of("move").filter((e) => e.round === "after_draw" && e.move === "raise")).toEqual([]);
    t.now(show);
    t.until("pot_ended");
    // One pot, and everyone still in has the same amount in it.
    expect(t.of("pot_ended")).toHaveLength(1);
    const put = t.last("pot_ended").putInStacks;
    expect([put.Donnie, put.Vince, put.Sal]).toEqual([put.You, put.You, put.You]);
    expect(t.last("pot_ended").potStacks).toBe(4 * put.You);
  });

  it("rule: out of money is never called in the middle of a hand: there he is all in; it is called when an ante comes and he cannot pay it", () => {
    const t = withStacks(n.anteStacks, KINGS, "2s 3s 4s 5s");
    t.you(ante);
    t.you(knock);
    t.you(show);
    t.until("hand_ended");
    expect(stacksOf(t, "You")).toBe(0);
    expect(t.of("out_of_money")).toEqual([]);
    expect(t.of("keys_offered")).toEqual([]);
    t.run();
    expect(t.of("out_of_money")).toHaveLength(1);
    expect(t.kinds().slice(-2)).toEqual(["out_of_money", "keys_offered"]);
  });

  it("rule: the first time in a night the player is all in is marked, for Donnie's line (block B5)", () => {
    // He wins the first all in with three aces, then is all in again in the next hand.
    const t = withStacks(n.anteStacks, { ...JUNK, You: "Ac Ad Ah 9s Jc" }, "2s 3s 4s  5s 5c 6c  6d 7c 7d");
    t.you(ante);
    t.you(knock);
    t.you(show);
    t.until("hand_ended");
    expect(t.of("player_all_in").map((e) => e.firstTonight)).toEqual([true]);
    const has = stacksOf(t, "You");
    expect(has).toBe(4 * n.anteStacks);
    t.now(spend(has - n.anteStacks));
    t.you(ante);
    expect(t.of("player_all_in").map((e) => e.firstTonight)).toEqual([true, false]);
  });
});

// =================================================================================================
describe("Running out: the car keys", () => {
  const WIN = { ...JUNK, You: "Ac Ad Ah As Jc" };
  const LOSE = { ...JUNK, Donnie: "Kc Kh Ks 8s 10c", Sal: "3d 5h 7s 9c Ad" };
  const TIE = { Donnie: "2c 4d 6h Js Kc", You: "5c 6d 7h 8c 9s", Vince: "5d 6s 7c 8h 9d", Sal: "2d 3h Jd 10c Qd" };
  const DRAWS = "2s 3s 4s 4c 10s 10d 10h Qs Qh Jh";
  /** A player with no money at all, at the moment Sal offers the hand for the keys. */
  const broke = (decks: Record<string, Card[]>) => {
    const t = table({ numbers: tight, decks });
    expect(t.now(spend(n.startTotalStacks))).toBe(true);
    t.run();
    return t;
  };
  /** Plays the keys hand out: he keeps his five cards and shows. */
  const playKeysHand = (t: Table) => {
    for (let guard = 0; guard < 20; guard++) {
      const step = t.run();
      if (!step || step.what === "ante" || step.what === "stake_keys") return;
      t.now(step.what === "draw" ? knock : show);
    }
  };

  // A sale can empty the player's wallet after Sal called the ordinary ante and before
  // the player paid it. Some men may already have money in this very pot.
  const spentDuringAnte = (paid: number, decks: Record<string, Card[]>, numbers = tight) => {
    const t = table({ numbers, decks });
    t.until("ante_called");
    for (let i = 0; i < paid; i++) t.until("ante_paid");
    expect(t.of("ante_paid").map((e) => e.seat)).toEqual(MEN.slice(0, paid));
    expect(t.now(spend(numbers.startTotalStacks))).toBe(true);
    expect(t.game.pending()).toEqual({ actor: "You", what: "stake_keys" });
    expect(t.game.view().potStacks).toBe(paid * numbers.anteStacks);
    expect(t.of("keys_matched")).toEqual([]);
    return t;
  };

  it.each([0, 1, 2, 3])("last purchase after %i ordinary antes: count each ante once toward the keys, even on a loss", (paid) => {
    const t = spentDuringAnte(paid, { "*": deckOf(LOSE, DRAWS) });
    expect(t.now(stakeKeys)).toBe(true);
    expect(t.now(stakeKeys)).toBe(false);
    expect(t.run()).toEqual({ actor: "You", what: "draw" });
    const each = n.keysMatchStacks;
    expect(t.game.view().potStacks).toBe(3 * each);
    expect(t.of("keys_matched").map(({ man, stacks, dollars }) => [man, stacks, dollars])).toEqual(
      MEN.map((man, i) => {
        const due = each - (i < paid ? n.anteStacks : 0);
        return [man, due, due * n.stackValue];
      }),
    );
    for (const man of MEN) expect(stacksOf(t, man)).toBe(n.menStartStacks - each);
    playKeysHand(t);
    expect(t.last("pot_ended")).toMatchObject({
      putInStacks: { Donnie: each, Vince: each, Sal: each, You: 0 },
      shares: { Donnie: 3 * each }, potDollars: 3 * each * n.stackValue,
    });
    expect(t.of("turn_started")).toEqual([]);
    expect(t.of("money_spent")).toHaveLength(1);
    expect(t.of("keys_lost")).toHaveLength(1);
    expect(t.last("night_ended").reason).toBe("lost_keys_hand");
    expect(t.referee.problems).toEqual([]);
  });

  it("last purchase after three ordinary antes: top up for the balance and never charge twice on a tie", () => {
    const numbers = { ...tight, menStartStacks: n.anteStacks };
    const t = spentDuringAnte(3, { "*.1": deckOf(TIE, DRAWS), "*.2": deckOf(WIN, DRAWS) }, numbers);
    expect(t.of("man_tops_up")).toEqual([]);
    expect(t.now(stakeKeys)).toBe(true);
    playKeysHand(t);
    expect(t.of("man_tops_up").map((e) => e.man)).toEqual(MEN);
    expect(t.of("keys_matched").map((e) => e.man)).toEqual(MEN);
    expect(t.of("keys_hand_tied")).toHaveLength(1);
    expect(t.of("deal_done")).toHaveLength(2);
    expect(t.last("keys_won").stacks).toBe(3 * n.keysMatchStacks);
    expect(t.game.view().player.hasKeys).toBe(true);
    expect(t.game.pending()).toEqual({ actor: "You", what: "ante" });
    expect(t.referee.problems).toEqual([]);
  });

  it("last purchase after two ordinary antes: keeping the keys costs the men no further money", () => {
    const t = spentDuringAnte(2, {});
    t.game.tick += ticksOf(n, n.keysHoldSeconds);
    t.game.keysHoldRanOut();
    t.run();
    expect(t.last("night_ended").reason).toBe("kept_keys");
    expect(t.game.view().potStacks).toBe(2 * n.anteStacks);
    expect(t.of("keys_matched")).toEqual([]);
    expect(t.of("deal_done")).toEqual([]);
    expect(t.referee.problems).toEqual([]);
  });

  it("the referee catches a keys deal for only the antes, an extra full match and a repeat payment", () => {
    const t = spentDuringAnte(3, { "*": deckOf(LOSE, DRAWS) });
    t.now(stakeKeys);
    t.until("deal_done");
    const check = (events: GameEvent[]) => {
      const r = new Referee(tight);
      for (const e of events) r.see(e);
      return r.problems.join("\n");
    };
    expect(check(t.events.filter((e) => e.kind !== "keys_matched"))).toMatch(/deal_done: .*keys/);
    const i = t.events.findIndex((e) => e.kind === "keys_matched");
    const first = t.events[i];
    if (first?.kind !== "keys_matched") throw Error("No keys payment");
    const prefix = t.events.slice(0, i);
    expect(check([...prefix, { ...first, stacks: n.keysMatchStacks, dollars: n.keysMatchStacks * n.stackValue }])).toMatch(/keys_matched: .*stacks/);
    expect(check([...prefix, { ...first, dollars: first.dollars + n.stackValue }])).toMatch(/keys_matched: .*dollars/);
    expect(check([...prefix, first, first])).toMatch(/matched the keys twice/);
    expect(check([...prefix.filter((e) => e.kind !== "keys_staked"), first])).toMatch(/not staked/);
    const ante = t.of("ante_paid")[0];
    expect(check([...prefix.filter((e) => e.kind !== "keys_staked"),
      { ...ante, seat: "You", stacks: 0, dollars: 0, allIn: true }, first])).toMatch(/keys_matched: .*not staked/);
  });

  it("rule: out of money: when an ante comes and the player cannot pay it, Sal offers one last hand for the car keys", () => {
    const t = broke({ "*": deckOf(WIN, DRAWS) });
    expect(t.kinds().slice(-3)).toEqual(["hand_started", "out_of_money", "keys_offered"]);
    expect(t.last("keys_offered").holdSeconds).toBe(config.game.keysHoldSeconds);
    expect(t.game.pending()).toEqual({ actor: "You", what: "stake_keys" });
    expect(t.game.view().stage).toBe("keys_offer");
    expect(t.of("ante_called")).toEqual([]);
    expect(t.game.view().player.hasKeys).toBe(true);
  });

  it("rule: staking the keys: each man puts the config's stacks in the middle and one hand is dealt with no betting; the player draws as usual, then the showdown", () => {
    const t = broke({ "*": deckOf(WIN, DRAWS) });
    expect(t.now(stakeKeys)).toBe(true);
    expect(t.of("keys_staked")).toHaveLength(1);
    expect(t.run()).toEqual({ actor: "You", what: "draw" });
    expect(t.of("keys_matched").map((e) => [e.man, e.stacks])).toEqual(n.order.filter((s) => s !== "You").map((m) => [m, config.game.keysMatchStacks]));
    expect(t.game.view().potStacks).toBe(3 * config.game.keysMatchStacks);
    expect(t.game.view().keysHand).toBe(true);
    expect(t.of("ante_paid")).toEqual([]);
    expect(t.now(swap(4))).toBe(true);
    expect(t.last("cards_swapped")).toMatchObject({ seat: "You", count: 1 });
    expect(t.run()).toEqual({ actor: "You", what: "show" });
    t.now(show);
    t.until("pot_ended");
    expect(t.of("betting_round_skipped").map((e) => [e.round, e.why])).toEqual([
      ["before_draw", "keys_hand"],
      ["after_draw", "keys_hand"],
    ]);
    expect(t.of("move")).toEqual([]);
    expect(t.of("turn_started")).toEqual([]);
    expect(t.of("showdown_started")).toHaveLength(1);
  });

  it("rule: win the keys hand: the player keeps his keys, takes the pot and the night goes on", () => {
    const t = broke({ "*": deckOf(WIN, DRAWS) });
    t.now(stakeKeys);
    playKeysHand(t);
    expect(t.last("keys_won")).toMatchObject({ stacks: 3 * config.game.keysMatchStacks, dollars: 3 * config.game.keysMatchStacks * n.stackValue });
    expect(t.of("keys_lost")).toEqual([]);
    expect(t.game.over).toBe(false);
    expect(t.game.view().player.hasKeys).toBe(true);
    expect(stacksOf(t, "You")).toBe(3 * config.game.keysMatchStacks);
    // The next hand is an ordinary one: Sal calls the ante.
    expect(t.game.pending()).toEqual({ actor: "You", what: "ante" });
    expect(t.last("hand_started")).toMatchObject({ keysHand: false });
    expect(t.you(ante)).toBe(true);
  });

  it("rule: lose the keys hand: the night ends", () => {
    const t = broke({ "*": deckOf(LOSE, DRAWS) });
    t.now(stakeKeys);
    playKeysHand(t);
    expect(t.of("keys_lost")).toHaveLength(1);
    expect(t.of("keys_won")).toEqual([]);
    expect(t.game.over).toBe(true);
    expect(t.last("night_ended")).toMatchObject({ reason: "lost_keys_hand", playerDollars: 0 });
    expect(t.game.view().player.hasKeys).toBe(false);
    expect(t.kinds().at(-1)).toBe("night_ended");
    expect(t.last("pot_ended").winners).toEqual(["Donnie"]);
  });

  it("rule: a tie on the keys hand is dealt again", () => {
    const t = broke({ "*.1": deckOf(TIE, DRAWS), "*.2": deckOf(WIN, DRAWS) });
    t.now(stakeKeys);
    playKeysHand(t);
    expect(t.of("keys_hand_tied")).toHaveLength(1);
    // The stacks and the keys stayed in the middle: the men matched once, the cards were dealt twice.
    expect(t.of("keys_matched")).toHaveLength(3);
    expect(t.of("deal_done")).toHaveLength(2);
    expect(t.of("hand_started").filter((e) => e.keysHand).length + t.of("keys_staked").length).toBeGreaterThan(0);
    expect(t.of("keys_won")).toHaveLength(1);
    expect(t.last("keys_won").stacks).toBe(3 * config.game.keysMatchStacks);
    expect(t.game.view().handNumber).toBe(2);
    expect(t.game.over).toBe(false);
  });

  it("rule: he may keep the keys in his pocket for the config's hold; then Sal says good night and the night ends", () => {
    const t = broke({ "*": deckOf(WIN, DRAWS) });
    // Until the hold has run out nothing ends: the offer stands, and the game does not move for him.
    expect(() => t.game.advance()).toThrow(/waits for the player/);
    expect(t.game.over).toBe(false);
    t.game.tick += Math.round(config.game.keysHoldSeconds * n.tickHz);
    t.game.keysHoldRanOut();
    t.run();
    expect(t.kinds().slice(-2)).toEqual(["keys_kept", "night_ended"]);
    expect(t.last("night_ended")).toMatchObject({ reason: "kept_keys", playerDollars: 0 });
    expect(t.game.view().player.hasKeys).toBe(true);
    expect(t.of("keys_staked")).toEqual([]);
    // With money on the table there is no hold to run out.
    const rich = table({ numbers: tight });
    rich.run();
    expect(() => rich.game.keysHoldRanOut()).toThrow(/not on offer/);
  });

  it("rule: the keys are staked only when he is out of money: with money on the table they come back", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.run();
    expect(t.now(stakeKeys)).toBe(false);
    expect(t.last("move_refused")).toMatchObject({ reason: "not_out_of_money" });
    t.you(ante);
    t.run();
    expect(t.now(stakeKeys)).toBe(false);
    expect(t.of("keys_staked")).toEqual([]);
    expect(t.game.view().player.hasKeys).toBe(true);
  });
});

// =================================================================================================
describe("The end of a night, and leaving", () => {
  it("rule: nothing is kept between nights: the next night starts with the starting money again", () => {
    const first = table({ numbers: tight, decks: { "*": deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }, "2s 3s 4s 4c 10s 10d 10h Qs Qh Jh") } });
    first.now(spend(n.startTotalStacks));
    first.run();
    first.now(stakeKeys);
    first.you(knock);
    first.you(show);
    first.run();
    expect(first.game.over).toBe(true);
    const second = table({ numbers: tight, nightNumber: 2, lastNightBust: true });
    expect(second.of("night_started")[0]).toMatchObject({ nightNumber: 2, lastNightBust: true, startDollars: config.game.startMoney });
    const v = second.game.view();
    expect(v.seats.You.dollars).toBe(config.game.startMoney);
    expect(v.player.rolls).toBe(config.game.startRolls);
    expect(v.player.looseStacks).toBe(config.game.startStacks);
    expect(v.player.hasKeys).toBe(true);
    for (const m of MEN) expect(v.seats[m].dollars).toBe(config.game.menStartMoney);
    expect(v.handNumber).toBe(0);
    expect(v.potStacks).toBe(0);
  });

  it("rule: a new night is told whether last night ended bust (block A2) and whether it is the first night (block A1)", () => {
    expect(table().of("night_started")[0]).toMatchObject({ nightNumber: 1, lastNightBust: false });
    expect(table({ nightNumber: 5, lastNightBust: true }).of("night_started")[0]).toMatchObject({ nightNumber: 5, lastNightBust: true });
  });

  it("rule: leaving: the player can end the night at any time", () => {
    const stages = new Set<string>();
    let potsTakenOnTheWayOut = 0;
    for (let seed = 1; seed <= 12; seed++) {
      for (let stopAt = 0; stopAt < 60; stopAt += 1) {
        const t = table({ seed });
        // Play plainly for a while, then leave wherever the hand happens to be.
        let steps = 0;
        let hisMove = false;
        while (steps < stopAt && !t.game.over) {
          const step = t.game.pending();
          if (!step) break;
          t.game.tick++;
          if (step.actor === "You") t.game.player(plain(t, step));
          else t.game.advance();
          steps++;
        }
        if (t.game.over) continue;
        hisMove = t.game.pending()?.actor === "You";
        const stage = t.game.view().stage;
        const before = t.game.view();
        // In the middle of a hand: he holds cards and the pot has not been decided yet.
        const midHand = before.seats.You.inHand && before.showdown === null;
        const wonPot = t.game.pending()?.what === "push_pot" && before.showdown !== null && before.showdown.winners.includes("You");
        const dollars = t.game.view().seats.You.dollars;
        stages.add(hisMove ? `${stage} (his move)` : stage);
        expect(t.now({ do: "leave" })).toBe(true);
        t.run();
        expect(t.game.over).toBe(true);
        expect(t.last("player_left")).toMatchObject({ midHand });
        // He leaves with the money in front of him; a pot he had already won is pushed to him first.
        if (wonPot) {
          expect(t.last("player_left").dollars).toBeGreaterThan(dollars);
          potsTakenOnTheWayOut++;
        }
        else expect(t.last("player_left").dollars).toBe(dollars);
        expect(t.last("night_ended")).toMatchObject({ reason: "left", playerDollars: t.last("player_left").dollars });
        expect(t.kinds().at(-1)).toBe("night_ended");
        expect(t.game.pending()).toBeNull();
        expect(t.referee.problems).toEqual([]);
        // After the night is over nothing more is taken.
        expect(t.now(knock)).toBe(false);
      }
    }
    expect(potsTakenOnTheWayOut).toBeGreaterThan(0);
    for (const stage of ["none", "ante (his move)", "before_draw", "before_draw (his move)", "draw (his move)", "after_draw", "showdown (his move)", "pot"]) expect([...stages]).toContain(stage);
  });

  it("rule: leaving in the middle of a hand folds his cards, and what he put in the pot stays there", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }) } });
    t.you(ante);
    t.run();
    const pot = t.game.view().potStacks;
    t.now({ do: "leave" });
    t.run();
    expect(t.game.over).toBe(true);
    expect(t.last("player_left")).toMatchObject({ midHand: true, dollars: (n.startTotalStacks - n.anteStacks) * n.stackValue });
    expect(t.game.view().seats.You.inHand).toBe(false);
    expect(t.game.view().potStacks).toBe(pot);
  });
});

// =================================================================================================
describe("How the player makes a move", () => {
  const KINGS = { ...JUNK, Donnie: "Kc Kh Ks 8s 10c" };
  const KING_DRAWS = "2s 3s  4s 2h 3h  4c 5c 6c";
  /** The player's turn before the draw with Donnie's bet in front of him. */
  const facingABet = () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(KINGS, KING_DRAWS) } });
    t.you(ante);
    t.run();
    expect(t.last("turn_started")).toMatchObject({ seat: "You", toCallStacks: n.betStacksBeforeDraw, mayCheck: false });
    return t;
  };
  /** The player's turn before the draw with no bet in front of him. */
  const checkedTo = () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.run();
    expect(t.last("turn_started")).toMatchObject({ seat: "You", toCallStacks: 0, mayCheck: true, mayBet: true });
    return t;
  };

  it("rule: knocking on the table is a check, when no bet is in front of him", () => {
    const t = checkedTo();
    expect(t.now(knock)).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "check", stacks: 0 });
    expect(stacksOf(t, "You")).toBe(n.startTotalStacks - n.anteStacks);
  });

  it("rule: a knock while a bet is in front of him is not a check: it does not count, and it is still his turn", () => {
    const t = facingABet();
    const moves = t.of("move").length;
    expect(t.now(knock)).toBe(false);
    expect(t.last("move_refused")).toMatchObject({ reason: "knock_facing_a_bet" });
    expect(t.of("move")).toHaveLength(moves);
    expect(t.game.pending()).toEqual({ actor: "You", what: "turn" });
    expect(t.game.view().seats.You.inHand).toBe(true);
  });

  it("rule: pushing stacks past the line is a bet, a call or a raise: the amount says which", () => {
    const bet = checkedTo();
    expect(bet.now(push(n.betStacksBeforeDraw))).toBe(true);
    expect(bet.last("move")).toMatchObject({ seat: "You", move: "bet", stacks: n.betStacksBeforeDraw, stacksSlidBack: 0 });
    const call = facingABet();
    expect(call.now(push(n.betStacksBeforeDraw))).toBe(true);
    expect(call.last("move")).toMatchObject({ seat: "You", move: "call", stacks: n.betStacksBeforeDraw, stacksSlidBack: 0 });
    const raise = facingABet();
    expect(raise.now(push(2 * n.betStacksBeforeDraw))).toBe(true);
    expect(raise.last("move")).toMatchObject({ seat: "You", move: "raise", stacks: 2 * n.betStacksBeforeDraw, raisedWhose: "Donnie", stacksSlidBack: 0 });
  });

  it("rule: sliding his cards face down past the line is a fold", () => {
    const t = facingABet();
    expect(t.now(fold)).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "fold", stacks: 0 });
    expect(t.game.view().seats.You).toMatchObject({ inHand: false, folded: true });
    // Folding is allowed even when a check is free; the happening says so.
    const free = checkedTo();
    expect(free.now(fold)).toBe(true);
    expect(free.last("move")).toMatchObject({ move: "fold", foldedWhenCheckWasFree: true });
  });

  it("rule: too few stacks for the move do not count: they stay past the line, it is still his turn, and more stacks finish the move", () => {
    // After the draw a bet is the config's larger amount. One stack short of it is too few.
    const t = table({ numbers: tight, decks: { 1: deckOf(KINGS, KING_DRAWS) } });
    t.you(ante);
    t.you(push(n.betStacksBeforeDraw));
    t.you(knock);
    t.run();
    expect(t.last("turn_started")).toMatchObject({ seat: "You", round: "after_draw", toCallStacks: n.betStacksAfterDraw });
    const before = stacksOf(t, "You");
    const pot = t.game.view().potStacks;
    expect(t.now(push(n.betStacksAfterDraw - 1))).toBe(false);
    expect(t.last("move_refused")).toMatchObject({ reason: "too_few" });
    expect(t.game.view().player.stacksPastTheLine).toBe(n.betStacksAfterDraw - 1);
    expect(t.game.view().potStacks).toBe(pot);
    expect(t.game.pending()).toEqual({ actor: "You", what: "turn" });
    expect(t.game.view().player.allIn).toBe(false);
    // One more stack makes it a call.
    expect(t.now(push(1))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "call", stacks: n.betStacksAfterDraw });
    expect(t.game.view().player.stacksPastTheLine).toBe(0);
    expect(stacksOf(t, "You")).toBe(before - n.betStacksAfterDraw);
    expect(t.game.view().potStacks).toBe(pot + n.betStacksAfterDraw);
  });

  it("rule: stacks pushed beyond what the round allows are slid back to him", () => {
    // No bet in front of him: a bet is one size, whatever he pushes.
    const bet = checkedTo();
    expect(bet.now(push(n.betStacksBeforeDraw + 4))).toBe(true);
    expect(bet.last("move")).toMatchObject({ move: "bet", stacks: n.betStacksBeforeDraw, stacksSlidBack: 4 });
    expect(stacksOf(bet, "You")).toBe(n.startTotalStacks - n.anteStacks - n.betStacksBeforeDraw);
    // A bet in front of him: a raise is the call and one bet more, whatever he pushes.
    const raise = facingABet();
    expect(raise.now(push(2 * n.betStacksBeforeDraw + 4))).toBe(true);
    expect(raise.last("move")).toMatchObject({ move: "raise", stacks: 2 * n.betStacksBeforeDraw, stacksSlidBack: 4 });
    expect(stacksOf(raise, "You")).toBe(n.startTotalStacks - n.anteStacks - 2 * n.betStacksBeforeDraw);
  });

  it("rule: a move out of turn does not count and changes nothing", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(KINGS, KING_DRAWS) } });
    t.you(ante);
    // Step on until it is Donnie's turn to speak.
    for (let guard = 0; guard < 20 && !(t.game.pending()?.actor === "Donnie" && t.game.pending()?.what === "turn"); guard++) {
      t.game.tick++;
      t.game.advance();
    }
    expect(t.game.pending()).toEqual({ actor: "Donnie", what: "turn" });
    const before = JSON.stringify({ ...t.game.view(), tick: 0 });
    for (const tried of [push(1), knock, fold, swap(0, 1), show]) {
      expect(t.now(tried)).toBe(false);
      expect(["out_of_turn", "not_now"]).toContain(t.last("move_refused").reason);
      expect(JSON.stringify({ ...t.game.view(), tick: 0 })).toBe(before);
      expect(t.game.pending()).toEqual({ actor: "Donnie", what: "turn" });
    }
    expect(t.of("move_refused").filter((e) => e.reason === "out_of_turn").length).toBeGreaterThanOrEqual(3);
    expect(t.of("move")).toEqual([]);
  });

  it("rule: the game never moves for the player: at the ante, at his turn, at the draw and at the showdown it waits for him", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, You: "Ac Ad 7h 9s Jc" }, "2s 3s 4s") } });
    const waited: string[] = [];
    for (const input of [ante, knock, swap(2, 3, 4), knock, show]) {
      const step = t.run();
      expect(step?.actor).toBe("You");
      waited.push(step!.what);
      const happenings = t.events.length;
      for (let i = 0; i < 3; i++) expect(() => t.game.advance()).toThrow(/waits for the player/);
      expect(t.events).toHaveLength(happenings);
      expect(t.now(input)).toBe(true);
    }
    expect(waited).toEqual(["ante", "turn", "draw", "turn", "show"]);
  });
});

// =================================================================================================
describe("How the men play", () => {
  /** Plays plainly (check, call, keep all five) until this many hands are over or the night is. */
  const playPlainly = (t: Table, hands: number) => {
    for (let guard = 0; guard < 5000 && !t.game.over && t.of("hand_ended").length < hands; guard++) {
      const step = t.run();
      if (!step || t.of("hand_ended").length >= hands) break;
      t.now(plain(t, step));
    }
  };

  it("rule: a strong hand is two pair or better; a weak hand is less than a pair", () => {
    expect(strengthOf(cards("2c 4d 6h 8s Ac"))).toBe("weak");
    expect(strengthOf(cards("Ac Ad 6h 8s 2c"))).toBe("pair");
    expect(strengthOf(cards("2c 2d 3h 3s 4c"))).toBe("strong");
    for (const strong of ["5c 5d 5h 2s Jc", "4c 5s 6c 7d 8h", "Ah 3h 8h 10h Qh", "Kc Kh Ks 2d 2h", "Jd Jh Js Jc 9h", "5s 6s 7s 8s 9s"]) expect(strengthOf(cards(strong))).toBe("strong");
  });

  it("rule: a man is bluffing when he bets or raises with less than a pair, from that move until the hand ends", () => {
    // Donnie always bluffs here. The player calls him down with a pair of aces.
    const t = table({ numbers: oneMan("Donnie", 1, 1), decks: { 1: deckOf({ ...JUNK, You: "Ac Ad 7h 9s Jc" }, "3s 5s Qs 2s 4s 4c") } });
    t.you(ante);
    expect(t.game.view().seats.Donnie.bluffing).toBe(false);
    t.run();
    expect(t.last("move")).toMatchObject({ seat: "Donnie", move: "bet" });
    expect(t.last("move").why?.code).toBe("bluff_bets");
    expect(t.game.view().seats.Donnie.bluffing).toBe(true);
    t.now(push(n.betStacksBeforeDraw));
    t.run();
    expect(t.game.pending()).toEqual({ actor: "You", what: "draw" });
    // The draw gave him nothing: he is bluffing still.
    expect(t.last("cards_swapped")).toMatchObject({ seat: "Donnie", count: 3 });
    expect(t.game.view().seats.Donnie.strength).toBe("weak");
    expect(t.game.view().seats.Donnie.bluffing).toBe(true);
    t.now(knock);
    t.you(push(n.betStacksAfterDraw));
    expect(t.game.view().seats.Donnie.bluffing).toBe(true);
    t.you(show);
    t.until("pot_ended");
    expect(t.game.view().seats.Donnie.bluffing).toBe(true);
    expect(t.last("pot_ended")).toMatchObject({ winners: ["You"] });
    t.until("hand_ended");
    expect(t.game.view().seats.Donnie.bluffing).toBe(false);
  });

  it("rule: a man stops bluffing when the draw gives him a pair or better", () => {
    // Sal always bluffs here; bluffing, he takes one card, and it pairs his king.
    const t = table({ numbers: oneMan("Sal", 1, 1), decks: { 1: deckOf(JUNK, "2s 3s 4s Ks") } });
    t.you(ante);
    t.you(knock);
    t.run();
    const bet = t.of("move").find((e) => e.seat === "Sal")!;
    expect(bet).toMatchObject({ move: "bet" });
    expect(bet.why?.code).toBe("bluff_bets");
    expect(t.game.view().seats.Sal.bluffing).toBe(true);
    t.now(push(n.betStacksBeforeDraw));
    t.you(swap(0, 1, 2));
    t.run();
    expect(t.last("cards_swapped")).toMatchObject({ seat: "Sal", count: 1 });
    expect(t.last("cards_swapped").why?.code).toBe("bluff_one_card");
    expect(t.game.view().seats.Sal.strength).toBe("pair");
    expect(t.game.view().seats.Sal.bluffing).toBe(false);
  });

  it("rule: looseness is the share of a man's hands below a pair with which he calls a bet before the draw; bluff is the chance he bets or raises with less than a pair each time a bet or a raise is open to him", () => {
    const calls = { Sal: [0, 0], Vince: [0, 0], Donnie: [0, 0] } as Record<ManName, [number, number]>;
    const bluffs = { Sal: [0, 0], Vince: [0, 0], Donnie: [0, 0] } as Record<ManName, [number, number]>;
    for (let seed = 1; seed <= 260; seed++) {
      let open: { seat: ManName; weak: boolean; canBluff: boolean; facing: boolean; round: string } | null = null;
      const countedLoose = new Set<string>();
      const game: Game = new Game({
        seed,
        numbers: n,
        onEvent: (e, g) => {
          if (e.kind === "turn_started" && e.seat !== "You") {
            open = { seat: e.seat, weak: g.view().seats[e.seat].strength === "weak", canBluff: e.toCallStacks > 0 ? e.mayRaise : e.mayBet, facing: e.toCallStacks > 0, round: e.round };
          } else if (e.kind === "move" && open && e.seat === open.seat) {
            const o = open;
            open = null;
            if (!o.weak) return;
            const bluffed = e.move === "bet" || e.move === "raise";
            if (o.canBluff) {
              bluffs[o.seat][1]++;
              if (bluffed) bluffs[o.seat][0]++;
            }
            const key = `${e.hand}.${o.seat}`;
            if (o.facing && o.round === "before_draw" && !bluffed && !countedLoose.has(key)) {
              countedLoose.add(key);
              calls[o.seat][1]++;
              if (e.move === "call") calls[o.seat][0]++;
            }
          }
        },
      });
      game.startNight();
      const t = { game } as Table;
      for (let guard = 0; guard < 4000 && !game.over && game.view().handNumber <= 20; guard++) {
        const step = game.pending();
        if (!step) break;
        game.tick++;
        if (step.actor === "You") game.player(plain(t, step));
        else game.advance();
      }
    }
    for (const m of MEN) {
      expect(calls[m][1], `${m}: weak hands facing a bet before the draw`).toBeGreaterThan(400);
      expect(bluffs[m][1], `${m}: chances to bluff`).toBeGreaterThan(1000);
      expect(Math.abs(calls[m][0] / calls[m][1] - config.game.men[m].looseness), `${m} called ${calls[m][0]} of ${calls[m][1]}`).toBeLessThan(0.06);
      expect(Math.abs(bluffs[m][0] / bluffs[m][1] - config.game.men[m].bluff), `${m} bluffed ${bluffs[m][0]} of ${bluffs[m][1]}`).toBeLessThan(0.04);
    }
  });

  it("rule: the draw: every man keeps what he has made and swaps the rest: three to a pair, two to three of a kind, one to two pair, none to a straight or better", () => {
    for (const man of MEN) {
      for (const bluffing of [false, true]) {
        expect(chooseDraw(man, cards("Ac Ad 6h 8s 2c"), bluffing).giveUp).toEqual([2, 3, 4]);
        expect(chooseDraw(man, cards("9c 5d 5h 5s 2c"), bluffing).giveUp).toEqual([0, 4]);
        expect(chooseDraw(man, cards("9c 9d 5h Ks 5c"), bluffing).giveUp).toEqual([3]);
        for (const made of ["4c 5s 6c 7d 8h", "Ah 3h 8h 10h Qh", "Kc Kh Ks 2d 2h", "5s 6s 7s 8s 9s"]) expect(chooseDraw(man, cards(made), bluffing).giveUp).toEqual([]);
      }
    }
  });

  it("rule: Sal with less than a pair: bluffing he takes one card, to look like two pair; if not, he keeps his two highest cards and takes three", () => {
    const hand = cards("3d Kd 7s 9c 5h");
    expect(chooseDraw("Sal", hand, true).giveUp).toHaveLength(1);
    expect(chooseDraw("Sal", hand, true).giveUp).toEqual([0]);
    expect(chooseDraw("Sal", hand, false).giveUp).toEqual([0, 2, 4]);
    // Four of one suit does not change it: Sal does not chase.
    expect(chooseDraw("Sal", cards("3d Kd 7d 9d 5h"), false).giveUp).toEqual([0, 2, 4]);
  });

  it("rule: Vince with less than a pair: by the book. Four of one suit, or four in a row that can be finished at either end, he takes one; if not, he keeps his two highest and takes three", () => {
    expect(chooseDraw("Vince", cards("3d Kd 7d 9d 5h"), false).giveUp).toEqual([4]);
    expect(chooseDraw("Vince", cards("5c 6d 7h 8s Kc"), false).giveUp).toEqual([4]);
    // Four toward a straight with a hole in it, or open at one end only: he does not chase.
    expect(chooseDraw("Vince", cards("5c 6d 8h 9s Kc"), false).giveUp).toEqual([0, 1, 2]);
    expect(chooseDraw("Vince", cards("Jc Qd Kh As 5c"), false).giveUp).toEqual([0, 1, 4]);
    expect(chooseDraw("Vince", cards("Ac 2d 3h 4s 9c"), false).giveUp).toEqual([1, 2, 3]);
    // Three of one suit is not enough for him.
    expect(chooseDraw("Vince", cards("3d Kd 7d 9s 5h"), false).giveUp).toEqual([0, 2, 4]);
    expect(chooseDraw("Vince", cards("2c 4d 6h 8s Qc"), false).giveUp).toEqual([0, 1, 2]);
  });

  it("rule: Donnie with less than a pair: he chases. Four of one suit, or four toward any straight, he takes one; three of one suit, he takes two; if not, he keeps his two highest and takes three", () => {
    expect(chooseDraw("Donnie", cards("3d Kd 7d 9d 5h"), false).giveUp).toEqual([4]);
    expect(chooseDraw("Donnie", cards("5c 6d 7h 8s Kc"), false).giveUp).toEqual([4]);
    expect(chooseDraw("Donnie", cards("5c 6d 8h 9s Kc"), false).giveUp).toEqual([4]);
    expect(chooseDraw("Donnie", cards("Jc Qd Kh As 5c"), false).giveUp).toEqual([4]);
    expect(chooseDraw("Donnie", cards("Ac 2d 3h 4s 9c"), false).giveUp).toEqual([4]);
    expect(chooseDraw("Donnie", cards("3d Kd 7d 9s 2h"), false).giveUp).toEqual([3, 4]);
    expect(chooseDraw("Donnie", cards("2c 4d 6h 9s Qc"), false).giveUp).toEqual([0, 1, 2]);
  });

  it("rule: the men never go broke: a man who cannot cover what he is about to pay first pulls out game.menTopUp dollars more, so a man is never all in", () => {
    // Each man sits down with one stack: the ante takes it, and the next thing he pays needs more.
    const t = table({ numbers: { ...tight, menStartStacks: 1 }, decks: { "*": deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }, "2s 3s 4s 4c") } });
    const startTotal = t.game.expectedTotalStacks();
    playPlainly(t, 3);
    const tops = t.of("man_tops_up");
    expect(tops.length).toBeGreaterThanOrEqual(3);
    for (const top of tops) expect(top.dollars).toBe(config.game.menTopUp);
    for (const m of MEN) {
      const his = tops.filter((e) => e.man === m);
      expect(his.length).toBeGreaterThan(0);
      expect(his.map((e) => e.firstTonight)).toEqual(his.map((_, i) => i === 0));
    }
    // The money a man pulls out is new money on the table, and it is the only new money.
    expect(t.game.expectedTotalStacks()).toBe(startTotal + tops.length * n.menTopUpStacks);
    expect(t.game.totalStacks()).toBe(t.game.expectedTotalStacks());
    // A top-up comes before the payment it is for, and no man's move is ever all in.
    const firstDonnie = t.events.findIndex((e) => e.kind === "man_tops_up" && e.man === "Donnie");
    expect(t.events[firstDonnie + 1]).toMatchObject({ kind: "move", seat: "Donnie", move: "bet" });
    for (const move of t.of("move")) if (move.seat !== "You") expect(move.allIn).toBe(false);
    for (const m of MEN) expect(stacksOf(t, m)).toBeGreaterThanOrEqual(0);
    expect(t.referee.problems).toEqual([]);
  });

  it("rule: every choice a man makes comes from the seeded generator: the same seed plays the same game, another seed another", () => {
    const play = (seed: number) => {
      const t = table({ seed });
      playPlainly(t, 15);
      return JSON.stringify(t.events);
    };
    expect(play(5)).toBe(play(5));
    expect(play(5)).not.toBe(play(6));
    // And nothing in src/game/ asks the machine for a random number or for the time.
    const banned = /Math\.random|Date\.now|new Date|performance\.now|setTimeout|setInterval|crypto\.|process\.hrtime/;
    const files = readdirSync("src/game").filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThanOrEqual(8);
    for (const f of files) {
      const hits = readFileSync(`src/game/${f}`, "utf8").split("\n").filter((line) => banned.test(line) && !line.trim().startsWith("//") && !line.trim().startsWith("*"));
      expect(hits, `src/game/${f}`).toEqual([]);
    }
    expect(createRandom(5).stream("man.Sal").next()).toBe(createRandom(5).stream("man.Sal").next());
  });
});

// =================================================================================================
describe("The tells, and what the player can do to the men", () => {
  const tellsOf = (t: Table, man: ManName) => t.game.view().seats[man].tellsShowing;

  it("rule: Sal's tell: he puffs faster when he is bluffing, and stops when he no longer is", () => {
    const t = table({ numbers: oneMan("Sal", 1, 1), decks: { 1: deckOf(JUNK, "2s 3s 4s Ks") } });
    t.you(ante);
    t.you(knock);
    expect(tellsOf(t, "Sal")).toEqual([]);
    t.run();
    // He bet with nothing: the tell shows from that move.
    const shows = t.of("tell_shows").filter((e) => e.man === "Sal");
    expect(shows.map((e) => e.tell)).toEqual(["sal_puffs_faster"]);
    expect(t.events.indexOf(shows[0])).toBeGreaterThan(t.events.findIndex((e) => e.kind === "move" && e.seat === "Sal"));
    expect(tellsOf(t, "Sal")).toEqual(["sal_puffs_faster"]);
    t.now(push(n.betStacksBeforeDraw));
    t.you(swap(0, 1, 2));
    t.run();
    // The draw paired his king: he is not bluffing any more, and the tell stops.
    expect(t.of("tell_stops").filter((e) => e.man === "Sal").map((e) => e.tell)).toEqual(["sal_puffs_faster"]);
    expect(tellsOf(t, "Sal")).toEqual([]);
    // With nothing and no bluff, no tell: a tight Sal checks and nothing shows.
    const quiet = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    quiet.you(ante);
    quiet.you(knock);
    quiet.run();
    expect(quiet.of("tell_shows")).toEqual([]);
  });

  it("rule: Vince's tell: the toothpick stops moving when his hand is good (a strong hand), not for a pair", () => {
    const strong = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Vince: "Qd Qh Qs 8c 2d" }) } });
    strong.you(ante);
    strong.run();
    expect(strong.of("tell_shows").map((e) => [e.man, e.tell])).toEqual([["Vince", "vince_toothpick_stops"]]);
    expect(strong.game.view().seats.Vince.tellsShowing).toEqual(["vince_toothpick_stops"]);
    // The tell is there from the moment he holds the cards, before anyone has moved.
    expect(strong.events.indexOf(strong.last("tell_shows"))).toBeLessThan(strong.events.findIndex((e) => e.kind === "turn_started"));
    const pair = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Vince: "Qd Qh 6s 8c 2d" }) } });
    pair.you(ante);
    pair.run();
    expect(pair.of("tell_shows")).toEqual([]);
    // It stops when the hand is over and his cards are gone.
    strong.now(fold);
    strong.until("hand_ended");
    expect(strong.of("tell_stops").map((e) => [e.man, e.tell])).toEqual([["Vince", "vince_toothpick_stops"]]);
  });

  it("rule: Donnie's tell: he cannot stop grinning with good cards, and goes quiet when he is bluffing", () => {
    const good = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }) } });
    good.you(ante);
    good.run();
    expect(good.of("tell_shows").map((e) => [e.man, e.tell])).toEqual([["Donnie", "donnie_grins"]]);
    const bluff = table({ numbers: oneMan("Donnie", 1, 1), decks: { 1: deckOf({ ...JUNK, You: "Ac Ad 7h 9s Jc" }, "3s 5s Qs 2s 4s 4c") } });
    bluff.you(ante);
    bluff.run();
    expect(bluff.of("tell_shows").map((e) => [e.man, e.tell])).toEqual([["Donnie", "donnie_goes_quiet"]]);
    expect(bluff.game.view().seats.Donnie.tellsShowing).toEqual(["donnie_goes_quiet"]);
    // A pair is neither: no grin and no quiet.
    const pair = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Donnie: "Kc Kh 6h 8s 10c" }) } });
    pair.you(ante);
    pair.run();
    expect(pair.of("tell_shows")).toEqual([]);
  });

  it("rule: a man the player pours a drink for shows his tell more plainly for the next game.pourTellHands hands", () => {
    // Donnie holds three kings every hand, so his grin shows every hand. The player pours for him in hand 1 and folds each hand.
    const t = table({ numbers: tight, decks: { "*": deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }) } });
    const hands = config.game.pourTellHands + 3;
    for (let hand = 1; hand <= hands; hand++) {
      t.you(ante);
      t.run();
      if (hand === 1) {
        expect(t.now({ do: "pour_for", man: "Donnie" })).toBe(true);
        expect(t.last("drink_poured_for")).toMatchObject({ man: "Donnie", plainForHands: config.game.pourTellHands });
      }
      t.now(fold);
      t.until("hand_ended");
    }
    const grins = t.of("tell_shows").filter((e) => e.man === "Donnie" && e.tell === "donnie_grins");
    expect(grins.map((e) => e.hand)).toEqual(Array.from({ length: hands }, (_, i) => i + 1));
    // Hand 1's grin was showing before the drink. The next pourTellHands hands are plain; after that it is as before.
    expect(grins.map((e) => e.plain)).toEqual(grins.map((e) => e.hand >= 2 && e.hand <= 1 + config.game.pourTellHands));
    // The drink is for one man: nobody else is plainer for it.
    const other = table({ numbers: tight, decks: { "*": deckOf({ ...JUNK, Vince: "Qd Qh Qs 8c 2d" }) } });
    other.you(ante);
    other.run();
    other.now({ do: "pour_for", man: "Donnie" });
    other.now(fold);
    other.until("hand_ended");
    other.you(ante);
    other.run();
    expect(other.of("tell_shows").filter((e) => e.man === "Vince").map((e) => e.plain)).toEqual([false, false]);
  });

  it("rule: Vince uses what he sees: shown cards that are strong and beat his, he folds", () => {
    const hands = { ...JUNK, You: "Ac Ad Ah 9s Jc", Vince: "Qd Qh 6s 8c 2d" };
    // Without a look he calls the player's bet with his pair of queens.
    const blind = table({ numbers: tight, decks: { 1: deckOf(hands) } });
    blind.you(ante);
    blind.you(push(n.betStacksBeforeDraw));
    blind.run();
    expect(blind.of("move").find((e) => e.seat === "Vince")).toMatchObject({ move: "call" });
    // With a look at three aces he folds the same queens.
    const t = table({ numbers: tight, decks: { 1: deckOf(hands) } });
    t.you(ante);
    t.run();
    expect(t.now({ do: "show_cards_to", men: ["Vince"] })).toBe(true);
    expect(t.last("cards_seen").by).toEqual(["Vince"]);
    expect(t.game.view().player.cardsSeenBy).toEqual(["Vince"]);
    t.now(push(n.betStacksBeforeDraw));
    t.run();
    const his = t.of("move").find((e) => e.seat === "Vince")!;
    expect(his).toMatchObject({ move: "fold" });
    expect(his.why?.code).toBe("saw_strong");
  });

  it("rule: Vince uses what he sees: shown cards that are weak and that his beat, he puts money in", () => {
    const hands = { ...JUNK, Vince: "Qd Qh 6s 8c 2d" };
    const blind = table({ numbers: tight, decks: { 1: deckOf(hands) } });
    blind.you(ante);
    blind.you(push(n.betStacksBeforeDraw));
    blind.run();
    expect(blind.of("move").find((e) => e.seat === "Vince")).toMatchObject({ move: "call" });
    const t = table({ numbers: tight, decks: { 1: deckOf(hands) } });
    t.you(ante);
    t.run();
    t.now({ do: "show_cards_to", men: ["Vince"] });
    t.now(push(n.betStacksBeforeDraw));
    t.run();
    const his = t.of("move").find((e) => e.seat === "Vince")!;
    expect(his).toMatchObject({ move: "raise", raisedWhose: "You" });
    expect(his.why?.code).toBe("saw_weak");
    // Only Vince does this: shown the same cards, Donnie and Sal play as they would have.
    const others = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Sal: "Kd Kh 7s 9c 3d" }) } });
    others.you(ante);
    others.run();
    others.now({ do: "show_cards_to", men: ["Sal", "Donnie"] });
    others.now(push(n.betStacksBeforeDraw));
    others.run();
    expect(others.of("move").find((e) => e.seat === "Sal")).toMatchObject({ move: "call" });
    expect(others.of("move").filter((e) => e.why?.code.startsWith("saw_"))).toEqual([]);
  });

  it("rule: cards can be shown only while he holds them", () => {
    const t = table({ numbers: tight });
    t.run();
    expect(t.now({ do: "show_cards_to", men: ["Vince"] })).toBe(false);
    expect(t.last("move_refused")).toMatchObject({ reason: "not_now" });
    expect(t.of("cards_seen")).toEqual([]);
  });
});

// =================================================================================================
describe("The numbers come from the config, never typed in", () => {
  it("rule: early, middle and late hands are the config's game.phases", () => {
    const p = config.game.phases;
    for (let hand = p.earlyHands[0]; hand <= p.earlyHands[1]; hand++) expect(phaseOfHand(n, hand)).toBe("early");
    for (let hand = p.middleHands[0]; hand <= p.middleHands[1]; hand++) expect(phaseOfHand(n, hand)).toBe("middle");
    for (let hand = p.lateFromHand; hand < p.lateFromHand + 30; hand++) expect(phaseOfHand(n, hand)).toBe("late");
    // Every hand of a night says its phase.
    const t = table({ numbers: tight, decks: { "*": deckOf(JUNK) } });
    for (let hand = 1; hand <= p.lateFromHand; hand++) {
      t.you(ante);
      t.you(push(n.betStacksBeforeDraw));
    }
    t.run();
    const started = t.of("hand_started");
    expect(started.length).toBeGreaterThanOrEqual(p.lateFromHand);
    for (const [i, e] of started.entries()) expect(e.phase).toBe(phaseOfHand(n, i + 1));
    expect(new Set(started.map((e) => e.phase))).toEqual(new Set(["early", "middle", "late"]));
  });

  it("rule: the game's numbers are the config's", () => {
    const g = config.game;
    expect(n.stackValue).toBe(g.stackValue);
    expect(n.rollValue).toBe(g.rollValue);
    expect(n.startDollars).toBe(g.startMoney);
    expect(n.startTotalStacks * g.stackValue).toBe(g.startMoney);
    expect(n.anteStacks).toBe(g.anteStacks);
    expect(n.betStacksBeforeDraw).toBe(g.betStacksBeforeDraw);
    expect(n.betStacksAfterDraw).toBe(g.betStacksAfterDraw);
    expect(n.maxRaisesPerRound).toBe(g.maxRaisesPerRound);
    expect(n.maxSwap).toBe(g.maxSwap);
    expect(n.order).toEqual(g.order);
    expect(n.keysHoldSeconds).toBe(g.keysHoldSeconds);
    expect(n.keysMatchStacks).toBe(g.keysMatchStacks);
    expect(n.menStartStacks * g.stackValue).toBe(g.menStartMoney);
    expect(n.menTopUpStacks * g.stackValue).toBe(g.menTopUp);
    expect(n.pourTellHands).toBe(g.pourTellHands);
    for (const m of MEN) expect(n.men[m]).toMatchObject({ looseness: g.men[m].looseness, bluff: g.men[m].bluff });
  });

  it("rule: a game given other numbers plays by them: nothing in the rules is typed in", () => {
    const other: GameNumbers = { ...tight, anteStacks: 2, betStacksBeforeDraw: 3, betStacksAfterDraw: 5, maxSwap: 2, maxRaisesPerRound: 1 };
    const t = table({ numbers: other, decks: { 1: deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }, "2s 3s 4s 2h") } });
    expect(t.you(push(1))).toBe(false); // one stack is too few for an ante of two
    expect(t.now(push(1))).toBe(true);
    expect(t.of("ante_paid").map((e) => e.stacks)).toEqual([2, 2, 2, 2]);
    t.run();
    expect(t.last("move")).toMatchObject({ seat: "Donnie", move: "bet", stacks: 3 });
    expect(t.now(push(6))).toBe(true);
    expect(t.last("move")).toMatchObject({ seat: "You", move: "raise", stacks: 6, lastRaiseAllowed: true });
    t.run();
    // One raise a round: Donnie, with three kings, can only call.
    expect(t.of("move").filter((e) => e.move === "raise")).toHaveLength(1);
    expect(t.last("move")).toMatchObject({ seat: "Donnie", move: "call", stacks: 3 });
    expect(t.game.pending()).toEqual({ actor: "You", what: "draw" });
    expect(t.now(swap(0, 1, 2))).toBe(false);
    expect(t.last("move_refused")).toMatchObject({ reason: "too_many_cards" });
    expect(t.now(swap(0, 1))).toBe(true);
    t.run();
    expect(t.last("move")).toMatchObject({ seat: "Donnie", round: "after_draw", move: "bet", stacks: 5 });
    expect(t.now(push(5))).toBe(true);
    t.you(show);
    t.until("pot_pushed");
    expect(t.last("pot_ended")).toMatchObject({ winners: ["Donnie"], potStacks: 4 * 2 + 2 * 6 + 2 * 5 });
    expect(t.referee.problems).toEqual([]);
  });
});

// =================================================================================================
describe("Bluffs shown, slow moves and the wait before a move counts", () => {
  it("rule: a man who wins without a call may show a bluff (block A11): the pot's end says he was bluffing and that nobody called, and his cards stay down", () => {
    // Donnie always bluffs here, and everyone folds to him. Whether he turns his cards up is the talk's to decide (kit/11-TALK.md, A11.m01).
    const t = table({ numbers: oneMan("Donnie", 1, 1), decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.you(fold);
    t.until("pot_ended");
    expect(t.last("pot_ended")).toMatchObject({ endedBy: "everyone_folded", winners: ["Donnie"], winnerWasBluffing: true, winnerStrength: "weak" });
    expect(t.of("hand_shown")).toEqual([]);
    // A man who wins the same way with a real hand was not bluffing.
    const honest = table({ numbers: tight, decks: { 1: deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }) } });
    honest.you(ante);
    honest.you(fold);
    honest.until("pot_ended");
    expect(honest.last("pot_ended")).toMatchObject({ endedBy: "everyone_folded", winners: ["Donnie"], winnerWasBluffing: false });
  });

  it("rule: a man who made the last bet, is called, and shows less than a pair (block A11): the showdown says so", () => {
    const t = table({ numbers: oneMan("Donnie", 1, 1), decks: { 1: deckOf({ ...JUNK, You: "Ac Ad 7h 9s Jc" }, "3s 5s Qs 2s 4s 4c") } });
    t.you(ante);
    t.you(push(n.betStacksBeforeDraw));
    t.you(knock);
    t.you(push(n.betStacksAfterDraw));
    t.you(show);
    t.until("pot_ended");
    const his = t.of("hand_shown").find((e) => e.seat === "Donnie")!;
    expect(his.handKind).toBe("high_card");
    expect(t.last("pot_ended")).toMatchObject({ endedBy: "showdown", winners: ["You"], lastBetOrRaiseBy: "Donnie" });
    expect(t.last("pot_ended").lostAtTheEnd).toContain("Donnie");
  });

  /** A player for a whole night who pays one stack short of a call after the draw, then waits a minute before he adds the rest. */
  const slowAndShort: NightPlayer = {
    plan(step, view, refusedTries) {
      const soon = (input: PlayerInput, why: string) => ({ waitSeconds: 2, input, why });
      if (step.what === "ante") return soon(ante, "he antes");
      if (step.what === "draw") return soon(knock, "he keeps all five");
      if (step.what === "show") return soon(show, "he shows");
      if (step.what === "stake_keys") return { waitSeconds: 2, input: "keep_keys", why: "he keeps the keys" };
      if (view.toCallStacks === 0) return soon(knock, "he checks");
      if (view.round === "after_draw") {
        if (refusedTries === 0) return { waitSeconds: 3, input: push(view.toCallStacks - 1), why: "he pushes one stack too few" };
        return { waitSeconds: 60, input: push(1), why: "a minute later he adds the stack that was missing" };
      }
      return soon(push(view.toCallStacks), "he calls");
    },
    meanwhile: () => null,
    leavesNow: (view) => view.handNumber >= 1,
  };

  it("rule: with too few stacks the turn is not over, and the nudges of game.turnNudgeSeconds run as for a slow turn", () => {
    const deck = deckOf({ ...JUNK, Donnie: "Kc Kh Ks 8s 10c" }, "2s 3s  4s 2h 3h  4c 5c 6c");
    const night = runNight({ seed: 4, numbers: tight, player: slowAndShort, stackedDeck: () => deck });
    expect(night.refereeProblems).toEqual([]);
    expect(night.endReason).toBe("left");
    const events = night.events;
    const turn = events.find((e) => e.kind === "turn_started" && e.seat === "You" && e.round === "after_draw")!;
    const refused = events.find((e) => e.kind === "move_refused")!;
    expect(refused).toMatchObject({ kind: "move_refused", reason: "too_few" });
    expect(refused.tick - turn.tick).toBe(ticksOf(n, 3));
    const call = events.find((e) => e.kind === "move" && e.seat === "You" && e.round === "after_draw")!;
    expect(call).toMatchObject({ move: "call", stacks: n.betStacksAfterDraw });
    expect(call.tick - refused.tick).toBe(ticksOf(n, 60));
    // Every nudge of the config came due, each counted from the start of his turn: the short push did not start the count again.
    const nudges = events.filter((e): e is Extract<GameEvent, { kind: "nudge_due" }> => e.kind === "nudge_due" && e.about === "turn");
    expect(nudges.map((e) => e.seconds)).toEqual(config.game.turnNudgeSeconds);
    expect(nudges.map((e) => e.tick - turn.tick)).toEqual(config.game.turnNudgeSeconds.map((s) => ticksOf(n, s)));
    for (const nudge of nudges) expect(nudge.tick).toBeGreaterThan(refused.tick);
    // Nothing else happened at the table in that minute: the game never moved for him.
    const between = events.slice(events.indexOf(refused) + 1, events.indexOf(call));
    expect(between.every((e) => e.kind === "nudge_due")).toBe(true);
  });

  it("rule: a move counts when the hand has let go and nothing has changed for game.commitSeconds: the made-up player's moves never count sooner", () => {
    const commit = ticksOf(n, config.game.commitSeconds);
    let checked = 0;
    for (const seed of [1, 2, 3, config.seed]) {
      const { events } = runNight({ seed });
      let cameUp: number | null = null;
      for (const e of events) {
        if (e.kind === "turn_started" && e.seat === "You") cameUp = e.tick;
        else if (e.kind === "move_refused" && cameUp !== null) cameUp = e.tick;
        else if (e.kind === "move" && e.seat === "You" && cameUp !== null) {
          expect(e.tick - cameUp).toBeGreaterThanOrEqual(commit);
          cameUp = null;
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});
