// THE MEN'S POINTS AT REST (the lead's ruling B205): the point the other men look at when they look at a
// man, and the place his lines sound from. They are numbers of the repository alone, the same on every
// machine whichever man it draws: nothing here reads a loaded file, the disk or the world, and nothing is
// kept. So the night and the sound's log do not change with the built files being on a machine or not.
//
//   seatedHead(man)   where the others look when they look at him (system.ts, lookPointOf)
//   soundPlaces()     each man's mouth by the sound's source names, for the one `setPlaces` of a night
//                     (src/core/systems.ts, makeSystems)
//
// A man whose built points are pinned (PINNED, below) gives those: Sal, from his scene's places.json. A man
// with none stays as he was (the plain seated head for a look, the stand-in's mouth at rest for the sound):
// Vince and Donnie, until their built men exist. Sal with no file would give the stand-in's own points at rest.
import { config, type ShowcaseConfig } from "../../../core/config";
import type { Vec3 } from "../../../core/world";
import type { ManName } from "../../../game/events";
import salPlaces from "../built/places.json";
import { CHARACTERS, mouthsAtRest } from "./api";
import { frameOf, MEN, plainSeatedHead, sizesOf, trunkAtRest } from "./pose";
import { add, mul, tidy3 } from "./vec";

/** A man's points as he sits at rest, room space, metres. A pinned file may hold more (the head's centre and radius, the hands' grips); these two are read. */
export interface RestPoints {
  /** The point between his eyes. */
  eyes: Vec3;
  /** His mouth. */
  mouth: Vec3;
}
export type Pinned = Partial<Record<ManName, RestPoints>>;

/** The two points of a pinned file (src/scenes/sal/built/places.json: made by `npm run sal:places`, held by tests/scene.sal.places.test.ts). */
export const pinnedOf = (file: { eyes: readonly number[]; mouth: readonly number[] }): RestPoints => ({ eyes: [file.eyes[0]!, file.eyes[1]!, file.eyes[2]!], mouth: [file.mouth[0]!, file.mouth[1]!, file.mouth[2]!] });

/**
 * THE ONE LINE (B205, a): the built men's points at rest, measured by their scene's tool and pinned in a
 * file of the repository. Sal's is there; a man with no file is not named.
 */
export const PINNED: Pinned = { Sal: pinnedOf(salPlaces) };

/**
 * The stand-in's own points at rest: the middle between the two eye marks of his face (draw.ts: 0.15 of the
 * head's radius up, 0.9 forward) and his mouth as `mouthsAtRest` gives it.
 */
export const standInRest = (man: ManName, c: ShowcaseConfig = config): RestPoints => {
  const ch = CHARACTERS[man];
  const sz = sizesOf(ch, c);
  const head = trunkAtRest(ch, c).head;
  return { eyes: tidy3(add(head, add(mul(frameOf(man, c).f, sz.head * 0.9), [0, sz.head * 0.15, 0]))), mouth: mouthsAtRest(c)[`${man}.mouth`]! };
};

/** Where the others look when they look at a man. */
export const seatedHead = (man: ManName, c: ShowcaseConfig = config, pinned: Pinned = PINNED): Vec3 => {
  const p = pinned[man];
  if (p) return [p.eyes[0], p.eyes[1], p.eyes[2]];
  return man === "Sal" ? standInRest(man, c).eyes : tidy3(plainSeatedHead(man, c));
};

/** Each man's mouth by the source names of the sound ("Sal.mouth"): what `setPlaces` is given before a night starts, the same in every mode. */
export const soundPlaces = (c: ShowcaseConfig = config, pinned: Pinned = PINNED): Record<string, Vec3> => {
  const out = mouthsAtRest(c);
  for (const man of MEN) {
    const p = pinned[man];
    if (p) out[`${man}.mouth`] = [p.mouth[0], p.mouth[1], p.mouth[2]];
  }
  return out;
};
