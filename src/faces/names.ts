// SHAPES BY NAME. Nothing in src/faces knows a number of a point or a place in a list: a shape is
// found by its name (faces.shapes in the config), a part of the head by the name of its node.
import { config as defaultConfig, shapeNames } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";

/** The order in which men are told apart when two blinks would fall together. */
export const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/** The names of the head's parts (pipeline/blender/look/README.md). */
export const PARTS = { head: "head", eyeLeft: "eyeball_L", eyeRight: "eyeball_R" } as const;

/** A man's own shapes (Sal's cigar, Vince's toothpick). */
export const ownShapes = (man: string, c: ShowcaseConfig = defaultConfig): string[] =>
  (c.faces.shapes.extras as Record<string, string[]>)[man] ?? [];

/** True for a shape of the mouth, jaw or tongue: a spoken line owns these while it plays. */
export const isMouthShape = (name: string, man?: string, c: ShowcaseConfig = defaultConfig): boolean =>
  name.startsWith("viseme_") ||
  name.startsWith("jaw") ||
  name.startsWith("mouth") ||
  name === "tongueOut" ||
  name === "cheekPuff" ||
  (man !== undefined && ownShapes(man, c).includes(name));

export const isEyeLook = (name: string): boolean => name.startsWith("eyeLook");
export const isBlink = (name: string): boolean => name === "eyeBlinkLeft" || name === "eyeBlinkRight";

/** Every shape of a man at 0. */
export const emptyShapes = (man: string, c: ShowcaseConfig = defaultConfig): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const n of shapeNames(man, c)) out[n] = 0;
  return out;
};
