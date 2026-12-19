// The serve the shop has ended while Sal's hand is still on its way home: the timing alone, with nothing drawn.
//
// The lead's B12327: the shop's question "has he a hand for a dart" (src/shop/system.ts, dartHandFree) and his
// body's "is the serve over" (src/scenes/sal/built/serve.ts; src/scenes/sal/puppet/system.ts) must be one
// predicate, and the shop must not load the drawn serve (three) to ask it. This file is that predicate and its two
// counts, moved here word for word from src/scenes/sal/built/serve.ts (B3114); it reads the world's things and
// the tick, and imports types only.
import type { ShopServe, Thing } from "../core/world";

/** Ticks of the short push after the thing is down, and of the hand's and the lean's way home after it. */
export const SERVE_PUSH_TICKS = 8;
export const SERVE_RETURN_TICKS = 68;

/**
 * B3114: the serve the shop has ended while Sal's hand and trunk are still on their way home. The shop clears
 * `world.shop.serve` on the tick the thing comes to rest (the way's `restTick`); the plan brings his hand and his
 * lean home over SERVE_PUSH_TICKS + SERVE_RETURN_TICKS after `downTick`, which is later. The record is made again
 * from the thing's kept numbers, so it stays a function of the world and the tick alone. Null where no bought
 * thing came down over the felt within that many ticks before `tick`.
 */
export const serveAfterOf = (things: readonly Thing[] | undefined, tick: number): ShopServe | null => {
  if (!things || !Number.isFinite(tick)) return null;
  let best: Thing | null = null;
  let bestDown = -Infinity;
  for (const t of things) {
    if (!t || typeof t.data?.bought !== "string") continue;
    const t0 = Number(t.data.pathT0);
    const fly = Number(t.data.pathFly);
    if (!Number.isFinite(t0) || !Number.isFinite(fly) || fly <= 0) continue;
    const down = t0 + fly;
    if (tick > down && tick < down + SERVE_PUSH_TICKS + SERVE_RETURN_TICKS && down > bestDown) {
      best = t;
      bestDown = down;
    }
  }
  if (!best) return null;
  return { uid: String(best.data.bought), item: typeof best.data.item === "string" ? best.data.item : "", phase: "sliding", since: Number(best.data.pathT0) };
};
