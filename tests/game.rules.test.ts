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
import { gameNumbers, phaseOfHand, type GameNumbers } from "../src/game/numbers";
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

  it("rule: a player who wins that way may show a bluff (block B13)", () => {
    const t = table({ numbers: tight, decks: { 1: deckOf(JUNK) } });
    t.you(ante);
    t.you(push(1));
    t.until("pot_ended");
    expect(t.now(show)).toBe(true);
    expect(t.last("player_showed_after_win")).toMatchObject({ handKind: "high_card", lessThanAPair: true });
    // Once is all there is to show.
    expect(t.now(show)).toBe(false);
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
