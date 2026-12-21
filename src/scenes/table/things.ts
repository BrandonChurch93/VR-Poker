// THE LOOSE THINGS: a small solver of this folder's own (kit/03-METHOD.md, The table and loose things).
//
// Why our own and not the SDK's physics: the end state must be the same from the same seed twice, and the
// whole state must be plain data in world.things (src/core/CONTRACT.md, A), stepped in Node with no browser.
// An engine that keeps its bodies inside itself cannot be written into a take or rebuilt from the world.
// This solver keeps nothing outside the list it is given, uses only + - * / and Math.sqrt on doubles in a
// fixed order, and takes clock.physicsSubsteps steps of the same length every tick.
//
// How nothing gets through anything:
//   - The table, the two side spots and the floor are one height map: at every place seen from above there
//     is one top. A thing's underside may never be lower than the top under its middle.
//   - The sides of those solids, the walls and the men are upright faces. A thing lower than a solid's top
//     may never move its middle (with its radius) into that solid.
//   - Every step's move is cut into pieces no longer than SIM.pieceM and each piece is tested, so a fast
//     thing is swept along its path. A thin thing is safe however thin: the test compares its underside
//     with the top, it does not ask the step to notice an overlap.
//   - Flat things (cards, bills, stacks, caps) are laid to rest by rule on whatever flat things lie under
//     their middle.
import type { ClockNumbers } from "../../core/tick";
import type { Quat, Thing, ThingHappening, ThingsSlice, Vec3 } from "../../core/world";
import { CRATE, LINE, REST_CLEAR_M, ROOM, SEATS, SIDE_TABLE, TABLE, placeOf, type Box } from "./layout";
import { KINDS, hasKind, kindOf, plainRadius, qAxis, qLying, qMul, qOnItsSide, qTurn, qUnit, yawOf, type Kind } from "./kinds";
import { hyp2, hyp3 } from "./hyp";
import { dieSnap } from "./dieface";
import { forgetFloorPickup } from "./floor-pickup";
import { door, shell } from "../room/layout";
import { restUnder, solids, stopAtSolids } from "../room/solids";

export const SIM = {
  gravity: 9.81,
  /** The longest piece of path tested at once, metres. */
  pieceM: 0.02,
  /** Heights closer than this are the same height. */
  eps: 1e-7,
  /** Slower than this, on something, for restTicks ticks: asleep. */
  restSpeed: 0.02,
  restTicks: 6,
  /** A fall slower than this does not bounce. */
  bounceMin: 0.35,
  /** No thing is thrown faster than this, metres a second. */
  maxSpeed: 18,
  /** Maximum angular speed accepted from external spin inputs, rad/s. */
  maxSpin: 100,
  /** A knock from another thing faster than this puts a tall thing on its side. */
  tipSpeed: 0.45,
  /** A held thing dipped less than this into a top lies on the top; deeper, it is put outside the side. */
  dipM: 0.12,
  /** How much of its speed a thing keeps off a wall, a man or the side of the table. */
  wallBounce: 0.25,
  /**
   * A flat thing wider than the rail (today the house card: 0.125 m against the rail's 0.083 m) cannot lie
   * on the rail, nor on the felt with an end up the rail's inner face: it slides toward the middle of the
   * table at this speed, metres a second, until the whole of it lies on the felt. kit/13-SHOP.md, line 29:
   * the house card "lies on the player's side of the table".
   */
  railSlipSpeed: 0.3,
  /**
   * A thing that has come down on a man's head or shoulders goes off him sideways at this speed, m/s (20 mm
   * a tick at 60 Hz), and does not fall while it is on him (movePiece, "it came down on him").
   */
  offManSpeed: 1.2,
  /** Minimum ticks between repeated physics impact events for the same thing and surface (~50 ms at 60 Hz). */
  impactCooldownTicks: 3,
  /**
   * A thing of letgo.ts that the player has let go (`data.letGo`) never moves faster than this, metres a second,
   * falling or sliding, until it lies: 55 mm in a tick at 60 ticks a second, under B528's 60 mm (the lead's
   * B1295, 3: "no step over 60 mm a tick"). A free fall alone passes 3.6 m/s after 0.66 m.
   */
  letGoSpeed: 3.3,
} as const;

/** Clamps a 3D point to finite coordinates inside the room bounds (`ROOM`), for safe spatial audio & event placement. */
export const clampInRoom = (at: Vec3): Vec3 => {
  const rx = Array.isArray(at) ? at[0] : NaN;
  const ry = Array.isArray(at) ? at[1] : NaN;
  const rz = Array.isArray(at) ? at[2] : NaN;
  const x = Number.isFinite(rx) ? Math.min(ROOM.x1, Math.max(ROOM.x0, rx)) : (rx === Infinity ? ROOM.x1 : rx === -Infinity ? ROOM.x0 : 0);
  const y = Number.isFinite(ry) ? Math.min(ROOM.ceiling, Math.max(0, ry)) : (ry === Infinity ? ROOM.ceiling : ry === -Infinity ? 0 : TABLE.feltY);
  // (What a thing does in the doorway or behind the beads is said at the back wall's own face: the row's place stays in the room's box.)
  const z = Number.isFinite(rz) ? Math.min(ROOM.z1, Math.max(ROOM.z0, rz)) : (rz === Infinity ? ROOM.z1 : rz === -Infinity ? ROOM.z0 : 0);
  return [x, y, z];
};

/** Clamps an event speed to a finite non-negative number bounded by `SIM.maxSpeed`. */
export const sanitizeEventSpeed = (speed: number): number =>
  Number.isFinite(speed) ? Math.max(0, Math.min(SIM.maxSpeed, speed)) : 0;

/** Replaces non-finite velocity components with 0 and clamps magnitude to `maxSpeed` without overflow or Infinity*0 NaNs. */
export const clampVelocity = (v: Vec3, maxSpeed: number = SIM.maxSpeed): Vec3 => {
  if (!Array.isArray(v) || v.length < 3) return [0, 0, 0];
  const x = Number.isFinite(v[0]) ? v[0] : 0;
  const y = Number.isFinite(v[1]) ? v[1] : 0;
  const z = Number.isFinite(v[2]) ? v[2] : 0;
  const speed = hyp3(x, y, z);
  if (!Number.isFinite(speed)) {
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    if (!Number.isFinite(m) || m === 0) return [0, 0, 0];
    const nx = x / m;
    const ny = y / m;
    const nz = z / m;
    const n = hyp3(nx, ny, nz) || 1;
    return [(nx / n) * maxSpeed, (ny / n) * maxSpeed, (nz / n) * maxSpeed];
  }
  if (speed > maxSpeed) {
    const keep = maxSpeed / speed;
    return [x * keep, y * keep, z * keep];
  }
  return [x, y, z];
};

/** Replaces non-finite angular velocity components with 0 and caps spin magnitude to `SIM.maxSpin`. */
export const sanitizeSpin = (w: Vec3): Vec3 => clampVelocity(w, SIM.maxSpin);

export const isFlat = (t: Thing): boolean => Boolean(t && hasKind(t.kind) && kindOf(t.kind).flat);
export const tipped = (t: Thing): boolean => Boolean(t?.data?.tip === true);
/**
 * THE BOWL'S SEAT (the lead's B3818 (2), Dec 8, 2026: "a hand led level from its rest into the bowl pushes the
 * bowl off the side table and no peanut is made. That is how a player reaches for a peanut"; of the two
 * trials he named, "it stands in a seat on the side table").
 *
 * The bowl of peanuts standing on its foot at its place on the side table (no farther from it than `nearM`)
 * is in its seat: the flat of a hand does not push it (queries.ts, pushWith) and a thing that slides or is
 * pushed into it does not move it (pushApart: the other thing takes the whole of the bounce and of the way
 * apart). MEASURED before it: a hand led level into it at 60 mm a tick sent it 1,585 mm to the floor, and a
 * hand led straight from its rest pushed the cigar box into it. Taken out of its seat (held, carried, put
 * down elsewhere, on its side) it is as any thing; set back at its place it is in its seat again.
 *
 * NOT A WALL (the lead's B3861 (1): "a bowl that stands like a wall under a hard throw is not taken"): a
 * thing that meets it faster than `holdsUnder` knocks it out of its seat: that meeting is solved by weight
 * as any two things', and the bowl, moving, is in no seat until it lies still at its place again. The number
 * is between two meetings MEASURED in a night (night.later, seed 1987) by their hit rows' speed: the cigar
 * box pushed into it by the hand that reaches meets it at 0.54 m/s (and gave the bowl with no seat 0.37 m/s
 * at most); the slowest of the hands' unit's tosses that meet it, the lighter's, meets it at 0.93 m/s (the
 * ashtray's at 1.16, and the bowl with no seat goes 89.8 mm). The room under 0.6 is 0.06 m/s.
 *
 * PUT BACK BY HAND (B3861 (1)): no hand sets a bowl down within 5 mm. The bowl standing free on the side
 * table no farther than `takesM` from its place, and going no faster than `slideSpeed` (it is not on a way of
 * its own: knocked, pushed), slides into its seat at `slideSpeed` (`drawToSeat`, each tick before the things
 * are stepped). `takesM` and `slideSpeed` are the table's builder's numbers, read from no picture.
 *
 * PUT, NOT THROWN (the lead's B3960 (1): "let go within 40 mm of its seat and the hand led level away at once
 * at 5, 10, 20 and 60 mm a tick, the bowl ends in its seat after 240 ticks"). What a hand lets go leaves with
 * the mean of the hand's last four ticks (queries.ts, throwOf), so a hand that opens and is led away on the
 * same tick gave the bowl a quarter of its speed (MEASURED: 0.15 m/s at 10 mm a tick, 0.90 m/s at 60; from
 * 30 mm off the bowl ended 48.0 and 181.5 mm from its place). The bowl let go over its seat (`nearItsSeat`: no
 * farther than `takesM` from its place, flat) by a hand that stood until that tick (the mean of the ticks
 * before it no faster than `slideSpeed`, flat) is put: it leaves with the ticks before only, the tick of the
 * opening counted as standing (queries.ts, putAtSeat). A hand that moved before it opened throws as ever.
 */
export const BOWL_SEAT = { nearM: 0.005, holdsUnder: 0.6, stillSpeed: 0.001, takesM: 0.04, slideSpeed: 0.15 };
const BOWL_SEAT_AT = placeOf("peanut_bowl").parts[0]!.at;
/** Is this the bowl of peanuts, upright, no farther than `takesM` from its seat, flat (in a hand or not, at any height)? */
export const nearItsSeat = (t: Thing): boolean => t.kind === "peanut_bowl" && !tipped(t) && hyp2(t.p[0] - BOWL_SEAT_AT[0], t.p[2] - BOWL_SEAT_AT[1]) <= BOWL_SEAT.takesM;
export const inItsSeat = (t: Thing): boolean =>
  t.kind === "peanut_bowl" && t.where === "table" && t.heldBy === null && !tipped(t) &&
  t.p[0] - BOWL_SEAT_AT[0] <= BOWL_SEAT.nearM && BOWL_SEAT_AT[0] - t.p[0] <= BOWL_SEAT.nearM &&
  t.p[2] - BOWL_SEAT_AT[1] <= BOWL_SEAT.nearM && BOWL_SEAT_AT[1] - t.p[2] <= BOWL_SEAT.nearM &&
  t.v[0] <= BOWL_SEAT.stillSpeed && -t.v[0] <= BOWL_SEAT.stillSpeed && t.v[2] <= BOWL_SEAT.stillSpeed && -t.v[2] <= BOWL_SEAT.stillSpeed;
/** Half the height of a thing as it stands or lies now. */
export const halfOf = (t: Thing): number => {
  const kind = kindOf(t.kind);
  return tipped(t) ? kind.size[0] / 2 : kind.size[1] / 2;
};
export const radiusOf = (t: Thing): number => plainRadius(kindOf(t.kind));
export const undersideOf = (t: Thing): number => t.p[1] - halfOf(t);
/** A thing the solver moves: not held, not with a man, not put away, not on a computed path. */
/**
 * Does `g` stand or lie on the table for what comes down around it? In no hand, on the table, and on no way,
 * or on the one way that has not begun: a thing Sal has touched to take off (takeoff.ts, `data.takeSince`) is
 * his from the touch and is on its way by name, but until it is lifted it stands where it stood, and what is
 * let go over it finds it there (the lead's B1428, 2 e, Dec 6, 2026: "A thing that lands on it in those ticks
 * rests on it until it leaves and then comes down by the table's own rule"). Lifted, it is in the air.
 */
export const standsYet = (g: Thing): boolean => g.where === "table" && g.heldBy === null && (!g.data?.path || typeof g.data.takeSince === "number");
export const isFree = (t: Thing): boolean =>
  Boolean(t && hasKind(t.kind) && t.heldBy === null && (t.where === "table" || t.where === "floor" || t.where === "air") && !t.data?.path);

// ---- the solids ----
export interface Ground {
  y: number;
  name: "felt" | "rail" | "side table" | "crate" | "floor";
}
const inBox = (b: Box, x: number, z: number) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
/**
 * THE ROOM'S OWN SOLIDS (the lead's B8140, Dec 15, 2026; src/scenes/room/solids.ts). The walls are the room's
 * shell (`ROOM` of layout.ts), with the doorway in the back wall and the alcove behind the beads, which a thing
 * goes through and stays in; the big things are the room's kegs, crates and shelf, each a box.
 *   - SIDEWAYS (movePiece, `roomSide`) a thing is kept out of the shell, the doorway's sides and the alcove by
 *     the room's `stopAtSolids`: a ball of the thing's radius standing on its underside's height (and one hanging
 *     from its top's, of a thing taller than it is wide), of which only the push seen from above is taken, so
 *     a flat thing is not lifted by its own radius. Out of a big thing it is put as what it is to every other
 *     solid of the table's: upright and round, from its underside to its top, against the room's own box (a
 *     ball at one height is not the thing: its rim went 2 mm into the shelf's edge, MEASURED Dec 15). It is
 *     said hit on "wall", as before. KNOWN LIMIT: a thing that comes down beside a big thing's top with its rim
 *     over the edge is put out of the side in one piece, by up to its radius (the table's own tops have the
 *     edge rule of B3042 for that; the room's big things, all out of the player's reach, have not).
 *   - A TOP of a big thing is a place to lie: `groundAt` and `groundYAt` with the underside's height given read
 *     the room's `restUnder` there (the highest top not over that height). Its name is "floor" and the thing is
 *     `where: "floor"`: it has left the table, and what always comes back is brought as from the floor. No name
 *     is new. With no height given the two read as before (the table's own tops and the floor at 0): what asks
 *     so asks about the felt, the rail and the two side spots, none of which a big thing stands on.
 * The room's functions make lists and are asked only for a thing at a wall or over a big thing.
 */
const BIG = solids.filter((s) => s.kind === "big");
/** The alcove's back face: the back wall's inner face, the wall's thickness, the alcove's depth. */
const ALCOVE_Z = shell.zBack - shell.wallThick - door.alcoveDepth;
const DOOR_X0 = door.x - door.width / 2;
const DOOR_X1 = door.x + door.width / 2;
/** The highest top of a big thing of the room under a place, not over `under` (the same slack as movePiece's "the top there is higher"); 0 where there is none. */
const bigTopAt = (x: number, z: number, under: number): number => {
  for (let i = 0; i < BIG.length; i++) {
    const s = BIG[i];
    if (x < s.min[0] || x > s.max[0] || z < s.min[2] || z > s.max[2] || s.max[1] > under + SIM.eps) continue;
    // (The room's own rule; its slack is a thousandth of a millimetre, ours a tenth of that.)
    const y = restUnder([x, under + SIM.eps - 1e-6, z]).y;
    return y > 0 ? y : 0;
  }
  return 0;
};
/**
 * bigTopAt for a thing with its round and half height: also the top it is HELD ON BY ITS RIM (see heldOnEdge).
 * A function of its own, so that the code letgo.ts's standingFor takes with it (groundYAt, bigTopAt) is what it
 * was (MEASURED Dec 15, 2026, tests/table.steady-alloc: with the rim's rule inside bigTopAt the engine threw
 * standingFor's fast code away once, "wrong map").
 */
const bigTopRim = (x: number, z: number, under: number, r: number, half: number): number => {
  let best = bigTopAt(x, z, under);
  for (let i = 0; i < BIG.length; i++) {
    const s = BIG[i];
    if (s.max[1] > under + SIM.eps || s.max[1] <= best) continue;
    if (heldOnEdge(s, x, z, r, half)) best = s.max[1];
  }
  return best;
};
/**
 * HELD ON AN EDGE (Dec 15, 2026; MEASURED by tests/table.sim on the first try at the room's shell: a card that
 * came down in the 42 mm between the keg behind Vince and the crates beside it was put out of the keg's side
 * INTO the crate's, and back, and stood in one of them for three ticks). A thing over a big thing's top with
 * its rim over the top's edge and its middle beside it is put out of that side as it comes down (roomSide).
 * Where it cannot be, because another big thing that rises over that top, or the room's shell, stands where
 * it would be put, it does not come down past the top: it lies on it by its rim, against the other. So a
 * thing too wide for a gap lies across it and a thing that fits falls in. True for such a place.
 */
const heldOnEdge = (s: (typeof BIG)[number], x: number, z: number, r: number, half: number): boolean => {
  const qx = x < s.min[0] ? s.min[0] : x > s.max[0] ? s.max[0] : x;
  const qz = z < s.min[2] ? s.min[2] : z > s.max[2] ? s.max[2] : z;
  const ex = x - qx;
  const ez = z - qz;
  const d = hyp2(ex, ez);
  if (!(d > 1e-9) || d >= r) return false;
  // Where it would be put: out of the side, its rim at the edge.
  const cx = qx + (ex / d) * r;
  const cz = qz + (ez / d) * r;
  if (cx - r < ROOM.x0 || cx + r > ROOM.x1 || cz - r < ROOM.z0 || cz + r > ROOM.z1) {
    const stop = stopAtSolids([cx, s.max[1] + r, cz], r);
    if (hyp2(stop.p[0] - cx, stop.p[2] - cz) > 1e-6) return true;
  }
  for (let i = 0; i < BIG.length; i++) {
    const b = BIG[i];
    if (b === s || !(b.max[1] > s.max[1] + SIM.eps) || !(b.min[1] < s.max[1] + 2 * half - SIM.eps)) continue;
    const bx = cx < b.min[0] ? b.min[0] : cx > b.max[0] ? b.max[0] : cx;
    const bz = cz < b.min[2] ? b.min[2] : cz > b.max[2] ? b.max[2] : cz;
    if (hyp2(cx - bx, cz - bz) < r - 1e-6) return true;
  }
  return false;
};
/** The ceiling over a place: the room's, the doorway's head under the back wall, the alcove's behind it. */
const ceilingAt = (z: number, r: number): number => (z - r >= ROOM.z0 ? ROOM.ceiling : z + r > ROOM.z0 - shell.wallThick ? door.height : door.alcoveHigh);
/** Is the place in the room's air seen from above: the room, the doorway, the alcove (with `tol` of slack)? */
const inRoomAir = (x: number, z: number, top: number, tol: number): boolean =>
  (x >= ROOM.x0 - tol && x <= ROOM.x1 + tol && z >= ROOM.z0 - tol && z <= ROOM.z1 + tol && top <= ROOM.ceiling + tol) ||
  (x >= DOOR_X0 - tol && x <= DOOR_X1 + tol && z >= ALCOVE_Z - tol && z <= ROOM.z0 + shell.wallThick && top <= door.height + tol) ||
  (x >= DOOR_X0 - tol && x <= DOOR_X1 + door.alcoveWiderRight + tol && z >= ALCOVE_Z - tol && z <= ROOM.z0 - shell.wallThick + tol && top <= door.alcoveHigh + tol);
/** Where `roomSide` puts the thing, seen from above, and the way it was pushed. */
const ROOM_OUT: [number, number, number, number] = [0, 0, 0, 0];
/**
 * Keeps a thing out of the room's walls and big things sideways (see above), in a piece that takes it `dy` up.
 * True when it was pushed: `ROOM_OUT` is its place and the push's way.
 */
const roomSide = (x: number, z: number, r: number, under: number, half: number, dy: number): boolean => {
  let nx = x;
  let nz = z;
  // The shell, the doorway and the alcove: the room's own rule, for a ball at the thing's foot (and at its head, of a tall one).
  if (nx - r < ROOM.x0 || nx + r > ROOM.x1 || nz - r < ROOM.z0 || nz + r > ROOM.z1) {
    const stop = stopAtSolids([nx, under + r, nz], r);
    nx = stop.p[0];
    nz = stop.p[2];
    if (half > r) {
      const head = stopAtSolids([nx, under + 2 * half - r, nz], r);
      nx = head.p[0];
      nz = head.p[2];
    }
  }
  // The big things, each the room's own box, to the thing as it is: upright, round, from its underside to its top.
  const lo = dy < 0 ? under + dy : under;
  const hi = under + 2 * half;
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (let i = 0; i < BIG.length; i++) {
      const s = BIG[i];
      if (!(hi > s.min[1] + SIM.eps)) continue;
      // Over its top at the piece's start it comes down ON it where its middle is over it. Beside it, with its
      // rim over the top's edge, it is put out of the side AS IT COMES DOWN, not in the one piece that takes it
      // under the top (MEASURED Dec 15, 2026, tests/table.throwman: a boombox let fall by the shelf's corner
      // was moved 72 mm sideways in a tick): from two radii over the top its rim may be over the edge by half
      // its height over the top and no more, so it goes sideways half as fast as it falls.
      let reach = r;
      if (under >= s.max[1] - SIM.eps) {
        if (nx >= s.min[0] && nx <= s.max[0] && nz >= s.min[2] && nz <= s.max[2]) continue;
        const over = lo - s.max[1];
        if (!(dy < 0) || over >= 2 * r) continue;
        // (Held on that edge where it cannot be put out of the side: it comes down ON the top, groundAt.)
        if (heldOnEdge(s, nx, nz, r, half)) continue;
        if (over > 0) reach = r - over / 2;
      }
      const qx = nx < s.min[0] ? s.min[0] : nx > s.max[0] ? s.max[0] : nx;
      const qz = nz < s.min[2] ? s.min[2] : nz > s.max[2] ? s.max[2] : nz;
      const ex = nx - qx;
      const ez = nz - qz;
      const d = hyp2(ex, ez);
      if (d >= reach) continue;
      if (d > 1e-9) {
        nx = qx + (ex / d) * reach;
        nz = qz + (ez / d) * reach;
      } else {
        // Its middle is in the box seen from above: out through the nearest side.
        const outs = [nx - s.min[0], s.max[0] - nx, nz - s.min[2], s.max[2] - nz];
        let least = 0;
        for (let k = 1; k < 4; k++) if (outs[k] < outs[least]) least = k;
        if (least === 0) nx = s.min[0] - r;
        else if (least === 1) nx = s.max[0] + r;
        else if (least === 2) nz = s.min[2] - r;
        else nz = s.max[2] + r;
      }
      moved = true;
    }
    if (!moved) break;
  }
  const far = hyp2(nx - x, nz - z);
  if (!(far > 1e-9)) return false;
  ROOM_OUT[0] = nx;
  ROOM_OUT[1] = nz;
  ROOM_OUT[2] = (nx - x) / far;
  ROOM_OUT[3] = (nz - z) / far;
  return true;
};
/** The top of whatever solid lies under a place seen from above; with `under` given, a big thing of the room's too (see THE ROOM'S OWN SOLIDS). */
export const groundAt = (x: number, z: number, under?: number): Ground => {
  const d = hyp2(x, z);
  if (d <= TABLE.feltRadius) return { y: TABLE.feltY, name: "felt" };
  if (d <= TABLE.radius) return { y: TABLE.feltY + TABLE.railRise, name: "rail" };
  if (inBox(SIDE_TABLE, x, z)) return { y: SIDE_TABLE.top, name: "side table" };
  if (inBox(CRATE, x, z)) return { y: CRATE.top, name: "crate" };
  return { y: under === undefined ? 0 : bigTopAt(x, z, under), name: "floor" };
};
/** groundAt's height alone, with nothing made: for the pile rule, which asks on every tick for every thing near a move, and for letgo.ts's standingFor, which asks for every flat thing on the table. */
export const groundYAt = (x: number, z: number, under?: number): number => {
  const d = hyp2(x, z);
  if (d <= TABLE.feltRadius) return TABLE.feltY;
  if (d <= TABLE.radius) return TABLE.feltY + TABLE.railRise;
  if (inBox(SIDE_TABLE, x, z)) return SIDE_TABLE.top;
  if (inBox(CRATE, x, z)) return CRATE.top;
  return under === undefined ? 0 : bigTopAt(x, z, under);
};
/** groundYAt for a thing with its round and half height: a big thing's top it is held on by its rim counts (bigTopRim). Off the table's own tops only. */
const groundYRim = (x: number, z: number, under: number, r: number, half: number): number => {
  const y = groundYAt(x, z, under);
  if (y > 0 || hyp2(x, z) <= TABLE.radius || inBox(SIDE_TABLE, x, z) || inBox(CRATE, x, z)) return y;
  return bigTopRim(x, z, under, r, half);
};
export const MEN_SOLIDS = (["Sal", "Vince", "Donnie"] as const).map((name) => ({ name, x: SEATS[name].at[0], z: SEATS[name].at[1], r: SEATS[name].solidRadius }));

