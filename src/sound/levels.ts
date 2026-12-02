// THE ONE RULE OF LEVELS (kit/12-SOUND.md, section 8; the manager's call M31, Dec 2, 2026):
//   a voice line at mix.voiceLufs; beds mix.bedsBelowVoiceDb under the voices; the radio
//   mix.radioBelowVoiceDb under them; any other sound as loud as its file.
// The live player (src/sound/player.ts) and the offline mix (tools/mix.mjs, through tsx) both read
// their gains from here, so the two cannot drift. tests/livesound.levels.test.ts fails when they
// differ on a row by more than 1.5 dB.
//
// Pure: no browser, no file, no clock, no random number, and nothing imported from outside this
// folder. The numbers come in from the caller: the piece's from the list of what ships
// (public/audio/manifest.json: `lufs`, `peakDb`), the mix's from config/showcase.json, `mix`.
// Nobody in the build can hear: a level here is arithmetic on measured numbers, never a judgement.

/** Which rule of levels a row falls under. */
export type LevelClass = "voice" | "bed" | "radio" | "sound";

/** What the list says of a piece: its loudness in LUFS (the mixer's `levelLufs` on the shipped file)
 *  and its peak in dB of full scale. Either may be missing. */
export interface LevelPiece {
  lufs?: number | null;
  peakDb?: number | null;
}

/** The four numbers of config `mix` that set a level. The config's `mix` fits as it is. */
export interface MixLevels {
  voiceLufs: number;
  bedsBelowVoiceDb: number;
  radioBelowVoiceDb: number;
  truePeakMaxDb: number;
}

export interface LevelAnswer {
  class: LevelClass;
  /** The gain to play the piece with, in decibels. Where `missing` is not null this is the plain
   *  level of the class (see `plainDbOf`), not a level set from the piece. */
  gainDb: number;
  /** The loudness the class is brought to; null for a plain sound. */
  targetLufs: number | null;
  /** A voice only: how many decibels its own peak holds it under mix.voiceLufs (decision B50). 0: not held. */
  heldByPeakDb: number;
  /** null: every number the rule needs was there. "lufs": the piece has no loudness, so its level
   *  could not be set. "peakDb": a voice was set by its loudness alone, its peak was not checked. */
  missing: null | "lufs" | "peakDb";
}

const has = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/** The loudness a class is brought to, in LUFS; null for a plain sound, which keeps its file's level. */
export const targetLufsOf = (cls: LevelClass, mix: MixLevels): number | null =>
  cls === "voice" ? mix.voiceLufs : cls === "bed" ? mix.voiceLufs - mix.bedsBelowVoiceDb : cls === "radio" ? mix.voiceLufs - mix.radioBelowVoiceDb : null;

/**
 * The level of a class whose piece has no listed loudness: the file as it is for a voice and a plain
 * sound, the file turned down by the class's own distance under the voices for a bed and the radio.
 * It is what the live player gave every such row before M31. A row played by it is counted.
 */
export const plainDbOf = (cls: LevelClass, mix: MixLevels): number => (cls === "bed" ? -mix.bedsBelowVoiceDb : cls === "radio" ? -mix.radioBelowVoiceDb : 0);

/**
 * The gain of one piece, in decibels.
 *   voice  the smaller of (mix.voiceLufs - lufs) and (mix.truePeakMaxDb - peakDb): no row is played
 *          with a gain that puts its own peak over the limit; no limiter (decision B50)
 *   bed    mix.voiceLufs - mix.bedsBelowVoiceDb - lufs
 *   radio  mix.voiceLufs - mix.radioBelowVoiceDb - lufs, from the whole file's listed loudness,
 *          before the speaker's narrow band (decision B56)
 *   sound  0: as loud as its file
 * A missing number is never a silent 0: the answer names it in `missing`.
 */
export const gainDbOf = (cls: LevelClass, piece: LevelPiece | null | undefined, mix: MixLevels): LevelAnswer => {
  const targetLufs = targetLufsOf(cls, mix);
  if (targetLufs === null) return { class: cls, gainDb: 0, targetLufs, heldByPeakDb: 0, missing: null };
  const lufs = piece?.lufs;
  if (!has(lufs)) return { class: cls, gainDb: plainDbOf(cls, mix), targetLufs, heldByPeakDb: 0, missing: "lufs" };
  const byLoudness = targetLufs - lufs;
  if (cls !== "voice") return { class: cls, gainDb: byLoudness, targetLufs, heldByPeakDb: 0, missing: null };
  const peakDb = piece?.peakDb;
  if (!has(peakDb)) return { class: cls, gainDb: byLoudness, targetLufs, heldByPeakDb: 0, missing: "peakDb" };
  const byPeak = mix.truePeakMaxDb - peakDb;
  return byPeak < byLoudness
    ? { class: cls, gainDb: byPeak, targetLufs, heldByPeakDb: byLoudness - byPeak, missing: null }
    : { class: cls, gainDb: byLoudness, targetLufs, heldByPeakDb: 0, missing: null };
};

/** A row of sound/sounds.json, as far as the bed rule reads it. */
export interface BedRow {
  id: string;
  group: string;
}

/**
 * WHICH ROWS ARE BEDS, written once: the rows of the group "beds" in sound/sounds.json (the lead's
 * decision B60, Dec 2, 2026: the kit gives a level to voices, beds and the radio only; a loop of a
 * thing done at the table, the pour or the lighter's flame, is a plain sound that keeps its own
 * level). The mixer's `bedIdsOf` (tools/mix.mjs) must give the same set;
 * tests/livesound.levels.test.ts fails if the two differ, and names the rows.
 */
export const isBedRow = (row: Pick<BedRow, "group">): boolean => row.group === "beds";

/** The ids of the beds among these rows. */
export const bedIdsFrom = (rows: Iterable<BedRow>): Set<string> => {
  const ids = new Set<string>();
  for (const row of rows) if (isBedRow(row)) ids.add(row.id);
  return ids;
};

/** Which rule a row of the sound log falls under: a line is a voice, music is the radio (and the
 *  tape), a bed is a bed, anything else is a plain sound. */
export const classOf = (row: { id: string; kind: string }, bedIds: ReadonlySet<string>): LevelClass =>
  row.kind === "line" ? "voice" : row.kind === "music" ? "radio" : bedIds.has(row.id) ? "bed" : "sound";

/**
 * Does a placed row grow quieter with its distance from the player's head. Only a plain sound does:
 * a voice, a bed and the radio are brought to a level, and keep it wherever they are (they still
 * come from their place). It is the mixer's rule (tools/lib/mixer.mjs, `place.fall`).
 */
export const fallsWithDistance = (cls: LevelClass): boolean => cls === "sound";

/**
 * Is a row turned down while a voice sounds (kit/12-SOUND.md, "under a voice"; decision M35). Only a
 * plain sound is: a voice, a bed and the radio are not, and neither is what comes out of the small
 * speaker with the radio (the static of the radio, the hiss of the tape). One rule for both players.
 */
export const turnedDownUnderVoice = (row: { id: string; kind: string }, bedIds: ReadonlySet<string>): boolean =>
  classOf(row, bedIds) === "sound" && row.id !== "bed.radio_static" && row.id !== "tape.hiss";

/** Decibels as a straight gain. */
export const gainOfDb = (db: number): number => Math.pow(10, db / 20);
