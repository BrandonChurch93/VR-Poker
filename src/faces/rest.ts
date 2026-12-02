// THE FACE BETWEEN LINES. A man's resting face is the `neutral` preset of his own sheet
// (pipeline/blender/<man>/<man>.json, presets.neutral): the same pose the pipeline's files start and
// end on (pipeline/faces/FORMAT.md, section 3). It is read here, never written, never made up.
import sal from "../../pipeline/blender/sal/sal.json";
import { config as defaultConfig, shapeNames } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";

const SHEETS: Partial<Record<ManName, Record<string, number>>> = {
  Sal: sal.presets.neutral as Record<string, number>,
  // Vince and Donnie have no sheet file yet (STATED by the tree: only pipeline/blender/sal/ is there).
  // Until they have, their resting face is the head's own rest: every shape at 0.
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