/**
 * A MAN'S HEAD, TO A THING IN FLIGHT, IS HIS DRAWN HEAD (the lead's B2921 (2), B2948 and B2950, Dec 7, 2026:
 * "world.men.<man>.headDrawn = { p, q, halfM } ... p the middle of the drawn skin on the tick, q the drawn
 * head's turn, halfM the half sizes in the head's own axes. Not a ball"; "The post below head height stays.";
 * "the step hands them a small read-only list of the three men's head places, so the solid stays a function
 * of what it is given").
 * `headsOf` reads the three rows once a tick into the list the step hands to `stepFreeThings` (three places,
 * no sum); nothing below reads the world. On a tick with a free thing awake, and on no other, the three are
 * made into their shapes (`headSolidsOf`). A row whose man carries no such slice, or one that is no number, is off:
 * his solid is then the post at every height, as it always was. With a row on, to a thing in flight
 * (`movePiece`) his solid is the post for a thing whose underside is under the head's underside, and the
 * head for a thing that reaches into the head's heights. To a thing held in the player's hand (`keepOut` as
 * queries.ts's `carry` calls it with the step's list, and `insideASolid` with the shapes) it is the same two:
 * the post under his shoulders, the head over them; dipped into the head from above by no more than
 * `SIM.dipM` it lies on the head, else it is outside the head's nearest side (`outOfHead`). So too each card of
 * the fan in the player's hand (cards.ts, `poseFan` from `carry`). To a thing laid, to a man's own fan, and to
 * a thing sent on a way it is still the post at every height (`keepOut` with no list, letgo.ts's ways round a man).
 *
 * The head is the ellipsoid of those half sizes, turned by q about p. A thing is, as everywhere in this
 * file, an upright round thing. Cut level at a height y over its middle the ellipsoid is one ellipse (`a`,
 * `b`, turned by `c`, `s`), made smaller by sqrt(1 - y²/up²) and moved by y times (`k1`, `k2`) in the
 * ellipse's own axes: the thing is held against the cut it is deepest in, of those its heights reach, and
 * is put out of that cut, made wider by the thing's own radius, along the line from the cut's middle.
 * The rows are three, written in place: nothing is made on a tick.
 */
export type HeadDrawn = { readonly p: Vec3; readonly q: Quat; readonly halfM: Vec3; readonly radiusM?: number };
export type HeadSolid = { name: string; on: boolean; x: number; y: number; z: number; up: number; a: number; b: number; c: number; s: number; k1: number; k2: number; ky: number };
const headRow = (name: string): HeadSolid => ({ name, on: false, x: 0, y: 0, z: 0, up: 0, a: 0, b: 0, c: 1, s: 0, k1: 0, k2: 0, ky: 0 });
/** The list while no head is said: every man is his post. */
export const NO_HEADS: readonly Readonly<HeadSolid>[] = [];
const NO_HEADS_SAID: readonly (HeadDrawn | undefined)[] = [];
const HEAD_ROWS: HeadSolid[] = MEN_SOLIDS.map((m) => headRow(m.name));
/** Writes one row from a drawn head; off when a number of it is none or a half size is not over nothing. */
const sayHead = (row: HeadSolid, d: HeadDrawn | undefined): void => {
  row.on = false;
  if (!d || !d.p || !d.q || !d.halfM) return;
  const qx = d.q[0], qy = d.q[1], qz = d.q[2], qw = d.q[3];
  const n = qx * qx + qy * qy + qz * qz + qw * qw;
  const hx = d.halfM[0], hy = d.halfM[1], hz = d.halfM[2];
  if (!(n > 1e-12) || !(hx > 1e-6) || !(hy > 1e-6) || !(hz > 1e-6) || !Number.isFinite(n + hx + hy + hz + d.p[0] + d.p[1] + d.p[2])) return;
  const k = 2 / n;
  // The turn's rows, and the ellipsoid's shape in the room's axes: B = R diag(h²) Rᵀ.
  const r00 = 1 - k * (qy * qy + qz * qz), r01 = k * (qx * qy - qz * qw), r02 = k * (qx * qz + qy * qw);
  const r10 = k * (qx * qy + qz * qw), r11 = 1 - k * (qx * qx + qz * qz), r12 = k * (qy * qz - qx * qw);
  const r20 = k * (qx * qz - qy * qw), r21 = k * (qy * qz + qx * qw), r22 = 1 - k * (qx * qx + qy * qy);
  const x2 = hx * hx, y2 = hy * hy, z2 = hz * hz;
  const bxx = r00 * r00 * x2 + r01 * r01 * y2 + r02 * r02 * z2;
  const byy = r10 * r10 * x2 + r11 * r11 * y2 + r12 * r12 * z2;
  const bzz = r20 * r20 * x2 + r21 * r21 * y2 + r22 * r22 * z2;
  const bxy = r00 * r10 * x2 + r01 * r11 * y2 + r02 * r12 * z2;
  const byz = r10 * r20 * x2 + r11 * r21 * y2 + r12 * r22 * z2;
  const bxz = r00 * r20 * x2 + r01 * r21 * y2 + r02 * r22 * z2;
  if (!(byy > 1e-12)) return;
  // The level cut through its middle, and how the cuts' middles lean with height.
  const cxx = bxx - (bxy * bxy) / byy;
  const czz = bzz - (byz * byz) / byy;
  const cxz = bxz - (bxy * byz) / byy;
  const mid = (cxx + czz) / 2;
  const dif = (cxx - czz) / 2;
  const far = Math.sqrt(dif * dif + cxz * cxz);
  const l1 = mid + far;
  const l2 = mid - far;
  if (!(l2 > 1e-12)) return;
  // The longer axis of that cut, seen from above (the wider of the two ways to write it is taken).
  let c = 1;
  let s = 0;
  if (far > 1e-15) {
    const ax = dif >= 0 ? dif + far : cxz;
    const az = dif >= 0 ? cxz : far - dif;
    const an = hyp2(ax, az);
    c = ax / an;
    s = az / an;
  }
  const kx = bxy / byy;
  const kz = byz / byy;
  row.x = d.p[0];
  row.y = d.p[1];
  row.z = d.p[2];
  row.up = Math.sqrt(byy);
  row.a = Math.sqrt(l1);
  row.b = Math.sqrt(l2);
  row.c = c;
  row.s = s;
  row.k1 = c * kx + s * kz;
  row.k2 = -s * kx + c * kz;
  row.ky = (row.k1 * row.k1) / l1 + (row.k2 * row.k2) / l2 + 1 / byy;
  row.on = true;
};
/** The three men's drawn heads as the world says them on this tick, in the order of MEN_SOLIDS; none where a man has none. */
export type HeadsSaid = readonly (HeadDrawn | undefined)[];
const HEADS_SAID: (HeadDrawn | undefined)[] = MEN_SOLIDS.map(() => undefined);
/** The list the step hands on: read from `men.<man>.headDrawn` into the table's own three places, which are given back. */
export const headsOf = (men: object | null | undefined): HeadsSaid => {
  const by = men as { readonly [name: string]: { readonly headDrawn?: HeadDrawn } | undefined } | null | undefined;
  for (let i = 0; i < MEN_SOLIDS.length; i++) HEADS_SAID[i] = by ? by[MEN_SOLIDS[i].name]?.headDrawn : undefined;
  return HEADS_SAID;
};
/** The heads' shapes for one step of the free things, written into the table's own three rows; with no head given, none. */
const headSolidsOf = (heads: HeadsSaid): readonly Readonly<HeadSolid>[] => {
  if (heads.length === 0) return NO_HEADS;
  for (let i = 0; i < HEAD_ROWS.length; i++) sayHead(HEAD_ROWS[i], heads[i]);
  return HEAD_ROWS;
};
/**
 * Where `headMeets` puts the thing, seen from above, and which way is out: x, z, nx, nz; and how far the
 * head's own normal there goes up for one of that way out (so the normal is (nx, up, nz), not yet of length 1).
 */
const HEAD_OUT: [number, number, number, number, number] = [0, 0, 0, 1, 0];
/** A thing whose underside is this little under the top of a man's post is still on it, not in it. */
const POST_TOP_SLACK = 1e-6;
/** How often the height at which a falling thing meets a head is halved: a piece of 20 mm to 0.3 mm. */
const HEAD_HALVINGS = 6;
/**
 * True when an upright round thing (`r` wide from its middle at (x, z), from `under` to `over` high) is in
 * the head by more than `slack` of the cut's own measure; then HEAD_OUT says where it is put, out of it.
 */
const headMeets = (hd: Readonly<HeadSolid>, x: number, z: number, under: number, over: number, r: number, slack: number): boolean => {
  let y0 = under - hd.y;
  let y1 = over - hd.y;
  if (y1 <= -hd.up || y0 >= hd.up) return false;
  if (y0 < -hd.up) y0 = -hd.up;
  if (y1 > hd.up) y1 = hd.up;
  const ex = x - hd.x;
  const ez = z - hd.z;
  const u1 = hd.c * ex + hd.s * ez;
  const u2 = -hd.s * ex + hd.c * ez;
  const a2 = hd.a * hd.a;
  const b2 = hd.b * hd.b;
  // The height at which its upright line is deepest in the head, of those it reaches.
  let y = ((u1 * hd.k1) / a2 + (u2 * hd.k2) / b2) / hd.ky;
  if (y < y0) y = y0;
  if (y > y1) y = y1;
  const f = Math.sqrt(Math.max(0, 1 - (y * y) / (hd.up * hd.up)));
  const af = hd.a * f + r;
  const bf = hd.b * f + r;
  if (!(af > 1e-9) || !(bf > 1e-9)) return false;
  const w1 = u1 - y * hd.k1;
  const w2 = u2 - y * hd.k2;
  const e = (w1 * w1) / (af * af) + (w2 * w2) / (bf * bf);
  if (!(e < 1 - slack)) return false;
  let o1 = 0;
  let o2 = bf;
  if (e > 1e-18) {
    const out = 1 / Math.sqrt(e);
    o1 = w1 * out;
    o2 = w2 * out;
  }
  let n1 = o1 / (af * af);
  let n2 = o2 / (bf * bf);
  const nn = hyp2(n1, n2);
  n1 /= nn;
  n2 /= nn;
  const g1 = y * hd.k1 + o1;
  const g2 = y * hd.k2 + o2;
  HEAD_OUT[0] = hd.x + hd.c * g1 - hd.s * g2;
  HEAD_OUT[1] = hd.z + hd.s * g1 + hd.c * g2;
  HEAD_OUT[2] = hd.c * n1 - hd.s * n2;
  HEAD_OUT[3] = hd.s * n1 + hd.c * n2;
  // The skin goes out along (n1, n2) by k.n * y + f(y) * h, h the cut's reach that way: its slope is the normal's rise.
  HEAD_OUT[4] = (Math.sqrt(a2 * n1 * n1 + b2 * n2 * n2) * y) / (hd.up * hd.up * Math.max(f, 1e-6)) - (hd.k1 * n1 + hd.k2 * n2);
  return true;
};
/** How often a thing is put out of a leaning head in one piece of its way: the cut it is deepest in moves as it is put out. */
const HEAD_TRIES = 4;
/** In the head by less than this much of the cut's own measure is not in it (a tenth of a millimetre and less). */
const HEAD_SLACK = 1e-3;
/**
 * A held thing put out of a head is put this far past the place headMeets gives (the lead's B3267 (3), Dec 7,
 * 2026: "A held thing is put out of a head 0.25 mm past the skin"). At that place itself the head's skin stood
 * inside the thing's outline by up to 0.16 mm (tests/table.throwman, 576 places): "in the head" is read with
 * HEAD_SLACK, and the cut grown by the thing's radius is not the skin's own offset between the cut's axes.
 */
const HELD_PAST_M = 0.00025;

/** True when a point with a radius, at this height, is inside a solid: the test the 10,000 ticks are held to. */
export const insideASolid = (p: Vec3, half: number, radius = 0, heads: readonly Readonly<HeadSolid>[] = NO_HEADS): string | null => {
  const under = p[1] - half;
  const tol = 1e-5;
  if (under < groundAt(p[0], p[2]).y - tol) return groundAt(p[0], p[2]).name;
  if (!inRoomAir(p[0], p[2], p[1] + half, tol)) return "wall";
  // A big thing of the room's: under its top and over its foot, its outline in the box by more than a tenth of a millimetre.
  for (let i = 0; i < BIG.length; i++) {
    const s = BIG[i];
    if (!(under < s.max[1] - tol && p[1] + half > s.min[1] + tol)) continue;
    const nearX = Math.min(s.max[0], Math.max(s.min[0], p[0]));
    const nearZ = Math.min(s.max[2], Math.max(s.min[2], p[2]));
    if (hyp2(p[0] - nearX, p[2] - nearZ) < radius - 1e-4 || (radius <= 1e-4 && p[0] > s.min[0] && p[0] < s.max[0] && p[2] > s.min[2] && p[2] < s.max[2])) return s.id;
  }
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    // With his head given he is his post under his shoulders only, and his head over them.
    if ((hd === null || under < hd.y - hd.up - POST_TOP_SLACK) && hyp2(p[0] - m.x, p[2] - m.z) < m.r + radius - 1e-4) return m.name;
    if (hd !== null && headMeets(hd, p[0], p[2], under, p[1] + half, radius, HEAD_SLACK)) return m.name;
  }
  return null;
};

/**
 * Check the proposed free flight against the current room and the same turned heads and shoulder
 * posts as movePiece. This is a read at release planning time, not a collision result: it neither
 * advances a thing nor reserves the way. A man may still move into the shot during the wind-up.
 * The velocity is in m/s and the duration in physics substeps, as in stepOne.
 */
export const clearThrowArc = (
  headsSaid: HeadsSaid, from: Vec3, v: Vec3, kind: Kind, half: number, radius: number,
  dt: number, steps: number,
): boolean => {
  const heads = headSolidsOf(headsSaid);
  const keep = Math.max(0, 1 - kind.air * dt);
  const p: Vec3 = [...from];
  let [vx, vy, vz] = v;
  // Leave a little room for head movement and the difference between the intended and actual grip.
  const clearance = 0.035;
  for (let i = 0; i < steps; i++) {
    vx *= keep;
    vz *= keep;
    vy -= SIM.gravity * dt;
    const n = Math.max(1, Math.ceil(hyp3(vx, vy, vz) * dt / SIM.pieceM));
    for (let j = 0; j < n; j++) {
      p[0] += vx * dt / n;
      p[1] += vy * dt / n;
      p[2] += vz * dt / n;
      if (insideASolid(p, half, radius, heads) !== null) return false;
      for (let k = 0; k < MEN_SOLIDS.length; k++) {
        const hd = heads[k];
        if (hd?.on && headMeets(hd, p[0], p[2], p[1] - half - clearance, p[1] + half + clearance, radius + clearance, HEAD_SLACK)) return false;
      }
    }
  }
  return true;
};

// ---- flat things lie on flat things ----
/** No flat thing is wider than this from its middle. */
const FAR = 0.13;
/** Does the flat thing `g`, where it lies, cover the point (x, z)? The pile rule's own question. */
export const footprintHolds = (g: Thing, x: number, z: number, kind: Kind = kindOf(g.kind)): boolean => {
  const dx = x - g.p[0];
  const dz = z - g.p[2];
  PILE_TALLY.holds++;
  if (Math.abs(dx) > FAR || Math.abs(dz) > FAR) return false;
  const d2 = dx * dx + dz * dz;
  if (kind.shape === "disc") return d2 <= (kind.size[0] / 2) ** 2;
  // Inside the circle that fits in the box: held, however the box is turned.
  const least = Math.min(kind.size[0], kind.size[2]) / 2;
  if (d2 <= least * least) return true;
  // Past the box's own corner: not held, however the box is turned. (Turned, the place is as far from the
  // middle as before but for the last bits of the sum, and a place inside the box is no farther than its
  // corner; the hair of one part in a thousand million is wider than those bits, so the answer is the same.)
  if (d2 > ((kind.size[0] * kind.size[0] + kind.size[2] * kind.size[2]) / 4) * (1 + 1e-9)) return false;
  PILE_TALLY.turns++;
  const yaw = yawOf(g.q);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) <= kind.size[0] / 2 && Math.abs(lz) <= kind.size[2] / 2;
};
/**
 * THE POT'S RULE (the lead's B8037 item 4, Dec 15, 2026: in the pot "a stack may rest ON another and never IN
 * it"). A banded stack of the pot rests on the highest pot stack its OUTLINE lies over, not only on what is
 * under its middle: by the middle's rule two pot stacks whose outlines cross and whose middles lie outside one
 * another lay at one height through one another (MEASURED on 0e33b7f5 by tests/table.pilesapart, night.first
 * seed 2: 152 pairs at rest in one another), which is why the pot was four squared piles. By this rule a pot
 * stack laid anywhere over others lies ON them, whatever order they land in. A player's incoming stack
 * also rests on the full outline of a pot stack before the wager commits. Otherwise the two can sleep
 * inside each other for the entire settle window, then the old ante jumps on top of the new one when
 * only its ownership changes (seed 5, stack.Vince.14). This does not make the offered stack pot money.
 */
const isPotStack = (t: Thing): boolean => t.kind === "stack" && t.data !== undefined && t.data.spot === "pot";
const playerStack = (t: Thing): boolean => t.kind === "stack" && t.owner === "You" && t.data?.spot === "pile" && !t.data.path;
const landsOnPot = (t: Thing, x: number, z: number): boolean => isPotStack(t) || (playerStack(t) && pastLine(t, x, z));
// A released wager can land on another offer already at rest on the felt. Neither is pot money yet.
const offerUnder = (self: Thing, g: Thing): boolean =>
  self.heldBy === null && playerStack(self) && playerStack(g) && g.asleep && g.where === "table" &&
  pastLine(g, g.p[0], g.p[2]) && groundAt(g.p[0], g.p[2]).name === "felt";
// pileAt asks about a future landing from above. A stack already level with another one
// (including a forecast begun low) must not climb it just because their edges overlap.
const levelOffers = (self: Thing, g: Thing, x: number, z: number, kind: Kind): boolean =>
  playerStack(self) && playerStack(g) && !footprintHolds(g, x, z, kind);
/** Two pot stacks' outlines can meet when their middles are this near along x and along z (a stack's corner is 74.1 mm from its middle). */
const POT_FAR = 0.149;
/** The turn a pot stack is asked about: on a way, the turn it will lie at (its way's end is what `pathAt` asks of). */
const lyingYawOf = (t: Thing): number => (t.data.path === true && typeof t.data.toYaw === "number" && Number.isFinite(t.data.toYaw) ? t.data.toYaw : yawOf(t.q));
/**
 * Do the outlines of two banded stacks meet, one with its middle at (ax, az) turned `ayaw`, the other at
 * (bx, bz) turned `byaw`? Two boxes of one size: they meet unless one of their four sides' ways parts them.
 * Outlines that only touch do not meet.
 */
export const stacksMeet = (ax: number, az: number, ayaw: number, bx: number, bz: number, byaw: number): boolean => {
  const size = KINDS.stack!.size;
  return boxesMeet(size[0] / 2, size[2] / 2, ax, az, ayaw, bx, bz, byaw);
};
/** `stacksMeet`'s question of two boxes of one size, `hx` by `hz` from the middle to the sides. */
const boxesMeet = (hx: number, hz: number, ax: number, az: number, ayaw: number, bx: number, bz: number, byaw: number): boolean => {
  const dx = bx - ax;
  const dz = bz - az;
  // Nearer than the box is wide: they meet, however they are turned. Farther than two corners reach: they do not.
  const d2 = dx * dx + dz * dz;
  const least = hx < hz ? hx : hz;
  if (d2 < 4 * least * least) return true;
  if (d2 >= 4 * (hx * hx + hz * hz)) return false;
  // As `footprintHolds` turns a box: its long side lies along (c, -s), its short side along (s, c).
  const ac = Math.cos(ayaw);
  const as = Math.sin(ayaw);
  const bc = Math.cos(byaw);
  const bs = Math.sin(byaw);
  // The other's two sides seen along each one's own two ways (the same four numbers, both ways round).
  const ll = Math.abs(ac * bc + as * bs);
  const ls = Math.abs(ac * bs - as * bc);
  if (Math.abs(dx * ac - dz * as) >= hx + hx * ll + hz * ls) return false;
  if (Math.abs(dx * as + dz * ac) >= hz + hx * ls + hz * ll) return false;
  if (Math.abs(dx * bc - dz * bs) >= hx + hx * ll + hz * ls) return false;
  if (Math.abs(dx * bs + dz * bc) >= hz + hx * ls + hz * ll) return false;
  return true;
};
/**
 * THE ROW'S RULE (the lead's B8383, Dec 16, 2026: a man's "five playing cards"; the first table's word of
 * 3:20 AM that day: "outlines for two cards of one seat's row. Keep it to that pair only: both kind card,
 * data.spot "row", the same data.seat"). A man's row is stepped 22 mm and a card is 63.5 mm wide: two cards
 * two slots apart share 19.5 mm of their outlines and neither's middle lies on the other, so by the middle's
 * rule they lay in one plane through one another once the card between them was gone (MEASURED on a745e2b9
 * by tests/table.rowlayers, hand.deal seeds 1987 and 3: 27,143 pair ticks). A row card rests on the highest
 * card of its own row its OUTLINE lies over. Only two cards of one seat's row are read so.
 */
const isRowCard = (t: Thing): boolean => t.kind === "card" && t.data !== undefined && t.data.spot === "row" && typeof t.data.seat === "string";
const CARD_HX = KINDS.card!.size[0] / 2;
const CARD_HZ = KINDS.card!.size[2] / 2;
/**
 * Pot stacks, offers on pot stacks, two offers past the player's line, and cards in the same row
 * use their outlines. A stack still on the player's side keeps the ordinary centre rule.
 */
const holdsUnder = (self: Thing, selfOut: boolean, g: Thing, x: number, z: number, kind: Kind): boolean => {
  if (selfOut) {
    if (self.kind === "stack") {
      if (isPotStack(g) || offerUnder(self, g)) {
        PILE_TALLY.holds++;
        return stacksMeet(x, z, lyingYawOf(self), g.p[0], g.p[2], yawOf(g.q));
      }
    } else if (isRowCard(g) && g.data.seat === self.data.seat) {
      PILE_TALLY.holds++;
      return boxesMeet(CARD_HX, CARD_HZ, x, z, lyingYawOf(self), g.p[0], g.p[2], yawOf(g.q));
    }
  }
  return footprintHolds(g, x, z, kind);
};
/**
 * How high above the top under its middle a flat thing rests: up to the top of the highest flat thing that
 * lies lower than it and covers its middle. (The highest top, not a sum: the answer does not change when a
 * thing is laid somewhere else in the pile.)
 */
export const pileUnder = (list: readonly Thing[], self: Thing): number => pileUnderAt(list, self, self.p[0], baseY(self), self.p[2]);
/**
 * How often the pile's rule walked a list, and how many things those lists held (the lead's B3211 (3), Dec 7,
 * 2026: "a row red first that counts list reads per tick played ahead (a count, not a time)"). A count for
 * whoever measures; the table reads neither. `edgeWalks` and `edgeThings`: the same count of the walk a falling
 * piece makes for a standing thing's edge to come down on (movePiece). `sameAsks`: how often, in a fall played
 * ahead, the rule was asked at the very place (x, z) it was last asked at; `sameLooks`: how often of those it
 * looked through the things again. `holds`: how often a lying thing's outline was asked whether it holds a
 * place (footprintHolds); `turns`: how often of those the thing's turn was worked out for it.
 */
export const PILE_TALLY = { walks: 0, things: 0, edgeWalks: 0, edgeThings: 0, sameAsks: 0, sameLooks: 0, holds: 0, turns: 0 };
/** No place: `pileAt` asks of a place the thing is not at yet. */
const NOT_THERE_YET = 1e9;
/** How far the ranking card under a thing, or under what it lies on, holds it up now (`liftOverCard`); 0 for most. */
const upOf = (t: Thing): number => {
  const d = t.data;
  return d && typeof d.up === "number" && d.upY === t.p[1] ? d.up : 0;
};
/** The height of a thing's middle with what the card raised it by taken off: the very number it had (`upFrom`). */
const baseY = (t: Thing): number => (upOf(t) > 0 && typeof t.data.upFrom === "number" ? t.data.upFrom : t.p[1]);
/** The flat thing the last `pileUnderAt` found under the place; undefined when it found none. */
let pileThing: Thing | undefined;
/**
 * The same rule for a place the thing is not at yet: how high above the top under (x, z) it would rest if it
 * were laid there now (a thing on its way lands on the pile, `pathAt`). `layAt` asks the same of where it lays.
 */
export const pileAt = (list: readonly Thing[], self: Thing, x: number, z: number): number => {
  const lying = pileUnderAt(list, self, x, NOT_THERE_YET, z);
  return self.kind === "stack" && self.data.path === true && self.data.spot === "pile" ? lying + aheadOnPile(list, self, x, z) : lying;
};
/** Two stacks go to one pile when their places are this near (a pile's scatter is 3 mm; a seat's other pile is 70 mm off and more). */
const ONE_PILE_M = 0.02;
const wayEndOf = (t: Thing): number => Number(t.data.pathT0) + Number(t.data.pathFly) + Number(t.data.pathSlide);
/**
 * A STACK ON ITS WAY TO A SEAT'S PILE LANDS AT ITS OWN PLACE IN THE PILE (the men's builder's ask, Dec 15,
 * 2026, on the lead's B8025 item 4 (iii)): the stacks that go to the same pile and whose ways end before its
 * own (of two that end on one tick, the earlier of the list, which `stepPaths` lays first) will lie under it
 * when it lands, so their height is under its landing place from its first tick. Before, the place was read
 * from what lay there on the tick asked: of a top up's 20, each read the pile as it was then, so a stack a
 * hand let go before the world had laid the one under it was drawn landed IN that one (MEASURED by the men's
 * builder, seed 1987, Donnie's top up of tick 38868: seven drawn landed at one height on the two piles).
 * Only the height of a way's end changes, and only for a stack bound for a pile (`data.spot` "pile").
 */
