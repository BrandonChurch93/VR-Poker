// The loader of the game's sound files.
//
// 1. The start (kit/addenda/005, the manager's call M11; road A by the lead's Decision B14). Before the
//    first sound is needed it decodes the first set's short probe file. If that decodes, the first set
//    is loaded. If not, it decodes the second set's probe and loads the second set in its place. If
//    that fails too it is a failed start by kit/02-SUBJECT.md: the page shows the picture of the room
//    and one sentence, and no game runs.
// 2. The order (kit/02-SUBJECT.md, Progressive loading): the beds, the first night's lines and the
//    game's own sounds while the player reads the button, up to budgets.site.firstLoadMb; then the
//    radio, the rest of the lines, the stories and the bought things as the night goes on. Music is
//    fetched a piece at a time, when the radio or the tape comes to it (`want`), and let go after.
//    An item the list marks `firstLoad: false` (the music is) is never fetched while the button's
//    share is still loading, whatever asks for it.
//    The game's own sounds that a line of the code plays (PLAYED_AHEAD: the cards, the money, the street)
//    go ahead of the first night's lines, after the beds: a sound that is due before its file is asked
//    for is not heard, and a line that is not loaded is passed over for another (the lead's B2484 (2)).
//    A sound that is asked for (the player comes to play it) while it still waits its place in the
//    order goes to the front: the piece asked for first, then the sound's other pieces. On a slow
//    line the cards and the chips are then here a few files after their first play, and not after
//    every line of the first night (the lead's B2472 (4)).
//    Since the lead's B2946 (2) (the page's builder's hunk 0f4e9c24, landed by B3032) the button's
//    share is only the beds and the lines of the night's opening (E1.01, E3.*, B12.22, A1.*: 8 and 10 files on
//    the list as it ships); the played sounds and every other line of the first night are the night's
//    and load behind the button. Order: beds, opening, its already-packed replies if any, PLAYED_AHEAD, the lines
//    of the first two minutes by block (FIRST_TWO_MIN_BLOCKS), the rest. `loadRank` still answers
//    with the old share in its `stage`; the plan made from the list decides the stage. `demand`
//    fetches one piece at once, beside the files on their way, when the player comes to a row whose
//    file is not here (tests/livesound.demand holds what the player then does with the row).
//    Decoded sound is many times the size of its file. The decoded lines are kept inside
//    TUNING.decodedLinesMb: past that a line is fetched and kept as it came, decoded when the talk
//    comes to it, and the line used longest ago is let go. A line that is wanted and has not played
//    yet is not let go while its want is fresh (WANTED_HOLD_SECONDS): for that long the decoded
//    lines may stand over their budget, by no more than the wanted lines' own bytes.
// 3. "Is this line loaded": the talk engine asks before it calls a line, and picks another when it is not.
// 4. A file that is not on the site, or that does not decode, is logged once and the game goes on
//    without that sound.
// 5. A file whose fetch FAILS (the site did not say "not here": the line dropped, a pack did not come) is
//    asked again, LOAD_ASKS times in all and no more, one such file at a time and no sooner than
//    ASK_AGAIN_SECONDS after the last failure (the lead's B9255). Until then it is "waiting", as a file
//    on its way is. After the last ask it is "failed": logged once, by that name, and never asked again.
//
// Nothing here times the game: a line's length is the measured length in the list, whether or not
// its file has arrived.
import { config as theConfig, type ShowcaseConfig } from "../core/config";
import type { SpokenLine } from "../core/world";
import { LINE, MOMENT_OF_ENTRY, REPLIES } from "../talk/data";
import type { BufferLike } from "./audio-types";
import { SOUND } from "./book";
import { allowedGestures, matches, type Acceptance } from "./gesture-approval";
import { bindPrivateList, privateAudio, privateList, type PrivateAudio } from "./gesture-private";
import { lineSecondsFrom, lineTimingFrom, readManifest, SET_NAMES, urlOfFile, urlOfProbe, type Manifest, type Piece, type SetName } from "./manifest";
import { TUNING } from "./tuning";

export type StartState = "ready" | "cannot-decode" | "nothing-shipped";
export type ProbeResult = "decoded" | "not decoded" | "not on the site" | "not named" | "failed to load";
export interface SoundStart {
  /**
   * "ready": a set decodes and is being loaded.
   * "cannot-decode": this browser decoded neither set's probe. The page takes the failed start.
   * "nothing-shipped": the site holds no list of sounds, or no probe file of either set. That is a
   *   fault of the build and not of the browser; nothing was found that could fail to decode.
   */
  state: StartState;
  set: SetName | null;
  /** One plain sentence for the console, the stats line and the probe text. */
  reason: string;
  probes: { set: SetName; url: string | null; result: ProbeResult }[];
}

/** A packed site exhausted the shared pack request and has no loose copy.
 * Not a 404, an ordinary network error, or a decoder rejection. */
export class PackedAudioUnavailable extends Error {
  declare readonly noRequest?: boolean;
  declare readonly retryAtMs?: number;
}

export interface LoaderDeps {
  /** The bytes of a file of the site; null when the site does not have it. */
  fetchBytes(url: string): Promise<ArrayBuffer | null>;
  /** The browser's own decoder. Rejects when it cannot decode the bytes. */
  decode(bytes: ArrayBuffer): Promise<BufferLike>;
  log?(text: string): void;
  /** A clock in seconds, by which a want is fresh or not. The page's own when not given. It times
   *  nothing of the game: only how long a wanted line is kept decoded. */
  now?(): number;
  /** B11463: true once this loader's start is LET GO (the page is shutting down, the pack caches were cleared
   *  since it began). From then on the start makes no request: not a first ask, not an ask again. */
  letGo?(): boolean;
}
export interface LoaderOptions {
  /** Where the list lies, from the page. */
  manifestUrl?: string;
  /** True when this set brings the introduction and its replies in the same pack. */
  packedOpening?: (set: SetName) => boolean;
  /** Synchronous check only: the chosen set's entire purchase pack is resident. */
  purchaseReady?: (url: string) => boolean;
  /** Check only; a queued farewell never starts a transfer of its own. */
  packedReady?: (url: string) => boolean;
  /** Does the site's checked index place this copy in a different pack? */
  separatePack?: (url: string, alternative: string) => Promise<boolean>;
  config?: ShowcaseConfig;
  /** How much memory the decoded lines may take; TUNING.decodedLinesMb when not given. */
  decodedLinesMb?: number;
  /** What a second of a line takes decoded, in bytes (rate x channels x 4), to count a line before it is
   *  decoded. Not given: a line is counted only once it is decoded. */
  decodedLineBytesPerSecond?: number;
  /** Optional isolated list, as for liveGestures. The page always uses the shared register. */
  gestureCuts?: readonly Acceptance[];
  onPrivatePair?: (pair: PrivateAudio) => void;
}

/**
 * "waiting": not fetched yet. "fetched": a line whose bytes are here and are decoded when it is
 * wanted (the decoded lines are kept inside TUNING.decodedLinesMb). "loaded": decoded, can start now.
 */
export type FileState = "absent" | "waiting" | "fetched" | "loaded" | "missing" | "undecodable" | "failed";
export type Stage = "button" | "night";
export interface LoaderStats {
  state: StartState | "not started";
  set: SetName | null;
  format: string;
  files: number;
  loaded: number;
  missing: number;
  /** Files given up after LOAD_ASKS asks that all failed: a failed load, not a file the site says it has not. */
  failed: number;
  /** Asks that failed, in all (a file that came at its second ask is one here and none in `failed`). */
  failedAsks: number;
  undecodable: number;
  waiting: number;
  /** Lines fetched and not decoded now: decoded when the talk comes to them. */
  fetched: number;
  decodedLineMegabytes: number;
  /** Music not asked for yet: it is fetched when the radio or the tape comes to it. */
  onShelf: number;
  megabytes: number;
  buttonMegabytes: number;
  buttonDone: boolean;
}

interface Job {
  id: string;
  piece: number;
  file: string;
  rank: number;
  stage: Stage;
  /** Cleared on a request or retry. Only loose first-night introductions
   * can yield a place before the ordinary background jobs. */
  background?: "ordinary" | "intro";
  packRetryAtMs?: number;
}

// A persisted pageshow renews a file's asks, not its pack's cooldown. Check the pack's own clock,
// not the loader's injectable seconds clock. Other packs can still take the one retry slot.
const packReady = (job: Job) => job.packRetryAtMs === undefined || performance.now() >= job.packRetryAtMs;

export const MANIFEST_URL = "audio/manifest.json";
/**
 * How long a want holds a line (the lead's B2359 (7) and B2384 (2)). The loader lets go no line that
 * is wanted and not yet played; but a line wanted and never played must not stand for the whole
 * night, so a want holds its line only while it is fresh. The page wants its pending lines again on
 * every poll: a line not wanted again for this many seconds is let go like any other, and playing a
 * line takes it out of the hold at once.
 */
export const WANTED_HOLD_SECONDS = 10;
/**
 * A fetch that fails (`fetchBytes` rejects) is not "not on the site" (`fetchBytes` answers null: asked once, never
 * again). The lead's B9255, Dec 16, 2026: such a file is asked LOAD_ASKS times in all; the count starts again only
 * when the file has come. No timer runs: a file is asked again when the loading or the game next comes to it, one
 * such file at a time, and no sooner after the last failed ask of any file than ASK_AGAIN_SECONDS (after a file's
 * first failure; after its second and its last), by the loader's own clock. So while a site fails every ask, it is
 * asked again once in four seconds at most. The two waits are the sound builder's call.
 */
export const LOAD_ASKS = 3;
export const ASK_AGAIN_SECONDS: readonly number[] = [1, 4];
const retryDelay = (asks: number) => ASK_AGAIN_SECONDS[Math.min(asks, ASK_AGAIN_SECONDS.length) - 1] ?? 0;
const keyOf = (id: string, piece: number) => `${id}#${piece}`;

