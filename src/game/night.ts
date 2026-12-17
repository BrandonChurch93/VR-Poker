// A whole night as a program with no picture (kit/08-BUILD-ORDER.md, Phase 1): from sitting down to
// going bust or leaving. The night steps the tick clock one tick at a time, lets the dealer, the men
// and a made-up player each do their next thing when its time has come, and gives out a list of
// everything that happened, in order, each with its tick.
// Nothing random or clock-based decides anything here: the cards and the men use the seeded streams
// of src/core/random.ts ("deal", "man.<name>"), the pace of the table uses the stream "pace", the
// made-up player the stream "player", and time is the tick of src/core/tick.ts. The same seed gives
// the same night, byte for byte.
// The talk joins through a plain hook (src/game/events.ts, NightHook): the night calls it with each
// happening and prints the lines it answers with. The night knows nothing else about the talk.
import { clockNumbers, config as showcase } from "../core/config";
import { createRandom, type Random } from "../core/random";
import { TickClock } from "../core/tick";
import type { GameEvent, HookLine, NightHook, NightHookObject, NudgeDue, ReaderCards, ReaderHand, SeatName, TableView, Why } from "./events";
import { Game, type PlayerInput, type Step, type StepKind } from "./game";
import { paceSeconds } from "./gaps";
import { gameNumbers, ticksOf, type GameNumbers } from "./numbers";
import { madeUpNightPlayer, type NightPlayer, type ScriptedThing } from "./player";
import { Referee } from "./referee";
import type { Card } from "./events";

export interface NightOptions {
  /** The night's seed. Left out, it is the config's seed. */
  readonly seed?: number;
  /** The talk, or anything else that wants to hear each happening and may answer with lines. */
  readonly hook?: NightHook;
  readonly nightNumber?: number;
  readonly lastNightBust?: boolean;
  readonly numbers?: GameNumbers;
  /**
   * In place of the seeded made-up player. Null: nobody plays for the player here; his moves are handed
   * to each tick from outside (the engine's move reader), and the night only waits, nudges and times the keys hold.
   */
  readonly player?: NightPlayer | null;
  /** The night's seeded streams, when the caller already has them (the engine). Left out, they are made from the seed. */
  readonly random?: Random;
  /** False: the lines for the reader of the night on paper are left out (the engine has no reader). Left out, they are made. */
  readonly forReader?: boolean;
  /** Things the player does at set points on top of his play (the buy menu's happenings, hands on the men). */
  readonly things?: readonly ScriptedThing[];
  /** For tests and presets only: the deck of a hand in place of a shuffled one. */
  readonly stackedDeck?: (handNumber: number, deal: number) => Card[] | null;
  /** A stop for a night that would not end: the night throws past this many ticks. Left out, it is 12 hours of ticks. */
  readonly maxTicks?: number;
}

export interface NightResult {
  readonly seed: number;
  readonly nightNumber: number;
  /** Everything that happened, in order, each with its tick. */
  readonly events: readonly GameEvent[];
  readonly ticks: number;
  readonly seconds: number;
  readonly handsPlayed: number;
  readonly endReason: string;
  readonly playerDollars: number;
  /** What the referee (src/game/referee.ts) found against the rules. Empty in a night that went by the rules. */
  readonly refereeProblems: readonly string[];
  /** The last state of the table. */
  readonly view: TableView;
}

/** Whose line a step waits on: a dealer's step is Sal's. */
const DEALER_STEPS: ReadonlySet<StepKind> = new Set(["start_hand", "shuffle", "deal", "finish_deal", "open_round", "open_draw", "call_for_cards", "name_pot", "push_pot", "end_hand", "end_night"]);