const aheadOnPile = (list: readonly Thing[], self: Thing, x: number, z: number): number => {
  const end = wayEndOf(self);
  if (!Number.isFinite(end)) return 0;
  let up = 0;
  let before = true;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (g === self) {
      before = false;
      continue;
    }
    if (!g || g.kind !== "stack" || g.data.path !== true || g.data.spot !== "pile" || g.heldBy !== null) continue;
    const dx = Number(g.data.toX) - x;
    const dz = Number(g.data.toZ) - z;
    if (!(dx * dx + dz * dz <= ONE_PILE_M * ONE_PILE_M)) continue;
    const gEnd = wayEndOf(g);
    if (gEnd < end || (gEnd === end && before)) up += KINDS.stack!.size[1];
  }
  return up;
};
// ---- a fall played ahead: the things near it (the lead's B3211 (3), Dec 7, 2026) ----
// While one thing's fall is played ahead (letgo.ts, whyNoFall: a copy of the thing stepped alone, tick after
// tick, inside one tick of the night) nothing else of the list moves, and the pile's rule counts only what
// lies within FAR of the place it is asked of, along x and along z. So between `aheadBegins` and `aheadEnds`
// the rule does not walk the whole list for that copy on every walk (MEASURED before: 4.5 to 5.5 walks a tick
// played ahead of a list 137 long): `nearList` holds, in the list's own order, the copy and every thing whose
// middle lies within FAR + NEAR_REACH_M of (nearX, nearZ) along x and along z, and a walk for the copy at a
// place within NEAR_REACH_M of there walks that. A place farther off reads the list anew about that place.
// A thing left out lies farther than FAR from every such place, so the rule passes it by either way; the
// order is the list's, so two at one height are told apart as before. It holds nothing of the game: it is
// made and dropped inside one call of whyNoFall.
const NEAR_REACH_M = 0.06;
let nearOf: Thing | null = null;
let nearFrom: readonly Thing[] | null = null;
const nearList: Thing[] = [];
let nearX = NaN;
let nearZ = NaN;
/** The place (x, z) the pile's rule was last asked at in this fall. */
let askedX = NaN;
let askedZ = NaN;
/** The turn a pot stack was last asked at there (the pot's rule reads its outline); 0 for every other thing. */
let askedYaw = 0;
// What covers the place last asked at: the flat things of `nearList` that lie (in no hand, on the table or the
// floor, on no way unless they stand yet) and whose outline holds (askedX, askedZ), in the list's own order.
// None of that changes with the height asked at, nor while the fall is played; so the rule asked again at that
// place reads these and looks through no others. `coverSelfAt`: how many of them come before the copy in the list.
const coverList: Thing[] = [];
let coverSelfAt = 0;
// The other walk of a tick played ahead is a falling piece's, for a standing thing's edge to come down on
// (movePiece). What it can come down on is the same things through the whole fall: those not flat that lie on
// the table or the floor, in no hand and on no way. `edgeList` holds them in the list's own order, read from
// the list once, the first time a piece of the fall asks.
const edgeList: Thing[] = [];
let edgeRead = false;
// Of those, a piece can come down on the ones whose circle reaches its own: `edgeNear` holds, in the list's
// order, the standing things whose middle lies within the piece's radius, their own and EDGE_NEAR_REACH_M of
// (edgeNearX, edgeNearZ) along x and along z, and a piece of that radius or less within EDGE_NEAR_REACH_M of
// there walks that. A thing left out is farther from the piece than their two radii, so movePiece passes it
// by either way (its test of the two circles), and no test before that one does more than pass a thing by.
const EDGE_NEAR_REACH_M = 0.06;
const edgeNear: Thing[] = [];
let edgeNearX = NaN;
let edgeNearZ = NaN;
let edgeNearR = NaN;
/** A fall of `copy` is played ahead on `list` from here on; nothing else of the list moves until `aheadEnds`. */
export const aheadBegins = (list: readonly Thing[], copy: Thing): void => {
  nearOf = copy;
  nearFrom = list;
  nearX = NaN;
  nearZ = NaN;
  askedX = NaN;
  askedZ = NaN;
  nearList.length = 0;
  coverList.length = 0;
  edgeList.length = 0;
  edgeRead = false;
  edgeNear.length = 0;
  edgeNearX = NaN;
  edgeNearZ = NaN;
  edgeNearR = NaN;
};
/** The fall is played: the pile's rule and the falling piece walk the whole list again. */
export const aheadEnds = (): void => {
  nearOf = null;
  nearFrom = null;
  nearList.length = 0;
  coverList.length = 0;
  edgeList.length = 0;
  edgeRead = false;
  edgeNear.length = 0;
  edgeNearX = NaN;
  edgeNearZ = NaN;
  edgeNearR = NaN;
};
/**
 * The list a falling piece of `self`, `r` wide at (x, z), walks for an edge to come down on: the standing
 * things near it, while its fall is played ahead; else the list.
 */
const edgesFor = (list: readonly Thing[], self: Thing, x: number, z: number, r: number): readonly Thing[] => {
  if (self !== nearOf || list !== nearFrom) return list;
  if (!edgeRead) {
    // The one walk of the whole list (counted as one). The tests are movePiece's own, all but the place's.
    PILE_TALLY.edgeWalks++;
    PILE_TALLY.edgeThings += list.length;
    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      if (!g || g === self || g.heldBy !== null || (g.where !== "table" && g.where !== "floor") || !Array.isArray(g.p)) continue;
      if ((g.data?.path && typeof g.data.takeSince !== "number") || !hasKind(g.kind) || isFlat(g)) continue;
      edgeList.push(g);
    }
    edgeRead = true;
  }
  // A place or a radius that is not a number is held against every standing thing, as before.
  if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(r)) return edgeList;
  if (!(Math.abs(x - edgeNearX) <= EDGE_NEAR_REACH_M && Math.abs(z - edgeNearZ) <= EDGE_NEAR_REACH_M && r <= edgeNearR)) {
    // Read anew about this place, from the standing things (counted as one walk of them).
    PILE_TALLY.edgeWalks++;
    PILE_TALLY.edgeThings += edgeList.length;
    edgeNearX = x;
    edgeNearZ = z;
    edgeNearR = r;
    edgeNear.length = 0;
    for (let i = 0; i < edgeList.length; i++) {
      const g = edgeList[i];
      const most = r + radiusOf(g) + EDGE_NEAR_REACH_M + 1e-9;
      // Left out only when it is farther for sure: a thing whose place or radius is not a number stays in.
      if (!(Math.abs(g.p[0] - x) > most || Math.abs(g.p[2] - z) > most)) edgeNear.push(g);
    }
  }
  return edgeNear;
};
/** The things near (x, z), a place of finite numbers, for the copy whose fall is played ahead (asked by pileAhead alone). */
const nearTo = (list: readonly Thing[], self: Thing, x: number, z: number): readonly Thing[] => {
  if (Math.abs(x - nearX) <= NEAR_REACH_M && Math.abs(z - nearZ) <= NEAR_REACH_M) return nearList;
  // Read anew about this place (the one walk of the whole list; counted as one).
  PILE_TALLY.walks++;
  PILE_TALLY.things += list.length;
  // The prediction may cross the line inside this cached neighbourhood.
  const most = (isPotStack(self) || playerStack(self) ? POT_FAR : FAR) + NEAR_REACH_M + 1e-9;
  nearX = x;
  nearZ = z;
  nearList.length = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (g === self || (g && Array.isArray(g.p) && Math.abs(g.p[0] - x) <= most && Math.abs(g.p[2] - z) <= most)) nearList.push(g);
  }
  return nearList;
};
/**
 * The pile's rule for the copy whose fall is played ahead, at a place of finite numbers. It is `pileUnderAt`'s
 * rule test for test: the tests that do not read the height asked at (is it the copy; has it a place; is it
 * within FAR; does it lie; is it flat; does its outline hold the place) are made once for a place, and those
 * that do are made at each asking, of what passed, in the list's order. Every test only passes a thing by,
 * so the things that pass them all, and the order they are met in, are pileUnderAt's. That the two give one
 * number to the last bit, and one fall tick for tick, is held by two rows of tests/table.letgo.test.ts.
 */
const pileAhead = (all: readonly Thing[], self: Thing, x: number, y: number, z: number): number => {
  PILE_TALLY.walks++;
  const selfPot = landsOnPot(self, x, z);
  const selfOut = selfPot || isRowCard(self);
  const yawNow = selfOut ? lyingYawOf(self) : 0;
  if (x === askedX && z === askedZ && yawNow === askedYaw) {
    PILE_TALLY.sameAsks++;
  } else {
    const list = nearTo(all, self, x, z);
    PILE_TALLY.things += list.length;
    coverList.length = 0;
    coverSelfAt = 0;
    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      if (g === self) {
        coverSelfAt = coverList.length;
        continue;
      }
      if (!g || !Array.isArray(g.p) || !Number.isFinite(g.p[0]) || !Number.isFinite(g.p[1]) || !Number.isFinite(g.p[2])) continue;
      const far = selfPot && g.kind === "stack" ? POT_FAR : FAR;
      const dx = x - g.p[0];
      if (dx > far || dx < -far) continue;
      const dz = z - g.p[2];
      if (dz > far || dz < -far) continue;
      if (g.heldBy !== null || (g.data?.path && !standsYet(g)) || (g.where !== "table" && g.where !== "floor")) continue;
      const kind = hasKind(g.kind) ? KINDS[g.kind] : undefined;
      if (!kind || !kind.flat) continue;
      if (holdsUnder(self, selfOut, g, x, z, kind)) coverList.push(g);
    }
    askedX = x;
    askedZ = z;
    askedYaw = yawNow;
  }
  PILE_TALLY.things += coverList.length;
  let top = -Infinity;
  const here = y !== NOT_THERE_YET;
  pileThing = undefined;
  for (let k = 0; k < coverList.length; k++) {
    const g = coverList[k];
    if (here && isLow(g.kind) && !g.data?.path) continue;
    const gy = here ? baseY(g) : g.p[1];
    if (gy > y) continue;
    const kind = KINDS[g.kind]!;
    const gTop = gy + kind.size[1] / 2;
    if (!(gTop > top)) continue;
    if (here && isLow(self.kind) && gy - kind.size[1] / 2 >= y - KINDS[self.kind]!.size[1] / 2 - 1e-6) continue;
    // Two at the very same height: the earlier of the list is the lower.
    if (gy === y && (k >= coverSelfAt || levelOffers(self, g, x, z, kind))) continue;
    top = gTop;
    pileThing = g;
  }
  return Math.max(0, top - groundYRim(x, z, top, radiusOf(self), halfOf(self)));
};
const pileUnderAt = (list: readonly Thing[], self: Thing, x: number, y: number, z: number): number => {
  if (nearOf !== null && self === nearOf && list === nearFrom && Number.isFinite(x) && Number.isFinite(z)) return pileAhead(list, self, x, y, z);
  PILE_TALLY.walks++;
  PILE_TALLY.things += list.length;
  let top = -Infinity;
  let selfAt = -1;
  const here = y !== NOT_THERE_YET;
  const selfPot = landsOnPot(self, x, z);
  const selfOut = selfPot || isRowCard(self);
  pileThing = undefined;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === self || !Array.isArray(g.p) || !Number.isFinite(g.p[0]) || !Number.isFinite(g.p[1]) || !Number.isFinite(g.p[2])) continue;
    const far = selfPot && g.kind === "stack" ? POT_FAR : FAR;
    const dx = x - g.p[0];
    if (dx > far || dx < -far) continue;
    const dz = z - g.p[2];
    if (dz > far || dz < -far) continue;
    // Where a thing IS, the ranking card holds up nothing by this rule and no height is read with the card's
    // lift in it (`liftOverCard` adds the lift after the step): what slides over the card goes as it would
    // with no card. Where a thing is to be LAID, the card and what lies on it are read as they lie.
    // (A card Sal has touched and not yet lifted holds up what falls on it, as every flat thing so touched: B1428, 2 e.)
    if (here && isLow(g.kind) && !g.data?.path) continue;
    const gy = here ? baseY(g) : g.p[1];
    if (gy > y) continue;
    // A flat thing that lies on something holds up what lies on it, moving or not; one in the air holds up nothing.
    // (A thing Sal has touched and not yet lifted lies there still: `standsYet`.)
    if (g.heldBy !== null || (g.data?.path && !standsYet(g)) || (g.where !== "table" && g.where !== "floor")) continue;
    // Its kind is looked up once here (isFlat and kindOf each ask again): this loop runs for every card of a
    // pile against every card under it, on every tick something near the pile moves.
    const kind = hasKind(g.kind) ? KINDS[g.kind] : undefined;
    if (!kind || !kind.flat) continue;
    const gTop = gy + kind.size[1] / 2;
    if (!(gTop > top)) continue;
    // Under the ranking card is what lies lower than the card does. A thin thing whose underside is no lower
    // than the card's own (a playing card, a bill) is over the card and raised by it, not a thing the card
    // climbs on to.
    if (here && isLow(self.kind) && gy - kind.size[1] / 2 >= y - KINDS[self.kind]!.size[1] / 2 - 1e-6) continue;
    if (gy === y) {
      // Two at the very same height (two cards that slid to one spot): the earlier of the list is the lower.
      if (selfAt < 0) selfAt = list.indexOf(self);
      if (i > selfAt || levelOffers(self, g, x, z, kind)) continue;
    }
    if (holdsUnder(self, selfOut, g, x, z, kind)) { top = gTop; pileThing = g; }
  }
  return Math.max(0, top - groundYRim(x, z, top, radiusOf(self), halfOf(self)));
};
/** Lays every flat thing at rest again by the rule, lowest first, until nothing moves: for a table that was set by hand. */
export const settlePiles = (things: ThingsSlice): void => {
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;
    const flats = things.list.filter((t) => isFlat(t) && isFree(t) && t.asleep).sort((a, b) => a.p[1] - b.p[1]);
    for (const t of flats) {
      const y = restOf(things.list, t) + halfOf(t);
      if (Math.abs(y + upOf(t) - t.p[1]) > 1e-9) { dropUp(t); t.p[1] = y; liftOverCard(things.list, [t]); moved = true; }
    }
    if (!moved) return;
  }
};
/** The height a thing's underside rests at, where it is now, with no card under it read (the step's own number). */
const restOf = (list: readonly Thing[], t: Thing): number => groundYRim(t.p[0], t.p[2], t.p[1] - halfOf(t), radiusOf(t), halfOf(t)) + pileUnder(list, t);
/** The height a thing's underside rests at, where it is now: with what a low card under it holds it up by (`liftOverCard`). */
export const supportOf = (list: readonly Thing[], t: Thing): number => restOf(list, t) + upOf(t);

/**
 * Where a thing in a hand may be: the hand goes where the player's own hand goes, but what it holds stays
 * out of every solid. Dipped a little into a top, it lies on the top; deeper, it is outside the nearest side.
 */
/** How often the lift onto a head is halved: `SIM.dipM` to half a millimetre. */
const LIFT_HALVINGS = 8;
/** A held thing still in a man after his post and his head have each put it out: it goes out from his seat's axis by this much a try. */
const OUT_OF_MAN_STEP = 0.02;
const OUT_OF_MAN_TRIES = 40;
/** Where `outOfHead` puts the held thing: x, y, z. */
const HELD_OUT: [number, number, number] = [0, 0, 0];
/**
 * A held thing in a man's head (B2950 (1), B2970 (4)): as with a top, the nearer way out. Dipped into the head
 * from above by no more than `SIM.dipM`, and that lift shorter than the way out of his side, it lies on his
 * head; else it is outside the head's nearest side. False when it was not in the head at all.
 */
const outOfHead = (hd: Readonly<HeadSolid>, x: number, y: number, z: number, half: number, radius: number): boolean => {
  if (!headMeets(hd, x, z, y - half, y + half, radius, HEAD_SLACK)) return false;
  let sx = x;
  let sz = z;
  let nx = 0;
  let nz = 0;
  for (let i = 0; i < HEAD_TRIES; i++) {
    sx = HEAD_OUT[0];
    sz = HEAD_OUT[1];
    nx = HEAD_OUT[2];
    nz = HEAD_OUT[3];
    if (!headMeets(hd, sx, sz, y - half, y + half, radius, HEAD_SLACK)) break;
  }
  let lift = Infinity;
  if (!headMeets(hd, x, z, y - half + SIM.dipM, y + half + SIM.dipM, radius, HEAD_SLACK)) {
    let lo = 0;
    lift = SIM.dipM;
    for (let i = 0; i < LIFT_HALVINGS; i++) {
      const mid = (lo + lift) / 2;
      if (headMeets(hd, x, z, y - half + mid, y + half + mid, radius, HEAD_SLACK)) lo = mid;
      else lift = mid;
    }
  }
  if (lift < hyp2(sx - x, sz - z) && y + lift + half <= ROOM.ceiling) {
    HELD_OUT[0] = x;
    HELD_OUT[1] = y + lift + HELD_PAST_M;
    HELD_OUT[2] = z;
  } else {
    HELD_OUT[0] = sx + nx * HELD_PAST_M;
    HELD_OUT[1] = y;
    HELD_OUT[2] = sz + nz * HELD_PAST_M;
  }
  return true;
};
/**
 * A WAY AGAINST THE MEN'S DRAWN HEADS (letgo.ts; the lead's B3042 (4), B3087 (4), Dec 7, 2026). An upright
 * round thing, `r` wide from its middle and `half` tall from it, carried straight from a to b: the top of the
 * highest drawn head it would stand in at a point of that leg (read every `stepM`), or -Infinity with none.
 * The heads are handed on by the step (`headsOf`); with none given, none is met.
 */
export const headTopOnLeg = (headsSaid: HeadsSaid, ax: number, ay: number, az: number, bx: number, by: number, bz: number, half: number, r: number, stepM: number): number => {
  const heads = headSolidsOf(headsSaid);
  let top = -Infinity;
  if (heads.length === 0) return top;
  const n = Math.max(1, Math.ceil(hyp3(bx - ax, by - ay, bz - az) / stepM));
  const low = (ay < by ? ay : by) - half;
  const high = (ay > by ? ay : by) + half;
  for (let h = 0; h < heads.length; h++) {
    const hd = heads[h];
    if (!hd.on || hd.y + hd.up <= top || high <= hd.y - hd.up || low >= hd.y + hd.up) continue;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const y = ay + (by - ay) * u;
      if (!headMeets(hd, ax + (bx - ax) * u, az + (bz - az) * u, y - half, y + half, r, HEAD_SLACK)) continue;
      top = hd.y + hd.up;
      break;
    }
  }
  return top;
};
/**
 * A held thing at a man's post, under a hand that jitters at his seat's axis (the lead's B3705 (3) and B3724 (1)):
 * the side of his post a thing is put out to is the side the hand is on from his axis, and a hand within a few
 * millimetres of the axis is on a new side on every tick, so the thing went round and round his post (MEASURED:
 * 3.95 whole rounds in 120 ticks of a hand within 5 mm of Vince's axis). With `now` given (where the thing is),
 * a hand nearer his axis than `nearAxisM` puts it out on the side the thing is on already. `carry` gives `now`
 * only on a tick in which the hand's own step is under `stillStepM`: a jitter is small steps; a sweep through
 * his axis is not held (its ticks behind and its end are as they were).
 */
export const HELD_AT_AXIS = { nearAxisM: 0.01, stillStepM: 0.015 } as const;
export const keepOut = (p: Vec3, half: number, radius: number, headsSaid: HeadsSaid = NO_HEADS_SAID, now?: Readonly<Vec3>, groundHalf = half): Vec3 => {
  const heads = headSolidsOf(headsSaid);
  const px = Array.isArray(p) ? p[0] : NaN;
  const py = Array.isArray(p) ? p[1] : NaN;
  const pz = Array.isArray(p) ? p[2] : NaN;
  let x = Number.isFinite(px) ? px : (px === Infinity ? ROOM.x1 - radius : px === -Infinity ? ROOM.x0 + radius : 0);
  let y = Number.isFinite(py) ? py : (py === Infinity ? ROOM.ceiling - half : py === -Infinity ? half : TABLE.feltY + half);
  let z = Number.isFinite(pz) ? pz : (pz === Infinity ? ROOM.z1 - radius : pz === -Infinity ? ROOM.z0 + radius : 0);
  x = Math.min(ROOM.x1 - radius, Math.max(ROOM.x0 + radius, x));
  z = Math.min(ROOM.z1 - radius, Math.max(ROOM.z0 + radius, z));
  y = Math.min(ROOM.ceiling - half, Math.max(half, y));
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    // With no head given he is his post at every height. With his head given, to a held thing as to a free one
    // (stepOne), he is his post under his shoulders only and his head over them.
    if (hd === null || y - half < hd.y - hd.up - POST_TOP_SLACK) {
      const d = hyp2(x - m.x, z - m.z);
      if (d < m.r + radius) {
        let nx = d > 1e-9 ? (x - m.x) / d : 0;
        let nz = d > 1e-9 ? (z - m.z) / d : 1;
        // The hand at his seat's axis (HELD_AT_AXIS): the side the thing is on now, not the hand's.
        if (now !== undefined && d < HELD_AT_AXIS.nearAxisM) {
          const dn = hyp2(now[0] - m.x, now[2] - m.z);
          if (dn > 1e-6) {
            nx = (now[0] - m.x) / dn;
            nz = (now[2] - m.z) / dn;
          }
        }
        x = m.x + nx * (m.r + radius);
        z = m.z + nz * (m.r + radius);
      }
    }
    if (hd !== null && outOfHead(hd, x, y, z, half, radius)) {
      x = HELD_OUT[0];
      y = HELD_OUT[1];
      z = HELD_OUT[2];
      // Put out of his head it may stand in his post, or in his head yet (a leaning head's deepest cut moves): then out from his seat's axis.
      let d = hyp2(x - m.x, z - m.z);
      const nx = d > 1e-9 ? (x - m.x) / d : 0;
      const nz = d > 1e-9 ? (z - m.z) / d : 1;
      for (let k = 0; k < OUT_OF_MAN_TRIES; k++) {
        const inPost = y - half < hd.y - hd.up - POST_TOP_SLACK && d < m.r + radius - 1e-9;
        if (!inPost && !headMeets(hd, x, z, y - half, y + half, radius, HEAD_SLACK)) break;
        d += OUT_OF_MAN_STEP;
        x = m.x + nx * d;
        z = m.z + nz * d;
      }
      x = Math.min(ROOM.x1 - radius, Math.max(ROOM.x0 + radius, x));
      z = Math.min(ROOM.z1 - radius, Math.max(ROOM.z0 + radius, z));
    }
  }
  // Nor in a big thing of the room's (a man's hand that carries a thing past his kegs; a hand given a place of no number): out of its side.
  if (roomSide(x, z, radius, y - half, half, 0)) {
    x = ROOM_OUT[0];
    z = ROOM_OUT[1];
  }
  const cx = x;
  const cz = z;
  const ground = groundAt(x, z);
  // A card laid flat needs only its own thickness above the felt. Keep the full clearance for
  // room and head traversal: the hand can turn that same card upright while passing a man.
  if (y - groundHalf < ground.y) {
    const deep = ground.y - (y - groundHalf);
    if (ground.name === "floor" || deep <= SIM.dipM) y = ground.y + groundHalf;
    else if (ground.name === "felt" || ground.name === "rail") {
      const d = hyp2(x, z);
      const nx = d > 1e-9 ? x / d : 0;
      const nz = d > 1e-9 ? z / d : 1;
      x = nx * (TABLE.radius + radius + 1e-6);
      z = nz * (TABLE.radius + radius + 1e-6);
      // Outside the table it may still be over a side spot or in a man: then it lies on the table's top after all.
      if (insideASolid([x, y, z], half, radius, heads) !== null) { x = cx; z = cz; y = ground.y + groundHalf; }
    } else y = ground.y + groundHalf;
  }
  return [x, y, z];
};
/**
 * A held thing goes round a man's drawn head, and after it to the hand, by `stepM` in a tick; by more only
 * when the hand goes faster than half of that: then by `gain` times the hand's own step, so that it comes
 * nearer the hand on every tick however fast the hand goes. The head's skin is found by `halvings`.
 */
