// A night on paper: a scripted table with no picture and no sound that tells the talk what happens,
// tick by tick, and waits for it the way the game does. It is for the tests of kit/11-TALK.md,
// section 9, and for looking at the talk before the game exists. It plays no real poker: the cards
// are only a hand kind for each seat, drawn by the seeded generator's "paper" stream.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { createRandom } from "../core/random";
import { SHOP_EVENTS } from "./data";
import { createTalk, type Talk, type TalkNote } from "./engine";
import { MEN, TABLE_KINDS, type Happening, type HandKind, type Man, type Said, type Seat, type Strength, type TableView, type TalkMemory } from "./facts";

export interface PaperOptions {
  seed: number;
  hands: number;
  memory?: TalkMemory;
  config?: ShowcaseConfig;
  /** How many things the player does in the room for each minute of the night. 0: he only plays. */
  foolingPerMinute?: number;
  /** How the night ends: he leaves; he goes broke and plays the hand for the keys; or he goes broke and keeps his keys. */
  ending?: "leaves" | "bust" | "keeps_keys";
  /** The player always moves this many seconds into his turn. Left out, the generator draws it. */
  playerThinks?: number;
  /** What the sound would give the talk (src/talk/engine.ts, TalkOptions). Left out: silent lengths, every line ready. */
  lineSeconds?: (lineId: string) => number | undefined;
  lineReady?: (lineId: string) => boolean;
}

export interface PaperNight {
  said: Said[];
  happenings: Happening[];
  notes: TalkNote[];
  talk: Talk;
  memory: TalkMemory;
  /** Times the night gave up waiting for the talk. Should be 0. */
  gaveUp: number;
}

const KINDS: HandKind[] = ["nothing", "nothing", "nothing", "pair", "pair", "pair", "pair", "two_pair", "two_pair", "three_of_a_kind", "straight", "flush", "full_house", "four_of_a_kind", "straight_flush"];
const RANK: HandKind[] = ["nothing", "pair", "two_pair", "three_of_a_kind", "straight", "flush", "full_house", "four_of_a_kind", "straight_flush"];
const strengthOf = (k: HandKind): Strength => (k === "nothing" ? "weak" : k === "pair" ? "pair" : "strong");

/** The happenings of the room a player can cause at any time, with the fields each needs. */
export const ROOM_KINDS: Happening["kind"][] = TABLE_KINDS.filter((k) =>
  /^(lean\.|money\.|ranking|watch|sip|drink|pour|glass|beer|peanut|dice|lamp|bottle|lighter|cards\.floor|cards\.seen|look|cigar|siren|move\.out_of_turn)/.test(k),
);

