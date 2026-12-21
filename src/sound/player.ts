// LIVE PLAYING with the browser's own audio (kit/12-SOUND.md, section 8). It reads the rows of the
// event log (Sal's reach follows his matching arm), and gives nothing back: no state of the game, no pixel and no tick
// depends on it. The audio clock is used only to say when a file starts on the sound card.
//
//   every sound from its source's place, heard from the player's head (a panner each; the listener
//     follows the live XR viewer or world.hands.head); bed.room_tone has no place and is everywhere
//   one short room for every dry sound (mix.roomReverbSeconds): voices, table sounds and the radio
//     are sent to one convolver
//   levels by `mix`, from the one rule of src/sound/levels.ts (`gainDbOf`, the manager's call M31):
//     a line is brought to mix.voiceLufs by its listed loudness and held under mix.truePeakMaxDb by
//     its listed peak (decision B50); a bed to mix.bedsBelowVoiceDb under that and the radio to
//     mix.radioBelowVoiceDb under it, each by its own listed loudness; a plain sound as loud as its
//     file. The whole level is in the row's own gain: the four buses stand at 1. A row whose piece
//     has no listed loudness is played at the plain level of its class and counted (`noLevel`).
//     A voice, a bed and the radio keep their level wherever they are; a plain sound falls with
//     its distance from the head. While a voice sounds, the table's sounds are turned down by
//     mix.voiceOverRestMinDb
//   loops by the list's loop points
//   the radio as one small speaker: one channel, a narrow band, from its place, static in its gaps;
//     the tape wider and louder (kit/12-SOUND.md, section 7)
// In capture this file is never made: nothing plays, and `npm run mix` reads the same log.
import type { ShowcaseConfig } from "../core/config";
import type { ClockNumbers } from "../core/tick";
import type { Pose, SoundEvent, Vec3, World } from "../core/world";
import { gestureOwners } from "../faces/gesture-cue";
import type { AnalyserLike, AudioLike, BufferLike, GainLike, NodeLike, PannerLike, ParamLike, SourceLike } from "./audio-types";
import { BED_IDS } from "./book";
import { brushPlace } from "./brush";
import { cardFanPlace } from "./card-fan";
import { classOf, fallsWithDistance, furtherUnderVoiceDb, gainDbOf, gainOfDb, isDeckMusic, turnedDownUnderVoice, type LevelAnswer, type LevelClass, type LevelPiece, type MixLevels } from "./levels";
import type { Loader } from "./loader";
import type { Manifest } from "./manifest";
import { LIMITER_NAME, limiterSource, type LimiterOptions } from "./limiter";
import { placeOf } from "./places";
import { motorPlace, motorPlay } from "./clipper";
import { activePressure } from "./pressurized";
import { activeFlame } from "./flame";
import { activeFlare } from "./flare-burn";
import { activePour, FLAME_KEY, POUR_KEY } from "./things";
import { bindFlight } from "./flight";
import { finiteMouth, ownerOfGesture, speakerOfLine } from "./line-mouth";
import { emberPlay } from "./ember";
import { cigarTipForDraw } from "../scenes/sal/built";
import { roomEars } from "./room";
import { MOMENT } from "../talk/data";
import { limiterCeilingDb, TUNING } from "./tuning";
import { liveReach } from "./under";
import type { LiveGestures } from "./wordless";
import { liveJackets } from "./jacket";

const db = gainOfDb;
type Bus = "voice" | "effects" | "beds" | "radio";

const movingSource = (source: string | null) =>
  source?.startsWith("thing:") || source?.startsWith("hand:") ? source : null;

const streetSiren = (row: SoundEvent) =>
  row.kind === "sound" && !row.loop && row.id === "street.siren_pass" && row.key === row.id;

// A set with no named source keeps following the same hand or thing, even if it gives a position.
// For speech an explicit position takes over, including while waiting for decode. This is the
// player's private copy, not the logged row. A gain/rate change alone keeps its mouth.
const changedRow = (play: SoundEvent, change: SoundEvent): SoundEvent => {
  const next = { ...play, gain: change.gain, rate: change.rate, at: change.at ?? play.at, source: change.source ?? play.source };
  if (change.at && speakerOfLine(next)) next.source = null;
  return next;
};

// A draw sees the completed step. The man caches this read; neither the stand-in mouth nor
// the prediction for the next step belongs here. A missing read must not move an active panner.
const lineMouth = (row: SoundEvent, world: Readonly<World>, privateGesture = false): Vec3 | null => {
  if (emberPlay(row)) {
    const tip = cigarTipForDraw(world);
    return finiteMouth(tip) ? tip : row.at;
  }
  const man = privateGesture ? ownerOfGesture(row) : speakerOfLine(row);
  const p = man && world.men?.[man]?.headDrawn?.mouth;
  return finiteMouth(p) ? p : null;
};

type DrawnFans = ReadonlyMap<SoundEvent, Vec3>;
interface Voice {
  // A set replaces row, so a detached position cannot regain the private mouth.
  gesture?: { reader: NonNullable<LiveGestures>; row: SoundEvent; fixed: boolean; release?: () => void };
  /** Already placed from this pickup's displayed cards. Hold that panner
   * through a skipped picture or the tail, never lend it to another voice. */
  sawFan?: boolean;
  row: SoundEvent;
  source: SourceLike;
  gain: GainLike;
  panner: PannerLike | null;
  nodes: NodeLike[];
  level: number;
  bus: Bus;
  /** On the audio clock: when the file runs out by itself; Infinity for a loop. */
  endsAt: number;
  moves: string | null;
  /** The ticks a line runs behind the night: it was held and started at its own first sample. 0 for every other voice. */
  behindTicks: number;
  /** On the audio clock: when the voice was started, and the place in its file (seconds) it was started at. */
  startedAt: number;
  into: number;
  /** B8650: the gain of its own that stands a plain sound further down under a voice, and by how many dB; null and 0 for every other row. */
  under: GainLike | null;
  furtherDb: number;
  /** B15942: independent of the table's turn and the source's own play/stop fades. */
  tapeGain: GainLike | null;
}

/** A row that was not played because its file was not loaded: which, when, and the state its file was in. */
export interface SkippedRow {
  id: string;
  tick: number;
  piece: number;
  /** "waiting" or "fetched": on its way. "missing": not on the site. "failed": its fetch failed at every ask. "undecodable". "absent": not on the list. */
  file: string;
}

/** A held line that left its wait with no sample of it started (the lead's B12374). */
export interface UnheardRow {
  id: string;
  key: string | null;
  tick: number;
  /** "its stop row came": the talk stopped it while it waited. "another row took its key": the next row under its key came while it waited. */
  why: "its stop row came" | "another row took its key";
  /** The night's ticks from its own row to the row that ended its wait. */
  waitedTicks: number;
}

/** A row the player counted late and did not start. */
export interface LateRow {
  id: string;
  key: string | null;
  tick: number;
  /**
   * "past the file's end": the row asks for a place at or past its file's end. "came too late": a one-shot read too
   * long after its tick. "the same man's next line had started": a line still held for its file when the next
   * row under its key started a voice (B12376).
   */
  why: "past the file's end" | "came too late" | "the same man's next line had started";
  /** The place the row asked for, in seconds into its file. */
  intoSeconds: number;
  /** The decoded file's length in seconds, where it was read. */
  fileSeconds: number | null;
}

export interface PlayerStats {
  running: boolean;
  started: number;
  playing: number;
  /** Rows held for their file: on its way, or fetched and not decoded. */
  waitingForFile: number;
  /** Lines that wait for the held line before them under their key (the tail, see `play`): their file is not what they wait for. */
  waitingForLine: number;
  notLoaded: number;
  late: number;
  unknown: number;
  /** Rows started at the plain level of their class: the list gave their piece no loudness. */
  noLevel: number;
  /** The first rows skipped for a file not loaded (at most TUNING.skippedKept), each with the state its file was in. */
  skipped: SkippedRow[];
  /** The first rows counted late (at most TUNING.skippedKept), each with why: so a record names the row and not only a count (the manager's call 191, M101). */
  lateRows: LateRow[];
  /** Lines held for their file (or for the held line before them) whose wait ended with nothing of them started: they are in no other count. */
  heldUnheard: number;
  /** The first of them (at most TUNING.skippedKept). */
  unheardRows: UnheardRow[];
  /** Lines started with a gain held under mix.voiceLufs by their own peak (decision B50). */
  heldByPeak: number;
  /**
   * THE GUARD KEEPS COUNT (the manager's call M37). Read off the samples just before the guard:
   * how many times it held, for how long in all, and the deepest it took a sample down, in decibels
   * (0 when it never held; -0.35 means the highest sample left 0.35 dB lower than it came). In plain
   * play all three are expected to be 0. See `guardCounter`.
   */
  guardHolds: number;
  guardHeldSeconds: number;
  guardDeepestDb: number;
  /** Sound the count did not see, in seconds: the frames between two readings that neither reached, because more than TUNING.guardWatchFrames came between them. A reading is taken at every drawn frame while the player runs and once more when these stats are asked for (see `guardStats`), so the numbers speak for every frame up to that moment. While the player does not run nothing is read. */
  guardUnseenSeconds: number;
  /** false: this context cannot be watched, or the player was made without the guard. The four numbers above are then 0 and mean nothing. */
  guardWatched: boolean;
  /**
   * THE LIMITER in front of the fixed curve (the manager's call M41, point 4; src/sound/limiter.ts).
   *   "on"       it stands between the master and the curve
   *   "loading"  its program is on its way to the sound's thread; the fixed curve alone until it is in
   *   "late"     it loaded after "Sit down": it is joined at the next "Sit down", so no step is made
   *              in what plays; the fixed curve alone until then
   *   "off"      it could not load on this device, or the player was made without it: the fixed
   *              curve alone, as before M41. `limiterWhy` says why.
   */
  limiter: "on" | "loading" | "late" | "off";
  limiterWhy: string | null;
}

export interface PlayerDeps {
  audio: AudioLike;
  /** The seat still owns this page and pack generation after a retry. */
  canResumeBed?: () => boolean;
  ownsPause?: (() => boolean) & {
    refusedWake?: () => boolean;
    onWakeRefusal?: (check: (audio: AudioLike) => void) => void;
  };
  loader: Pick<Loader, "buffer" | "pieces" | "want" | "release" | "fileState"> & Partial<Pick<Loader, "demand" | "lineTiming" | "canRetryLine">>;
  config: ShowcaseConfig;
  clock: ClockNumbers;
  /**
   * true (and not given): the limiter, then the fixed curve. This is the page's.
   * false: the master goes straight to the output, with no guard. "curve": the fixed curve alone.
   * "limiter": the limiter alone. These three are only for measures of the guard itself.
   */
  guard?: boolean | "curve" | "limiter";
  /** false: no panner is made when the player is made. Only for the measure of that panner itself (sound:liveplaced). */
  tableAtLoad?: boolean;
}

/** The rule of levels a row falls under (src/sound/levels.ts): the same answer as the mixer's. */
export const levelClassOf = (row: Pick<SoundEvent, "id" | "kind">): LevelClass => classOf(row, BED_IDS);

/*
 * Which part of the graph a row goes through. It sets no level: every bus stands at 1.
 *   voice    a line: sent to the room
 *   radio    out of one small speaker (one channel, a narrow band), sent to the room: the music, the
 *            static of the radio and the hiss of the tape
 *   beds     a bed: dry, and not turned down under a voice
 *   effects  a plain sound: sent to the room, turned down under a voice
 */
const isTape = (row: Pick<SoundEvent, "id" | "source">) =>
  row.id.startsWith("tape.") || (row.source !== null && row.source !== "radio" && row.source.startsWith("thing:"));

// Both noises use the speaker bus, but only the radio's has a scheduled gap to fit.
const speakerNoise = { static: "bed.radio_static", hiss: "tape.hiss" } as const;

export const busOf = (row: Pick<SoundEvent, "id" | "kind">): Bus => {
  const cls = levelClassOf(row);
  if (cls === "voice") return "voice";
  if (turnedDownUnderVoice(row, BED_IDS)) return "effects";
  if (cls === "radio" || row.id === speakerNoise.static || row.id === speakerNoise.hiss) return "radio";
  return "beds";
};

/**
 * THE BAND A ROW PLAYS THROUGH, in Hz, or null: what goes out of the one small speaker (the radio's
 * bus) runs through the radio's band, and the tape through its own, wider one. One answer for the
 * graph and for the level (addendum 011: a piece is levelled by its loudness after this band).
 */
export const bandOf = (row: Pick<SoundEvent, "id" | "kind" | "source">): readonly [number, number] | null =>
  busOf(row) === "radio" ? (isTape(row) ? TUNING.tapeBandHz : TUNING.radioBandHz) : null;

/**
 * THE LEVEL THE LIVE PLAYER GIVES A ROW'S PIECE, in decibels, before the row's own gain: the one
 * rule of src/sound/levels.ts, and for music played from a thing (Donnie's tape in the boombox,
 * kit/12-SOUND.md, section 7: "wider and louder") TUNING.tapeAboveRadioDb over the radio's level.
 * tape.hiss is no bed (decision B60): it is a plain sound at its file's own level, out of the tape's
 * speaker, until the boombox is built and its level under the tape is set (Phase 6).
 */