export const HELD_ROUND = { stepM: 0.04, gain: 2, halvings: 14, postPace: 1.15, sideHeldM: 0.072 } as const;
/** heldRound's: is the thing at (x, y, z) in this head, with each of its `parts` (three numbers a part, from its own middle) read as the thing's own outline there. */
const partsMeet = (hd: Readonly<HeadSolid>, x: number, y: number, z: number, half: number, radius: number, parts: readonly number[] | null): boolean => {
  if (parts === null) return headMeets(hd, x, z, y - half, y + half, radius, HEAD_SLACK);
  for (let k = 0; k < parts.length; k += 3) {
    if (headMeets(hd, x + parts[k], z + parts[k + 2], y + parts[k + 1] - half, y + parts[k + 1] + half, radius, HEAD_SLACK)) return true;
  }
  return false;
};
/** heldRound's: is the thing at (x, y, z), or one of its `parts`, in this man's post: under `top` (his shoulders with his head said, else at every height), nearer his seat's axis than his post and its own radius, as `keepOut` reads it. */
const partsInPost = (m: { readonly x: number; readonly z: number; readonly r: number }, top: number, x: number, y: number, z: number, half: number, radius: number, parts: readonly number[] | null): boolean => {
  if (parts === null) return y - half < top - POST_TOP_SLACK && hyp2(x - m.x, z - m.z) < m.r + radius;
  for (let k = 0; k < parts.length; k += 3) {
    if (y + parts[k + 1] - half < top - POST_TOP_SLACK && hyp2(x + parts[k] - m.x, z + parts[k + 2] - m.z) < m.r + radius) return true;
  }
  return false;
};
const PART_AT: Vec3 = [0, 0, 0];
/** heldRound's: how often the fan's turn round a head is made smaller for its whole step to be within `stepM`. */
const ROUND_AGAIN = 6;
/** heldRound's: is the thing at `p`, and each of its `parts`, in no solid. */
const partsClear = (p: Readonly<Vec3>, half: number, radius: number, heads: readonly Readonly<HeadSolid>[], parts: readonly number[] | null): boolean => {
  if (parts === null) return insideASolid(p as Vec3, half, radius, heads) === null;
  for (let k = 0; k < parts.length; k += 3) {
    PART_AT[0] = p[0] + parts[k];
    PART_AT[1] = p[1] + parts[k + 1];
    PART_AT[2] = p[2] + parts[k + 2];
    if (insideASolid(PART_AT, half, radius, heads) !== null) return false;
  }
  return true;
};
/**
 * A HELD THING GOES ROUND HIS HEAD, NOT THROUGH IT (the lead's B3112, Dec 7, 2026). `keepOut` puts a held
 * thing out at the nearest side of where the hand is: as the hand passes the head's middle the nearest side is
 * the far one, and the thing was put there in one tick (447.7 mm for a camera, tests/table.throwman). Here
 * `was` is where the thing was and `out` where `keepOut` puts it now. With the thing at a drawn head's skin
 * and the straight way from `was` to `out` through that head, it goes round the head's level cut toward `out`,
 * the shorter way. With `lagging` (it went so on the tick before and is not yet at `out`) and no head between,
 * it goes straight toward `out`. `stepM` in a tick at the most (queries.ts, carry: HELD_ROUND). `out` is
 * written anew and true given back; else `out` is left as it is. Nothing is made here.
 * With `parts` (the fan's cards: three numbers a part, from the thing's own middle), the thing is all of them,
 * each with the outline `half` and `radius`: it is in a head, or in a solid, where one of them is.
 * AND ROUND HIS POST UNDER HIS SHOULDERS (Dec 8, 2026): under his shoulders a man is his post, and the hand
 * through his seat's axis put the thing at the post's far side in one tick as it did at his head (the fan
 * 441.8 to 608.8 mm, tests/table.throwman). The same is done at his post, round his seat's axis; a head is
 * read first. His post is wider than his head and the way round it longer: round his post it goes by
 * `postPace` times `stepM`. And a side once taken is held: with `sits` (where the hand has the thing, before it
 * is kept out) within `sideHeldM` of his seat's axis, seen from above, where the nearest side swings round
 * from tick to tick, it goes on the way `side` says (1 or -1: the way it went round his post on the tick
 * before; 0 for none) and does not turn back. Given back: 0 when `out` is left as it is; 2 or 3 when it went
 * round a post, the one way or the other (the caller keeps it as `side` 1 or -1); 1 else.
 */
export const heldRound = (headsSaid: HeadsSaid, was: Readonly<Vec3>, out: Vec3, half: number, radius: number, lagging: boolean, stepM: number, parts: readonly number[] | null = null, sits: Readonly<Vec3> | null = null, side = 0, on = 0): 0 | 1 | 2 | 3 => {
  const ox = out[0];
  const oy = out[1];
  const oz = out[2];
  const far = hyp2(ox - was[0], oz - was[2]);
  const heads = headSolidsOf(headsSaid);
  if (!(far > stepM)) {
    // ON ITS WAY, NEAR SEEN FROM ABOVE AND AT ANOTHER HEIGHT (the lead's B8353, Dec 16, 2026). It was kept over
    // a man's shoulders while the hand that has it came down under his jaw (src/hands, his head as drawn); at
    // his post's side it is within a step of where it is put, seen from above, and was put there, down, in one
    // tick (MEASURED 55.4 mm with 50.0 down in it, the hand's own step 34.5: tests/table.throwman, Donnie's head
    // at 20 mm a tick). It goes there by its step, the height counted.
    const all = hyp3(ox - was[0], oy - was[1], oz - was[2]);
    if (!lagging || !(all > stepM)) return 0;
    out[0] = was[0] + ((ox - was[0]) * stepM) / all;
    out[1] = was[1] + ((oy - was[1]) * stepM) / all;
    out[2] = was[2] + ((oz - was[2]) * stepM) / all;
    if (partsClear(out, half, radius, heads, parts)) return 1;
    // That step is in his post, under his shoulders: over where it is put first, and by the rest of its step
    // toward that height.
    const rest = Math.sqrt(stepM * stepM - far * far);
    out[0] = ox;
    out[1] = oy > was[1] ? was[1] + rest : was[1] - rest;
    out[2] = oz;
    if (partsClear(out, half, radius, heads, parts)) return 1;
    out[1] = oy;
    return 0;
  }
  const n = Math.ceil((2 * far) / HELD_ROUND.stepM);
  // The lowest and the highest of its parts' middles, from its own, and the farthest seen from above.
  let low = 0;
  let high = 0;
  let reach = 0;
  if (parts !== null) {
    for (let k = 0; k < parts.length; k += 3) {
      if (parts[k + 1] < low) low = parts[k + 1];
      if (parts[k + 1] > high) high = parts[k + 1];
      const r = hyp2(parts[k], parts[k + 2]);
      if (r > reach) reach = r;
    }
  }
  // OVER HIS SHOULDERS (Dec 8, 2026). It stood over a man's shoulders within his post, seen from above, and the
  // hand has taken it under them: it stays over them (`ey`) on its way to his post's side, round his head where
  // his head is between, and comes down there. `keepOut` put it at his post's side in one tick.
  let ey = oy;
  let over = -1;
  for (let i = 0; i < MEN_SOLIDS.length && i < heads.length; i++) {
    if (!heads[i].on) continue;
    const top = heads[i].y - heads[i].up;
    if (partsInPost(MEN_SOLIDS[i], top, was[0], was[1], was[2], half, radius, parts) || !partsInPost(MEN_SOLIDS[i], top, was[0], oy, was[2], half, radius, parts)) continue;
    ey = top - low + half;
    over = i;
    break;
  }
  const level = Math.abs(ey - was[1]) <= stepM;
  // Round a head's level cut at the height `ey`: true with `out` written, false with `out` as it was given.
  const roundHead = (ey: number): boolean => {
   for (let i = 0; i < heads.length; i++) {
    const hd = heads[i];
    if (!hd.on) continue;
    // The middle of the head's level cut nearest its own middle, of the heights the thing reaches.
    let ym = 0;
    if (ey + low - half - hd.y > 0) ym = ey + low - half - hd.y;
    else if (ey + high + half - hd.y < 0) ym = ey + high + half - hd.y;
    const cx = hd.x + hd.c * ym * hd.k1 - hd.s * ym * hd.k2;
    const cz = hd.z + hd.s * ym * hd.k1 + hd.c * ym * hd.k2;
    const dWas = hyp2(was[0] - cx, was[2] - cz);
    if (!(dWas > 1e-6)) continue;
    // It was at this head's skin: one step nearer the cut's middle it is in the head.
    const near = HELD_ROUND.stepM < dWas ? HELD_ROUND.stepM / dWas : 1;
    if (!partsMeet(hd, was[0] + (cx - was[0]) * near, ey, was[2] + (cz - was[2]) * near, half, radius, parts)) continue;
    // And the straight way to where it is put goes through this head.
    let through = false;
    for (let k = 1; k < n && !through; k++) through = partsMeet(hd, was[0] + ((ox - was[0]) * k) / n, ey, was[2] + ((oz - was[2]) * k) / n, half, radius, parts);
    if (!through) continue;
    const a0 = Math.atan2(was[2] - cz, was[0] - cx);
    let turn = Math.atan2(oz - cz, ox - cx) - a0;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    else if (turn <= -Math.PI) turn += 2 * Math.PI;
    const most = stepM / dWas;
    if (turn > most) turn = most;
    else if (turn < -most) turn = -most;
    let ux = Math.cos(a0 + turn);
    let uz = Math.sin(a0 + turn);
    let lo = 0;
    const top = hd.a + radius + reach + 2 * hd.up * hyp2(hd.k1, hd.k2) + HELD_ROUND.stepM;
    let hi = top;
    if (partsMeet(hd, cx + ux * hi, ey, cz + uz * hi, half, radius, parts)) continue;
    for (let k = 0; k < HELD_ROUND.halvings; k++) {
      const mid = (lo + hi) / 2;
      if (partsMeet(hd, cx + ux * mid, ey, cz + uz * mid, half, radius, parts)) lo = mid;
      else hi = mid;
    }
    // THE FAN'S STEP ROUND HIS HEAD IS ITS WHOLE STEP (B5070, Dec 9, 2026). The turn is bounded by a step along
    // the cut; the skin on the new line may stand nearer or further and the height be another, and the step
    // was the arc and both (45.6 mm for 40). While the fan's whole step is over `stepM` the turn is made
    // smaller, the height left as it is, and the skin found anew.
    for (let again = 0; parts !== null && again < ROUND_AGAIN && hyp3(cx + ux * hi - was[0], ey - was[1], cz + uz * hi - was[2]) > stepM; again++) {
      const up = Math.abs(ey - was[1]);
      // What is left for the turn once the height is gone, against what the turn and the skin took.
      const flatWent = hyp2(cx + ux * hi - was[0], cz + uz * hi - was[2]);
      const flatMay = up < stepM ? Math.sqrt(stepM * stepM - up * up) : 0;
      turn *= flatWent > 1e-9 ? Math.min(1, flatMay / flatWent) * 0.98 : 0;
      ux = Math.cos(a0 + turn);
      uz = Math.sin(a0 + turn);
      lo = 0;
      hi = top;
      if (partsMeet(hd, cx + ux * hi, ey, cz + uz * hi, half, radius, parts)) break;
      for (let k = 0; k < HELD_ROUND.halvings; k++) {
        const mid = (lo + hi) / 2;
        if (partsMeet(hd, cx + ux * mid, ey, cz + uz * mid, half, radius, parts)) lo = mid;
        else hi = mid;
      }
    }
    out[0] = cx + ux * hi;
    out[1] = ey;
    out[2] = cz + uz * hi;
    // In another head, a wall or a top there: as `keepOut` put it. In his post there: round his post, below.
    if (partsClear(out, half, radius, heads, parts)) return true;
    out[0] = ox;
    out[1] = oy;
    out[2] = oz;
    return false;
   }
   return false;
  };
  if (level && roundHead(ey)) return 1;
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    // His post goes up to his shoulders with his head said, else to every height (keepOut).
    const top = i < heads.length && heads[i].on ? heads[i].y - heads[i].up : Infinity;
    if (i === over) {
      // Over his shoulders, no head between: toward where it is put, at its pace.
      const all = hyp3(ox - was[0], ey - was[1], oz - was[2]);
      const u = all > stepM ? stepM / all : 1;
      out[0] = was[0] + (ox - was[0]) * u;
      out[1] = was[1] + (ey - was[1]) * u;
      out[2] = was[2] + (oz - was[2]) * u;
      if (partsClear(out, half, radius, heads, parts)) return 1;
      out[0] = ox;
      out[1] = oy;
      out[2] = oz;
    }
    const dWas = hyp2(was[0] - m.x, was[2] - m.z);
    if (!(dWas > 1e-6)) continue;
    // It was at his post's side: one step nearer his seat's axis it is in the post.
    const near = HELD_ROUND.stepM < dWas ? HELD_ROUND.stepM / dWas : 1;
    if (!partsInPost(m, top, was[0] + (m.x - was[0]) * near, oy, was[2] + (m.z - was[2]) * near, half, radius, parts)) continue;
    // And the straight way to where it is put goes through his post.
    let through = false;
    for (let k = 1; k < n && !through; k++) through = partsInPost(m, top, was[0] + ((ox - was[0]) * k) / n, oy, was[2] + ((oz - was[2]) * k) / n, half, radius, parts);
    if (!through) continue;
    const a0 = Math.atan2(was[2] - m.z, was[0] - m.x);
    let turn = Math.atan2(oz - m.z, ox - m.x) - a0;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    else if (turn <= -Math.PI) turn += 2 * Math.PI;
    // The side taken is held while the hand is at his seat's axis.
    if (side !== 0 && sits !== null && turn * side < 0 && hyp2(sits[0] - m.x, sits[2] - m.z) <= HELD_ROUND.sideHeldM) turn += side * 2 * Math.PI;
    const way = turn < 0 ? 3 : 2;
    const most = (stepM * HELD_ROUND.postPace) / dWas;
    if (turn > most) turn = most;
    else if (turn < -most) turn = -most;
    let ux = Math.cos(a0 + turn);
    let uz = Math.sin(a0 + turn);
    let lo = 0;
    let hi = m.r + radius + reach + HELD_ROUND.stepM;
    for (let k = 0; k < HELD_ROUND.halvings; k++) {
      const mid = (lo + hi) / 2;
      if (partsInPost(m, top, m.x + ux * mid, oy, m.z + uz * mid, half, radius, parts)) lo = mid;
      else hi = mid;
    }
    // THE FAN'S STEP ROUND HIS POST IS ITS WHOLE STEP TOO (the lead's B8353, Dec 16, 2026), as round his head
    // (B5070). The turn is bounded by a step along the post; the height is the hand's, and a hand that comes down
    // under his jaw as it goes round took the fan down with it on top of the turn (MEASURED 57.2 mm in a tick,
    // tests/table.throwman, Donnie's head at 20 mm a tick). While the fan's whole step is over the post's pace
    // the turn is made smaller, the height left as it is, and the post's side found anew.
    const pace = stepM * HELD_ROUND.postPace;
    for (let again = 0; parts !== null && again < ROUND_AGAIN && hyp3(m.x + ux * hi - was[0], oy - was[1], m.z + uz * hi - was[2]) > pace; again++) {
      const up = Math.abs(oy - was[1]);
      const flatWent = hyp2(m.x + ux * hi - was[0], m.z + uz * hi - was[2]);
      const flatMay = up < pace ? Math.sqrt(pace * pace - up * up) : 0;
      turn *= flatWent > 1e-9 ? Math.min(1, flatMay / flatWent) * 0.98 : 0;
      ux = Math.cos(a0 + turn);
      uz = Math.sin(a0 + turn);
      lo = 0;
      hi = m.r + radius + reach + HELD_ROUND.stepM;
      for (let k = 0; k < HELD_ROUND.halvings; k++) {
        const mid = (lo + hi) / 2;
        if (partsInPost(m, top, m.x + ux * mid, oy, m.z + uz * mid, half, radius, parts)) lo = mid;
        else hi = mid;
      }
    }
    out[0] = m.x + ux * hi;
    out[2] = m.z + uz * hi;
    // In a head, a wall or a top there: as `keepOut` put it.
    if (partsClear(out, half, radius, heads, parts)) return way;
    out[0] = ox;
    out[2] = oz;
    return 0;
  }
  if (!lagging) {
    // Kept out and no more on the tick before (the fan, `on`: its pace), and put further than that: straight on.
    const all = hyp3(ox - was[0], oy - was[1], oz - was[2]);
    if (!(on > 0) || !(all > on)) return 0;
    out[0] = was[0] + ((ox - was[0]) * on) / all;
    out[1] = was[1] + ((oy - was[1]) * on) / all;
    out[2] = was[2] + ((oz - was[2]) * on) / all;
    if (partsClear(out, half, radius, heads, parts)) return 1;
    out[0] = ox;
    out[1] = oy;
    out[2] = oz;
    return 0;
  }
  // Round his head or his post and not yet in the hand: straight on toward it.
  out[0] = was[0] + ((ox - was[0]) * stepM) / far;
  out[2] = was[2] + ((oz - was[2]) * stepM) / far;
  out[1] = was[1] + ((oy - was[1]) * stepM) / far;
  if (partsClear(out, half, radius, heads, parts)) return 1;
  // ON ITS WAY AND THE STRAIGHT STEP NOT CLEAR (the lead's B8353, Dec 16, 2026). The hand that has it is itself
  // kept out of a man's head as drawn and goes round under his jaw and over his shoulder (src/hands, the drawn
  // head). Then the straight step was in him, 0 was given back and the thing was put by the hand in one tick
  // (MEASURED the fan 424.5 to 444.9 mm, tests/table.throwman, Donnie's head at 20 mm a tick).
  // (a) RISEN OVER HIS SHOULDERS ACROSS HIS POST: it went round his post, the hand is over his shoulder at the
  // post's far side, and where it is put is over his shoulders' line while the straight step is still under it
  // and in his post. It goes to the height it is put at first, and by the rest of its step toward the hand.
  const up = oy - was[1];
  if (up > -stepM && up < stepM) {
    const flat = Math.sqrt(stepM * stepM - up * up);
    out[0] = was[0] + ((ox - was[0]) * flat) / far;
    out[1] = oy;
    out[2] = was[2] + ((oz - was[2]) * flat) / far;
    if (partsClear(out, half, radius, heads, parts)) return 1;
  }
  // (b) A HEAD BETWEEN AND THE HAND AT ANOTHER HEIGHT, by more than a step (75 mm there): not level, the way round
  // his head was not read. It goes round his head at a height half a step nearer the one it is put at.
  const part = up > stepM / 2 ? stepM / 2 : up < -stepM / 2 ? -stepM / 2 : up;
  out[0] = ox;
  out[1] = oy;
  out[2] = oz;
  if (roundHead(was[1] + part)) return 1;
  // (c) Neither: toward the height it is put at, where it stands, while that is another height.
  if (up > 1e-6 || up < -1e-6) {
    out[0] = was[0];
    out[1] = was[1] + (up > stepM ? stepM : up < -stepM ? -stepM : up);
    out[2] = was[2];
    if (partsClear(out, half, radius, heads, parts)) return 1;
  }
  out[0] = ox;
  out[1] = oy;
  out[2] = oz;
  return 0;
};

// ---- making and waking ----
export const wake = (t: Thing) => {
  t.asleep = false;
  if (!t.data) t.data = {};
  t.data.rest = 0;
};
const say = (things: ThingsSlice, row: ThingHappening) => {
  const safeRow: ThingHappening = {
    ...row,
    at: clampInRoom(row.at),
    speed: sanitizeEventSpeed(row.speed),
  };
  if (safeRow.what === "hit" || safeRow.what === "landed") {
    for (let i = things.happened.length - 1; i >= 0; i--) {
      const prev = things.happened[i];
      if (prev.what === safeRow.what && prev.id === safeRow.id && prev.on === safeRow.on) {
        if (safeRow.speed > prev.speed) {
          prev.speed = safeRow.speed;
          prev.at = safeRow.at;
        }
        return;
      }
    }
  }
  things.happened.push(safeRow);
};
/**
 * Emits a physics impact ("hit" or "landed") with per-thing/per-surface cooldown stored in `t.data`
 * (plain world state per kit/03-METHOD.md, never a side WeakMap) so substep/piece chatter cannot flood audio.
 */
const sayImpact = (
  things: ThingsSlice,
  t: Thing,
  what: "hit" | "landed",
  at: Vec3,
  speed: number,
  on: string,
  tick?: number,
) => {
  if (!t.data) t.data = {};
  if (tick !== undefined && Number.isFinite(tick)) {
    const tickKey = what === "hit" ? "lastHitTick" : "lastLandTick";
    const onKey = what === "hit" ? "lastHitOn" : "lastLandOn";
    const prevTick = t.data[tickKey];
    const prevOn = t.data[onKey];
    if (
      prevOn === on &&
      typeof prevTick === "number" &&
      Number.isFinite(prevTick) &&
      tick > prevTick &&
      tick - prevTick < SIM.impactCooldownTicks
    ) {
      return;
    }
    t.data[tickKey] = tick;
    t.data[onKey] = on;
  }
  say(things, { what, id: t.id, at, speed, on });
  splashOn(things, t, at, speed, on);
  breakOn(things, t, at, speed, on, tick);
};
/**
 * A DRINK THROWN AT A MAN (the lead's B8064, Dec 15, 2026: "a thrown drink can hit a man, splash"). A glass
 * with drink in it that is said to hit a man at SPLASH.mps or faster loses all of it on him: one "spill" row
 * on that tick, as a glass that goes over says it (`speed` the share it held, 0 to 1), `at` the hit's place,
 * `on` the man's name; `data.fill` 0. An empty glass says none. What a glass loses by leaning is the pours'.
 */
export const SPLASH = { mps: 1 } as const;
const splashOn = (things: ThingsSlice, t: Thing, at: Vec3, speed: number, on: string) => {
  if (t.kind !== "glass" || !BREAK_NOT.has(on) || on === "You" || !(speed >= SPLASH.mps)) return;
  const fill = t.data.fill;
  if (typeof fill !== "number" || !Number.isFinite(fill) || !(fill > 0)) return;
  say(things, { what: "spill", id: t.id, at: [at[0], at[1], at[2]], speed: Math.min(1, fill), on });
  t.data.fill = 0;
};
/**
 * WHAT BREAKS (the lead's B8053, batch 5, Dec 15, 2026: "glass.smash and bottle.smash on sufficiently hard
 * drops, cleanup and replacement"; the sound's B234: "where the glass lands; a tumbler breaks", "the whiskey
 * bottle breaks on the floor or a wall"). A glass, a whiskey bottle or a beer bottle that is said to have hit
 * or landed at `hardMps` or faster on what is hard (the floor, a wall, the side table, the crate, another
 * thing), or at `softMps` or faster on the felt or the rail, is broken: `data.broken` true, `data.brokeTick`,
 * its drink gone (`data.fill` 0, the level at impact in `data.brokeFill`, and no "spill" row), and one row on that tick, after the hit's or landing's
 * own row and at its place: what "activity", cue "glass.smash" for a glass, "bottle.smash" for the whiskey
 * bottle, "beer.smash" for a beer bottle, `on` what it broke on. On a man nothing breaks (it goes off him and
 * breaks where it comes down, if it comes down hard). What is done with a broken thing: acts.ts, stepBroken.
 * The speeds: a fall from the felt's height to the floor is 3.8 m/s (the root of 2 x 9.81 x 0.74).
 */
export const BREAK = { hardMps: 2.5, softMps: 4.5 } as const;
const BREAK_CUE: Record<string, string> = { glass: "glass.smash", whiskey_bottle: "bottle.smash", beer_bottle: "beer.smash" };
const BREAK_SOFT: ReadonlySet<string> = new Set(["felt", "rail"]);
const BREAK_NOT: ReadonlySet<string> = new Set(["Sal", "Vince", "Donnie", "You"]);
const BREAK_GROUNDS: ReadonlySet<string> = new Set(["felt", "rail", "side table", "crate", "floor", "wall"]);
const BREAK_HARD_KINDS: ReadonlySet<string> = new Set(["glass", "whiskey_bottle", "beer_bottle", "ashtray", "beer_case", "peanut_bowl", "tonic", "lighter", "keys", "bottle_opener", "camera", "die"]);
const breakOn = (things: ThingsSlice, t: Thing, at: Vec3, speed: number, on: string, tick?: number) => {
  const cue = BREAK_CUE[t.kind];
  if (cue === undefined || t.data.broken === true || BREAK_NOT.has(on) || !Number.isFinite(speed)) return;
  // Against another thing: only one that is hard itself (a thrown stack of bills breaks no glass).
  if (!BREAK_GROUNDS.has(on)) {
    const other = things.list.find((g) => g && g.id === on);
    if (other && !BREAK_HARD_KINDS.has(other.kind)) return;
  }
  if (!(speed >= (BREAK_SOFT.has(on) ? BREAK.softMps : BREAK.hardMps))) return;
  t.data.broken = true;
  if (tick !== undefined && Number.isFinite(tick)) t.data.brokeTick = tick;
  t.data.brokeOn = on;
  // The broken vessel holds nothing. Only what was still in it at the
  // impact can leave a puddle; a prior sip, pour or hit may have emptied it.
  const fill = t.data.fill;
  t.data.brokeFill = typeof fill === "number" && Number.isFinite(fill) ? Math.max(0, Math.min(1, fill)) : 0;
  t.data.fill = 0;
  say(things, { what: "activity", cue, id: t.id, at: [at[0], at[1], at[2]], speed, on });
};
const q3 = (p: Vec3): Vec3 => [p[0], p[1], p[2]];

