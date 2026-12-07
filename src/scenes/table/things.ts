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
import { CRATE, REST_CLEAR_M, ROOM, SEATS, SIDE_TABLE, TABLE, type Box } from "./layout";
import { KINDS, hasKind, kindOf, plainRadius, qAxis, qLying, qMul, qOnItsSide, qTurn, qUnit, yawOf, type Kind } from "./kinds";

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
  const speed = Math.hypot(x, y, z);
  if (!Number.isFinite(speed)) {
    const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    if (!Number.isFinite(m) || m === 0) return [0, 0, 0];
    const nx = x / m;
    const ny = y / m;
    const nz = z / m;
    const n = Math.hypot(nx, ny, nz) || 1;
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
/** The top of whatever solid lies under a place seen from above. */
export const groundAt = (x: number, z: number): Ground => {
  const d = Math.hypot(x, z);
  if (d <= TABLE.feltRadius) return { y: TABLE.feltY, name: "felt" };
  if (d <= TABLE.radius) return { y: TABLE.feltY + TABLE.railRise, name: "rail" };
  if (inBox(SIDE_TABLE, x, z)) return { y: SIDE_TABLE.top, name: "side table" };
  if (inBox(CRATE, x, z)) return { y: CRATE.top, name: "crate" };
  return { y: 0, name: "floor" };
};
/** groundAt's height alone, with nothing made: for the pile rule, which asks on every tick for every thing near a move. */
const groundYAt = (x: number, z: number): number => {
  const d = Math.hypot(x, z);
  if (d <= TABLE.feltRadius) return TABLE.feltY;
  if (d <= TABLE.radius) return TABLE.feltY + TABLE.railRise;
  if (inBox(SIDE_TABLE, x, z)) return SIDE_TABLE.top;
  if (inBox(CRATE, x, z)) return CRATE.top;
  return 0;
};
export const MEN_SOLIDS = (["Sal", "Vince", "Donnie"] as const).map((name) => ({ name, x: SEATS[name].at[0], z: SEATS[name].at[1], r: SEATS[name].solidRadius }));

/** True when a point with a radius, at this height, is inside a solid: the test the 10,000 ticks are held to. */
export const insideASolid = (p: Vec3, half: number, radius = 0): string | null => {
  const under = p[1] - half;
  const tol = 1e-5;
  if (under < groundAt(p[0], p[2]).y - tol) return groundAt(p[0], p[2]).name;
  if (p[0] < ROOM.x0 - tol || p[0] > ROOM.x1 + tol || p[2] < ROOM.z0 - tol || p[2] > ROOM.z1 + tol || p[1] + half > ROOM.ceiling + tol) return "wall";
  for (const m of MEN_SOLIDS) if (Math.hypot(p[0] - m.x, p[2] - m.z) < m.r + radius - 1e-4) return m.name;
  return null;
};

// ---- flat things lie on flat things ----
/** No flat thing is wider than this from its middle. */
const FAR = 0.13;
/** Does the flat thing `g`, where it lies, cover the point (x, z)? The pile rule's own question. */
export const footprintHolds = (g: Thing, x: number, z: number, kind: Kind = kindOf(g.kind)): boolean => {
  const dx = x - g.p[0];
  const dz = z - g.p[2];
  if (Math.abs(dx) > FAR || Math.abs(dz) > FAR) return false;
  const d2 = dx * dx + dz * dz;
  if (kind.shape === "disc") return d2 <= (kind.size[0] / 2) ** 2;
  // Inside the circle that fits in the box: held, however the box is turned.
  const least = Math.min(kind.size[0], kind.size[2]) / 2;
  if (d2 <= least * least) return true;
  const yaw = yawOf(g.q);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) <= kind.size[0] / 2 && Math.abs(lz) <= kind.size[2] / 2;
};
/**
 * How high above the top under its middle a flat thing rests: up to the top of the highest flat thing that
 * lies lower than it and covers its middle. (The highest top, not a sum: the answer does not change when a
 * thing is laid somewhere else in the pile.)
 */
export const pileUnder = (list: readonly Thing[], self: Thing): number => pileUnderAt(list, self, self.p[0], self.p[1], self.p[2]);
/**
 * The same rule for a place the thing is not at yet: how high above the top under (x, z) it would rest if it
 * were laid there now (a thing on its way lands on the pile, `pathAt`). `layAt` asks the same of where it lays.
 */
