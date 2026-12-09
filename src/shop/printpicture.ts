// THE PRINT'S PICTURE (kit/13-SHOP.md, the camera's row: "a print slides out and comes up over a few seconds into
// what the camera saw"; the lead's B5253 (4), Dec 9, 2026). The bars are words in
// kit/notes/shop/PRINT-PICTURE-BARS.md on the shop's notes branch, pushed before any line here.
//
// NOT BUILT. This file holds the names the rows of tests/shop.printpicture.test.ts ask for, each with an answer
// that says "not built" (no pair, no share, no slot, no lens, never in time), so that the rows are SEEN FAILING on
// what they ask and not on a name that is not there. The numbers are the bars' own, each said there with where it
// comes from; a number marked DEFAULT there is the shop's and stands until the lead strikes it.
import { config, type ShowcaseConfig } from "../core/config";
import type { Quat, ShopPrint, Thing, Vec3, World } from "../core/world";

export const PRINT_PICTURE = {
  /** The target's side in px, on both tiers (bar P3). */
  px: 512,
  /** The field: the part of the face that carries the picture, a square of this side, metres (bar P4). */
  fieldM: 0.079,
  /** The field's distance in from the two long edges and from the short edge away from the wide border, metres. */
  borderM: 0.0045,
  /** The field's distance in from the short edge of the wide border, metres. */
  wideBorderM: 0.0235,
  /** The lens's angle, both ways, degrees, and its near plane from the front of the lens glass, metres (bar P5). */
  lensDegrees: 45,
  nearM: 0.05,
  /** The middle of the front of the lens glass in the camera thing's own space, metres (MEASURED on the film tier's model). */
  lensAt: [0, 0.01411, 0.02695] as Vec3,
  /** The latest a print's row may first be met by a drawn sample, in ticks after the snap's tick, in a capture (bar P2). */
  captureLateTicks: 2,
  /** A print's thing is first in the room this many ticks after the snap's tick (MEASURED 12:35 PM MT, Dec 9; the row of 8 shots holds it). */
  thingLateTicks: 2,
} as const;

/** The thing of a print's row in the room, or null: from the newest back, out of the world alone (the lead's B5282 (2)). */
export const thingOfPrint = (_world: Readonly<World>, _row: Readonly<ShopPrint>): Thing | null => null;

/** How far the picture has come up at a tick, 0 (the plain face) to 1 (the picture), by the row's own two ticks (bar P6). */
export const developShare = (_tick: number, _row: Readonly<Pick<ShopPrint, "tick" | "developedAt">>): number => 0;

/** Was the row first met by a drawn sample in time for the lens's draw to be the snap's (bar P2). */
export const snapInTime = (_sampleTick: number, _snapTick: number, _live: boolean, _c: ShowcaseConfig = config): boolean => false;

/** The lens of a camera thing in the room: where the draw is made from, and its turn (the draw looks down its own -z). */
export const lensOf = (_camera: Readonly<Pick<Thing, "p" | "q">>): { p: Vec3; q: Quat } | null => null;

/**
 * Which target a kept print's picture is in (bar P10): at most `cap` are ever made; a print that is no longer kept
 * gives its target to the next one.
 */
export class PictureSlots {
  /** How many targets have been made since the night's drawer came up. */
  made = 0;
  constructor(readonly cap: number) {}
  /** The slot of a print, or null when it has none. */
  slotOf(_print: string): number | null {
    return null;
  }
  /** Gives the print a slot, letting go the slots of prints not in `kept`. Null when none can be had. */
  take(_print: string, _kept: readonly string[]): { slot: number; made: boolean } | null {
    return null;
  }
  /** How many slots hold a print now. */
  get held(): number {
    return 0;
  }
}