export const makeThing = (things: ThingsSlice, kind: string, at: Vec3, more: Partial<Pick<Thing, "id" | "q" | "owner" | "data" | "where">> = {}): Thing => {
  kindOf(kind);
  const n = things.made[kind] ?? 0;
  things.made[kind] = n + 1;
  const thing: Thing = {
    id: more.id ?? `${kind}.${n}`,
    kind,
    p: [at[0], at[1], at[2]],
    q: more.q ?? [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy: null,
    where: more.where ?? "table",
    owner: more.owner ?? null,
    data: { rest: 0, on: groundAt(at[0], at[2]).name, ...(more.data ?? {}) },
  };
  things.list.push(thing);
  return thing;
};
export const thingById = (things: ThingsSlice, id: string): Thing | undefined => things.list.find((t) => t.id === id);

/** Sets a thing down at rest at a place, by rule: on the top under it and on any flat things there. */
export const layAt = (things: ThingsSlice, t: Thing, x: number, z: number, q: Quat) => {
  if ("stackLiftEnd" in t.data) delete t.data.stackLiftEnd;
  const r = radiusOf(t);
  const rx = Number.isFinite(x) ? x : (x === Infinity ? ROOM.x1 - r : x === -Infinity ? ROOM.x0 + r : 0);
  const rz = Number.isFinite(z) ? z : (z === Infinity ? ROOM.z1 - r : z === -Infinity ? ROOM.z0 + r : 0);
  let sx = Math.min(ROOM.x1 - r, Math.max(ROOM.x0 + r, rx));
  let sz = Math.min(ROOM.z1 - r, Math.max(ROOM.z0 + r, rz));
  t.q = qUnit(q);
  // A thing too wide for the rail is never laid on it, nor half on it: asked for there, it is laid at the
  // nearest place where the whole of it lies on the felt. So no sleeper rests on the rail (ruling B356;
  // the house card "lies on the player's side of the table", kit/13-SHOP.md line 29).
  const kind = hasKind(t.kind) ? kindOf(t.kind) : null;
  const far = hyp2(sx, sz);
  if (kind && tooWideForRail(kind) && far > 1e-9 && far <= TABLE.radius) {
    const most = TABLE.feltRadius - reachAlong(t.q, kind, sx / far, sz / far) - 1e-6;
    if (far > most) { sx *= Math.max(0, most) / far; sz *= Math.max(0, most) / far; }
  }
  const ground = groundAt(sx, sz);
  t.p = [sx, 1e9, sz];
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  t.heldBy = null;
  t.data.path = false;
  t.asleep = true;
  t.data.rest = 0;
  t.where = ground.name === "floor" ? "floor" : "table";
  t.data.on = ground.name;
  forgetFloorPickup(t);
  if (ground.name !== "floor" && "leftTable" in t.data) delete t.data.leftTable;
  dropUp(t);
  t.p[1] = Math.min(ROOM.ceiling - halfOf(t), ground.y + pileUnder(things.list, t) + halfOf(t));
  liftOverCard(things.list, [t]);
};

// ---- one thing, one piece of its path ----
const bounceOff = (t: Thing, nx: number, nz: number, keep: number) => {
  const vn = t.v[0] * nx + t.v[2] * nz;
  if (vn < 0) {
    t.v[0] -= (1 + keep) * vn * nx;
    t.v[2] -= (1 + keep) * vn * nz;
  }
};

/** The two side spots, for a thing that comes down on an edge of one (movePiece). */
const EDGE_BOXES = [SIDE_TABLE, CRATE] as const;
/** A rim that is over a top by less than this is not on it: a tenth of a millimetre. */
const EDGE_RIM_M = 1e-4;
/** A thing whose underside is no more than this over a top stands on it: a thousandth of a millimetre. */
const EDGE_ON_M = 1e-6;
/** No thing that is not flat reaches further than this from its middle, and no faller: a quick no. */
const EDGE_FAR_M = 0.5;
/** Moves a thing by one piece of path and keeps it out of every solid. Returns what it touched. */
const movePiece = (things: ThingsSlice, t: Thing, dx: number, dy: number, dz: number, kind: Kind, tick: number | undefined, heads: readonly Readonly<HeadSolid>[]) => {
  const half = halfOf(t);
  const r = radiusOf(t);
  const under = t.p[1] - half;
  const px = t.p[0];
  const pz = t.p[2];
  let x = px + dx;
  let z = pz + dz;
  let touched: string | null = null;
  // The man it met in this piece, if any: the hit row names him though the table's side or a side spot was met
  // after him in the same piece (he sits a hand's breadth from the table's edge; the lead's B2817 (6)).
  let touchedMan: string | null = null;
  const speed = hyp2(t.v[0], t.v[2]);

  // The walls.
  // The room's own: its shell with the doorway and the alcove, and its big things from the side (see THE ROOM'S OWN SOLIDS).
  if (roomSide(x, z, r, under, half, dy)) {
    x = ROOM_OUT[0];
    z = ROOM_OUT[1];
    bounceOff(t, ROOM_OUT[2], ROOM_OUT[3], SIM.wallBounce);
    touched = "wall";
  }

  // The men: upright solids, floor to ceiling; a man whose head is said for the tick (HeadSolid) is the post
  // to a thing whose underside is under his head's, and his head to a thing that reaches into its heights.
  //
  // IT CAME DOWN ON HIM: over his head's underside such a man is his head alone, so a thing can come down on
  // his crown, or beside his head on his shoulders (the post's top), and stand in his solid at the start of
  // a piece (so can one his head has moved into). It is not put out of him in one piece: its fall stops, it
  // is said hit on him with the speed it had, and it goes off him sideways at SIM.offManSpeed.
  let onMan = -1;
  let fellOn = 0;
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    const post = !hd || under < hd.y - hd.up - POST_TOP_SLACK;
    if (hd) {
      let on = false;
      let ox = 0;
      let oz = 1;
      if (post) {
        const sx = px - m.x;
        const sz = pz - m.z;
        const sd = hyp2(sx, sz);
        if (sd < m.r + r - 1e-9) {
          on = true;
          if (sd > 1e-9) {
            ox = sx / sd;
            oz = sz / sd;
          }
        }
      }
      if (!on && headMeets(hd, px, pz, under, under + 2 * half, r, HEAD_SLACK)) {
        on = true;
        ox = HEAD_OUT[2];
        oz = HEAD_OUT[3];
      }
      if (on) {
        // Of this piece's own way, what goes into him is left out; from here it goes out of him.
        const into = (x - px) * ox + (z - pz) * oz;
        if (into < 0) {
          x -= into * ox;
          z -= into * oz;
        }
        const out = t.v[0] * ox + t.v[2] * oz;
        if (out < SIM.offManSpeed) {
          t.v[0] += (SIM.offManSpeed - out) * ox;
          t.v[2] += (SIM.offManSpeed - out) * oz;
        }
        if (t.v[1] < 0) {
          fellOn = -t.v[1];
          t.v[1] = 0;
        }
        onMan = i;
        touched = m.name;
        touchedMan = m.name;
        continue;
      }
    }
    if (post) {
      const ex = x - m.x;
      const ez = z - m.z;
      const d = hyp2(ex, ez);
      if (d < m.r + r) {
        const nx = d > 1e-9 ? ex / d : 0;
        const nz = d > 1e-9 ? ez / d : 1;
        x = m.x + nx * (m.r + r);
        z = m.z + nz * (m.r + r);
        bounceOff(t, nx, nz, SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
    if (hd) {
      for (let n = 0; n < HEAD_TRIES && headMeets(hd, x, z, under, under + 2 * half, r, 0); n++) {
        x = HEAD_OUT[0];
        z = HEAD_OUT[1];
        bounceOff(t, HEAD_OUT[2], HEAD_OUT[3], SIM.wallBounce);
        touched = m.name;
        touchedMan = m.name;
      }
    }
  }

  // The table: its side from outside, and the rail's inner face from the felt.
  const railTop = TABLE.feltY + TABLE.railRise;
  const was = hyp2(px, pz);
  const now = hyp2(x, z);
  if (under < railTop - SIM.eps) {
    if (was >= TABLE.radius && now < TABLE.radius + r) {
      const nx = now > 1e-9 ? x / now : 0;
      const nz = now > 1e-9 ? z / now : 1;
      x = nx * (TABLE.radius + r);
      z = nz * (TABLE.radius + r);
      bounceOff(t, nx, nz, SIM.wallBounce);
      touched = "table";
    } else if (was <= TABLE.feltRadius && now > TABLE.feltRadius) {
      const nx = -x / now;
      const nz = -z / now;
      const inset = TABLE.feltRadius - SIM.eps;
      x = -nx * inset;
      z = -nz * inset;
      bounceOff(t, nx, nz, 0.1);
      touched = "rail";
    }
  }

  // The two side spots: boxes.
  for (const [b, name] of [[SIDE_TABLE, "side table"], [CRATE, "crate"]] as const) {
    if (under >= b.top - SIM.eps) continue;
    if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) {
      const outs = [x - (b.x0 - r), b.x1 + r - x, z - (b.z0 - r), b.z1 + r - z];
      let least = 0;
      for (let i = 1; i < 4; i++) if (outs[i] < outs[least]) least = i;
      if (least === 0) { x = b.x0 - r; bounceOff(t, -1, 0, SIM.wallBounce); }
      else if (least === 1) { x = b.x1 + r; bounceOff(t, 1, 0, SIM.wallBounce); }
      else if (least === 2) { z = b.z0 - r; bounceOff(t, 0, -1, SIM.wallBounce); }
      else { z = b.z1 + r; bounceOff(t, 0, 1, SIM.wallBounce); }
      touched = name;
    }
  }

  // Pushed out of one solid it may not land in another (a man sits a hand's breadth from the table's edge):
  // then it stays where it was, seen from above.
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    // (Not the man it came down on: it is on its way off him.)
    if (i === onMan) continue;
    const hd = i < heads.length && heads[i].on ? heads[i] : null;
    const inPost = (!hd || under < hd.y - hd.up - POST_TOP_SLACK) && hyp2(x - m.x, z - m.z) < m.r + r - 1e-9;
    if (inPost || (hd && headMeets(hd, x, z, under, under + 2 * half, r, HEAD_SLACK))) {
      x = px;
      z = pz;
      t.v[0] = 0;
      t.v[2] = 0;
      break;
    }
  }

  // Nor in the room's own after the men, the table and the side spots have put it out of theirs (Vince sits
  // a hand's breadth from the left wall): then it stays where it was, seen from above.
  if (touched !== null && touched !== "wall" && roomSide(x, z, r, under, half, dy)) {
    x = px;
    z = pz;
    t.v[0] = 0;
    t.v[2] = 0;
  }

  // Up and down: never lower than the top under its middle.
  let ground = groundAt(x, z, under);
  if (ground.name === "floor") ground.y = groundYRim(x, z, under, r, half);
  let top = ground.y;
  if (under < top - SIM.eps) {
    // The top there is higher than it is: it may not go there. It stays where it was, seen from above.
    x = px;
    z = pz;
    t.v[0] = 0;
    t.v[2] = 0;
    ground = groundAt(x, z, under);
    if (ground.name === "floor") ground.y = groundYRim(x, z, under, r, half);
    top = ground.y;
  }
  t.p[0] = x;
  t.p[2] = z;
  top += pileUnder(things.list, t);
  // On a man it does not fall (it may still go up).
  let y = t.p[1] + (onMan >= 0 && dy < 0 ? 0 : dy);
  // IT COMES DOWN ONTO A HEAD (the lead's B2970 (2)): a thing clear of him at the piece's start whose fall
  // would take it into his head, or into his shoulders beside it (the post's top), stops at the height where
  // it meets him, the height halved down to 0.3 mm. What of its speed goes into him along the head's own
  // normal there is taken away, it is said hit on him, and it goes off him by that normal (at SIM.railSlipSpeed at the least, seen from
  // above). It is never moved up or sideways by this.
  let cameOn = -1;
  let cameSpeed = 0;
  if (onMan < 0 && dy < 0) {
    for (let i = 0; i < heads.length && i < MEN_SOLIDS.length; i++) {
      const hd = heads[i];
      if (!hd.on) continue;
      const m = MEN_SOLIDS[i];
      const postTop = hd.y - hd.up;
      let stop = -Infinity;
      let nx = 0;
      let ny = 1;
      let nz = 0;
      const ex = x - m.x;
      const ez = z - m.z;
      const d = hyp2(ex, ez);
      if (under >= postTop - POST_TOP_SLACK && y - half < postTop && d < m.r + r - 1e-9) {
        stop = postTop;
        if (d > 1e-9) { nx = ex / d; nz = ez / d; } else nz = 1;
        // (Straight up; nx, nz say only which way off him.)
        ny = Infinity;
      }
      if (headMeets(hd, x, z, y - half, y + half, r, 0)) {
        let lo = y - half;
        let hi = under;
        let ox = HEAD_OUT[2];
        let oy = HEAD_OUT[4];
        let oz = HEAD_OUT[3];
        for (let n = 0; n < HEAD_HALVINGS; n++) {
          const mid = (lo + hi) / 2;
          if (headMeets(hd, x, z, mid, mid + 2 * half, r, 0)) {
            lo = mid;
            ox = HEAD_OUT[2];
            oy = HEAD_OUT[4];
            oz = HEAD_OUT[3];
          } else hi = mid;
        }
        if (hi > stop) { stop = hi; nx = ox; ny = oy; nz = oz; }
      }
      if (stop === -Infinity) continue;
      y = stop + half;
      // The normal, of length 1.
      const flat = ny === Infinity ? 0 : 1 / Math.sqrt(1 + ny * ny);
      const rise = ny === Infinity ? 1 : ny * flat;
      const vn = (t.v[0] * nx + t.v[2] * nz) * flat + t.v[1] * rise;
      if (vn < 0) {
        if (-vn > SIM.bounceMin && cameSpeed === 0) cameSpeed = hyp3(t.v[0], t.v[1], t.v[2]);
        // (It does not bounce on him: what of its speed went into him is gone, the rest it keeps.)
        t.v[0] -= vn * nx * flat;
        t.v[1] -= vn * rise;
        t.v[2] -= vn * nz * flat;
      }
      // It does not stay on him: off him at the rail's slip speed at the least (under SIM.bounceMin, so what it
      // meets by the slip alone is not said hit).
      const out = t.v[0] * nx + t.v[2] * nz;
      if (out < SIM.railSlipSpeed) {
        t.v[0] += (SIM.railSlipSpeed - out) * nx;
        t.v[2] += (SIM.railSlipSpeed - out) * nz;
      }
      cameOn = i;
    }
  }
  // IT COMES DOWN ON AN EDGE (the lead's B3042 (3), a trial): a thing over a top at the piece's start, whose
  // middle is beside that top and whose rim is over it, is not let fall beside it and put out of its side in
  // one piece (MEASURED 65.6 mm in a tick for a boombox at the table's edge and at the crate's, 64.5 mm for a
  // camera on the ashtray). Its fall stops on the top's edge, and it slips off the edge at SIM.railSlipSpeed
  // at the least unless it is going on over the top faster than that. The tops: the table's rim from outside,
  // the two side spots, and a thing that is not flat and lies on the table or the floor.
  // Only a thing that comes DOWN on the edge: one falling faster than SIM.bounceMin and steeper than it goes
  // sideways, or one that was stopped on that same edge in its last piece (plain state on the thing,
  // `data.edge`: the top's name) or last landed on that top (`data.on`), and is still at its height. A thing
  // thrown level that dips under a top beside it meets the side as it always did, and a thing let go level
  // with a standing thing's top inside its outline is not stood on it (tests/table.restahead: it goes home).
  const stood = typeof t.data.edge === "string" ? t.data.edge : "";
  // (Not falling in this piece, it keeps what it stood on: a tick's later pieces after a stop have no fall.)
  let edge = dy < 0 ? "" : stood;
  if (onMan < 0 && cameOn < 0 && dy < 0 && under > top + SIM.eps) {
    let stop = -Infinity;
    let ox = 0;
    let oz = 0;
    let onWhat = "";
    const low = y - half;
    const railTop = TABLE.feltY + TABLE.railRise;
    // It comes down: faster than a landing is said (SIM.bounceMin), and steeper than it goes sideways.
    const steep = -t.v[1] > SIM.bounceMin && hyp2(t.v[0], t.v[2]) < -t.v[1];
    if (under >= railTop - SIM.eps && low < railTop && (steep || ((stood === "rail" || t.data.on === "rail") && under <= railTop + EDGE_ON_M))) {
      const now = hyp2(x, z);
      if (now >= TABLE.radius && now < TABLE.radius + r - EDGE_RIM_M) { stop = railTop; ox = x / now; oz = z / now; onWhat = "rail"; }
    }
    for (let i = 0; i < EDGE_BOXES.length; i++) {
      const b = EDGE_BOXES[i];
      const name = i === 0 ? "side table" : "crate";
      if (under < b.top - SIM.eps || low >= b.top || b.top <= stop || !(steep || ((stood === name || t.data.on === name) && under <= b.top + EDGE_ON_M))) continue;
      if (!(x > b.x0 - r + EDGE_RIM_M && x < b.x1 + r - EDGE_RIM_M && z > b.z0 - r + EDGE_RIM_M && z < b.z1 + r - EDGE_RIM_M)) continue;
      // (Its middle is beside the box, or the box's top would be the top under it.)
      const outX0 = x - (b.x0 - r);
      const outX1 = b.x1 + r - x;
      const outZ0 = z - (b.z0 - r);
      const outZ1 = b.z1 + r - z;
      const least = Math.min(outX0, outX1, outZ0, outZ1);
      stop = b.top;
      ox = least === outX0 ? -1 : least === outX1 ? 1 : 0;
      oz = ox !== 0 ? 0 : least === outZ0 ? -1 : 1;
      onWhat = name;
    }
    // A FLAT THING COMES DOWN ON A STANDING THING BY ITS OWN OUTLINE (B1439, 4; see WHAT FALLS, at `stepOne`).
    // The round of `radiusOf` is a stack's short half (31.5 mm of 67): a stack that came down with a die under
    // its long end was held up by nothing and lay with the die inside it. What lies flat and is not low is
    // asked by its outline as it lies, and needs no steep fall: its underside is over the top and this piece
    // would take it under.
    const flatOne = thickFlat(kind);
    let own: Flat2[] | null = null;
    const list = nearOf === null ? things.list : edgesFor(things.list, t, x, z, flatOne ? hyp2(kind.size[0], kind.size[2]) / 2 : r);
    PILE_TALLY.edgeWalks++;
    PILE_TALLY.edgeThings += list.length;
    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      if (!g || g === t || g.heldBy !== null || (g.where !== "table" && g.where !== "floor") || !Array.isArray(g.p)) continue;
      const gx = x - g.p[0];
      const gz = z - g.p[2];
      if (gx > EDGE_FAR_M || gx < -EDGE_FAR_M || gz > EDGE_FAR_M || gz < -EDGE_FAR_M) continue;
      if ((g.data?.path && typeof g.data.takeSince !== "number") || !hasKind(g.kind) || isFlat(g)) continue;
      const gTop = g.p[1] + halfOf(g);
      if (under < gTop - SIM.eps || low >= gTop || gTop <= stop) continue;
      const d = hyp2(gx, gz);
      if (flatOne) {
        own ??= outlineAt(t, kind, x, z);
        if (deepIn(own, outlineAt(g, kindOf(g.kind), g.p[0], g.p[2])) <= EDGE_RIM_M) continue;
      } else {
        if (!(steep || (stood === g.id && under <= gTop + EDGE_ON_M))) continue;
        if (d >= r + radiusOf(g) - EDGE_RIM_M) continue;
      }
      // (A hair over its top: `pushApart` reads two things at the same height as one in the other.)
      stop = gTop + SIM.eps;
      if (d > 1e-9) { ox = gx / d; oz = gz / d; } else { ox = 1; oz = 0; }
      onWhat = g.id;
    }
    if (stop > top && stop !== -Infinity) {
      edge = onWhat;
      y = stop + half;
      const fall = -t.v[1];
      if (fall > SIM.bounceMin) sayImpact(things, t, onWhat === "rail" || onWhat === "side table" || onWhat === "crate" ? "landed" : "hit", [x, y, z], fall, onWhat, tick);
      t.v[1] = 0;
      const out = t.v[0] * ox + t.v[2] * oz;
      if (out > -SIM.railSlipSpeed && out < SIM.railSlipSpeed) {
        t.v[0] += (SIM.railSlipSpeed - out) * ox;
        t.v[2] += (SIM.railSlipSpeed - out) * oz;
      }
    }
  }
  if (edge !== stood) t.data.edge = edge;
  if (y - half <= top) {
    y = top + half;
    const fall = -t.v[1];
    if (fall > SIM.bounceMin) {
      sayImpact(things, t, "landed", [x, y, z], fall, ground.name, tick);
      t.v[1] = fall * kind.bounce;
      t.v[0] *= 0.8;
      t.v[2] *= 0.8;
      t.w = [t.w[0] * 0.5, t.w[1] * 0.5, t.w[2] * 0.5];
    } else {
      t.v[1] = 0;
    }
    t.data.on = ground.name;
    // A straight, spinless opener drop keeps the hand's tilt until sleep
    // unless we settle it on contact. In between, the low-card check sees
    // a bounding sphere instead of the resting box and can slide it sideways
    // even when both the tilted and laid outlines are clear (B14849).
    if (ground.name === "felt" && t.kind === "bottle_opener" &&
        t.v[0] === 0 && t.v[2] === 0 && t.w[0] === 0 && t.w[1] === 0 && t.w[2] === 0 &&
        (t.q[0] !== 0 || t.q[2] !== 0)) settleTurn(t, kind);
  }
  // The ceiling: the room's; the doorway's head and the alcove's are lower. Under a big thing (the shelf) it goes no higher than its underside.
  let ceiling = ceilingAt(z, r);
  for (let i = 0; i < BIG.length; i++) {
    const s = BIG[i];
    if (s.min[1] < ceiling && under + 2 * half <= s.min[1] + SIM.eps && x + r > s.min[0] && x - r < s.max[0] && z + r > s.min[2] && z - r < s.max[2]) ceiling = s.min[1];
  }
  if (y + half > ceiling) {
    y = Math.max(top + half, ceiling - half);
    if (t.v[1] > 0) t.v[1] = -t.v[1] * SIM.wallBounce;
    touched = "wall";
  }
  t.p[1] = y;
  // On a man it is said hit when it comes down on him, with the speed it came with, and not again while it goes off him.
  // It lies on him when it came down on him in this tick or the one before (plain state on the thing).
  const lay = cameOn >= 0 && tick !== undefined && typeof t.data.cameTick === "number" && tick - t.data.cameTick <= 1;
  if (cameOn >= 0 && tick !== undefined) t.data.cameTick = tick;
  if (cameSpeed > 0) {
    sayImpact(things, t, "hit", q3(t.p), cameSpeed, MEN_SOLIDS[cameOn].name, tick);
    touched = MEN_SOLIDS[cameOn].name;
  } else if (onMan >= 0) {
    if (fellOn > SIM.bounceMin) sayImpact(things, t, "hit", q3(t.p), hyp2(speed, fellOn), MEN_SOLIDS[onMan].name, tick);
  } else if (touched && speed > SIM.bounceMin && !(lay && touchedMan === MEN_SOLIDS[cameOn].name)) {
    // (Lying on a man and going off him, what it meets of him sideways is not said hit again.)
    sayImpact(things, t, "hit", q3(t.p), speed, touchedMan ?? touched, tick);
  }
  return touched;
};

/** The rule for how a thing lies once it is on something: flat on its face, upright, or on its side. */
const settleTurn = (t: Thing, kind: Kind) => {
  const yaw = yawOf(t.q);
  if (t.kind === "card") {
    const faceUp = qTurn(t.q, [0, 1, 0])[1] >= 0;
    t.data.faceUp = faceUp;
    t.q = qLying(yaw, faceUp);
  } else if (kind.tips && tipped(t)) t.q = qOnItsSide(yaw);
  // A die lies on the face that was nearest down, turned about the upright as it was (dieface.ts; B8051).
  else if (t.kind === "die") t.q = dieSnap(t.q);
  else t.q = qLying(yaw, true);
  t.w = [0, 0, 0];
};
/**
 * A THROWN DIE TUMBLES ON OVER THE FELT (the lead's B8051, Dec 15, 2026: "functional dice settling/face read
 * with real dice"). Before this every spinning thing was laid flat on the tick it first touched: a die showed
 * the face it touched with. A die a hand threw (`data.thrown`, dice.ts) that slides faster than
 * DIE_ROLL.speed rolls as it goes, over its leading edge at the rate of its speed over its half, keeping what
 * turn about the upright it came with; slower than that it is laid flat on the face nearest down. A die that
 * was not thrown (pushed, jolted, served) slides flat as before and keeps its face.
 */
export const DIE_ROLL = { speed: 0.12 } as const;
const rollDie = (t: Thing, kind: Kind, speed: number, h: number): boolean => {
  if (t.kind !== "die" || t.data.thrown !== true || !(speed > DIE_ROLL.speed)) return false;
  const r = kind.size[1] / 2;
  t.w = sanitizeSpin([t.v[2] / r, t.w[1], -t.v[0] / r]);
  const wn = hyp3(t.w[0], t.w[1], t.w[2]);
  if (wn > 0) t.q = qUnit(qMul(qAxis([t.w[0] / wn, t.w[1] / wn, t.w[2] / wn], wn * h), t.q));
  return true;
};

const isBadPos = (p: unknown): boolean =>
  !Array.isArray(p) ||
  p.length < 3 ||
  !Number.isFinite(p[0]) ||
  !Number.isFinite(p[1]) ||
  !Number.isFinite(p[2]) ||
  Math.abs(p[0]) > 1e3 ||
  Math.abs(p[1]) > 1e3 ||
  Math.abs(p[2]) > 1e3;

const isBadQuat = (q: unknown): boolean =>
  !Array.isArray(q) || q.length < 4 || !Number.isFinite(q[0]) || !Number.isFinite(q[1]) || !Number.isFinite(q[2]) || !Number.isFinite(q[3]);

const isBadVec3 = (v: unknown): boolean =>
  !Array.isArray(v) || v.length < 3 || !Number.isFinite(v[0]) || !Number.isFinite(v[1]) || !Number.isFinite(v[2]);

/**
 * A restored thing can be queried before it ever gets a physics substep.
 * In particular, the guide's return time is computed from its position,
 * and once on that path the free solver will never see it. Repair at the
 * table boundary, including sleepers, held things and things on paths.
 * Compact only broken entries; leave live references and order intact.
 */
export const repairTableThings = (list: Thing[]): void => {
  let kept = 0;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || typeof t.id !== "string" || !t.id || !hasKind(t.kind)) continue;
    if (!t.data || typeof t.data !== "object" || Array.isArray(t.data)) t.data = {};
    const fill = t.data.fill;
    if (typeof fill === "number" && !(fill >= 0 && fill <= 1)) t.data.fill = Number.isFinite(fill) && fill > 1 ? 1 : 0;
    if (isBadPos(t.p)) t.p = keepOut(t.p, halfOf(t), radiusOf(t));
    if (isBadQuat(t.q)) t.q = qUnit(t.q);
    if (isBadVec3(t.v)) t.v = clampVelocity(t.v);
    if (isBadVec3(t.w)) t.w = sanitizeSpin(t.w);
    if (kept !== i) list[kept] = t;
    kept++;
  }
  if (kept !== list.length) list.length = kept;
};