/** kit/02-SUBJECT.md, Progressive loading: is this row one of "the first night's lines". */
export const isFirstNightLine = (lineId: string): boolean => {
  const row = LINE.get(lineId);
  return !!row && (TUNING.firstNightParts.includes(row.part) || TUNING.firstNightBlocks.includes(row.block));
};

/** First visit, welcome back, welcome after a bust, and the first call for antes.
 *  A returning player's greeting is needed at the button, not a first-night story. */
const isOpeningButtonLine = (id: string): boolean => {
  if (id === "E1.01" || id === "B12.22") return true;
  const row = LINE.get(id);
  return !!row && (row.block === "E3" || row.block === "A1");
};

/**
 * The game's own sounds of rank 2 and 3 that a line of the code plays (the lead's B2484 (2)). They go ahead
 * of the first night's lines. A sound has no other to take its place: one that is due before its file is
 * asked for is not heard, and a line that is not loaded is passed over by the talk for another. The
 * other sounds of these ranks are played by nothing yet (src/sound/plan.json holds an entry for each) and
 * keep their place after the first night's lines; one of them that is asked for goes to the front.
 * tests/livesound.loader.test.ts holds this list to the plan: a sound that a line of the code comes to play
 * leaves the plan, and that row then asks for it here. The street's three are the room's (B234) and are
 * played on the street's builder's branch: they are here by name.
 */
export const PLAYED_AHEAD: readonly string[] = [
  "cards.riffle",
  // The shuffle hand over hand, in place of the riffle when Sal's hands strip the deck (stepShuffle of
  // src/sound/system.ts; Dec 15, 2026). One file, of the list's order 3: it stands at rank 3 in the list's own
  // order (the 78th file, after the street's four). A shuffle due before its place is asked for at once.
  "cards.overhand",
  "cards.deal",
  "cards.toss",
  "cards.flip",
  "cards.slide",
  "money.push",
  "money.rake",
  "money.drop",
  "table.knock",
  "keys.drop",
  "lamp.chain",
  "neon.flicker",
  "street.car_pass",
  "street.horn_far",
  "street.siren_pass",
  "lamp.swing",
  "beads.click",
  // One tap of Donnie's drumming (the lead's B4285 (3), Dec 8, 2026): last, so no file before it moves; the
  // first drumming of a night comes about a minute in (seed 3: tick 3,492; seed 1987: tick 3,756).
  "table.fingertap",
  // Four more on a mark of a man's action (MARK_SOUNDS of src/sound/system.ts, Dec 15, 2026): last, so no file
  // before them moves. Three since Dec 16, 2026: cigar.ash left the men's marks (the lead's B8468: the drawn body
  // taps no ash there) and is a loose thing's now (PLAYED_BY_A_LOOSE_THING below); its three files go back to their
  // place by rank, and each file that stood after them here is asked for three files sooner.
  "money.jacket",
  "money.handle",
  "keys.handle",
  // Two more at a point of a man's action (the same table, the same day): a chair creaks when a man leans back,
  // and the tobacco sounds when Sal draws on his cigar. Both are of the list's order 2, so their seven files stand
  // with the cards' and the money's (rank 2) and the 22 files of rank 3 above each come seven places later.
  "chair.creak",
  "cigar.draw",
  // The three cloths (the same table, the same day): each man's own when he leans in. Of the list's order 3: last.
  "cloth.wool",
  "cloth.leather",
  "cloth.satin",
  // A man's glass set down on the felt after a sip (the same table, the same day). Of the list's order 2, so its
  // four files stand at rank 2 and the files of rank 3 each come four places later.
  "glass.down_felt",
  // A man's cards picked up into a fan (order 2: three files at rank 2) and his roll laid at his money (order 3: last).
  "cards.pickup",
  "money.roll",
  // The watch's own button (src/sound/watch.ts, the same day): the help is what a new player presses first, so
  // its three files (0.2 s in all) go ahead. Of the list's order 2: they stand at rank 2 and the files of rank 3
  // each come three places later.
  "watch.button",
  // A man's palm brought down as he laughs (MARK_SOUNDS, the same day). Of the list's order 3: last.
  "table.slap",
  // The player's sleeve on the felt (src/sound/brush.ts, the same day): a hand laid on the table drags within the
  // first seconds of a night. Three files, 0.87 s each.
  "felt.brush",
];
/**
 * The game's own sounds that only a thing bought from the shop plays (READ by `npm run sound:played`, Dec 15, 2026:
 * every line that plays one is a hook under src/shop/, src/sound/PLAYED.md). They left the plan and they do NOT go
 * ahead: no hand of the first night needs one before the buy menu has sold a thing, so each keeps its place after
 * the first night's lines and before the shop's own group, as it had while it was planned. No file moves by this
 * list; tests/livesound.loader.test.ts holds it to the table. The sound builder's call; the lead may rule otherwise.
 */
export const PLAYED_BY_THE_SHOP_ALONE: readonly string[] = [
  "hit.slap",
  "hit.pat",
  "hit.head_pat",
  "hit.body",
  "hair.ruffle",
  "catch.palm",
  // A drink on a man (the shop's hooks of src/shop/items.ts, Dec 15, 2026: a full glass thrown at him, a glass or a bottle poured over him).
  "liquid.thrown",
  "liquid.poured",
];
/**
 * The game's own sounds that only a loose thing plays, where it lands (THING_SOUNDS of src/sound/things.ts, Dec 15,
 * 2026), or where it is taken (peanut.bowl: fingers in the bowl; beer.crate: the case bumped), with or without a
 * hook of the shop beside it (peanut.land: the shop plays it too). They left the plan and
 * they do NOT go ahead: none is due by the night's own clock, each waits on the player letting a thing go, and put
 * ahead their files would stand before every line of the first night that is not the opening's. One that is asked
 * for goes to the front, the piece asked for first (`demand`, tests/livesound.demand). So no file moves by this
 * list. tests/livesound.loader.test.ts holds it to the table. The sound builder's call; the lead may rule otherwise.
 */
export const PLAYED_BY_A_LOOSE_THING: readonly string[] = [
  "peanut.crunch",
  "peanut.plop",
  "peanut.ashtray",
  "peanut.land",
  "dice.roll",
  "dice.floor",
  "cards.floor",
  "glass.down_wood",
  "glass.bounce",
  "glass.clink",
  "glass.tip",
  "bottle.down",
  "beer.down",
  "drop.felt",
  "drop.metal_floor",
  "drop.plastic_floor",
  "drop.wall",
  "beer.crate",
  "peanut.bowl",
  // The lighter worked in the player's hand (stepLighter of src/sound/things.ts): the wheel struck, the flame
  // while a hand holds it lit, the lid shut when it is let go.
  "lighter.strike",
  "lighter.flame",
  "lighter.close",
  // A peanut on a man's head or jacket (stepPeanutsOnMen of src/sound/peanutman.ts): the table's hit row.
  "peanut.head",
  "peanut.leather",
  // The bottle poured from the player's hand (stepPour of src/sound/things.ts): the stream while the table says it
  // loses drink, and the pour's end.
  "pour.stream",
  "pour.end",
  // The ranking card taken up or put down, and the dice shaken in the hand (stepTaken, the same file).
  "card.ranking",
  "dice.shake",
  // The player's chair as he gets up from the table (stepLeft, the same file; the game's `player_left`): it waits on
  // the player as a loose thing does, and is due at a night's end, so it does not go ahead of the lines.
  "chair.scrape",
  // The air going back into a bottle as it starts to fill a glass, and a glass run over (stepActivities, the same
  // file): the table says both as actions with a thing (src/scenes/table/pour.ts; cues pour.own, pour.for, pour.overfill).
  "pour.glug",
  "pour.overflow",
  // What the tables say of a thing as an action (stepActivities again; Dec 15, 2026): a glass, the whiskey bottle or
  // a beer broken (src/scenes/table/things.ts), a beer's cap off (src/scenes/table/beer.ts), a shell cracked
  // (src/scenes/table/crack.ts), a short pour (src/scenes/table/pour.ts).
  "glass.smash",
  "bottle.smash",
  "beer.smash",
  "beer.cap",
  "peanut.crack",
  "pour.short",
  // What the shop says of the player's cigar and his lighter as an action (stepActivities; Dec 15, 2026): the cigar
  // cut and lit (src/shop/cigar.ts), the lighter's lid opened (src/shop/engine.ts).
  "cigar.cut",
  "cigar.light",
  "lighter.open",
  // The lighter flicked in the extinguisher's blast (Dec 16, 2026; src/shop/items.ts and the lead's line of
  // src/shop/engine.ts; tests/sound.lightermiss.test.ts).
  "lighter.miss",
  // The player's own lit cigar pressed out in the ashtray (Dec 16, 2026; stepCigarOut of src/sound/things.ts).
  "cigar.ash",
];
const playedAhead: ReadonlySet<string> = new Set(PLAYED_AHEAD);

/**
 * The place of an item in the order of loading: its stage and its rank inside the whole order. `ahead`
 * stands only on a sound of PLAYED_AHEAD: it keeps its rank's number and is asked for after the beds
 * (rank 0) and before the first night's lines (rank 1).
 */