/** A night that is stepped one tick at a time by its caller. runNight steps it to the end; the engine steps it with the world. */
export interface Night {
  readonly seed: number;
  readonly game: Game;
  /** Everything that has happened so far, in order. */
  readonly events: readonly GameEvent[];
  /** The tick the night is at. */
  readonly tick: number;
  readonly over: boolean;
  /** What the table waits for now and from whom, and the tick that wait began on. */
  pending(): Step | null;
  readonly waitingSince: number;
  /** Earliest scheduled attempt at the pending move. A gate may defer it.
   * A human turn has no scheduled move; never expose the previous actor's time. */
  readonly nextStepTick: number | null;
  /** The tick the next nudge of a slow player comes due on (nudge_due is recorded on it while he still has
   * not moved), by the nudge times of the step he is waited on at. Null when the table waits on a man, on a
   * step with no nudges, or when every nudge of this wait has been said. Read only: nothing is counted or moved.
   * B10269 (trial): while an ante nudge is held it stays the tick the wait ran out on, a tick that is past: the
   * nudge may then be told on any tick up to the hold's last (lastNudgeHold.untilTick). */
  readonly nextNudgeTick: number | null;
  /** A number that goes up each time the thing waited for changes. */
  readonly stepNumber: number;
  /**
   * Steps one tick. `given` are the player's moves that commit on this tick (only read when the night has no player of its own).
   * `reading` (B10269, trial) are the moves his hands have made that the reader has not committed yet: what
   * `world.hands.reading` holds on this tick. Left out, nothing is ever held.
   */
  step(given?: readonly PlayerInput[], reading?: readonly PendingRead[]): void;
  /**
   * B10269 (trial): the last ante nudge that was held back, or null when none has been, so that no hold is silent:
   * which nudge, the tick its wait ran out, the tick it could be held to at the longest, and how the hold ended.
   * One record, the last: no list of them is kept.
   */
  readonly lastNudgeHold: NudgeHold | null;
  result(): NightResult;
}

/** B10269 (trial): a move of the player's hands that the reader holds and has not committed yet (world.hands.reading). */
export interface PendingRead {
  readonly sinceTick: number;
  readonly commitTick: number;
  readonly input: PlayerInput;
}
/** B10269 (trial): one ante nudge held back for a stack of the player's that lies past his line and is not yet read. */
export interface NudgeHold {
  readonly hand: number;
  readonly which: number;
  /** The tick the game's wait ran out on: nudge_due stood on it before B10269. */
  readonly dueTick: number;
  /** The last tick of the hold at the longest: the tick the reader said it commits on, as said on dueTick. Never moved later. */
  readonly untilTick: number;
  /** The tick the hold ended on, or -1 while it lasts. */
  endTick: number;
  /**
   * "wait_over": the wait on his ante ended while the nudge was held (the ante was taken, or he left the table or
   * the night ended), and no nudge was told. Else the nudge was told on endTick: "not_pending" (the reader no
   * longer held an ante that would pay: the stack was taken back, or its push was refused), or "time_ran_out"
   * (untilTick came and the ante was not taken).
   */
  ended: "" | "wait_over" | "not_pending" | "time_ran_out";
}

/** Plays one whole night and gives out its list. */
export const runNight = (options: NightOptions = {}): NightResult => {
  const night = createNight(options);
  while (!night.over) night.step();
  return night.result();
};

