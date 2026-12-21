// The talk engine (kit/11-TALK.md). It is told what happens at the table, tick by tick, and decides
// which line is said, by whom, when and why. It has no picture and no sound.
// Nothing random or clock-based decides anything here: every draw comes from the seeded generator's
// "talk" stream, and every time is a tick. The same seed and the same happenings give the same talk.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { createRandom, type Stream } from "../core/random";
import { LINE, MOMENT, MOMENT_OF_ENTRY, REPLIES, type Entry, type LineRow, type Moment } from "./data";
import { blankView, firstNightMemory, MEN, type Happening, type HandKind, type Man, type Said, type Seat, type TableView, type TalkMemory } from "./facts";
import { endOfWordTick, silentSeconds, wordTimesOf } from "./captions";
import { conditionTrue, type ConditionFacts } from "./conditions";
import { ROWS_BY_KIND, RESUME_LINE, LOU_LINES, NUDGES_BETWEEN_MEN, type Ctx, type Fire, type TriggerRow } from "./triggers";
import { SIREN_MOMENT, SIREN_SOUND, TUNING } from "./tuning";

export interface TalkOptions {
  seed: number;
  /** The read-only facts of the table. Left out, nobody holds cards. */
  view?: TableView;
  /** A counted price waits for Sal's reach. Absent for nights on paper. */
  paidOrderWaits?: () => boolean;
  /** The shop's tape state. A night on paper has no deck to ask. */
  boomboxPlaying?: () => boolean;
  /** Extra ticks the dealer's physical payout has held the next hand, zero on paper. */
  payoutTicks?: () => number;
  /** What is remembered from earlier nights. Left out, this is a first night. */
  memory?: TalkMemory;
  config?: ShowcaseConfig;
  /** Seconds a row lasts once it has a voice file. Left out, or undefined for a row: the silent length. */
  lineSeconds?: (lineId: string) => number | undefined;
  /**
   * May this line be called now? The sound answers false while the line's voice file is still on the way
   * (kit/02-SUBJECT.md, Progressive loading: "A line is never called before its sound and face are loaded:
   * the talk engine picks another"). Where it answers false for the line picked, another line of the same
   * moment is picked by the moment's own rules; when none is ready, the line is said silent with its caption
   * (kit/11-TALK.md, section 6). Left out, every line is ready: a capture never gives it, so a take never
   * depends on loading. A function that always answers true changes nothing, draw for draw.
   */
  lineReady?: (lineId: string) => boolean;
  /**
   * For the take of a review piece only (the preset `review.hand`, src/capture/presets.ts). Left out,
   * always, in live play and in every other take: the talk then draws its lines as the kit says.
   */
  picks?: TalkPicks;
  /**
   * Where a shipped sound sounds, in seconds from the top of its file: the sound's `soundingSpanOf`
   * (src/sound/book.ts), read from the shipped list's own numbers. The talk asks it one thing: how long
   * the siren sounds (kit/addenda/014, section 3.5). Left out, or null for the siren: no siren starts, and
   * the talk notes why. No length of the siren is written by hand anywhere in the talk.
   */
  soundingSpan?: (soundId: string) => { start: number; end: number; seconds?: number } | null | undefined;
}

/** One siren of the night (kit/addenda/014): when it was due, when it started, what the quiet held. */
export interface SirenRecord {
  /** The tick the schedule said a siren was due. */
  dueTick: number;
  /** The tick it started on: the first calm table, in a hand where no exchange or story had started. */
  startTick: number;
  /** The hand of the night it started in. */
  hand: number;
  /** The phase of the night it started in. */
  phase: "early" | "middle" | "late";
  /** The tick its sound ends on, by the shipped file's own numbers. */
  soundEndTick: number;
  /** The tick the quiet ended on: the sound's end, or the end of D1.m15 if that is later. Null while it lasts. */
  quietEndTick: number | null;
  /** D1.m15 was set off by this siren. */
  setOff: boolean;
  /** The tick D1.m15's first line started on, or null: it was not set off, or it was dropped unsaid. */
  saidTick: number | null;
  /** Lines of level 3 or 4 whose start came due inside the quiet and was held, and what became of each. */
  held: { moment: string; fromTick: number; untilTick: number; then: "started after the quiet" | "dropped" }[];
}

/**
 * The rows of a review piece, said in one scripted hand in place of drawn ones (kit/11-TALK.md,
 * section 8: the piece "as it sounds in the room"). In the picked hand a moment that is set off says
 * the next row of the list, and only if that row is its own to say: a first line of the moment, the
 * mover's, with its conditions true. If not, nothing is said. Outside the picked hand nothing is said.
 * No exchange, story, answer or filler is said. The talk's facts are kept as always.
 */
export interface TalkPicks {
  /** The hand of the night the rows are said in. */
  hand: number;
  /** The rows, in the order of the piece. */
  rows: readonly string[];
  /** A row said at a moment that is not its own: the row, and the moment it is said at. Each is a departure, named in the preset. */
  moved?: Readonly<Record<string, string>>;
  /** Rows said past a tell (the trigger's own filter of the moment's lines). Each is a departure, named in the preset. */
  pastTell?: readonly string[];
  /** Chances of talk.chances answered by the piece in the picked hand, in place of a draw of the seeded generator. */
  chances?: Readonly<Record<string, boolean>>;
}

/** A note on a moment that was set off and gave no line, with the reason. For the night on paper. */
export interface TalkNote {
  tick: number;
  moment: string;
  note: string;
  /** The line the note is about, where it is about one line of the moment: a line passed over unsaid (B1954, 2). */
  lineId?: string;
}

interface Planned {
  entry: Entry;
  moment: Moment;
  lineId: string;
  mode: "starts" | "cuts" | "under" | "gap";
  gap: number;
  actOnly: boolean;
}

interface Play {
  seq: number;
  moment: Moment;
  level: number;
  cause: number;
  raised: number;
  items: Planned[];
  idx: number;
  started: boolean;
  lastStart: number;
  lastEnd: number;
  kind: "plain" | "exchange" | "story" | "filler";
  paused: boolean;
  pausedHand: number;
  resumes: number;
  /** The place in `items` of the entry last noted as waiting for a need of the story (B1966, 3): one note an entry. */
  needsWaitAt?: number;
  reason: string;
  /** Not dropped as stale before this hand is over (for "the same hand or the next"). */
  keepUntilHand: number;
  /** Goes ahead of the other waiting moments of its level. */
  ahead: boolean;
  /** An exchange on a buy: what is left unsaid of it is dropped for the night once an answer that goes ahead has started in front of it. */
  givesWay?: boolean;
  /** An answer to a thing used or done with the hands: the words on a buy give way to it (Fire.overtakes). */
  overtakes?: boolean;
  /** The thing of the menu a buy or a use is of (Fire.thing). */
  thing?: string;
  /** The event of the shop that set it off (Fire.event). */
  event?: string;
  /** Asked on the tick its first line would begin: false, and it is dropped unsaid (Fire.startIf; B1421, 4). */
  startIf?: (view: TableView) => boolean;
  /** Asked of each line on the tick it would begin: false, and that line is passed over unsaid (Fire.lineIf; B1454, 5). */
  lineIf?: (lineId: string, at: { keysIn: boolean }) => boolean;
  /**
   * A first line that lands "cuts in" (kit/11-TALK.md, section 4, Interruption; B394, point 3).
   * It goes first within its level only. The current line, cause spacing and the usual checks
   * still apply. An exchange it cuts into is dropped; a story pauses between entries.
   */
  cutsIn: boolean;
  /** A paused story whose hand ended: it waits for the next shuffle (D3.m04, then D3.m03). */
  held: boolean;
  /** Its first line does not start before this tick (D1.m15: its own wait after the siren's fall). */
  notBefore?: number;
  /** The tick its next line came due inside a siren's quiet and was held back. */
  quietHeldFrom?: number;
}

interface Voice {
  lineId: string;
  speaker: Man;
  start: number;
  end: number;
  level: number;
  play: Play;
  under: boolean;
  cut: boolean;
  /** The game has already been told to wait for this line (block A4). */
  nudged: boolean;
  /**
   * Its length was taken from its loaded voice file: the sound said it was in when the row started (or on the
   * night's first step, readAgain()) and gave the file's own seconds. False for a row said silent with its
   * caption, whatever its silent length comes to, and it stays false if the file comes in later: the row is
   * still the silent one. Only a row with this set is stopped by the file's own word times.
   */
  fromFile: boolean;
}

/** A line asked for from outside the game's rules (the address's `line`, the review menu). */
interface Asked {
  lineId: string;
  cause: number;
  raised: number;
}

interface Timer {
  at: number;
  kind: string;
  man?: Man;
  count?: number;
  key: string;
}

/** A planned first spoken line and its earliest due tick, not a promise that it will run. */
export interface FirstSpeech { lineId: string; due: number }

export interface Talk {
  /** Tell the talk one thing that just happened. Answers with what starts at that tick. */
  tell(h: Happening): Said[];
  /** Step the talk to a tick with nothing new. Answers with what started since the last call. */
  step(tick: number): Said[];
  /**
   * The rows that started on this tick as not loaded are asked of the sound once more; a row whose sound is in
   * now gets its file's length and is no longer marked `notLoaded` (the lead's B2286 (3)). For the night's
   * first step alone: the game tells the talk of the night's start while the night is made, so the night's first
   * row starts before the first tick is stepped, and on the page before any file can be in. A row is read again
   * once; calling this again on the same tick does nothing. It moves no clock, draws nothing and starts nothing.
   * Where no `lineReady` was given (a capture) it does nothing. Answers with the rows that were found in.
   */
  readAgain(): string[];
  /** The plain hook for the night: step to the tick, take in what happened on it, answer with the lines. */
  hook(tick: number, happenings?: readonly Happening[]): Said[];
  /** A spend ended the player's betting turn without a move. Called immediately before that tick's hook. */
  spentAllIn(tick: number): void;
  /** May this seat act now? A man does not move while he is saying a line, and the game's own calls are said first. */
  mayMove(seat: Seat, isTurn?: boolean): boolean;
  /** Is the table calm right now (kit/11-TALK.md, section 4, A calm table)? */
  calm(): boolean;
  /** Ticks to the next quiet-stretch opportunity. No advance, pick, or promise of a line. */
  ticksToFiller(): number | null;
  /**
   * A siren is due from this tick on (the room's schedule says so). The talk starts it itself, on the first
   * tick the table is calm in a hand where no exchange or story has started (kit/addenda/014, section 3.2).
   * It moves no clock and says nothing. False, and nothing is done, while a siren is already due or passing,
   * or outside a night.
   */
  sirenDue(): boolean;
  /** The siren that is passing now and its quiet, or null. On the tick `startTick` equals the talk's tick, it started. */
  siren(): { startTick: number; soundEndTick: number } | null;
  /** Every siren of the night so far, the one passing now included. */
  sirens(): readonly SirenRecord[];
  /** Only a story actually in progress can notice the player looking away. */
  activeTeller(): Man | null;
  /** The lines being said right now. */
  saying(): { lineId: string; speaker: Man; startTick: number; endTick: number; level: number }[];
  /** Earliest possible scheduled voice or trigger, not a prediction of choices or new events. */
  nextLineTick(man?: Man): number | null;
  /**
   * The first line of each play that is set off and has said nothing yet (the lead's B11161). Such a play waits
   * in the queue for its gap, for the floor or for a calm table, and its first line is already planned; until
   * the tick it is said, nothing else tells of it. Reads the queue, never runs it: draws nothing, asks no
   * condition, reserves no line. It may name a line that is never said (the play can be dropped).
   */
  linesSetOff(): string[];
  firstSpeech(): FirstSpeech[];
  /** Vince has seen the player's cards in this hand (B7.m01). The game asks before Vince's next turn. */
  vinceSawCards(): boolean;
  /** Is anything of level 1 or 2 waiting or being said? */
  busy(): boolean;
  /** Only the farewell for this outcome holds the end, including the gaps between speakers. */
  keysFarewellPending(outcome: "kept" | "lost"): boolean;
  /** Read only. A shop act waits for its own voice, never for unrelated talk or a silent direction. */
  shopMomentPending(event: string, tick: number): boolean;
  /** What to keep for the next night. */
  memory(): TalkMemory;
  /** Moments that were set off and gave no line, and why. Emptied by the call. */
  takeNotes(): TalkNote[];
  /**
   * One line on request (the address's `line`, the review menu). False for an id that is no row of
   * script/lines.json said by one of the three men; then nothing is done. Otherwise the line is said by its
   * own speaker, whole, from this tick; a line being said on this tick is stopped for it.
   * What it changes and what it does not is written at `startAsked` below. Answers with what started and stopped.
   */
  sayLine(lineId: string, tick?: number): { ok: boolean; said: Said[] };
  readonly tick: number;
}