export const pileAt = (list: readonly Thing[], self: Thing, x: number, z: number): number => pileUnderAt(list, self, x, 1e9, z);
const pileUnderAt = (list: readonly Thing[], self: Thing, x: number, y: number, z: number): number => {
  let top = -Infinity;
  let selfAt = -1;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === self || !Array.isArray(g.p) || !Number.isFinite(g.p[0]) || !Number.isFinite(g.p[1]) || !Number.isFinite(g.p[2])) continue;
    const dx = x - g.p[0];
    if (dx > FAR || dx < -FAR) continue;
    const dz = z - g.p[2];
    if (dz > FAR || dz < -FAR) continue;
    if (g.p[1] > y) continue;
    // A flat thing that lies on something holds up what lies on it, moving or not; one in the air holds up nothing.
    // (A thing Sal has touched and not yet lifted lies there still: `standsYet`.)
    if (g.heldBy !== null || (g.data?.path && !standsYet(g)) || (g.where !== "table" && g.where !== "floor")) continue;
    // Its kind is looked up once here (isFlat and kindOf each ask again): this loop runs for every card of a
    // pile against every card under it, on every tick something near the pile moves.
    const kind = hasKind(g.kind) ? KINDS[g.kind] : undefined;
    if (!kind || !kind.flat) continue;
    const gTop = g.p[1] + kind.size[1] / 2;
    if (!(gTop > top)) continue;
    if (g.p[1] === y) {
      // Two at the very same height (two cards that slid to one spot): the earlier of the list is the lower.
      if (selfAt < 0) selfAt = list.indexOf(self);
      if (i > selfAt) continue;
    }
    if (footprintHolds(g, x, z, kind)) top = gTop;
  }
  return Math.max(0, top - groundYAt(x, z));
};
/** Lays every flat thing at rest again by the rule, lowest first, until nothing moves: for a table that was set by hand. */
export const settlePiles = (things: ThingsSlice): void => {
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;
    const flats = things.list.filter((t) => isFlat(t) && isFree(t) && t.asleep).sort((a, b) => a.p[1] - b.p[1]);
    for (const t of flats) {
      const y = supportOf(things.list, t) + halfOf(t);
      if (Math.abs(y - t.p[1]) > 1e-9) { t.p[1] = y; moved = true; }
    }
    if (!moved) return;
  }
};
/** The height a thing's underside rests at, where it is now. */
export const supportOf = (list: readonly Thing[], t: Thing): number => groundYAt(t.p[0], t.p[2]) + pileUnder(list, t);

/**
 * Where a thing in a hand may be: the hand goes where the player's own hand goes, but what it holds stays
 * out of every solid. Dipped a little into a top, it lies on the top; deeper, it is outside the nearest side.
 */
export const keepOut = (p: Vec3, half: number, radius: number): Vec3 => {
  const px = Array.isArray(p) ? p[0] : NaN;
  const py = Array.isArray(p) ? p[1] : NaN;
  const pz = Array.isArray(p) ? p[2] : NaN;
  let x = Number.isFinite(px) ? px : (px === Infinity ? ROOM.x1 - radius : px === -Infinity ? ROOM.x0 + radius : 0);
  let y = Number.isFinite(py) ? py : (py === Infinity ? ROOM.ceiling - half : py === -Infinity ? half : TABLE.feltY + half);
  let z = Number.isFinite(pz) ? pz : (pz === Infinity ? ROOM.z1 - radius : pz === -Infinity ? ROOM.z0 + radius : 0);
  x = Math.min(ROOM.x1 - radius, Math.max(ROOM.x0 + radius, x));
  z = Math.min(ROOM.z1 - radius, Math.max(ROOM.z0 + radius, z));
  y = Math.min(ROOM.ceiling - half, Math.max(half, y));
  for (const m of MEN_SOLIDS) {
    const d = Math.hypot(x - m.x, z - m.z);
    if (d < m.r + radius) {
      const nx = d > 1e-9 ? (x - m.x) / d : 0;
      const nz = d > 1e-9 ? (z - m.z) / d : 1;
      x = m.x + nx * (m.r + radius);
      z = m.z + nz * (m.r + radius);
    }
  }
  const cx = x;
  const cz = z;
  const ground = groundAt(x, z);
  if (y - half < ground.y) {
    const deep = ground.y - (y - half);
    if (ground.name === "floor" || deep <= SIM.dipM) y = ground.y + half;
    else if (ground.name === "felt" || ground.name === "rail") {
      const d = Math.hypot(x, z);
      const nx = d > 1e-9 ? x / d : 0;
      const nz = d > 1e-9 ? z / d : 1;
      x = nx * (TABLE.radius + radius + 1e-6);
      z = nz * (TABLE.radius + radius + 1e-6);
      // Outside the table it may still be over a side spot or in a man: then it lies on the table's top after all.
      if (insideASolid([x, y, z], half, radius) !== null) { x = cx; z = cz; y = ground.y + half; }
    } else y = ground.y + half;
  }
  return [x, y, z];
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
  const far = Math.hypot(sx, sz);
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
  if (ground.name !== "floor" && "leftTable" in t.data) delete t.data.leftTable;
  t.p[1] = Math.min(ROOM.ceiling - halfOf(t), ground.y + pileUnder(things.list, t) + halfOf(t));
};

