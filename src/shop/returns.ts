// DONNIE'S HAND GIVEN BACK (kit/13-SHOP.md, section 6: at step 3 he gives a slap, a fast fist or a pat "back lightly";
// the lead's B8209 and B8211, Dec 15, 2026: "capture source position and since in world.shop on the actual event,
// impact after 16 puppet steps (64 ticks), with Donnie return on the player's right cheek (slap) or shoulder (pat)").
//
// On the tick his step 3 answers a bare hand (src/shop/temper.ts: donnie_return_slap, donnie_return_pat) a row stands
// in world.shop.returns, `{ man: "Donnie", how, at, since, impactTick }`: `at` the place on the player it lands on,
// taken from the player's current head, including while the player sits back during his reach. The row
// stands from `since` through `impactTick`. THE SOUND (hit.slap, hit.pat) IS ASKED FOR ON impactTick, at the cheek or
// the shoulder as it is then; before B8211 it was asked for on the tick of the event. The talk's names (the event and
// temper.donnie.3) are raised on the tick of the event as before. No arm of his moves here (the men's and the lead's).
import type { ShowcaseConfig } from "../core/config";
import type { Vec3, World } from "../core/world";
import { shell } from "../scenes/room/index";
import { placeOf } from "../sound/places";

export const RETURNS = {
  /** Ticks from the event to the hand's landing: 16 steps of a man's body (4 ticks each). */
  impactTicks: 64,
  /** Allow for the player's full-speed sit-back during the reach (MOUSE_LEAN, metres per second). */
  retreatMPerSecond: 0.7,
} as const;

export interface ShopReturn {
  man: "Donnie";
  how: "slap" | "pat";
  /** Current right cheek or shoulder, room metres. Only the clock is fixed at launch. */
  at: Vec3;
  since: number;
  impactTick: number;
}

/** The sound of a return and the place it is asked from (the engine's own names of the cheek and the shoulder). */
export const RETURN_SOUND = {
  slap: { id: "hit.slap", source: "player.cheek" },
  pat: { id: "hit.pat", source: "player.shoulder" },
} as const;

const offset = { slap: [0.08, -0.05], pat: [0.18, -0.22] } as const;

export function seatedReturn(how: ShopReturn["how"], c: ShowcaseConfig): Vec3 {
  const [x, y] = offset[how];
  return [x, c.seat.eyeHeightM + y, c.seat.tableDiameterM / 2 + 0.3];
}

/** One target for the shop, the sound and the reaching arm. Hands step before
 * the men, and the shop steps after them, so read the head, not last tick's row.
 * Reuse an unchanged point but never edit a point in a recorded world. */
export function returnAt(world: Readonly<World>, how: ShopReturn["how"], c: ShowcaseConfig, was?: Vec3 | null): Vec3 {
  const h = world.hands.head.p;
  const valid = h?.length === 3 && Number.isFinite(h[0]) && Number.isFinite(h[1]) && Number.isFinite(h[2]);
  const p: Vec3 = valid ? h : placeOf("seat:You", world, c) ?? [0, c.seat.tableHeightM, 0];
  const x = Math.min(shell.xRight, Math.max(shell.xLeft, p[0] + (valid ? offset[how][0] : 0)));
  const y = Math.min(shell.ceiling, Math.max(0, p[1] + (valid ? offset[how][1] : 0)));
  const z = Math.min(shell.zOutside, Math.max(shell.zBack, p[2]));
  return was && was[0] === x && was[1] === y && was[2] === z ? was : [x, y, z];
}