export const loadRank = (id: string, kind: string): { stage: Stage; rank: number; ahead?: true } => {
  const row = SOUND.get(id);
  if (kind === "line") {
    const line = LINE.get(id);
    if (isFirstNightLine(id) || isOpeningButtonLine(id)) return { stage: "button", rank: 1 };
    return line && (line.part === "G" || line.part === "H") ? { stage: "night", rank: 7 } : { stage: "night", rank: 5 };
  }
  if (kind === "music") return id.startsWith("tape.") ? { stage: "night", rank: 7 } : { stage: "night", rank: 4 };
  if (row?.group === "shop") return { stage: "night", rank: 6 };
  if (!row) return { stage: "night", rank: 6 };
  const rank = row.order <= 1 ? 0 : row.order === 2 ? 2 : 3;
  return rank > 0 && playedAhead.has(id) ? { stage: "button", rank, ahead: true } : { stage: "button", rank };
};

/** The rank of an item the list keeps out of the first load: after every rank of the button's share. */
const AFTER_BUTTON_RANK = 4;
/** Where a sound of PLAYED_AHEAD stands in the order: after rank 0 (the beds), before rank 1 (the first night's lines). */
const AHEAD_PLACE = 0.5;
/** First-two-minutes blocks in chronological first-need order (decoded right after PLAYED_AHEAD). */
// E1.20 or E1.21 can cue the Lou exchange at the first quiet table. Fetch it behind the
// introduction, not behind the later stories, without adding a voice to the Sit down gate.
const FIRST_TWO_MIN_BLOCKS: readonly string[] = ["E1", "D4", "A2", "D1", "C2", "A6", "A3", "B1", "B7", "A5"];
// B12363: these lines come in the opening pack. Read their slices before
// four outstanding requests for effects can occupy every loader slot.
// They never hold the button. Keep in step with tools/pack-assets.mjs.
const PACKED_REPLIES = ["E1", "E2", "D4", "D5"];
const firstNeedLinePlace = (id: string, fallbackRank: number, packedOpening: boolean): number => {
  if (isOpeningButtonLine(id)) return 0.25;
  const row = LINE.get(id);
  if (!row) return fallbackRank;
  const reply = packedOpening ? PACKED_REPLIES.indexOf(row.block) : -1;
  if (reply >= 0) return 0.3 + reply * 0.01;
  const idx = FIRST_TWO_MIN_BLOCKS.indexOf(row.block);
  return idx >= 0 ? 0.7 + idx * 0.01 : fallbackRank;
};

