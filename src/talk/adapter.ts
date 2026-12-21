// THE JOIN WITH THE GAME. A thin adapter: it turns the happenings of src/game/events.ts into the
// talk's own (src/talk/facts.ts) and the talk's answers into the lines the night prints.
// It decides nothing. Everything that chooses a line is in the engine.
import type { GameEvent, HookLine, NightHookObject, SeatName, TableView as GameView } from "../game/events";
import type { ShowcaseConfig } from "../core/config";
import { isVinceMiss } from "../core/dart-miss";
import { LINE, SHOP_EVENT } from "./data";
import { createTalk, type Talk, type TalkNote, type TalkOptions, type TalkPicks } from "./engine";
import { TABLE_KINDS, type Happening, type HandKind, type Man, type Said, type Seat, type TableView, type TalkMemory } from "./facts";

export interface NightTalkOptions {
  seed: number;
  /** What the browser kept from earlier nights on this device. Left out, this is a first night. */
  memory?: TalkMemory;
  config?: ShowcaseConfig;
  /** Seconds a row lasts once it has a voice file (the sound's `lineSeconds`). */
  lineSeconds?: (lineId: string) => number | undefined;
  /** May this line be called now (the sound's `lineReady`)? Never given in a capture. See TalkOptions. */
  lineReady?: (lineId: string) => boolean;
  /** For the take of a review piece only. See TalkPicks in the engine. */
  picks?: TalkPicks;
  /** Where a shipped sound sounds (the sound's `soundingSpanOf`): how long the siren sounds. See TalkOptions. */
  soundingSpan?: TalkOptions["soundingSpan"];
  /** A paid order is waiting, as seen by the live or recorded table. */
  paidOrderWaits?: TalkOptions["paidOrderWaits"];
  boomboxPlaying?: TalkOptions["boomboxPlaying"];
  /** Talk condition `sal=bald` from the live ShopEngine (defaults to true when no shop is wired). */
  salBald?: () => boolean;
  /** Talk condition `donnie_mustache=whole` from the live ShopEngine (defaults to true when no shop is wired). */
  donnieMustacheWhole?: () => boolean;
}

/** The hook a night takes, with the talk behind it for whoever wants more than the printed lines. */
export interface NightTalk extends Required<NightHookObject> {
  readonly talk: Talk;
  /** Everything the talk answered with since the last call: lines, wordless sounds, cues, acts without a word, and lines stopped. */
  takeSaid(): Said[];
  takeNotes(): TalkNote[];
  memory(): TalkMemory;
  /**
   * One line on request, at this tick (the address's `line`, the review menu): see Talk.sayLine.
   * False for an id that is no row of script/lines.json said by one of the three men.
   * What it starts is in the next `takeSaid()`, and the night is handed it with the talk's next answer.
   */
  sayLine(lineId: string, tick: number): boolean;
  /**
   * A siren is due (the room's schedule): see Talk.sirenDue. The talk starts it itself at the first calm
   * table, and what it then says is in a later `takeSaid()` like any line. It moves no clock.
   */
  sirenDue(): boolean;
  /** Names the game raised that the talk does not know. Should stay empty. */
  readonly unknownNames: string[];
}

const kindOf = (k: string | null | undefined): HandKind | undefined => (k == null ? undefined : k === "high_card" ? "nothing" : (k as HandKind));
const KNOWN: ReadonlySet<string> = new Set<string>(TABLE_KINDS);

/** What the night prints for a row: a spoken line's words as the script has them; for a wordless
 *  sound or a cue, the script's description of it in round brackets, so nobody reads it as said. */
const wordsOf = (lineId: string): string => {
  const row = LINE.get(lineId);
  return !row ? "" : row.kind === "line" ? row.text : `(${row.text})`;
};

