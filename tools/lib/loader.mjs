// How a sound file becomes samples for the offline mix, and which ids are beds. Kept apart from tools/mix.mjs
// so that a command that only measures (the shipping command writing a piece's `lufs` on the list) can import
// these without the game's own code: nothing here reads src/, nothing runs on import.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg, root } from "./cli.mjs";
import { RATE } from "./mixer.mjs";

/**
 * One channel of a sound file at 48 kHz, as numbers from -1 to 1. A file of two channels is read as their
 * mean: without -rematrix_maxval ffmpeg adds the two at 0.707 each when it writes floats, and a sound that is
 * the same in both ears comes out 3 dB louder than either (MEASURED, Dec 2, 2026).
 */
export const decode = (file) => {
  const bytes = ffmpeg(["-i", file, "-map", "0:a:0", "-rematrix_maxval", "1.0", "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-c:a", "pcm_f32le", "-"]);
  return new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 4)).slice();
};

/**
 * The ids of the beds: the rows of group `beds` in sound/sounds.json and no others (Decision B60). A loop of
 * something done at the table (a pour, a lighter's flame) is a plain sound at its own level, in both players:
 * kit/12-SOUND.md gives a level to voices, beds and the radio only. `isBed` is the game's own rule where the
 * caller has it (isBedRow of src/sound/levels.ts, passed by tools/mix.mjs); the one here is the same rule
 * for a command that only measures and reads nothing of src/.
 */
export const bedIdsOf = (base = root, isBed = (s) => s.group === "beds") => {
  try {
    const data = JSON.parse(readFileSync(join(base, "sound", "sounds.json"), "utf8"));
    return new Set((data.sounds ?? []).filter((s) => isBed(s)).map((s) => s.id));
  } catch {
    return new Set();
  }
};