const shuffled = <T>(items: readonly T[], rng: Stream): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Why a line asked for is said, in the words the night prints. */
export const ASKED_WHY = "asked for by the address or the review menu, outside the game's own rules";
const ASKED_MOMENT: Moment = { id: "", block: "", block_title: "", when: "", level: 1, play: "pick", optional: true, needs: [], reply_to: null, speakers: [], entries: [] };

export const createTalk = (options: TalkOptions): Talk => {
  const cfg = options.config ?? defaultConfig;
  const view = options.view ?? blankView;
  const rng = createRandom(options.seed).stream("talk");
  const hz = cfg.clock.tickHz;
  const ticks = (seconds: number) => Math.round(seconds * hz);
  const T = cfg.talk;
  const G = cfg.game;
  const gapSeconds = T.gapSeconds as Record<string, number | null>;
  const betweenCauses = ticks(T.betweenCausesSeconds);
  const lockout = ticks(T.lockoutSeconds);
  const stale = ticks(TUNING.staleSeconds);
  const fillerAfter = ticks(T.fillerAfterSeconds);
  const memoryIn = options.memory ?? firstNightMemory();
  const heardBefore = new Set(memoryIn.heard);

  let now = 0;
  let causeN = 0;
  // A line that was asked for has a cause of its own that is below zero, so that asking changes no number of the game's own causes.
  let askedN = 0;
  let seqN = 0;
  let out: Said[] = [];
  let notes: TalkNote[] = [];
  const speaking: Voice[] = [];
  const queue: Play[] = [];
  let timers: Timer[] = [];
  /** `from` and `lineEnd`: the start and the end of the line it is laid under, as they stood when `at` was made. */
  const unders: { at: number; from: number; lineEnd: number; play: Play; item: Planned }[] = [];

  // The night's memory (kit/11-TALK.md, section 5). Cleared when a new night starts.
  let inNight = false;
  // A talk is made for one night. A second "night.start" is not a new night and changes nothing.
  let nightStarted = false;
  let nightLeaving = false;
  let nightNumber = memoryIn.nightsPlayed + 1;
  let lastNightBust = memoryIn.lastNightBust;
  let saidTonight = new Set<string>();
  let reserved = new Set<string>();
  let saidAt = new Map<string, { tick: number; payoutTicks: number }>();
  let counts = new Map<string, number>();
  let bags = new Map<string, string[]>();
  let startedTonight = new Set<string>();
  let heardTonight = new Set<string>();
  /** The moments cut tonight by an answer or by a line that cut in: not finished and not started again this night. */
  let cutTonight = new Set<string>();
  let lastLine: string | null = null;
  let lastStart: { tick: number; cause: number; play: Play | null } | null = null;
  let quietFrom = 0;
  /**
   * The rows that started on this tick from the first one that started as not loaded, in their order, each with
   * what its start wrote from its length (readAgain(), below). `silent` is true on a row started as not loaded;
   * the rows after it are kept for the quiet's count alone. Emptied when the tick moves on.
   */
  let silentNow: { v: Voice; said: Said; silent: boolean; end: number; quietBefore: number; ante: boolean }[] = [];
  let lastFillerMan: Man | null = null;
  let armed = new Map<string, number>(); // name -> the last hand it holds for
  let n: Record<string, number> = {};
  let bust = false;
  // The hand.
  let hand = 0;
  let round: "none" | "before_draw" | "after_draw" = "none";
  let inHand = false;
  let staringAtDonnie = false;
  let donnieTellOpen = false;
  let showdown = false;
  let betOnPlayerFirst = false;
  let playersTurn = false;
  let tryWindow: "shuffle" | "turn" | null = null;
  let talkStartedThisHand = false;
  let shuffleLineThisHand = false;
  let turnsThisHand = 0;
  let lastBetBy: Seat | null = null;
  let callers: Seat[] = [];
  let shown: Partial<Record<Seat, HandKind>> = {};
  let vinceSaw = false;
  let playerFolded = false;
  let nextStoryHand = 0;
  // The siren outside (kit/addenda/014). `sirenDueFrom`: the schedule said one is due and it has not started.
  // `siren`: one is passing and the men are quiet; `play` is D1.m15 where this siren set it off.
  let sirenDueFrom: number | null = null;
  let siren: { record: SirenRecord; soundEnd: number; play: Play | null } | null = null;
  let sirenLog: SirenRecord[] = [];
  let sips: number[] = [];
  let lastCauseOfMan = new Map<string, number>();
  const useCauses = new Map<string, number>();
  let lastTriedCalm = -1;
  let antePaid = false;
  /**
   * The men who still owe their ante in this hand, where the game has said that it waits on the player's ante only
   * after theirs (hand.start with menFirst; the lead's B8919 and B8932). Empty: the game is waiting on the player.
   */
  let menOwe = new Set<Man>();
  /** An ante nudge came due while a man still owed his ante. It was not said: the game was not waiting on the player then. */
  let nudgeHeld = false;
  /** The joined game supplies the ante and all three kinds of turn reminder, including on keys hands. */
  let nudgesTold = false;
  let waitingFor: Happening["waitingFor"];
  let lastTurnNudge = 0;
  /** The ante is still being waited for: the hand's nudges may be told. Shut by the player's ante and by the shuffle. */
  let nudgesOpen = false;
  /** The nudges of this hand that were raised on the game's word (1 and 2): none is raised a second time. */
  let nudgesRaised = new Set<number>();
  /** The player's keys are past the line (keys.in) and the hand for them is not yet decided (B1454, 5). */
  let keysIn = false;
  // B9416: remember only the last tick the game tried to move a speaker and found him talking.
  const heldByOwnVoice = new Map<Seat, number>();

  const resetNight = () => {
    heldByOwnVoice.clear();
    silentNow = [];
    saidTonight = new Set();
    reserved = new Set();
    saidAt = new Map();
    counts = new Map();
    bags = new Map();
    startedTonight = new Set();
    heardTonight = new Set();
    cutTonight = new Set();
    lastLine = null;
    lastStart = null;
    quietFrom = now;
    lastFillerMan = null;
    armed = new Map();
    n = {};
    bust = false;
    hand = 0;
    round = "none";
    inHand = false;
    staringAtDonnie = false;
    donnieTellOpen = false;
    showdown = false;
    betOnPlayerFirst = false;
    playersTurn = false;
    tryWindow = null;
    talkStartedThisHand = false;
    shuffleLineThisHand = false;
    turnsThisHand = 0;
    lastBetBy = null;
    callers = [];
    shown = {};
    vinceSaw = false;
    playerFolded = false;
    sirenDueFrom = null;
    siren = null;
    sirenLog = [];
    sips = [];
    lastCauseOfMan = new Map();
    useCauses.clear();
    timers = [];
    queue.length = 0;
    unders.length = 0;
    // The first story may start once the first gap of talk.storyEveryHands has passed.
    nextStoryHand = T.storyEveryHands[0] + rng.int(T.storyEveryHands[1] - T.storyEveryHands[0] + 1);
  };

  const phase = (): "early" | "middle" | "late" => (hand >= G.phases.lateFromHand ? "late" : hand >= G.phases.middleHands[0] ? "middle" : "early");
  const wasSaid = (id: string) => saidTonight.has(id) || reserved.has(id);
  const story = () => queue.find((p) => p.kind === "story") ?? null;
  const liveVoices = () => speaking.filter((v) => v.end > now);
  const mainVoice = (): Voice | null => {
    let best: Voice | null = null;
    for (const v of speaking) if (!v.under && v.end > now && (!best || v.end > best.end)) best = v;
    return best;
  };
  const calmNow = () => !mainVoice() && !queue.some((p) => p.level <= 2) && !betOnPlayerFirst && !showdown;

  /** Is the line's sound loaded, as far as the sound says? Always true where no `lineReady` was given (a capture). */
  const ready = (lineId: string) => !options.lineReady || options.lineReady(lineId);
  /** The one place a line's length is read: the voice file's measured length, or the silent length of kit/11, section 6. */
  const lengthTicks = (lineId: string, silent = false) => Math.max(1, ticks((silent ? undefined : options.lineSeconds?.(lineId)) ?? silentSeconds(lineId, cfg)));
  /** Is the length lengthTicks() gives a row started as `loaded` its voice file's own? Read where the row starts, and nowhere later. */
  const lengthIsTheFiles = (lineId: string, loaded: boolean) => loaded && options.lineSeconds?.(lineId) !== undefined;
  /** The one place that says on which tick a sound "under the line" begins (the lead's B4741 and B4759 (2), Dec 9,
   *  2026): the EARLIER of two ticks, the line's share TUNING.underLineAt and the tick that lets the sound end with
   *  the line (the line's ticks less the sound's ticks in the talk), and never before the share
   *  TUNING.underLineNotBefore of the line. A man's own sound under another's line does not hold his next row, so
   *  a sound that outlasted its line stood in the talk beside that row (tests/talk.underline.test.ts). */
  const underAt = (lineStart: number, lineEnd: number, cueId: string) => {
    const line = lineEnd - lineStart;
    const endsWithIt = line - lengthTicks(cueId, !ready(cueId));
    return lineStart + Math.max(Math.ceil(line * TUNING.underLineNotBefore), Math.min(Math.round(line * TUNING.underLineAt), endsWithIt));
  };

  // ---- conditions -------------------------------------------------------------------------
  let current: Happening = { tick: 0, kind: "night.end" };
  const facts = (): ConditionFacts => ({
    h: current,
    view,
    phase: phase(),
    round,
    drawState: current.kind === "draw.start" ? "opens" : current.kind === "draw.turn" && current.who === "You" ? "your_turn" : null,
    vinceHasWon: (n.vinceWins ?? 0) > 0,
    answersTonight: n.dealtAnswers ?? 0,
    teller: (story()?.moment.teller as Man | undefined) ?? null,
    storyTold: (id) => startedTonight.has(id),
    sirenPassing: siren !== null,
    callers,
  });
  const needsTrue = (needs: readonly string[]) => needs.every((name) => conditionTrue(name, facts()));

  // ---- choosing ---------------------------------------------------------------------------
  const modeOf = (lands: string): Planned["mode"] => (lands === "starts it" ? "starts" : lands === "cuts in" ? "cuts" : lands === "under the line" ? "under" : "gap");
  const planned = (entry: Entry, moment: Moment, lineId = entry.id, actOnly = false): Planned => ({
    entry,
    moment,
    lineId,
    mode: modeOf(entry.lands),
    gap: ticks(gapSeconds[entry.lands] ?? 0),
    actOnly,
  });
  /** The row a man says for an entry now: the entry itself, or its `then` once a `once` line has been said. */
  const lineFor = (e: Entry): string | null => {
    if (e.repeat !== "once" || !wasSaid(e.id)) return e.id;
    return e.then && e.then !== lastLine ? e.then : null;
  };
  const isRoot = (m: Moment, e: Entry) => !e.after.some((id) => m.entries.some((x) => x.id === id));
  const followers = (m: Moment, id: string, fire: Fire, into: Planned[]) => {
    for (const e of m.entries) {
      if (!e.after.includes(id) || into.some((p) => p.entry === e)) continue;
      if (!needsTrue(e.needs) || lineFor(e) !== e.id) continue;
      if (fire.follow && !fire.follow(e)) continue;
      if (e.chance < 1 && !rng.chance(e.chance)) continue;
      into.push(planned(e, m));
      followers(m, e.id, fire, into);
    }
  };

  /** Set by plan() when a nudge between the men is left out inside the lockout: the note that says so. */
  let leftOut = "";

  // ---- the picked rows of a review piece (options.picks; the preset review.hand and nothing else) ----
  const picks = options.picks ?? null;
  /** How many of the picked rows have been chosen so far. */
  let pickAt = 0;
  const pick = (m: Moment, fire: Fire, count: number): Planned[] => {
    const p = picks as TalkPicks;
    const no = (why: string): Planned[] => {
      leftOut = `not said: ${why}`;
      return [];
    };
    if (hand !== p.hand) return no(`this night says the picked rows of a review piece in hand ${p.hand} and nothing in any other hand`);
    const id = p.rows[pickAt];
    if (id === undefined) return no("the picked rows of the review piece have all been said");
    const movedTo = p.moved?.[id];
    if (movedTo !== undefined && movedTo !== m.id) return no(`the next picked row is ${id}, which the piece says at ${movedTo}`);
    const home = movedTo !== undefined ? (MOMENT_OF_ENTRY.get(id) ?? m) : m;
    const e = home.entries.find((x) => x.id === id);
    if (!e) return no(`the next picked row is ${id}, and it is no row of this moment`);
    if (!isRoot(home, e)) return no(`${id} answers another line and does not start its moment`);
    if (fire.who && e.speaker !== fire.who) return no(`${id} is ${e.speaker}'s line and this is ${fire.who}'s moment`);
    if (e.nth !== null && e.nth !== count) return no(`${id} is said the ${e.nth}. time only, and this is time ${count}`);
    if (!needsTrue(e.needs)) return no(`the conditions of ${id} are not true (${e.needs.join(", ")})`);
    if (lineFor(e) !== e.id) return no(`${id} is said once a night and has been said`);
    if (fire.only && !fire.only(e)) {
      if (!(p.pastTell ?? []).includes(id)) return no(`a tell keeps ${e.speaker} from ${id} now`);
      note(m.id, `${id} is said past a tell: the piece's own row, named in the preset`);
    }
    if (movedTo !== undefined) note(m.id, `${id} is said here and not at its own moment ${home.id}: the piece's own row, named in the preset`);
    pickAt++;
    return [planned(e, m)];
  };
  const plan = (m: Moment, fire: Fire, count: number, level: number): Planned[] => {
    const items: Planned[] = [];
    if (m.play === "sequence") {
      const inIt = new Set<string>();
      for (const e of m.entries) {
        if (e.nth !== null && e.nth !== count) continue;
        if (!needsTrue(e.needs) || (fire.only && !fire.only(e))) continue;
        if (e.after.some((id) => m.entries.some((x) => x.id === id)) && !e.after.some((id) => inIt.has(id))) continue;
        if (lineFor(e) !== e.id) {
          if (e.act) items.push(planned(e, m, e.id, true));
          continue;
        }
        if (e.chance < 1 && !rng.chance(e.chance)) continue;
        inIt.add(e.id);
        items.push(planned(e, m));
      }
      if (fire.some) {
        // Block E3: one or two of the lines, in the order of the file, never all of them.
        const lines = items.filter((p) => !p.actOnly);
        if (lines.length > 1) {
          const keep = Math.min(lines.length - 1, 1 + rng.int(2));
          const chosen = new Set(shuffled(lines, rng).slice(0, keep));
          return items.filter((p) => p.actOnly || chosen.has(p));
        }
      }
      return items;
    }
    // "pick" and "who": one entry is said, and what answers it follows.
    let roots = m.entries.filter((e) => isRoot(m, e) && (!fire.who || e.speaker === fire.who));
    if (roots.some((e) => e.nth !== null)) {
      const forThisTime = roots.filter((e) => e.nth === count);
      roots = forThisTime.length ? forThisTime : roots.filter((e) => e.nth === null);
    }
    const fits = (e: Entry) => needsTrue(e.needs) && (!fire.only || fire.only(e));
    const can = roots.filter((e) => fits(e) && lineFor(e) !== null);
    const wordless = (): Planned[] => {
      // Rules 3 and 5: past the last written line, or inside the lockout, the man does it without a word.
      // The act is given only where the row has one, or where the act itself is the call (Vince, block A6).
      const e = can[0] ?? roots.find((x) => fits(x) && x.repeat === "once" && wasSaid(x.id));
      return e && !fire.noAct && (fire.silent || e.act || e.detail) ? [planned(e, m, e.id, true)] : [];
    };
    if (fire.silent) return wordless();
    // Addendum 003: mandatory calls choose from the set even if all its lines are locked.
    // Their preference for an older line follows the pace of play, not how long the dealer's
    // hands needed to finish. Nudges and optional speech keep the full real-time lockout.
    const gameCall = level === 1 && !NUDGES_BETWEEN_MEN.has(m.id);
    let allowed = can.filter((e) => {
      const id = lineFor(e) as string;
      // A line that is chosen and waiting counts as just said: it is not chosen again behind itself.
      if (id === lastLine || reserved.has(id)) return false;
      const last = saidAt.get(id);
      if (!last) return true;
      const held = gameCall ? (options.payoutTicks?.() ?? 0) - last.payoutTicks : 0;
      return now - last.tick - held >= lockout;
    });
    // Rule 1 beats rule 4: the game's own call is still said when its only line is locked out,
    // but never twice back to back.
    if (!allowed.length && level === 1) {
      const waived = can.filter((e) => lineFor(e) !== lastLine && !reserved.has(lineFor(e) as string));
      if (gameCall) allowed = waived;
      else if (waived.length) {
        // The manager's calls M8 and M9 (kit/addenda/003-nudges-between-the-men.md): the two nudges
        // between the men do not have that waiver. Inside the lockout the nudge is left out: no
        // line, no other line, no act, and no silence in its place. No line of level 1 or 2 has
        // come due, so nothing is interrupted: the man says his entry to its last word and then
        // moves, and the exchange or story he is in goes on by its own rules.
        const id = lineFor(waived[0]) as string;
        leftOut = `left out: ${id} was said ${((now - saidAt.get(id)!.tick) / hz).toFixed(1)} s ago, inside the lockout of ${T.lockoutSeconds} s; nothing is said in its place, the line the man is saying is not stopped, and he moves when that entry has ended (the manager's calls M8 and M9)`;
        return [];
      }
    }
    if (!allowed.length) return wordless();
    // kit/02-SUBJECT.md, Progressive loading: a line whose sound is not loaded yet is passed over for
    // another line of the moment, by the same rules. When none is loaded the choice is made as always,
    // and the line is said silent with its caption (start(), below).
    if (options.lineReady) {
      const loaded = allowed.filter((e) => ready(lineFor(e) as string));
      if (loaded.length && loaded.length < allowed.length) {
        note(m.id, `passed over, not loaded yet: ${allowed.filter((e) => !loaded.includes(e)).map((e) => lineFor(e)).join(", ")}; another line of the moment is picked`);
        allowed = loaded;
      }
    }
    const key = `${m.id}|${fire.who ?? ""}`;
    let bag = bags.get(key) ?? [];
    let chosen = allowed.find((e) => bag.includes(e.id));
    if (bag.length) chosen = bag.map((id) => allowed.find((e) => e.id === id)).find((e) => e) ?? undefined;
    if (!chosen) {
      bag = (allowed.length > 1 ? shuffled(allowed, rng) : allowed).map((e) => e.id);
      chosen = allowed.find((e) => e.id === bag[0]) as Entry;
    }
    bags.set(key, bag.filter((id) => id !== chosen.id));
    if (chosen.chance < 1 && !rng.chance(chosen.chance)) return [];
    items.push(planned(chosen, m, lineFor(chosen) as string));
    followers(m, chosen.id, fire, items);
    return items;
  };

  const note = (moment: string, text: string) => notes.push({ tick: now, moment, note: text });

  /** A moment is set off: choose its lines now and put them in the one queue. */
  const raise = (row: TriggerRow, fire: Fire, cause: number, why: string): Play | null => {
    const m = MOMENT.get(row.moment) as Moment;
    if (cutTonight.has(m.id)) {
      note(m.id, "not said: it was cut earlier tonight, and an exchange that is cut is not started again that night");
      return null;
    }
    if (!needsTrue(m.needs)) {
      note(m.id, `not said: its conditions are not true (${m.needs.join(", ")})`);
      return null;
    }
    // One a hand: at most one exchange or story starts in a hand, and none while one is waiting to start.
    if ((fire.as === "exchange" || fire.as === "story") && (talkStartedThisHand || queue.some((p) => p.kind === "exchange" || p.kind === "story"))) return null;
    const count = (counts.get(m.id) ?? 0) + 1;
    counts.set(m.id, count);
    const level = m.level;
    leftOut = "";
    const items = picks ? pick(m, fire, count) : plan(m, fire, count, level);
    if (leftOut) {
      note(m.id, leftOut);
      return null;
    }
    // The lines that answer one of these lines in another moment (a reply chain) follow in the same play.
    for (const p of picks ? [] : [...items]) {
      if (p.actOnly) continue;
      for (const reply of REPLIES.get(p.lineId) ?? []) {
        const replyRow = (ROWS_BY_KIND.get("talk.reply") ?? []).find((r) => r.moment === reply.id);
        const replyFire = replyRow?.when ? replyRow.when(ctx(current)) : {};
        if (!replyFire) continue;
        const c = (counts.get(reply.id) ?? 0) + 1;
        counts.set(reply.id, c);
        items.push(...plan(reply, { ...(replyFire === true ? {} : replyFire), noAct: true }, c, level));
      }
    }
    if (!items.length) {
      note(m.id, "set off, and nothing is said: no line is left for this time tonight, or the chance fell the other way");
      return null;
    }
    for (const p of items) if (!p.actOnly) reserved.add(p.lineId);
    const play: Play = {
      seq: seqN++,
      moment: m,
      level,
      cause,
      // The wait before its first line counts from the tick the thing happened on, where that is told
      // (Happening.happenedTick); never from a tick that is still to come.
      raised: Math.min(now, Math.max(0, current.happenedTick ?? now)),
      items,
      idx: 0,
      started: false,
      lastStart: now,
      lastEnd: now,
      kind: fire.as ?? "plain",
      paused: false,
      pausedHand: 0,
      resumes: 0,
      reason: why,
      keepUntilHand: fire.keepUntilHand ?? 0,
      ahead: !!fire.ahead,
      held: false,
      cutsIn: (level === 2 || level === 3) && items[0].mode === "cuts" && !items[0].actOnly,
      ...(fire.givesWay ? { givesWay: true } : {}),
      ...(fire.overtakes ? { overtakes: true } : {}),
      ...(fire.thing ? { thing: fire.thing } : {}),
      ...(fire.event ? { event: fire.event } : {}),
      ...(fire.startIf ? { startIf: fire.startIf } : {}),
      ...(fire.lineIf ? { lineIf: fire.lineIf } : {}),
    };
    queue.push(play);
    return play;
  };

  /** An exchange that is cut is dropped for the night: it is not finished and not started again that night. */
  const cut = (play: Play, why: string) => {
    cutTonight.add(play.moment.id);
    drop(play, why);
  };
  const drop = (play: Play, why: string) => {
    const i = queue.indexOf(play);
    if (i >= 0) queue.splice(i, 1);
    for (const p of play.items.slice(play.idx)) reserved.delete(p.lineId);
    if (siren && play.quietHeldFrom !== undefined) {
      siren.record.held.push({ moment: play.moment.id, fromTick: play.quietHeldFrom, untilTick: now, then: "dropped" });
      play.quietHeldFrom = undefined;
    }
    note(play.moment.id, why);
  };

  // ---- saying -----------------------------------------------------------------------------
  const emit = (play: Play, item: Planned, what: Said["what"], tick: number, endTick: number) =>
    out.push({
      what,
      lineId: item.lineId,
      speaker: item.entry.speaker,
      tick,
      endTick,
      moment: item.moment.id,
      level: play.level,
      reason: play.reason,
      cause: play.cause,
      setOffTick: play.raised,
      lands: item.entry.lands,
      act: [item.entry.act, item.entry.detail].filter((s, i, both) => s && both.indexOf(s) === i).join(": "),
      // B2047 (5): what has the floor of a story's entry is marked when a condition of the story is not true on
      // the tick it begins, for the checker. What starts under another entry's line is inside that entry and is
      // not asked (B1966, point 4). Nothing is written when all are true.
      ...(play.kind === "story" && what !== "stop" && item.entry.lands !== "under the line" && !needsTrue(play.moment.needs)
        ? { needsUntrue: play.moment.needs.filter((name) => !needsTrue([name])) }
        : {}),
    });

  const afterSaid = (play: Play, item: Planned) => {
    const id = item.lineId;
    if (LOU_LINES.includes(id)) armed.set("lou", hand + 1);
    if (id === "C6.21") n.vinceLaughedHand = hand;
    if (item.moment.id === "A13.m02") n.dealtAnswers = (n.dealtAnswers ?? 0) + 1;
    if (item.moment.id === "A13.m03") n.dealtClosed = 1;
    if (play.kind === "filler" && play.idx === 0) lastFillerMan = item.entry.speaker;
    const last = play.idx === play.items.length - 1;
    if (play.kind === "story" && last) {
      heardTonight.add(play.moment.id);
      if (play.moment.teller === "Donnie") armed.set("donnie_story_done", hand + 1);
    }
  };

  const start = (play: Play, item: Planned, under = false) => {
    if (item.actOnly) {
      emit(play, item, "act", now, now);
      return;
    }
    const row = LINE.get(item.lineId);
    if (!row) throw new Error(`talk: moment ${item.moment.id} names a line that is not in script/lines.json: ${item.lineId}`);
    if (row.speaker !== item.entry.speaker && item.lineId === item.entry.id) throw new Error(`talk: ${item.lineId} is ${row.speaker}'s line, not ${item.entry.speaker}'s`);
    // A line that is called while its sound is not loaded is said silent with its caption, for its silent length.
    const loaded = ready(item.lineId);
    const end = now + lengthTicks(item.lineId, !loaded);
    speaking.push({ lineId: item.lineId, speaker: row.speaker as Man, start: now, end, level: play.level, play, under, cut: false, nudged: false, fromFile: lengthIsTheFiles(item.lineId, loaded) });
    emit(play, item, row.kind === "line" ? "line" : row.kind === "cue" ? "cue" : "sound", now, end);
    out[out.length - 1].speaker = row.speaker as Man;
    /** True where this row's end sets the ante nudges' clock (below). */
    const ante = !antePaid && (item.moment.id === "A1.m01" || item.lineId === "E1.23" || item.lineId === "E2.01");
    if (!loaded) {
      out[out.length - 1].notLoaded = true;
      note(item.moment.id, `${item.lineId} is said silent with its caption: its sound is not loaded and the moment has no other line that is`);
    }
    if (!loaded || silentNow.length) silentNow.push({ v: speaking[speaking.length - 1], said: out[out.length - 1], silent: !loaded, end, quietBefore: quietFrom, ante });
    reserved.delete(item.lineId);
    saidTonight.add(item.lineId);
    saidAt.set(item.lineId, { tick: now, payoutTicks: options.payoutTicks?.() ?? 0 });
    if (row.kind === "line") lastLine = item.lineId;
    /** The play whose line had the floor last, before this one. */
    const before = lastStart?.play ?? null;
    const firstOfIt = !play.started;
    if (!under) {
      lastStart = { tick: now, cause: play.cause, play };
      play.lastStart = now;
      play.lastEnd = end;
    }
    quietFrom = Math.max(quietFrom, end);
    if (!play.started) {
      play.started = true;
      if (siren && siren.play === play) siren.record.saidTick = now;
      startedTonight.add(play.moment.id);
      if (play.kind === "exchange" || play.kind === "story") {
        talkStartedThisHand = true;
        if (play.kind === "exchange") heardTonight.add(play.moment.id);
        // After a story has started, the next may start only after a gap of hands drawn from talk.storyEveryHands.
        if (play.kind === "story") nextStoryHand = hand + T.storyEveryHands[0] + rng.int(T.storyEveryHands[1] - T.storyEveryHands[0] + 1);
      }
    }
    // Where the game tells the nudges itself (nudgesTold), nothing is armed here: they come as ante.nudge.
    // Told nothing of them (the bench, a night on paper), the talk counts them itself from the end of Sal's ante
    // call. On the first hand of the first night the call is E1.23 and E2.01 follows it and tells the player how
    // to pay: they count from the end of E2.01.
    if (ante && !nudgesTold) armAnteNudges(end - now);
    afterSaid(play, item);
    // A line of another play has the floor now: an exchange that had started is cut and dropped for
    // the night; a story pauses between its entries (kit/11-TALK.md, section 4, Interruption).
    if (!under)
      for (const other of [...queue]) {
        if (other === play || !other.started || other.level < 3 || play.level > 2) continue;
        if (other.kind === "story") pause(other);
        else drop(other, "cut by a line of level 1 or 2 and dropped for the night");
      }
    // A line of an answer to a thing used or done with the hands has the floor now. An exchange on a buy that
    // had started, and has lines not yet said, is dropped for the night by the same rule: it is not finished and
    // not started again that night (the lead's ruling B369). The words on a buy that have not started are dropped
    // unsaid only when the answer is to a use of the very thing bought: the thing was used before the remark on
    // buying it was said (the lead's ruling B394, point 2 (1)); for any other answer they are said whole after it.
    // No line is stopped by this: the answer waited for the line that was being said to end.
    if (!under && play.overtakes)
      for (const other of [...queue]) {
        if (other === play || !other.givesWay || other.level !== play.level) continue;
        if (other.started) cut(other, `an answer to what the player did (${play.moment.id}) went ahead of the rest of it: dropped for the night`);
        else if (other.thing && other.thing === play.thing) cut(other, `the thing was used before the words on buying it were said (${play.moment.id} answers the use): dropped unsaid for the night`);
      }
    // The first line of a moment that cut in has the floor now. What is unsaid of the exchange of its level whose
    // line was said last is dropped for the night, as an exchange that is cut is (the lead's ruling B394, point 3
    // (c)). One exception: the exchange on a use is not dropped by a man's own answer to that same use, and is
    // said on after it (point 2 (c)). A level 3 cut-in does not pass through the level 1/2
    // interruption loop above, so pause a story here too (rule 9).
    if (!under && play.cutsIn && firstOfIt && before && before !== play && before.started && before.level === play.level && queue.includes(before)) {
      if (before.kind === "story") pause(before);
      else if (!(before.event && play.event && play.event.startsWith(`${before.event}.`))) cut(before, `cut into by ${play.moment.id}, whose first line lands "cuts in": what was not yet said of it is dropped for the night`);
    }
  };

  // ---- one line on request ------------------------------------------------------------------
  // kit/11-TALK.md does not speak of a line said outside the game's own rules (the address's `line` and
  // the review menu of kit/05-ARCHITECTURE.md, Modes). The choices made here, each the smallest that
  // still lets a reviewer see the line he asked for on the first frame:
  //   - It goes down the road of any line: one answer of the same shape (its speaker, its ticks, its
  //     length from `lineSeconds` or the silent length, its act and Detail), so the caption, world.talk,
  //     the sound's row and the man's acting follow it as they follow any line.
  //   - It starts on the tick it is asked for. A line that is being said on that tick is stopped on that
  //     tick, whatever its level and in the middle of a word: this is the one place a line of level 1 or 2
  //     is stopped, and the request is the reviewer's own doing. For the stopped line the rule of
  //     Interruption then holds as it is written: it counts as said, an exchange it was part of is
  //     dropped for the night, a story pauses. A sound "under the line" is left alone.
  //   - It is said whole, by the rule of a line of level 1: nothing stops it, and what comes due waits.
  //   - It changes no memory. It is not counted as said tonight, starts no lockout, is not the "line just
  //     said" of rule 4, moves no count of a moment, no bag, no exchange or story heard, arms nothing
  //     (Lou, Vince's laugh, the ante nudges) and draws nothing from the seeded generator.
  //   - It does hold the floor while it is said, as a fact of the table: the table is not calm, the men
  //     do not move, the quiet stretch before a filler line counts from its end, and the next line of
  //     another cause starts talk.betweenCausesSeconds after it at the earliest (rule 7).
  const startAsked = (a: Asked) => {
    const row = LINE.get(a.lineId) as LineRow;
    for (const v of liveVoices()) {
      if (v.under || v.cut) continue;
      v.cut = true;
      v.end = now;
      out.push({ what: "stop", lineId: v.lineId, speaker: v.speaker, tick: now, endTick: now, moment: v.play.moment.id, level: v.level, reason: `stopped at once for a line that was asked for (${a.lineId})`, cause: v.play.cause, setOffTick: v.play.raised, lands: "", act: "" });
      if (v.level < 3 || !queue.includes(v.play)) continue;
      if (v.play.kind === "story") pause(v.play);
      else drop(v.play, "cut by a line that was asked for, and dropped for the night");
    }
    const entry = MOMENT_OF_ENTRY.get(a.lineId)?.entries.find((e) => e.id === a.lineId);
    const loaded = ready(a.lineId);
    const end = now + lengthTicks(a.lineId, !loaded);
    const play: Play = { seq: -1, moment: ASKED_MOMENT, level: 1, cause: a.cause, raised: a.raised, items: [], idx: 0, started: true, lastStart: now, lastEnd: end, kind: "plain", paused: false, pausedHand: 0, resumes: 0, reason: ASKED_WHY, keepUntilHand: 0, ahead: true, held: false, cutsIn: false };
    speaking.push({ lineId: a.lineId, speaker: row.speaker as Man, start: now, end, level: 1, play, under: false, cut: false, nudged: false, fromFile: lengthIsTheFiles(a.lineId, loaded) });
    out.push({
      what: row.kind === "line" ? "line" : row.kind === "cue" ? "cue" : "sound",
      lineId: a.lineId,
      speaker: row.speaker as Man,
      tick: now,
      endTick: end,
      moment: "",
      level: 1,
      reason: ASKED_WHY,
      cause: a.cause,
      setOffTick: a.raised,
      lands: "",
      act: entry ? [entry.act, entry.detail].filter((x, i, both) => x && both.indexOf(x) === i).join(": ") : "",
      asked: true,
      ...(loaded ? {} : { notLoaded: true as const }),
    });
    if (!loaded || silentNow.length) silentNow.push({ v: speaking[speaking.length - 1], said: out[out.length - 1], silent: !loaded, end, quietBefore: quietFrom, ante: false });
    lastStart = { tick: now, cause: a.cause, play: null };
    quietFrom = Math.max(quietFrom, end);
  };
  // ---- the night's first row, read once more (the lead's B2286 (3)) ------------------------------
  // The game tells the talk of the night's start while the night is made, so the night's first row starts
  // before the first tick is stepped. On the page the night is made before any file can be in, and "Sit down"
  // waits for the first files: by the first tick the row's sound is in, and the reading made at the making
  // would leave the night's first line silent on every night. So the talk's system asks this once, on the
  // night's first step, before anything else is asked of the talk on that tick.
  //
  // What a start writes from the row's length is written again from the file's length, and nothing else:
  // the row's own end, the end on the row handed out (not yet taken into the world), the end its play counts
  // its next entry from, the tick a sound under the line is due on, the tick the quiet is counted from, and
  // the ante nudges' clock. The night is then the night whose files were in from the making
  // (tests/talk.startreading.test.ts holds that word for word).
  const readAgain = (): string[] => {
    const read: string[] = [];
    if (!options.lineReady) return read;
    // The quiet's start as the starts of this tick left it, counted again below with the new ends.
    const quietOf = (endOf: (s: (typeof silentNow)[number]) => number) => silentNow.reduce((q, s) => Math.max(q, endOf(s)), silentNow[0]?.quietBefore ?? quietFrom);
    const quietWas = quietOf((s) => s.end);
    const newEnd = new Map<Voice, number>();
    for (const s of silentNow) {
      const { v, said } = s;
      if (!s.silent) continue;
      // Not a row that was stopped or has ended since, and only on the tick it started on.
      if (v.cut || v.start !== now || !speaking.includes(v) || said.endTick !== v.end) continue;
      if (!ready(v.lineId)) continue;
      const old = v.end;
      const end = v.start + lengthTicks(v.lineId, false);
      v.end = end;
      // The row is now the one said with its file, on the tick it started on.
      v.fromFile = lengthIsTheFiles(v.lineId, true);
      said.endTick = end;
      delete said.notLoaded;
      if (!v.under && v.play.lastEnd === old) v.play.lastEnd = end;
      // A sound under this line was set to come by the line's length (tryStart(), underAt()): its tick is made
      // again from the line's new end, and the sound's own files are asked again with it.
      for (const u of unders)
        if (u.play === v.play && u.from === v.start && u.lineEnd === old) {
          u.lineEnd = end;
          u.at = underAt(v.start, end, u.item.lineId);
        }
      newEnd.set(v, end);
      // The ante nudges count from the row's end: each timer that still waits is set again, in its place.
      if (s.ante)
        G.anteNudgeSeconds.forEach((seconds, i) => {
          const t = timers.find((x) => x.key === `ante.${i}`);
          if (t) t.at = now + ticks(seconds + (end - now) / hz);
        });
      note(v.play.moment.id, `${v.lineId} was read once more on the night's first step: its sound is in now, and it is said with its file's length (${end - v.start} ticks, not the silent ${old - v.start})`);
      read.push(v.lineId);
    }
    // The quiet is counted from the last end among this tick's starts and what stood before them: counted again
    // with the new ends, where nothing but those starts has set it since.
    if (read.length && quietFrom === quietWas) quietFrom = quietOf((s) => newEnd.get(s.v) ?? s.end);
    // Once only: nothing is read a third time.
    silentNow = [];
    return read;
  };
  const sayLine = (lineId: string, tick = now): { ok: boolean; said: Said[] } => {
    const row = LINE.get(lineId);
    if (!row || !(MEN as readonly string[]).includes(row.speaker)) return { ok: false, said: [] };
    advance(Math.max(tick, now));
    startAsked({ lineId, cause: --askedN, raised: now });
    return { ok: true, said: flush() };
  };

  const pause = (p: Play) => {
    if (!p.paused) {
      p.paused = true;
      p.pausedHand = hand;
    }
  };

  /** The tick the play's next entry comes due, the floor and the calm of the table apart. */
  const dueOf = (p: Play, item: Planned): number => {
    let due: number;
    if (!p.started) due = Math.max(item.mode === "gap" && !item.actOnly ? p.raised + item.gap : p.raised, p.notBefore ?? 0);
    else if (item.mode === "gap" || item.mode === "cuts") due = p.lastEnd + item.gap;
    else due = p.lastEnd;
    if (lastStart && lastStart.cause !== p.cause && !item.actOnly) due = Math.max(due, lastStart.tick + betweenCauses);
    return due;
  };
  // Read the queue, never run it. In particular don't draw a row, ask a condition,
  // reserve a line or fire a timer just to find out if a breath will fit.
  const nextLineTick = (man?: Man): number | null => {
    let first = Infinity;
    const matches = (item: Planned) => !item.actOnly && (!man || LINE.get(item.lineId)?.speaker === man);
    // A stare at one man can prompt another, so timers apply to every speaker.
    for (const t of timers) first = Math.min(first, t.at);
    for (const u of unders) if (matches(u.item)) first = Math.min(first, u.at);
    for (const p of queue) {
      const item = p.items[p.idx];
      if (!item || p.held) continue;
      // In an exchange a later speaker's line cannot start before its current
      // entry. It may be cut or passed over, so never add speculative duration.
      for (let i = p.idx; i < p.items.length; ++i) {
        if (!matches(p.items[i])) continue;
        first = Math.min(first, dueOf(p, item));
        break;
      }
    }
    return Number.isFinite(first) ? Math.max(now, first) : null;
  };
  const linesSetOff = (): string[] => {
    const ids: string[] = [];
    for (const p of queue) {
      if (p.started) continue;
      const item = p.items[p.idx];
      if (item && !item.actOnly && !ids.includes(item.lineId)) ids.push(item.lineId);
    }
    return ids;
  };
  // Like linesSetOff, inspect only the actual next entry. Do not conflate
  // it with timers, later speakers in an exchange or an unrelated minimum
  // from nextLineTick. No condition, choice or clock is advanced here.
  const firstSpeech = (): FirstSpeech[] => {
    const out: FirstSpeech[] = [];
    for (const p of queue) {
      const item = p.items[p.idx];
      if (p.started || p.held || !item || item.actOnly || quietHolds(p) || LINE.get(item.lineId)?.kind !== "line") continue;
      out.push({ lineId: item.lineId, due: dueOf(p, item) });
    }
    return out;
  };
  /** Is the start of this play's next entry held back by a siren's quiet? A line of level 3 or 4 that is not D1.m15's own. */
  const quietHolds = (p: Play): boolean => siren !== null && p.level >= 3 && p !== siren.play && p.idx < p.items.length && !p.items[p.idx].actOnly;

  // ---- the siren outside (kit/addenda/014, the manager's call M69) -----------------------------
  /** A siren that is due starts on the first tick the table is calm in a hand where no exchange or story has started. */
  const tryStartSiren = () => {
    if (sirenDueFrom === null || siren || !inNight || hand < 1) return;
    if (!calmNow() || talkStartedThisHand || queue.some((p) => p.kind === "exchange" || p.kind === "story")) return;
    const span = options.soundingSpan?.(SIREN_SOUND);
    if (!span || !(span.end > 0)) {
      note("", `a siren was due and does not start: the sound gave no sounding span for ${SIREN_SOUND}, and the talk writes no length of it by hand`);
      sirenDueFrom = null;
      return;
    }
    const record: SirenRecord = { dueTick: sirenDueFrom, startTick: now, hand, phase: phase(), soundEndTick: now + ticks(span.end), quietEndTick: null, setOff: false, saidTick: null, held: [] };
    siren = { record, soundEnd: record.soundEndTick, play: null };
    sirenLog.push(record);
    sirenDueFrom = null;
    // Said, not drawn (section 3.1): in the middle of the night the siren sets D1.m15 off, if it has not been
    // said tonight. Outside the middle, or said already: the same start and the same quiet, no exchange (3.6).
    internal("talk.siren");
    const play = queue.find((p) => p.moment.id === SIREN_MOMENT && !p.started) ?? null;
    if (play) {
      // Its first line lands its own wait after the siren's fall (section 3.3).
      play.notBefore = now + ticks(TUNING.sirenFallSeconds) + (play.items[0]?.gap ?? 0);
      siren.play = play;
      record.setOff = true;
    }
  };
  /** The quiet ends when the siren's sound ends, or when D1.m15 ends if that is later (section 3.5). */
  const endQuietIfOver = () => {
    if (!siren || now < siren.soundEnd) return;
    const p = siren.play;
    if (p && !p.started && queue.includes(p)) {
      // Not started when the quiet ends: stale and dropped, and it stays unsaid for the night's next siren (3.1).
      drop(p, "the siren's sound has ended and the exchange had not started: stale and dropped; it stays unsaid for the night's next siren");
      counts.set(p.moment.id, Math.max(0, (counts.get(p.moment.id) ?? 1) - 1));
    } else if (p && (queue.includes(p) || speaking.some((v) => v.play === p && v.end > now))) return;
    for (const q of queue)
      if (q.quietHeldFrom !== undefined) {
        siren.record.held.push({ moment: q.moment.id, fromTick: q.quietHeldFrom, untilTick: now, then: "started after the quiet" });
        q.quietHeldFrom = undefined;
      }
    siren.record.quietEndTick = now;
    siren = null;
  };
  const sirenDue = (): boolean => {
    if (!inNight || nightLeaving || sirenDueFrom !== null || siren) return false;
    sirenDueFrom = now;
    return true;
  };

  // While a paid order waits, a remark about a purchase gives way to the speaker's due step.
  // Never interrupt a line or hold a poker call. A silent speaker won't renew the hold, so
  // the remark can start after his step on this tick or on the next (B9416).
  const stepFirst = (play: Play, item: Planned): boolean => {
    if (!play.givesWay || play.level < 2 || !options.paidOrderWaits?.()) return false;
    const speaker = LINE.get(item.lineId)?.speaker as Seat | undefined;
    return speaker !== undefined && heldByOwnVoice.get(speaker) === now - 1;
  };

  // B14699: release the reservation even behind another voice, before a fresh Play can
  // inherit it. A started exchange does not resume; its live voice still finishes.
  const tapeStopped = () => {
    for (let i = queue.length - 1; i >= 0; i--) {
      const p = queue[i];
      if (p.moment.id !== "G3.m17") continue;
      if (p.started) cut(p, "the tape stopped before the rest of the exchange");
      else drop(p, "the tape stopped before the first line");
    }
  };

  /** The next entry of the play at the head of the queue starts, if its time has come and the floor is free. */
  const tryStart = () => {
    // A tape that runs out raises no event (addendum 001 §4).
    if (queue.length && options.boomboxPlaying?.() === false) tapeStopped();
    for (let guard = 0; guard < 64; guard++) {
      let head: Play | null = null;
      // Within a level: a moment whose first line cuts in and has not started, then an answer that goes ahead,
      // then the rest; each in the order set off. A moment holds the first place for its first line only. Once
      // that has started it is an exchange being said: the next first line that cuts in goes before the rest
      // of it; among the others of its own place it is finished first, the one that started a line last before
      // the one it cut into. (The words on a buy are not finished first: they give way, the lead's ruling B369.)
      // One case where two rulings meet (B394, points 2 (1) and 3 (a)): the words on a buy whose first line cuts
      // in (the boombox's, G3.m16) have not started, and an answer to a use of the very thing bought waits. The
      // thing was used before the remark on buying it was said: the answer keeps its place, and the words on the
      // buy, which that answer drops unsaid as it starts, do not go in front of it.
      const usedFirst = (p: Play) => !!p.givesWay && !p.started && queue.some((o) => o !== p && !!o.overtakes && o.level === p.level && !!o.thing && o.thing === p.thing);
      const place = (p: Play) => (p.cutsIn && !p.started && !usedFirst(p) ? 0 : p.ahead ? 1 : 2);
      const beingSaid = (p: Play) => p.cutsIn && p.started && !p.givesWay;
      const goesFirst = (a: Play, b: Play) => {
        if (a.level !== b.level) return a.level < b.level;
        if (place(a) !== place(b)) return place(a) < place(b);
        if (beingSaid(a) !== beingSaid(b)) return beingSaid(a);
        if (beingSaid(a) && a.lastStart !== b.lastStart) return a.lastStart > b.lastStart;
        return a.seq < b.seq;
      };
      for (const p of queue) {
        if (p.held) continue;
        // The men are quiet while a siren passes (kit/addenda/014, section 3.4): the start of every line of
        // level 3 or 4 but D1.m15's own is held back. It is not the head: what may be said goes past it.
        if (quietHolds(p)) {
          if (p.quietHeldFrom === undefined && now >= dueOf(p, p.items[p.idx])) p.quietHeldFrom = now;
          continue;
        }
        if (!head || goesFirst(p, head)) head = p;
      }
      if (!head) return;
      // Addendum 001 §4: the warning gets the catch's place when both
      // wait. A reservation counts for repeat control, not as speech.
      // Another use can have dropped the warning since the hit: then
      // keep the act, without spending his once-a-night reply.
      const next = head.items[head.idx];
      if (next?.lineId === "G3.04" && !next.actOnly && !saidTonight.has("G3.01")) {
        const warning = queue.find(p => p.items[p.idx]?.lineId === "G3.01" && !p.items[p.idx]!.actOnly);
        if (warning) head = warning;
        else {
          reserved.delete(next.lineId);
          next.actOnly = true;
        }
      }
      if (head.idx >= head.items.length) {
        queue.splice(queue.indexOf(head), 1);
        continue;
      }
      const item = head.items[head.idx];
      const due = dueOf(head, item);
      if (now < due) return;
      // Addendum 001 §6: the clippers can land before Donnie starts or
      // between replies. D1.r03 is a right-away cue, not under a line.
      // Leave any live voice alone. Only an exchange begun counts tonight.
      if (head.moment.id === "D1.m04" && !view.donnieMustacheWhole()) {
        if (head.started) cut(head, "Donnie's mustache is cut: the rest of the exchange is dropped for the night");
        else {
          counts.set(head.moment.id, Math.max(0, (counts.get(head.moment.id) ?? 1) - 1));
          drop(head, "not started: Donnie's mustache is cut; the exchange can be drawn again after it grows back");
        }
        continue;
      }
      // B1421 (4): a moment with a test of its own for the tick its words begin is dropped unsaid when that fails.
      if (!head.started && head.startIf && !head.startIf(view)) {
        drop(head, "not said: what it says is no longer true on the tick its first line would begin");
        continue;
      }
      // B1454 (5): a line that no longer makes sense on the tick it would begin is passed over unsaid and the moment
      // goes on from its next line; a line being said is not cut. With no line left and none said it is dropped whole.
      if (head.lineIf && !head.lineIf(item.lineId, { keysIn })) {
        // B1954 (2): the line passed over leaves a note, so a reader of the night can tell why it is missing:
        // its id, this tick (the one it would have begun on) and the reason.
        notes.push({ tick: now, moment: head.moment.id, lineId: item.lineId, note: `${item.lineId} passed over unsaid: it no longer makes sense on the tick it would begin${keysIn ? " (the player's keys are already past the line)" : ""}` });
        reserved.delete(item.lineId);
        head.idx++;
        if (head.idx >= head.items.length && !head.started) drop(head, "not said: no line of it still makes sense on the tick it would begin");
        continue;
      }
      // B1966 (3), the lead's ruling: a story's needs are asked when it is set off (raise, above) and again each time
      // an entry of it is about to begin, the one place rule 9 lets a story pause; inside an entry they are not
      // asked. While a need is untrue the story waits between its entries: it pauses as it does for the player's
      // first bet or the showdown (below), and goes on, is held over the hand's end or is dropped by those same rules.
      // B1990 (3), the lead's ruling: a story set off whose need has turned untrue before its first entry is not
      // played (kit/02-SUBJECT.md, line 58; kit/11-TALK.md, section 3). It does not wait and is not told. Nothing of
      // it was said, so it goes back among the stories that may be chosen tonight (its count of the night is put
      // back; it was never started, so the draw may take it again), and it leaves one note.
      if (head.kind === "story" && !needsTrue(head.moment.needs)) {
        if (!head.started) {
          const untrue = head.moment.needs.filter((name) => !needsTrue([name]));
          counts.set(head.moment.id, Math.max(0, (counts.get(head.moment.id) ?? 1) - 1));
          drop(head, `not played: a condition of the story is not true on the tick its first entry would begin (${untrue.join(", ")}); nothing of it was said, and it goes back among the stories that may be chosen tonight`);
          continue;
        }
        pause(head);
        // One note for each entry that waits: its id, the first tick it was due with a need untrue, and the need.
        if (head.needsWaitAt !== head.idx) {
          head.needsWaitAt = head.idx;
          const untrue = head.moment.needs.filter((name) => !needsTrue([name]));
          notes.push({ tick: now, moment: head.moment.id, lineId: item.lineId, note: `${item.lineId} waits: the story does not go on with it while a condition of the story is not true (${untrue.join(", ")})` });
        }
        return;
      }
      const main = mainVoice();
      if (item.actOnly) {
        if (main && head.started) return;
        start(head, item);
        head.idx++;
        continue;
      }
      if (stepFirst(head, item)) return;
      if (head.level >= 3) {
        // A "starts it" line of level 3 or 4, and a story going on after a break, wait for a calm table.
        const needsCalm = !head.started || head.paused || head.kind === "filler";
        if (needsCalm && !calmNow()) {
          if (head.kind === "story" && head.started) pause(head);
          return;
        }
        if (head.kind === "story" && (betOnPlayerFirst || showdown)) {
          pause(head);
          return;
        }
      }
      if (main) {
        const ownCutIn = main.play === head && item.mode === "cuts";
        if (!ownCutIn) {
          if (main.level >= 3 && head.level <= 2) {
            if (main.play.kind === "story") {
              // The one exception: the entry of a story that is being said is finished first.
              pause(main.play);
              return;
            }
            if (!main.cut) {
              main.cut = true;
              // A row that started with its loaded voice file stops by the file's own word times; any other by characters.
              main.end = endOfWordTick(main.lineId, main.start, main.end, now, main.fromFile ? wordTimesOf(main.lineId) : null, cfg);
              out.push({ what: "stop", lineId: main.lineId, speaker: main.speaker, tick: main.end, endTick: main.end, moment: main.play.moment.id, level: main.level, reason: `stopped at the end of the word for a line of level ${head.level} (${head.moment.id})`, cause: main.play.cause, setOffTick: main.play.raised, lands: "", act: "", atWord: true });
              if (queue.includes(main.play)) drop(main.play, "cut by a line of level 1 or 2 and dropped for the night");
            }
            if (now < main.end) return;
          } else return;
        }
      }
      if (head.kind === "story" && head.paused) {
        // Back to it after a break: the teller says his line the first time, and goes on without it after that.
        head.paused = false;
        head.resumes++;
        const back = resumeItems(head);
        if (back.length) {
          head.items.splice(head.idx, 0, ...back);
          continue;
        }
      }
      start(head, item);
      head.idx++;
      // A reaction sound "under the line" plays beneath the line just started and never stops it.
      while (head.idx < head.items.length && head.items[head.idx].mode === "under" && !head.items[head.idx].actOnly) {
        unders.push({ at: underAt(now, head.lastEnd, head.items[head.idx].lineId), from: now, lineEnd: head.lastEnd, play: head, item: head.items[head.idx] });
        head.idx++;
      }
      if (head.idx >= head.items.length) queue.splice(queue.indexOf(head), 1);
    }
  };

  const resumeItems = (p: Play): Planned[] => {
    const teller = p.moment.teller as Man;
    const d3 = (id: string) => MOMENT.get(id) as Moment;
    if (wasSaid(RESUME_LINE[teller])) return [];
    if (teller === "Donnie" && !wasSaid("D3.08") && rng.chance(T.chances.sometimes)) {
      // Block D3: Donnie loses his place, in place of his own line, once a night.
      counts.set("D3.m02", (counts.get("D3.m02") ?? 0) + 1);
      const items = d3("D3.m02").entries.map((e) => planned(e, d3("D3.m02")));
      for (const it of items) reserved.add(it.lineId);
      return items;
    }
    counts.set("D3.m01", (counts.get("D3.m01") ?? 0) + 1);
    const e = d3("D3.m01").entries.find((x) => x.speaker === teller) as Entry;
    reserved.add(e.id);
    return [planned(e, d3("D3.m01"))];
  };

  // ---- the trigger table at work -------------------------------------------------------------
  const ctx = (h: Happening): Ctx => ({
    h,
    view,
    game: G,
    firstNight: nightNumber === 1,
    nightNumber,
    lastNightBust,
    hand,
    phase: phase(),
    round,
    inHand,
    n,
    said: wasSaid,
    times: (id) => counts.get(id) ?? 0,
    started: (id) => startedTonight.has(id),
    heardBefore: (id) => heardBefore.has(id),
    chance: (name) => (picks && hand === picks.hand && picks.chances && Object.prototype.hasOwnProperty.call(picks.chances, name) ? picks.chances[name] : rng.chance(T.chances[name])),
    coin: () => rng.chance(0.5),
    armed: (name) => armed.has(name) && (armed.get(name) as number) >= hand,
    disarm: (name) => void armed.delete(name),
    arm: (name, untilHand) => void armed.set(name, untilHand ?? hand),
    saying: (man) => {
      const v = liveVoices().find((x) => x.speaker === man && !x.under);
      return v ? { level: v.level } : null;
    },
    story: (() => {
      const s = story();
      return s ? { teller: s.moment.teller as Man, paused: s.paused, pausedHand: s.pausedHand, moment: s.moment.id, started: s.started } : null;
    })(),
    shown,
    lastBetBy,
    callers,
    talkStartedThisHand,
    shuffleLineThisHand,
    storyGapPassed: hand >= nextStoryHand,
    lastFillerMan,
  });

  const timer = (key: string, seconds: number, kind: string, extra: Partial<Timer> = {}) => {
    timers = timers.filter((t) => t.key !== key);
    timers.push({ at: now + ticks(seconds), kind, key, ...extra });
  };
  /**
   * The talk's own clock for the ante nudges, for a hand whose nudges the game does not tell: they count from the
   * end of the ante call (the last line of the house rules on a first night).
   */
  const armAnteNudges = (afterTicks: number) => {
    G.anteNudgeSeconds.forEach((seconds, i) => timer(`ante.${i}`, seconds + afterTicks / hz, "talk.ante_nudge", { count: i + 1 }));
  };
  /** The moments that call the player's turn: block A3, and the two teaching lines said in its place on a first night. */
  const TURN_CALLS: string[] = [...[...MOMENT.values()].filter((m) => m.block === "A3").map((m) => m.id), "E2.m02", "E2.m03"];
  /** A nudge that is still waiting when the player has done the thing is not said. */
  const dropWaiting = (moments: string[], why: string) => {
    for (const p of [...queue]) if (!p.started && moments.includes(p.moment.id)) drop(p, `not said: ${why}`);
  };
  const cancel = (prefix: string) => {
    timers = timers.filter((t) => !t.key.startsWith(prefix));
  };
  // C11.m04 counts only the overlap of one uninterrupted look and one hand.
  // Donnie may not have anted yet at hand.start; stillIn is checked at expiry.
  const armDonnieTell = () => {
    if (staringAtDonnie && donnieTellOpen)
      timer("stare.hand.Donnie", G.stareDuringHandSeconds, "talk.stare.hand", { man: "Donnie" });
  };
  const closeDonnieTell = () => {
    if (!donnieTellOpen) return;
    donnieTellOpen = false;
    cancel("stare.hand.Donnie");
    dropWaiting(["C11.m04"], "Donnie is no longer playing that hand");
  };
  // End just this wait. Do not cut a line that has already begun or suppress a later turn.
  const changeWait = (next?: Happening["waitingFor"]) => {
    cancel("turn.");
    dropWaiting(["B6.m01", "B6.m02", "B6.m03"], "the player is no longer being waited on for that move");
    waitingFor = next;
    lastTurnNudge = 0;
  };
  // A call already being said finishes whole. An unspoken lesson stays available for the next turn.
  const endPlayerTurn = (reason: string) => {
    playersTurn = false;
    betOnPlayerFirst = false;
    if (tryWindow === "turn") tryWindow = null;
    changeWait();
    dropWaiting(TURN_CALLS, "the turn it calls is over: " + reason);
  };

  /** What the engine keeps for itself from a happening, before the trigger table is asked. */
  const before = (h: Happening) => {
    switch (h.kind) {
      case "night.start":
        keysIn = false;
        nightNumber = h.nightNumber ?? memoryIn.nightsPlayed + 1;
        lastNightBust = h.lastNightBust ?? memoryIn.lastNightBust;
        resetNight();
        inNight = true;
        break;
      case "night.end":
        closeDonnieTell();
        changeWait();
        inNight = false;
        timers = [];
        nudgesOpen = false;
        break;
      case "hand.start": {
        closeDonnieTell();
        donnieTellOpen = true;
        armDonnieTell();
        hand = h.hand ?? hand + 1;
        inHand = true;
        round = "none";
        showdown = false;
        betOnPlayerFirst = false;
        playersTurn = false;
        tryWindow = null;
        shuffleLineThisHand = false;
        turnsThisHand = 0;
        lastBetBy = null;
        callers = [];
        shown = {};
        vinceSaw = false;
        playerFolded = false;
        const s = story();
        // A story that could not get back in by the end of the next hand is dropped for the night.
        if (s && s.paused && hand > s.pausedHand + 1) drop(s, "the story could not go on in the same hand or the next, and is dropped for the night");
        // A story that goes on from the hand before is this hand's one; so is an exchange still being said.
        talkStartedThisHand = !!story() || queue.some((p) => p.kind === "exchange" && p.started);
        antePaid = !!h.keysHand; // the hand for the keys has no ante
        dropWaiting(["B10.m01"], "the hand it was for is over"); // B8932: see pot.end
        // A new ante call starts clean: who owes is told anew, and no held nudge of the hand before is kept.
        menOwe = new Set(h.menFirst && !h.keysHand ? MEN : []);
        nudgeHeld = false;
        changeWait();
        nudgesTold = !!h.nudgesTold;
        nudgesOpen = nudgesTold && !h.keysHand;
        nudgesRaised = new Set();
        // Clear the previous hand's timers. Only a feeder without game nudges arms new timers in start().
        cancel("ante.");
        break;
      }
      case "ante.paid":
        antePaid = true;
        nudgeHeld = false;
        nudgesOpen = false;
        cancel("ante.");
        dropWaiting(["A1.m02", "A1.m03"], "the player has paid");
        break;
      case "shuffle.start": {
        cancel("ante.");
        menOwe.clear();
        nudgeHeld = false;
        nudgesOpen = false;
        const waiting = story();
        if (waiting) waiting.held = false;
        break;
      }
      case "use.tonic.shuffle": {
        // Line G5.15 is said in place of the shuffle line, and the hand counts as one with a shuffle line.
        shuffleLineThisHand = true;
        tryWindow = null;
        const waiting = queue.find((p) => p.moment.id === "A2.m01" && !p.started);
        if (waiting) drop(waiting, "line G5.15 is said in its place");
        break;
      }
      case "deal.done":
        if (tryWindow === "shuffle") tryWindow = null;
        break;
      case "round.start":
        round = h.round ?? "before_draw";
        lastBetBy = null;
        callers = [];
        break;
      case "turn.start":
        turnsThisHand++;
        if (tryWindow === "shuffle") tryWindow = null;
        if (h.who === "You") {
          playersTurn = true;
          betOnPlayerFirst = !!h.firstFacingBet;
          tryWindow = "turn";
          changeWait("turn");
          if (!nudgesTold) G.turnNudgeSeconds.forEach((seconds, i) => timer(`turn.${i}`, seconds, "talk.turn_nudge", { count: i + 1 }));
          // B8890 (the lead, Dec 16, 2026): the answer to a move out of turn (B10.m01, "Not your turn") is wrong by
          // its own words once the turn is his. It is of level 2 and waits for the calls of level 1, and the men
          // move as soon as those are said, so it can still be waiting when his turn comes round. Then it is not
          // said, as a nudge is not once he has moved (below). A line of it that has begun is not cut. Not said,
          // it is not counted as said tonight: his next move out of turn is answered as before.
          dropWaiting(["B10.m01"], "it is the player's turn now");
        }
        break;
      case "move":
        if (h.who === "Donnie" && h.move === "fold") closeDonnieTell();
        if (h.who === "You") {
          // The lead's word of Dec 17, 2026, 3:14 and 3:25 PM MT: Sal's call of the player's turn (block A3, and
          // E2.m02 or E2.m03 said in its place on a first night) that has not begun when the player has moved is
          // not said: the turn it calls is over, and a call of the amount after a fold asks him for what he can no
          // longer do. It holds for a person and for the made-up player alike. A call that has begun is said
          // whole, and his next turn sets its own call off anew.
          endPlayerTurn("the player has moved");
          if (h.move === "fold") {
            playerFolded = true;
            n.foldsInARow = (n.foldsInARow ?? 0) + 1;
          }
        }
        if (h.move === "bet" || h.move === "raise") {
          lastBetBy = h.who ?? null;
          callers = [];
        } else if (h.move === "call" && h.who) callers = [...callers, h.who];
        break;
      case "draw.start":
        round = "none";
        break;
      case "draw.turn":
        if (h.who === "You") changeWait("draw");
        break;
      case "draw.swap":
        if (h.who === "You") {
          changeWait();
          // The draw is answered. Match the queued line, not the moment:
          // A5.05 shares A5.m01 with the draw opener A5.01.
          for (const p of [...queue]) {
            const id = p.items[p.idx]?.lineId;
            if (!p.started && (id === "E2.04" || id === "A5.05"))
              drop(p, "not said: the player has already answered the draw");
          }
        }
        break;
      case "showdown.start":
        showdown = true;
        // The men can show first. Only the game knows the tick that starts the player's wait.
        changeWait("show");
        break;
      case "hand.shown":
        if (h.who === "You") changeWait();
        if (h.who && h.handKind) shown[h.who] = h.handKind;
        break;
      case "pot.end": {
        closeDonnieTell();
        changeWait();
        // B8932: a "Not your turn" that is still waiting when the pot ends belongs to a hand that is over. It is
        // not said after it, and so never in the next hand (it was: behind the showdown's calls and the ante call).
        dropWaiting(["B10.m01"], "the hand it was for is over");
        playersTurn = false;
        betOnPlayerFirst = false;
        tryWindow = null;
        const won = (h.winners ?? []).includes("You");
        n.winsInARow = won ? (n.winsInARow ?? 0) + 1 : 0;
        n.lossesInARow = won ? 0 : (n.lossesInARow ?? 0) + 1;
        if (won) n.playerWins = (n.playerWins ?? 0) + 1;
        if (!playerFolded) n.foldsInARow = 0;
        break;
      }
      case "pot.pushed":
        closeDonnieTell();
        showdown = false;
        inHand = false;
        break;
      case "keys.offer":
        // B15529: the game that tells the nudges also tells keys.kept after
        // processing a stake or Leave on the deadline. Only stand-alone talk times it.
        if (!nudgesTold) timer("keys", G.keysHoldSeconds, "talk.keys_hold");
        break;
      case "keys.in":
        keysIn = true;
        cancel("keys");
        break;
      case "keys.kept":
        // B9464: the decision is final. Keep the offer and its answer (the
        // hold timer may already have raised it). Never cut a voice in
        // progress, but don't start the next purchase line as the room fades.
        nightLeaving = true;
        for (const p of [...queue]) {
          if (p.moment.id !== "B12.m01" && p.moment.id !== "B12.m05")
            drop(p, "the player kept his keys before this began");
        }
        timers = [];
        sirenDueFrom = null;
        break;
      case "keys.lost":
        keysIn = false;
        bust = true;
        break;
      case "player.broke":
        // The night ends with the player out of money, unless he wins the hand for the keys.
        bust = true;
        break;
      case "keys.won":
        keysIn = false;
        bust = false;
        break;
      case "cards.seen":
        if ((h.seenBy ?? []).includes("Vince") && (h.seenBy ?? []).length === 1) vinceSaw = true;
        break;
      case "stare.start":
        if (h.man) {
          timer(`stare.${h.man}`, G.stareSeconds, "talk.stare", { man: h.man });
          if (h.man === "Donnie") {
            staringAtDonnie = true;
            armDonnieTell();
          }
        }
        break;
      case "stare.end":
        if (h.man) {
          cancel(`stare.${h.man}`);
          if (h.man === "Donnie") {
            staringAtDonnie = false;
            cancel("stare.hand.Donnie");
          }
        }
        break;
      case "teller.out_of_view":
        if (h.man) timer(`away.${h.man}`, G.stareSeconds, "talk.look_away", { man: h.man });
        break;
      case "teller.in_view":
        if (h.man) cancel(`away.${h.man}`);
        break;
      case "siren.pass":
        // The same as `sirenDue()`: a siren is due, and the talk starts it at the first calm table.
        sirenDue();
        break;
      case "sip":
        sips = [...sips.filter((t) => now - t < ticks(TUNING.sipWindowSeconds)), now];
        n.sips = (n.sips ?? 0) + 1;
        n.sipsInAMinute = sips.length;
        break;
      case "use.boombox.stop":
        // A Stop or Eject followed by Play in the same step leaves the deck playing.
        if (options.boomboxPlaying) tapeStopped();
        break;
      case "lamp.out":
        n.lampOuts = (n.lampOuts ?? 0) + 1;
        for (const p of [...queue]) {
          if (p.moment.id === "C8.m02") drop(p, "the lamp went out again before the remaining relight lines began");
        }
        break;
      case "lamp.on":
        for (const p of [...queue]) {
          if (p.moment.id === "C8.m01" || p.moment.id === "C8.m03") {
            drop(p, "the light came back before the remaining dark lines began");
          }
        }
        break;
      case "look.pink_light.end":
        for (const p of [...queue]) {
          if (p.moment.id === "C12.m02") {
            drop(p, "the player looked away from the pink light before the reaction began");
          }
        }
        break;
      case "player.leaves":
        // A pending purchase may have cost his last stack. Leave refunds it
        // before reporting his balance; kit/11 §5 remembers how he ended.
        if ((h.money ?? 0) > 0) bust = false;
        changeWait();
        nightLeaving = true;
        for (const p of [...queue]) {
          drop(p, "the player left the table before this began");
        }
        timers = [];
        break;
      case "pour.overfill":
      case "glass.over":
        n.spilledAt = h.tick + 1;
        break;
      case "lean.cards":
      case "hands.grab.cards.vince":
      case "hands.grab.cards.donnie":
        n.leans = (n.leans ?? 0) + 1;
        break;
      default:
        break;
    }
  };

  const after = (h: Happening) => {
    if (h.kind === "pot.end") {
      if ((h.winners ?? []).includes("Vince")) {
        n.vinceWins = (n.vinceWins ?? 0) + 1;
        if (h.by === "fold") n.vinceWonNoCallHand = hand;
      }
    }
    if (h.kind === "pot.pushed") {
      // A story that is paused when the hand ends waits for the next shuffle.
      const s = story();
      if (s && s.started && s.paused) s.held = true;
    }
    // An exchange or a story may be tried at this shuffle only on a hand with no shuffle line.
    if (h.kind === "shuffle.start" && !shuffleLineThisHand) tryWindow = "shuffle";
    if (h.kind === "turn.start" && h.who && h.who !== "You") waitsFor(h.who);
  };

  const causeFor = (h: Happening): number => {
    // The act and the answer of a man who has had enough are one cause (addendum 001, section 5, item 7).
    const man = h.kind.startsWith("temper.") ? h.kind.split(".")[1] : null;
    if (man && h.answerTo) {
      const key = h.answerTo.event + "@" + h.answerTo.tick;
      const original = useCauses.get(key);
      useCauses.delete(key);
      // No row for the original act: it had no speaking cause, so do not borrow a bystander's.
      return original ?? ++causeN;
    }
    if (man && lastCauseOfMan.has(man)) return lastCauseOfMan.get(man) as number;
    const cause = ++causeN;
    const about = h.kind.split(".").pop() as string;
    if (/^(buy|use|hands)\./.test(h.kind) && ["sal", "vince", "donnie"].includes(about)) {
      lastCauseOfMan.set(about, cause);
      if (h.happenedTick !== undefined) useCauses.set(h.kind + "@" + h.happenedTick, cause);
    }
    return cause;
  };

  const handle = (h: Happening) => {
    if (h.kind !== "night.start" && !inNight) return;
    if (nightLeaving && h.kind !== "night.end") return;
    if (h.kind === "night.start") {
      if (nightStarted) {
        note("", "a second night.start was told to a talk that is made for one night, and nothing was done");
        return;
      }
      nightStarted = true;
    }
    if (h.kind === "ante.man") {
      // A man has paid his ante. It sets nothing off and is no cause: only who still owes is kept. When the last
      // man has paid, the game takes the player's ante from this tick. Only nudges that came due before it are
      // counted again, from this tick, with the config's own seconds; a nudge that has not come due keeps its
      // time, so a night where the men pay in time is said as it always was. Never for a player who has paid.
      if (h.who && h.who !== "You" && menOwe.delete(h.who) && !menOwe.size && nudgeHeld) {
        nudgeHeld = false;
        if (!antePaid) armAnteNudges(0);
      }
      return;
    }
    if (h.kind === "turn.nudge") {
      const count = h.count ?? 0;
      if (!nudgesTold || !waitingFor || h.waitingFor !== waitingFor) return;
      if (!Number.isInteger(count) || count <= lastTurnNudge || count > G.turnNudgeSeconds.length) return;
      lastTurnNudge = count;
      internal("talk.turn_nudge", { count });
      return;
    }
    if (h.kind === "ante.nudge") {
      // The game's own wait on the player's ante has come due (game.anteNudgeSeconds, counted by the game from the
      // tick the turn to pay came to him). It is the one cause of A1.m02 and A1.m03 in a hand whose nudges the game
      // tells. It is raised once for each count in a hand, and never for a player who has paid, after the shuffle
      // has begun, or while a man still owes (the game is not waiting on the player then, and tells none).
      const count = h.count ?? 0;
      const moment = `A1.m0${count + 1}`;
      if (!nudgesTold) {
        note("", `ante.nudge ${count} was told in a hand whose hand.start did not say nudgesTold: the talk counts this hand's nudges itself, and nothing was done`);
        return;
      }
      if (!Number.isInteger(count) || count < 1 || count > G.anteNudgeSeconds.length) {
        note("", `ante.nudge was told with count ${count}: game.anteNudgeSeconds has ${G.anteNudgeSeconds.length} times, and nothing was done`);
        return;
      }
      if (!nudgesOpen || antePaid) return;
      if (nudgesRaised.has(count)) {
        note(moment, `not raised again: the game told ante nudge ${count} a second time in this hand`);
        return;
      }
      if (menOwe.size) {
        note(moment, `not raised now: ${[...menOwe].join(" and ")} still owe${menOwe.size === 1 ? "s" : ""} the ante, so the game is not waiting on the player yet`);
        return;
      }
      nudgesRaised.add(count);
      internal("talk.ante_nudge", { count });
      return;
    }
    current = h;
    before(h);
    const rows = ROWS_BY_KIND.get(h.kind) ?? [];
    if (rows.length) {
      const cause = causeFor(h);
      const c = ctx(h);
      const pools: { row: TriggerRow; fire: Fire }[] = [];
      for (const row of rows) {
        const fired = row.when ? row.when(c) : true;
        if (!fired) continue;
        const fire: Fire = fired === true ? {} : fired;
        if (fire.pool) {
          pools.push({ row, fire });
          continue;
        }
        const play = raise(row, fire, cause, `${row.moment} (${MOMENT.get(row.moment)?.block_title}: ${MOMENT.get(row.moment)?.when}), set off by ${h.kind}`);
        if (play && fire.then) fire.then(c);
        if (play && row.moment === "A2.m01") shuffleLineThisHand = true;
      }
      if (pools.length) drawFromPool(pools, cause, h, c);
    }
    after(h);
  };

  /** One exchange or story starts, drawn by the seeded generator; ones heard on an earlier night go last. */
  const drawFromPool = (pools: { row: TriggerRow; fire: Fire }[], cause: number, h: Happening, c: Ctx) => {
    pools = pools.filter((p) => needsTrue((MOMENT.get(p.row.moment) as Moment).needs));
    if (!pools.length) return;
    const first = pools.find((p) => p.fire.pool === "first");
    let pick = first;
    if (!pick) {
      // An exchange or story with a line that is not loaded yet is passed over for one that is whole
      // (kit/02-SUBJECT.md, Progressive loading). When none is whole the draw is made as always.
      if (options.lineReady) {
        const whole = pools.filter((p) => (MOMENT.get(p.row.moment) as Moment).entries.every((e) => ready(e.id)));
        if (whole.length && whole.length < pools.length) {
          note("", `passed over, not loaded yet: ${pools.filter((p) => !whole.includes(p)).map((p) => p.row.moment).join(", ")}; the exchange or story is drawn from the others`);
          pools = whole;
        }
      }
      const stories = pools.filter((p) => p.fire.pool === "story");
      const from = stories.length ? stories : pools;
      const fresh = from.filter((p) => !heardBefore.has(p.row.moment));
      const group = fresh.length ? fresh : from;
      pick = group[group.length > 1 ? rng.int(group.length) : 0];
    }
    const m = MOMENT.get(pick.row.moment) as Moment;
    const play = raise(pick.row, pick.fire, cause, `${m.id} (${m.block_title}: ${m.when}), started at a calm table by ${h.kind}`);
    if (play && pick.fire.then) pick.fire.then(c);
  };

  /** The game wants this man to move. If he is saying a line of level 3 or 4, the others nudge him (block A4). */
  const waitsFor = (man: Seat) => {
    const v = liveVoices().find((x) => x.speaker === man && !x.under);
    if (!v || v.level < 3 || v.nudged) return;
    v.nudged = true;
    internal("talk.turn_waits", { man: man as Man });
    tryStart();
  };

  function internal(kind: string, extra: Partial<Happening> = {}) {
    handle({ tick: now, kind: kind as Happening["kind"], ...extra });
  }
  const tickWork = () => {
    for (let i = speaking.length - 1; i >= 0; i--) if (speaking[i].end <= now) speaking.splice(i, 1);
    if (timers.length) {
      const due = timers.filter((t) => t.at <= now);
      if (due.length) {
        timers = timers.filter((t) => t.at > now);
        for (const t of due) {
          // "One stack past the line" is not said to a player the game is not waiting on yet (B8919).
          if (t.kind === "talk.ante_nudge" && menOwe.size) {
            nudgeHeld = true;
            note(`A1.m0${(t.count ?? 0) + 1}`, `not raised now: ${[...menOwe].join(" and ")} still owe${menOwe.size === 1 ? "s" : ""} the ante, so the game is not waiting on the player yet; the nudges are counted again from the tick it is`);
            continue;
          }
          internal(t.kind, { man: t.man, count: t.count });
        }
      }
    }
    for (let i = 0; i < unders.length; i++)
      if (unders[i].at <= now) {
        const u = unders.splice(i--, 1)[0];
        // A reaction sound that comes due inside a siren's quiet is not made (kit/addenda/014, section 3.4).
        if (siren && u.play.level >= 3 && u.play !== siren.play) {
          reserved.delete(u.item.lineId);
          note(u.play.moment.id, `${u.item.lineId} is not made: it came due while a siren passes and the men are quiet`);
          continue;
        }
        start(u.play, u.item, true);
      }
    if (!inNight) {
      // The night is over: nothing new is set off, and what was already chosen (the good night) is still said.
      tryStart();
      return;
    }
    if (queue.length)
      for (const p of [...queue])
        // D1.m15 is stale when the siren's quiet ends, not before (kit/addenda/014, section 3.1).
        if (p.level >= 3 && !p.started && now - p.raised > stale && p.keepUntilHand < hand && p !== siren?.play) drop(p, "waited too long, went stale and was dropped (rule 1)");
    endQuietIfOver();
    tryStartSiren();
    // While a siren passes the men are quiet: nothing of their own is started at a calm table.
    if (!siren && !queue.length && calmNow() && lastTriedCalm !== now) {
      lastTriedCalm = now;
      internal("talk.calm");
      if (!queue.length && tryWindow && !talkStartedThisHand) internal(`talk.try.${tryWindow}`);
      if (!queue.length && hand > 0 && now - quietFrom >= fillerAfter) {
        quietFrom = now; // one try for each quiet stretch: silence is allowed (rule 13)
        internal("talk.quiet");
      }
    }
    tryStart();
  };

  const advance = (to: number, beforeLastTick?: () => void) => {
    while (now < to) {
      now++;
      if (silentNow.length) silentNow = [];
      if (now === to) beforeLastTick?.();
      tickWork();
    }
  };
  const flush = () => {
    const said = out;
    out = [];
    return said;
  };

  const tell = (h: Happening): Said[] => {
    if (h.tick < now) throw new Error(`talk: a happening at tick ${h.tick} came after tick ${now}`);
    advance(h.tick);
    handle(h);
    tryStart();
    return flush();
  };
  const step = (tick: number): Said[] => {
    advance(tick);
    return flush();
  };

  return {
    tell,
    step,
    spentAllIn: (tick) => {
      if (!playersTurn || waitingFor !== "turn") return;
      const retire = () => {
        if (playersTurn && waitingFor === "turn") endPlayerTurn("the player spent the last stack");
      };
      // Preserve earlier ticks and their output for hook(). At the debit tick, retire before a
      // queued call can begin, with the drop note stamped on that tick rather than the previous one.
      if (tick > now) advance(tick, retire);
      else retire();
    },
    hook: (tick, happenings = []) => {
      const said = step(tick);
      for (const h of happenings) said.push(...tell({ ...h, tick }));
      return said;
    },
    mayMove: (seat, isTurn = true) => {
      if (isTurn && seat !== "You") waitsFor(seat);
      if (liveVoices().some((v) => v.speaker === seat && !v.under)) {
        heldByOwnVoice.set(seat, now);
        return false;
      }
      heldByOwnVoice.delete(seat);
      if (seat === "You") return true;
      // The game's own calls are said before the game goes on.
      if (queue.some((p) => p.level === 1) || liveVoices().some((v) => v.level === 1)) return false;
      // The first man's turn waits for an exchange that started at the shuffle.
      // Not for D1.m15: it does not start at the shuffle, and the game never waits for a siren (kit/addenda/014, sections 3.4 and 4).
      if (inHand && turnsThisHand === 0 && queue.some((p) => p.kind === "exchange" && p.started && p.moment.id !== SIREN_MOMENT)) return false;
      return true;
    },
    calm: calmNow,
    ticksToFiller: () => inNight && !siren && !queue.length && hand > 0 && calmNow()
      ? fillerAfter - (now - quietFrom) : null,
    sirenDue,
    siren: () => (siren ? { startTick: siren.record.startTick, soundEndTick: siren.soundEnd } : null),
    sirens: () => sirenLog,
    activeTeller: () => {
      const s = story();
      return s?.started && !s.paused ? (s.moment.teller as Man) : null;
    },
    saying: () => liveVoices().map((v) => ({ lineId: v.lineId, speaker: v.speaker, startTick: v.start, endTick: v.end, level: v.level })),
    nextLineTick,
    linesSetOff,
    firstSpeech,
    vinceSawCards: () => vinceSaw,
    busy: () => queue.some((p) => p.level <= 2) || liveVoices().some((v) => v.level <= 2),
    keysFarewellPending: (outcome) => {
      const id = outcome === "kept" ? "B12.m05" : "B12.m04";
      return queue.some(p => p.moment.id === id) || liveVoices().some(v => v.play.moment.id === id);
    },
    shopMomentPending: (event, tick) => {
      const own = (p: Play) => p.event === event && p.raised === tick;
      return queue.some(p => own(p) && p.items.some((item, i) => i >= p.idx && !item.actOnly))
        || unders.some(u => own(u.play) && !u.item.actOnly)
        || liveVoices().some(v => own(v.play));
    },
    memory: () => ({
      nightsPlayed: Math.max(memoryIn.nightsPlayed, nightNumber),
      lastNightBust: bust,
      heard: [...new Set([...memoryIn.heard, ...heardTonight])].sort(),
    }),
    takeNotes: () => {
      const taken = notes;
      notes = [];
      return taken;
    },
    sayLine,
    readAgain,
    get tick() {
      return now;
    },
  };
};

export { MEN };