/** One happening of the game in the talk's words. Most have one; some have none; none decide anything. */
export const toHappenings = (e: GameEvent, view: GameView | null, cfg: { stackValue: number }, unknown: string[] = []): Omit<Happening, "tick">[] => {
  switch (e.kind) {
    case "night_started":
      return [{ kind: "night.start", nightNumber: e.nightNumber, lastNightBust: e.lastNightBust }];
    case "night_ended":
      return [{ kind: "night.end" }];
    case "player_left":
      return [{ kind: "player.leaves", money: e.dollars }];
    case "hand_started":
      // The talk's hand starts at Sal's ante call. The hand for the keys has none, so it starts here.
      return e.keysHand ? [{ kind: "hand.start", hand: e.hand, keysHand: true, nudgesTold: true }] : [];
    case "ante_called":
      // The game waits on the player's ante only when the three men have paid theirs (src/game/game.ts, nextAnte).
      // It takes his push earlier if he makes one (MEASURED night.later seed 93, tick 850; tests/talk.antenudge).
      // The game counts the ante nudges itself, from the tick the turn to pay comes to the player, and tells each
      // as nudge_due (below). The talk says them on the game's word and keeps no second clock for them.
      return [{ kind: "hand.start", hand: e.hand, menFirst: true, nudgesTold: true }];
    case "ante_paid":
      return e.seat === "You" ? [{ kind: "ante.paid" }] : [{ kind: "ante.man", who: e.seat }];
    case "shuffle_started":
      return [{ kind: "shuffle.start" }];
    case "deal_done":
      return [{ kind: "deal.done" }];
    case "betting_round_started":
      return [{ kind: "round.start", round: e.round, playerIn: view ? view.seats.You.inHand : true }];
    case "turn_started":
      return [{ kind: "turn.start", who: e.seat, toCall: e.toCallDollars, firstFacingBet: e.playersFirstTurnFacingABet }];
    case "player_all_in":
      // Bets, calls and raises already set off B5.m03 with the dealer's call, on the move's cause.
      return e.firstTonight && (e.by === "ante" || e.by === "spending") ? [{ kind: "player.all_in" }] : [];
    case "move":
      return [
        {
          kind: "move",
          who: e.seat,
          move: e.move,
          lastRaise: e.lastRaiseAllowed,
          allIn: e.allIn,
          raised: e.raisedWhose ?? undefined,
          freeFold: e.foldedWhenCheckWasFree,
          overBet: e.stacksSlidBack > 0,
          saw: e.why?.code === "saw_strong" ? "strong" : e.why?.code === "saw_weak" ? "weak" : undefined,
        },
      ];
    case "move_refused":
      return e.reason === "out_of_turn" ? [{ kind: "move.out_of_turn" }] : e.reason === "too_many_cards" ? [{ kind: "draw.too_many" }] : [];
    case "draw_started":
      return [{ kind: "draw.start" }];
    case "draw_turn_started":
      return [{ kind: "draw.turn", who: e.seat }];
    case "cards_swapped":
      return [{ kind: "draw.swap", who: e.seat, count: e.count }];
    case "showdown_started":
      return [{ kind: "showdown.start" }];
    case "hand_shown":
      return [{ kind: "hand.shown", who: e.seat, handKind: kindOf(e.handKind) }];
    case "pot_ended": {
      const putIn: Partial<Record<Seat, number>> = {};
      for (const seat of Object.keys(e.putInStacks) as SeatName[]) putIn[seat] = e.putInStacks[seat] * cfg.stackValue;
      return [
        {
          kind: "pot.end",
          winners: [...e.winners],
          pot: e.potDollars,
          by: e.endedBy === "showdown" ? "showdown" : "fold",
          putIn,
          losers: [...e.lostAtTheEnd],
          tie: e.tie,
          lastBetBy: e.lastBetOrRaiseBy,
          called: e.lastBetOrRaiseCalled,
          winnerBluffing: e.winnerWasBluffing,
        },
      ];
    }
    case "player_showed_after_win":
      return [{ kind: "player.shows", handKind: e.lessThanAPair ? "nothing" : kindOf(e.handKind) }];
    case "pot_pushed":
      return [{ kind: "pot.pushed" }];
    case "man_tops_up":
      return [{ kind: "top_up", who: e.man }];
    case "out_of_money":
      return [{ kind: "player.broke" }];
    case "keys_offered":
      return [{ kind: "keys.offer" }];
    case "keys_staked":
      return [{ kind: "keys.in" }];
    case "keys_won":
      return [{ kind: "keys.won" }];
    case "keys_lost":
      return [{ kind: "keys.lost" }];
    case "keys_kept":
      return [{ kind: "keys.kept" }];
    case "cards_seen":
      return [{ kind: "cards.seen", seenBy: [...e.by] as Man[] }];
    case "drink_poured_for":
      return [{ kind: "pour.for", man: e.man }];
    case "thing_done": {
      // The name is the talk's own name for a thing of the room, or an event of script/shop_events.json.
      if (!KNOWN.has(e.name) && !SHOP_EVENT.has(e.name)) {
        if (!unknown.includes(e.name)) unknown.push(e.name);
        return [];
      }
      // The tick the thing happened on is passed on as the game carries it (the lead's ruling B429, point 2 (a)).
      return [{
        kind: e.name as Happening["kind"], man: e.man ?? undefined, who: e.man ?? "You",
        ...(typeof e.happenedTick === "number" ? { happenedTick: e.happenedTick } : {}),
        ...(e.answerTo ? { answerTo: e.answerTo } : {}),
      }];
    }
    case "nudge_due":
      // The ante's nudges are the game's: game.anteNudgeSeconds after the turn to pay came to the player. Sal's
      // knock on the felt hangs on the same word, so the knock and the line have one cause and one tick.
      return e.about === "ante" ? [{ kind: "ante.nudge", count: e.which }]
        : [{ kind: "turn.nudge", waitingFor: e.about, count: e.which }];
    default:
      // Tells, rolls, money and the game's own notes carry nothing the talk answers.
      return [];
  }
};