/** Sits the night down at tick 0, ready to be stepped. */
export const createNight = (options: NightOptions = {}): Night => {
  const n = options.numbers ?? gameNumbers();
  const seed = options.seed ?? showcase.seed;
  const random = options.random ?? createRandom(seed);
  const forReader = options.forReader ?? true;
  const pace = random.stream("pace");
  const clock = new TickClock(clockNumbers());
  const hook: NightHookObject | null = !options.hook ? null : typeof options.hook === "function" ? { tell: options.hook } : options.hook;
  const player: NightPlayer | null = options.player === null ? null : (options.player ?? madeUpNightPlayer(random, n));
  const referee = new Referee(n);
  const maxTicks = options.maxTicks ?? 12 * 3600 * n.tickHz;

  const events: GameEvent[] = [];
  // Lines the hook answered with that start on a later tick, kept in the order they came.
  const waiting: HookLine[] = [];
  let telling = false;
  const toTell: GameEvent[] = [];

  const game: Game = new Game({
    seed,
    random,
    numbers: n,
    nightNumber: options.nightNumber,
    lastNightBust: options.lastNightBust,
    stackedDeck: options.stackedDeck,
    // B180: the tells of a deal show on the tick `deal_done` stood on before B162 (see `tellsDueTick`).
    holdDealTells: true,
    onEvent: (e) => record(e),
  });

  const say = (line: HookLine) => {
    const event: GameEvent = { kind: "line_said", tick: clock.tick, hand: game.view().handNumber, line };
    events.push(event);
  };
  const take = (lines: readonly HookLine[] | void) => {
    if (!lines) return;
    for (const line of lines) {
      if (line.startTick !== undefined && line.startTick > clock.tick) waiting.push(line);
      else say(line);
    }
  };
  /**
   * For the reader of the night on paper only: the cards the seats hold, put on the night's list.
   * It is read off the table as it is; no seeded stream is drawn from. The hook is not told and the
   * referee does not see it, so nothing can react to it.
   */
  const readerCards = (when: ReaderCards["when"], at: GameEvent): void => {
    if (!forReader) return;
    const view = game.view();
    const hands: ReaderHand[] = [];
    for (const seat of n.order) {
      const s = view.seats[seat];
      if (!s.inHand || s.cards.length !== 5 || s.handKind === null || s.handName === null) continue;
      hands.push({ seat, cards: [...s.cards], handKind: s.handKind, name: s.handName });
    }
    if (hands.length) events.push({ kind: "reader_cards", tick: at.tick, hand: at.hand, when, hands });
  };
  /**
   * For the reader only: the made-up player's reason, put on the move, the swap or the refused try
   * that his input just became. The happening on the list is swapped for a copy that carries the
   * reason; the hook was told the happening before, without it.
   */
  const readerWhy = (from: number, why: Why): void => {
    for (let i = from; i < events.length; i++) {
      const e = events[i];
      if (((e.kind === "move" || e.kind === "cards_swapped") && e.seat === "You") || e.kind === "move_refused") {
        events[i] = { ...e, readerWhy: why };
        return;
      }
    }
  };
  /** Puts a happening on the list and tells the hook. A happening raised while the hook is being told waits its turn. */
  function record(e: GameEvent): void {
    // The draw is over when the betting after it is opened or skipped: the reader's line comes first.
    if ((e.kind === "betting_round_started" || e.kind === "betting_round_skipped") && e.round === "after_draw") readerCards("after_draw", e);
    events.push(e);
    if (e.kind === "deal_done") readerCards("after_deal", e);
    referee.see(e);
    if (!hook) return;
    toTell.push(e);
    if (telling) return;
    telling = true;
    while (toTell.length) take(hook.tell(toTell.shift()!, game.view()));
    telling = false;
  }

  const seconds = (value: number | readonly [number, number]) => (typeof value === "number" ? value : pace.range(value[0], value[1]));
  /** How long the table takes before a step of the dealer's or a man's. */
  const waitBefore = (step: Step): number => {
    switch (step.what) {
      case "start_hand":
        return seconds(paceSeconds.beforeAnteCall);
      case "ante":
        return seconds(paceSeconds.manAnte);
      case "match_keys":
        return seconds(paceSeconds.manMatchesKeys);
      case "shuffle":
        return seconds(paceSeconds.beforeShuffle);
      case "deal":
        return seconds(paceSeconds.shuffle);
      case "finish_deal":
        // Rulings B112 and B133: the cards get their names at `deal_done` and Sal deals them from there. So the
        // twenty cards' own time (`paceSeconds.deal`) is no longer waited here, before the names; it is waited
        // after them, before the round opens. The same number, once a hand, so a hand is as long as it was.
        return 0;
      case "open_round":
        // After the deal: the twenty cards' time, then the wait before the betting, less the one tick that
        // `finish_deal` itself took (a wait of 0 is still one tick). So the round opens on the very tick it
        // opened on before B162, and every later tick of the night is the same. After the draw: as before.
        if (afterDeal) {
          const deal = seconds(paceSeconds.deal);
          // B180: the tells the game holds back at `deal_done` show when the twenty cards' time is over, the
          // tick `deal_done` stood on before B162.
          tellsDueTick = clock.tick + ticksOf(n, deal) - 1;
          return deal + seconds(paceSeconds.beforeBetting) - 1 / n.tickHz;
        }
        return seconds(paceSeconds.beforeBetting);
      case "turn":
        return seconds(paceSeconds.manMove);
      case "open_draw":
        return seconds(paceSeconds.beforeDraw);
      case "draw":
        return seconds(paceSeconds.manDraw);
      case "call_for_cards":
        return seconds(paceSeconds.beforeShowdown);
      case "show":
        return seconds(paceSeconds.manShows);
      case "name_pot":
        return seconds(paceSeconds.readingTheHands);
      case "push_pot":
        return seconds(paceSeconds.potPush);
      case "end_hand":
        return seconds(paceSeconds.gatherCards);
      case "end_night":
        return seconds(paceSeconds.goodNight);
      default:
        return 0;
    }
  };

  // The step being waited on, when it came up, and when its doer is ready.
  let step: Step | null = null;
  let stepCameTick = 0;
  let dueTick = 0;
  let meanwhileAsked = false;
  let stepNumber = 0;
  /** True while the step waited on came straight after `finish_deal`. */
  let afterDeal = false;
  /** B180: the tick the tells of the deal show on (the tick `deal_done` stood on before B162), or null. */
  let tellsDueTick: number | null = null;
  // The player's plan for a step of his own.
  let planInput: PlayerInput | "keep_keys" | null = null;
  // His reason for it, for the reader of the night on paper. Null when the plan gave none.
  let planWhy: Why | null = null;
  let refusedTries = 0;
  let nudgesSaid = 0;
  // B10269 (trial): the ante nudge that is held back now, or null; and the last hold there was (the same one while it lasts).
  let nudgeHold: NudgeHold | null = null;
  let lastNudgeHold: NudgeHold | null = null;
  const thingsLeft = [...(options.things ?? [])];

  const nudgeTimes = (s: Step): { about: NudgeDue["about"]; at: readonly number[] } | null => {
    if (s.actor !== "You") return null;
    if (s.what === "ante") return { about: "ante", at: n.anteNudgeSeconds };
    if (s.what === "turn") return { about: "turn", at: n.turnNudgeSeconds };
    if (s.what === "draw") return { about: "draw", at: n.turnNudgeSeconds };
    if (s.what === "show") return { about: "show", at: n.turnNudgeSeconds };
    return null;
  };

  const planPlayer = () => {
    if (!player) return;
    const plan = player.plan(step!, game.view(), refusedTries);
    planInput = plan.input;
    planWhy = plan.decidedBy !== undefined ? { code: plan.decidedBy, words: plan.why } : null;
    dueTick = clock.tick + ticksOf(n, plan.waitSeconds);
  };
  /** Looks at what is pending; when it is a new step, sets its clock. */
  const look = () => {
    const now = game.pending();
    if (now === step) return;
    // The round that opens after `finish_deal` is the one the dealt cards fly before.
    afterDeal = step?.what === "finish_deal";
    step = now;
    stepCameTick = clock.tick;
    stepNumber++;
    meanwhileAsked = false;
    refusedTries = 0;
    nudgesSaid = 0;
    if (nudgeHold) {
      // The step that was waited on is over while its nudge was held (the ante was taken, he left, the night
      // ended): the hold ends with it, so no hold of one ante is carried to another step or another hand.
      nudgeHold.endTick = clock.tick;
      nudgeHold.ended = "wait_over";
      nudgeHold = null;
    }
    planInput = null;
    planWhy = null;
    if (!step) return;
    if (step.actor === "You") planPlayer();
    else dueTick = clock.tick + ticksOf(n, waitBefore(step));
  };
  const stillAt = (s: Step): boolean => step === s;
  const tryInput = (input: PlayerInput): boolean => {
    const counted = game.player(input);
    look();
    return counted;
  };

  game.tick = clock.tick;
  game.startNight();
  look();

  let closed = false;
  const tickOnce = (given: readonly PlayerInput[], reading: readonly PendingRead[]): void => {
    if (game.over) return;
    if (clock.tick > maxTicks) throw new Error(`The night with seed ${seed} did not end in ${maxTicks} ticks.`);
    game.tick = clock.tick;
    if (tellsDueTick !== null && clock.tick >= tellsDueTick) {
      tellsDueTick = null;
      game.showDealTells();
    }
    const view = game.view();

    // Things the player's script holds for this point of this hand.
    for (let i = 0; i < thingsLeft.length && !game.over; ) {
      const thing = thingsLeft[i];
      if (thing.hand < view.handNumber || (thing.hand === view.handNumber && thing.at === game.view().stage)) {
        thingsLeft.splice(i, 1);
        if (thing.hand === view.handNumber) tryInput(thing.input);
      } else i++;
    }

    const current = step as Step | null;
    if (current && !game.over) {
      if (current.actor === "You") {
        // The nudges for a slow player. The game never moves for him.
        const nudges = nudgeTimes(current);
        const nudgeIsDue = (): boolean => !!nudges && nudgesSaid < nudges.at.length && clock.tick - stepCameTick >= ticksOf(n, nudges.at[nudgesSaid]);
        const tellNudge = (): void => {
          record({ kind: "nudge_due", tick: clock.tick, hand: view.handNumber, about: nudges!.about, which: nudgesSaid + 1, seconds: nudges!.at[nudgesSaid] });
          nudgesSaid++;
        };
        // B10269 (trial): the ante's nudge is told after this tick's own moves have been tried (below), so an ante
        // taken on the very tick the wait runs out is not nudged. The nudges of a turn, a draw and a show keep
        // their place: they are told first, as before.
        const anteNudge = nudges?.about === "ante";
        if (!anteNudge && nudgeIsDue()) tellNudge();
        if (!player) {
          // His moves come from outside, on the tick each commits.
          for (const input of given) if (!game.over) tryInput(input);
          // He kept the keys for the whole of the hold: the night times it.
          if (!game.over && stillAt(current) && current.what === "stake_keys" && clock.tick - stepCameTick >= ticksOf(n, n.keysHoldSeconds)) {
            game.keysHoldRanOut();
            look();
          }
        } else if (clock.tick >= dueTick) {
          if (planInput === "keep_keys") {
            game.keysHoldRanOut();
            look();
          } else if (planInput) {
            const input: PlayerInput = planInput;
            const why = planWhy;
            const from = events.length;
            const counted = tryInput(input);
            if (why) readerWhy(from, why);
            if (!counted && stillAt(current)) {
              // A wrong try: the turn is still his, and he tries again.
              refusedTries++;
              if (refusedTries > 20) throw new Error(`The made-up player was refused 20 times in a row at ${current.what} (seed ${seed}, tick ${clock.tick}).`);
              planPlayer();
            }
          }
        }
        // B10269 (trial): the ante is still waited for after this tick's moves, and its wait has run out.
        if (anteNudge && !game.over && stillAt(current) && nudgeIsDue()) {
          // A stack of his that lies past his line, let go, and that the reader will tell as an ante that pays:
          // the nudge is held for it, ONCE and for no longer than the reader's own commit time. It is held from
          // the tick the wait ran out to the tick the reader said then that it commits on, and that tick is never
          // moved later: a stack taken up and laid again does not hold the nudge longer. An idle player, a stack
          // taken back and a push that would not pay are nudged as before. The later nudges keep their own times.
          const need = Math.min(n.anteStacks, view.seats.You.stacks);
          const commitTicks = ticksOf(n, n.commitSeconds);
          // A reading that is not whole (no move, ticks that are no whole numbers, a let-go that is still to come, a
          // commit that is past or further off than one commit time) holds nothing. Nothing here pays an ante or
          // tells the game a move: only the game's own taking of a committed move ends the wait.
          const pays = (Array.isArray(reading) ? reading : []).find((r) =>
            !!r && !!r.input && r.input.do === "push_stacks" && Number.isInteger(r.input.stacks) && r.input.stacks >= need && need > 0 &&
            Number.isInteger(r.sinceTick) && Number.isInteger(r.commitTick) &&
            r.sinceTick <= clock.tick && r.commitTick > clock.tick && r.commitTick - clock.tick <= commitTicks);
          const which = nudgesSaid + 1;
          if (!nudgeHold && pays) {
            nudgeHold = { hand: view.handNumber, which, dueTick: clock.tick, untilTick: pays.commitTick, endTick: -1, ended: "" };
            lastNudgeHold = nudgeHold;
          } else if (nudgeHold && pays && clock.tick < nudgeHold.untilTick) {
            // still held
          } else {
            if (nudgeHold) {
              nudgeHold.endTick = clock.tick;
              nudgeHold.ended = pays ? "time_ran_out" : "not_pending";
              nudgeHold = null;
            }
            tellNudge();
          }
        }
      } else if (!player) {
        // What he does while a man's or the dealer's step is waited on (getting up between hands included).
        for (const input of given) if (!game.over) tryInput(input);
        if (!game.over && stillAt(current) && clock.tick >= dueTick) {
          const who: SeatName = DEALER_STEPS.has(current.what) ? n.dealer : current.actor;
          if (!hook?.mayMove || hook.mayMove(who, clock.tick, game.view())) {
            game.advance();
            look();
          }
        }
      } else if (current.what === "start_hand" && view.handNumber > 0 && !view.nightOver && player.leavesNow(view)) {
        // Between hands he may get up.
        tryInput({ do: "leave" });
      } else {
        if (!meanwhileAsked) {
          meanwhileAsked = true;
          const input = player.meanwhile(current, view);
          if (input) tryInput(input);
        }
        if (stillAt(current) && clock.tick >= dueTick) {
          // A man does not move while he is saying a line; a dealer's step waits on Sal.
          const who: SeatName = DEALER_STEPS.has(current.what) ? n.dealer : current.actor;
          if (!hook?.mayMove || hook.mayMove(who, clock.tick, game.view())) {
            game.advance();
            look();
          }
        }
      }
    }

    // The hook's own step, and the lines that have come due.
    if (hook?.step && !game.over) take(hook.step(clock.tick, game.view()));
    for (let i = 0; i < waiting.length; ) {
      if ((waiting[i].startTick ?? 0) <= clock.tick) say(waiting.splice(i, 1)[0]);
      else i++;
    }
    if (!game.over) clock.advance();
    // Lines still waiting when the night ended are printed at its last tick, so that none is lost.
    if (game.over && !closed) {
      closed = true;
      for (const line of waiting.splice(0)) say(line);
    }
  };

  const result = (): NightResult => {
  const last = game.view();
  return {
    seed,
    nightNumber: last.nightNumber,
    events,
    ticks: clock.tick,
    seconds: clock.tick / n.tickHz,
    handsPlayed: last.handNumber,
    endReason: last.nightEndReason ?? "",
    playerDollars: last.seats.You.stacks * n.stackValue,
    refereeProblems: referee.problems,
    view: last,
  };
  };

  return {
    seed,
    game,
    events,
    get tick() {
      return clock.tick;
    },
    get over() {
      return game.over;
    },
    pending: () => step,
    get waitingSince() {
      return stepCameTick;
    },
    get nextStepTick() {
      if (game.over || !step) return null;
      if (step.actor !== "You" || player) return dueTick;
      return step.what === "stake_keys" ? stepCameTick + ticksOf(n, n.keysHoldSeconds) : null;
    },
    get nextNudgeTick() {
      if (game.over || !step) return null;
      const nudges = nudgeTimes(step);
      return nudges && nudgesSaid < nudges.at.length ? stepCameTick + ticksOf(n, nudges.at[nudgesSaid]) : null;
    },
    get stepNumber() {
      return stepNumber;
    },
    step: (given = [], reading = []) => tickOnce(given, reading),
    get lastNudgeHold() {
      return lastNudgeHold;
    },
    result,
  };
};
