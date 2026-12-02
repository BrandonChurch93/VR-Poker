// SHAPES BY NAME. Nothing in src/faces knows a number of a point or a place in a list: a shape is
// found by its name (faces.shapes in the config), a part of the head by the name of its node.
import { config as defaultConfig, shapeNames } from "../core/config";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";

/** The order in which men are told apart when two blinks would fall together. */
export const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/** The names of the head's parts (pipeline/blender/look/README.md). */
export const PARTS = { head: "head", eyeLeft: "eyeball_L", eyeRight: "eyeball_R" } as const;

/** The node of each man's own thing in his head file. Vince's and Donnie's are named when their heads exist. */
export const OWN_THING: Readonly<Record<string, string>> = { Sal: "cigar" };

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

/**
 * Where a man's own thing (Sal's cigar) sits on the lip: its rest place plus, for every shape, the
 * shape's value times the move the head file gives for it (`extras.rideM` of the thing's node:
 * one [x, y, z] in metres a shape NAME, in the space of the thing's parent). A move only, no turn.
 * A shape the file does not list moves nothing.
 */
export const rideOf = (
  rest: readonly [number, number, number],
  rideM: Readonly<Record<string, readonly number[]>>,
  shapes: Readonly<Record<string, number>>,
): [number, number, number] => {
  let x = rest[0], y = rest[1], z = rest[2];
  for (const name in rideM) {
    const w = shapes[name] ?? 0;
    const m = rideM[name]!;
    if (w === 0 || m.length < 3) continue;
    x += w * m[0]!;
    y += w * m[1]!;
    z += w * m[2]!;
  }
  return [x, y, z];
};