/**
 * How far a flat thing reaches from its middle along a way on the table (nx, nz, of length one), as it
 * is turned: half of its own rectangle's breadth that way.
 */
const reachAlong = (q: Quat, kind: Kind, nx: number, nz: number): number => {
  const ax = qTurn(q, [1, 0, 0]);
  const az = qTurn(q, [0, 0, 1]);
  return (Math.abs(nx * ax[0] + nz * ax[2]) * kind.size[0] + Math.abs(nx * az[0] + nz * az[2]) * kind.size[2]) / 2;
};
/** A flat thing wider than the rail cannot lie on it: today the house card alone (0.19 x 0.125 m; the rail is 0.083 m). */
const tooWideForRail = (kind: Kind): boolean => !!kind.flat && Math.min(kind.size[0], kind.size[2]) > TABLE.radius - TABLE.feltRadius;

/**
 * The way toward the middle of the table for a flat thing that is wider than the rail and does not lie
 * wholly on the felt (its middle on the rail, or on the felt nearer the rail than its own reach that way);
 * null for every other thing and place.
 */
export const slipOffRail = (t: Thing, kind: Kind): [number, number] | null => {
  if (!tooWideForRail(kind)) return null;
  const d = hyp2(t.p[0], t.p[2]);
  if (!(d > 1e-9) || d > TABLE.radius) return null;
  const nx = -t.p[0] / d;
  const nz = -t.p[2] / d;
  return d > TABLE.feltRadius - reachAlong(t.q, kind, nx, nz) ? [nx, nz] : null;
};

/**
 * NOTHING LIES ON THE RANKING CARD AND THE RANKING CARD LIES ON NOTHING (the lead's B1235, 1, Dec 5, 2026:
 * "no thing is put down on the card or under it").
 *
 * A free thing that has come to lie on something, slower than `speed`, with its outline (seen from above)
 * over the ranking card that lies at rest, or nearer it than `clearM`, slides off it at `speed` to the
 * nearest place where it is clear. The ranking card itself, come to lie over or under any thing that stands
 * or lies on the table, slides out the same way to the nearest place where it is clear of every thing. Like
 * the house card off the rail (`slipOffRail`): the thing that came is the one that moves; the thing at rest
 * is not the one that goes (a thing the card slides out from under wakes, and stays). A thing that slides
 * across the card faster than `speed` goes on as it went.
 *
 * The nearest place: tried `stepM` by `stepM` outward, up to `farM`, along sixteen ways (the card's own two
 * sides, both ways, then the four between them, then the eight between those); the first that is clear is taken and the thing slides
 * straight to it. Clear, for the card: of every thing on the table. For another thing: of the card, and, when
 * it stands (is not flat), of every other standing thing there and on the whole of its way (a way that runs
 * into one is not taken; one that it was put down against, and goes away from, is no wall). On the felt, a place with a part of the mover past the felt's edge is not clear.
 * With no such place within `farM`, or after `mostM` of sliding since it was let go or woke, it is left
 * where it is. Once on its way it goes level, at the height it lay at, and falls when it is there: the card
 * that lay on a pile's top does not drop at the pile's edge with a part of it still in the pile.
 *
 * The outlines against the card: the card's own rectangle as it lies; a box's rectangle as it lies or stands;
 * a round thing's circle; a thing on its side, or not upright, the half of its box's longest diagonal. Each is
 * read along the card's two sides, and a thing read as a circle off the card's corner by its circle (clearOfCard),
 * so near a corner a box is taken a little sooner than its outline says, never later. Two standing things against each other: as `pushApart` reads them.
 *
 * What it keeps, in the thing's own data and only while it is awake: `offX`, `offZ` (where it slides to) and
 * `offCardM` (how far it has slid).
 */
export const OFF_THE_CARD = { speed: 0.3, clearM: REST_CLEAR_M, stepM: 0.005, farM: 0.6, mostM: 1, headClearM: 0.005, headStepM: 0.0025 } as const;
const RANKING = "ranking_card";
const HOUSE = "house_card";
/** The two cards that lie low and are ridden over: one rule for both (the lead's B1461, 5). */
export const isLow = (kind: string): boolean => kind === RANKING || kind === HOUSE;
/** A flat thing with a side to it (a stack 6 mm, a matchbook 5, a cap 6), not a sheet (a card 0.3, a quarter 1.75). */
const FLAT_THICK_M = 0.004;
const thickFlat = (kind: Kind): boolean => kind.flat === true && kind.size[1] >= FLAT_THICK_M;
/**
 * A round thing is read as wide as landing.ts draws it: the 16-sided outline AROUND its circle (roundPoly,
 * LANDING.roundSides), whose corners stand out 1.96 % of the radius (1.35 mm on the ashtray). So the gap the
 * layout's outlines read is never under `clearM`. (landing.ts reads this file, through cards.ts, so the number is kept here;
 * tests/table.rankingput.test.ts holds the two together.)
 */
export const ROUND_OUT = 1 / Math.cos(Math.PI / 16);
const lies = (g: Thing): boolean => g.where === "table" && g.heldBy === null && !g.data?.path;
const upright = (g: Thing): boolean => !tipped(g) && Math.abs(qTurn(g.q, [0, 1, 0])[1]) >= 0.99;
const reachOf = (g: Thing, kind: Kind, nx: number, nz: number): number => {
  if (kind.flat && kind.shape === "box") return reachAlong(g.q, kind, nx, nz);
  if (!upright(g)) return hyp3(kind.size[0], kind.size[1], kind.size[2]) / 2;
  return kind.shape === "disc" ? (Math.max(kind.size[0], kind.size[2]) / 2) * ROUND_OUT : reachAlong(g.q, kind, nx, nz);
};
/** The radius a thing is read by when it is read as a circle (a round thing upright; a thing not upright); else, for a box, -1. */
const roundReachOf = (g: Thing, kind: Kind): number => {
  if (kind.flat && kind.shape === "box") return -1;
  if (!upright(g)) return hyp3(kind.size[0], kind.size[1], kind.size[2]) / 2;
  return kind.shape === "disc" ? (Math.max(kind.size[0], kind.size[2]) / 2) * ROUND_OUT : -1;
};
/**
 * Is the thing `g`, were its middle at (gx, gz), `clear` or more from the card, were the card's middle at (cx, cz)?
 * A box is read along the card's two sides. A thing read as a circle is read by its circle: beside a side as
 * before, and off a corner by how far its middle is from the corner (the lead's B1768, 4, Dec 6, 2026. MEASURED
 * on f18eb4f9 with the house card at (0.010, 0.29): the ashtray, its outline 6.99 mm from the card's off the
 * card's corner, was read 0.0 mm clear, the square about its circle against the card's rectangle; over a 2 mm
 * grid with a gap of 10 mm that reading stood up to 31.73 mm under the outlines' gap). The circle is the one
 * about the 16-sided outline (ROUND_OUT): the reading is never over the outline's gap, and at most 1.96 % of
 * the radius under it.
 */
export const clearOfCard = (card: Thing, cx: number, cz: number, g: Thing, gKind: Kind, gx: number, gz: number, clear: number = OFF_THE_CARD.clearM): boolean =>
  deepInCard(card, cx, cz, g, gKind, gx, gz, clear) === 0;
/**
 * 0 where the thing `g`, were its middle at (gx, gz), is `clear` or more from the card (clearOfCard); else how
 * far at least its middle must be moved for that: for a box the less of what it lacks along the card's two
 * sides; for a thing read as a circle the same over the card and beside a side, and off a corner what its
 * middle lacks of its radius and `clear` from the corner.
 */
export const deepInCard = (card: Thing, cx: number, cz: number, g: Thing, gKind: Kind, gx: number, gz: number, clear: number = OFF_THE_CARD.clearM): number => {
  const size = kindOf(card.kind).size;
  const ax = qTurn(card.q, [1, 0, 0]);
  const az = qTurn(card.q, [0, 0, 1]);
  const dx = gx - cx;
  const dz = gz - cz;
  const du = Math.abs(dx * ax[0] + dz * ax[2]);
  const round = roundReachOf(g, gKind);
  const ru = size[0] / 2 + (round >= 0 ? round : reachOf(g, gKind, ax[0], ax[2])) + clear;
  if (du >= ru) return 0;
  const dv = Math.abs(dx * az[0] + dz * az[2]);
  const rv = size[2] / 2 + (round >= 0 ? round : reachOf(g, gKind, az[0], az[2])) + clear;
  if (dv >= rv) return 0;
  if (round >= 0 && du > size[0] / 2 && dv > size[2] / 2) return Math.max(0, round + clear - hyp2(du - size[0] / 2, dv - size[2] / 2));
  return Math.min(ru - du, rv - dv);
};
type Flat2 = readonly [number, number];
/** The thing's outline seen from above, were its middle at (x, z): as landing.ts draws it (a round thing 16-sided, around its circle). */
const outlineAt = (g: Thing, kind: Kind, x: number, z: number): Flat2[] => {
  if ((kind.flat && kind.shape === "box") || (upright(g) && kind.shape !== "disc")) {
    const ax = qTurn(g.q, [1, 0, 0]);
    const az = qTurn(g.q, [0, 0, 1]);
    const w = kind.size[0] / 2;
    const d = kind.size[2] / 2;
    return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]): Flat2 => [x + ax[0] * a! + az[0] * b!, z + ax[2] * a! + az[2] * b!]);
  }
  const r = (upright(g) ? Math.max(kind.size[0], kind.size[2]) / 2 : hyp3(kind.size[0], kind.size[1], kind.size[2]) / 2) * ROUND_OUT;
  const out: Flat2[] = [];
  for (let i = 0; i < 16; i++) out.push([x + r * Math.cos((i * Math.PI) / 8), z + r * Math.sin((i * Math.PI) / 8)]);
  return out;
};
const side = (a: Flat2, b: Flat2, p: Flat2): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const within = (p: Flat2, poly: readonly Flat2[]): boolean => {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const c = side(poly[i]!, poly[(i + 1) % poly.length]!, p);
    if (c === 0) continue;
    if (sign === 0) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
};
const toEdge = (p: Flat2, a: Flat2, b: Flat2): number => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const k = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2)) : 0;
  return hyp2(p[0] - a[0] - dx * k, p[1] - a[1] - dz * k);
};
/** How deep the card where it lies and the thing `g`, were its middle at (x, z), lie in one another, by the outlines gapToCard reads (both convex): the least way `g` is moved for the two only to touch; 0 when they are apart. */
export const depthInCard = (card: Thing, g: Thing, kind: Kind, x: number, z: number): number => {
  const a = outlineAt(card, kindOf(card.kind), card.p[0], card.p[2]);
  const b = outlineAt(g, kind, x, z);
  let least = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const len = hyp2(q[0] - p[0], q[1] - p[1]);
      if (!(len > 0)) continue;
      const nx = (q[1] - p[1]) / len;
      const nz = -(q[0] - p[0]) / len;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const v of a) { const s = v[0] * nx + v[1] * nz; if (s < a0) a0 = s; if (s > a1) a1 = s; }
      for (const v of b) { const s = v[0] * nx + v[1] * nz; if (s < b0) b0 = s; if (s > b1) b1 = s; }
      const over = Math.min(a1 - b0, b1 - a0);
      if (over <= 0) return 0;
      if (over < least) least = over;
    }
  }
  return Number.isFinite(least) ? least : 0;
};
/** The gap seen from above between the card where it lies and the thing `g`, were its middle at (x, z); 0 when they touch or overlap. */
export const gapToCard = (card: Thing, g: Thing, kind: Kind, x: number, z: number): number => {
  const a = outlineAt(card, kindOf(card.kind), card.p[0], card.p[2]);
  const b = outlineAt(g, kind, x, z);
  if (within(a[0]!, b) || within(b[0]!, a)) return 0;
  let least = Infinity;
  for (let i = 0; i < a.length; i++) {
    const a0 = a[i]!;
    const a1 = a[(i + 1) % a.length]!;
    for (let j = 0; j < b.length; j++) {
      const b0 = b[j]!;
      const b1 = b[(j + 1) % b.length]!;
      if (side(a0, a1, b0) * side(a0, a1, b1) < 0 && side(b0, b1, a0) * side(b0, b1, a1) < 0) return 0;
      least = Math.min(least, toEdge(a0, b0, b1), toEdge(b0, a0, a1));
    }
  }
  return least;
};
/** How far two outlines (each convex) lie in one another, seen from above: the least way that parts them; 0 when they do not overlap. */
const deepIn = (a: readonly Flat2[], b: readonly Flat2[]): number => {
  let least = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const len = hyp2(q[0] - p[0], q[1] - p[1]);
      if (len < 1e-12) continue;
      const nx = (q[1] - p[1]) / len;
      const nz = -(q[0] - p[0]) / len;
      let alo = Infinity;
      let ahi = -Infinity;
      let blo = Infinity;
      let bhi = -Infinity;
      for (const c of a) { const d = c[0] * nx + c[1] * nz; if (d < alo) alo = d; if (d > ahi) ahi = d; }
      for (const c of b) { const d = c[0] * nx + c[1] * nz; if (d < blo) blo = d; if (d > bhi) bhi = d; }
      const over = Math.min(ahi, bhi) - Math.max(alo, blo);
      if (over <= 0) return 0;
      if (over < least) least = over;
    }
  }
  return least === Infinity ? 0 : least;
};
/**
 * WHAT LIES FLAT COMES TO REST IN NO STANDING THING'S OUTLINE (the lead's B1480, 5, and B1497, 1, Dec 6, 2026:
 * "bar 0 things at rest inside another's outline unless lying on it").
 *
 * MEASURED before this: a stack driven by a hand at the whiskey bottle came to rest with the bottle's outline
 * 45.05 mm inside its own (44 such pairs at rest over 12 strokes), and stacks pushed under the bottle's or a
 * glass's middle lifted it 42.00 mm; `pushApart` reads only the things that are not flat. Now a flat thing
 * sliding on the table, by itself or under a hand's push, goes about a thing that stands at its own height
 * (`stopAtStanding`), `REST_CLEAR_M` clear of its outline, or stops there when no turn of a quarter or less
 * is free. Neither is pushed (the lead's B357: "A sliding thing never pushes another thing"). The two cards
 * that lie low are not read: the thing goes as it would with no card. What is nearer than that to a standing
 * thing already (a thing that fell into its outline: NOT MET by name, B1439, 4) may go any way that brings
 * it no nearer. The hand's own line is not bent here: a straight stroke goes on past a stack that has turned
 * aside (the second half of B1506, 3, NOT MET by name).
 *
 * How deep the flat thing `t`, were its middle at (x, z), lies in the outline of a thing that stands at its
 * own height; with `clear`, how deep in that outline grown by `clear`. 0 when it is in none.
 */
const deepInStanding = (list: readonly Thing[], t: Thing, kind: Kind, x: number, z: number, clear = 0): number => {
  inWhich = null;
  const h = halfOf(t);
  let own: Flat2[] | null = null;
  let most = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === t || !hasKind(g.kind) || !lies(g) || isFlat(g)) continue;
    const dx = g.p[0] - x;
    const dz = g.p[2] - z;
    if (dx > 0.3 || dx < -0.3 || dz > 0.3 || dz < -0.3) continue;
    const hg = halfOf(g);
    if (t.p[1] - h >= g.p[1] + hg - 1e-4 || g.p[1] - hg >= t.p[1] + h - 1e-4) continue;
    own ??= outlineAt(t, kind, x, z);
    const theirs = outlineAt(g, kindOf(g.kind), g.p[0], g.p[2]);
    let deep = deepIn(own, theirs);
    if (clear > 0 && deep === 0) {
      // Apart: nearer than `clear`, it is in the grown outline by what is short of it.
      let gap = Infinity;
      for (let a = 0; a < own.length; a++) for (let b = 0; b < theirs.length; b++) {
        gap = Math.min(gap, toEdge(own[a]!, theirs[b]!, theirs[(b + 1) % theirs.length]!), toEdge(theirs[b]!, own[a]!, own[(a + 1) % own.length]!));
      }
      deep = Math.max(0, clear - gap);
    } else if (clear > 0) deep += clear;
    if (deep > most) { most = deep; inWhich = g; }
  }
  return most;
};
/** The standing thing the last call of `deepInStanding` found the flat thing deepest in; null when in none. */
let inWhich: Thing | null = null;
/** Is the thing `g`, were its middle at (x, z), over the card where it lies: outline over outline, seen from above? */
const overCard = (card: Thing, g: Thing, kind: Kind, x: number, z: number): boolean =>
  !clearOfCard(card, card.p[0], card.p[2], g, kind, x, z, 0) && gapToCard(card, g, kind, x, z) === 0;
/** The ranking card and the house card, each where it lies on the table, in no hand and on no way. */
const lyingCards = (list: readonly Thing[]): Thing[] => {
  // Where each stood in the list last time is tried first (a place to look, nothing more).
  if (list[rankingAt]?.kind !== RANKING) rankingAt = list.findIndex((g) => g && g.kind === RANKING);
  if (list[houseAt]?.kind !== HOUSE) houseAt = list.findIndex((g) => g && g.kind === HOUSE);
  const out: Thing[] = [];
  const a = rankingAt < 0 ? undefined : list[rankingAt];
  if (a && lies(a)) out.push(a);
  const b = houseAt < 0 ? undefined : list[houseAt];
  if (b && lies(b)) out.push(b);
  return out;
};
/**
 * WHAT IS OVER THE RANKING CARD LIES ON ITS TOP, BY ITS WHOLE OUTLINE, AND GOES AS IT WOULD WITH NO CARD (the
 * lead's B1396, 2 and 3, Dec 6, 2026: "what lies low (a card, a bill, the house card, the ranking card) is
 * ridden over", "each thing's end place the same as with no card, to 1 mm", "a thing passing over neither
 * sinks into the card nor jumps over 1 mm").
 *
 * The step moves every thing as if the card were not there (`pileUnderAt` leaves it out). After the step
 * each thing that was stepped is raised: one whose outline is over the card's (as `clearOfCard` reads them,
 * with no gap) and whose underside is lower than the card's top, to the card's top; one that lies on a
 * raised thing, by as much as that thing. What it was raised by is kept in its own data (`up`, with `upY`,
 * the height it was raised to, and `upFrom`, the height it had) and taken off again before its next step
 * (`dropUp`). A height that another hand has set since is left as set.
 */
const dropUp = (t: Thing): void => {
  const d = t.data;
  if (!d || !("up" in d)) return;
  if (d.upY === t.p[1] && typeof d.upFrom === "number") t.p[1] = d.upFrom;
  delete d.up;
  delete d.upY;
  delete d.upFrom;
};
/** What the lying cards raise the thing by, its underside at `under`: to the top of the card its outline is over. */
const liftBy = (cards: readonly Thing[], t: Thing, under: number): number => {
  let up = 0;
  for (const card of cards) {
    // One of the two cards is raised over the other only while the other lies at rest.
    if (card === t || (isLow(t.kind) && !card.asleep)) continue;
    const dx = t.p[0] - card.p[0];
    const dz = t.p[2] - card.p[2];
    if (dx > 0.4 || dx < -0.4 || dz > 0.4 || dz < -0.4) continue;
    const cardHalf = kindOf(card.kind).size[1] / 2;
    const cardTop = card.p[1] + cardHalf;
    if (under >= cardTop - 1e-9 || card.p[1] - cardHalf > under + 1e-6 || cardTop - under <= up) continue;
    if (overCard(card, t, KINDS[t.kind]!, t.p[0], t.p[2])) up = cardTop - under;
  }
  return up;
};
/**
 * A thing that sleeps raised (`up`) is held up by a card that lies under it, or by a raised thing it lies
 * on. Is it still? When the card has gone from under it (shoved by a hand, taken, gone home) it is not, and
 * it wakes and comes down to the felt (the lead's B1502, 2, Dec 6, 2026: "a pushed stack crossing the house
 * card rides no higher than B1396 (3)(d) allows and lies on the felt again after it").
 */
const heldUpStill = (list: readonly Thing[], t: Thing): boolean => {
  const up = upOf(t);
  if (!(up > 0)) return true;
  const under = baseY(t) - halfOf(t);
  let now = liftBy(lyingCards(list), t, under);
  if (now === 0) {
    const pile = pileUnder(list, t);
    const g = pileThing;
    if (g && pile > 0 && Math.abs(under - (groundYRim(t.p[0], t.p[2], under, radiusOf(t), halfOf(t)) + pile)) <= SIM.eps) now = upOf(g);
  }
  return Math.abs(now - up) <= 1e-9;
};
const liftOverCard = (list: readonly Thing[], stepped: readonly Thing[]): void => {
  const cards = lyingCards(list);
  if (cards.length === 0) return;
  const own = (t: Thing): number => liftBy(cards, t, t.p[1] - halfOf(t));
  const found = new Map<Thing, number>();
  const liftOf = (t: Thing, deep: number): number => {
    const had = found.get(t);
    if (had !== undefined) return had;
    let up = own(t);
    if (up === 0 && deep < 32) {
      const pile = pileUnder(list, t);
      const g = pileThing;
      if (g && pile > 0 && Math.abs(t.p[1] - halfOf(t) - (groundYRim(t.p[0], t.p[2], t.p[1] - halfOf(t), radiusOf(t), halfOf(t)) + pile)) <= SIM.eps) up = stepped.includes(g) ? liftOf(g, deep + 1) : upOf(g);
    }
    found.set(t, up);
    return up;
  };
  for (const t of stepped) {
    if (!hasKind(t.kind)) continue;
    liftOf(t, 0);
  }
  for (const [t, up] of found) {
    if (!(up > 0) || !stepped.includes(t)) continue;
    if (!t.data) t.data = {};
    t.data.upFrom = t.p[1];
    t.p[1] += up;
    t.data.up = up;
    t.data.upY = t.p[1];
  }
};
/** Is the mover `t`, were its middle at (x, z), clear of the card (or, being the card, of every thing)? */
const clearAt = (list: readonly Thing[], t: Thing, kind: Kind, card: Thing, x: number, z: number): boolean => {
  if (t === card) {
    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      if (!g || g === t || !hasKind(g.kind) || !standsYet(g)) continue;
      const dx = g.p[0] - x;
      const dz = g.p[2] - z;
      if (dx > 0.3 || dx < -0.3 || dz > 0.3 || dz < -0.3) continue;
      if (!clearOfCard(card, x, z, g, kindOf(g.kind), g.p[0], g.p[2])) return false;
    }
    return true;
  }
  return clearOfCard(card, card.p[0], card.p[2], t, kind, x, z);
};
/**
 * The standing things another thing on its way off a card may stand in, each with the place it is read at:
 * where it stands, or, while it is still on its way over the table, where it comes to lie by itself, slowed by
 * the felt as stepOne slows it (the same sum by which slipOffCard reads the mover's own place). The lead's
 * B1768 (4), Dec 6, 2026. MEASURED on f107110d with the house card at (0.010, 0.29): the keys shoved 35
 * degrees aslant at 1.5 m/s knock dice.0 on along their own heading; on the tick the keys chose their way off
 * the card the die was 52.7 mm ahead of them at (0.1400, 0.2560), going on at 0.825 m/s, and barred the way on
 * where it was on that tick; it came to lie at (0.1848, 0.3407), 36.05 mm clear of the keys' outline at the
 * place on along their heading, and the keys had turned from a way that was free.
 */
/**
 * THE FLAT OF AN EMPTY HAND (the lead's B4055, Dec 8, 2026: "slipOffCard knows a hand as it knows a standing
 * thing (the other of its two places, or a stop short of the hand)"). The circle a hand pushes with and how
 * far under and over its grip point it reaches: queries.ts, HAND.pushRadiusM and HAND.palmBelowM read these
 * two, so that there is one number of each. A standing thing on its way off a card reads the empty hand that
 * pushed it, where the table last read that hand (`handWas`), as one more standing thing of that radius and
 * that height: while the hand still stands where it pushed from, and beside the thing, not over its top.
 * So the way back into that hand is shut, and the thing takes the other place along its heading or the
 * nearest of the sixteen ways. NOT in it (said to the lead): a hand that did not push it, a flat thing.
 * MEASURED before it, a bought beer over the house card's east edge under an open hand led level to its place
 * at 0.2 and 0.6 m/s and stopped there: it slid back through the still hand, its axis 0.9 and 1.9 mm from the
 * grip point, to 84.1 mm on the player's side of where it stood (tests/table.offcardhand.test.ts).
 */
