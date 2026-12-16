// WHAT `window.vrPoker.info()` SAYS OF THE MEN (the lead's rulings B208, 4c and 2b, and B8065): which Sal, Vince
// and Donnie a scene drew (the built man or the stand-in), why, and the set of files each was really loaded
// from. Read from each scene's own word (`builtState()` of src/scenes/sal/built and src/scenes/vince/built,
// `builtDonnieState()` of src/scenes/donnie/built) right after a scene is built, and from the puppet's own
// (the limit of B208, 3a). Below them: what is still a stand-in, from the register and the page's flags. Nothing here is shown on the page: no sentence of the page is new.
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

/** The register's totals as the build counted them (tools/lib/facts.mjs `registerFacts`, from parts/PARTS.json). */
export interface RegisterFacts {
  /** Every row of the register. */
  rows: number;
  /** Its rows whose state is "stand-in". */
  standIn: number;
  /** Those rows by unit; a unit with none is not named. */
  byUnit: Readonly<Record<string, number>>;
  /** Their ids, sorted. */
  ids: readonly string[];
}

/** The register's totals from the build's facts, or null where the build gave none or gave another shape. */
export const registerOf = (facts: { register?: unknown } | null | undefined): RegisterFacts | null => {
  const r = facts?.register as Partial<RegisterFacts> | null | undefined;
  if (!r || typeof r.rows !== "number" || typeof r.standIn !== "number" || !r.byUnit || !Array.isArray(r.ids)) return null;
  return { rows: r.rows, standIn: r.standIn, byUnit: r.byUnit, ids: r.ids };
};

/**
 * WHAT IS STILL A STAND-IN (B8065), from three things that are each read, none written here by hand:
 *   the register (parts/PARTS.json, counted by the build): every row whose state is "stand-in";
 *   the flags of this page (`standInsSeen()`): every part a code path flagged since the page loaded;
 *   the men (`info().men`): a man whose built files fell back to the stand-in.
 * `total` is the register's stand-in rows and the flagged ids together, an id counted once. `continuing` is
 * true while `total` is above 0, or a man fell back, or the build gave no register (B8068): each of the last
 * two holds it true even when the count is 0. With no register (`register: null`) the total is the flags
 * alone and `registerKnown` says so: a page without the register cannot say that nothing is a stand-in.
 */
export interface StandInStatus {
  registerKnown: boolean;
  /** The register's rows, and its stand-in rows; null without the register. */
  registerRows: number | null;
  registerStandIns: number | null;
  /** The register's stand-in rows by unit ({} without the register). */
  byUnit: Readonly<Record<string, number>>;
  /** The ids flagged on this page, sorted. */
  flagged: readonly string[];
  /** Flagged ids the register does not hold as a stand-in: the code and the register disagree. [] without the register. */
  flaggedNotInRegister: readonly string[];
  /** The men whose files fell back (lowercase), with each one's reason. */
  fellBack: readonly { man: string; why: string }[];
  /** The units with a stand-in row, a flag or a fallen-back man, in the order of `units`, then any other. */
  units: readonly string[];
  total: number;
  continuing: boolean;
}

export const standInStatusOf = (args: {
  units: readonly string[];
  register: RegisterFacts | null;
  flagged: readonly string[];
  men: Readonly<Record<string, ManInfo>> | null;
}): StandInStatus => {
  const flagged = [...new Set(args.flagged)].sort();
  const inRegister = new Set(args.register?.ids ?? []);
  const flaggedNotInRegister = args.register ? flagged.filter((id) => !inRegister.has(id)) : [];
  const fellBack = Object.entries(args.men ?? {})
    .filter(([, info]) => info.drawn === "stand-in")
    .map(([man, info]) => ({ man: man.toLowerCase(), why: info.why }));
  const named = new Set<string>();
  for (const [unit, n] of Object.entries(args.register?.byUnit ?? {})) if (n > 0) named.add(unit);
  for (const id of flagged) named.add(id.split(".")[0]!);
  for (const f of fellBack) named.add(f.man);
  const units = [...args.units.filter((u) => named.has(u)), ...[...named].filter((u) => !args.units.includes(u)).sort()];
  const total = args.register ? args.register.standIn + flaggedNotInRegister.length : flagged.length;
  return {
    registerKnown: args.register !== null,
    registerRows: args.register?.rows ?? null,
    registerStandIns: args.register?.standIn ?? null,
    byUnit: args.register?.byUnit ?? {},
    flagged,
    flaggedNotInRegister,
    fellBack,
    units,
    total,
    continuing: total > 0 || fellBack.length > 0 || args.register === null,
  };
};