// ---- one thing, one piece of its path ----
const bounceOff = (t: Thing, nx: number, nz: number, keep: number) => {
  const vn = t.v[0] * nx + t.v[2] * nz;
  if (vn < 0) {
    t.v[0] -= (1 + keep) * vn * nx;
    t.v[2] -= (1 + keep) * vn * nz;
  }
};

/** Moves a thing by one piece of path and keeps it out of every solid. Returns what it touched. */
const movePiece = (things: ThingsSlice, t: Thing, dx: number, dy: number, dz: number, kind: Kind, tick?: number) => {
  const half = halfOf(t);
  const r = radiusOf(t);
  const under = t.p[1] - half;
  const px = t.p[0];
  const pz = t.p[2];
  let x = px + dx;
  let z = pz + dz;
  let touched: string | null = null;
  const speed = Math.hypot(t.v[0], t.v[2]);

  // The walls.
  if (x < ROOM.x0 + r) { x = ROOM.x0 + r; bounceOff(t, 1, 0, SIM.wallBounce); touched = "wall"; }
  if (x > ROOM.x1 - r) { x = ROOM.x1 - r; bounceOff(t, -1, 0, SIM.wallBounce); touched = "wall"; }
  if (z < ROOM.z0 + r) { z = ROOM.z0 + r; bounceOff(t, 0, 1, SIM.wallBounce); touched = "wall"; }
  if (z > ROOM.z1 - r) { z = ROOM.z1 - r; bounceOff(t, 0, -1, SIM.wallBounce); touched = "wall"; }

  // The men: upright solids, floor to ceiling.
  for (const m of MEN_SOLIDS) {
    const ex = x - m.x;
    const ez = z - m.z;
    const d = Math.hypot(ex, ez);
    if (d < m.r + r) {
      const nx = d > 1e-9 ? ex / d : 0;
      const nz = d > 1e-9 ? ez / d : 1;
      x = m.x + nx * (m.r + r);
      z = m.z + nz * (m.r + r);
      bounceOff(t, nx, nz, SIM.wallBounce);
      touched = m.name;
    }
  }

  // The table: its side from outside, and the rail's inner face from the felt.
  const railTop = TABLE.feltY + TABLE.railRise;
  const was = Math.hypot(px, pz);
  const now = Math.hypot(x, z);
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
  for (const m of MEN_SOLIDS) {
    if (Math.hypot(x - m.x, z - m.z) < m.r + r - 1e-9) {
      x = px;
      z = pz;
      t.v[0] = 0;
      t.v[2] = 0;
      break;
    }
  }

  // Up and down: never lower than the top under its middle.
  let ground = groundAt(x, z);
  let top = ground.y;
  if (under < top - SIM.eps) {
    // The top there is higher than it is: it may not go there. It stays where it was, seen from above.
    x = px;
    z = pz;
    t.v[0] = 0;
    t.v[2] = 0;
    ground = groundAt(x, z);
    top = ground.y;
  }
  t.p[0] = x;
  t.p[2] = z;
  top += pileUnder(things.list, t);
  let y = t.p[1] + dy;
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
  }
  if (y + half > ROOM.ceiling) {
    y = ROOM.ceiling - half;
    if (t.v[1] > 0) t.v[1] = -t.v[1] * SIM.wallBounce;
    touched = "wall";
  }
  t.p[1] = y;
  if (touched && speed > SIM.bounceMin) sayImpact(things, t, "hit", q3(t.p), speed, touched, tick);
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
  else t.q = qLying(yaw, true);
  t.w = [0, 0, 0];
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
  const d = Math.hypot(t.p[0], t.p[2]);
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
 * read along the card's two sides only, so near a corner a thing is taken a little sooner than its outline
 * says, never later. Two standing things against each other: as `pushApart` reads them.
 *
 * What it keeps, in the thing's own data and only while it is awake: `offX`, `offZ` (where it slides to) and
 * `offCardM` (how far it has slid).
 */
