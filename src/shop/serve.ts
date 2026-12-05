// The serve, as it is drawn (kit/13-SHOP.md, section 4): Sal "reaches under his side of the table and slides the
// thing across the felt to where the player can take it". The engine keeps the serve's clock (src/shop/buying.ts)
// and writes it to world.shop.serve. From that alone this file says where the sliding thing is at a tick.
// Sal's own hand, which pushes it, is the unit sal's.
import { config, type ShowcaseConfig } from "../core/config";
import type { ShopServe } from "../core/world";
import { TABLE } from "../scenes/table/layout";
import { ACTIVE_PROP_SLOTS } from "./props3d";

/** Sal's side of the felt, where the thing is set down before it is pushed: this far inside the felt's edge. */
export const SERVE_FROM_EDGE_M = 0.085;
/** The nearest to the felt's edge a thing is ever set down. */
export const SERVE_NEAREST_EDGE_M = 0.05;
/** How far to the side of the table's middle line the thing starts, as a part of where it will come to rest. */
export const SERVE_FROM_SIDE = 0.4;
export const SERVE_FROM_SIDE_MOST_M = 0.15;
/** How far the thing is turned from its resting turn when it is set down, in radians: it turns as it slows. */
export const SERVE_TURN = 0.6;

export interface ServePose {
  x: number;
  z: number;
  yaw: number;
  /** 0 when it is set down, 1 when it has come to rest. */
  along: number;
  /** Metres a second along the felt. */
  speed: number;
}

/** The slot a thing bought as the `index`-th of the night comes to rest in. Past the last slot it is the last. */
export const serveSlot = (index: number) => ACTIVE_PROP_SLOTS[Math.min(Math.max(0, Math.floor(Number.isFinite(index) ? index : 0)), ACTIVE_PROP_SLOTS.length - 1)];

/** Where the slide begins and ends, on the felt. */
export const servePath = (index: number) => {
  const slot = serveSlot(index);
  const x = Math.max(-SERVE_FROM_SIDE_MOST_M, Math.min(SERVE_FROM_SIDE_MOST_M, slot.x * SERVE_FROM_SIDE));
  // Sal sits at -z. A slot that is nearer to him than the place of setting down gets a short push from behind it.
  const z = Math.max(-(TABLE.feltRadius - SERVE_NEAREST_EDGE_M), Math.min(-(TABLE.feltRadius - SERVE_FROM_EDGE_M), slot.z - 0.06));
  return { from: [x, z] as [number, number], to: [slot.x, slot.z] as [number, number], yawFrom: slot.yaw + (slot.x >= 0 ? SERVE_TURN : -SERVE_TURN), yawTo: slot.yaw };
};

/**
 * The sliding thing at `tickNow` (a tick, or a point inside one), for the thing that will be the `slot`-th bought
 * tonight (from 0: world.shop.bought.length while it slides). Null when nothing slides. It is pushed once and
 * slows evenly to a stop, as a thing does that rubs on felt: the way gone is 1 - (1 - t)^2.
 */
export const servePoseAt = (serve: ShopServe | null | undefined, slot: number, tickNow: number, c: ShowcaseConfig = config): ServePose | null => {
  if (!serve || serve.phase !== "sliding") return null;
  const ticks = Math.max(1, Math.round(c.shop.slideAcrossSeconds * c.clock.tickHz));
  const t = Math.min(1, Math.max(0, (tickNow - serve.since) / ticks));
  const along = 1 - (1 - t) * (1 - t);
  const path = servePath(slot);
  const far = Math.hypot(path.to[0] - path.from[0], path.to[1] - path.from[1]);
  return {
    x: path.from[0] + (path.to[0] - path.from[0]) * along,
    z: path.from[1] + (path.to[1] - path.from[1]) * along,
    yaw: path.yawFrom + (path.yawTo - path.yawFrom) * along,
    along,
    speed: (far * 2 * (1 - t)) / c.shop.slideAcrossSeconds,
  };
};
