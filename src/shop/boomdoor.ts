// THE BOOMBOX'S TAPE DOOR (the lead's B8306, B8324 and B8344, Dec 16, 2026). Eject opens the door with the tape
// still in it; the first Play from open reseats the tape and shuts the door (src/shop/items.ts, the boombox's row,
// keeps `tapeDoorOpen`, `tapeDoorMovedAtTick` and `tapeDoorOpenAtMove` in the room's state; the engine saves the
// three and mirrors them onto world.shop).
// What is here needs no page: where the door is on the thing, and how far open it stands on a tick, from those
// three fields and the tick alone (no memory of a frame: the same tick is drawn the same whenever it is drawn,
// after a save and in a replay too).
// The door as drawn is in src/shop/boomdoor3d.ts, laid by the same numbers.
import type { World } from "../core/world";

/**
 * The door in the boombox thing's own space (the middle of the table's kind box, the speakers toward +z), metres.
 * MEASURED on the model as the shop draws it on the thing (tests/shop.boomdoor.test.ts casts the drawn model
 * against these): the deck's face 63.9 mm before the middle, the tape drawn in it to 68.4, its reels to 73.0;
 * the deck 109.4 wide, from 106.4 to 21.3 under the middle; the kind's box ends 82.1 before the middle.
 */
export const BOOM_DOOR = {
  /** The hinge: the door's lower edge, across the whole door. */
  hingeY: -0.1064,
  hingeZ: 0.075,
  /** Half the door's width, its height from the hinge, and the width of the frame's four bars. */
  halfWideM: 0.0547,
  highM: 0.0851,
  barM: 0.008,
  /** The frame's back and front with the door shut (inside the kind's box). */
  frameBackZ: 0.079,
  frameFrontZ: 0.0815,
  /** The dark plate that closes the well behind the door (over the model's own drawn tape): its face. */
  wellZ: 0.0745,
  /** The tape that rides in the door: half its width, its lower and upper edge with the door shut, its back and front. */
  tapeHalfWideM: 0.041,
  tapeLowY: -0.0905,
  tapeHighY: -0.037,
  tapeBackZ: 0.075,
  tapeFrontZ: 0.0785,
  /** Full open: the door's turn about its hinge, its top toward +z, and how far the tape stands up out of it. */
  openRad: 0.6,
  liftM: 0.02,
  /** The ticks the door takes to swing open after the eject, and shut after the play that reseats the tape. */
  openTicks: 18,
  shutTicks: 15,
} as const;

const smooth = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const share01 = (x: unknown): number => (typeof x === "number" && x >= 0 && x <= 1 ? x : 0);

/**
 * How far open the door stands on a tick, 0 (shut) to 1 (full open). From the tick it last began to move it
 * swings from where it stood then (`openAtMove`) to full open over `openTicks`, or to shut over `shutTicks`: a
 * key pressed in the middle of a swing turns the door round where it is, with no jump, and the move is over the
 * same count of ticks after the key whatever was left of it. With no tick of a move (a night that begins) it
 * stands where the flag says. A tick before the move (an older tick drawn again) reads where it stood at the move.
 */
export const doorShare = (open: boolean, movedAtTick: number | null | undefined, openAtMove: number | null | undefined, tick: number): number => {
  if (typeof movedAtTick !== "number" || !Number.isFinite(movedAtTick) || !Number.isFinite(tick)) return open ? 1 : 0;
  const from = share01(openAtMove);
  const since = tick - movedAtTick;
  if (since <= 0) return from;
  return open ? from + (1 - from) * smooth(since / BOOM_DOOR.openTicks) : from * (1 - smooth(since / BOOM_DOOR.shutTicks));
};

/** The door's share on the world's tick, from world.shop alone. */
export const doorShareOf = (world: Readonly<World>): number => {
  const shop = world.shop;
  if (!shop) return 0;
  return doorShare(shop.tapeDoorOpen === true, shop.tapeDoorMovedAtTick, shop.tapeDoorOpenAtMove, world.tick);
};
