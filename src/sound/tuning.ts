// THE ONE PLACE for numbers the sound needs that config/showcase.json does not hold.
// Each is a gap in the config, named in the report to the lead. They are starting numbers: nobody in
// the build can hear, so none of them is a judgement of how anything sounds. They move to the config
// (under `mix`) when the manager says so.
import type { Vec3 } from "../core/world";

/**
 * Are the buyer's sound files on main (public/audio/manifest.json). While they are not, a site with
 * no list of sounds runs silent and says so in the stats line. From the commit that puts the list on
 * main, a site without it is a fault of the build and the page takes the failed start (the lead,
 * Dec 2, 2026, 1:07 AM MT). tests/livesound.start.test.ts fails when this and the folder disagree.
 */
export const SOUND_IS_SHIPPED = true;

export const TUNING = {
  /** kit/12-SOUND.md, section 8: "Speed and force choose the piece and its level; nothing plays at one
   *  fixed loudness every time." The straight gain of the softest event (force 0); the hardest (force 1)
   *  is gain 1. Between them the level moves evenly in decibels. */
  softestGain: 0.125,
  /** The seeded spread laid over that level, in decibels each way, so that two events of the very same
   *  force still differ. */
  levelSpreadDb: 1.5,
  /** The speed, in metres a second, at which a thing that is set down, pushed or thrown counts as
   *  force 1, where the caller gives a speed and not a force. By sound id, by the first word of the id,
   *  or the plain value. */
  speedAtFullForce: { plain: 2.0, cards: 1.2, money: 1.0, glass: 1.5, bottle: 1.5, beer: 1.5, peanut: 4.0, dice: 2.5, hit: 3.0, table: 2.0 } as Record<string, number>,
  /** The force of an event nobody gave a speed or a force for. */
  plainForce: 0.5,
  /** The game's happenings (src/sound/system.ts): money pushed counts as force 1 from this many stacks at once. */
  moneyStacksAtFullForce: 8,
  /**
   * THE DEAL (M49, B174; src/sound/deal.ts). THE MARK of each piece of cards.deal, by piece from 0
   * (piece 0 is the file sfx/cards.deal.1, cut audio/sfx/cuts/cards.deal.piece1.wav): the time of
   * its loudest sample, in seconds from the start of the file. A card's piece starts this long
   * before the card comes to rest.
   * RULE A (the lead, Dec 2, 2026; M52, step 1; written whole at the head of src/sound/deal.ts): the
   * mark is MEASURED once, on the cut itself (ffmpeg, 48000 Hz, one channel; `npm run
   * sound:dealmark`), and tests/livesound.deal.test.ts holds each shipped set's own loudest sample
   * within one tick of it. MEASURED Dec 2, 2026: the cuts give these five numbers; the first set's
   * own loudest sample of piece 0 is at 0.4938 s (0.64 tick later), every other file of both sets
   * is at the cut's own time to 0.0001 s. Until that day piece 0 was written 0.4938 (tick 30) from
   * the first set; it is 0.4831 (tick 29) now. Plain force does not draw piece 0.
   * What an ear takes as the stop of the card is UNKNOWN: nobody in the build has heard one.
   */
  dealMarkSeconds: [0.4831, 0.5393, 0.3966, 0.4371, 0.1877] as readonly number[],
  /** The other number of the record, used by nothing: the last sample within 20 dB of the loudest, in seconds, MEASURED on the first set's files (not on the cuts). */
  dealLastWithin20DbSeconds: [0.528, 0.559, 0.415, 0.455, 0.203] as readonly number[],
  /** The force of the fan's tick: it is the same small tick on every turn; the seeded spread moves it. */
  fanTickForce: 0.35,
  /** Ticks are counted from seconds with the clock; these are the fades, in seconds. */
  stopFadeSeconds: 0.05,
  lineCutFadeSeconds: 0.06,
  bedFadeSeconds: 0.5,
  /** How many of the rows skipped for a file not loaded the player keeps by name, for the stats line. */
  skippedKept: 8,

  // ---- live playing only (src/sound/player.ts); the offline mix has its own tool ----
  /** kit/12-SOUND.md, section 7: "one speaker, narrow band". The band of the radio, and of the tape,
   *  which "plays wider and louder". */
  radioBandHz: [300, 3400] as [number, number],
  tapeBandHz: [90, 9000] as [number, number],
  tapeAboveRadioDb: 8,
  /** B15942: only the playing cassette's music dips under speech. Keep it above the radio even then. */
  tapeUnderVoiceDb: 6,
  /**
   * The guard at the master (decision B74): a fixed curve between the master and the output, so that
   * the sum of many sounds at once stays under full scale, where the browser would clip. Under
   * mix.truePeakMaxDb (the config's number, not one of these) a sample leaves as it came, so a voice
   * that sounds alone is never touched. Over it, the sample is bent towards the ceiling and never
   * reaches it. A curve has no memory: it needs no time to open (a compressor set as a limiter was
   * measured first: it starts shut for about a second, and left the worst case at -0.02 dB).
   * The ceiling, in decibels of full scale: the highest a sample can leave at. -0.8 is the highest of
   * -0.5, -0.6, -0.7, -0.8 that held the true peak of the made-up worst case under -0.1 dB with room
   * to spare (MEASURED -0.24 dB; -0.6 gave -0.10; tests/livesound.browser.test.ts measures it).
   */
  guardCeilingDb: -0.8,
  /** How far over full scale the sum may come in and still be bent, in decibels. Past it, it leaves as at it. */
  guardReachDb: 12,
  /**
   * THE PAGE'S OWN LIMIT: with the guard on, the true peak of what the page plays is at or under
   * this, in decibels of full scale. It is the kit's number, mix.truePeakMaxDb, -1.0 dB (the lead's
   * B8041 (2)(b), Dec 15, 2026: "mend to the kit"). Until then it was -0.1 dB (the manager's call
   * M41, point 3; decision B74), and a true peak between the two was no fault on the page.
   * `npm run sound:takepeak` faults by this number (takepeakVerdict of src/sound/testing/peaks.mjs).
   */
  pageTruePeakMaxDb: -1.0,
  /**
   * A HAIR (decision B199): after the page's guard a sample may stand over mix.truePeakMaxDb by
   * about one step of a float, since the fixed curve's own filters stand behind the limiter. The
   * largest seen is 1e-6 dB (MEASURED, a night of seed 3 and the review hand). A sample over the
   * line by no more than this many decibels is counted and named by the tools and is no fault;
   * one further over is a fault (M41, point 4).
   */
  pageSampleHairDb: 0.00001,
  /**
   * THE LIMITER in front of the fixed curve (the manager's call M41, point 4; src/sound/limiter.ts).
   * The manager's starting numbers: "look-ahead and attack about 5 ms, release about 100 ms".
   * `limiterLookSeconds`: how far it looks ahead, which is its attack and its delay (240 frames at
   * 48000 Hz). `limiterReleaseSeconds`: the time constant of the way back (about two thirds of the
   * way in that time). `limiterLandOver`: the way back aims this far over 1 and stops at 1, so the
   * gain gets back to exactly 1 and the samples leave bit for bit again (0.01 is 0.09 dB).
   */
  limiterLookSeconds: 0.005,
  limiterReleaseSeconds: 0.1,
  limiterLandOver: 0.01,
  /**
   * HOW FAR UNDER mix.truePeakMaxDb THE LIMITER HOLDS, in decibels (the lead's B8041 (2)(b), Dec 15,
   * 2026). The limiter holds by SAMPLE; the true peak is what lies between the samples too, and that
   * stands higher. With the limiter at mix.truePeakMaxDb itself (this number 0, as it was) the review
   * hand of seed 27 through the page read a true peak of -0.77 dB, 0.23 dB over the kit's -1.0
   * (MEASURED, `npm run sound:takepeak`). The limiter's ceiling is mix.truePeakMaxDb less this
   * (`limiterCeilingDb` below); the fixed curve behind it still starts at mix.truePeakMaxDb.
   * The same take by the same tool, MEASURED: 0 gives -0.770 dB and -20.751 LUFS; 0.3 gives
   * -1.004 dB (held by 0.004 dB) and -20.826 LUFS; 0.35 gives -1.054 dB and -20.840 LUFS, the
   * page 0.089 LUFS quieter over that take. 0.35 is the lower of the two tried that leaves room.
   * It holds this take; another take's sound between samples can stand higher (UNKNOWN until measured).
   */
  limiterUnderDb: 0.35,
  /** The points of the curve's table. Odd, so that silence is exactly one of them. */
  guardPoints: 16385,
  /**
   * The shaper's own finer steps between samples ("none", "2x" or "4x"). With "none" the curve holds
   * the samples but not what lies between two of them (the worst case MEASURED +0.02 dB of true peak
   * at this ceiling); with "4x" it holds both. The price is the delay of the browser's own filters:
   * MEASURED 173 frames at 48000 Hz, 3.6 ms, under one tick.
   */
  guardOversample: "4x" as "none" | "2x" | "4x",
  /**
   * The guard's count (M37). How many samples before the guard the player can look back over at each
   * drawn frame: 4096 at 48000 Hz is 85 ms, five frames at 60 a second. A frame longer than that
   * leaves sound unseen, and the stats say how much (`guardUnseenSeconds`).
   */
  guardWatchFrames: 4096,
  /** Two samples over the threshold less than this far apart, in seconds, are one hold of the guard. */
  guardHoldJoinSeconds: 0.05,
  /** How a placed sound falls off with distance: the distance, in metres, at which it is at its own level. */
  pannerRefDistanceM: 1.0,
  pannerRolloff: 1.0,
  /** How fast the rest is turned down under a voice, and comes back, in seconds. */
  duckSeconds: 0.08,
  /**
   * Plain sounds that stand this many dB FURTHER down than the others while a voice sounds (the lead's B8650,
   * Dec 16, 2026), by the row's id. The others are turned by mix.voiceOverRestMinDb, which leaves a voice that
   * far over a sound only when the sound was no louder than the voice. The extinguisher's tail is: it plays as
   * loud as its file (peak -1.4 dBFS) in the player's own hand. With no voice sounding it is as it was, and no
   * tick of the night moves. The number is MEASURED, not heard: tests/livesound.further.test.ts.
   */
  duckFurtherDb: { "ext.end": 8 } as Readonly<Record<string, number>>,
  /** A one-shot older than this when the player gets to it is not played late. */
  lateSeconds: 0.25,
  /** How long before the radio comes to its next piece that piece is fetched and decoded. */
  musicAheadSeconds: 30,
  /** How much memory the decoded lines may take, in megabytes (a second of a line is 0.18 MB decoded).
   *  Past it a line is kept as it came and decoded when the talk comes to it. */
  decodedLinesMb: 96,
  /** How many files are fetched at once. */
  loaderParallel: 4,
  /** kit/02-SUBJECT.md, Progressive loading: "the first night's lines while the player reads the button;
   *  the rest of the lines, the stories and the bought things as the night goes on". The first night's
   *  lines are the rows of these parts and blocks of script/lines.json; the rest (the stories D2 and D3,
   *  the later nights of part E and the buy menu's parts G and H) load after them, except return greetings. */
  firstNightParts: ["A", "B", "C"] as readonly string[],
  firstNightBlocks: ["D1", "D4", "D5", "E1", "E2", "E9"] as readonly string[],
} as const;

/** STAND-IN NUMBERS, in room space (src/core/world.ts), while the men are not built. The room's own
 *  places are read from src/scenes/room (src/sound/places.ts). */
/** A seat's spot on the felt ("seat:Sal"): this far in from the table's edge. */
export const STAND_IN_SEAT_IN_FROM_RIM_M = 0.2;
/** A man's mouth, while his head is not built: this far out from the middle of the table beyond its
 *  edge, and this far under his eyes. */
export const STAND_IN_MOUTH = { beyondTableEdgeM: 0.3, underEyesM: 0.07 } as const;

/** The limiter's ceiling, in decibels of full scale: the level it holds the samples at (B8041 (2)(b)). */
export const limiterCeilingDb = (truePeakMaxDb: number): number => truePeakMaxDb - TUNING.limiterUnderDb;