export const playPaperNight = (options: PaperOptions): PaperNight => {
  const cfg = options.config ?? defaultConfig;
  const rng = createRandom(options.seed).stream("paper");
  const hz = cfg.clock.tickHz;
  const G = cfg.game;
  const order = G.order as Seat[];
  const kind: Partial<Record<Seat, HandKind>> = {};
  const bluff: Partial<Record<Seat, boolean>> = {};
  let stillIn: Seat[] = [];
  const view: TableView = {
    strength: (s) => (kind[s] ? strengthOf(kind[s] as HandKind) : null),
    bluffing: (s) => !!bluff[s],
    handKind: (s) => kind[s] ?? null,
    stillIn: (s) => stillIn.includes(s),
    salBald: () => true,
    donnieMustacheWhole: () => true,
  };
  const talk = createTalk({ seed: options.seed, view, memory: options.memory, config: cfg, lineSeconds: options.lineSeconds, lineReady: options.lineReady });
  const night: PaperNight = { said: [], happenings: [], notes: [], talk, memory: talk.memory(), gaveUp: 0 };
  let tick = 0;
  let hand = 0;
  let staring: Man | null = null;
  const perTick = (options.foolingPerMinute ?? 0) / (60 * hz);
  const shopNames = SHOP_EVENTS.filter((e) => !e.event.startsWith("temper.") && e.event !== "use.tonic.shuffle").map((e) => e.event);

  const take = (said: Said[]) => {
    for (const s of said) night.said.push(s);
  };
  const tell = (h: Omit<Happening, "tick">) => {
    const full = { ...h, tick } as Happening;
    night.happenings.push(full);
    take(talk.tell(full));
  };
  const fool = () => {
    const pick = rng.int(10);
    if (pick < 2) {
      if (staring) {
        tell({ kind: "stare.end", man: staring });
        staring = null;
      } else {
        staring = rng.pick(MEN as Man[]);
        tell({ kind: "stare.start", man: staring });
      }
    } else if (pick < 3) tell({ kind: rng.chance(0.5) ? "teller.out_of_view" : "teller.in_view", man: rng.pick(MEN as Man[]) });
    else if (pick < 6) tell({ kind: rng.pick(shopNames) as Happening["kind"] });
    else {
      const k = rng.pick(ROOM_KINDS);
      const man = rng.pick(MEN as Man[]);
      tell({ kind: k, man: k === "glass.up" && rng.chance(0.5) ? undefined : k === "lean.cards" ? (rng.chance(0.5) ? "Vince" : "Donnie") : man, who: rng.pick(order), seenBy: rng.chance(0.6) ? [man] : ["Sal", "Vince"] });
    }
  };
  const stepOne = () => {
    tick++;
    take(talk.step(tick));
    if (perTick > 0 && rng.chance(perTick)) fool();
  };
  const wait = (seconds: number) => {
    const to = tick + Math.round(seconds * hz);
    while (tick < to) stepOne();
  };
  /** Wait until the talk lets this seat act, as the game does. Gives up after two minutes and counts it. */
  const waitFor = (seat: Seat, isTurn: boolean) => {
    const limit = tick + 120 * hz;
    while (!talk.mayMove(seat, isTurn)) {
      if (tick >= limit) {
        night.gaveUp++;
        return;
      }
      stepOne();
    }
  };

  const bettingRound = (round: "before_draw" | "after_draw", put: Record<Seat, number>): { lastBetBy: Seat | null; callers: Seat[] } => {
    const bet = G.stackValue * (round === "before_draw" ? G.betStacksBeforeDraw : G.betStacksAfterDraw);
    tell({ kind: "round.start", round, playerIn: stillIn.includes("You") });
    const inRound: Record<string, number> = {};
    for (const s of order) inRound[s] = 0;
    let level = 0;
    let raises = 0;
    let lastBetBy: Seat | null = null;
    let callers: Seat[] = [];
    let faced = false;
    let toAct = stillIn.length;
    let i = 0;
    while (toAct > 0 && stillIn.length > 1) {
      const seat = order[i++ % order.length];
      if (!stillIn.includes(seat)) continue;
      waitFor(seat, true);
      const toCall = level - inRound[seat];
      const firstFacingBet = seat === "You" && toCall > 0 && !faced;
      if (firstFacingBet) faced = true;
      tell({ kind: "turn.start", who: seat, toCall, firstFacingBet });
      wait(seat === "You" ? options.playerThinks ?? rng.pick([1, 2, 3, 4, 6, 14, 27, 50]) : rng.range(0.6, 2));
      waitFor(seat, true);
      const saw = seat === "Vince" && talk.vinceSawCards() ? (view.strength("You") === "strong" ? "strong" : view.strength("You") === "weak" ? "weak" : undefined) : undefined;
      const draw = rng.next();
      toAct--;
      if (saw === "strong") {
        stillIn = stillIn.filter((s) => s !== seat);
        tell({ kind: "move", who: seat, move: "fold", saw });
      } else if (toCall === 0) {
        if (draw < 0.55 && saw !== "weak") {
          if (seat === "You" && draw < 0.04) {
            stillIn = stillIn.filter((s) => s !== seat);
            tell({ kind: "move", who: seat, move: "fold", freeFold: true });
          } else tell({ kind: "move", who: seat, move: "check" });
        } else {
          level += bet;
          put[seat] += level - inRound[seat];
          inRound[seat] = level;
          lastBetBy = seat;
          callers = [];
          if (kind[seat] === "nothing") bluff[seat] = true;
          toAct = stillIn.length - 1;
          tell({ kind: "move", who: seat, move: "bet", overBet: seat === "You" && draw > 0.95, allIn: seat === "You" && draw > 0.98, saw });
        }
      } else if (draw < 0.2 && saw !== "weak") {
        stillIn = stillIn.filter((s) => s !== seat);
        tell({ kind: "move", who: seat, move: "fold" });
      } else if (raises < G.maxRaisesPerRound && (draw > 0.75 || saw === "weak")) {
        raises++;
        const raised = lastBetBy;
        level += bet;
        put[seat] += level - inRound[seat];
        inRound[seat] = level;
        lastBetBy = seat;
        callers = [];
        if (kind[seat] === "nothing") bluff[seat] = true;
        toAct = stillIn.length - 1;
        tell({ kind: "move", who: seat, move: "raise", raised: raised ?? undefined, lastRaise: raises === G.maxRaisesPerRound, saw });
      } else {
        put[seat] += level - inRound[seat];
        inRound[seat] = level;
        callers.push(seat);
        tell({ kind: "move", who: seat, move: "call", allIn: seat === "You" && draw > 0.72 });
      }
    }
    return { lastBetBy, callers };
  };

  const playHand = (keys = false) => {
    hand++;
    waitFor("Sal", false);
    for (const s of order) {
      kind[s] = rng.pick(KINDS);
      bluff[s] = false;
    }
    stillIn = [...order];
    const put: Record<Seat, number> = { Sal: 0, Vince: 0, Donnie: 0, You: 0 };
    for (const s of order) put[s] = G.stackValue * G.anteStacks;
    tell({ kind: "hand.start", hand });
    wait(rng.pick([1, 2, 3, 8, 17]));
    tell({ kind: "ante.paid" });
    waitFor("Sal", false);
    tell({ kind: "shuffle.start" });
    wait(rng.range(2, 4));
    waitFor("Sal", false);
    tell({ kind: "deal.done" });
    let last = bettingRound("before_draw", put);
    if (stillIn.length > 1) {
      tell({ kind: "draw.start" });
      for (const seat of order) {
        if (!stillIn.includes(seat)) continue;
        waitFor(seat, true);
        tell({ kind: "draw.turn", who: seat });
        wait(rng.range(0.8, 2.5));
        if (seat === "You" && rng.chance(0.05)) tell({ kind: "draw.too_many" });
        tell({ kind: "draw.swap", who: seat, count: rng.int(4) });
        kind[seat] = rng.pick(KINDS);
        if (kind[seat] !== "nothing") bluff[seat] = false;
      }
      last = bettingRound("after_draw", put);
    }
    const pot = order.reduce((sum, s) => sum + put[s], 0) * (rng.chance(0.15) ? 3 : 1);
    if (stillIn.length > 1) {
      waitFor("Sal", false);
      tell({ kind: "showdown.start" });
      for (const seat of order) {
        if (!stillIn.includes(seat)) continue;
        wait(0.7);
        tell({ kind: "hand.shown", who: seat, handKind: kind[seat] });
      }
      const best = Math.max(...stillIn.map((s) => RANK.indexOf(kind[s] as HandKind)));
      const top = stillIn.filter((s) => RANK.indexOf(kind[s] as HandKind) === best);
      const exact = top.length > 1 && rng.chance(0.15);
      const winners = exact ? top.slice(0, 2) : [top[0]];
      wait(0.5);
      tell({ kind: "pot.end", winners, pot, by: "showdown", putIn: put, losers: stillIn.filter((s) => !winners.includes(s)), tie: exact ? "exact" : top.length > 1 ? "high_card" : null, lastBetBy: last.lastBetBy, called: last.callers.length > 0, calledBy: last.callers });
      if (keys) tell({ kind: winners.includes("You") ? "keys.won" : "keys.lost" });
    } else {
      const w = stillIn[0];
      wait(0.5);
      tell({ kind: "pot.end", winners: [w], pot, by: "fold", putIn: put, losers: [], tie: null, lastBetBy: last.lastBetBy, called: false, calledBy: [], winnerBluffing: !!bluff[w] });
      if (w === "You" && rng.chance(0.5)) tell({ kind: "player.shows", handKind: kind.You });
      if (keys) tell({ kind: w === "You" ? "keys.won" : "keys.lost" });
    }
    wait(1);
    waitFor("Sal", false);
    tell({ kind: "pot.pushed" });
    for (const s of order) delete kind[s];
    if (rng.chance(0.08)) tell({ kind: "top_up", who: rng.pick(MEN as Man[]) });
    wait(rng.range(1, 3));
  };

  tell({ kind: "night.start", nightNumber: (options.memory?.nightsPlayed ?? 0) + 1, lastNightBust: options.memory?.lastNightBust ?? false });
  wait(1);
  for (let i = 0; i < options.hands; i++) playHand();
  if (options.ending === "bust") {
    waitFor("Sal", false);
    tell({ kind: "player.broke" });
    tell({ kind: "keys.offer" });
    wait(G.keysHoldSeconds / 2);
    tell({ kind: "keys.in" });
    playHand(true);
  } else if (options.ending === "keeps_keys") {
    waitFor("Sal", false);
    tell({ kind: "player.broke" });
    tell({ kind: "keys.offer" });
    wait(G.keysHoldSeconds + 3);
    tell({ kind: "keys.kept" });
  } else {
    tell({ kind: "player.leaves", money: rng.chance(0.5) ? G.startMoney + 60 : 40 });
  }
  wait(30);
  tell({ kind: "night.end" });
  night.notes = talk.takeNotes();
  night.memory = talk.memory();
  return night;
};