export const OFF_THE_CARD = { speed: 0.3, clearM: REST_CLEAR_M, stepM: 0.005, farM: 0.6, mostM: 1 } as const;
const RANKING = "ranking_card";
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
  if (!upright(g)) return Math.hypot(kind.size[0], kind.size[1], kind.size[2]) / 2;
  return kind.shape === "disc" ? (Math.max(kind.size[0], kind.size[2]) / 2) * ROUND_OUT : reachAlong(g.q, kind, nx, nz);
};
/** Is the thing `g`, were its middle at (gx, gz), clear of the card, were the card's middle at (cx, cz)? */
const clearOfCard = (card: Thing, cx: number, cz: number, g: Thing, gKind: Kind, gx: number, gz: number): boolean => {
  const size = kindOf(RANKING).size;
  const ax = qTurn(card.q, [1, 0, 0]);
  const az = qTurn(card.q, [0, 0, 1]);
  const dx = gx - cx;
  const dz = gz - cz;
  const du = dx * ax[0] + dz * ax[2];
  const ru = size[0] / 2 + reachOf(g, gKind, ax[0], ax[2]) + OFF_THE_CARD.clearM;
  if (du >= ru || du <= -ru) return true;
  const dv = dx * az[0] + dz * az[2];
  const rv = size[2] / 2 + reachOf(g, gKind, az[0], az[2]) + OFF_THE_CARD.clearM;
  return dv >= rv || dv <= -rv;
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
 * The standing mover `t`, were its middle at (x, z), having come from (px, pz): 0 when it would push no other
 * standing thing; 1 when it stands in one that it is going away from; 2 when it stands in one and is not going
 * away from it. "Stands in": as `pushApart` reads two things that are not flat, their plain radii and their
 * heights, with `clearM` between them, so that a thing on its way off the card pushes nothing (the lead's
 * B357: "A sliding thing never pushes another thing").
 */
const inAStandingThing = (list: readonly Thing[], t: Thing, x: number, z: number, px: number, pz: number): 0 | 1 | 2 => {
  const r = radiusOf(t) + OFF_THE_CARD.clearM;
  const h = halfOf(t);
  let out: 0 | 1 | 2 = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === t || !isFree(g) || isFlat(g)) continue;
    const dx = g.p[0] - x;
    const dz = g.p[2] - z;
    if (dx > 0.3 || dx < -0.3 || dz > 0.3 || dz < -0.3) continue;
    const hg = halfOf(g);
    if (t.p[1] - h >= g.p[1] + hg || g.p[1] - hg >= t.p[1] + h) continue;
    const far = Math.hypot(dx, dz);
    if (far >= r + radiusOf(g)) continue;
    if (far <= Math.hypot(g.p[0] - px, g.p[2] - pz)) return 2;
    out = 1;
  }
  return out;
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
};
let rankingAt = -1;
/** The speed (x, z) this step of length `h` for a thing on its way off the card; null when it has none. */
export const slipOffCard = (things: ThingsSlice, t: Thing, kind: Kind, h: number): [number, number] | null => {
  const O = OFF_THE_CARD;
  const d = t.data;
  const gone = Number(d.offCardM ?? 0);
  if (typeof d.offX === "number" && typeof d.offZ === "number") {
    // On its way: straight to the place found, and there it stops.
    const ex = d.offX - t.p[0];
    const ez = d.offZ - t.p[2];
    const far = Math.hypot(ex, ez);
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
  if (gone >= O.mostM || Math.hypot(t.v[0], t.v[2]) > O.speed) return null;
  const list = things.list;
  const self = t.kind === RANKING;
  let card: Thing | undefined = self ? t : undefined;
  if (!self) {
    // Where the card stood in the list last time is tried first (a place to look, nothing more).
    if (list[rankingAt]?.kind !== RANKING) rankingAt = list.findIndex((g) => g && g.kind === RANKING);
    const g = rankingAt < 0 ? undefined : list[rankingAt];
    if (g && lies(g)) card = g;
  }
  // Another thing goes off the card that lies at rest. While the card itself is on its way out from under a
  // thing, that thing stays.
  if (!card || (!self && !card.asleep)) return null;
  if (clearAt(list, t, kind, card, t.p[0], t.p[2])) return null;
  const onFelt = Math.hypot(t.p[0], t.p[2]) <= TABLE.feltRadius;
  const ax = qTurn(card.q, [1, 0, 0]);
  const az = qTurn(card.q, [0, 0, 1]);
  const stands = !self && !isFlat(t);
  const shut: boolean[] = [];
  for (let n = 1; n * O.stepM <= O.farM; n++) {
    for (let w = 0; w < OFF_WAYS.length; w++) {
      if (shut[w]) continue;
      const wx = ax[0] * OFF_WAYS[w]![0] + az[0] * OFF_WAYS[w]![1];
      const wz = ax[2] * OFF_WAYS[w]![0] + az[2] * OFF_WAYS[w]![1];
      const x = t.p[0] + wx * n * O.stepM;
      const z = t.p[2] + wz * n * O.stepM;
      const far = Math.hypot(x, z);
      if (onFelt && far > 1e-9 && far + reachOf(t, kind, x / far, z / far) > TABLE.feltRadius) { shut[w] = true; continue; }
      if (stands) {
        const k = n - 1;
        const inOne = inAStandingThing(list, t, x, z, t.p[0] + wx * k * O.stepM, t.p[2] + wz * k * O.stepM);
        if (inOne === 2) shut[w] = true;
        if (inOne) continue;
      }
      if (!clearAt(list, t, kind, card, x, z)) continue;
      d.offX = x;
      d.offZ = z;
      return slipOffCard(things, t, kind, h);
    }
  }
  // Nowhere to go: it is left where it is.
  d.offCardM = O.mostM;
  return null;
};
/**
 * A THING THAT SLIDES TOWARD THE RANKING CARD STOPS AT ITS EDGE (the lead's B1342, 3, Dec 6, 2026: "keep the
 * rule that no thing lies on the card or under it, and make a shoved thing stop at the card's edge instead (its
 * speed into the card taken off as its rim reaches the edge)"). Before, a thing shoved toward the card slid on
 * to it and `slipOffCard` then slid it back to where it began.
 *
 * For a thing that lies on something beside the card (its underside lower than the card's top; a thing that
 * has come down on the card's top is `slipOffCard`'s), is clear of the card now (`clearOfCard`, with the same
 * outlines and the same `clearM`) and would not be after this step of length `h`: its speed toward the card,
 * along the card's side it is clear of, is cut to what brings its rim to `clearM` from the edge; what it has
 * along the edge it keeps. For the ranking card itself, sliding toward any thing that lies or stands: its
 * speed is cut to what brings it to the last place where it is clear of every thing (by halving, 12 times).
 * Called with the thing's speed for this step already set; it changes `t.v` only.
 */
const stopAtCard = (things: ThingsSlice, t: Thing, kind: Kind, h: number): void => {
  if (t.v[0] === 0 && t.v[2] === 0) return;
  const list = things.list;
  if (t.kind === RANKING) {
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
    return;
  }
  if (list[rankingAt]?.kind !== RANKING) rankingAt = list.findIndex((g) => g && g.kind === RANKING);
  const card = rankingAt < 0 ? undefined : list[rankingAt];
  if (!card || !lies(card) || !card.asleep) return;
  const dx = t.p[0] - card.p[0];
  const dz = t.p[2] - card.p[2];
  if (dx > 0.4 || dx < -0.4 || dz > 0.4 || dz < -0.4) return;
  if (t.p[1] - halfOf(t) >= card.p[1] + halfOf(card) - 1e-6) return;
  const size = kindOf(RANKING).size;
  const ax = qTurn(card.q, [1, 0, 0]);
  const az = qTurn(card.q, [0, 0, 1]);
  const du = dx * ax[0] + dz * ax[2];
  const dv = dx * az[0] + dz * az[2];
  const ru = size[0] / 2 + reachOf(t, kind, ax[0], ax[2]) + OFF_THE_CARD.clearM;
  const rv = size[2] / 2 + reachOf(t, kind, az[0], az[2]) + OFF_THE_CARD.clearM;
  const clearU = du >= ru || du <= -ru;
  const clearV = dv >= rv || dv <= -rv;
  if (!clearU && !clearV) return;
  let vu = t.v[0] * ax[0] + t.v[2] * ax[2];
  let vv = t.v[0] * az[0] + t.v[2] * az[2];
  const nu = du + vu * h;
  const nv = dv + vv * h;
  if (nu >= ru || nu <= -ru || nv >= rv || nv <= -rv) return;
  // It would come over the card on this step: to the edge and no farther (a hair outside it, so that it reads clear).
  const hair = 1e-9;
  if (clearU) vu = ((du > 0 ? ru + hair : -ru - hair) - du) / h;
  else vv = ((dv > 0 ? rv + hair : -rv - hair) - dv) / h;
  t.v[0] = ax[0] * vu + az[0] * vv;
  t.v[2] = ax[2] * vu + az[2] * vv;
};

const stepOne = (things: ThingsSlice, t: Thing, h: number, tick?: number) => {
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
  const top = supportOf(things.list, t);
  const onSomething = t.p[1] - half <= top + SIM.eps && t.v[1] <= 0;
  if (onSomething) {
    t.p[1] = Math.min(ROOM.ceiling - half, top + half);
    t.v[1] = 0;
    // Sliding or rolling: the surface slows it by a fixed amount each step and stops it dead at the end.
    const speed = Math.hypot(t.v[0], t.v[2]);
    const slow = (tipped(t) ? 0.08 : kind.drag) * SIM.gravity * h;
    if (speed <= slow) {
      t.v[0] = 0;
      t.v[2] = 0;
    } else {
      const keep = (speed - slow) / speed;
      t.v[0] *= keep;
      t.v[2] *= keep;
    }
    if (t.w[0] !== 0 || t.w[1] !== 0 || t.w[2] !== 0 || t.kind === "card") settleTurn(t, kind);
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
      } else stopAtCard(things, t, kind, h);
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
      // Tumbling in the air.
      const wn = Math.hypot(t.w[0], t.w[1], t.w[2]);
      if (wn > 0) t.q = qUnit(qMul(qAxis([t.w[0] / wn, t.w[1] / wn, t.w[2] / wn], wn * h), t.q));
    }
  }
  t.v = clampVelocity(t.v, t.data.letGo === true ? SIM.letGoSpeed : SIM.maxSpeed);
  const dx = t.v[0] * h;
  const dy = t.v[1] * h;
  const dz = t.v[2] * h;
  const far = Math.hypot(dx, dy, dz);
  if (!Number.isFinite(far) || far === 0) return;
  const pieces = Math.max(1, Math.ceil(far / SIM.pieceM));
  for (let i = 0; i < pieces; i++) movePiece(things, t, t.v[0] * h / pieces, t.v[1] * h / pieces, t.v[2] * h / pieces, kind, tick);
};

