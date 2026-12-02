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
export const SOUND_IS_SHIPPED = false;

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
  /** The force of the fan's tick: it is the same small tick on every turn; the seeded spread moves it. */
  fanTickForce: 0.35,
  /** bed.neon: "louder when the lamp is off" (sound/sounds.json). Its gain with the lamp on; off is 1. */
  neonGainLampOn: 0.5,
  /** Ticks are counted from seconds with the clock; these are the fades, in seconds. */
  stopFadeSeconds: 0.05,
  lineCutFadeSeconds: 0.06,
  bedFadeSeconds: 0.5,
  /** kit/12-SOUND.md, section 7: "one after another with a short gap of static". The gap. */
  radioGapSeconds: 3,
  /** How long after the radio's last piece stopped the static under it stops too. */
  radioStaticAfterSeconds: 10,

  // ---- live playing only (src/sound/player.ts); the offline mix has its own tool ----
  /** kit/12-SOUND.md, section 7: "one speaker, narrow band". The band of the radio, and of the tape,
   *  which "plays wider and louder". */
  radioBandHz: [300, 3400] as [number, number],
  tapeBandHz: [90, 9000] as [number, number],
  tapeAboveRadioDb: 8,
  /** bed.radio_static under the radio's music, and tape.hiss under the tape, in decibels under it. */
  staticUnderMusicDb: 14,
  /** How much of every dry sound is sent to the one short room (mix.roomReverbSeconds). */
  roomSendDb: -14,
  /** How a placed sound falls off with distance: the distance, in metres, at which it is at its own level. */
  pannerRefDistanceM: 1.0,
  pannerRolloff: 1.0,
  /** How fast the rest is turned down under a voice, and comes back, in seconds. */
  duckSeconds: 0.08,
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
   *  Lou, welcome back, the later nights of part E, the buy menu's parts G and H) load after them. */
  firstNightParts: ["A", "B", "C"] as readonly string[],
  firstNightBlocks: ["D1", "D5", "E1", "E2", "E9"] as readonly string[],
} as const;

/** Where the things of the room that never move sound from, in room space (src/core/world.ts: metres,
 *  the origin on the floor under the middle of the table, the player at +z, Sal at -z). STAND-IN
 *  NUMBERS: the room and the men are not built yet. When src/scenes/room and the men's folders know
 *  the real places they hand them in with `setPlaces` (src/sound/places.ts). */
export const STAND_IN_PLACES: Record<string, Vec3> = {
  fan: [0, 2.5, 0],
  neon: [-2.2, 1.6, -1.6],
  street: [0, 1.4, -3.2],
  radio: [2.1, 1.5, -1.9],
};
/** A man's mouth, while his head is not built: this far out from the middle of the table beyond its
 *  edge, and this far under his eyes. */
/** A seat's spot on the felt ("seat:Sal"): this far in from the table's edge. */
export const STAND_IN_SEAT_IN_FROM_RIM_M = 0.2;
export const STAND_IN_MOUTH = { beyondTableEdgeM: 0.3, underEyesM: 0.07 } as const;