export const HAND_FLAT = { radiusM: 0.045, belowM: 0.025 } as const;
const BOTH_HANDS = ["left", "right"] as const;
interface Stander { y: number; x: number; z: number; r: number; hg: number }
const standersFor = (things: ThingsSlice, t: Thing, h: number): Stander[] => {
  const list = things.list;
  const out: Stander[] = [];
  for (const side of BOTH_HANDS) {
    const hand = things.handWas?.[side];
    if (!hand || hand.holds !== null) continue;
    const p = hand.p;
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || !Number.isFinite(p[2])) continue;
    // A hand over the thing's top is no wall: the thing goes under it (a hand that came down on an ashtray's
    // place, tests/table.hand-arrives). A hand whose grip point is under its top stands beside it.
    if (p[1] >= t.p[1] + halfOf(t)) continue;
    // Only the hand that pushed it and still stands where it pushed it from (`byX`, `byZ`: queries.ts, pushWith;
    // its circle still covers that place). A hand that has gone on, and a hand that never pushed it (one at
    // rest far along its heading), is not known: tests/table.rankingput reads the ways along a heading free
    // by the things alone, and that row is not turned by this.
    const bx = t.data.byX;
    const bz = t.data.byZ;
    if (typeof bx !== "number" || typeof bz !== "number" || hyp2(p[0] - bx, p[2] - bz) >= HAND_FLAT.radiusM) continue;
    out.push({ y: p[1], x: p[0], z: p[2], r: HAND_FLAT.radiusM, hg: HAND_FLAT.belowM });
  }
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === t || !isFree(g) || isFlat(g)) continue;
    let x = g.p[0];
    let z = g.p[2];
    const speed = g.asleep ? 0 : hyp2(g.v[0], g.v[2]);
    if (speed > 1e-6 && hasKind(g.kind)) {
      const slow = (tipped(g) ? 0.08 : kindOf(g.kind).drag) * SIM.gravity * h;
      let far = 0;
      if (slow > 0) for (let v = speed; v > 0; v -= slow) far += v * h;
      x += (g.v[0] / speed) * far;
      z += (g.v[2] / speed) * far;
    }
    out.push({ y: g.p[1], x, z, r: radiusOf(g), hg: halfOf(g) });
  }
  return out;
};
/**
 * The standing mover `t`, were its middle at (x, z), having come from (px, pz): 0 when it would push no other
 * standing thing; 1 when it stands in one that it is going away from; 2 when it stands in one and is not going
 * away from it. "Stands in": as `pushApart` reads two things that are not flat, their plain radii and their
 * heights, with `clearM` between them, so that a thing on its way off the card pushes nothing (the lead's
 * B357: "A sliding thing never pushes another thing"). Each other thing is read at the place `standersFor`
 * gives it.
 */
const inAStandingThing = (standers: readonly Stander[], t: Thing, x: number, z: number, px: number, pz: number): 0 | 1 | 2 => {
  const r = radiusOf(t) + OFF_THE_CARD.clearM;
  const h = halfOf(t);
  let out: 0 | 1 | 2 = 0;
  for (let i = 0; i < standers.length; i++) {
    const s = standers[i]!;
    const dx = s.x - x;
    const dz = s.z - z;
    if (dx > 0.3 || dx < -0.3 || dz > 0.3 || dz < -0.3) continue;
    if (t.p[1] - h >= s.y + s.hg || s.y - s.hg >= t.p[1] + h) continue;
    const far = hyp2(dx, dz);
    if (far >= r + s.r) continue;
    if (far <= hyp2(s.x - px, s.z - pz)) return 2;
    out = 1;
  }
  return out;
};
/**
 * Is the thing `t`, were its middle at (x, z), past the line as the game counts it (money.ts, isPastLineOf):
 * inside the ring, or on the far half of the felt from its seat (the player's, for a thing of no seat's)?
 */
const pastLine = (t: Thing, x: number, z: number): boolean => {
  if (hyp2(x, z) < LINE.radius) return true;
  // A thing of no seat's (the roll, the keys, a die) is counted by the player's line (letgo.ts; the hands' port).
  const seat = SEATS[t.owner !== null && t.owner in SEATS ? (t.owner as keyof typeof SEATS) : "You"];
  return -seat.facing[0] * x - seat.facing[1] * z < 0;
};
/** The sixteen ways tried, as parts of the card's two sides: along them first, then between, then the rest. */
const OFF_WAYS: readonly (readonly [number, number])[] = [0, 4, 8, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15].map(
  (k) => [Math.cos((k * Math.PI) / 8), Math.sin((k * Math.PI) / 8)] as const,
);
const forgetOffCard = (t: Thing): void => {
  if (!t.data) return;
  if ("offX" in t.data) delete t.data.offX;
  if ("offZ" in t.data) delete t.data.offZ;
  if ("offCardM" in t.data) delete t.data.offCardM;
  if ("offHead" in t.data) delete t.data.offHead;
  if ("headX" in t.data) delete t.data.headX;
  if ("headZ" in t.data) delete t.data.headZ;
  if ("byX" in t.data) delete t.data.byX;
  if ("byZ" in t.data) delete t.data.byZ;
};
/**
 * What a thing near the card keeps in its own data, beside the three above: `pushed`, true on the tick a hand
 * pushed it (queries.ts, pushWith), and `headX`, `headZ`, the way it last moved along the table (a unit
 * length), kept until it sleeps or falls straight down; `byX`, `byZ`, where the hand that last pushed it
 * stood on that tick (pushWith), kept until it sleeps or is let go anew (standersFor: B4055).
 */
let rankingAt = -1;
let houseAt = -1;
/** The speed (x, z) this step of length `h` for a thing on its way off the card; null when it has none. */
export const slipOffCard = (things: ThingsSlice, t: Thing, kind: Kind, h: number): [number, number] | null => {
  const O = OFF_THE_CARD;
  const d = t.data;
  const gone = Number(d.offCardM ?? 0);
  // A hand is pushing it on this tick: it goes as the hand pushes it, as it would with no card.
  if (d.pushed === true) {
    if ("offX" in d) delete d.offX;
    if ("offZ" in d) delete d.offZ;
    if ("offHead" in d) delete d.offHead;
    return null;
  }
  if (typeof d.offX === "number" && typeof d.offZ === "number") {
    // On its way: straight to the place found, and there it stops.
    const ex = d.offX - t.p[0];
    const ez = d.offZ - t.p[2];
    const far = hyp2(ex, ez);
    if (far < 1e-9 || gone >= O.mostM || far > O.farM + 0.1) {
      delete d.offX;
      delete d.offZ;
      return far < 1e-9 ? [0, 0] : null;
    }
    const step = O.speed * h;
    d.offCardM = gone + Math.min(far, step);
    const k = far <= step ? 1 / h : O.speed / far;
    return [ex * k, ez * k];
  }
  const speed = hyp2(t.v[0], t.v[2]);
  if (gone >= O.mostM || speed > O.speed) return null;
  const list = things.list;
  const self = isLow(t.kind);
  // Another thing goes off a card that lies at rest. While a card itself is on its way out from under a
  // thing, that thing stays. One rule for the ranking card and the house card (B1461, 5).
  const cards: readonly Thing[] = self ? [t] : lyingCards(list).filter((c) => c.asleep);
  if (cards.length === 0) return null;
  const overAt = (x: number, z: number): boolean => cards.some((c) => overCard(c, t, kind, x, z));
  const gapAt = (x: number, z: number): number => cards.reduce((least, c) => Math.min(least, gapToCard(c, t, kind, x, z)), Infinity);
  // Clear by `clearM`: a card of every thing by its sides (clearAt); another thing of both cards, outline to
  // outline (the first place found keeps the rest gap and no more, however the thing is turned: B1439, 1).
  const clearAll = (x: number, z: number): boolean =>
    self ? clearAt(list, t, kind, t, x, z) : cards.every((c) => clearOfCard(c, c.p[0], c.p[2], t, kind, x, z) || gapToCard(c, t, kind, x, z) >= O.clearM);
  // A card goes off whatever is nearer to it than `clearM`; another thing goes off a card when it is over it
  // (a thing that came to lie beside the card, however near, lies where it would with no card: B1396, 3 a).
  const card = self ? t : cards.find((c) => overCard(c, t, kind, t.p[0], t.p[2]));
  if (!card || (self && clearAt(list, t, kind, t, t.p[0], t.p[2]))) return null;
  const onFelt = hyp2(t.p[0], t.p[2]) <= TABLE.feltRadius;
  const ax = qTurn(card.q, [1, 0, 0]);
  const az = qTurn(card.q, [0, 0, 1]);
  const stands = !self && !isFlat(t);
  let read: Stander[] | null = null;
  const standers = (): Stander[] => (read ??= standersFor(things, t, h));
  // SLID OR PUSHED OVER THE CARD (B1396, 3 a and b): where it would come to lie by itself, slowed by the felt
  // as stepOne slows it. Clear of the card there: it goes on as it goes, and lies where it would with no
  // card. On the card there: it goes on along its own heading (the way it slides, or the way it last
  // moved) to the first place `headClearM` clear of the card's edge, outline to outline. (A heading
  // that runs off the felt or into a standing thing: the sixteen ways, as below.)
  const pushedOn = typeof d.headX === "number" && typeof d.headZ === "number";
  // The side of the line it would end on with no card (the lead's B1461, 3: "what stands past the line is
  // the game's own count, and a card lying on the felt must not change it"); null for a thing with no heading.
  let side: boolean | null = null;
  if (!self && (speed > 1e-6 || pushedOn)) {
    const ux = speed > 1e-6 ? t.v[0] / speed : Number(d.headX);
    const uz = speed > 1e-6 ? t.v[2] / speed : Number(d.headZ);
    const slow = (tipped(t) ? 0.08 : kind.drag) * SIM.gravity * h;
    let far = 0;
    for (let v = speed; v > 0; v -= slow) far += v * h;
    if (!overAt(t.p[0] + ux * far, t.p[2] + uz * far)) return null;
    side = pastLine(t, t.p[0] + ux * far, t.p[2] + uz * far);
    // Of the two places along its heading (on, or back) that keep its side, the nearer (the lead's B1480, 2).
    let best: { m: number; x: number; z: number } | null = null;
    for (const way of [1, -1]) {
      const wx = ux * way;
      const wz = uz * way;
      const reach = reachOf(t, kind, wx, wz);
      let last = 0;
      for (let n = 1; n * O.headStepM <= O.farM; n++) {
        const m = n * O.headStepM;
        const x = t.p[0] + wx * m;
        const z = t.p[2] + wz * m;
        if (onFelt && hyp2(x, z) + reach > TABLE.feltRadius) break;
        if (stands && inAStandingThing(standers(), t, x, z, t.p[0] + wx * last, t.p[2] + wz * last) === 2) break;
        last = m;
        if (gapAt(x, z) < O.headClearM) continue;
        if (stands && inAStandingThing(standers(), t, x, z, t.p[0] + wx * (m - O.headStepM), t.p[2] + wz * (m - O.headStepM)) !== 0) continue;
        // The first place: between the last step that was not clear and this one, by halving.
        let lo = m - O.headStepM;
        let hi = m;
        for (let i = 0; i < 12; i++) {
          const mid = (lo + hi) / 2;
          if (gapAt(t.p[0] + wx * mid, t.p[2] + wz * mid) >= O.headClearM) hi = mid;
          else lo = mid;
        }
        if (pastLine(t, t.p[0] + wx * hi, t.p[2] + wz * hi) !== side) break;
        // How far that place is from where it would come to lie with no card.
        const from = way === 1 ? Math.abs(hi - far) : hi + far;
        if (!best || from < best.m - 1e-9) best = { m: from, x: t.p[0] + wx * hi, z: t.p[2] + wz * hi };
        break;
      }
    }
    if (best) {
      d.offX = best.x;
      d.offZ = best.z;
      d.offHead = true;
      return slipOffCard(things, t, kind, h);
    }
  } else if (!self) {
    // Put down on a card with no heading: it keeps the side of the line it was put down on.
    side = pastLine(t, t.p[0], t.p[2]);
  }
  const shut: boolean[] = [];
  for (let n = 1; n * O.stepM <= O.farM; n++) {
    for (let w = 0; w < OFF_WAYS.length; w++) {
      if (shut[w]) continue;
      const wx = ax[0] * OFF_WAYS[w]![0] + az[0] * OFF_WAYS[w]![1];
      const wz = ax[2] * OFF_WAYS[w]![0] + az[2] * OFF_WAYS[w]![1];
      const x = t.p[0] + wx * n * O.stepM;
      const z = t.p[2] + wz * n * O.stepM;
      const far = hyp2(x, z);
      if (onFelt && far > 1e-9 && far + reachOf(t, kind, x / far, z / far) > TABLE.feltRadius) { shut[w] = true; continue; }
      if (stands) {
        const k = n - 1;
        const inOne = inAStandingThing(standers(), t, x, z, t.p[0] + wx * k * O.stepM, t.p[2] + wz * k * O.stepM);
        if (inOne === 2) shut[w] = true;
        if (inOne) continue;
      }
      if (!clearAll(x, z)) continue;
      // The first clear place on this way: between the last step that was not clear and this one, by halving
      // (B1439, 1: a let-go thing keeps the rest gap from the card and goes no farther than that takes).
      let lo = (n - 1) * O.stepM;
      let hi = n * O.stepM;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        if (clearAll(t.p[0] + wx * mid, t.p[2] + wz * mid)) hi = mid;
        else lo = mid;
      }
      const near = !stands || inAStandingThing(standers(), t, t.p[0] + wx * hi, t.p[2] + wz * hi, t.p[0] + wx * lo, t.p[2] + wz * lo) === 0;
      // The nearest free place on its side of the line (B1461, 3 and 4).
      if (side !== null && pastLine(t, near ? t.p[0] + wx * hi : x, near ? t.p[2] + wz * hi : z) !== side) continue;
      d.offX = near ? t.p[0] + wx * hi : x;
      d.offZ = near ? t.p[2] + wz * hi : z;
      return slipOffCard(things, t, kind, h);
    }
  }
  // Nowhere to go: it is left where it is.
  d.offCardM = O.mostM;
  return null;
};
/**
 * THE RANKING CARD OR THE HOUSE CARD, SLIDING, STOPS AT WHAT LIES BESIDE IT (the lead's B1342, 3, Dec 6, 2026;
 * that ruling's stop of another thing at the card's edge is withdrawn by B1396, 2: what lies low is ridden over).
 *
 * For one of the two cards sliding toward any thing that lies or stands: its speed is cut to what brings it to
 * the last place where it is clear of every thing (by halving, 12 times). Called with the card's speed for
 * this step already set; it changes `t.v` only.
 */
const stopAtCard = (things: ThingsSlice, t: Thing, kind: Kind, h: number): void => {
  if (t.v[0] === 0 && t.v[2] === 0) return;
  const list = things.list;
  if (!isLow(t.kind)) return;
  if (!clearAt(list, t, kind, t, t.p[0], t.p[2]) || clearAt(list, t, kind, t, t.p[0] + t.v[0] * h, t.p[2] + t.v[2] * h)) return;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (clearAt(list, t, kind, t, t.p[0] + t.v[0] * h * mid, t.p[2] + t.v[2] * h * mid)) lo = mid;
    else hi = mid;
  }
  t.v[0] *= lo;
  t.v[2] *= lo;
};

/**
 * A FLAT THING SLIDING GOES ABOUT A STANDING THING (B1497, 1 and B1506, 3; see `deepInStanding`). Called with
 * the thing's speed for this step already set; it changes `t.v` only. The step is read in pieces of
 * `OFF_THE_CARD.stepM` (so that no standing thing is stepped over); the first piece that ends nearer than
 * `REST_CLEAR_M` to a standing thing is halved 12 times to the last place clear of it, and the rest of the
 * step is turned by the least of sixteenths of a half turn (to a quarter turn at most, first to the side on
 * which the thing's middle lies off the standing thing's) that keeps it clear. With no such turn it stops
 * there. A thing that is nearer than that already may go any way that brings it no nearer.
 */
/** The longest step `stopAtStanding` reads, metres: longer than the room from corner to corner. */
const STEP_FAR_M = 10;
const stopAtStanding = (things: ThingsSlice, t: Thing, kind: Kind, h: number): void => {
  if (!kind.flat || isLow(t.kind) || (t.v[0] === 0 && t.v[2] === 0)) return;
  const list = things.list;
  const dx = t.v[0] * h;
  const dz = t.v[2] * h;
  const far = hyp2(dx, dz);
  // A step longer than the room is no way over the table (a corrupt speed: tests/table.resilience, 1e18 m/s, and
  // NaN): the walls keep it (`keepOut`). MEASURED without this line, once a thing in the air was asked too (WHAT
  // FALLS, at `stepOne`): the step was read in 1e19 pieces and the row did not end (cut at 1,200 s).
  if (!(far <= STEP_FAR_M)) return;
  const now = deepInStanding(list, t, kind, t.p[0], t.p[2], REST_CLEAR_M);
  const clear = (x: number, z: number): boolean => deepInStanding(list, t, kind, x, z, REST_CLEAR_M) <= now + 1e-9;
  const n = Math.max(1, Math.ceil(far / OFF_THE_CARD.stepM));
  for (let i = 1; i <= n; i++) {
    if (clear(t.p[0] + (dx * i) / n, t.p[2] + (dz * i) / n)) continue;
    const at = inWhich;
    let lo = (i - 1) / n;
    let hi = i / n;
    for (let k = 0; k < 12; k++) {
      const mid = (lo + hi) / 2;
      if (clear(t.p[0] + dx * mid, t.p[2] + dz * mid)) lo = mid;
      else hi = mid;
    }
    const x0 = t.p[0] + dx * lo;
    const z0 = t.p[2] + dz * lo;
    const rest = far * (1 - lo);
    const ux = dx / far;
    const uz = dz / far;
    // The side on which its middle lies off the standing thing's middle, seen along its way.
    const first = at && -uz * (t.p[0] - at.p[0]) + ux * (t.p[2] - at.p[2]) < 0 ? -1 : 1;
    for (let k = 1; k <= 8; k++) {
      for (const side of [first, -first]) {
        const a = (side * k * Math.PI) / 16;
        const wx = ux * Math.cos(a) - uz * Math.sin(a);
        const wz = ux * Math.sin(a) + uz * Math.cos(a);
        let free = true;
        const m = Math.max(1, Math.ceil(rest / OFF_THE_CARD.stepM));
        for (let j = 1; j <= m && free; j++) free = clear(x0 + (wx * rest * j) / m, z0 + (wz * rest * j) / m);
        if (!free) continue;
        t.v[0] = (dx * lo + wx * rest) / h;
        t.v[2] = (dz * lo + wz * rest) / h;
        return;
      }
    }
    t.v[0] *= lo;
    t.v[2] *= lo;
    return;
  }
};

const stepOne = (things: ThingsSlice, t: Thing, h: number, tick: number | undefined, heads: readonly Readonly<HeadSolid>[]) => {
  // What the card raised it by after its last step comes off first (liftOverCard): the step is the same with no card.
  dropUp(t);
  if (!hasKind(t.kind)) return;
  if (!t.data) t.data = {};
  const kind = kindOf(t.kind);
  const half = halfOf(t);
  if (isBadPos(t.p)) {
    t.p = keepOut(t.p, half, radiusOf(t));
  }
  if (isBadQuat(t.q)) {
    t.q = qUnit(t.q);
  }
  if (isBadVec3(t.v)) {
    t.v = clampVelocity(t.v, SIM.maxSpeed);
  }
  if (isBadVec3(t.w)) {
    t.w = sanitizeSpin(t.w);
  }
  const top = restOf(things.list, t);
  const onSomething = t.p[1] - half <= top + SIM.eps && t.v[1] <= 0;
  if (onSomething) {
    t.p[1] = Math.min(ROOM.ceiling - half, top + half);
    t.v[1] = 0;
    // Sliding or rolling: the surface slows it by a fixed amount each step and stops it dead at the end.
    const speed = hyp2(t.v[0], t.v[2]);
    const slow = (tipped(t) ? 0.08 : kind.drag) * SIM.gravity * h;
    if (speed <= slow) {
      t.v[0] = 0;
      t.v[2] = 0;
    } else {
      const keep = (speed - slow) / speed;
      t.v[0] *= keep;
      t.v[2] *= keep;
    }
    if (rollDie(t, kind, speed, h)) {
      // (dice.ts: it tumbles on until it is slow.)
    } else if (t.w[0] !== 0 || t.w[1] !== 0 || t.w[2] !== 0 || t.kind === "card") settleTurn(t, kind);
    const slip = slipOffRail(t, kind);
    if (slip) {
      const inward = t.v[0] * slip[0] + t.v[2] * slip[1];
      if (inward < SIM.railSlipSpeed) {
        t.v[0] += (SIM.railSlipSpeed - inward) * slip[0];
        t.v[2] += (SIM.railSlipSpeed - inward) * slip[1];
      }
    }
    // Off the ranking card, or the ranking card off what it lies over (B1235, 1): see slipOffCard.
    // (A card too wide for the rail that is on it goes off the rail first.)
    if (!slip && groundAt(t.p[0], t.p[2]).name !== "floor") {
      const off = slipOffCard(things, t, kind, h);
      if (off) {
        t.v[0] = off[0];
        t.v[2] = off[1];
      } else {
        stopAtCard(things, t, kind, h);
        stopAtStanding(things, t, kind, h);
      }
    }
  } else {
    // On its way off the ranking card, or the ranking card on its way off a pile's top: it goes level to the
    // place it found and falls there, not at the edge of what it lay on with a part of it still over that.
    const off = typeof t.data.offX === "number" ? slipOffCard(things, t, kind, h) : null;
    if (off) {
      t.v[0] = off[0];
      t.v[1] = 0;
      t.v[2] = off[1];
    } else {
      t.v[1] -= SIM.gravity * h;
      const keep = Math.max(0, 1 - kind.air * h);
      t.v[0] *= keep;
      t.v[2] *= keep;
      if (kind.flat && t.v[1] < 0) t.v[1] *= Math.max(0, 1 - kind.air * 2 * h);
      // WHAT FALLS (the lead's B1439, 4, NOT MET by name until Dec 15, 2026). MEASURED before this
      // (tests/table.rideover, the bottle's row, Donnie's first pile 9 mm from the whiskey bottle): a hand
      // driving that pile at the bottle at 2.4 m/s threw stacks off the pile's top and they fell through the
      // bottle's outline, 8 stack-ticks in it, to 24.6 mm, in each of four seeds. `stopAtStanding` was asked
      // for what slides and not for what flies. Now for both: a flat thing in the air goes about a thing that
      // stands at its own height, or loses its speed along the table there and falls straight down. One that
      // comes down over a standing thing's top is held up by it and slips off (movePiece, the edge of a top).
      // Not a sheet (a card, a bill, a print): it is put down by the nearest way off what lies
      // (tests/table.rankingput: a card put on the ranking card kept 5.0 mm where 3 is the rest gap).
      if (thickFlat(kind)) stopAtStanding(things, t, kind, h);
      // Tumbling in the air.
      const wn = hyp3(t.w[0], t.w[1], t.w[2]);
      if (wn > 0) t.q = qUnit(qMul(qAxis([t.w[0] / wn, t.w[1] / wn, t.w[2] / wn], wn * h), t.q));
    }
  }
  t.v = clampVelocity(t.v, t.data.letGo === true ? SIM.letGoSpeed : SIM.maxSpeed);
  const dx = t.v[0] * h;
  const dy = t.v[1] * h;
  const dz = t.v[2] * h;
  const far = hyp3(dx, dy, dz);
  if (!Number.isFinite(far) || far === 0) return;
  const pieces = Math.max(1, Math.ceil(far / SIM.pieceM));
  for (let i = 0; i < pieces; i++) movePiece(things, t, t.v[0] * h / pieces, t.v[1] * h / pieces, t.v[2] * h / pieces, kind, tick, heads);
};

/** Two things nearer than this to touching are apart: a millionth of a millimetre. */
const TOUCHING_M = 1e-9;
/** Things that are not flat push each other apart, seen from above, and the tall ones may go over. */
const pushApart = (things: ThingsSlice, tick: number | undefined, heads: readonly Readonly<HeadSolid>[]) => {
  // The free things that are not flat, in the order of the list: nothing in here makes a thing free or not
  // free, so the pairs are the same pairs in the same order as over the whole list.
  const list = things.list.filter((t) => isFree(t) && !isFlat(t));
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (a.asleep && b.asleep) continue;
      const ha = halfOf(a);
      const hb = halfOf(b);
      if (a.p[1] - ha >= b.p[1] + hb || b.p[1] - hb >= a.p[1] + ha) continue;
      const ra = radiusOf(a);
      const rb = radiusOf(b);
      let nx = b.p[0] - a.p[0];
      let nz = b.p[2] - a.p[2];
      const d = hyp2(nx, nz);
      // Touching counts as apart: two things pushed apart come to lie at their radii's sum less a rounding
      // (MEASURED: 0.046999999999999986 for 0.047), and a push of that length moves neither. Without this
      // they woke each other on every tick and never slept.
      if (d >= ra + rb - TOUCHING_M) continue;
      if (d > 1e-9) { nx /= d; nz /= d; } else { nx = 1; nz = 0; }
      const ma = kindOf(a.kind).mass;
      const mb = kindOf(b.kind).mass;
      const closing = (a.v[0] - b.v[0]) * nx + (a.v[2] - b.v[2]) * nz;
      // The bowl in its seat (BOWL_SEAT) gives no way to a thing that meets it no faster than `holdsUnder`:
      // the other takes the whole bounce and the whole way apart. Faster, it is as any thing.
      const seatA = closing <= BOWL_SEAT.holdsUnder && inItsSeat(a);
      const seatB = !seatA && closing <= BOWL_SEAT.holdsUnder && inItsSeat(b);
      if (closing > 0) {
        const push = (1.3 * closing) / ((seatA ? 0 : 1 / ma) + (seatB ? 0 : 1 / mb));
        const dva = seatA ? 0 : push / ma;
        const dvb = seatB ? 0 : push / mb;
        a.v[0] -= dva * nx;
        a.v[2] -= dva * nz;
        b.v[0] += dvb * nx;
        b.v[2] += dvb * nz;
        if (kindOf(a.kind).tips && !tipped(a) && dva > SIM.tipSpeed) tipOver(things, a);
        if (kindOf(b.kind).tips && !tipped(b) && dvb > SIM.tipSpeed) tipOver(things, b);
        if (closing > SIM.bounceMin) sayImpact(things, a, "hit", q3(a.p), closing, b.id, tick);
      }
      // Apart, by weight, each along the line between them; a solid in the way stops its share.
      const over = ra + rb - d;
      const shareA = seatA ? 0 : seatB ? 1 : mb / (ma + mb);
      if (!seatA) wake(a);
      if (!seatB) wake(b);
      if (!seatA) movePiece(things, a, -nx * over * shareA, 0, -nz * over * shareA, kindOf(a.kind), tick, heads);
      if (!seatB) movePiece(things, b, nx * over * (1 - shareA), 0, nz * over * (1 - shareA), kindOf(b.kind), tick, heads);
    }
  }
};