/** Two things nearer than this to touching are apart: a millionth of a millimetre. */
const TOUCHING_M = 1e-9;
/** Things that are not flat push each other apart, seen from above, and the tall ones may go over. */
const pushApart = (things: ThingsSlice, tick?: number) => {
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
      const d = Math.hypot(nx, nz);
      // Touching counts as apart: two things pushed apart come to lie at their radii's sum less a rounding
      // (MEASURED: 0.046999999999999986 for 0.047), and a push of that length moves neither. Without this
      // they woke each other on every tick and never slept.
      if (d >= ra + rb - TOUCHING_M) continue;
      if (d > 1e-9) { nx /= d; nz /= d; } else { nx = 1; nz = 0; }
      const ma = kindOf(a.kind).mass;
      const mb = kindOf(b.kind).mass;
      const closing = (a.v[0] - b.v[0]) * nx + (a.v[2] - b.v[2]) * nz;
      if (closing > 0) {
        const push = (1.3 * closing) / (1 / ma + 1 / mb);
        a.v[0] -= (push / ma) * nx;
        a.v[2] -= (push / ma) * nz;
        b.v[0] += (push / mb) * nx;
        b.v[2] += (push / mb) * nz;
        for (const [t, dv] of [[a, push / ma], [b, push / mb]] as const) {
          if (kindOf(t.kind).tips && !tipped(t) && dv > SIM.tipSpeed) tipOver(things, t);
        }
        if (closing > SIM.bounceMin) sayImpact(things, a, "hit", q3(a.p), closing, b.id, tick);
      }
      // Apart, by weight, each along the line between them; a solid in the way stops its share.
      const over = ra + rb - d;
      const shareA = mb / (ma + mb);
      wake(a);
      wake(b);
      movePiece(things, a, -nx * over * shareA, 0, -nz * over * shareA, kindOf(a.kind), tick);
      movePiece(things, b, nx * over * (1 - shareA), 0, nz * over * (1 - shareA), kindOf(b.kind), tick);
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
  say(things, { what: "tipped", id: t.id, at: q3(t.p), speed: Math.hypot(vx, vz), on: String(t.data.on ?? "felt") });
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
const WHERE_CODE: Record<string, number> = { table: 1, floor: 2, hand: 3, man: 4, air: 5, away: 6 };
const flagsOf = (t: Thing): number => (t.asleep ? 1 : 0) + (t.heldBy !== null ? 2 : 0) + (t.data?.path ? 4 : 0) + (t.data?.tip === true ? 8 : 0) + 16 * (WHERE_CODE[t.where] ?? 7);
const remember = (things: ThingsSlice) => {
  const list = things.list;
  let s = seen.get(things);
  if (!s || s.ids.length !== list.length) {
    s = { ids: new Array<string>(list.length), kinds: new Array<string>(list.length), n: new Float64Array(list.length * SEEN_PER) };
    seen.set(things, s);
  }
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
 * The places (x, z, old and new) where something is not as the last step left it; null when the slice
 * was never seen or its list is another list (then everything is looked at).
 */
const changedSince = (things: ThingsSlice): number[] | null => {
  const s = seen.get(things);
  const list = things.list;
  anyChange = false;
  if (!s || s.ids.length !== list.length) return null;
  const out: number[] = [];
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const o = i * SEEN_PER;
    if (!t || s.ids[i] !== t.id || s.kinds[i] !== t.kind) return null;
    const n = s.n;
    const px = t.p?.[0] ?? NaN;
    const py = t.p?.[1] ?? NaN;
    const pz = t.p?.[2] ?? NaN;
    const qx = t.q?.[0] ?? NaN;
    const qy = t.q?.[1] ?? NaN;
    const qz = t.q?.[2] ?? NaN;
    const qw = t.q?.[3] ?? NaN;
    const flags = flagsOf(t);
    if (n[o] === px && n[o + 1] === py && n[o + 2] === pz && n[o + 3] === qx && n[o + 4] === qy && n[o + 5] === qz && n[o + 6] === qw && n[o + 7] === flags) continue;
    anyChange = true;
    // A thing that held nothing up before and holds nothing up now (in a hand, on a computed path, in the air,
    // with a man, put away: pileUnder passes each of these by), and is not itself a free sleeper now, changes
    // no sleeper's support: its move is not a place to look near. A card flying along its path is the case
    // that costs: without this every card of the deck was measured against the deck on every tick of a deal.
    if (holdsNothingUp(n[o + 7]) && holdsNothingUp(flags) && !isFreeSleeper(flags)) continue;
    out.push(n[o], n[o + 2], px, pz);
  }
  return out;
};
/** Set by changedSince: true when anything at all is not as the last step left it, a place to look near or not. */
let anyChange = false;
/** By its flags (flagsOf): held, on a path, or anywhere but on the table or the floor. pileUnder's own three reasons. */
const holdsNothingUp = (flags: number): boolean => {
  const where = Math.floor(flags / 16);
  return (flags & 2) !== 0 || (flags & 4) !== 0 || (where !== WHERE_CODE.table && where !== WHERE_CODE.floor);
};
/** By its flags: asleep and one the solver moves (isFree: not held, not on a path, on the table, on the floor or in the air). */
const isFreeSleeper = (flags: number): boolean => {
  const where = Math.floor(flags / 16);
  return (flags & 1) !== 0 && (flags & 2) === 0 && (flags & 4) === 0 && (where === WHERE_CODE.table || where === WHERE_CODE.floor || where === WHERE_CODE.air);
};

/** Forgets what the step last saw of a slice, so that the next step looks at everything: for the test that the memory changes nothing. */
export const forgetWhatWasSeen = (things: ThingsSlice): void => void seen.delete(things);

/** One tick of every free thing: the substeps of the fixed clock, then what rests goes to sleep, then what lost its support wakes. */
export const stepFreeThings = (things: ThingsSlice, clock: ClockNumbers, tick?: number) => {
  const h = 1 / (clock.tickHz * clock.physicsSubsteps);
  const list = things.list;
  // Nothing free is awake: no substep moves anything and no pair is pushed apart (a pair needs one awake).
  let awake = false;
  for (let i = 0; i < list.length && !awake; i++) awake = Boolean(list[i] && !list[i].asleep && isFree(list[i]));
  if (awake) {
    for (let s = 0; s < clock.physicsSubsteps; s++) {
      for (const t of list) if (isFree(t) && !t.asleep) stepOne(things, t, h, tick);
      pushApart(things, tick);
    }
    for (const t of list) {
      if (!isFree(t) || t.asleep) continue;
      if (!t.data) t.data = {};
      const ground = groundAt(t.p[0], t.p[2]);
      const on = undersideOf(t) <= supportOf(list, t) + SIM.eps;
      const was = t.where;
      t.where = !on ? "air" : ground.name === "floor" ? "floor" : "table";
      if (on) t.data.on = ground.name;
      if (t.where === "table" && "leftTable" in t.data) delete t.data.leftTable;
      if (t.where === "floor" && was !== "floor" && t.data.leftTable !== true) {
        t.data.leftTable = true;
        say(things, { what: "left_table", id: t.id, at: q3(t.p), speed: Math.hypot(t.v[0], t.v[1], t.v[2]), on: "floor" });
      }
      const slow = on && Math.hypot(t.v[0], t.v[1], t.v[2]) < SIM.restSpeed;
      t.data.rest = slow ? Number(t.data.rest ?? 0) + 1 : 0;
      if (slow && Number(t.data.rest) >= SIM.restTicks) {
        t.v = [0, 0, 0];
        settleTurn(t, kindOf(t.kind));
        // Laid to rest by rule: on the top under it and on the flat things lying lower there.
        t.p[1] = Math.min(ROOM.ceiling - halfOf(t), supportOf(list, t) + halfOf(t));
        t.asleep = true;
        forgetOffCard(t);
      }
    }
  }
  // A thing at rest whose support has changed (the card under it was taken, a card slid in under it) wakes:
  // after every tick nothing that sleeps is off what is under it. What holds a thing up lies within FAR of
  // its middle (pileUnder), so only the sleepers that changed, or lie that near a change, are looked at.
  const changed = changedSince(things);
  if (changed === null || anyChange) {
    for (const t of list) {
      if (!t || !t.asleep || !isFree(t)) continue;
      if (isBadPos(t.p) || isBadQuat(t.q) || isBadVec3(t.v) || isBadVec3(t.w)) {
        if (isBadPos(t.p)) t.p = keepOut(t.p, halfOf(t), radiusOf(t));
        if (isBadQuat(t.q)) t.q = qUnit(t.q);
        if (isBadVec3(t.v)) t.v = clampVelocity(t.v, SIM.maxSpeed);
        if (isBadVec3(t.w)) t.w = sanitizeSpin(t.w);
        wake(t);
        continue;
      }
      if (changed !== null) {
        let near = false;
        for (let c = 0; c < changed.length && !near; c += 2) near = Math.abs(t.p[0] - changed[c]) <= FAR && Math.abs(t.p[2] - changed[c + 1]) <= FAR;
        if (!near) continue;
      }
      if (Math.abs(undersideOf(t) - supportOf(list, t)) > 1e-6) wake(t);
    }
    remember(things);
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
  for (let s = 0; s < clock.physicsSubsteps; s++) stepOne(scratch, copy, h);
  const ground = groundAt(copy.p[0], copy.p[2]);
  const on = undersideOf(copy) <= supportOf(list, copy) + SIM.eps;
  copy.where = !on ? "air" : ground.name === "floor" ? "floor" : "table";
  const slow = on && Math.hypot(copy.v[0], copy.v[1], copy.v[2]) < SIM.restSpeed;
  copy.data.rest = slow ? Number(copy.data.rest ?? 0) + 1 : 0;
  if (slow && Number(copy.data.rest) >= SIM.restTicks) {
    copy.v = [0, 0, 0];
    copy.asleep = true;
    return true;
  }
  return false;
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