export const liveLevelOf = (row: Pick<SoundEvent, "id" | "kind" | "source">, piece: LevelPiece | null | undefined, mix: MixLevels): LevelAnswer => {
  // Levelled as heard (addendum 011, M39): a row that plays through a band is set by the list's lufsAfterBand.
  const answer = gainDbOf(levelClassOf(row), piece, mix, { band: bandOf(row), id: row.id });
  return answer.class === "radio" && isTape(row) ? { ...answer, gainDb: answer.gainDb + TUNING.tapeAboveRadioDb, targetLufs: (answer.targetLufs as number) + TUNING.tapeAboveRadioDb } : answer;
};

/**
 * THE CHECK AT LOAD (the lead's word, 2 December 2026; M39): every piece of the list that plays
 * through a band and has a loudness has its loudness after the band too. Else it throws the error
 * of `gainDbOf`, which names the row and the band, before a night starts and not in the middle of
 * one. The list tells the band by the item's id and kind alone: what goes out of the small speaker.
 * A piece with no loudness at all is not this error (M31: the row with no level, named and counted).
 */
export const checkBands = (manifest: Manifest, mix: MixLevels): void => {
  for (const [id, item] of Object.entries(manifest.items)) {
    if (item.kind === "line") continue;
    const row = { id, kind: item.kind === "music" ? ("music" as const) : ("sound" as const), source: null };
    if (bandOf(row) === null) continue;
    for (const piece of item.pieces) liveLevelOf(row, piece, mix);
  }
};

/**
 * The guard's answer to one sample (decision B74). Up to the threshold it is the sample itself. Over
 * it, the sample is bent: it leaves the threshold at the same slope and comes ever nearer to the
 * ceiling without reaching it. Pure; `threshold` and `ceiling` are plain levels (1 is full scale).
 */
export const guardOut = (sample: number, threshold: number, ceiling: number): number => {
  const v = Math.abs(sample);
  if (v <= threshold) return sample;
  const room = ceiling - threshold;
  return Math.sign(sample) * (threshold + room * (1 - Math.exp(-(v - threshold) / room)));
};

export interface GuardCounts {
  holds: number;
  heldSeconds: number;
  deepestDb: number;
  unseenSeconds: number;
}
/**
 * The guard's count (the manager's call M37): pure, fed the samples just before the guard.
 * A FRAME IS HELD when its sample on either side is over the threshold (mix.truePeakMaxDb): the
 * guard changes that sample. A HOLD is a run of held frames with no gap of `joinSeconds` or more;
 * it lasts from its first held frame to its last. HOW DEEP is the guard's answer over the sample
 * that came, in decibels, for the highest sample: `guardOut(v) / v`.
 * Frames are told apart by their number from the context's start, so a stretch handed over twice is
 * counted once, and a stretch never handed over is added to `unseenSeconds`.
 * What it does not see: the guard's finer steps between two samples (its oversampling).
 */
export const guardCounter = (threshold: number, ceiling: number, rate: number, joinSeconds: number) => {
  const join = Math.round(joinSeconds * rate);
  let holds = 0;
  let closedFrames = 0;
  let deepest = 1;
  let first = -1;
  let last = -1;
  let seen = -1;
  let unseen = 0;
  let begun = false;
  return {
    /** `channels`: the sides' samples, one array each; `firstFrame`: the frame number of sample 0. */
    take(channels: readonly ArrayLike<number>[], firstFrame: number) {
      const n = channels.reduce((least, c) => Math.min(least, c.length), Infinity);
      if (!Number.isFinite(n) || n === 0) return;
      if (begun && firstFrame > seen + 1) unseen += firstFrame - seen - 1;
      begun = true;
      for (let i = Math.max(0, seen + 1 - firstFrame); i < n; i++) {
        let top = 0;
        for (const c of channels) top = Math.max(top, Math.abs(c[i]));
        if (!(top > threshold)) continue;
        const frame = firstFrame + i;
        if (first < 0 || frame - last >= join) {
          if (first >= 0) closedFrames += last - first + 1;
          holds++;
          first = frame;
        }
        last = frame;
        deepest = Math.min(deepest, guardOut(top, threshold, ceiling) / top);
      }
      seen = Math.max(seen, firstFrame + n - 1);
    },
    counts: (): GuardCounts => ({ holds, heldSeconds: (closedFrames + (first >= 0 ? last - first + 1 : 0)) / rate, deepestDb: deepest < 1 ? 20 * Math.log10(deepest) : 0, unseenSeconds: unseen / rate }),
  };
};

/**
 * The guard as a table for the browser's shaper. The shaper reads samples from -1 to 1, so the sum
 * is brought down by `reach` before it and the table answers in full-scale levels: entry i is the
 * guard's answer to the sample `reach * (2 i / (points - 1) - 1)`.
 */
export const guardCurve = (thresholdDb: number, ceilingDb: number, reachDb: number, points: number): Float32Array => {
  const [threshold, ceiling, reach] = [db(thresholdDb), db(ceilingDb), db(reachDb)];
  const curve = new Float32Array(points);
  for (let i = 0; i < points; i++) curve[i] = guardOut(reach * ((2 * i) / (points - 1) - 1), threshold, ceiling);
  return curve;
};

/**
 * THE LATER LINES OF A ROW OF THE TALK (the lead's B3771 (2)). A row is a moment (script/moments.json); the talk
 * tells of a line on the tick it starts and no sooner, so a line whose file is not decoded is held. But a row's
 * first line tells which lines can come after it, by the row's own play:
 *   "sequence": the lines after it in the file's order;
 *   "pick":     the lines that answer a line of the row (one line is said, and what answers it follows);
 *   "who":      those, and the other men's own lines (the next man the event is about says his).
 * These are asked of the loader while a line of the row is speaking, so they are decoded before they start.
 * An entry of kind "cue" or "sound" is named too: each is a voice file on the list (B2.r01, D2.106). It names
 * entries only: which of them the talk says, it says itself; the loader asks for none that has no file.
 */
export const laterLinesOfRow = (momentId: string, lineId: string): string[] => {
  const m = MOMENT.get(momentId);
  if (!m) return [];
  const at = m.entries.findIndex((e) => e.id === lineId);
  const mine = at < 0 ? null : m.entries[at];
  const answers = (e: { after: string[] }) => e.after.some((id) => m.entries.some((x) => x.id === id));
  const later =
    m.play === "sequence"
      ? m.entries.slice(at + 1)
      : m.entries.filter((e) => e.id !== lineId && (answers(e) || (m.play === "who" && e.speaker !== mine?.speaker)));
  return later.map((e) => e.id);
};

/**
 * THE REST OF THE WORD A VOICE IS SAYING, IN TICKS (the lead's B11204). `place`: where the voice is in its line,
 * in ticks from the line's start. The word is the file's own, by the list's checked times, read as the talk reads
 * them where it cuts a line (src/talk/captions.ts, endOfWordTick): in a word, the ticks to the first tick on which
 * it has ended (the tick before, where the next word would have begun by then); between two words, before the
 * first, after the last: 0. Also 0 where the list has no times that passed for the line, or the row is not
 * played at the file's own rate: the voice is then ended on the stop row's tick, as a voice that was not held.
 */
export const restOfWord = (timing: { passed: boolean; words: readonly { start: number; end: number }[] } | undefined, place: number, rate: number, tickHz: number): number => {
  if (!timing || timing.passed !== true || !timing.words.length || rate !== 1) return 0;
  const ticks = (seconds: number) => Math.round(seconds * tickHz * 1e6) / 1e6;
  const words = timing.words;
  for (let i = 0; i < words.length; i++) {
    if (place <= ticks(words[i].start)) return 0;
    const ends = ticks(words[i].end);
    if (place >= ends) continue;
    const next = i + 1 < words.length ? ticks(words[i + 1].start) : Infinity;
    return Math.max(0, (Math.ceil(ends) > next ? Math.floor(ends) : Math.ceil(ends)) - place);
  }
  return 0;
};