/** A tall thing goes onto its side: it lies lower, rolls easily, and a glass empties. */
export const tipOver = (things: ThingsSlice, t: Thing) => {
  if (tipped(t) || !kindOf(t.kind).tips) return;
  const under = undersideOf(t);
  t.data.tip = true;
  t.p[1] = Number.isFinite(under) ? under + halfOf(t) : TABLE.feltY + halfOf(t);
  t.p = clampInRoom(t.p);
  const vx = Number.isFinite(t.v[0]) ? t.v[0] : 0;
  const vz = Number.isFinite(t.v[2]) ? t.v[2] : 0;
  t.q = qOnItsSide(Math.atan2(vx, vz) + Math.PI / 2);
  wake(t);
  say(things, { what: "tipped", id: t.id, at: q3(t.p), speed: hyp2(vx, vz), on: String(t.data.on ?? "felt") });
  if (typeof t.data.fill === "number" && Number.isFinite(t.data.fill) && t.data.fill > 0) {
    const fill = Math.min(1, t.data.fill);
    say(things, { what: "spill", id: t.id, at: q3(t.p), speed: fill, on: String(t.data.on ?? "felt") });
    t.data.fill = 0;
  }
};
/** Stood back up, by a hand or between hands. */
export const standUp = (t: Thing) => {
  if (!tipped(t)) return;
  const under = undersideOf(t);
  t.data.tip = false;
  t.p[1] = under + halfOf(t);
  t.q = qLying(yawOf(t.q), true);
};

/**
 * One tick of every free thing: clock.physicsSubsteps steps of the same length. Things on a computed path,
 * in a hand, with a man or put away are not touched here.
 */
// ---- what a tick may skip ----
// A night is hundreds of thousands of ticks, and in most of them every loose thing sleeps. What the step
// last saw of each thing is kept here (its place, its turn, whether it sleeps, is held, is on a path, where it
// is), so that the next step looks only at what has changed and at what lies near it. This memory is NOT
// state: it is compared value by value with the things as they are, and a slice it has never seen (a
// loaded take, a new world) is simply looked at whole. With it or without it the things come out the same.
const SEEN_PER = 8;
interface Seen {
  ids: string[];
  kinds: string[];
  n: Float64Array;
}
const seen = new WeakMap<ThingsSlice, Seen>();
/**
 * Where changedSince writes the places it finds (x, z, old and new, four numbers a thing), and how many
 * numbers of it are this tick's (the lead's B2023 (4), Dec 6, 2026: kept arrays instead of new ones). Written
 * and read inside one step and never between two: it holds nothing of the game. It is as long as four times
 * the longest list remembered (remember makes it longer; changedSince looks at no list not remembered).
 */
let changedAt = new Float64Array(0);
let changedN = 0;
const WHERE_CODE: Record<string, number> = { table: 1, floor: 2, hand: 3, man: 4, air: 5, away: 6 };
// The last flag: is the thing held up by the ranking card now (`upOf`)? A card laid on the ranking card lies on
// it as on a pile; the step after, it lies at the felt's height and the card holds it up by the same 0.8 mm:
// its place and its turn are the same numbers, and what it holds up is not. Without this flag a sleeper whose
// middle is over such a card was not looked at again and slept 0.2 mm inside it (tests/table.sim.test.ts, B1206).
const flagsOf = (t: Thing): number =>
  (t.asleep ? 1 : 0) + (t.heldBy !== null ? 2 : 0) + (t.data?.path ? 4 : 0) + (t.data?.tip === true ? 8 : 0) + 16 * (WHERE_CODE[t.where] ?? 7) + (upOf(t) > 0 ? 128 : 0);
const whereOf = (flags: number): number => Math.floor(flags / 16) % 8;
const remember = (things: ThingsSlice) => {
  const list = things.list;
  let s = seen.get(things);
  if (!s || s.ids.length !== list.length) {
    s = { ids: new Array<string>(list.length), kinds: new Array<string>(list.length), n: new Float64Array(list.length * SEEN_PER) };
    seen.set(things, s);
  }
  if (changedAt.length < list.length * 4) changedAt = new Float64Array(list.length * 4);
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const o = i * SEEN_PER;
    s.ids[i] = t?.id ?? "";
    s.kinds[i] = t?.kind ?? "";
    s.n[o] = t?.p?.[0] ?? 0; s.n[o + 1] = t?.p?.[1] ?? 0; s.n[o + 2] = t?.p?.[2] ?? 0;
    s.n[o + 3] = t?.q?.[0] ?? 0; s.n[o + 4] = t?.q?.[1] ?? 0; s.n[o + 5] = t?.q?.[2] ?? 0; s.n[o + 6] = t?.q?.[3] ?? 1;
    s.n[o + 7] = t ? flagsOf(t) : 0;
  }
};
/**
 * The places (x, z, old and new) where something is not as the last step left it, written into `changedAt`
 * (`changedN` numbers of it); false when the slice was never seen or its list is another list (then
 * everything is looked at). Nothing is made here: no array, no object.
 */
const changedSince = (things: ThingsSlice): boolean => {
  const s = seen.get(things);
  const list = things.list;
  anyChange = false;
  changedN = 0;
  if (!s || s.ids.length !== list.length) return false;
  const out = changedAt;
  let k = 0;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const o = i * SEEN_PER;
    if (!t || s.ids[i] !== t.id || s.kinds[i] !== t.kind) return false;
    const n = s.n;
    const p = t.p;
    const q = t.q;
    const flags = flagsOf(t);
    // Read plainly, with no "or else" on each number: a number that may be one of two things is boxed on the
    // heap each time (73 MB a 7,200-tick night, tests/table.steady-alloc.test.ts). A thing with no place or no
    // turn is never as it was left, as before.
    if (p && q && n[o] === p[0] && n[o + 1] === p[1] && n[o + 2] === p[2] && n[o + 3] === q[0] && n[o + 4] === q[1] && n[o + 5] === q[2] && n[o + 6] === q[3] && n[o + 7] === flags) continue;
    anyChange = true;
    // A thing that held nothing up before and holds nothing up now (in a hand, on a computed path, in the air,
    // with a man, put away: pileUnder passes each of these by), and is not itself a free sleeper now, changes
    // no sleeper's support: its move is not a place to look near. A card flying along its path is the case
    // that costs: without this every card of the deck was measured against the deck on every tick of a deal.
    if (holdsNothingUp(n[o + 7]) && holdsNothingUp(flags) && !isFreeSleeper(flags)) continue;
    out[k] = n[o]; out[k + 1] = n[o + 2]; out[k + 2] = p ? p[0] ?? NaN : NaN; out[k + 3] = p ? p[2] ?? NaN : NaN;
    k += 4;
  }
  changedN = k;
  return true;
};
/** Set by changedSince: true when anything at all is not as the last step left it, a place to look near or not. */
let anyChange = false;
/** By its flags (flagsOf): held, on a path, or anywhere but on the table or the floor. pileUnder's own three reasons. */
const holdsNothingUp = (flags: number): boolean => {
  const where = whereOf(flags);
  return (flags & 2) !== 0 || (flags & 4) !== 0 || (where !== WHERE_CODE.table && where !== WHERE_CODE.floor);
};
/** By its flags: asleep and one the solver moves (isFree: not held, not on a path, on the table, on the floor or in the air). */
const isFreeSleeper = (flags: number): boolean => {
  const where = whereOf(flags);
  return (flags & 1) !== 0 && (flags & 2) === 0 && (flags & 4) === 0 && (where === WHERE_CODE.table || where === WHERE_CODE.floor || where === WHERE_CODE.air);
};

/** Forgets what the step last saw of a slice, so that the next step looks at everything: for the test that the memory changes nothing. */
export const forgetWhatWasSeen = (things: ThingsSlice): void => void seen.delete(things);

/** One tick of every free thing: the substeps of the fixed clock, then what rests goes to sleep, then what lost its support wakes. */
/** The bowl of peanuts standing near its seat slides into it (BOWL_SEAT, put back by hand). */
const drawToSeat = (list: Thing[], tickHz: number): void => {
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "peanut_bowl") continue;
    if (t.where !== "table" || !isFree(t) || tipped(t)) continue;
    const dx = BOWL_SEAT_AT[0] - t.p[0];
    const dz = BOWL_SEAT_AT[1] - t.p[2];
    if (dx > BOWL_SEAT.takesM || -dx > BOWL_SEAT.takesM || dz > BOWL_SEAT.takesM || -dz > BOWL_SEAT.takesM) continue;
    const d = hyp2(dx, dz);
    if (d <= BOWL_SEAT.nearM || d > BOWL_SEAT.takesM) continue;
    if (hyp2(t.v[0], t.v[2]) > BOWL_SEAT.slideSpeed + 1e-6) continue;
    const speed = Math.min(BOWL_SEAT.slideSpeed, d * tickHz);
    t.v[0] = (dx / d) * speed;
    t.v[2] = (dz / d) * speed;
    wake(t);
  }
};

export const stepFreeThings = (things: ThingsSlice, clock: ClockNumbers, tick?: number, headsSaid: HeadsSaid = NO_HEADS_SAID) => {
  const h = 1 / (clock.tickHz * clock.physicsSubsteps);
  const list = things.list;
  drawToSeat(list, clock.tickHz);
  // Nothing free is awake: no substep moves anything and no pair is pushed apart (a pair needs one awake).
  let awake = false;
  for (let i = 0; i < list.length && !awake; i++) awake = Boolean(list[i] && !list[i].asleep && isFree(list[i]));
  if (awake) {
    // The men's heads of this tick, made into their shapes once, for the things that move in it.
    const heads = headSolidsOf(headsSaid);
    const stepped: Thing[] = [];
    const went = new Map<Thing, readonly [number, number]>();
    for (const card of lyingCards(list)) {
      for (const t of list) {
        if (!isFree(t) || t.asleep || t === card || !Array.isArray(t.p)) continue;
        const dx = t.p[0] - card.p[0];
        const dz = t.p[2] - card.p[2];
        if (dx <= 0.4 && dx >= -0.4 && dz <= 0.4 && dz >= -0.4) went.set(t, [t.p[0], t.p[2]]);
      }
    }
    for (let s = 0; s < clock.physicsSubsteps; s++) {
      for (const t of list) if (isFree(t) && !t.asleep) stepOne(things, t, h, tick, heads);
      pushApart(things, tick, heads);
    }
    for (const t of list) {
      if (!isFree(t) || t.asleep) continue;
      if (!t.data) t.data = {};
      const ground = groundAt(t.p[0], t.p[2]);
      const on = undersideOf(t) <= restOf(list, t) + SIM.eps;
      const was = t.where;
      t.where = !on ? "air" : ground.name === "floor" ? "floor" : "table";
      if (on) {
        t.data.on = ground.name;
        forgetFloorPickup(t);
      }
      if (t.where === "table" && "leftTable" in t.data) delete t.data.leftTable;
      if (t.where === "floor" && was !== "floor" && t.data.leftTable !== true) {
        t.data.leftTable = true;
        say(things, { what: "left_table", id: t.id, at: q3(t.p), speed: hyp3(t.v[0], t.v[1], t.v[2]), on: "floor" });
      }
      const slow = on && hyp3(t.v[0], t.v[1], t.v[2]) < SIM.restSpeed;
      t.data.rest = slow ? Number(t.data.rest ?? 0) + 1 : 0;
      if (slow && Number(t.data.rest) >= SIM.restTicks) {
        t.v = [0, 0, 0];
        settleTurn(t, kindOf(t.kind));
        // Laid to rest by rule: on the top under it and on the flat things lying lower there.
        t.p[1] = Math.min(ROOM.ceiling - halfOf(t), restOf(list, t) + halfOf(t));
        t.asleep = true;
        forgetOffCard(t);
      }
      if ("pushed" in t.data) delete t.data.pushed;
      stepped.push(t);
      // The way it went on this tick, for a thing near the card (slipOffCard's heading).
      const from = went.get(t);
      if (from) {
        const mx = t.p[0] - from[0];
        const mz = t.p[2] - from[1];
        const far = hyp2(mx, mz);
        if (far > 1e-6) {
          t.data.headX = mx / far;
          t.data.headZ = mz / far;
        } else if (t.where === "air" && "headX" in t.data) {
          delete t.data.headX;
          delete t.data.headZ;
        }
      }
    }
    liftOverCard(list, stepped);
  }
  wakeUnsupported(things);
};

// A return or cleanup can lift a support after the free step. Check the
// affected sleepers again without advancing time, moving them, or recording
// the late changes as already processed by the next physics step.
export const wakeUnsupported = (things: ThingsSlice, afterReturns = false,
  mountedOn?: (things: ThingsSlice, rocket: Thing) => Readonly<Thing> | null) => {
  const list = things.list;
  // A thing at rest whose support has changed (the card under it was taken, a card slid in under it) wakes:
  // after every tick nothing that sleeps is off what is under it. What holds a thing up lies within FAR of
  // its middle (pileUnder), so only the sleepers that changed, or lie that near a change, are looked at.
  const known = changedSince(things);
  if (!known || anyChange) {
    let lostOffers: Thing[] | undefined;
    for (const t of list) {
      if (!t || !t.asleep || !isFree(t)) continue;
      if (isBadPos(t.p) || isBadQuat(t.q) || isBadVec3(t.v) || isBadVec3(t.w)) {
        if (afterReturns) continue;
        if (isBadPos(t.p)) t.p = keepOut(t.p, halfOf(t), radiusOf(t));
        if (isBadQuat(t.q)) t.q = qUnit(t.q);
        if (isBadVec3(t.v)) t.v = clampVelocity(t.v, SIM.maxSpeed);
        if (isBadVec3(t.w)) t.w = sanitizeSpin(t.w);
        wake(t);
        continue;
      }
      if (known) {
        let near = false;
        const radius = landsOnPot(t, t.p[0], t.p[2]) ? POT_FAR : FAR;
        for (let c = 0; c < changedN && !near; c += 2) near = Math.abs(t.p[0] - changedAt[c]) <= radius && Math.abs(t.p[2] - changedAt[c + 1]) <= radius;
        if (!near) continue;
      }
      if (afterReturns) {
        // The guided stick is back in the list. An intact bottle neck supports it
        // above the flat pile; a stale mount must still wake like any other prop.
        if (t.kind === "bottle_rocket" && mountedOn?.(things, t)) continue;
        if (Math.abs(undersideOf(t) - supportOf(list, t)) > 1e-6) wake(t);
      } else if (Math.abs(baseY(t) - halfOf(t) - restOf(list, t)) > 1e-6 || !heldUpStill(list, t)) wake(t);
      if (!t.asleep && onOfferFelt(t)) (lostOffers ??= []).push(t);
    }
    if (lostOffers) wakeOverOffers(list, lostOffers);
    if (!afterReturns) remember(things);
  }
};

const onOfferFelt = (t: Thing): boolean =>
  playerStack(t) && t.where === "table" && pastLine(t, t.p[0], t.p[2]) && groundAt(t.p[0], t.p[2]).name === "felt";

// offerUnder loses outline support the instant the lower stack wakes. An
// upper stack already checked may now be unsupported. Each entry wakes once.
const wakeOverOffers = (list: readonly Thing[], lost: Thing[]) => {
  for (let i = 0; i < lost.length; i++) {
    const g = lost[i]!;
    for (const t of list) {
      if (!t || !t.asleep || !isFree(t) || !playerStack(t)) continue;
      if (isBadPos(t.p) || isBadQuat(t.q) || isBadVec3(t.v) || isBadVec3(t.w)) continue;
      const x = t.p[0], z = t.p[2];
      if (baseY(t) <= baseY(g) || !pastLine(t, x, z)) continue;
      if (Math.abs(x - g.p[0]) > POT_FAR || Math.abs(z - g.p[2]) > POT_FAR) continue;
      if (footprintHolds(g, x, z) || !stacksMeet(x, z, lyingYawOf(t), g.p[0], g.p[2], yawOf(g.q))) continue;
      // The centre rule still applies, and a different stack may hold it up.
      if (Math.abs(undersideOf(t) - supportOf(list, t)) > 1e-6) {
        wake(t);
        if (onOfferFelt(t)) lost.push(t);
      }
    }
  }
};

/**
 * ONE THING ALONE, one tick of it, as `stepFreeThings` steps it: the substeps of the fixed clock, then where it
 * is and whether it lies. For letgo.ts, which asks where a thing would go before it lets it go: `copy` is a
 * copy of the thing (its own p, q, v, w and data) and `list` the world's list with the copy in the thing's
 * place. Nothing else of the list is moved (a lone thing pushes nothing: `pushApart` is not run, and the
 * caller turns away a way that comes near a standing thing). True when the copy has come to lie.
 */
export const stepAlone = (list: Thing[], copy: Thing, clock: ClockNumbers): boolean => {
  const scratch = { list, made: {}, happened: [] } as unknown as ThingsSlice;
  const h = 1 / (clock.tickHz * clock.physicsSubsteps);
  for (let s = 0; s < clock.physicsSubsteps; s++) stepOne(scratch, copy, h, undefined, NO_HEADS);
  const ground = groundAt(copy.p[0], copy.p[2]);
  const on = undersideOf(copy) <= supportOf(list, copy) + SIM.eps;
  copy.where = !on ? "air" : ground.name === "floor" ? "floor" : "table";
  const slow = on && hyp3(copy.v[0], copy.v[1], copy.v[2]) < SIM.restSpeed;
  copy.data.rest = slow ? Number(copy.data.rest ?? 0) + 1 : 0;
  if (slow && Number(copy.data.rest) >= SIM.restTicks) {
    copy.v = [0, 0, 0];
    copy.asleep = true;
    return true;
  }
  return false;
};

// ---- the tops a fall played ahead can meet (for stepAloneInAir) ----
// Read from the list once a fall, while nothing but the copy moves: of every thing that stands or lies on the
// table or the floor, its middle seen from above, how far it reaches from there however it is turned (half
// its box's diagonal, or its radius as a falling piece takes it for an edge, whichever is the more), and its
// top as it stands now (upright or on its side, whichever is the taller). Four numbers a thing in one kept
// array; it holds nothing of the game.
let topsOf = new Float64Array(0);
let topsN = 0;
/** The tops under the whole table: the rail's and the two side spots'. */
const TOPS_FLOOR = Math.max(TABLE.feltY + TABLE.railRise, SIDE_TABLE.top, CRATE.top);
/** Reads the tops of `list` for the fall of `copy` (see above). */
export const topsBegin = (list: readonly Thing[], copy: Thing): void => {
  if (topsOf.length < list.length * 4) topsOf = new Float64Array(list.length * 4);
  topsN = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === copy || (g.where !== "table" && g.where !== "floor") || !Array.isArray(g.p) || !hasKind(g.kind)) continue;
    const kind = KINDS[g.kind]!;
    const size = kind.size;
    topsOf[topsN] = g.p[0];
    topsOf[topsN + 1] = g.p[2];
    topsOf[topsN + 2] = Math.max(hyp3(size[0], size[1], size[2]) / 2, plainRadius(kind));
    topsOf[topsN + 3] = g.p[1] + (size[0] > size[1] ? size[0] : size[1]) / 2;
    topsN += 4;
  }
};
/** The highest top within `reach` of (x, z), seen from above, of the tops read by `topsBegin`; the rail's and the side spots' at the least. */
const highestTopNear = (x: number, z: number, reach: number): number => {
  let top = TOPS_FLOOR;
  for (let i = 0; i < topsN; i += 4) {
    const up = topsOf[i + 3];
    if (up <= top) continue;
    const far = reach + topsOf[i + 2];
    const dx = x - topsOf[i];
    if (dx > far || dx < -far) continue;
    const dz = z - topsOf[i + 1];
    if (dz > far || dz < -far) continue;
    top = up;
  }
  return top;
};
/** How far over the highest top a thing's underside is at the least for a tick of it to be stepped in the air alone. */
const IN_AIR_OVER_M = 0.001;
/**
 * ONE TICK OF A THING ALONE THAT CAN MEET NOTHING IN IT (the lead's B3331 (2), Dec 8, 2026: "the in-air stretch
 * of a fall played ahead is worked out ... (no engine tick until the first touch)"). The very sums of
 * `stepAlone` for a thing in the air, in the same order, without the reads that find what it meets: the top
 * under it, the men, the table's side, the side spots, the pile's rule and the edges. So where it comes to is
 * the same to the last bit. False, and nothing done, when the tick may meet something; `stepAlone` steps it then:
 *   - its underside, less all it can fall in the tick, is not IN_AIR_OVER_M over the highest top it can reach
 *     in the tick seen from above (topsBegin, highestTopNear), or its top, with all it can rise, would reach
 *     the ceiling;
 *   - seen from above it could reach a wall or a man's post in the tick;
 *   - it carries what a step takes off or reads first: the card's lift (`up`), a way off the card (`offX`), an
 *     edge it stood on (`edge`); or a number of it is not finite.
 */
export const stepAloneInAir = (copy: Thing, clock: ClockNumbers): boolean => {
  const d = copy.data;
  if (!d || "up" in d || typeof d.offX === "number" || (typeof d.edge === "string" && d.edge !== "")) return false;
  if (isBadPos(copy.p) || isBadQuat(copy.q) || isBadVec3(copy.v) || isBadVec3(copy.w)) return false;
  const kind = kindOf(copy.kind);
  const half = halfOf(copy);
  const r = radiusOf(copy);
  const dt = 1 / clock.tickHz;
  const vy = copy.v[1];
  // All it can fall in the tick: its speed down now and what the fall adds in the tick, each over the whole tick.
  const fall = (vy < 0 ? -vy : 0) * dt + SIM.gravity * dt * dt;
  if (!(copy.p[1] + half + (vy > 0 ? vy : 0) * dt < ROOM.ceiling - IN_AIR_OVER_M)) return false;
  // All it can go sideways in the tick (the air only slows it).
  const side = hyp2(copy.v[0], copy.v[2]) * dt + IN_AIR_OVER_M;
  const x0 = copy.p[0];
  const z0 = copy.p[2];
  if (!(copy.p[1] - half - fall > highestTopNear(x0, z0, r + side) + IN_AIR_OVER_M)) return false;
  if (!(x0 - side > ROOM.x0 + r && x0 + side < ROOM.x1 - r && z0 - side > ROOM.z0 + r && z0 + side < ROOM.z1 - r)) return false;
  // (Nor near a big thing of the room's, at any height: that is movePiece's.)
  for (let i = 0; i < BIG.length; i++) {
    const s = BIG[i];
    if (x0 + r + side > s.min[0] && x0 - r - side < s.max[0] && z0 + r + side > s.min[2] && z0 - r - side < s.max[2]) return false;
  }
  for (let i = 0; i < MEN_SOLIDS.length; i++) {
    const m = MEN_SOLIDS[i];
    if (!(hyp2(x0 - m.x, z0 - m.z) - side > m.r + r)) return false;
  }
  const t = copy;
  const h = 1 / (clock.tickHz * clock.physicsSubsteps);
  for (let s = 0; s < clock.physicsSubsteps; s++) {
    // stepOne, in the air.
    t.v[1] -= SIM.gravity * h;
    const keep = Math.max(0, 1 - kind.air * h);
    t.v[0] *= keep;
    t.v[2] *= keep;
    if (kind.flat && t.v[1] < 0) t.v[1] *= Math.max(0, 1 - kind.air * 2 * h);
    const wn = hyp3(t.w[0], t.w[1], t.w[2]);
    if (wn > 0) t.q = qUnit(qMul(qAxis([t.w[0] / wn, t.w[1] / wn, t.w[2] / wn], wn * h), t.q));
    t.v = clampVelocity(t.v, t.data.letGo === true ? SIM.letGoSpeed : SIM.maxSpeed);
    const dx = t.v[0] * h;
    const dy = t.v[1] * h;
    const dz = t.v[2] * h;
    const far = hyp3(dx, dy, dz);
    if (!Number.isFinite(far) || far === 0) continue;
    const pieces = Math.max(1, Math.ceil(far / SIM.pieceM));
    // movePiece, meeting nothing.
    for (let i = 0; i < pieces; i++) {
      t.p[0] = t.p[0] + t.v[0] * h / pieces;
      t.p[2] = t.p[2] + t.v[2] * h / pieces;
      t.p[1] = t.p[1] + t.v[1] * h / pieces;
    }
  }
  // stepAlone's end: in the air, not slow.
  copy.where = "air";
  copy.data.rest = 0;
  return true;
};

/** Throws or drops a thing: free, awake, with this speed and spin. */
export const letFly = (t: Thing, v: Vec3, w: Vec3 = [0, 0, 0]) => {
  t.heldBy = null;
  t.data.path = false;
  t.where = "air";
  if (!Number.isFinite(t.p[0]) || !Number.isFinite(t.p[1]) || !Number.isFinite(t.p[2])) {
    t.p = keepOut(t.p, halfOf(t), radiusOf(t));
  }
  t.q = qUnit(t.q);
  t.v = clampVelocity(v, SIM.maxSpeed);
  t.w = sanitizeSpin(w);
  // Let go anew: where it was sliding to off the ranking card, and how far it slid, do not count (slipOffCard).
  forgetOffCard(t);
  wake(t);
};
