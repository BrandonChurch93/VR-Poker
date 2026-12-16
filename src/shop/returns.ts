// DONNIE'S HAND GIVEN BACK (kit/13-SHOP.md, section 6: at step 3 he gives a slap, a fast fist or a pat "back lightly";
// the lead's B8209 and B8211, Dec 15, 2026: "capture source position and since in world.shop on the actual event,
// impact after 16 puppet steps (64 ticks), with Donnie return on the player's right cheek (slap) or shoulder (pat)").
//
// On the tick his step 3 answers a bare hand (src/shop/temper.ts: donnie_return_slap, donnie_return_pat) a row stands
// in world.shop.returns, `{ man: "Donnie", how, at, since, impactTick }`: `at` the place on the player it lands on,
// taken from his head on that tick (the cheek and the shoulder of src/shop/engine.ts, resolveSoundPlacement). The row
// stands from `since` through `impactTick`. THE SOUND (hit.slap, hit.pat) IS ASKED FOR ON impactTick, at the cheek or
// the shoulder as it is then; before B8211 it was asked for on the tick of the event. The talk's names (the event and
// temper.donnie.3) are raised on the tick of the event as before. No arm of his moves here (the men's and the lead's).
import type { Vec3 } from "../core/world";

export const RETURNS = {
  /** Ticks from the event to the hand's landing: 16 steps of a man's body (4 ticks each). */
  impactTicks: 64,
} as const;

export interface ShopReturn {
  man: "Donnie";
  how: "slap" | "pat";
  /** Where it lands, room metres, as his head was on the tick `since`. */
  at: Vec3;
  since: number;
  impactTick: number;
}

/** The sound of a return and the place it is asked from (the engine's own names of the cheek and the shoulder). */
export const RETURN_SOUND = {
  slap: { id: "hit.slap", source: "player.cheek" },
  pat: { id: "hit.pat", source: "player.shoulder" },
} as const;