export const createLoader = (deps: LoaderDeps, options: LoaderOptions = {}) => {
  const c = options.config ?? theConfig;
  const manifestUrl = options.manifestUrl ?? MANIFEST_URL;
  const clock = deps.now ?? (() => performance.now() / 1000);
  const said = new Set<string>();
  const log = (text: string) => {
    if (said.has(text)) return;
    said.add(text);
    (deps.log ?? ((t: string) => console.warn(`VR Poker sound: ${t}`)))(text);
  };

  let manifest: Manifest = { version: 0, sets: {}, items: {} };
  let started: Promise<SoundStart> | null = null;
  let result: SoundStart | null = null;
  const state = new Map<string, FileState>();
  const buffers = new Map<string, BufferLike>();
  let queue: Job[] = [];
  let purchases: Job[] = [];
  // One window per menu or paid reply this visit, never renewed by later orders.
  const paidUntil = new Map<string, number>();
  const paidReplies = new Map<Job, { url: string; until: number }>();
  let readingResident = false;
  // Four ordinary slots waiting for effect bytes, not four decoders at work.
  // A completed transfer resets the observation even if pump fills its slot.
  let effectWaits = 0, blockedSince: number | null = null, prefixLeft = 384;
  let lead: Job | undefined;
  let introUsed = false;
  /** Music is long (a decoded piece is tens of megabytes): it stays here until it is wanted, and
   *  comes back here when it is let go. */
  let shelf: Job[] = [];
  let running = 0;
  let begun = false;
  let bytes = 0;
  let buttonBytes = 0;
  let buttonLeft = 0;
  let buttonOver = false;
  let buttonDone: () => void = () => {};
  const buttonReady = new Promise<void>((resolve) => (buttonDone = resolve));
  let idleWaiters: (() => void)[] = [];
  /** The bytes of every line as they came, kept so that a line can be decoded again after it was let go. */
  const raw = new Map<string, { bytes: ArrayBuffer; proven: boolean }>();
  // A failed re-decode ends the current play. Only a later demand may use
  // the retained copy; a first bad file and a spent retry have no copy.
  const canRetryLine = (id: string, piece = 0) => {
    const key = keyOf(id, piece);
    return state.get(key) === "undecodable" && raw.has(key) && !deps.letGo?.();
  };
  /** The decoded lines in the order they were decoded, with the bytes each takes decoded. */
  const decodedLines = new Map<string, number>();
  /** The lines that have been played, the one played longest ago first. */
  const played = new Set<string>();
  /** The lines that are wanted and have not played since, each with the time of its last want. */
  const wantedAt = new Map<string, number>();
  let decodedLineBytes = 0;
  const decoding = new Map<string, Promise<void>>();
  const inFlight = new Map<string, Promise<void>>();
  let demanding = 0;
  /** The files whose fetch failed and that are to be asked again, in the order they failed. */
  let again: Job[] = [];
  /** How many asks of a file have failed since it last came. */
  const failures = new Map<string, number>();
  let failedAsks = 0;
  /** B11524 (trial): the files given up after LOAD_ASKS failed asks, for `broughtBack`. */
  const givenUp: Job[] = [];
  /** No file is asked again before this time of the loader's clock, nor while another one asked again is on its way. */
  let againNotBefore = 0;
  let askingAgain: string | null = null;
  // Not a file key: an alternate win must not unlock a still-travelling primary.
  const welcomeRetry = "opening primary";
  let askWelcome: (() => void) | undefined;
  /** Takes the first file to be asked again that `mine` names, when one may be asked now. */
  const takeAgain = (mine: (job: Job) => boolean): Job | null => {
    // B11692: a loader let go (the page shut down for good, its packs cleared) asks for no file again.
    if (deps.letGo?.() === true) return null;
    if (!again.length || askingAgain !== null || clock() < againNotBefore) return null;
    const job = again.find((j) => mine(j) && packReady(j));
    if (!job) return null;
    again = again.filter((j) => j !== job);
    job.background = undefined;
    askingAgain = keyOf(job.id, job.piece);
    return job;
  };
  const lineBudget = (options.decodedLinesMb ?? TUNING.decodedLinesMb) * 1024 * 1024;
  /** What the lines being decoded by the loading now are expected to take. */
  let expected = 0;
  const sizeOf = (b: BufferLike) => b.length * b.numberOfChannels * 4;

  // One speculative attempt per accepted cut per loader. These lines
  // borrow unused capacity only and must yield before ordinary admission.
  let prospects: Acceptance[] = [];
  let checkPair = false, checkingPair = false;
  const borrowed = new Set<string>();
  const yieldSpace = (bytes: number) => {
    for (const key of borrowed) {
      if (decodedLineBytes + bytes <= lineBudget) break;
      borrowed.delete(key);
      if (wantedAt.has(key)) continue; // now ordinary, with its normal hold
      decodedLineBytes -= decodedLines.get(key)!;
      decodedLines.delete(key);
      buffers.delete(key);
      played.delete(key);
      state.set(key, "fetched");
    }
  };

  /**
   * Lets decoded lines go until they fit the budget again: first the lines that have been played, the
   * one played longest ago first (a line is seldom said twice in a night); then the lines not played
   * yet, the last in the order of loading first (the first night's lines are the first in that order).
   * A line that is let go keeps its bytes and is decoded again when it is wanted.
   * A line whose want is fresh is passed over: what is wanted and not yet played is not let go, and
   * the decoded lines then stand over the budget by no more than those lines' own bytes.
   */
  const trim = (keep: string) => {
    const order = [...[...played].filter((k) => decodedLines.has(k)), ...[...decodedLines.keys()].filter((k) => !played.has(k)).reverse()];
    const at = clock();
    for (const key of order) {
      if (decodedLineBytes <= lineBudget) return;
      if (key === keep) continue;
      const wanted = wantedAt.get(key);
      if (wanted !== undefined && at - wanted < WANTED_HOLD_SECONDS) continue;
      decodedLineBytes -= decodedLines.get(key) as number;
      decodedLines.delete(key);
      buffers.delete(key);
      state.set(key, "fetched");
    }
  };
  /**
   * Ends the wants that are WANTED_HOLD_SECONDS old. When one ended and the decoded lines stand over
   * their budget, they are trimmed: a line wanted and never played does not stand for the whole night.
   */
  const lapse = (keep: string) => {
    if (!wantedAt.size) return;
    const at = clock();
    let ended = false;
    for (const [key, wanted] of wantedAt) {
      if (at - wanted < WANTED_HOLD_SECONDS) continue;
      wantedAt.delete(key);
      ended = true;
    }
    if (ended && decodedLineBytes > lineBudget) trim(keep);
  };
  /** Decodes a fetched line. Asked twice while it runs, it is one decode. */
  const decodeLine = (key: string, id: string, url: string, makeRoom: boolean, prospect?: () => boolean): Promise<void> => {
    if (deps.letGo?.() === true) return Promise.resolve();
    const running = decoding.get(key);
    if (running) return running;
    const data = raw.get(key);
    if (!data || state.get(key) === "loaded") return Promise.resolve();
    const work = (async () => {
      try {
        // A browser's decoder takes the bytes it is given away: it gets a copy.
        const buffer = await deps.decode(data.bytes.slice(0));
        // B11716: a decoder can finish after page shutdown or after its pack has been replaced.
        if (deps.letGo?.() === true || raw.get(key) !== data) return;
        if (!(buffer.length > 0)) throw new Error("empty");
        if (prospect && !wantedAt.has(key)) {
          // A real demand can arrive while the speculative decoder runs.
          // Never displace its bytes; recheck the actual channels and frames.
          const bytes = sizeOf(buffer);
          if (!Number.isSafeInteger(bytes) || bytes <= 0 || !prospect() ||
              decodedLineBytes + expected + bytes > lineBudget || decoding.size !== 1 ||
              demanding || inFlight.size || queue.length) return;
          borrowed.add(key);
        } else if (borrowed.size) yieldSpace(sizeOf(buffer));
        data.proven = true;
        buffers.set(key, buffer);
        state.set(key, "loaded");
        decodedLines.set(key, sizeOf(buffer));
        decodedLineBytes += sizeOf(buffer);
        if (makeRoom || (prospect && wantedAt.has(key))) trim(key);
      } catch {
        if (deps.letGo?.() === true || raw.get(key) !== data) return;
        if (prospect && !wantedAt.has(key)) return;
        state.set(key, "undecodable");
        if (data.proven) {
          data.proven = false;
          log(`${url} did not decode again: keeping the file for the next play of ${id}`);
          return;
        }
        raw.delete(key);
        log(`${url} does not decode: the game goes on without ${id}`);
      }
    })().finally(() => {
      // Run after registration even if the decoder threw synchronously.
      decoding.delete(key);
      settle();
    });
    decoding.set(key, work);
    return work;
  };

  const start = (): Promise<SoundStart> => {
    if (!started) started = run();
    return started;
  };

  /** Thrown inside a start that was let go, before the request it would have made. */
  const LET_GO = new Error("the start was let go");
  const run = async (): Promise<SoundStart> => {
    try {
      return await runStart();
    } catch (e) {
      if (e !== LET_GO) throw e;
      // A start let go says nothing and asks nothing: the page it was for is closing or was cleared.
      result = { state: "nothing-shipped", set: null, reason: "the start was let go (the page is closing, or its packs were cleared): nothing more is asked for", probes: [] };
      buttonDone();
      return result;
    }
  };
  const runStart = async (): Promise<SoundStart> => {
    /** Before every request and every wait of the start: a start that was let go stops here. */
    const stillLive = () => {
      if (deps.letGo?.() === true) throw LET_GO;
    };
    const done = (r: SoundStart) => {
      result = r;
      if (r.state !== "ready") {
        log(r.reason);
        buttonDone();
      }
      return r;
    };
    // B11417: a start's own file (the list, a probe) whose ask FAILS (it throws) is not a file the site says it
    // has not: an interrupted request, a network error, a 5xx. It is asked LOAD_ASKS times in all and no more, in
    // this one start: once more AT ONCE (an interrupted request costs the start no time), and a last time, after
    // the last of ASK_AGAIN_SECONDS, ONLY where the other choice is a failed start (the list; the probes when no
    // set answered). That wait is by a timer: nothing else comes to these files again, and the start waits for
    // them. What is not a failed ask is never asked again and never waited for: null (404, 410, the site's own
    // page), a list that cannot be read, a decoder's no.
    const askAtOnce = async (url: string, asks: number): Promise<{ bytes: ArrayBuffer | null; failed: boolean; over?: boolean }> => {
      for (let ask = 1; ; ask++) {
        stillLive();
        try {
          return { bytes: await deps.fetchBytes(url), failed: false };
        } catch (e) {
          // The site's own no that is not a 404 (a 403, say: siteFetch marks it) is not asked again: the start
          // takes it as it always did, as a file that is not on the site.
          if ((e as { siteSaysNo?: unknown } | null)?.siteSaysNo === true) return { bytes: null, failed: false };
          // B12840 (trial): a failed ask that asking again cannot mend in this start (the list of the packs it
          // needs stood still at its own asks, each let go of after its seconds: src/sound/index.ts marks it). It
          // is a failed ask, and it is the last one: not asked again at once, and not waited for.
          if ((e as { listsOver?: unknown } | null)?.listsOver === true) return { bytes: null, failed: true, over: true };
          if (ask >= asks) return { bytes: null, failed: true };
        }
      }
    };
    const waitForLastAsk = () => {
      stillLive();
      return new Promise<void>((go) => setTimeout(go, (ASK_AGAIN_SECONDS[ASK_AGAIN_SECONDS.length - 1] ?? 0) * 1000));
    };
    let list = await askAtOnce(manifestUrl, LOAD_ASKS - 1);
    if (list.failed) {
      await waitForLastAsk();
      list = await askAtOnce(manifestUrl, 1);
    }
    stillLive();
    if (list.failed) return done({ state: "nothing-shipped", set: null, reason: `the list of sounds, ${manifestUrl}, failed to load, asked ${LOAD_ASKS} times: the game has no sound to load`, probes: [] });
    const listBytes = list.bytes;
    if (!listBytes) return done({ state: "nothing-shipped", set: null, reason: `the list of sounds, ${manifestUrl}, is not on the site: the game has no sound to load`, probes: [] });
    let raw: unknown;
    try {
      raw = JSON.parse(new TextDecoder().decode(listBytes));
    } catch {
      return done({ state: "nothing-shipped", set: null, reason: `the list of sounds, ${manifestUrl}, cannot be read: the game has no sound to load`, probes: [] });
    }
    const read = readManifest(raw);
    manifest = read.manifest;
    if (options.onPrivatePair && !options.gestureCuts) {
      bindPrivateList(manifest, raw);
      checkPair = !!privateList(manifest);
    }
    for (const p of read.problems) log(`${manifestUrl}: ${p}`);

    const probes: SoundStart["probes"] = [];
    let picked: SetName | null = null;
    const pickedSet = (): SetName | null => picked;
    /** B12840 (trial): the sets whose probe's failed ask is its last one (askAtOnce, `over`). */
    const overProbes = new Set<SetName>();
    /** One set's probe, asked `asks` times at once. True: every ask failed (nothing is said of the set yet). */
    const tryProbe = async (name: SetName, url: string, asks: number): Promise<boolean> => {
      const probe = await askAtOnce(url, asks);
      stillLive();
      if (probe.over) overProbes.add(name);
      if (probe.failed) return true;
      if (!probe.bytes) {
        probes.push({ set: name, url, result: "not on the site" });
        return false;
      }
      try {
        const buffer = await deps.decode(probe.bytes);
        if (!(buffer.length > 0)) throw new Error("empty");
        probes.push({ set: name, url, result: "decoded" });
        picked = name;
      } catch {
        probes.push({ set: name, url, result: "not decoded" });
      }
      return false;
    };
    const failedProbes: { name: SetName; url: string }[] = [];
    for (const name of SET_NAMES) {
      const url = urlOfProbe(manifest, name, manifestUrl);
      if (!url) probes.push({ set: name, url: null, result: "not named" });
      else if (await tryProbe(name, url, LOAD_ASKS - 1)) failedProbes.push({ name, url });
      if (pickedSet()) break;
    }
    // No set answered and a probe's asks failed: the last ask of each such probe, after the wait. A set that
    // answered is taken as it is, with no wait (a probe that fell back to a working second set is a start).
    if (!pickedSet() && failedProbes.some((p) => !overProbes.has(p.name))) await waitForLastAsk();
    for (const { name, url } of failedProbes) {
      if (pickedSet() || overProbes.has(name) || (await tryProbe(name, url, 1))) probes.push({ set: name, url, result: "failed to load" });
    }
    probes.sort((a, b) => SET_NAMES.indexOf(a.set) - SET_NAMES.indexOf(b.set));
    // Do not publish a successful start (or a codec error) for a discarded page.
    stillLive();
    const chosen = pickedSet();
    const told = probes.map((p) => `the ${p.set} set's probe ${p.url ?? ""} ${p.result}`.replace("  ", " ")).join("; ");
    if (chosen) {
      plan(chosen);
      const set = manifest.sets[chosen];
      return done({ state: "ready", set: chosen, reason: `the ${chosen} set is loaded (${set?.ext}${chosen === "second" ? `; ${told}` : ""})`, probes });
    }
    // A set whose probe failed to load was never heard: that is not the browser's no, and asking again may mend it.
    if (probes.some((p) => p.result === "failed to load")) return done({ state: "nothing-shipped", set: null, reason: `no probe file of either set came (asked ${LOAD_ASKS} times): ${told}`, probes });
    if (probes.some((p) => p.result === "not decoded")) return done({ state: "cannot-decode", set: null, reason: `this browser cannot decode the game's sound: ${told}`, probes });
    return done({ state: "nothing-shipped", set: null, reason: `no probe file of either set is on the site: ${told}`, probes });
  };

  /** Lays out the whole order once the set is known. */
  const plan = (set: SetName) => {
    prospects = allowedGestures(manifest, options.gestureCuts);
    const packedOpening = options.packedOpening?.(set) === true;
    const jobs: (Job & { n: number; place: number })[] = [];
    let n = 0;
    for (const [id, item] of Object.entries(manifest.items)) {
      const own = loadRank(id, item.kind);
      // The list's own word wins: an item marked `firstLoad: false` is the night's, after the button's.
      const base = item.firstLoad === false && own.stage === "button" ? { stage: "night" as Stage, rank: AFTER_BUTTON_RANK } : own;
      // Only the beds (rank 0) and immediate opening lines (including a return after a bust) block Sit down;
      // everything else loads in background in first-need order (packed replies if any, PLAYED_AHEAD,
      // then the first two minutes' blocks ahead of the rest of the first night's lines).
      const openingLine = item.kind === "line" && item.firstLoad !== false && isOpeningButtonLine(id);
      const stage: Stage = base.rank === 0 || openingLine ? "button" : "night";
      const rank = base.rank;
      const place =
        base.rank === 0
          ? 0
          : openingLine
            ? 0.25
            : own.ahead && item.firstLoad !== false
              ? AHEAD_PLACE
              : item.kind === "line" && item.firstLoad !== false
                ? firstNeedLinePlace(id, rank, packedOpening)
                : rank;
      // Keep the whole opening prefix, including packed replies, PLAYED_AHEAD
      // and the loose early E1/D4 replies, ahead of optional shop speech.
      const ordinary = place > AHEAD_PLACE && !(place < 1 && PACKED_REPLIES.includes(LINE.get(id)?.block ?? ""));
      const intro = !packedOpening && !openingLine && item.kind === "line" && item.firstLoad !== false && LINE.get(id)?.block === "E1";
      item.pieces.forEach((piece: Piece, i: number) => {
        state.set(keyOf(id, i), "waiting");
        jobs.push({ id, piece: i, file: piece.file, rank, stage, n: n++, place, background: ordinary ? "ordinary" : intro ? "intro" : undefined });
      });
    }
    jobs.sort((a, b) => a.place - b.place || a.rank - b.rank || a.n - b.n);
    queue = jobs.filter((j) => manifest.items[j.id].kind !== "music");
    shelf = jobs.filter((j) => manifest.items[j.id].kind === "music");
    buttonLeft = jobs.filter((j) => j.stage === "button").length;
    if (!buttonLeft) buttonDone();
    if (begun) pump();
  };

  const settle = () => {
    // B11697: a loader let go waits for no file left in its queue: nothing will come to them.
    if (!checkingPair && running === 0 && demanding === 0 && inFlight.size === 0 && decoding.size === 0 &&
        !recovering && askingAgain !== welcomeRetry && (!queue.length || !begun || deps.letGo?.() === true)) {
      const waiters = idleWaiters;
      idleWaiters = [];
      for (const w of waiters) w();
    }
  };

  const finishButton = (job: Job) => {
    if (job.stage !== "button") return;
    buttonLeft--;
    if (buttonLeft <= 0) buttonDone();
  };

  const pump = () => {
    if (!result || result.state !== "ready" || !result.set) return;
    // B11692: a loader let go goes on to no other file: the files on their way end, and nothing follows.
    // B11697: and "Sit down" is held by none of them.
    if (deps.letGo?.() === true) {
      buttonDone();
      return settle();
    }
    const set = result.set;
    // One file whose fetch failed, when one may be asked again now: next, whatever its place was.
    const failed = takeAgain(() => true);
    if (failed) queue.unshift(failed);
    // B12374: the one file being asked again holds the one-at-a-time latch (`askingAgain`) from the moment it
    // is taken (here, in `want` or in `toFront`). Left in the queue behind TUNING.loaderParallel loads that a
    // slow link keeps running, it kept that latch for as long as they ran, and meanwhile no other failed file
    // could be asked again: not from here, not by `want`, not by `demand` for a line being said. It is one
    // file at a time by the latch itself, so it is asked now and takes none of the background's places.
    // It is started through `load`, as `demand` starts a file: a demand for it meanwhile is given this one
    // load (`inFlight`), not a second. A file the list keeps out of the first load still waits for the
    // button's share, as in the loop below.
    const stuck = askingAgain === null || running < TUNING.loaderParallel ? -1 : queue.findIndex((j) => keyOf(j.id, j.piece) === askingAgain);
    if (stuck >= 0 && !(buttonLeft > 0 && manifest.items[queue[stuck].id]?.firstLoad === false)) {
      const job = queue.splice(stuck, 1)[0];
      const key = keyOf(job.id, job.piece);
      demanding++;
      const done = () => {
        demanding--;
        pump();
      };
      void load(job, set).then(done, () => {
        // A load that ended on an error of the code itself, not of the fetch: the latch is not left held.
        if (askingAgain === key) askingAgain = null;
        done();
      });
    }
    while (running < TUNING.loaderParallel && queue.length) {
      // An item the list keeps out of the first load waits until the button's share is in.
      let next = buttonLeft > 0 ? queue.findIndex((j) => manifest.items[j.id]?.firstLoad !== false) : 0;
      if (next < 0) break;
      // Only spend an already-free ordinary slot. A real want or demand can have
      // moved or taken the candidate since the last draw.
      if (!buttonLeft && queue[next].background === "ordinary") {
        while (purchases.length) {
          const voice = purchases.shift()!;
          const at = voice.background === "ordinary" ? queue.indexOf(voice) : -1;
          if (at < 0) continue;
          next = at;
          break;
        }
      } else if (!buttonLeft && queue[next].background === "intro" && lead?.background === "ordinary") {
        // E1 is first-night only (talk/triggers.ts). On a return the first
        // paid buy may take ONE of those loose slots. Keep the displaced
        // intro just behind the protected prefix so D4 keeps its place.
        const at = queue.indexOf(lead);
        if (at > 0) {
          const intro = queue.shift()!;
          queue.splice(queue.findIndex((j) => j.background === "ordinary"), 0, intro);
          next = at;
          introUsed = true;
        }
        lead = undefined;
      }
      const job = queue.splice(next, 1)[0];
      running++;
      // A delayed backup must not occupy every slot ahead of the last
      // greeting. Its original promise still belongs to demand() and idle().
      let occupied = true;
      const free = () => {
        if (occupied) running--;
        occupied = false;
        pump();
      };
      void load(job, set, free).then(free);
    }
    settle();
  };

  const load = (job: Job, set: SetName, free?: () => void): Promise<void> => {
    const key = keyOf(job.id, job.piece);
    const existing = inFlight.get(key);
    if (existing) return existing;
    const promise = loadOnce(job, set, free).finally(() => {
      inFlight.delete(key);
    });
    inFlight.set(key, promise);
    return promise;
  };

  // B12362. This is not a second start. Never replace the chosen decoder
  // or its report. All affected lines share one test of the other codec.
  // A connection lost before the test arrives says nothing about the
  // decoder. Retry only on a later request, not on a timer or per line.
  let alternateProbe: Promise<boolean> | undefined;
  let alternateFailures = 0;
  let alternateRetryAt: number | undefined;
  const tryAlternate = async (probe: string): Promise<boolean> => {
    let data: ArrayBuffer | null;
    try {
      data = await deps.fetchBytes(probe);
    } catch (e) {
      if (deps.letGo?.() !== true && (e as { siteSaysNo?: unknown } | null)?.siteSaysNo !== true) {
        alternateRetryAt = clock() + retryDelay(++alternateFailures);
      }
      return false;
    }
    if (!data?.byteLength || deps.letGo?.() === true) return false;
    try {
      const buffer = await deps.decode(data);
      return deps.letGo?.() !== true && buffer.length > 0;
    } catch {
      return false;
    }
  };
  const canUseAlternate = (probe: string): Promise<boolean> => {
    // Keep a pending test or a firm verdict. A fresh line can reach this
    // point while failed ones are cooling down, so enforce both waits here.
    if (alternateProbe && (alternateRetryAt === undefined || alternateFailures >= LOAD_ASKS ||
        clock() < Math.max(againNotBefore, alternateRetryAt))) return alternateProbe;
    alternateRetryAt = undefined;
    return alternateProbe = tryAlternate(probe);
  };
  // Bound both downloads and decodes even when an entire pack is missing.
  // A queued job owns no bytes or decoder and cannot start after a reset.
  let recovering = 0;
  const waitingForRecovery: (() => void)[] = [];
  const recover = async (other: string, probe: string, finish: (data: ArrayBuffer | null, asked: boolean) => Promise<void>, lost?: () => boolean) => {
    if (recovering < TUNING.loaderParallel) recovering++;
    else await new Promise<void>(go => waitingForRecovery.push(go));
    try {
      let data: ArrayBuffer | null = null;
      let asked = false;
      if (!lost?.() && deps.letGo?.() !== true && await canUseAlternate(probe) && !lost?.() && deps.letGo?.() !== true) {
        try {
          data = await deps.fetchBytes(other);
          asked = !!data;
        } catch (e) {
          // The probe alone isn't a voice request; neither is a pack still cooling.
          asked = !(e instanceof PackedAudioUnavailable && e.noRequest);
        }
      }
      await finish(data, asked);
    } finally {
      const next = waitingForRecovery.shift();
      if (next) next();
      else {
        recovering--;
        settle();
      }
    }
  };

  // E1.01 can be behind all four alternate slots while the primary pack is
  // already back. Give the alternate 1.6 s of the lobby's 2 s. Only another
  // request for this very introduction can spend the one overlap; no timer.
  // Keep the original inFlight promise through the winning decode. idle also
  // waits for the loser (recovering or welcomeRetry), even after a reset.
  const welcome = (job: Job, url: string, other: string, probe: string, why: string, miss: PackedAudioUnavailable) =>
    new Promise<void>((resolve, reject) => {
      const due = clock() + 1.6;
      let pending = 1;
      let won = false;
      let original = !miss.noRequest;
      let retried = false;
      const answer = (from: string, data: ArrayBuffer | null) => {
        pending--;
        if (won || (pending > 0 && !data?.byteLength)) return Promise.resolve();
        won = true;
        askWelcome = undefined;
        // Both copies belong to the original round. Only the overlapping
        // primary is another ask. finishLoad accounts for the last result,
        // so even a successful second ask leaves one failure in the stats.
        if (original && retried && deps.letGo?.() !== true) {
          failures.set(keyOf(job.id, job.piece), 1);
          failedAsks++;
        }
        const done = finishLoad(job, from, data, data?.byteLength ? null : why, !original && !retried);
        done.then(resolve, reject);
        return done;
      };
      const retry = async () => {
        let data: ArrayBuffer | null = null;
        try {
          data = await deps.fetchBytes(url);
          retried = !!data;
        } catch (e) {
          retried = !(e instanceof PackedAudioUnavailable && e.noRequest);
          if (!won && deps.letGo?.() !== true) {
            if (e instanceof PackedAudioUnavailable) job.packRetryAtMs = e.retryAtMs;
            // Don't unlock another retry without its wait while the alternate is outstanding.
            const wait = job.packRetryAtMs === undefined ? 0 : (job.packRetryAtMs - performance.now()) / 1000;
            if (retried) againNotBefore = Math.max(againNotBefore, clock() + Math.max(retryDelay(original ? 2 : 1), wait));
          }
        }
        await answer(url, data);
      };
      askWelcome = () => {
        if (deps.letGo?.() === true || askingAgain !== null || clock() < Math.max(due, againNotBefore) ||
            performance.now() < miss.retryAtMs!) return;
        askWelcome = undefined;
        askingAgain = welcomeRetry;
        pending++;
        const release = () => {
          askingAgain = null;
          pump();
        };
        void retry().then(release, e => { release(); reject(e); });
      };
      void recover(other, probe, (data, asked) => {
        original ||= asked;
        return answer(data ? other : url, data);
      }, () => won).catch(reject);
    });

  const loadOnce = async (job: Job, set: SetName, free?: () => void) => {
    const url = urlOfFile(manifest, set, job.file, manifestUrl) as string;
    let data: ArrayBuffer | null = null;
    let why: string | null = null;
    let noRequest = false;
    const kind = manifest.items[job.id].kind;
    const effect = free && (kind === "sound" || kind === "loop") && options.packedReady;
    if (effect) effectWaits++;
    try {
      data = await deps.fetchBytes(url);
    } catch (e) {
      why = e instanceof Error && e.message ? e.message : "its fetch failed";
      noRequest = e instanceof PackedAudioUnavailable && e.noRequest === true;
      if (e instanceof PackedAudioUnavailable && options.separatePack && manifest.items[job.id].kind === "line" && deps.letGo?.() !== true) {
        const alt = set === "first" ? "second" : "first";
        const previous = result?.probes.find(p => p.set === alt);
        const other = urlOfFile(manifest, alt, job.file, manifestUrl);
        const probe = urlOfProbe(manifest, alt, manifestUrl);
        if (other && probe && (!previous || previous.result === "failed to load") && await options.separatePack(url, other)) {
          const opening = job.stage === "button" && job.id === "E1.01" && job.piece === 0 && e.retryAtMs !== undefined;
          finishButton(job);
          job.stage = "night";
          free?.();
          if (opening) return welcome(job, url, other, probe, why, e);
          return recover(other, probe, (bytes, asked) => finishLoad(job, bytes ? other : url, bytes, bytes ? null : why,
            noRequest && !asked && job.id === "E1.01" && job.piece === 0));
        }
      }
      if (e instanceof PackedAudioUnavailable) job.packRetryAtMs = e.retryAtMs;
    } finally {
      if (effect) {
        effectWaits--;
        blockedSince = null;
      }
    }
    return finishLoad(job, url, data, why, noRequest);
  };

  /**
   * B12949 (trial). A file that was given up after its asks all failed, and whose PACK then comes whole for another
   * file of it, is taken up again: once in a visit, exactly as a page brought back does it (`broughtBack`: "waiting"
   * again, its count cleared, asked when the loading next comes to it, one at a time). Its ask then reads the pack
   * that is in hand: no request is made for it. The seat tester's finding: a sound pack refused five times and
   * whole at the sixth left bed.room_tone "failed" for the visit beside three beds read from that same pack.
   * Only where the list of what is in the packs says so, by the check the lines' other set already uses
   * (`separatePack`: it reads that list where it is in hand and asks for nothing): the file that came and the file
   * given up are each in a pack (each is apart from its own copy in the other set) and not apart from each other.
   * A site with no packs, a file in another pack, a loader let go: nothing is taken up. Nothing is played here: a
   * loop the player kept under its key is held again by the player's own rule (src/sound/player.ts, the kept rows
   * of B11524) and started once; a sound or a line whose moment passed is not kept there and is not played late.
   */
  const wokenOnce = new Set<string>();
  const wake = async (came: Job, url: string): Promise<void> => {
    const apart = options.separatePack;
    const set = result?.set;
    if (!apart || !set || !givenUp.length) return;
    const alt = set === "first" ? "second" : "first";
    // Over: the loader was let go (the page left, the packs cleared), or the set is no longer the one asked of.
    const over = () => deps.letGo?.() === true || result?.set !== set;
    const packed = async (file: string, at: string) => {
      const copy = urlOfFile(manifest, alt, file, manifestUrl);
      return !!copy && (await apart(at, copy));
    };
    try {
      if (!(await packed(came.file, url)) || over()) return;
      for (const job of [...givenUp]) {
        const key = keyOf(job.id, job.piece);
        if (wokenOnce.has(key) || state.get(key) !== "failed") continue;
        const at = urlOfFile(manifest, set, job.file, manifestUrl);
        if (!at || !(await packed(job.file, at)) || (await apart(at, url))) continue;
        if (over()) return;
        const i = givenUp.indexOf(job);
        if (i < 0 || wokenOnce.has(key) || state.get(key) !== "failed") continue;
        wokenOnce.add(key);
        givenUp.splice(i, 1);
        job.packRetryAtMs = undefined;
        failures.delete(key);
        state.set(key, "waiting");
        // A loop or a piece of music waits where a piece of music waits (the shelf) until it is wanted: the player
        // holds a kept loop again only while it sees its file "waiting", and then asks for it itself. Any other
        // file is asked when the loading next comes to it, one at a time, as every file asked again is.
        const kind = manifest.items[job.id]?.kind;
        (kind === "music" || kind === "loop" ? shelf : again).push(job);
        log(`${at} is asked for once more: its pack has come whole for another file (${job.id} was given up before)`);
      }
    } catch {
      // The list could not be read: nothing is taken up. The file that came is not touched by this.
    }
  };

  const sparedAsks = new Map<string, number>();
  const finishLoad = async (job: Job, url: string, data: ArrayBuffer | null, why: string | null, noRequest = false) => {
    const key = keyOf(job.id, job.piece);
    if (askingAgain === key) askingAgain = null;
    // B11703: what lands after the loader was let go is dropped here, come or failed: it is not kept,
    // not decoded, not counted and not asked for again.
    if (deps.letGo?.() === true) {
      finishButton(job);
      return;
    }
    if (why !== null) {
      // A failed fetch: the site did not say the file is not there. It never holds "Sit down" a second time.
      // B13032 (trial): an ask for which nothing was asked of the site (its pack was refused a moment before and
      // still waits) is not counted against the file: LOAD_ASKS times a file at the most, and after that it is
      // counted as any failed ask is. It holds the asking again as a counted one does.
      const spared = noRequest && (sparedAsks.get(key) ?? 0) < LOAD_ASKS;
      if (spared) sparedAsks.set(key, (sparedAsks.get(key) ?? 0) + 1);
      const asks = (failures.get(key) ?? 0) + (spared ? 0 : 1);
      if (!spared) {
        failures.set(key, asks);
        failedAsks++;
      }
      finishButton(job);
      job.stage = "night";
      // A fresh file budget after pageshow can meet a pack already on its longer wait. A real
      // transfer failure holds the shared retry slot for that wait too. Otherwise a background
      // retry can take the gap and push the wanted file back a full wait. A refused ask alone
      // never renews the pack delay. Convert only the remaining duration between the two clocks.
      const packWait = noRequest || job.packRetryAtMs === undefined ? 0 : (job.packRetryAtMs - performance.now()) / 1000;
      const delay = Math.max(retryDelay(Math.max(asks, 1)), packWait);
      againNotBefore = Math.max(againNotBefore, clock() + delay);
      if (asks >= LOAD_ASKS) {
        state.set(key, "failed");
        givenUp.push(job);
        // B12949 (trial): a file given up a second time, after its pack came for another file, is told again
        // (the same words are said once only): the last word on it is not that it is asked for once more.
        log(`${url} failed to load (${why}), asked ${asks} times${wokenOnce.has(key) ? " once more" : ""}: the game goes on without ${job.id}`);
        return;
      }
      again.push(job);
      return;
    }
    failures.delete(key);
    if (!data) {
      state.set(key, "missing");
      log(`${url} is not on the site: the game goes on without ${job.id}`);
      finishButton(job);
      return;
    }
    // B12949 (trial): the pack this file came in may hold a file that was given up (`wake`). The file that came
    // does not wait for that and cannot fail by it: `wake` answers for itself, and never throws.
    if (givenUp.length && options.separatePack) void wake(job, url);
    const size = data.byteLength;
    bytes += size;
    if (job.stage === "button") {
      buttonBytes += size;
      // Past the first-load budget, what is left of the button's share waits its turn in the night's.
      if (!buttonOver && buttonBytes >= c.budgets.site.firstLoadMb * 1024 * 1024) {
        buttonOver = true;
        for (const j of queue) {
          if (j.stage !== "button") continue;
          j.stage = "night";
          buttonLeft--;
        }
      }
    }
    if (manifest.items[job.id]?.kind === "line") {
      raw.set(key, { bytes: data, proven: false });
      state.set(key, "fetched");
      // Decoded now while the decoded lines fit their budget; after that, when the talk comes to it.
      // Loading never lets a decoded line go: the lines loaded first are the ones the night needs first.
      const size = (manifest.items[job.id].pieces[job.piece]?.seconds ?? 0) * (options.decodedLineBytesPerSecond ?? 0);
      if (borrowed.size) yieldSpace(expected + size);
      if (decodedLineBytes + expected + size <= lineBudget && decodedLineBytes + expected < lineBudget) {
        expected += size;
        // A line counts toward the button's share when its file is fetched; its decode goes on behind it (the
        // lead's B3654 A). The share has no bound, and a decode that does not come back held it, and Sit down,
        // for ever. The wait for the decode of the line that stands started or coming is the button's own,
        // inside its bound (waitForButtonLines, B2309 (3)); a line called before its decode lands is held by
        // the player and starts when it lands (tests/livesound.demand).
        finishButton(job);
        await decodeLine(key, job.id, url, false);
        expected -= size;
        return;
      }
    } else {
      try {
        const buffer = await deps.decode(data);
        if (deps.letGo?.() === true) return finishButton(job);
        if (!(buffer.length > 0)) throw new Error("empty");
        buffers.set(key, buffer);
        state.set(key, "loaded");
      } catch {
        if (deps.letGo?.() === true) return finishButton(job);
        state.set(key, "undecodable");
        log(`${url} does not decode: the game goes on without ${job.id}`);
      }
    }
    finishButton(job);
  };

  /**
   * Brings the files of an id that still wait in the queue to its front, the piece asked for first.
   * Music is not touched: it waits on its shelf until `want` asks for it.
   */
  const toFront = (id: string, piece: number) => {
    // A file of this id whose fetch failed, and that may be asked again now, is asked now.
    const failed = begun ? takeAgain((j) => j.id === id) : null;
    if (failed) {
      queue.unshift(failed);
      pump();
    }
    const mine = queue.filter((j) => j.id === id);
    if (!mine.length) return;
    for (const job of mine) job.background = undefined;
    mine.sort((a, b) => Number(b.piece === piece) - Number(a.piece === piece) || a.piece - b.piece);
    // Asked for again while it is at the front already: nothing moves.
    if (mine.every((j, i) => queue[i] === j)) return;
    queue = [...mine, ...queue.filter((j) => j.id !== id)];
    if (begun) pump();
  };

  const fileState = (id: string, piece = 0): FileState => state.get(keyOf(id, piece)) ?? "absent";

  // Only the live, post-sync idle gap. B16991 checks the extra evidence
  // once after the queue drains. No demand, hold or button dependency.
  const triedReplies = new Set<string>();
  const readSlack = (speaking: readonly SpokenLine[], tick: number) => {
    const rate = options.decodedLineBytesPerSecond;
    if (!begun || !result?.set || !rate || !Number.isFinite(rate) || rate <= 0 || !Number.isFinite(lineBudget) ||
        buttonLeft || queue.length || running || demanding || inFlight.size || decoding.size ||
        again.length || askingAgain !== null || recovering || readingResident || deps.letGo?.()) return;
    if (checkPair) {
      checkPair = false;
      checkingPair = true;
      const base = manifestUrl.slice(0, manifestUrl.lastIndexOf("/") + 1);
      void privateAudio(manifest, result.set, base, id => raw.get(keyOf(id, 0))?.bytes,
        url => deps.letGo?.() ? Promise.resolve(null) : deps.fetchBytes(url)).then(pair => {
        if (!pair || pair.cuts.length !== 2 || deps.letGo?.()) return;
        options.onPrivatePair?.(pair);
        prospects = pair.cuts.slice();
      }).catch(() => { /* absent evidence: ordinary silent acts */ })
        .finally(() => { checkingPair = false; settle(); });
    }
    for (const a of prospects) {
      const key = keyOf(a.id, 0);
      if (state.get(key) !== "fetched" || wantedAt.has(key) || !matches(manifest, a)) continue;
      const piece = manifest.items[a.id].pieces[0];
      if (decodedLineBytes + expected + Math.ceil(piece.seconds * rate) > lineBudget) continue;
      prospects.splice(prospects.indexOf(a), 1);
      void decodeLine(key, a.id, urlOfFile(manifest, result.set, piece.file, manifestUrl)!, false, () => matches(manifest, a));
      return;
    }
    // A reply_to moment follows in the SAME play (talk/engine.ts, raise).
    // Its first line is outside both linesSetOff and the speaking moment's
    // own entries. Borrow idle space once, only for a single fixed answer.
    // Never fetch: waiting -> fetched could affect the talk's choice.
    for (const line of speaking) {
      const replies = REPLIES.get(line.lineId);
      if (replies?.length !== 1 || line.what !== "line" || line.notLoaded || line.cutTick !== null ||
          line.setOffTick === undefined || line.startTick >= tick || line.endTick <= tick ||
          fileState(line.lineId) !== "loaded") continue;
      const home = MOMENT_OF_ENTRY.get(line.lineId), m = replies[0];
      if (!home || home.id !== line.momentId || m.optional || m.needs.length || m.entries.length !== 1) continue;
      const e = m.entries[0], key = keyOf(e.id, 0), item = manifest.items[e.id];
      if (e.kind !== "line" || e.chance !== 1 || e.needs.length || e.nth !== null || e.then ||
          !e.after.includes(line.lineId) || triedReplies.has(e.id) || state.get(key) !== "fetched" ||
          wantedAt.has(key) || item?.kind !== "line" || item.pieces.length !== 1) continue;
      const checked = () => item.timing?.passed === true && item.timing.words.length > 0;
      const piece = item.pieces[0];
      if (!checked() || decodedLineBytes + expected + Math.ceil(piece.seconds * rate) > lineBudget) continue;
      triedReplies.add(e.id);
      void decodeLine(key, e.id, urlOfFile(manifest, result.set, piece.file, manifestUrl)!, false, checked);
      return;
    }
  };

  // One resident slice beside the four background loads, shared with purchases.
  // Take its original job so demand joins the same inFlight promise. A new
  // slice needs another live draw, never a continuation after standing.
  const readResident = (at: number, set: SetName) => {
    const [job] = queue.splice(at, 1);
    readingResident = true;
    const done = () => { readingResident = false; settle(); };
    void load(job, set).then(done, done);
  };

  return {
    /** Decodes the probes and picks the set. Asked twice, it answers the same. */
    start,
    /** What `start` found, or null while it has not ended. */
    started: () => result,
    /** Starts the loading itself, in order. The page calls it once its own first view is shown. */
    begin() {
      begun = true;
      void start().then(pump);
    },
    /** Resolves when the button's share is loaded (or given up). */
    buttonReady,
    /** Resolves when nothing is being loaded or waiting. For tests and for a capture, which loads all before a frame. */
    idle(): Promise<void> {
      return start().then(
        () =>
          new Promise<void>((resolve) => {
            idleWaiters.push(resolve);
            settle();
          }),
      );
    },
    manifest: () => manifest,
    fileState,
    // A withdrawable preference, not a want: no pump, decode, hold or change
    // to the queue. When an order disappears its unstarted files keep their places.
    preferPurchases(ids: readonly string[], paidBuy?: string, paid?: ReadonlySet<string>, menu?: ReadonlySet<string>) {
      purchases = [];
      paidReplies.clear();
      for (const id of paidUntil.keys()) if (!paid?.has(id) && !menu?.has(id)) paidUntil.delete(id);
      lead = undefined;
      if (!begun || !queue.length || deps.letGo?.()) return;
      // Menu replies share only the resident lane, never ordinary or intro priority.
      for (const id of menu?.size ? [...menu, ...ids] : ids) {
        if (manifest.items[id]?.kind !== "line") continue;
        const job = queue.find((j) => j.id === id);
        if (!job) continue;
        if (!menu?.has(id) && job.background === "ordinary") {
          purchases.push(job);
          if (!introUsed && id === paidBuy) lead = job;
        }
        if ((menu?.has(id) || paid?.has(id)) && options.purchaseReady && result?.set && manifest.items[id].firstLoad !== false) {
          const url = urlOfFile(manifest, result.set, job.file, manifestUrl);
          const now = clock();
          const until = paidUntil.get(id) ?? now + WANTED_HOLD_SECONDS;
          paidUntil.set(id, until);
          if (url && until > now) paidReplies.set(job, { url, until });
        }
      }
    },
    // Never chase evicted lines, retries or old buys.
    readPaidReply() {
      if (!paidReplies.size || readingResident || buttonLeft || !result?.set || deps.letGo?.()) return;
      const now = clock();
      for (const [job, { url, until }] of paidReplies) {
        const key = keyOf(job.id, job.piece);
        if (now >= until || state.get(key) !== "waiting" || inFlight.has(key) || failures.has(key)) {
          paidReplies.delete(job);
          continue;
        }
        if (!options.purchaseReady?.(url)) continue;
        paidReplies.delete(job);
        const at = queue.indexOf(job);
        if (at < 0) continue;
        readResident(at, result.set);
        return;
      }
    },
    // Last choice on a live draw, sharing (never extending) the paid slot.
    // Let normal loading run for a second first. Follow its existing rank-one
    // order, including promotions; don't pass an incomplete pack to cherry-pick
    // later options. No want/hold or makeRoom: overflow remains fetched only.
    readBlockedPrefix(live: boolean, speaking: readonly SpokenLine[] = [], tick = 0) {
      if (live && (checkPair || prospects.length || speaking.length)) readSlack(speaking, tick);
      if (!live || !begun || buttonLeft || !prefixLeft || !result?.set || !options.packedReady ||
          effectWaits !== TUNING.loaderParallel || running !== effectWaits || deps.letGo?.()) {
        blockedSince = null;
        return;
      }
      const now = clock();
      if (blockedSince === null || now < blockedSince) blockedSince = now;
      if (now - blockedSince < 1 || readingResident || askingAgain !== null || recovering || decoding.size) return;
      const at = queue.findIndex(j => j.rank === 1 && j.stage === "night" && j.piece === 0 &&
        manifest.items[j.id].kind === "line" && manifest.items[j.id].firstLoad !== false);
      if (at < 0) {
        prefixLeft = 0;
        return;
      }
      const job = queue[at], key = keyOf(job.id, job.piece);
      if (state.get(key) !== "waiting" || failures.has(key) || inFlight.has(key)) return;
      const url = urlOfFile(manifest, result.set, job.file, manifestUrl);
      if (!url || !options.packedReady(url)) return;
      prefixLeft--;
      readResident(at, result.set);
    },
    readFarewell(ids: readonly string[]) {
      if (!begun || readingResident || buttonLeft || !result?.set || !options.packedReady || deps.letGo?.()) return;
      for (const id of ids) {
        const key = keyOf(id, 0);
        const item = manifest.items[id];
        if (item?.kind !== "line" || item.firstLoad === false || state.get(key) !== "waiting" ||
            inFlight.has(key) || failures.has(key)) continue;
        const at = queue.findIndex(j => j.id === id && j.piece === 0);
        if (at < 0) continue;
        const url = urlOfFile(manifest, result.set, queue[at].file, manifestUrl);
        if (!url || !options.packedReady(url)) continue;
        readResident(at, result.set);
        return;
      }
    },
    buffer: (id: string, piece = 0): BufferLike | undefined => {
      const key = keyOf(id, piece);
      const found = buffers.get(key);
      // Played now: no want holds it any more.
      if (found) wantedAt.delete(key);
      if (decodedLines.has(key)) {
        // The last of the played lines to be let go.
        played.delete(key);
        played.add(key);
      }
      lapse(key);
      // Asked for and still waiting its place in the order: its place is the front now.
      if (!found && state.get(key) === "waiting") toFront(id, piece);
      return found;
    },
    pieces: (id: string): readonly Piece[] => manifest.items[id]?.pieces ?? [],
    /** True only when the line's sound is decoded and can start on this tick. */
    isLineLoaded: (lineId: string): boolean => manifest.items[lineId]?.kind === "line" && fileState(lineId) === "loaded",
    /**
     * May the talk engine call this line now. False only while the line has a voice file that has not
     * arrived yet (a line that is fetched and not decoded may be called: it is decoded at once): the talk engine then picks another (kit/02-SUBJECT.md). A line with no voice file,
     * or whose file is not on the site, plays silent with its caption (kit/11-TALK.md, section 6).
     */
    lineReady: (lineId: string): boolean => fileState(lineId) !== "waiting",
    /**
     * The measured length of a line's voice file, from the list alone: the same answer whether the
     * file has arrived, is on the way, or is not on the site, and so the same in live play as in a
     * capture. Undefined: the list has no voice for the line, and it lasts its silent length.
     */
    lineSeconds: (lineId: string): number | undefined => lineSecondsFrom(manifest)(lineId),
    lineTiming: (lineId: string) => lineTimingFrom(manifest)(lineId),
    /** Brings these ids to the front of the order (a thing just bought, the radio's piece), and decodes a
     *  fetched line (one the talk is coming to). A wanted line is not let go until it has played, or
     *  has gone WANTED_HOLD_SECONDS without being wanted again. */
    want(ids: readonly string[]) {
      if (deps.letGo?.() === true) return;
      if (askWelcome && ids.includes("E1.01")) askWelcome();
      lapse("");
      const at = clock();
      for (const id of ids) if (manifest.items[id]?.kind === "line") wantedAt.set(keyOf(id, 0), at);
      const set = result?.set;
      if (set)
        for (const id of ids) {
          const key = keyOf(id, 0);
          if (state.get(key) === "fetched") void decodeLine(key, id, urlOfFile(manifest, set, manifest.items[id].pieces[0].file, manifestUrl) as string, true);
        }
      const failed = begun ? takeAgain((j) => ids.includes(j.id)) : null;
      const wanted = shelf.filter((j) => ids.includes(j.id) && packReady(j));
      const front = [...(failed ? [failed] : []), ...wanted, ...queue.filter((j) => ids.includes(j.id))];
      if (!front.length) {
        // B12440 (scratch trial F5c): a file whose fetch failed was asked again only from here when it was itself
        // wanted, or from `pump` when a load of the background ended. With every place of the background on a
        // slow pack, no load ended for as long as that pack took, and the failed file (the opening's lines, when
        // their pack failed) was not asked again though its wait was long over. The page hands in what it wants
        // on a drawn frame (the radio's piece while its file has not come): when a failed file may be asked again
        // now, this is where it is. The waits (ASK_AGAIN_SECONDS), the count (LOAD_ASKS) and one-at-a-time
        // (`askingAgain`) are takeAgain's, unchanged; a loader let go has returned above. Not while a file is being
        // fetched on demand (a line being said): `demand` runs `pump` itself when that one ends.
        if (begun && again.length && askingAgain === null && demanding === 0 && clock() >= againNotBefore) pump();
        return;
      }
      shelf = shelf.filter((j) => !wanted.includes(j));
      for (const job of front) job.background = undefined;
      queue = [...front, ...queue.filter((j) => !ids.includes(j.id))];
      if (begun) pump();
    },
    canRetryLine,
    /** B2946 (2): Immediately fetches and decodes a requested clip on demand without waiting behind background slots. */
    demand(id: string, piece = 0): Promise<void> {
      if (deps.letGo?.() === true) return Promise.resolve();
      const key = keyOf(id, piece);
      if (state.get(key) === "loaded") return Promise.resolve();
      const set = result?.set;
      if (!set) return Promise.resolve();
      const item = manifest.items[id];
      const file = item?.pieces[piece]?.file;
      if (!item || !file) return Promise.resolve();
      if (item.kind === "line") wantedAt.set(key, clock());
      if (canRetryLine(id, piece)) {
        // A synchronous throw can precede the first decode's finally.
        const joining = decoding.get(key);
        if (joining) return joining;
        state.set(key, "fetched");
      }
      if (state.get(key) === "fetched") {
        const url = urlOfFile(manifest, set, file, manifestUrl) as string;
        return decodeLine(key, id, url, true);
      }
      const existing = inFlight.get(key);
      if (existing) {
        if (id === "E1.01" && piece === 0) askWelcome?.();
        return existing;
      }
      let job: Job | undefined;
      const qi = queue.findIndex((j) => j.id === id && j.piece === piece);
      if (qi >= 0) job = queue.splice(qi, 1)[0];
      else {
        const si = shelf.findIndex((j) => j.id === id && j.piece === piece && packReady(j));
        if (si >= 0) job = shelf.splice(si, 1)[0];
        // Its fetch failed before: asked again here when it may be, and by the next asking when it may not yet.
        else job = takeAgain((j) => j.id === id && j.piece === piece) ?? undefined;
      }
      if (!job) return Promise.resolve();
      demanding++;
      return load(job, set).finally(() => {
        demanding--;
        // The next file to be asked again, if one waits, goes on from here.
        if (begun && again.length) pump();
        settle();
      });
    },
    /** Lets a long decoded file go (a piece of music that has ended). It is fetched again when wanted. */
    release(id: string) {
      const item = manifest.items[id];
      if (!item) return;
      item.pieces.forEach((piece, i) => {
        const key = keyOf(id, i);
        if (state.get(key) !== "loaded") return;
        buffers.delete(key);
        state.set(key, "waiting");
        const { rank } = loadRank(id, item.kind);
        (item.kind === "music" ? shelf : queue).push({ id, piece: i, file: piece.file, rank, stage: "night" });
      });
    },
    /** B11524 (trial). The page was brought back whole by the browser (pageshow, persisted): each file given up
     *  after LOAD_ASKS failed asks has its asks once over (LOAD_ASKS more, and no more until the next bringing
     *  back). NOTHING IS ASKED HERE and nothing is started: such a file is "waiting" again; a piece of music waits
     *  on its shelf until `want` asks for it, any other file is asked when the game next wants it or the loading
     *  next comes to it, one at a time, as every file asked again is. Not touched: a file the site says it has
     *  not ("missing"), one not decoded, one that came, one whose asks are not yet spent. A loader let go (the
     *  page shut down for good, the pack caches cleared since) gives nothing. */
    broughtBack() {
      if (deps.letGo?.() === true) return;
      if (alternateFailures >= LOAD_ASKS) alternateFailures = 0;
      for (const job of givenUp.splice(0)) {
        const key = keyOf(job.id, job.piece);
        if (state.get(key) !== "failed") continue;
        failures.delete(key);
        state.set(key, "waiting");
        (manifest.items[job.id]?.kind === "music" ? shelf : again).push(job);
      }
    },
    stats(): LoaderStats {
      const all = [...state.values()];
      const count = (s: FileState) => all.filter((v) => v === s).length;
      const set = result?.set ?? null;
      return {
        state: result?.state ?? "not started",
        set,
        format: set ? `${manifest.sets[set]?.ext ?? ""}${manifest.sets[set]?.mime ? ` ${manifest.sets[set]?.mime}` : ""}` : "",
        files: all.length,
        loaded: count("loaded"),
        missing: count("missing"),
        failed: count("failed"),
        failedAsks,
        undecodable: count("undecodable"),
        waiting: count("waiting") - shelf.length,
        fetched: count("fetched"),
        decodedLineMegabytes: decodedLineBytes / (1024 * 1024),
        onShelf: shelf.length,
        megabytes: bytes / (1024 * 1024),
        buttonMegabytes: buttonBytes / (1024 * 1024),
        buttonDone: buttonLeft <= 0 && result !== null,
      };
    },
  };
};
export type Loader = ReturnType<typeof createLoader>;

/** The one line for `?stats=1` and for the text of `?mode=probe`: which set was loaded, and how much of it. */
export const statsLine = (s: LoaderStats, start: SoundStart | null): string => {
  if (!start) return "sound: not started";
  if (start.state !== "ready") return `sound: NONE (${start.state}): ${start.reason}`;
  return `sound: the ${s.set} set (${s.format}); ${s.loaded} of ${s.files} files loaded, ${s.fetched} lines fetched and decoded when said, ${s.missing} not on the site, ${s.undecodable} not decoded, ${s.onShelf} of music not asked for yet, ${s.megabytes.toFixed(1)} MB${s.failedAsks ? `; ${s.failed} failed to load after ${LOAD_ASKS} asks each, ${s.failedAsks} asks failed in all` : ""}`;
};
