// THE FACE BETWEEN LINES. A man's resting face is the `neutral` preset of his own sheet
// (pipeline/blender/<man>/<man>.json, presets.neutral): the same pose the pipeline's files start and
// end on (pipeline/faces/FORMAT.md, section 3). It is read here, never written, never made up.
import sal from "../../pipeline/blender/sal/sal.json";
import vincePresets from "../../pipeline/heads/vince/presets.json";
import { config as defaultConfig, shapeNames } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";

const SHEETS: Partial<Record<ManName, Record<string, number>>> = {
  Sal: sal.presets.neutral as Record<string, number>,
  // Vince and Donnie have no blender/<man>/<man>.json sheet file; Donnie keeps his head's own rest (all 0).
};

/**
 * B5533 (2) & B5562 (b): Vince's presets.json resting mouth laid strictly between lines (whole where nothing
 * is added, eased out as an add comes in, never summed into a laugh, smile, scowl, or spoken line).
 * Excludes browOuterUpLeft (0.25 in presets.json) per B5562 (a)-(b) so Vince's right brow and lid fold
 * remain identical to the base rest.
 */
const BETWEEN_LINES_SHEETS: Partial<Record<ManName, Record<string, number>>> = {
  Vince: Object.fromEntries(
    Object.entries(vincePresets.faces.rest as Record<string, number>).filter(([k]) => !/^brow/i.test(k)),
  ),
};

/** The resting face of a man: the shapes of his neutral preset that his head carries. */
export const restOf = (man: ManName, c: ShowcaseConfig = defaultConfig): Record<string, number> => {
  const out: Record<string, number> = {};
  const sheet = SHEETS[man];
  if (!sheet) return out;
  const names = new Set(shapeNames(man, c));
  for (const name in sheet) if (names.has(name) && sheet[name]! > 0) out[name] = sheet[name]!;
  return out;
};

/** Resting face laid strictly between lines when no expression add or spoken line is active (B5533 (2)). */
export const betweenLinesRestOf = (man: ManName, c: ShowcaseConfig = defaultConfig): Record<string, number> => {
  const out: Record<string, number> = {};
  const sheet = BETWEEN_LINES_SHEETS[man];
  if (!sheet) return out;
  const names = new Set(shapeNames(man, c));
  for (const name in sheet) if (names.has(name) && sheet[name]! > 0) out[name] = sheet[name]!;
  return out;
};
