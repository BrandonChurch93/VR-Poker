// WHAT `window.vrPoker.info()` SAYS OF THE MEN (the lead's ruling B208, 4c and 2b): which Sal a scene drew
// (the built man or the stand-in), why, and the set of files he was really loaded from. Read from the
// scene's own word (`builtState()` of src/scenes/sal/built) right after a scene is built, and from the
// puppet's own (the limit of B208, 3a). Nothing here is shown on the page: no sentence of the page is new.
import type { AssetSet } from "../scenes/phase0/scene";

/** The shape of the scene's `builtState()` that is read here. */
export interface SceneState {
  drawn: "not built yet" | "stand-in" | "built";
  why: string;
  man: { root: { userData: Record<string, unknown> } } | null;
}
/** The shape of the puppet's `menDrawn(man)` that is read here (src/scenes/sal/puppet/limit.ts). */
export interface PuppetState {
  drawn: "not built yet" | "stand-in" | "given";
  why: string;
}
export interface ManInfo {
  /** What the scene in use draws him as. */
  drawn: "not built yet" | "stand-in" | "built";
  /** The scene's or the puppet's own sentence of why. */
  why: string;
  /** The set of files he was loaded from, or null when no file of his is in the scene. */
  set: AssetSet | null;
}

export const manInfoOf = (scene: SceneState, puppet?: PuppetState): ManInfo => {
  // The puppet's word wins where it drew the stand-in itself (the files came too late): the scene never knew.
  if (puppet && puppet.drawn === "stand-in") return { drawn: "stand-in", why: puppet.why, set: null };
  if (scene.drawn !== "built" || !scene.man) return { drawn: scene.drawn === "built" ? "stand-in" : scene.drawn, why: scene.why, set: null };
  const set = scene.man.root.userData.set;
  return { drawn: "built", why: scene.why, set: set === "rough" || set === "film" ? set : null };
};

/**
 * The units of the kit whose built shape the scene in use draws (the note under the picture, M53): today the
 * men by `info().men`. A man whose files fell back to the stand-in is "stand-in" there and is not in the list.
 */
export const builtUnits = (men: Readonly<Record<string, ManInfo>> | null): string[] =>
  Object.entries(men ?? {})
    .filter(([, info]) => info.drawn === "built")
    .map(([man]) => man.toLowerCase());

/** `info().assets`: the set the men in the scene were really loaded from; with no built man in it, the set of the tier, as before. */
export const assetsOf = (men: Readonly<Record<string, ManInfo>> | null, ofTier: AssetSet): AssetSet => {
  for (const m of Object.values(men ?? {})) if (m.drawn === "built" && m.set) return m.set;
  return ofTier;
};

/**
 * The units of `units` (config.units) drawn as stand-ins at this moment (B1333 (4)).
 * On a phase-0 stage (`hasGameScene: false`), every unit in `stageStandIns ?? units` is a stand-in.
 * On the game scene (`hasGameScene: true`), returns `[]` when all 7 units are built; names any man
 * whose `drawn !== "built"` (lowercased) and any unit listed in `standInSystems`.
 */
export const standInUnitsOf = (args: {
  units: readonly string[];
  hasGameScene: boolean;
  stageStandIns?: readonly string[] | null;
  men: Readonly<Record<string, ManInfo>> | null;
  standInSystems?: readonly string[] | null;
}): string[] => {
  if (!args.hasGameScene) return [...(args.stageStandIns ?? args.units)];
  const out = new Set<string>();
  const unitSet = new Set(args.units);
  for (const [man, info] of Object.entries(args.men ?? {})) {
    const u = man.toLowerCase();
    if (unitSet.has(u) && info.drawn !== "built") out.add(u);
  }
  for (const s of args.standInSystems ?? []) {
    if (unitSet.has(s)) out.add(s);
  }
  return args.units.filter((u) => out.has(u));
};
