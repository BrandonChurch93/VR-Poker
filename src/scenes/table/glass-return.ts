// Shop §§6–7. One playable glass throughout. The reach borrows idle time;
// it never orders a move, delays a turn or writes to the man's state.
import { config } from "../../core/config";
import { staringBack } from "../../core/stare";
import type { ClockNumbers } from "../../core/tick";
import type { Thing, ThingsSlice, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { cashPoseAt } from "../men/cashplay";
import { gestureFree } from "../men/gesture";
import { knownNextTick } from "../men/known";
import { hasPhysical } from "../men/physicals";
import { carriedGlassOf, glassManOf } from "./glasshold";
import { hyp2 } from "./hyp";
import { kindOf, plainRadius, qAxis, qMul, qTurn, qUnit, unit, yawOf } from "./kinds";
import { footprintOf, gapBetween, LANDING, shapeAt } from "./landing";
import { placeOf, SEATS, TABLE } from "./layout";
import { isLetGoThing } from "./letgo";
import { homeOf } from "./queries";
import { layAt, thingById } from "./things";

// Ticks of approach, carrying and withdrawal, at the table clock.
// Fit the set-down before even the next man's ante (30 ticks).
const REACH = 10, CARRY = 19, RELEASE = 12;
const ease = (v: number) => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
const upright = kindOf("glass");
const side = (man: ManName): Vec3 => {
  const { facing: [x, z], at: [cx, cz], solidRadius } = SEATS[man];
  const [gx, gz] = placeOf("glass." + man).at;
  // The glass rises outside the rail. Its home line can pass through the
  // owner's seat here; move only sideways, on the same flank as the glass.
  const edge = TABLE.radius + 0.06;
  const along = x ? -x * edge - cx : -z * edge - cz;
  const clear = solidRadius + plainRadius(upright) + LANDING.clearLeastM;
  const minimum = Math.sqrt(Math.max(0, clear * clear - along * along));
  const lateral = x ? gz - cz : gx - cx;
  const offset = lateral < 0 ? Math.min(lateral, -minimum) : Math.max(lateral, minimum);
  return [x ? -x * edge : cx + offset, TABLE.feltY - 0.06, z ? -z * edge : cz + offset];
};

// A bowl can stop on the glass's old spot. Search only the immediate
// neighbourhood, never another seat or the rail. Do not push a blocker.
function restNear(things: ThingsSlice, glass: Thing, x: number, z: number) {
  const blockers = things.list.filter(t => t !== glass && t.where === "table" &&
    hyp2(t.p[0] - x, t.p[2] - z) < 0.4).map(footprintOf);
  const delta = LANDING.clearLeastM;
  for (let ring = 0; ring <= 6; ring++) {
    for (let i = 0; i < (ring ? 16 : 1); i++) {
      const a = i * Math.PI / 8;
      const px = x + ring * 0.02 * Math.cos(a), pz = z + ring * 0.02 * Math.sin(a);
      if (hyp2(px, pz) + upright.size[0] / 2 + delta > TABLE.feltRadius) continue;
      const shape = shapeAt(upright, px, pz, 0);
      if (blockers.every(b => gapBetween(shape, b) >= delta)) return { x: px, z: pz };
    }
  }
  return null;
}

// A release plans around the things already standing on its home. Leave that
// obstacle in place until the player's piece has settled, even on a guided path.
function blocksRelease(things: ThingsSlice, glass: Thing) {
  for (const t of things.list) {
    if (!isLetGoThing(t) || (t.heldBy === null && t.data.letGo !== true &&
        !(t.data.path && typeof t.data.goN === "number"))) continue;
    const home = homeOf(things, t);
    if (home && gapBetween(footprintOf(glass), shapeAt(kindOf(t.kind), ...home.at, yawOf(home.q))) <
        LANDING.clearLeastM) return true;
  }
  return false;
}

function ready(world: World, man: ManName, tick: number, clock: ClockNumbers, need: number) {
  const s = world.men[man];
  if (!s || world.game.over || s.action !== "idle" || !gestureFree(s, tick) || hasPhysical(s) ||
      s.replacingPick?.since != null || s.replacingCigar?.since != null ||
      s.handback || s.catchMotion || s.dip || s.counter || s.homing || s.showdownLoss ||
      (s.gesture && !s.gesture.done) || s.inbox.some(r => r.action) || s.lineId ||
      (s.faceLineUntil && s.faceLineUntil > tick) || staringBack(man, s, tick, config) ||
      (man === config.game.dealer && world.game.view?.stage === "deal") ||
      cashPoseAt(world, man, tick, clock.tickHz / clock.puppetStepHz)) return false;
  if (world.talk.speaking.some(l => l.speaker === man && l.startTick <= tick && l.endTick > tick &&
      (l.cutTick == null || l.cutTick > tick))) return false;
  const until = tick + need;
  if (s.from.length && s.nextBusinessAt <= until) return false;
  // The dealer can be called on by another seat's move, before his own
  // next turn: he takes folds, turns to the next bettor and deals swaps.
  // A live player can act immediately. Never hold up the cards to finish a lift.
  const step = world.game.pending;
  if (man === config.game.dealer && (step?.what === "turn" || step?.what === "draw") &&
      (step.actor === "You" || (world.game.nextStepTick ?? tick) <= until)) return false;
  return knownNextTick(world, man, s, tick, clock.tickHz, true, true) > until;
}

// Inert fragments have no Thing, grip, refill or second glass. Multiple
// breaks can be visible before the player looks away between hands.
interface Debris { p: Vec3; data: Thing["data"] }
export function glassDebris(t: Thing): Debris[] {
  if (typeof t.data.glassDebris !== "string") return [];
  try {
    const rows = JSON.parse(t.data.glassDebris);
    return Array.isArray(rows) ? rows.filter(d => d?.data?.broken === true &&
      Array.isArray(d.p) && d.p.length === 3 && d.p.every(Number.isFinite)) : [];
  } catch { return []; }
}

function replace(t: Thing, man: ManName) {
  const { tip, brokeTick, brokeFill, brokeOn } = t.data;
  t.data.glassDebris = JSON.stringify([...glassDebris(t), { p: t.p, data: { broken: true, tip, brokeTick, brokeFill, brokeOn } }]);
  delete t.data.broken;
  delete t.data.brokeTick;
  delete t.data.brokeOn;
  delete t.data.brokeFill;
  t.data.fill = 0;
  t.data.tip = false;
  t.p = side(man);
  t.q = [0, 0, 0, 1];
}

// Swing about the horizontal hinge of the fall. Unwinding the glass's
// yaw as well would spin the point under the finger around the tumbler.
const vertical: Vec3 = [0, 1, 0];
function tiltFrame(g: Thing) {
  const [x, y, z] = g.data.broken ? vertical : qTurn(g.q, vertical);
  const span = hyp2(x, z);
  const hinge: Vec3 = span > 1e-8 ? [z / span, 0, -x / span] : [1, 0, 0];
  return { hinge, angle: Math.atan2(span, y) };
}

// Choose the wall facing the wrist, expressed with the glass upright.
// If that wall is underneath, reach around the nearer flank instead.
// Choose once, not by projecting the approach afresh on every tick.
function wall(g: Thing, man: ManName): Vec3 {
  const [x, z] = SEATS[man].facing;
  const near = unit([-x - 0.4 * z, 0, -z + 0.4 * x]);
  const { hinge: [hx, , hz], angle } = tiltFrame(g);
  const across = near[0] * hx + near[2] * hz;
  const down = near[2] * hx - near[0] * hz;
  if (angle < 1e-8 || down <= 0) return near;
  // An end-on fall has no nearer flank. Bias to one side and above
  // the centre line rather than normalising a vanishing projection.
  const flank = Math.abs(across) < 1e-8 ? 1 : Math.sign(across);
  return unit([flank * hx + 0.2 * hz, 0, flank * hz - 0.2 * hx]);
}

export function glassReturnAt(things: ThingsSlice, man: ManName, tick: number) {
  const g = thingById(things, "glass." + man);
  const since = g?.data.glassSince;
  if (!g || typeof since !== "number" || g.heldBy || g.owner !== man || g.data.path) return null;
  const age = tick - since;
  const share = ease(Math.min(age / REACH, (REACH + CARRY + RELEASE - age) / RELEASE));
  if (share <= 0) return null;
  const { glassGripX, glassGripZ } = g.data;
  const grip: Vec3 = typeof glassGripX === "number" && typeof glassGripZ === "number"
    ? [glassGripX, 0, glassGripZ] : wall(g, man);
  const { hinge, angle } = tiltFrame(g);
  const n = qTurn(qAxis(hinge, angle), grip);
  // Approach below the rail, never down to the floor. The original glass
  // stays put until the pickup tick, so a change of view can still cancel.
  const r = plainRadius(upright), p = g.data.broken || g.where === "floor" ? side(man) : g.p;
  const at: Vec3 = [p[0] + r * n[0], p[1] + r * n[1], p[2] + r * n[2]];
  return { at, share, since };
}

export function stepGlassReturn(world: World, g: Thing, tick: number, clock: ClockNumbers, floorUnseen = false) {
  const man = glassManOf(g);
  if (!man || g.owner !== man || g.data.bought) return;
  const d = g.data;
  const [homeX, homeZ] = placeOf(g.id).at;
  const age = typeof d.glassSince === "number" ? tick - d.glassSince : 0;
  if (age > REACH + CARRY) {
    if (age >= REACH + CARRY + RELEASE || g.heldBy || !g.asleep || d.broken) {
      delete d.glassSince; delete d.glassGripX; delete d.glassGripZ;
    }
    return;
  }
  if (age <= REACH) {
    const displaced = d.broken ? g.where === "shards" : g.where === "floor" ? floorUnseen :
      g.where === "table" && (d.tip || (hyp2(g.p[0] - homeX, g.p[2] - homeZ) >= upright.size[0] / 2 &&
        (g.p[0] !== d.glassRestX || g.p[2] !== d.glassRestZ)));
    if (!g.asleep || g.heldBy || d.path || !displaced ||
        (g.where === "table" && !d.tip && !d.broken && blocksRelease(world.things, g)) ||
        !ready(world, man, tick, clock, REACH + CARRY - age) || carriedGlassOf(world, g, tick)) {
      delete d.glassSince;
      return;
    }
    if (!age) d.glassSince = tick;
    if (age < REACH) return;
    const down = restNear(world.things, g, homeX, homeZ);
    if (!down) { delete d.glassSince; return; }
    d.glassRestX = down.x; d.glassRestZ = down.z;
    if (d.broken) replace(g, man);
    else if (g.where === "floor") g.p = side(man);
    const grip = wall(g, man);
    d.glassGripX = grip[0]; d.glassGripZ = grip[2];
    g.where = "man";
    d.glassX = g.p[0]; d.glassY = g.p[1]; d.glassZ = g.p[2];
  }
  // Once picked up, finish setting it down even if a new order takes
  // priority over the overlay. No order can strand it in a man's hand.
  const u = (age - REACH) / CARRY;
  const x = Number(d.glassRestX), z = Number(d.glassRestZ);
  const across = ease((u - 0.22) / 0.64);
  const up = TABLE.feltY + 0.15;
  const y = up - (up - Number(d.glassY)) * (1 - ease(u / 0.45)) -
    (up - TABLE.feltY - upright.size[1] / 2) * ease((u - 0.65) / 0.35);
  g.p = [Number(d.glassX) * (1 - across) + x * across, y, Number(d.glassZ) * (1 - across) + z * across];
  const { hinge, angle } = tiltFrame(g);
  g.q = qUnit(qMul(qAxis(hinge, -angle * ease(u / 0.42)), g.q));
  if (u < 1) return;
  delete d.glassX; delete d.glassY; delete d.glassZ;
  d.tip = false;
  layAt(world.things, g, x, z, g.q);
  world.things.happened.push({ what: "came_back", id: g.id, on: man, at: [...g.p], speed: 0 });
}
