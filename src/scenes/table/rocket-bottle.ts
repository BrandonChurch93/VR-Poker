// kit/13:78. The stick can slide down an empty neck; the motor cannot. The bottle
// is an ordinary thing throughout. Only the released rocket records its support.
import type { HandSide, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import { forgetFloorPickup } from "./floor-pickup";
import { KINDS, qTurn } from "./kinds";
import { POUR, isOpen, mouthPointOf, placed } from "./pour";
import { SIM, groundAt, letFly, tipped } from "./things";

const half = KINDS.bottle_rocket.size[0] / 2;
// buildBottleRocket in shop/props3d: stick and cone radii, fitted across the box.
const stick = KINDS.bottle_rocket.size[1] / 2 * (0.0018 / 0.0092);

const delivered = (r: Readonly<Thing>) => r.kind === "bottle_rocket" && r.id !== "" && r.data.bought === r.id &&
  r.data.item === r.kind && r.owner === "You" && !r.data.path && !r.data.broken && placed(r);

function fits(b: Thing, r: Readonly<Thing>): boolean {
  if ((b.kind !== "whiskey_bottle" && b.kind !== "beer_bottle") || !isOpen(b) || tipped(b) ||
      b.where !== "table" || b.heldBy !== null || !b.asleep || b.data.path || b.data.fill !== 0 ||
      (b.data.neck ?? 0) !== 0 || b.data.on !== "felt" || qTurn(b.q, [0, 1, 0])[1] < 1 - SIM.eps) return false;
  const ground = groundAt(b.p[0], b.p[2]);
  if (ground.name !== "felt" || Math.abs(b.p[1] - ground.y - KINDS[b.kind].size[1] / 2) > SIM.eps) return false;
  const [x, lip, z] = mouthPointOf(b);
  const tail = qTurn(r.q, [-half, 0, 0]);
  const dx = r.p[0] - x, dz = r.p[2] - z;
  const clearance = POUR.mouthM[b.kind] - stick;
  // Both ends of the stick fit, not just the part currently at the lip. The
  // tail must already be inside. Neither X/Z nor the hand's turn will change.
  return r.p[1] >= lip - SIM.eps && r.p[1] + tail[1] < lip &&
    Math.hypot(dx, dz) <= clearance && Math.hypot(dx + tail[0], dz + tail[2]) <= clearance;
}

const support = (things: Readonly<ThingsSlice>, r: Readonly<Thing>): Thing | null => {
  if (typeof r.data.rocketBottle !== "string" || r.heldBy !== null || r.where !== "table" || !delivered(r)) return null;
  const b = things.list.find(t => t.id === r.data.rocketBottle);
  return b && b.p[0] === r.data.rocketX && b.p[2] === r.data.rocketZ && fits(b, r) ? b : null;
};

/** Shop may light a settled rocket, never a loose one, a stale pose or one still descending. */
export const rocketBottle = (things: Readonly<ThingsSlice>, rocket: Readonly<Thing>): Readonly<Thing> | null => {
  if (!rocket.asleep || !things.list.includes(rocket)) return null;
  const b = support(things, rocket);
  return b && Math.abs(rocket.p[1] - mouthPointOf(b)[1]) <= SIM.eps ? b : null;
};

/** Called only on an intentional live release. Reject throws, upward pulls and spinning tips. */
export function lowerRocket(world: World, id: string, side: HandSide, v: Vec3, w: Vec3): boolean {
  const list = world.things.list;
  const r = list.find(t => t.id === id);
  if (!r || !delivered(r) || r.heldBy !== side || r.where !== "hand" || world.game.over ||
      !world.shop.bought.some(row => row.uid === id && row.item === r.kind) || world.shop.held.some(row => row.uid === id) ||
      world.shop.gone.includes(id) || world.shop.usedUp?.includes(id) ||
      !(v[1] <= SIM.restSpeed && Math.hypot(...v) + half * Math.hypot(...w) < SIM.tipSpeed)) return false;
  const b = list.find(t => fits(t, r));
  if (!b || list.some(t => t.data.rocketBottle === b.id)) return false;
  r.data.rocketBottle = b.id;
  r.data.rocketX = b.p[0];
  r.data.rocketZ = b.p[2];
  r.heldBy = null;
  r.where = "table";
  r.v = [0, Math.min(0, v[1]), 0];
  r.w = [0, 0, 0];
  r.data.on = "bottle";
  forgetFloorPickup(r);
  return true;
}

function releaseSupport(r: Thing): void {
  delete r.data.rocketBottle;
  delete r.data.rocketX;
  delete r.data.rocketZ;
  if (r.data.on === "bottle") delete r.data.on;
  if (r.where === "table" && r.heldBy === null && !r.data.path) letFly(r, r.v, r.w);
}

/** Like carried glasses, omit the guided stick from the free solver's broad,
 * horizontal box test only. It remains in the list for the hands and drawer. */
export function guideRockets(things: ThingsSlice, tickHz: number, lifted: readonly Thing[]): readonly Thing[] {
  let both: Thing[] | undefined;
  for (const r of things.list) {
    if (r.kind !== "bottle_rocket" || r.data.rocketBottle === undefined) continue;
    const b = support(things, r);
    if (!b || (r.asleep && Math.abs(r.p[1] - mouthPointOf(b)[1]) > SIM.eps)) {
      releaseSupport(r);
      continue;
    }
    if (!r.asleep) {
      const lip = mouthPointOf(b)[1];
      r.v[1] -= SIM.gravity / tickHz;
      r.p[1] = Math.max(lip, r.p[1] + r.v[1] / tickHz);
      if (r.p[1] === lip) {
        r.v = [0, 0, 0];
        r.w = [0, 0, 0];
        r.asleep = true;
      }
    }
    (both ??= [...lifted]).push(r);
  }
  return both ?? lifted;
}

/** The free solver or a spill could have disturbed the support on this very step. */
export function checkRockets(things: ThingsSlice, lifted: readonly Thing[]): void {
  for (const r of lifted) if (r.kind === "bottle_rocket" && !support(things, r)) releaseSupport(r);
}