export const createPlayer = ({ audio, loader, config, clock, ownsPause, canResumeBed, guard = true, tableAtLoad = true }: PlayerDeps) => {
  const mix = config.mix;
  // THE TABLE OF HEAD SHAPES, ASKED FOR AT LOAD (the lead, 2 December 2026). A browser may load the
  // table a placed sound needs only when the first panner asks for it, and may give nothing at the
  // place until it has it. The player is made when the sound is prepared, long before "Sit down":
  // one panner is made here and kept, joined to nothing. It plays nothing and changes nothing that
  // plays. MEASURED in the build's own browser: a placed sound loses nothing with it or without it
  // (README, "The table of head shapes"). For other browsers this is cover, and UNKNOWN.
  const tableFirst = tableAtLoad ? audio.createPanner() : null;
  if (tableFirst) tableFirst.panningModel = "HRTF";
  // What each param was last told: a line from `from` at `start` to `to` at `end` (a plain value: start = end).
  // An AudioParam's own `value` is not read back or written while a ramp runs: writing it would end the
  // ramp at once. The level that stands at a moment is worked out from this line instead.
  type Ramp = { from: number; to: number; start: number; end: number };
  const lines = new WeakMap<ParamLike, Ramp>();
  const atTime = (l: Ramp, now: number): number => {
    if (now >= l.end) return l.to;
    if (now <= l.start) return l.from;
    return l.from + ((l.to - l.from) * (now - l.start)) / (l.end - l.start);
  };
  const standing = (p: ParamLike, now: number): number => {
    const l = lines.get(p);
    return l ? atTime(l, now) : p.value;
  };
  const set = (p: ParamLike, v: number) => {
    const now = audio.currentTime;
    lines.set(p, { from: v, to: v, start: now, end: now });
    p.setValueAtTime(v, now);
  };
  // A FADE'S LINE STARTS WHEN THE FADE BEGINS, FROM THE LEVEL THAT STANDS THEN (the manager's call 193, M104,
  // 2 December 2026), whether or not an earlier ramp still runs, on both roads. Before, on the road with
  // `cancelAndHoldAtTime`, nothing was written at `now` when no ramp ran, and the browser drew the line from the
  // param's last event, which could be minutes old: MEASURED, the stand-up fell about 70 dB inside one
  // millisecond after 160 s (README, HAND-OVER.md). On the other road the line started from the last level
  // sent, which is the earlier ramp's end and not the level standing while that ramp still ran.
  const ramp = (p: ParamLike, to: number, seconds: number, now = audio.currentTime) => {
    const from = standing(p, now);
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(now);
    else p.cancelScheduledValues(now);
    p.setValueAtTime(from, now);
    if (seconds > 0) p.linearRampToValueAtTime(to, now + seconds);
    else p.setValueAtTime(to, now);
    lines.set(p, { from, to, start: now, end: now + Math.max(0, seconds) });
  };
  const gainNode = (v: number) => {
    const g = audio.createGain();
    set(g.gain, v);
    return g;
  };

  // ---- shared graph; only the nodes with audio history turn over on a frozen departure ----
  const master = gainNode(0);
  // THE MASTER'S LEVEL (the manager's call M41, point 2): mix.pageMasterDb, 0 dB today. It is the one
  // number by which everything the page plays can be tried lower at Review stop 2. No level is moved by it now.
  const masterLevel = gainOfDb(config.mix.pageMasterDb);
  // The guard (decision B74): a fixed curve between the master and the output. Under
  // mix.truePeakMaxDb it changes nothing; over it, it holds the sum of many sounds under full scale.
  // From M41 it is the last stop: the limiter stands in front of it (below).
  const reachDown = guard === true || guard === "curve" ? gainNode(db(-TUNING.guardReachDb)) : null;
  const afterMaster = reachDown ?? audio.destination;
  const makeShaper = () => {
    if (!reachDown) return null;
    const node = audio.createWaveShaper();
    node.curve = guardCurve(mix.truePeakMaxDb, TUNING.guardCeilingDb, TUNING.guardReachDb, TUNING.guardPoints);
    node.oversample = TUNING.guardOversample;
    reachDown.connect(node);
    node.connect(audio.destination);
    return node;
  };
  let shaper = makeShaper();
  master.connect(afterMaster);
  // The guard's count (M37): the master's two sides, each into a node that only reads. Nothing they
  // read is played: they have no output. Read once a drawn frame, in `watchGuard`.
  const counter = guardCounter(db(mix.truePeakMaxDb), db(TUNING.guardCeilingDb), audio.sampleRate, TUNING.guardHoldJoinSeconds);
  const watchers: AnalyserLike[] = [];
  if (guard !== false && audio.createAnalyser && audio.createChannelSplitter) {
    const split = audio.createChannelSplitter(2);
    master.connect(split);
    for (const side of [0, 1]) {
      const watcher = audio.createAnalyser();
      watcher.fftSize = TUNING.guardWatchFrames;
      split.connect(watcher, side);
      watchers.push(watcher);
    }
  }
  const watched = watchers.map(() => new Float32Array(TUNING.guardWatchFrames));
  const watchGuard = () => {
    if (watchers.length === 0) return;
    watchers.forEach((w, i) => w.getFloatTimeDomainData(watched[i]));
    // The newest sample read is the one just before the context's clock.
    counter.take(watched, Math.round(audio.currentTime * audio.sampleRate) - TUNING.guardWatchFrames);
  };
  // THE LIMITER (the manager's call M41, point 4; src/sound/limiter.ts): one gain for both ears, in
  // front of the fixed curve, so that a sum over mix.truePeakMaxDb is turned down and not bent. It
  // runs on the sound's own thread, so its program has to be loaded there first. Until it is in, and
  // on a device where it cannot load, the graph is the one above: the fixed curve alone, as before M41.
  // The guard's count (M37) reads the master itself, so it reads BEFORE the limiter.
  const limiter: { state: PlayerStats["limiter"]; why: string | null; node: NodeLike | null } = { state: "off", why: guard === false || guard === "curve" ? "the player was made without it" : null, node: null };
  /** Puts the loaded limiter between the master and what followed it. Only while the master is shut. */
  const joinLimiter = () => {
    if (!limiter.node || limiter.state === "on") return;
    master.disconnect(afterMaster);
    master.connect(limiter.node);
    limiter.node.connect(afterMaster);
    limiter.state = "on";
    limiter.why = null;
  };
  /** Takes it out again: the graph of before M41. For a limiter that failed on the sound's thread. */
  const dropLimiter = (why: string) => {
    if (limiter.node && limiter.state === "on") {
      master.disconnect(limiter.node);
      limiter.node.disconnect();
      master.connect(afterMaster);
    }
    limiter.node = null;
    limiter.state = "off";
    limiter.why = why;
  };
  const makeLimiter = () => {
    const options: LimiterOptions = { threshold: db(limiterCeilingDb(mix.truePeakMaxDb)), lookSeconds: TUNING.limiterLookSeconds, releaseSeconds: TUNING.limiterReleaseSeconds, landOver: TUNING.limiterLandOver };
    const shape = { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: "explicit", channelInterpretation: "speakers", processorOptions: options };
    const node = audio.createWorkletNode ? audio.createWorkletNode(LIMITER_NAME, shape) : new (globalThis as unknown as { AudioWorkletNode: new (context: unknown, name: string, options: unknown) => NodeLike }).AudioWorkletNode(audio, LIMITER_NAME, shape);
    (node as { onprocessorerror?: unknown }).onprocessorerror = () => {
      if (limiter.node === node) dropLimiter("its program failed on the sound's thread");
    };
    return node;
  };
  const loadLimiter = async (): Promise<void> => {
    if (guard !== true && guard !== "limiter") return;
    const worklet = audio.audioWorklet;
    if (!worklet || typeof worklet.addModule !== "function") return dropLimiter("this browser has no program on the sound's thread (audioWorklet)");
    limiter.state = "loading";
    try {
      const address = URL.createObjectURL(new Blob([limiterSource()], { type: "text/javascript" }));
      try {
        await worklet.addModule(address);
      } finally {
        URL.revokeObjectURL(address);
      }
      limiter.node = makeLimiter();
      // Joined only while nothing plays: put in under a sound, its delay would be a step in that sound.
      if (running) {
        limiter.state = "late";
        limiter.why = 'it loaded after "Sit down"';
      } else joinLimiter();
    } catch (e) {
      dropLimiter(`it did not load: ${(e as Error)?.message ?? String(e)}`);
    }
  };

  const buses: Record<Bus, GainLike> = {
    voice: gainNode(1),
    effects: gainNode(1),
    // The levels of `mix` are in each row's own gain (liveLevelOf): a bus sets none.
    beds: gainNode(1),
    radio: gainNode(1),
  };
  for (const b of Object.values(buses)) b.connect(master);
  // The one short room, the same in both players (the manager's call M36, kit/addenda/010): the
  // answer of `roomEars` (src/sound/room.ts) to one sample, one channel for each ear. The browser's
  // scaling of the answer is off (`normalize` false, set before the buffer), the feeds and the return
  // stand at 1: the tail's level is the function's own gain and nothing else (mix.roomTailBelowDryDb).
  // The room is fed ONE channel. Fed two, the browser would play the left side through the left ear's
  // answer only and the right side through the right ear's.
  const ears = roomEars(mix.roomReverbSeconds, audio.sampleRate, mix.roomTailBelowDryDb);
  const tail = audio.createBuffer(2, Math.max(1, ears.left.length), audio.sampleRate);
  tail.getChannelData(0).set(ears.left);
  tail.getChannelData(1).set(ears.right);
  const roomReturn = gainNode(1);
  const makeRoom = () => {
    const node = audio.createConvolver();
    node.channelCount = 1;
    node.channelCountMode = "explicit";
    node.channelInterpretation = "speakers";
    node.normalize = false;
    node.buffer = tail;
    node.connect(roomReturn);
    return node;
  };
  let room = makeRoom();
  roomReturn.connect(master);
  // THE FEED (M36 point 4): a sound is sent to the room BEFORE it is given its place and before it
  // falls with distance, so the tail has no place of its own and a far sound is roomier than a near
  // one. Each sound runs into the feed of its kind; the beds have none and stay dry (010, 3.6).
  // The feed of the table's sounds is turned with them under a voice (M35): see `turnTable`.
  const feeds: Record<Exclude<Bus, "beds">, GainLike> = { voice: gainNode(1), effects: gainNode(1), radio: gainNode(1) };
  for (const feed of Object.values(feeds)) feed.connect(room);
  // Closing the master cannot erase the room tail, lookahead or oversampling
  // history. Swap while suspended, without burning any of the next input.
  const clearFrozenHistory = () => {
    const previous = room;
    previous.disconnect();
    room = makeRoom();
    for (const feed of Object.values(feeds)) {
      feed.disconnect(previous);
      feed.connect(room);
    }
    if (shaper && reachDown) {
      reachDown.disconnect(shaper);
      shaper.disconnect();
      shaper = makeShaper();
    }
    // A late node hasn't joined the graph yet, so has nothing to clear.
    if (limiter.state === "on" && limiter.node) {
      const old = limiter.node;
      master.disconnect(old);
      old.disconnect();
      (old as { port?: { postMessage(message: string): void } }).port?.postMessage("retire");
      try {
        limiter.node = makeLimiter();
      } catch (e) {
        master.connect(afterMaster);
        limiter.node = null;
        dropLimiter(`it did not load: ${(e as Error)?.message ?? String(e)}`);
        return;
      }
      master.connect(limiter.node);
      limiter.node.connect(afterMaster);
    }
  };
  /** M35's turn: the table's sounds and what they send to the room, by one number over one time. */
  const turnTable = (to: number, seconds: number) => {
    ramp(buses.effects.gain, to, seconds);
    ramp(feeds.effects.gain, to, seconds);
  };

  // The stats speak for every frame up to the moment they are asked for: a reading is taken first, so
  // what sounded since the last drawn frame is counted, or, where it is more than the look-back holds
  // (TUNING.guardWatchFrames), is added to `guardUnseenSeconds`. Without it a stretch after the last
  // drawn frame was in neither number (found Dec 5, 2026: the last second of a render of the tools).
  const guardStats = () => {
    if (running) watchGuard();
    const c = counter.counts();
    return { guardHolds: c.holds, guardHeldSeconds: c.heldSeconds, guardDeepestDb: c.deepestDb, guardUnseenSeconds: c.unseenSeconds, guardWatched: watchers.length > 0, limiter: limiter.state, limiterWhy: limiter.why };
  };

  let running = false;
  let clockOpened = false;
  let visit = 0;
  const reach = liveReach();
  const jackets = liveJackets(config);
  // Started here, once everything it reads is made. It never rejects.
  const limiterReady: Promise<void> = loadLimiter();
  let events: readonly SoundEvent[] | null = null;
  let cursor = 0;
  // A return to this night rereads the same rows. Only the exact line that sounded can
  // have a bookmark. null means it has no remaining voice; the next night has fresh rows.
  const spoken = new WeakMap<SoundEvent, number | null>();
  const requestedLines = new WeakSet<SoundEvent>();
  // A return to the same frozen night rereads its log inside the late-start
  // grace. Distinct taps can share both an id and a tick.
  const startedLoose = new WeakSet<SoundEvent>();
  const looseShot = (row: SoundEvent) => row.kind === "sound" && row.key === null && !row.loop;
  // A source scheduled on an externally frozen clock may start and even
  // finish between draws. Record it before losing the voice, including
  // when the clock is suspended again. Equality alone proves no progress.
  const rememberLoose = (v: Voice, now: number) => {
    if (looseShot(v.row) && now > v.startedAt) startedLoose.add(v.row);
  };
  const keyed = new Map<string, Voice>();
  const loose = new Set<Voice>();
  /** Loops, music, lines, and on-demand clips whose file had not arrived when their row came: started as soon as it has. */
  const waiting = new Map<string, SoundEvent>();
  // Only failed physical loops that came back through waiting. The live
  // flame check needs the exact writer row, not a tagged copy of it.
  const physical = new Set([POUR_KEY, FLAME_KEY, "flare.burn", "clip.buzz", "spray.stream", "ext.blast"]);
  let retrying = new WeakSet<SoundEvent>();
  /** B11524 (trial): the loops and pieces of music under a key whose file was GIVEN UP after its asks all failed
   *  ("failed": a failed load, not a file the site says it has not, nor one that does not decode). Counted not
   *  loaded as before. Kept here under their key, and held again only if the loader takes the file up once more
   *  (the page brought back whole: loader.broughtBack); a stop row or a new row under the key ends the keeping. */
  const givenUp = new Map<string, SoundEvent>();
  /** Keeps `row` when it is such a row. */
  const keepGivenUp = (row: SoundEvent) => {
    if (row.key === null || !(row.loop || row.kind === "music")) return;
    if (loader.fileState(row.id, pieceIndexOf(row)) === "failed") givenUp.set(row.key, row);
  };
  /** A held row that waits for more than its file: the night's tick it may start on (see `play`, the tail). */
  const notBefore = new Map<string, number>();
  /**
   * By key: a held line's voice whose stop row at a word's end has come, and the time ON THE AUDIO CLOCK its level
   * begins to fall (see `handle`). The fall itself is already written on the voice's own gain and its source is
   * told its end, so neither waits for a later update of the page; this is kept for the same man's next line.
   */
  const stopLater = new Map<string, { v: Voice; at: number; fade: number; written: object }>();
  // A file hold or a verified continuation of that hold, never an ordinary tail
  // or a late seek. The same script entry can be said again in another exchange.
  let heldSpeech = new WeakMap<SoundEvent, { raised: number; moment: string; end: number }>();
  const deferredReply = new WeakSet<Voice>();
  const speech = (row: SoundEvent, world: Readonly<World>) => {
    const man = speakerOfLine(row);
    if (!man || row.offsetTicks || row.rate !== 1 || row.gain <= 0) return;
    return world.talk?.speaking?.find(l => l.lineId === row.id && l.startTick === row.tick &&
      l.speaker === man && l.what === "line" && !l.notLoaded && l.cutTick === null);
  };
  // Only adjacent, originally separate spoken turns of one performance. The
  // predecessor must actually be sounding, not merely scheduled or waiting.
  const predecessor = (row: SoundEvent, world: Readonly<World>, now: number, same: boolean) => {
    const next = speech(row, world);
    if (!next?.momentId || next.setOffTick === undefined) return;
    const m = MOMENT.get(next.momentId);
    if (m?.play !== "sequence") return;
    const i = m.entries.findIndex(e => e.id === row.id && e.speaker === next.speaker);
    if (i < 1 || m.entries[i].kind !== "line" || ["cuts in", "under the line"].includes(m.entries[i].lands)) return;
    const prior = m.entries[i - 1];
    if (prior.kind !== "line" || (prior.speaker === next.speaker) !== same) return;
    const key = "line:" + prior.speaker, v = keyed.get(key);
    if (!v || v.row.id !== prior.id || v.behindTicks <= 0 || v.into !== 0 || v.startedAt > now ||
        v.endsAt <= now || stopLater.get(key)?.v === v) return;
    const held = heldSpeech.get(v.row);
    if (!held || held.raised !== next.setOffTick || held.moment !== m.id || held.end > row.tick) return;
    const a = loader.lineTiming?.(v.row.id), b = loader.lineTiming?.(row.id);
    if (!a?.passed || !b?.passed || !a.words.length || !b.words.length) return;
    const last = a.words[a.words.length - 1].end, first = b.words[0].start;
    if (!(last <= v.endsAt - v.startedAt + 1e-9 && first >= 0 &&
          last <= (row.tick - v.row.tick) / clock.tickHz + first)) return;
    return { a, b, last, first, place: now - v.startedAt, identity: { ...held, end: next.endTick } };
  };
  // The next file can begin under the last word if its own first word still
  // clears it. Recheck the audio clock at actual start, after any file wait.
  const replyTicks = (row: SoundEvent, world: Readonly<World>, now: number, duration: number, old?: Voice) => {
    const link = predecessor(row, world, now, false);
    if (!link) return 0;
    const { a, b, last, first, place, identity } = link;
    // A grouped draw may not yet have swept this speaker's expired first turn.
    if (old) {
      const prior = heldSpeech.get(old.row);
      if (!prior || prior.raised !== identity.raised || prior.moment !== identity.moment) return 0;
    }
    if (!(first < duration && last > place + first)) return 0;
    if (!a.words.some(x => b.words.some(y => x.start < place + y.end && x.end > place + y.start))) return 0;
    const wait = Math.ceil((last - place - first) * clock.tickHz - 1e-6);
    if (wait > 0) heldSpeech.set(row, identity);
    return wait;
  };
  /** The rows of the talk whose later lines have been asked for: the row, and the night's tick of the last asking. */
  const rowAsked = new Map<string, number>();
  /**
   * While a line of a row is speaking, the row's later lines are asked of the loader: at once when the line is
   * first seen, and again once a second, so the want (WANTED_HOLD_SECONDS in the loader) stays fresh while the
   * row is said and lapses by itself after its last line.
   */
  const askRows = (world: Readonly<World>) => {
    const talk = world.talk;
    if (!talk) return;
    for (const line of [...(talk.started ?? []), ...(talk.speaking ?? [])]) {
      if (!line.momentId || line.cutTick !== null || line.endTick <= world.tick) continue;
      const name = `${line.momentId} ${line.lineId}`;
      const asked = rowAsked.get(name);
      if (asked !== undefined && world.tick >= asked && world.tick - asked < clock.tickHz) continue;
      rowAsked.set(name, world.tick);
      const ids = laterLinesOfRow(line.momentId, line.lineId);
      if (ids.length) loader.want(ids);
    }
    if (rowAsked.size > 64) for (const [name, asked] of rowAsked) if (world.tick < asked || world.tick - asked > 2 * clock.tickHz) rowAsked.delete(name);
  };
  const ON_DEMAND_PREFIX = "__ondemand:";
  // The shop logs a one-shot even when the load has no file. Only a listed
  // cassette gets this private key. Keep the one-shot demand deadline and
  // sample-zero start; unlike a loop it must never resume on a later visit.
  const loadKey = ON_DEMAND_PREFIX + "boombox.load";
  const readLoads = new WeakSet<SoundEvent>();
  const doorLoad = (r: SoundEvent) => r.id === "tape.load" && r.kind === "sound" &&
    r.action === "play" && r.key === null && !r.loop;
  const retiresLoad = (load: SoundEvent, r: SoundEvent) =>
    isDeckMusic(r, config.music.tape.id) && (r.action === "stop" ? r.source === load.source :
      r.action === "play" && r.source !== load.source);
  let demandSeq = 0;
  const pieceIndexOf = (row: SoundEvent): number => {
    const pieces = loader.pieces(row.id);
    return pieces.length ? ((row.take % pieces.length) + pieces.length) % pieces.length : 0;
  };
  const counts = { started: 0, notLoaded: 0, late: 0, unknown: 0, noLevel: 0, heldByPeak: 0, heldUnheard: 0 };
  let ducked = false;
  // Remember the current segment even when no deck is playing. Play during either ramp
  // joins it where it stands, without restarting the turn or touching the speaker bus.
  let tapeTurn: Ramp = { from: 1, to: 1, start: 0, end: 0 };
  const turnTape = (down: boolean) => {
    const now = audio.currentTime;
    const to = down ? db(-TUNING.tapeUnderVoiceDb) : 1;
    tapeTurn = { from: atTime(tapeTurn, now), to, start: now, end: now + TUNING.duckSeconds };
    const node = keyed.get("boombox.tape")?.tapeGain;
    if (node) ramp(node.gain, to, TUNING.duckSeconds, now);
  };
  /** B8650: the sounds that stand further down under a voice go down, and come back, with the table's turn. */
  const turnFurther = (down: boolean, seconds: number) => {
    for (const v of [...keyed.values(), ...loose]) if (v.under) ramp(v.under.gain, down ? db(-v.furtherDb) : 1, seconds);
  };
  const skipped: SkippedRow[] = [];
  const lateRows: LateRow[] = [];
  /** Counts a row late, and keeps the first few to name them. Nothing that plays reads it. */
  const countLate = (row: SoundEvent, why: LateRow["why"], intoSeconds: number, fileSeconds: number | null) => {
    counts.late++;
    if (lateRows.length < TUNING.skippedKept) lateRows.push({ id: row.id, key: row.key, tick: row.tick, why, intoSeconds, fileSeconds });
  };
  const unheardRows: UnheardRow[] = [];
  /**
   * Counts a held line whose wait is ended by `by` (its stop row, or the next row under its key) with nothing of
   * it started (B12374: it was in no count, so a record of the night said nothing of it). Nothing that plays
   * reads it. A row that is only changed while it waits (the same row, held again) is not counted.
   */
  const countUnheard = (held: SoundEvent | undefined, by: SoundEvent, why: UnheardRow["why"]) => {
    if (!held || held.kind !== "line" || (by.action === "play" && held.id === by.id && held.tick === by.tick)) return;
    counts.heldUnheard++;
    if (unheardRows.length < TUNING.skippedKept) unheardRows.push({ id: held.id, key: held.key, tick: held.tick, why, waitedTicks: Math.max(0, by.tick - held.tick) });
  };
  /** Counts a row skipped for a file not loaded, and keeps the first few to name them in the stats line. */
  const skip = (row: SoundEvent) => {
    counts.notLoaded++;
    if (skipped.length >= TUNING.skippedKept) return;
    const pieces = loader.pieces(row.id);
    const piece = pieces.length ? ((row.take % pieces.length) + pieces.length) % pieces.length : 0;
    skipped.push({ id: row.id, tick: row.tick, piece, file: loader.fileState(row.id, piece) });
  };

  const place = (p: PannerLike, at: Vec3) => {
    if (p.positionX && p.positionY && p.positionZ) {
      set(p.positionX, at[0]);
      set(p.positionY, at[1]);
      set(p.positionZ, at[2]);
    } else p.setPosition?.(at[0], at[1], at[2]);
  };

  const pieceOf = (row: SoundEvent): { buffer: BufferLike; loop: { start: number; end: number } | null; listed: LevelPiece } | "unknown" | "not loaded" => {
    const pieces = loader.pieces(row.id);
    if (!pieces.length) return "unknown";
    const n = ((row.take % pieces.length) + pieces.length) % pieces.length;
    // A stale ordinary item must not redirect a different speaker to a
    // private content stem, including when its held decode finally arrives.
    const stem = /^voice\/(F1\.\d\d)\.[a-f0-9]{64}$/.exec(pieces[n].file);
    if (stem && stem[1] !== row.id) return "unknown";
    const buffer = loader.buffer(row.id, n);
    return buffer ? { buffer, loop: pieces[n].loop, listed: pieces[n] } : "not loaded";
  };

  // The shop can place the speaker on a bought thing. Its keys, not its source,
  // distinguish the cassette from the radio and from the buttons and door.
  const cassette = (r: SoundEvent) =>
    isDeckMusic(r, config.music.tape.id) ||
    (r.key === "boombox.hiss" && r.kind === "sound" && r.loop && r.id === speakerNoise.hiss);
  const radioNoise = (r: SoundEvent) => r.kind === "sound" && r.loop && r.key === speakerNoise.static && r.id === speakerNoise.static;
  const deferredTape = new WeakSet<Voice>();
  let cassetteGate = new WeakMap<SoundEvent, { until: number; ticks: number }>();
  const end = (v: Voice, fadeSeconds: number) => {
    v.gesture?.release?.();
    const now = audio.currentTime;
    // A voice whose start is still to come on the audio clock (`begin`, a start put off to a held word's end) has
    // sounded nothing: it is taken back whole, with no fade, and never sounds.
    if (v.startedAt > now + 1e-9 || (deferredTape.has(v) && v.startedAt >= now - 1e-9)) {
      if (deferredTape.has(v)) ramp(v.gain.gain, 0, 0);
      else set(v.gain.gain, 0);
      try {
        v.source.stop(now);
      } catch {
        // It had ended already.
      }
      v.endsAt = now;
      if (v.row.key !== null && keyed.get(v.row.key) === v) keyed.delete(v.row.key);
      loose.add(v);
      return;
    }
    ramp(v.gain.gain, 0, fadeSeconds);
    try {
      v.source.stop(now + fadeSeconds);
    } catch {
      // It had ended already.
    }
    v.endsAt = now + fadeSeconds;
    // Blast and pour transfer by SET; spray hands off by STOP then PLAY.
    // Each outgoing fade stays at its own last drawn position.
    const row = v.row;
    if (row.kind === "sound" && row.loop && row.key === row.id && v.moves &&
        (((row.id === "ext.blast" || row.id === "spray.stream") && /^thing:bought\.[1-9]\d*$/.test(v.moves)) ||
         (row.id === POUR_KEY && v.moves.startsWith("thing:") && v.moves.length > 6))) v.moves = null;
    if (v.row.key !== null && keyed.get(v.row.key) === v) keyed.delete(v.row.key);
    loose.add(v);
  };
  /**
   * Ends a voice from `at` on the audio clock, a time still to come: its level stands until then and falls over
   * the fade, and its source ends with the fall. All of it is written now, on the sound's own clock, so it comes
   * about at that place in the file whether or not the page is updated in between (a long frame, a page that
   * stands still), and no sooner where the audio clock itself stands (a suspended context). The voice keeps its
   * key until then (`letGo`). A later `ramp` or `end` of the same voice takes this back (it cancels what is
   * written from its own moment on, and a source's last `stop` is the one that holds).
   */
  const endAt = (v: Voice, fadeSeconds: number, at: number, again = false) => {
    const p = v.gain.gain;
    const from = standing(p, at);
    // An earlier fall written ahead for this voice (a second marked row, an earlier end) is taken back first.
    if (again) p.cancelScheduledValues(at);
    p.setValueAtTime(from, at);
    if (fadeSeconds > 0) p.linearRampToValueAtTime(0, at + fadeSeconds);
    else p.setValueAtTime(0, at);
    const written = { from, to: 0, start: at, end: at + Math.max(0, fadeSeconds) };
    lines.set(p, written);
    try {
      v.source.stop(at + fadeSeconds);
    } catch {
      // It had ended already.
    }
    v.endsAt = at + fadeSeconds;
    return written;
  };
  /**
   * A voice whose fall was written ahead (`endAt`) and has begun: it gives up its key, as `end` does. Where
   * something else has written the voice's level since (a gain row for its key: `ramp` takes the fall back), the
   * voice is ended here and now instead, as it was before the fall was written ahead.
   */
  const letGo = (s: { v: Voice; fade: number; written: object }) => {
    const v = s.v;
    if (lines.get(v.gain.gain) !== s.written) {
      end(v, s.fade);
      return;
    }
    if (v.row.key !== null && keyed.get(v.row.key) === v) keyed.delete(v.row.key);
    loose.add(v);
  };
  const drop = (v: Voice) => {
    if (v.gesture) v.source.onended = null;
    v.gesture?.release?.();
    rememberLoose(v, audio.currentTime);
    loose.delete(v);
    if (v.row.key !== null && keyed.get(v.row.key) === v) keyed.delete(v.row.key);
    for (const n of [v.source, ...v.nodes]) n.disconnect();
    // A piece of music is long: its decoded sound is let go when it has ended.
    // A withdrawn Play may already have a replacement using this very buffer.
    const replacement = v.row.key === "boombox.tape" ? keyed.get(v.row.key) : undefined;
    if (v.row.kind === "music" && !(replacement && cassette(v.row) && replacement.source.buffer === v.source.buffer)) loader.release(v.row.id);
  };

  // M57: the cassette can interrupt either the open radio gap or its already
  // unkeyed fall. Start the handoff even if neither file has decoded. The
  // second row, a later stop and a repeated Play must never extend this fall.
  const interruptStatic = () => {
    const now = audio.currentTime;
    const open = keyed.get(speakerNoise.static);
    if (open && radioNoise(open.row)) end(open, TUNING.stopFadeSeconds);
    for (const v of loose) {
      if (radioNoise(v.row) &&
          v.endsAt > now + TUNING.stopFadeSeconds + 1e-9 && standing(v.gain.gain, now) > 0)
        end(v, TUNING.stopFadeSeconds);
    }
  };

  // B14721: the frame that crosses into a song can be a fraction of a tick early
  // on the audio clock. Keep the static's actual fall (including the stop floor).
  // Only consult live tails: a replayed gap started and stopped in the same draw
  // has zero gain; a dropped or abandoned voice has already left this set.
  const radioStart = (row: SoundEvent, now: number) => {
    const tape = cassette(row);
    if (!tape && (row.kind !== "music" || row.loop || row.key !== "radio" || row.source !== "radio")) return now;
    let at = now;
    for (const v of loose) {
      if (v.row.id === speakerNoise.static && v.row.key === speakerNoise.static && (!tape || radioNoise(v.row)) &&
          v.endsAt > at + 1e-9 && standing(v.gain.gain, now) > 0) at = v.endsAt;
    }
    return at;
  };

  /**
   * Starts a row. `lateTicks`: how far the night is past the row's own tick. `fromFirstSample` (THE TRIAL of the
   * lead's B3745 (2), Dec 8, 2026; on the sound's branch alone until he rules): a LINE that was held for its
   * decode starts at its row's own first sample when the decode lands, and runs behind the night by the hold, so
   * that no sound of its head is lost (tests/livesound.heldlines.test.ts). The night does not move: the mouth, the
   * caption and every row stay on the night's ticks, and a stop row or the same man's next line ends the voice
   * on the night's tick. A line whose decode lands after the night is past its file's end is not started, as before.
   */
  const begin = (row: SoundEvent, world: Readonly<World>, lateTicks: number, fromFirstSample = false, notBeforeAudio?: number, fans?: DrawnFans): boolean => {
    const found = pieceOf(row);
    if (found === "unknown") {
      counts.unknown++;
      return true;
    }
    if (found === "not loaded") return false;
    const { buffer, loop, listed } = found;
    const bus = busOf(row);
    const answer = liveLevelOf(row, listed, mix);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    set(source.playbackRate, row.rate);
    // The whole level of the row's class, by the one rule (src/sound/levels.ts).
    const level = db(answer.gainDb);
    const gain = gainNode(0);
    const nodes: NodeLike[] = [gain];
    source.connect(gain);
    let out: NodeLike = gain;
    if (bus === "radio") {
      // One small speaker: one channel and a narrow band. The tape's band is wider.
      const [low, high] = bandOf(row) as readonly [number, number];
      gain.channelCount = 1;
      gain.channelCountMode = "explicit";
      gain.channelInterpretation = "speakers";
      const highpass = audio.createBiquadFilter();
      highpass.type = "highpass";
      set(highpass.frequency, low);
      const lowpass = audio.createBiquadFilter();
      lowpass.type = "lowpass";
      set(lowpass.frequency, high);
      out.connect(highpass);
      highpass.connect(lowpass);
      out = lowpass;
      nodes.push(highpass, lowpass);
    }
    // Post-band and before the split: HRTF and room hear the same dip. No effect on tape.hiss.
    let tapeGain: GainLike | null = null;
    if (isDeckMusic(row, config.music.tape.id)) {
      const now = audio.currentTime;
      tapeGain = gainNode(atTime(tapeTurn, now));
      if (now < tapeTurn.end) ramp(tapeGain.gain, tapeTurn.to, tapeTurn.end - now, now);
      out.connect(tapeGain);
      out = tapeGain;
      nodes.push(tapeGain);
    }
    // B8650: a plain sound with a number in TUNING.duckFurtherDb stands that many dB further down than the table's
    // other sounds while a voice sounds. One more gain of its own, after the row's gain and before the feed and the
    // place, so its sound and what it sends to the room go down alike. With no voice sounding it stands at 1.
    const furtherDb = bus === "effects" ? furtherUnderVoiceDb(row, BED_IDS, TUNING.duckFurtherDb) : 0;
    let under: GainLike | null = null;
    if (furtherDb > 0) {
      under = gainNode(ducked ? db(-furtherDb) : 1);
      out.connect(under);
      out = under;
      nodes.push(under);
    }
    // The feed to the room leaves here: after the row's own gain (and the speaker's band), before the place.
    const unplaced = out;
    let panner: PannerLike | null = null;
    if (row.at) {
      panner = audio.createPanner();
      panner.panningModel = "HRTF";
      // One bottle mouth. The stereo recording can pull a right-hand pour
      // left even at a stationary panner. Fold only its dry input; the
      // separate room feed above still receives the original channels.
      if (row.id === POUR_KEY && row.kind === "sound" && row.loop && row.key === POUR_KEY) {
        Object.assign(panner, { channelCount: 1, channelCountMode: "explicit", channelInterpretation: "speakers" });
      }
      panner.distanceModel = "inverse";
      panner.refDistance = TUNING.pannerRefDistanceM;
      // Only a plain sound falls with its distance; a row with no listed loudness plays as before M31.
      panner.rolloffFactor = fallsWithDistance(answer.class) || answer.missing === "lufs" ? TUNING.pannerRolloff : 0;
      const sleeve = brushPlace(row);
      if (sleeve) place(panner, sleeve);
      else if (row.id === "money.jacket" && audio.state === "running") place(panner, jackets.origin(row, world) ?? row.at);
      else place(panner, fans?.get(row) ?? cardFanPlace(row) ?? lineMouth(row, world) ?? row.at);
      out.connect(panner);
      out = panner;
      nodes.push(panner);
    }
    out.connect(buses[bus]);
    if (bus !== "beds") unplaced.connect(feeds[bus]);

    const now = audio.currentTime;
    // The place in the file the night has come to, and the place the row starts at.
    // Seek by exactly the pending radio wait; neither its file end nor its next gap moves.
    const radioAt = radioStart(row, now);
    // The radio seeks into its scheduled song. Play starts a fresh cassette:
    // defer the source and its rise, never spend that wait from the file head.
    const gate = cassetteGate.get(row);
    // Only a fresh Play decoded within its own fall can still take sample zero.
    // Historical rows and a frozen audio clock past the tick budget stay late.
    const inGate = gate && now <= gate.until + 1e-9 && lateTicks <= gate.ticks + 1e-6;
    const behind = ((row.offsetTicks + (inGate ? 0 : lateTicks)) / clock.tickHz + (cassette(row) ? 0 : radioAt - now)) * row.rate;
    const bookmark = spoken.get(row);
    const into = bookmark != null ? Math.max(bookmark, behind)
      : fromFirstSample && !row.loop ? (row.offsetTicks / clock.tickHz) * row.rate : behind;
    let offset = into;
    let endsAt = Infinity;
    if (row.loop) {
      source.loop = true;
      // The length of a loop is read from the decoded sound, never from the source's length (pipeline/format).
      const from = loop ? Math.min(loop.start, buffer.duration) : 0;
      const to = loop ? Math.min(loop.end, buffer.duration) : buffer.duration;
      source.loopStart = from;
      source.loopEnd = loop ? to : 0;
      offset = from + (to > from ? into % (to - from) : 0);
    } else {
      // A siren can arrive here after a file wait as well as a late draw.
      // Never seek into decoder padding after the listed pass has ended.
      const passSeconds = streetSiren(row) ? loader.pieces(row.id)[pieceIndexOf(row)]?.seconds ?? 0 : 0;
      const end = passSeconds > 0 ? Math.min(passSeconds, buffer.duration) : buffer.duration;
      if (Math.max(behind, into) >= end) {
        for (const n of [source, ...nodes]) n.disconnect();
        countLate(row, "past the file's end", Math.max(behind, into), buffer.duration);
        return true;
      }
      endsAt = radioAt + (buffer.duration - into) / Math.max(row.rate, 1e-6);
    }
    // A START PUT OFF ON THE AUDIO CLOCK (the lead's B11240, the playback layer alone). The same man's held line
    // before this one is to end at a word's end that the SOUND has not come to yet, though this line's tick has
    // come (the audio clock stood, or runs a part of a tick behind the night). The line is started now, for that
    // moment on the audio clock: the held voice says its word out, and this one starts as its level begins to
    // fall, whenever the sound's clock gets there. Nothing of the night waits on it. This applies only
    // to a line from its own first sample; the radio gap above is independent.
    const before0 = row.key !== null ? keyed.get(row.key) : undefined;
    const cut0 = row.key !== null ? stopLater.get(row.key) : undefined;
    const putOff = notBeforeAudio !== undefined && !row.loop && into === 0 && before0 !== undefined && cut0 !== undefined && cut0.v === before0 && (notBeforeAudio - now) * clock.tickHz > 1e-6;
    const reply = row.kind === "line" && (!before0 || before0.endsAt <= now) && into === 0 && bookmark === undefined
      ? replyTicks(row, world, now, buffer.duration, before0) : 0;
    // The same-key tail can also land on the very draw that retires the
    // old file. Sweep that expired chain member instead of stopping it again.
    if (before0 && before0.endsAt <= now && !putOff) {
      const old = heldSpeech.get(before0.row), next = heldSpeech.get(row);
      if (old && next && old.raised === next.raised && old.moment === next.moment) drop(before0);
    }
    const startAt = putOff ? notBeforeAudio : radioAt + reply / clock.tickHz;
    if (putOff || reply) endsAt = startAt + buffer.duration / Math.max(row.rate, 1e-6);
    // A sound that starts inside its file comes in over a short fade, so that it does not start on a step.
    // A loop comes in over no less than the least fade (the lead's B3593 (2)): three of the shop's five loop files
    // are over -40 dBFS at the sample a loop starts on, and their rows ask for no rise. A longer rise in a row
    // stands as written; a row that is no loop is as before.
    const fade = row.loop ? Math.max(row.fadeTicks / clock.tickHz, TUNING.stopFadeSeconds) : row.fadeTicks > 0 ? row.fadeTicks / clock.tickHz : into > 0 ? TUNING.stopFadeSeconds : 0;
    ramp(gain.gain, row.gain * level, fade, radioAt > now ? radioAt : undefined);
    source.start(startAt, offset);
    if (looseShot(row) && audio.state === "running" && startAt <= now)
      startedLoose.add(row);
    if (row.kind === "line" && !row.loop && row.key !== null) spoken.set(row, null);
    const voice: Voice = { row, source, gain, panner, nodes, level, bus, endsAt, moves: movingSource(row.source), behindTicks: bookmark == null && fromFirstSample && !row.loop ? lateTicks + (putOff ? Math.ceil((startAt - now) * clock.tickHz - 1e-6) : 0) : 0, startedAt: startAt, into: offset, under, furtherDb, tapeGain };
    if (reply) {
      voice.behindTicks += reply;
      deferredReply.add(voice);
    }
    if (cassette(row) && startAt > now) deferredTape.add(voice);
    if (row.key !== null) {
      const before = keyed.get(row.key);
      // A key names one playing sound: what sounded under it ends as the new one starts. Where the new one's
      // start is put off to the held voice's own fall, that fall is written already: the voice gives up its key.
      if (before && putOff && cut0) {
        stopLater.delete(row.key);
        letGo(cut0);
      } else if (before) end(before, TUNING.stopFadeSeconds);
      keyed.set(row.key, voice);
    } else loose.add(voice);
    counts.started++;
    if (answer.missing === "lufs") counts.noLevel++;
    if (answer.heldByPeakDb > 0) counts.heldByPeak++;
    return true;
  };

  const canCome = (row: SoundEvent): boolean => {
    const pieces = loader.pieces(row.id);
    const state = loader.fileState(row.id, pieces.length ? ((row.take % pieces.length) + pieces.length) % pieces.length : 0);
    return state === "waiting" || state === "fetched";
  };

  const play = (row: SoundEvent, world: Readonly<World>, fans?: DrawnFans) => {
    const worldTick = world.tick;
    if (startedLoose.has(row)) return;
    if (row.key !== null) givenUp.delete(row.key);
    // An unsounded reply still yields to a newer turn, even a silent one. It has
    // no tail to protect. After its start the normal same-speaker rules apply.
    if (row.kind === "line" && row.key && !row.loop) {
      const old = keyed.get(row.key);
      if (old && deferredReply.has(old) && old.startedAt > audio.currentTime + 1e-9 && old.row.tick < row.tick)
        end(old, 0);
    }
    // B2264 (2)-(3): A line the talk started silent is stamped on the row itself; pass it over and count it via skip(row) without re-asking or holding it in waiting.
    if (row.kind === "line" && row.silent) {
      // The new caption takes his turn even in silence. An earlier line still waiting
      // must not start under it; leave a voice that already started alone.
      if (!row.loop && row.key?.startsWith("line:")) {
        const older = waiting.get(row.key);
        if (older?.kind === "line" && !older.loop && older.key === row.key && older.tick < row.tick) {
          countUnheard(older, row, "another row took its key");
          waiting.delete(row.key);
          notBefore.delete(row.key);
        }
      }
      skip(row);
      return;
    }
    // A row is written during its own tick and read after it: one tick old is on time.
    const lateTicks = Math.max(0, worldTick - row.tick - 1);
    const bookmark = spoken.get(row);
    if (bookmark === null) return;
    // Never round away elapsed ticks on a return, even within the first-frame grace.
    const late = bookmark !== undefined || lateTicks / clock.tickHz > TUNING.lateSeconds;
    const long = row.loop || row.kind === "music" || row.kind === "line";
    // Only a new spoken row can revive a failed decode. In particular
    // canCome stays false for the previous wait and for pageshow recovery.
    let retryLine = false;
    if (row.kind === "line" && row.key !== null && !row.loop) {
      if (loader.canRetryLine?.(row.id, pieceIndexOf(row))) {
        if (requestedLines.has(row) || row.take !== pieceIndexOf(row)) return;
        for (let i = cursor + 1; i < world.sound.events.length; i++) {
          const next = world.sound.events[i];
          if (next.key === row.key && (next.action === "stop" || next.action === "play")) return;
        }
        const seconds = loader.pieces(row.id)[row.take]?.seconds;
        if (!seconds || ((row.offsetTicks + lateTicks) / clock.tickHz) * row.rate >= seconds) return;
        retryLine = true;
      }
      requestedLines.add(row);
    }
    // Join a moving siren in progress: the table is still waiting for it to pass.
    if (late && !long && !streetSiren(row)) {
      countLate(row, "came too late", ((row.offsetTicks + lateTicks) / clock.tickHz) * row.rate, null);
      return;
    }
    // THE TAIL (the lead's B3771 (3), on the trial of B3745 (2)): a line that was held runs behind the night
    // by its hold, and the same man's next line, started on the night's tick, would end it that much before
    // its own end. So the next line waits by that lag, and no longer than what is left of the held line; it
    // then starts at its own first sample and runs behind in its turn, until a gap in the man's talk takes
    // the lag up. The night does not move. A third row under the key that comes while this one waits takes
    // its place, as with any held row, and a stop row ends the wait.
    if (row.key !== null && notBefore.has(row.key)) {
      countUnheard(waiting.get(row.key), row, "another row took its key");
      waiting.delete(row.key);
      notBefore.delete(row.key);
    }
    if (row.kind === "line" && row.key !== null && !row.loop) {
      const before = keyed.get(row.key);
      if (before && before.behindTicks > 0 && before.row.kind === "line") {
        let wait = Math.min(before.behindTicks, Math.ceil((before.endsAt - audio.currentTime) * clock.tickHz - 1e-6));
        // The held line's cut at a word's end is still to come (`stopLater`, see `handle`): its level begins to
        // fall at that time on the audio clock, so the next line waits no longer than that, however long after
        // the stop row its own row comes. Where that time is now or past (the page stood still past it), the
        // fall has begun by itself: the voice gives up its key and the next line starts beside the ramp alone.
        // The wait itself is counted in the night's ticks, as every voice's start is. Where the audio clock stands
        // meanwhile (a suspended context), the next line starts on its tick all the same and ends the held voice
        // where it stands (`begin`: a key names one playing sound), which takes the written fall back.
        const cut = stopLater.get(row.key);
        if (cut && cut.v === before) {
          wait = Math.min(wait, Math.ceil((cut.at - audio.currentTime) * clock.tickHz - 1e-6));
          if (wait <= 0) {
            stopLater.delete(row.key);
            letGo(cut);
          }
        }
        if (wait > 0) {
          // Keep the existing tail wait exactly as written. Remember its cause
          // while the live speaking slice still identifies the incoming row.
          const link = !late && predecessor(row, world, audio.currentTime, true);
          if (link) heldSpeech.set(row, link.identity);
          countUnheard(waiting.get(row.key), row, "another row took its key");
          waiting.set(row.key, row);
          notBefore.set(row.key, worldTick + wait);
          loader.want([row.id]);
          void loader.demand?.(row.id, pieceIndexOf(row));
          return;
        }
      }
    }
    if (begin(row, world, late ? lateTicks : 0, false, undefined, fans)) {
      // AN OLDER HELD LINE DOES NOT START OVER THE NEWER ONE (the lead's B12376, Dec 19, 2026). A line still held
      // for its file under this key, while this row has just started a voice under the key, is let go and counted
      // late. The talk writes no stop row for a line that ran to its end on the night (src/sound/system.ts), and
      // the same man's next line can start on that very tick: a held line whose file landed then was still a
      // part of a tick short of its own end, started at its first sample and ended the newer voice
      // (tests/talk.heldolder.test.ts; one tick wide, where the line's length is a little over a whole tick).
      // Later than that it was counted late already (`begin`, "past the file's end"). The same key only; nothing
      // of the newer voice is changed; a row that started nothing (an id not on the list) lets nothing go.
      if (row.key !== null && keyed.get(row.key)?.row === row) {
        const older = waiting.get(row.key);
        if (older && cassette(older) && cassette(row)) waiting.delete(row.key);
        if (older && older.kind === "line" && !older.loop && !(older.id === row.id && older.tick === row.tick)) {
          waiting.delete(row.key);
          notBefore.delete(row.key);
          countLate(older, "the same man's next line had started", ((older.offsetTicks + Math.max(0, worldTick - older.tick - 1)) / clock.tickHz) * older.rate, null);
        }
      }
      return;
    }
    // PAST ITS OWN END, AND NOT HERE (the lead's B9252, Dec 16, 2026: leaving and returning). Its file is not decoded,
    // and by the length the list gives it the night is already at or past its end: nothing of it can sound. It is
    // counted as `begin` counts it when the file is here, and it is not held and its file is not asked for. Seen
    // where the player left a night and came back: the log is read again from its first row, and before this every
    // piece of music that had ended (283 s of it) and every line said before were fetched or decoded again in that
    // one frame, to play nothing (tests/livesound.return.test.ts). A loop has no end and is held as before.
    if (!row.loop) {
      const seconds = loader.pieces(row.id)[pieceIndexOf(row)]?.seconds ?? 0;
      const behind = ((row.offsetTicks + (late ? lateTicks : 0)) / clock.tickHz) * row.rate;
      if (seconds > 0 && behind >= seconds) {
        countLate(row, "past the file's end", behind, null);
        return;
      }
    }
    // A loop, a piece of music or a line whose file is on its way, or is fetched and not decoded, is
    // held and started when it is here: a loop or a piece of music at the place in the file the night has
    // come to by then; a line at its own first sample (the trial of B3745 (2), see `begin`).
    if (row.key !== null && (long || typeof loader.demand === "function") && (retryLine || canCome(row))) {
      // Held under its own key, so that its stop row and its change rows reach it while it waits. A sound
      // under a key that is no loop (the shop's blast, as its row is written) is held so too: held under a
      // name of the player's own it would start after its stop row (tests/livesound.demand, seen red).
      countUnheard(waiting.get(row.key), row, "another row took its key");
      waiting.set(row.key, row);
      if (row.kind === "line" && !late) {
        const l = speech(row, world);
        if (l?.momentId && l.setOffTick !== undefined)
          heldSpeech.set(row, { raised: l.setOffTick, moment: l.momentId, end: l.endTick });
      }
      if (long) loader.want([row.id]);
      void loader.demand?.(row.id, pieceIndexOf(row));
    } else if (canCome(row) && typeof loader.demand === "function") {
      // B2946 (2): A clip asked for before it is decoded is decoded at once on demand and heard when ready.
      const piece = pieceIndexOf(row);
      waiting.set(`${ON_DEMAND_PREFIX}${row.tick}:${row.id}:${piece}:${++demandSeq}`, row);
      void loader.demand(row.id, piece);
    } else {
      skip(row);
      keepGivenUp(row);
    }
  };

  // Sal's slide is logged one tick before the table creates the order. Bind
  // while reading that row, not when its buffer arrives: another serve may
  // then be in progress. Copy the identity, not the shop's reused record.
  const deliveries = new WeakMap<SoundEvent, { uid: string; item: string; since: number }>();
  const flights = new WeakMap<SoundEvent, NonNullable<ReturnType<typeof bindFlight>>>();
  const followDelivery = (row: SoundEvent, world: Readonly<World>, panner: PannerLike) => {
    const order = deliveries.get(row);
    if (!order) return;
    const { uid, item, since } = order;
    const { serve, bought } = world.shop;
    const active = serve?.phase === "sliding" && serve.uid === uid && serve.item === item && serve.since === since;
    // The table reads the shop one tick behind. Allow the final pose on
    // arrival, never a later movement of the same purchase.
    const arriving = !serve && bought.some(b => b.uid === uid && b.item === item &&
      (b.tick === world.tick || b.tick === world.tick - 1));
    if (!world.game.over && !world.game.view?.nightOver && (active || arriving)) {
      if (world.tick === since) return; // still at Sal; no speculative position
      const t = world.things.list.find(t => t.id === uid);
      if (t && t.data.bought === uid && t.data.item === item && t.data.pathT0 === since &&
          t.heldBy === null && t.where !== "away" && t.p.every(Number.isFinite)) {
        if (t.data.path === true) {
          place(panner, t.p);
          return;
        }
        if (arriving && t.where === "table") place(panner, t.p);
      }
    }
    deliveries.delete(row);
  };

  const handle = (row: SoundEvent, world: Readonly<World>, continued: boolean, fans?: DrawnFans, reader?: LiveGestures): void => {
    // Play from open logs button, load, hiss, music in that order. The music
    // stop is authoritative for Stop, Eject and transfer to another machine;
    // neither an idle deck's click nor a gag's hiss-only stop is a transport cut.
    if (row.key === "boombox.tape" || doorLoad(row)) {
      const incoming = doorLoad(row) && loader.pieces(row.id).length > 0;
      if (incoming) {
        if (readLoads.has(row)) return;
        readLoads.add(row);
      }
      const previous = keyed.get(loadKey);
      if (previous && previous.endsAt <= audio.currentTime) drop(previous);
      const active = keyed.get(loadKey)?.row ?? waiting.get(loadKey);
      if (active && (incoming || retiresLoad(active, row))) {
        // Use the ordinary keyed stop, including its wait cancellation and fade.
        handle({ ...active, tick: row.tick, action: "stop", fadeTicks: row.fadeTicks }, world, continued);
      }
      if (incoming) {
        // Stop and Play may both precede this draw. Do not start a stale
        // attack just to fade it, or request its file on a return to the seat.
        if (world.tick - row.tick - 1 <= TUNING.lateSeconds * clock.tickHz) {
          const log = world.sound.events;
          for (let i = cursor + 1; i < log.length; i++) {
            if (doorLoad(log[i]) || retiresLoad(row, log[i])) return;
          }
        }
        return play({ ...row, key: loadKey }, world, fans);
      }
    }
    // The private offer goes straight to begin(), never through a log.
    // No replayed play, stop or set may claim that key or its recording.
    if (row.key?.startsWith("gesture:")) {
      // Explicit placement detaches tracking only. Keep the owner, stop
      // callback, gain, rate and natural expiry of the approved source.
      const v = keyed.get(row.key), g = v?.gesture;
      if (v?.panner && g && g.reader === reader && !g.fixed && v.row === g.row && v.endsAt > audio.currentTime &&
          row.action === "set" && row.kind === "line" && row.id === v.row.id && row.tick === world.tick - 1 &&
          row.tick > v.row.tick && row.source === null && finiteMouth(row.at) && !row.loop && !row.silent &&
          !row.atWord && row.gain === v.row.gain && row.rate === v.row.rate && row.take === v.row.take &&
          row.fadeTicks === 0 && row.offsetTicks === 0) {
        place(v.panner, row.at);
        g.fixed = true;
      }
      return;
    }
    if (gestureOwners.has(row.id)) return;
    if (reach.take(row, world)) return;
    if (row.action === "play") {
      if (row.id === "rocket.launch" || row.id === "rocket.skitter") {
        const flight = bindFlight(row, clock.tickHz, world.tick, world.shop, world.things);
        if (flight) flights.set(row, flight);
        else flights.delete(row);
      }
      if (row.id === "shop.slide" && row.source === "Sal" && row.key === null && !row.loop && world.mode !== "capture") {
        const s = world.shop.serve;
        if (s?.phase === "sliding" && s.since === row.tick + 1)
          deliveries.set(row, { uid: s.uid, item: s.item, since: s.since });
      }
      if (cassette(row)) {
        interruptStatic();
        const now = audio.currentTime;
        const until = radioStart(row, now);
        // B15852: in a catch-up draw, the ticks before first sight were
        // not decoder wait. Only newly appended rows can use that credit;
        // a replay gets none. The actual audio deadline never moves.
        const age = world.tick - row.tick - 1;
        if (until > now && (age === 0 || (continued && age > 0 && age < clock.maxCatchUpTicks)))
          cassetteGate.set(row, { until, ticks: age + (until - now) * clock.tickHz });
      }
      return play(row, world, fans);
    }
    if (row.key === null) return;
    if (row.action === "stop") {
      givenUp.delete(row.key);
      countUnheard(waiting.get(row.key), row, "its stop row came");
      waiting.delete(row.key);
      notBefore.delete(row.key);
      const v = keyed.get(row.key);
      // The least fade of any stop row is TUNING.stopFadeSeconds (the lead's B3593 (2)(b)): a row that asks for
      // none, or for less, ended its voice on a step. A longer fade in a row stands as written.
      if (v && v.row.id === row.id) {
        // B14717: the static stop names the time LEFT to the next song. In a grouped draw
        // some of it has already passed (as in play, the first tick is on time). Never
        // shorten another stop, move the song or cut below the click-prevention floor.
        const elapsed = row.id === speakerNoise.static && row.key === speakerNoise.static ? Math.max(0, world.tick - row.tick - 1) : 0;
        const fade = Math.max((row.fadeTicks - elapsed) / clock.tickHz, TUNING.stopFadeSeconds);
        // A HELD LINE'S CUT AT A WORD'S END (the lead's B11204 and B11221). A line that was held for its file
        // started at its own first sample and runs behind the night by its hold. A stop row marked `atWord` is
        // written on the tick the word being said ends BY THE NIGHT'S COUNT; the held voice is not at that place
        // yet. It is ended at the end of the word IT is saying when the row is read (`restOfWord`, the list's
        // checked times of the line): at once where it stands between two words, before its first or after its
        // last, or where the line has no checked times. It is NOT run on to the row's place in its file: another
        // man's line starts on its own tick, and the held voice would say the rest of its line under him
        // (MEASURED Dec 17, 2026, seed 1987 by the keys, D4.05 held 30 ticks: "Florida." under Sal's A2.01).
        //
        // BY THE SOUND'S OWN CLOCK (B11221). Where the voice stands in its file is read off the audio clock (when
        // it was started and where), not counted in the night's ticks: after a frame longer than
        // clock.maxCatchUpTicks the night has dropped ticks and the sound has not, and under a suspended context
        // the night goes on and the sound does not. And the fall is written on the audio clock at once (`endAt`),
        // for the moment the word ends in the file; it does not wait for the page to be updated on a later tick.
        // The voice goes on no further than the stop row's own place in the line (`short`): a voice that stands
        // at or past that place is ended now, as any voice that was not held. With the night and the sound in
        // step this is the rule as it was counted in ticks, to the tick.
        //
        // Every other stop row (a line stopped at once, a dropped line), and any voice that was not held, is ended
        // when the row is read, as before; a stop row with no mark that comes while a marked one waits ends the
        // voice at once (it takes the written fall back).
        const pending = stopLater.get(row.key);
        // A voice whose start is still to come (`begin`, put off) is taken back whole by any stop row (`end`).
        const marked = row.atWord === true && v.row.kind === "line" && v.behindTicks > 0 && v.startedAt <= audio.currentTime + 1e-9;
        // THE PLACE IN THE FILE THE VOICE IS ENDED AT is the one the rule has always named: where the voice stands
        // when the row is read on time (the row's place in the line less the hold), and the rest of the word it is
        // saying there, never more than the hold. `left` is how far the voice REALLY is from that place now, by
        // the audio clock: nothing or less where the row was read late or the night dropped ticks and the voice
        // is at or past it (ended now).
        //
        // WHERE THE SOUND HAS FALLEN BEHIND THE NIGHT (the audio clock stood for a while as the line was said: a
        // suspended context) the voice stands BEFORE that place when the row is read, by as long as the clock
        // stood. Run on to the place above it would say that much more of its line, under whoever speaks next.
        // There it is ended at the end of the word it is REALLY saying, by its real place: one word at the most,
        // never past the stop row's own place in the line, at once between two words. "Behind" is a whole tick
        // or more: the night counts in ticks, and a voice less than a tick off its place (frames do not fall on
        // ticks) is ended at the place above, to the part of a tick.
        let left = 0;
        if (marked) {
          const timing = loader.lineTiming?.(v.row.id);
          const onTime = row.tick - v.row.tick - v.behindTicks + v.row.offsetTicks;
          const place = Math.round((v.into + (audio.currentTime - v.startedAt)) * clock.tickHz * 1e6) / 1e6;
          // `restOfWord` gives nothing for a rate other than 1: file ticks and clock ticks are the same below.
          if (place <= onTime - 1 + 1e-6) left = Math.min(onTime + v.behindTicks - place, restOfWord(timing, place, v.row.rate, clock.tickHz));
          else {
            const more = Math.min(v.behindTicks, restOfWord(timing, onTime, v.row.rate, clock.tickHz));
            if (more > 0) left = Math.round((onTime + more - place) * 1e6) / 1e6;
          }
        }
        if (marked && left > 0) {
          const at = audio.currentTime + left / clock.tickHz;
          // A second marked row for a voice whose fall is written already: the earlier of the two holds.
          if (!pending || pending.v !== v || at < pending.at - 1e-9) {
            const written = endAt(v, fade, at, pending !== undefined && pending.v === v);
            stopLater.set(row.key, { v, at, fade, written });
          }
        } else {
          stopLater.delete(row.key);
          end(v, fade);
        }
      }
      return;
    }
    const v = keyed.get(row.key);
    const held = waiting.get(row.key);
    if (held) {
      const next = changedRow(held, row);
      if (retrying.has(held)) retrying.add(next);
      waiting.set(row.key, next);
    }
    const kept = givenUp.get(row.key);
    if (kept) givenUp.set(row.key, changedRow(kept, row));
    if (!v) return;
    const seconds = row.fadeTicks / clock.tickHz;
    // The street repeats the same level on each pan. A queued position update
    // must not cancel the short rise on a seek, even across audio quanta.
    const rise = lines.get(v.gain.gain);
    const panDuringRise = v.into > 0 && streetSiren(v.row) && streetSiren(row) &&
      row.action === "set" && row.at !== null && seconds === 0 && row.gain === v.row.gain && row.rate === v.row.rate &&
      rise?.from === 0 && rise.to === row.gain * v.level && rise.start < v.startedAt + TUNING.stopFadeSeconds &&
      rise.end === rise.start + TUNING.stopFadeSeconds && audio.currentTime < rise.end;
    if (!panDuringRise) ramp(v.gain.gain, row.gain * v.level, seconds);
    ramp(v.source.playbackRate, row.rate, seconds);
    if (row.at && v.panner) place(v.panner, row.at);
    v.gesture?.release?.();
    v.row = changedRow(v.row, row);
    v.moves = movingSource(v.row.source);
  };

  const hear = ({ p, q }: Readonly<Pose>) => {
    const turn = (v: Vec3): Vec3 => {
      const [x, y, z, w] = q;
      const [vx, vy, vz] = v;
      const tx = 2 * (y * vz - z * vy);
      const ty = 2 * (z * vx - x * vz);
      const tz = 2 * (x * vy - y * vx);
      return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
    };
    const f = turn([0, 0, -1]);
    const u = turn([0, 1, 0]);
    const l = audio.listener;
    if (l.positionX && l.positionY && l.positionZ) {
      set(l.positionX, p[0]);
      set(l.positionY, p[1]);
      set(l.positionZ, p[2]);
    } else l.setPosition?.(p[0], p[1], p[2]);
    if (l.forwardX && l.forwardY && l.forwardZ && l.upX && l.upY && l.upZ) {
      set(l.forwardX, f[0]);
      set(l.forwardY, f[1]);
      set(l.forwardZ, f[2]);
      set(l.upX, u[0]);
      set(l.upY, u[1]);
      set(l.upZ, u[2]);
    } else l.setOrientation?.(f[0], f[1], f[2], u[0], u[1], u[2]);
  };

  const retireSuspended = (log: readonly SoundEvent[], tick: number, limit: number) => {
    // A refused wake can outlast a shot already playing. Its native clock
    // hasn't advanced, so retire the source before the next trusted press.
    // Loose shots start at their offset even within late grace (also on
    // demand); into already includes the offset's rate, not the row's age.
    if (log === events && ownsPause?.refusedWake?.()) for (const v of loose) {
      const { row, source, into } = v;
      if (!looseShot(row) || !startedLoose.has(row) || !source.buffer || v.startedAt > audio.currentTime) continue;
      const age = tick - row.tick - 1;
      if (age <= 0 || !Number.isFinite(row.rate) || row.rate <= 0 || !Number.isFinite(into) || into < 0) continue;
      const position = into + age / clock.tickHz * row.rate;
      if (!Number.isFinite(position) || !(position >= source.buffer.duration)) continue;
      try { source.stop(audio.currentTime); } catch { /* already ended */ }
      drop(v);
    }
    // A released nozzle must not thaw for another fall on the next press.
    // The shop stops the old can before playing a new one. Look only up to
    // that boundary; handle still owns every unread row, including a restart.
    if (log === events && ownsPause?.refusedWake?.()) {
      const spray = keyed.get("spray.stream");
      if (spray && spray.row.id === "spray.stream" && spray.row.kind === "sound" && spray.row.loop &&
          spray.source.buffer && spray.startedAt < audio.currentTime && /^thing:bought\.[1-9]\d*$/.test(spray.row.source ?? "")) {
        for (let i = cursor; i < limit; i++) {
          const next = log[i];
          if (next.key !== spray.row.key) continue;
          if (next.action === "play" || next.id !== spray.row.id || next.kind !== "sound") break;
          if (next.action === "set" && (next.source === null || next.source === spray.row.source)) continue;
          if (next.action === "stop" && next.source === spray.row.source &&
              (tick - next.tick - 1) / clock.tickHz >= Math.max(next.fadeTicks / clock.tickHz, TUNING.stopFadeSeconds)) {
            end(spray, 0);
            drop(spray);
          }
          break;
        }
      }
      retireExpiredGap(log, tick, limit);
      // A trusted retry can run a scheduled reply before another draw. It has
      // no audible word to protect yet. Only withdraw it if this occurrence
      // ended on the game clock or an unread row already takes it back.
      // Leave the cursor alone: the replacement still owns its first sample.
      for (const [key, v] of keyed) {
        if (!deferredReply.has(v) || v.startedAt <= audio.currentTime + 1e-9) continue;
        const held = heldSpeech.get(v.row);
        let stale = held !== undefined && tick > held.end;
        for (let i = cursor; !stale && i < limit; i++) {
          const next = log[i];
          if (next.key !== key) continue;
          stale = (next.action === "stop" && next.id === v.row.id) ||
            (next.action === "play" && next.kind === "line" && !next.loop && next.tick > v.row.tick);
        }
        if (stale) {
          end(v, 0);
          drop(v);
        }
      }
    }
    // Natural speech ends have no stop row. Retire expired voices before the next trusted press.
    if (log === events) for (const [key, v] of keyed) {
      const { row, source } = v;
      if (row.kind !== "line" || row.loop || !source.buffer || v.startedAt > audio.currentTime || stopLater.has(key)) continue;
      const elapsed = row.offsetTicks + Math.max(0, tick - row.tick - 1);
      // A cut and its fade can finish before the uncut file would end.
      // Until then only a refused wake can retire an unheld voice early.
      const withinFile = elapsed / clock.tickHz * row.rate < source.buffer.duration;
      if (withinFile && (v.behindTicks !== 0 || !ownsPause?.refusedWake?.())) continue;
      // After a refused wake an expired cut can sound before the next draw.
      // As in handle, atWord needs a word tail only for a delayed voice.
      // Keep every held voice and any fall still due on the game clock.
      let keepCut = withinFile; // No matching stop: keep until natural expiry.
      let reused = false;
      for (let i = cursor; i < limit; i++) {
        const next = log[i];
        if (next.key !== key) continue;
        if (next.action === "play") reused = true;
        if (next.action !== "stop" || next.id !== row.id) continue;
        const fade = Math.max(next.fadeTicks / clock.tickHz, TUNING.stopFadeSeconds);
        keepCut = reused || next.kind !== "line" || v.behindTicks !== 0 ||
          !ownsPause?.refusedWake?.() || (tick - next.tick - 1) / clock.tickHz < fade;
        break; // Never consume rows here; handle still sees them in order.
      }
      if (keepCut) continue;
      end(v, 0);
      drop(v);
    }
  };

  /** Ends everything that sounds, `after` seconds from now. */
  const silence = (after = 0) => {
    for (const v of [...keyed.values(), ...loose]) {
      if (v.gesture) { end(v, 0); drop(v); continue; }
      const now = audio.currentTime;
      rememberLoose(v, now);
      // A still-frozen shot remains eligible on return. Don't leave an
      // old copy connected for the first 50 ms of the returning clock.
      const unbegun = looseShot(v.row) && !startedLoose.has(v.row);
      try {
        // A voice whose start is still to come is stopped before it: it never sounds, under any master.
        v.source.stop(unbegun || v.startedAt > now + 1e-9 ? now : now + after);
      } catch {
        // It had ended already.
      }
      // Cut at once, a voice is taken out of the graph; faded, it is left to run out under the closed master.
      if (unbegun || after <= 0) for (const n of [v.source, ...v.nodes]) n.disconnect();
    }
    keyed.clear();
    loose.clear();
    heldSpeech = new WeakMap();
    cassetteGate = new WeakMap();
    waiting.clear();
    retrying = new WeakSet();
    notBefore.clear();
    stopLater.clear();
    givenUp.clear();
  };

  return {
    /** The panner made at load so that the browser has its table of head shapes before the first placed sound; null: none was asked for. */
    tableFirst,
    /** "Sit down" was pressed: from the press itself. Until now the page was silent. */
    async resume() {
      const mine = ++visit;
      // A limiter that loaded during a night is joined now, while the master is shut.
      if (!running && limiter.state === "late") joinLimiter();
      running = true;
      if (audio.state !== "running") {
        const pending = audio.resume();
        // Some clocks start inside resume(), before its promise callback.
        if (mine === visit && audio.state === "running") clockOpened = true;
        await pending;
      }
      // A native completion can outlive both leaving and the next Sit.
      if (mine !== visit) return;
      clockOpened = true;
      ramp(master.gain, masterLevel, TUNING.bedFadeSeconds);
    },
    /** The night is over or the player left: the master closes over a short fade and every sound ends with it. */
    standUp() {
      visit++;
      running = false;
      clockOpened = false;
      reach.leave();
      jackets.clear();
      // Neither suspension nor external interruption can spend a fade before
      // the next seat resumes. Close the old graph while already silent.
      const frozen = audio.state === "suspended" || audio.state === "interrupted";
      const fade = frozen ? 0 : TUNING.stopFadeSeconds;
      ramp(master.gain, 0, fade);
      // Freeze the file position before silence clears the voices. Use the actual audio
      // clock, not time away or wall time. A stopped, completed or superseded row stays
      // closed. A scheduled voice that never began has lost none of its first sample.
      const now = audio.currentTime;
      for (const [key, v] of keyed) {
        if (!spoken.has(v.row) || stopLater.get(key)?.v === v || now >= v.endsAt) continue;
        if (v.startedAt > now) spoken.delete(v.row);
        else spoken.set(v.row, v.into + (now - v.startedAt) * v.row.rate);
      }
      silence(fade);
      if (frozen) clearFrozenHistory();
      events = null;
      cursor = 0;
      // The flag clears when the release starts, not when both ramps finish.
      if (ducked || frozen) {
        turnTable(1, 0);
        turnFurther(false, 0);
      }
      tapeTurn = { from: 1, to: 1, start: 0, end: 0 };
      ducked = false;
    },
    observeReach: reach.step,
    observeJacket(world: Readonly<World>, index: number) {
      if (running && clockOpened && audio.state === "running") jackets.mark(world, index);
    },
    pauseJackets: jackets.clear,
    /**
     * Once for each drawn frame of a live night: plays the rows the log has gained, moves the
     * listener with the player's head and the sources that are carried, and lets go of what has ended.
     */
    sync(world: Readonly<World>, gestures?: LiveGestures, xrListenerHead?: Readonly<Pose>, fans?: DrawnFans) {
      const offered = gestures?.read(world, running && clockOpened && audio.state === "running" && canResumeBed?.() === true);
      const grant = offered && gestures?.claim(world, offered), gesture = grant?.row;
      // Leave new rows unread until first start or recovery of our own pause.
      // A refused wake can leave game ticks advancing on a frozen audio clock.
      if (!running || !clockOpened) return;
      if (audio.state === "suspended" && ownsPause?.()) {
        const log = world.sound.events, tick = world.tick, limit = log.length;
        retireSuspended(log, tick, limit);
        // A pending wake may reject between frames. Recheck only the unread
        // rows observed here, without consuming them or keeping a World.
        const mine = visit, read = cursor, frozen = audio.currentTime;
        ownsPause.onWakeRefusal?.(clockAudio => {
          if (clockAudio === audio && visit === mine && running && clockOpened &&
              audio.state === "suspended" && audio.currentTime === frozen &&
              cursor === read && log.length >= limit && ownsPause.refusedWake?.())
            retireSuspended(log, tick, limit);
        });
        return;
      }
      watchGuard();
      const continued = world.sound.events === events && cursor <= world.sound.events.length;
      if (!continued) {
        silence();
        events = world.sound.events;
        cursor = 0;
      } else if (audio.state === "interrupted") {
        // The game can finish a line without a stop row while the device
        // clock stands still. Retire it before a new turn inherits its key.
        // Leave held words, unbegun sources and explicit cuts to their owners.
        for (const [key, v] of keyed) {
          const { row, source } = v;
          if (!key.startsWith("line:") || row.kind !== "line" || row.loop || !source.buffer ||
              v.behindTicks !== 0 || v.startedAt >= audio.currentTime || stopLater.has(key)) continue;
          const elapsed = row.offsetTicks + Math.max(0, world.tick - row.tick - 1);
          if (!(elapsed / clock.tickHz * row.rate >= source.buffer.duration)) continue;
          let cut = false;
          for (let i = cursor; i < world.sound.events.length; i++) {
            const next = world.sound.events[i];
            if (next.key !== key) continue;
            if (next.action === "play") break;
            if (next.action === "stop" && next.id === row.id) { cut = true; break; }
          }
          if (!cut) { end(v, 0); drop(v); }
        }
      }
      hear(xrListenerHead ?? world.hands.head);
      for (; cursor < world.sound.events.length; cursor++) handle(world.sound.events[cursor], world, continued, fans, gestures);
      const under = reach.ready(world);
      if (under) play(under, world);
      askRows(world);
      // A held line's stop at a word's end: its fall was written on the audio clock when its row was read. Once
      // that time has come the voice gives up its key; let go where the voice ended by itself or gave way.
      for (const [key, s] of [...stopLater]) {
        if (keyed.get(key) !== s.v) stopLater.delete(key);
        else if (s.at <= audio.currentTime + 1e-9) {
          stopLater.delete(key);
          letGo(s);
        }
      }
      // A draw saw this pageshow retry waiting. Once loaded, require the
      // same live action and open seat as a retry completed between draws.
      for (const [key, row] of waiting) {
        if (!retrying.has(row) || loader.fileState(row.id, pieceIndexOf(row)) !== "loaded") continue;
        waiting.delete(key);
        givenUp.set(key, row);
      }
      // A kept row whose file the loader has taken up again is held once more, as a row whose
      // file is on its way is; a piece of music the night has passed the end of is let go and not asked for.
      for (const [key, row] of [...givenUp]) {
        // A background completion after pageshow can go straight from failed
        // to loaded between draws. Only resume the same physical action:
        // a held lighter, a burning flare (even if dropped), or a live stream.
        // Keep the ordinary loop seek and moving panner, without a new ask.
        const recovered = row.loop && row.kind === "sound" && key === row.id &&
          !radioNoise(row) && loader.fileState(row.id, pieceIndexOf(row)) === "loaded" &&
          world.mode === "live" && !world.game?.over && !world.game?.view?.nightOver &&
          audio.state === "running" && canResumeBed?.() &&
          (BED_IDS.has(row.id) ||
            (motorPlay(row) && motorPlace(row.tick, world.tick, world.shop, world.things) !== null) ||
            activePressure(row, world) || activeFlame(row, world) ||
            activeFlare(row, world) || activePour(row, world));
        if (!recovered && !canCome(row)) continue;
        givenUp.delete(key);
        if (waiting.has(key) || keyed.has(key)) continue;
        const seconds = row.loop ? 0 : (loader.pieces(row.id)[pieceIndexOf(row)]?.seconds ?? 0);
        if (seconds > 0 && ((row.offsetTicks + Math.max(0, world.tick - row.tick - 1)) / clock.tickHz) * row.rate >= seconds) continue;
        if (!recovered && key === row.id && physical.has(key) && row.kind === "sound" &&
            row.loop && world.mode === "live" && canResumeBed !== undefined) retrying.add(row);
        waiting.set(key, row);
        if (recovered) continue;
        loader.want([row.id]);
        void loader.demand?.(row.id, pieceIndexOf(row));
      }
      for (const [key, row] of [...waiting]) {
        if (reach.cancelled(row, world)) {
          waiting.delete(key);
          continue;
        }
        const isOnDemand = key.startsWith(ON_DEMAND_PREFIX);
        // A line that waits for the held line before it (the tail, see `play`) is not started before its tick.
        const since = notBefore.get(key);
        if (since !== undefined) {
          if (since > world.tick) continue;
          // Its wait for the line is over: from here on it waits for nothing but its file.
          notBefore.delete(key);
        }
        const waitedTicks = Math.max(0, world.tick - row.tick - 1);
        if (isOnDemand && waitedTicks / clock.tickHz > TUNING.lateSeconds) {
          // A TRIAL for the lead's B3520 (4), not ruled. A sound with no key held for its file has the latest
          // time of a sound whose file was here (`play`): past TUNING.lateSeconds it is counted late and not
          // played, so it cannot start seconds after what it belongs to, nor beside the later rows of its
          // piece. Its file goes on coming, for the next asking.
          waiting.delete(key);
          countLate(row, "came too late", ((row.offsetTicks + waitedTicks) / clock.tickHz) * row.rate, null);
          continue;
        }
        // A held line starts at its own first sample (the trial of B3745 (2)); a held loop or piece of music
        // joins the night at the place it has come to, as before.
        const cutBefore = !isOnDemand && row.kind === "line" ? stopLater.get(key) : undefined;
        if (begin(row, world, isOnDemand ? 0 : waitedTicks, !isOnDemand && row.kind === "line", cutBefore && keyed.get(key) === cutBefore.v ? cutBefore.at : undefined, fans)) {
          waiting.delete(key);
          notBefore.delete(key);
        } else if (!canCome(row)) {
          // Its file turned out not to be on the site, or not to decode.
          waiting.delete(key);
          notBefore.delete(key);
          skip(row);
          if (!isOnDemand) keepGivenUp(row);
        }
      }
      const now = audio.currentTime;
      for (const v of [...keyed.values(), ...loose]) {
        if (v.endsAt <= now) drop(v);
        else if (v.gesture && v.gesture.reader !== gestures) {
          end(v, 0);
          drop(v);
        } else if (v.panner && v.row.id === "felt.brush") {
          const at = brushPlace(v.row);
          if (at) place(v.panner, at);
        } else if (v.moves && v.panner) {
          const at = placeOf(v.moves, world, config);
          if (at) place(v.panner, at);
        } else if (v.panner && v.row.id === "cards.pickup") {
          const shown = fans?.get(v.row);
          if (shown) v.sawFan = true;
          const at = shown ?? (v.sawFan ? undefined : cardFanPlace(v.row));
          if (at) place(v.panner, at);
        } else if (v.panner && (v.row.id === "rocket.launch" || v.row.id === "rocket.skitter")) {
          const at = flights.get(v.row)?.(world.tick, world.shop);
          if (at) place(v.panner, at);
        } else if (v.panner && v.row.id === "clip.cut" && v.row.loop && keyed.get("clip.cut") === v) {
          // Keep the original event and audio clock. Only the live voice of
          // this play follows a change of seat, never an earlier fade tail.
          const cut = world.shop.clipperCut;
          if (cut && cut.since === v.row.tick) {
            const at = placeOf("seat:" + cut.man, world, config);
            if (at) place(v.panner, at);
          }
        } else if (v.panner && motorPlay(v.row)) {
          // A stopped voice in the loose fade tail must never follow a restart.
          if (keyed.get("clip.buzz") !== v) continue;
          const at = motorPlace(v.row.tick, world.tick, world.shop, world.things);
          if (at) place(v.panner, at);
        } else if (v.panner && emberPlay(v.row)) {
          // Loose plays overlap during a tell. Move each, including its tail.
          place(v.panner, lineMouth(v.row, world) ?? v.row.at!);
        } else if (v.panner && v.row.kind === "line") {
          // Keep following through a held word, not through its released fade or replacement.
          if (v.row.key === null || keyed.get(v.row.key) !== v) continue;
          const attached = world.mode === "live" && v.gesture?.row === v.row && !v.gesture.fixed && v.gesture.reader === gestures;
          const at = lineMouth(v.row, world, attached);
          if (at) place(v.panner, at);
        } else if (v.panner) followDelivery(v.row, world, v.panner);
      }
      // A private gesture never writes to the log (a logged mouth would cut
      // the face that cued it). Ordinary voices always have first refusal.
      if (gestures) {
        const busy = [...keyed.values(), ...loose].some(v => v.bus === "voice" && !v.row.key?.startsWith("gesture:")) ||
          [...waiting.values()].some(r => r.kind === "line");
        if (busy) gestures.stop(true);
        else if (grant && gesture?.key && !keyed.has(gesture.key) &&
            gestures.matchesFile(gesture, loader.pieces(gesture.id)[0]?.file) && begin(gesture, world, 0)) {
          const key = gesture.key, v = keyed.get(key);
          if (v?.row === gesture && v.panner && v.source.buffer) {
            const release = gestures.attach(gesture, fade => {
              if (keyed.get(key) !== v && !loose.has(v)) return;
              const now = audio.currentTime;
              // Speech takes the seat immediately. Ramp only the old feed,
              // never a future start, never across a pause or beyond EOF.
              const seconds = fade && audio.state === "running" && now > v.startedAt
                ? Math.max(0, Math.min(.005, v.endsAt - now)) : 0;
              end(v, seconds);
              if (!seconds) { drop(v); return; }
              v.source.onended = () => { if (loose.has(v)) drop(v); };
              return true;
            });
            v.gesture = { reader: gestures, row: gesture, release, fixed: grant.fixed };
          }
        }
      }
      // In any stretch with a voice, the table's sounds stand at least mix.voiceOverRestMinDb under it.
      const voice = [...keyed.values()].some((v) => v.bus === "voice");
      if (voice !== ducked) {
        ducked = voice;
        turnTable(voice ? db(-mix.voiceOverRestMinDb) : 1, TUNING.duckSeconds);
        turnFurther(voice, TUNING.duckSeconds);
        turnTape(voice);
      }
    },
    stats: (): PlayerStats => ({ running, started: counts.started, playing: keyed.size + loose.size, waitingForFile: waiting.size - notBefore.size, waitingForLine: notBefore.size, notLoaded: counts.notLoaded, late: counts.late, unknown: counts.unknown, noLevel: counts.noLevel, skipped: [...skipped], lateRows: [...lateRows], heldUnheard: counts.heldUnheard, unheardRows: [...unheardRows], heldByPeak: counts.heldByPeak, ...guardStats() }),
    /** For tests: the keys sounding now. */
    sounding: (): string[] => [...keyed.keys()].sort(),
    /** For tests (B8650): the sounds that stand further down under a voice, sounding now: the id, the dB, and the gain of its own. */
    further: (): { id: string; furtherDb: number; gain: GainLike }[] => [...keyed.values(), ...loose].filter((v) => v.under !== null).map((v) => ({ id: v.row.id, furtherDb: v.furtherDb, gain: v.under as GainLike })),
    buses,
    master,
    /** What the master opens to at "Sit down": mix.pageMasterDb as a plain factor. 1 at 0 dB. */
    masterLevel,
    /** For tests and measures: the room's feeds (taken before the place), the room itself, and its return (at 0 the room is out and the mix is dry). */
    room: { feeds, get node() { return room; }, back: roomReturn },
    /** For tests and measures: the guard at the master, or null when it was left out. */
    get guard() { return shaper; },
    /** Settles when the limiter is in, or is known not to load (`stats().limiter`). It never rejects. A measure waits for it before it renders. */
    limiterReady,
  };

  // A denied wake can outlast the radio gap. Do not thaw its static and
  // charge the next song a second fade. Leave every log row for handle.
  function retireExpiredGap(log: readonly SoundEvent[], tick: number, limit: number) {
    const gap = keyed.get(speakerNoise.static);
    if (!gap || !radioNoise(gap.row) || gap.row.source !== "radio" || !gap.source.buffer ||
        gap.startedAt >= audio.currentTime || !(standing(gap.gain.gain, audio.currentTime) > 0)) return;
    for (let i = cursor; i < limit; i++) {
      const stop = log[i];
      if (stop.key !== gap.row.key) continue;
      if (stop.action === "stop" && stop.kind === "sound" && stop.id === gap.row.id &&
          stop.source === null && stop.fadeTicks === gap.row.fadeTicks &&
          (tick - stop.tick - 1) / clock.tickHz >= Math.max(stop.fadeTicks / clock.tickHz, TUNING.stopFadeSeconds)) {
        end(gap, 0);
        drop(gap);
      }
      break; // Never look through a restart or another change to this key.
    }
  }
};
export type Player = ReturnType<typeof createPlayer>;