/** The talk's read-only facts, read from the game's view of the table and live shop hair state. */
export const factsFrom = (
  latest: () => GameView | null,
  hair?: { salBald?: () => boolean; donnieMustacheWhole?: () => boolean },
): TableView => ({
  strength: (seat) => latest()?.seats[seat]?.strength ?? null,
  bluffing: (seat) => latest()?.seats[seat]?.bluffing ?? false,
  handKind: (seat) => kindOf(latest()?.seats[seat]?.handKind) ?? null,
  stillIn: (seat) => latest()?.stillIn.includes(seat) ?? true,
  salBald: () => (hair?.salBald ? hair.salBald() : true),
  donnieMustacheWhole: () => (hair?.donnieMustacheWhole ? hair.donnieMustacheWhole() : true),
  playerDollars: () => latest()?.seats.You?.dollars ?? null,
});

/**
 * Makes the talk for one night. Hand the answer to the night as its hook: it is called with what
 * just happened and answers with the lines to say (line id, speaker, tick, moment, and why).
 */
export const talkForANight = (options: NightTalkOptions): NightTalk => {
  let view: GameView | null = null;
  let payoutTicks = 0;
  let lastPayoutTick = -1;
  const talk = createTalk({
    seed: options.seed,
    payoutTicks: () => payoutTicks,
    memory: options.memory,
    config: options.config,
    lineSeconds: options.lineSeconds,
    lineReady: options.lineReady,
    picks: options.picks,
    soundingSpan: options.soundingSpan,
    paidOrderWaits: options.paidOrderWaits,
    boomboxPlaying: options.boomboxPlaying,
    view: factsFrom(() => view, {
      salBald: options.salBald,
      donnieMustacheWhole: options.donnieMustacheWhole,
    }),
  });
  const stackValue = (options.config?.game.stackValue ?? 0) || 10;
  let log: Said[] = [];
  let waiting: Said[] = [];
  // What a line on request started: already in the log, and still owed to the night for its printed lines.
  let owed: Said[] = [];
  const unknownNames: string[] = [];
  const lines = (said: Said[]): HookLine[] => {
    const fresh = [...waiting, ...said];
    const all = [...owed, ...fresh];
    waiting = [];
    owed = [];
    log.push(...fresh);
    return all
      .filter((s) => s.lineId && (s.what === "line" || s.what === "sound" || s.what === "cue"))
      .map((s) => ({ speaker: s.speaker, lineId: s.lineId as string, words: wordsOf(s.lineId as string), why: s.reason, ...(s.moment ? { momentId: s.moment } : {}), startTick: s.tick }));
  };
  return {
    talk,
    unknownNames,
    payoutHeld: (tick) => {
      if (tick <= lastPayoutTick) return;
      lastPayoutTick = tick;
      payoutTicks++;
    },
    tell: (e, v) => {
      view = v;
      const tick = Math.max(e.tick, talk.tick);
      // The final debit is told just before player_all_in on the same tick. Even its empty hook
      // advances speech, so retire the wait there too, before a call due exactly now can begin.
      // This is independent of firstTonight: only the spoken B5 reply is once per night.
      if ((e.kind === "player_all_in" && e.by === "spending") ||
          (e.kind === "money_spent" && v.round && v.turn === "You" && v.seats.You.stacks === 0)) {
        talk.spentAllIn(tick);
      }
      const missed = e.kind === "thing_done" && e.name === "use.darts.hit.vince" && isVinceMiss(e);
      return lines(talk.hook(tick, toHappenings(e, v, { stackValue }, unknownNames).map((h) =>
        missed ? { ...h, tick, vinceDartMiss: true as const } : { ...h, tick })));
    },
    step: (tick, v) => {
      view = v;
      return lines(talk.step(Math.max(tick, talk.tick)));
    },
    mayMove: (seat, tick, v) => {
      view = v;
      // What comes due on the way to this tick is kept and handed over with the next answer.
      waiting.push(...talk.step(Math.max(tick, talk.tick)));
      // The result is settled. Keep the table through Sal's goodbye on keeping the keys
      // (B9464), or through Vince's last word on losing them (B12271), not through other banter.
      if (v.nightEndReason === "kept_keys" && talk.keysFarewellPending("kept")) return false;
      if (v.nightEndReason === "lost_keys_hand" && talk.keysFarewellPending("lost")) return false;
      // A man who is talking is nudged only when it is his own turn, not when Sal is asked as the dealer.
      return talk.mayMove(seat, v.turn === seat);
    },
    takeSaid: () => {
      const taken = log;
      log = [];
      return taken;
    },
    takeNotes: () => talk.takeNotes(),
    memory: () => talk.memory(),
    sirenDue: () => talk.sirenDue(),
    sayLine: (lineId, tick) => {
      const answer = talk.sayLine(lineId, Math.max(tick, talk.tick));
      log.push(...answer.said);
      owed.push(...answer.said);
      return answer.ok;
    },
  };
};
