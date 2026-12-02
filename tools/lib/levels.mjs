// The gain a row is played at, by its class and the numbers of `mix` (kit/12-SOUND.md, section 8; Decisions
// B50 and M31). One small pure function with the signature the live game's own is to have
// (src/sound/levels.ts, `gainDbOf(cls, piece, mix)`): when that file is on main, tools/mix.mjs imports it
// instead of this one, and the live player and the mix have one rule. No file read, nothing measured here.

/** Which rule gave the gain, for the record. */
export const RULE = "tools/lib/levels.mjs gainDbOf (the mixer's own, until src/sound/levels.ts is on main)";

/**
 * The gain in decibels for a row of class `cls` ("voice" | "bed" | "radio" | "sound"), from what is known of
 * its piece ({ lufs?, peakDb? }) and the config's `mix`:
 *   voice  the smaller of (mix.voiceLufs - lufs) and (mix.truePeakMaxDb - peakDb): never over its own peak
 *   bed    mix.voiceLufs - mix.bedsBelowVoiceDb - lufs
 *   radio  mix.voiceLufs - mix.radioBelowVoiceDb - lufs
 *   sound  0: as loud as its shipped file
 * A piece with no loudness known is left as it is (0), but a voice with a peak known is still held by it.
 */
export const gainDbOf = (cls, piece, mix) => {
  const lufs = Number.isFinite(piece?.lufs) ? piece.lufs : null;
  const peakDb = Number.isFinite(piece?.peakDb) ? piece.peakDb : null;
  if (cls === "voice") {
    const byLoudness = lufs === null ? 0 : mix.voiceLufs - lufs;
    return peakDb === null ? byLoudness : Math.min(byLoudness, mix.truePeakMaxDb - peakDb);
  }
  if (lufs === null) return 0;
  if (cls === "bed") return mix.voiceLufs - mix.bedsBelowVoiceDb - lufs;
  if (cls === "radio") return mix.voiceLufs - mix.radioBelowVoiceDb - lufs;
  return 0;
};

/** The words for a voice that its own peak keeps under the voice level, for a card's foot and for the lists. */
export const heldWords = (heldDb) => `held by its peak: ${heldDb.toFixed(1)} dB under the voice level`;

/**
 * The voice lines of the list of what ships (`items` of public/audio/manifest.json) that their own peak keeps
 * under mix.voiceLufs (Decision B50), by the listed `lufs` and `peakDb`, loudest hold first. Nothing is
 * decoded. Returns [{ id, lufs, peakDb, gainDb, heldDb, reason }].
 */
export const heldVoicesOf = (items, mix) =>
  Object.entries(items ?? {})
    .filter(([, item]) => item?.kind === "line" && Number.isFinite(item.pieces?.[0]?.lufs) && Number.isFinite(item.pieces?.[0]?.peakDb))
    .map(([id, item]) => {
      const { lufs, peakDb } = item.pieces[0];
      const gainDb = gainDbOf("voice", { lufs, peakDb }, mix);
      const heldDb = Number((mix.voiceLufs - lufs - gainDb).toFixed(2));
      return { id, lufs, peakDb, gainDb: Number(gainDb.toFixed(2)), heldDb, reason: heldWords(heldDb) };
    })
    .filter((r) => r.heldDb > 0)
    .sort((a, b) => b.heldDb - a.heldDb || (a.id < b.id ? -1 : 1));
