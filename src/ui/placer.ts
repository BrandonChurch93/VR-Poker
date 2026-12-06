// Where a caption hangs (kit/11-TALK.md, section 6; kit/02-SUBJECT.md, Framing checks): in the room,
// low in front of the man who is speaking and turned to the player; at the edge of view on his side
// when he is out of view; never over a man's face or the player's cards, and never outside the view.
// A pure function of what it is given: no state, no clock, no random number, no browser.
import { config, type ShowcaseConfig } from "../core/config";
import { eyesFovDegrees, gameViews } from "../capture/views";
import type { Quat, Vec3 } from "../core/world";
import { ui } from "./tuning";

/** A box in room space with its sides along the room's axes. */
export interface Box {
  min: Vec3;
  max: Vec3;
}
/** The player's eyes: where they are, which way they look, and how wide the view is. */
export interface SeatView {
  eye: Vec3;
  /** The turn of the head; with no turn it looks toward -z with y up. */
  q: Quat;
  fovXDegrees: number;
  fovYDegrees: number;
}
/** A rectangle on the view: the tangent of the angle from straight ahead, x to the right and y up. */
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface PlacerInput {
  view: SeatView;
  /** The head of the man who is speaking. */
  speaker: Box;
  /** Every face that must stay clear: the three men's (the speaker's among them). */
  faces: Box[];
  /** Additional room boxes captions must not cover (men's hands, held fans). */
  obstacles?: Box[];
  /** Lying table props (ranking_card, house_card, pot money, serve landings): cleared first, yielding to player hands/sleeves when crowded (B1309 4). */
  tableObstacles?: Box[];
  /** Secondary obstacles (player hands/sleeves): cleared whenever a free slot exists, yielding to faces/cards/obstacles only when crowded (B1255 2, B1318 3). */
  softObstacles?: Box[];
  /** The player's cards, or null when he has none. */
  cards: Box | null;
  /** Captions already hanging (boxOfPlacement), when two men speak at once: this one keeps off them too. */
  taken?: Box[];
  /** The caption card's size in capital-letter heights (WordCard.widthCaps, heightCaps). */
  widthCaps: number;
  heightCaps: number;
  /** Optional explicit distance from the eyes in metres (e.g. `look.lens.focusM` for the refusal plate, B555 4d). */
  distanceM?: number;
  /** Optional minimum clearance from the bottom edge of the view in degrees (B555 4b: >= 24 px above 720). */
  bottomMarginDegrees?: number;
  /** Optional: skip the wide captions held-margin so near-hand refusal plates can sit beside a low hand (B912 6). */
  ignoreHeldMargin?: boolean;
  /** Optional: override obstacle standoff in degrees (e.g. 0.5 deg for refusal plate beside padded hand box, B912 6). */
  headRoomDegrees?: number;
  /** B1473 (3)(a) / B1508 (3): keep plate center inside its speaker's horizontal third of the frame ("left" = Vince, "middle" = Sal, "right" = Donnie). */
  sideBand?: "left" | "middle" | "right";
  /** Optional: skip the expensive `forced` fallback when the caller will keep its existing placement on `forced`. */
  skipForced?: boolean;
  /** Optional: skip `trySoft`, `plain`, and `forced` when the caller will keep its existing placement on `softHit`/`forced`. */
  skipSoft?: boolean;
}
export interface Placement {
  /** The middle of the card, in room space, and its turn: it faces the player's eyes, upright. */
  p: Vec3;
  q: Quat;
  /** The card's size in metres. */
  widthM: number;
  heightM: number;
  /** The height of a capital letter in metres, and in degrees as the eyes see the one that looks smallest (in the card's far corner). */
  capM: number;
  capDegrees: number;
  distanceM: number;
  /** True when the speaker is out of view and the caption sits at the edge of view on his side. */
  atEdge: boolean;
  /** True when the view had no free place of this size and the place that covers least was taken. */
  forced: boolean;
  /** True when the chosen place could not clear softObstacles (player hands/sleeves). */
  softHit?: boolean;
  /** True when the chosen place cleared faces and player hands/sleeves by relaxing lying table props. */
  obstacleHit?: boolean;
  /** The card as it lies on the view. */
  rect: Rect;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: Vec3) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
const unit = (a: Vec3): Vec3 => {
  const l = len(a);
  return l > 0 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, -1];
};
/** Turns a vector by a rotation. */
export const turn = (v: Vec3, q: Quat): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
/** The rotation whose x, y and z axes are these three unit vectors. */
const quatOfAxes = (x: Vec3, y: Vec3, z: Vec3): Quat => {
  const m00 = x[0], m10 = x[1], m20 = x[2];
  const m01 = y[0], m11 = y[1], m21 = y[2];
  const m02 = z[0], m12 = z[1], m22 = z[2];
  const trace = m00 + m11 + m22;
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1);
    return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s];
  }
  if (m00 > m11 && m00 > m22) {
    const s = 2 * Math.sqrt(1 + m00 - m11 - m22);
    return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = 2 * Math.sqrt(1 + m11 - m00 - m22);
    return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11);
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
};

/** A point of the room as the eyes see it: x right, y up, z ahead, in metres. */
const seen = (view: SeatView, p: Vec3): Vec3 => {
  const v = turn(sub(p, view.eye), back(view.q));
  return [v[0], v[1], -v[2]];
};
const NEAR = 0.02;
/** The rectangle some points of the room cover on the view; null when all of them are behind the eyes. */
const rectOfPoints = (view: SeatView, points: Vec3[]): Rect | null => {
  let any = false;
  const r: Rect = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const p of points) {
    const s = seen(view, p);
    if (s[2] > NEAR) any = true;
    // A point beside or behind the eyes is taken as far out to its side as can be: never smaller than it is.
    const z = Math.max(s[2], NEAR);
    r.x0 = Math.min(r.x0, s[0] / z);
    r.x1 = Math.max(r.x1, s[0] / z);
    r.y0 = Math.min(r.y0, s[1] / z);
    r.y1 = Math.max(r.y1, s[1] / z);
  }
  return any ? r : null;
};
/** The rectangle a box of the room covers on the view; null when it is behind the eyes (allocation-free). */
export const rectOfBox = (view: SeatView, box: Box): Rect | null => {
  const [qx, qy, qz, qw] = [-view.q[0], -view.q[1], -view.q[2], view.q[3]];
  const [ex, ey, ez] = view.eye;
  // Rotation matrix rows for back(view.q)
  const xx = qx * qx, yy = qy * qy, zz = qz * qz;
  const xy = qx * qy, xz = qx * qz, yz = qy * qz;
  const wx = qw * qx, wy = qw * qy, wz = qw * qz;
  const r00 = 1 - 2 * (yy + zz), r01 = 2 * (xy - wz), r02 = 2 * (xz + wy);
  const r10 = 2 * (xy + wz), r11 = 1 - 2 * (xx + zz), r12 = 2 * (yz - wx);
  const r20 = 2 * (xz - wy), r21 = 2 * (yz + wx), r22 = 1 - 2 * (xx + yy);

  let any = false;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const xs0 = box.min[0] - ex, xs1 = box.max[0] - ex;
  const ys0 = box.min[1] - ey, ys1 = box.max[1] - ey;
  const zs0 = box.min[2] - ez, zs1 = box.max[2] - ez;
  for (let ix = 0; ix < 2; ix++) {
    const dx = ix === 0 ? xs0 : xs1;
    for (let iy = 0; iy < 2; iy++) {
      const dy = iy === 0 ? ys0 : ys1;
      for (let iz = 0; iz < 2; iz++) {
        const dz = iz === 0 ? zs0 : zs1;
        const sx = r00 * dx + r01 * dy + r02 * dz;
        const sy = r10 * dx + r11 * dy + r12 * dz;
        const sz = -(r20 * dx + r21 * dy + r22 * dz);
        if (sz > NEAR) any = true;
        const z = sz > NEAR ? sz : NEAR;
        const px = sx / z;
        const py = sy / z;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
    }
  }
  return any ? { x0, y0, x1, y1 } : null;
};
/** The edges of the view. */
export const viewRect = (view: SeatView): Rect => {
  const tx = Math.tan(rad(view.fovXDegrees) / 2);
  const ty = Math.tan(rad(view.fovYDegrees) / 2);
  return { x0: -tx, y0: -ty, x1: tx, y1: ty };
};
export const overlaps = (a: Rect, b: Rect, margin = 0): boolean => a.x0 < b.x1 + margin && a.x1 > b.x0 - margin && a.y0 < b.y1 + margin && a.y1 > b.y0 - margin;
export const inside = (a: Rect, outer: Rect, margin = 0): boolean => a.x0 >= outer.x0 + margin && a.x1 <= outer.x1 - margin && a.y0 >= outer.y0 + margin && a.y1 <= outer.y1 - margin;

/** Precomputed image-plane right/up axes in view and world space for zero-allocation grid projection (B690 2e). */
interface ViewBasis {
  vrx: number; vry: number; vrz: number;
  vux: number; vuy: number; vuz: number;
  r00: number; r01: number; r02: number;
  r10: number; r11: number; r12: number;
  r20: number; r21: number; r22: number;
  arx: number; ary: number; arz: number;
  aux: number; auy: number; auz: number;
}
const makeViewBasis = (view: SeatView): ViewBasis => {
  const qx = -view.q[0], qy = -view.q[1], qz = -view.q[2], qw = view.q[3];
  const xx = qx * qx, yy = qy * qy, zz = qz * qz;
  const xy = qx * qy, xz = qx * qz, yz = qy * qz;
  const wx = qw * qx, wy = qw * qy, wz = qw * qz;
  const r00 = 1 - 2 * (yy + zz), r01 = 2 * (xy - wz), r02 = 2 * (xz + wy);
  const r10 = 2 * (xy + wz), r11 = 1 - 2 * (xx + zz), r12 = 2 * (yz - wx);
  const r20 = 2 * (xz - wy), r21 = 2 * (yz + wx), r22 = 1 - 2 * (xx + yy);
  // B690 (2)(e): facing = camera's own +z (opposite view forward, row 2 of R = [r20, r21, r22])
  // so circular portraits project 1:1 round everywhere in the viewport without vertical squeeze.
  const fx = r20, fy = r21, fz = r22;
  const rl = Math.sqrt(fz * fz + fx * fx);
  let rx: number, ry: number, rz: number;
  if (rl > 1e-6) {
    rx = fz / rl; ry = 0; rz = -fx / rl;
  } else {
    const fl = Math.sqrt(r00 * r00 + r01 * r01 + r02 * r02) || 1;
    rx = r00 / fl; ry = r01 / fl; rz = r02 / fl;
  }
  const ux = fy * rz - fz * ry;
  const uy = fz * rx - fx * rz;
  const uz = fx * ry - fy * rx;
  return {
    vrx: r00 * rx + r01 * ry + r02 * rz,
    vry: r10 * rx + r11 * ry + r12 * rz,
    vrz: r20 * rx + r21 * ry + r22 * rz,
    vux: r00 * ux + r01 * uy + r02 * uz,
    vuy: r10 * ux + r11 * uy + r12 * uz,
    vuz: r20 * ux + r21 * uy + r22 * uz,
    r00, r01, r02,
    r10, r11, r12,
    r20, r21, r22,
    arx: Math.abs(rx), ary: Math.abs(ry), arz: Math.abs(rz),
    aux: Math.abs(ux), auy: Math.abs(uy), auz: Math.abs(uz),
  };
};

/** Zero-allocation 2D view rectangle of a card hung at (x, y) written into `out` (mathematically identical to `hang(...).rect`). */
const hangRectInto = (b: ViewBasis, x: number, y: number, distanceM: number, halfW: number, halfH: number, out: Rect): Rect => {
  // R^T is orthonormal, so |R^T * [x, y, -1]| = sqrt(x*x + y*y + 1).
  const s = distanceM / Math.sqrt(x * x + y * y + 1);
  if (Math.abs(b.vrz) < 1e-12 && Math.abs(b.vuz) < 1e-12 && s > NEAR) {
    const invS = 1 / s;
    const rx = (Math.abs(b.vrx * halfW) + Math.abs(b.vux * halfH)) * invS;
    const ry = (Math.abs(b.vry * halfW) + Math.abs(b.vuy * halfH)) * invS;
    out.x0 = x - rx;
    out.x1 = x + rx;
    out.y0 = y - ry;
    out.y1 = y + ry;
    return out;
  }
  const px = x * s, py = y * s, pz = -s;
  const hwx = b.vrx * halfW, hwy = b.vry * halfW, hwz = b.vrz * halfW;
  const hhx = b.vux * halfH, hhy = b.vuy * halfH, hhz = b.vuz * halfH;

  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 4; i++) {
    const sw = (i & 1) === 0 ? 1 : -1;
    const sh = (i & 2) === 0 ? 1 : -1;
    const cx = px + sw * hwx + sh * hhx;
    const cy = py + sw * hwy + sh * hhy;
    const cz = -(pz + sw * hwz + sh * hhz);
    const z = cz > NEAR ? cz : NEAR;
    const qx = cx / z;
    const qy = cy / z;
    if (qx < x0) x0 = qx;
    if (qx > x1) x1 = qx;
    if (qy < y0) y0 = qy;
    if (qy > y1) y1 = qy;
  }
  out.x0 = x0; out.y0 = y0; out.x1 = x1; out.y1 = y1;
  return out;
};

/** The card hung at a point of the view (x and y as tangents), a given distance from the eyes. */
const hang = (view: SeatView, x: number, y: number, distanceM: number, widthM: number, heightM: number) => {
  const ahead = unit(turn([x, y, -1], view.q));
  const p = add(view.eye, mul(ahead, distanceM));
  // Level with the room (B351) and parallel to the camera image plane (B690 (2)(e)):
  // facing = camera's own +z (opposite view forward), so circular portrait rings project 1:1 round
  // at every viewport elevation/azimuth without vertical perspective squeeze (64x71 -> round) or keystoning.
  const facing = unit(turn([0, 0, 1], view.q));
  const rawRight = cross([0, 1, 0], facing);
  const right = len(rawRight) > 1e-6 ? unit(rawRight) : unit(turn([1, 0, 0], view.q));
  const up = cross(facing, right);
  const hw = mul(right, widthM / 2);
  const hh = mul(up, heightM / 2);
  const rect = rectOfPoints(view, [add(add(p, hw), hh), add(sub(p, hw), hh), sub(add(p, hw), hh), sub(sub(p, hw), hh)]) as Rect;
  return { p, q: quatOfAxes(right, up, facing), rect };
};

interface ProjectedInput {
  faces: Rect[];
  facesBB: Rect | null;
  obstacles: Rect[];
  obstaclesBB: Rect | null;
  tableObstacles: Rect[];
  tableBB: Rect | null;
  softObstacles: Rect[];
  softBB: Rect | null;
  taken: Rect[];
  speaker: Rect | null;
  cards: Rect | null;
}

const unionRects = (list: Rect[]): Rect | null => {
  if (list.length === 0) return null;
  let x0 = list[0].x0, y0 = list[0].y0, x1 = list[0].x1, y1 = list[0].y1;
  for (let i = 1; i < list.length; i++) {
    const r = list[i];
    if (r.x0 < x0) x0 = r.x0;
    if (r.y0 < y0) y0 = r.y0;
    if (r.x1 > x1) x1 = r.x1;
    if (r.y1 > y1) y1 = r.y1;
  }
  return { x0, y0, x1, y1 };
};

const projectInput = (input: PlacerInput): ProjectedInput => {
  const { view } = input;
  const faces: Rect[] = [];
  for (const f of input.faces) {
    const r = rectOfBox(view, f);
    if (r) faces.push(r);
  }
  const obstacles: Rect[] = [];
  if (input.obstacles) {
    for (const o of input.obstacles) {
      const r = rectOfBox(view, o);
      if (r) obstacles.push(r);
    }
  }
  const tableObstacles: Rect[] = [];
  if (input.tableObstacles) {
    for (const o of input.tableObstacles) {
      const r = rectOfBox(view, o);
      if (r) tableObstacles.push(r);
    }
  }
  const softObstacles: Rect[] = [];
  if (input.softObstacles) {
    for (const o of input.softObstacles) {
      const r = rectOfBox(view, o);
      if (r) softObstacles.push(r);
    }
  }
  const taken: Rect[] = [];
  if (input.taken) {
    for (const t of input.taken) {
      const r = rectOfBox(view, t);
      if (r) taken.push(r);
    }
  }
  return {
    faces,
    facesBB: unionRects(faces),
    obstacles,
    obstaclesBB: unionRects(obstacles),
    tableObstacles,
    tableBB: unionRects(tableObstacles),
    softObstacles,
    softBB: unionRects(softObstacles),
    taken,
    speaker: rectOfBox(view, input.speaker),
    cards: input.cards ? rectOfBox(view, input.cards) : null,
  };
};

/** Is a caption already hanging at `placed` still good for this view: inside it, off the faces and the cards? */
const cornersOfPlacement = (placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): Vec3[] => {
  const right = turn([1, 0, 0], placed.q);
  const up = turn([0, 1, 0], placed.q);
  const hw = mul(right, placed.widthM / 2);
  const hh = mul(up, placed.heightM / 2);
  return [add(add(placed.p, hw), hh), add(sub(placed.p, hw), hh), sub(add(placed.p, hw), hh), sub(sub(placed.p, hw), hh)];
};

/** The box around a hanging caption, for the next caption to keep off (PlacerInput.taken). */
export const boxOfPlacement = (placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): Box => {
  const pts = cornersOfPlacement(placed);
  const of = (pick: (...n: number[]) => number): Vec3 => [pick(...pts.map((p) => p[0])), pick(...pts.map((p) => p[1])), pick(...pts.map((p) => p[2]))];
  return { min: of(Math.min), max: of(Math.max) };
};

/** The rectangle a hanging caption covers on the view; null when behind the eyes. */
export const rectOfPlacement = (view: SeatView, placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): Rect | null => {
  const pts = cornersOfPlacement(placed);
  if (pts.some((p) => seen(view, p)[2] <= NEAR)) return null;
  return rectOfPoints(view, pts);
};

export const stillGood = (input: PlacerInput, placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): boolean => {
  const rect = rectOfPlacement(input.view, placed);
  if (rect === null) return false;
  const edge = viewRect(input.view);
  const margin = Math.tan(rad(ui.caption.marginDegrees));
  if (!inside(rect, edge, margin)) return false;
  const proj = projectInput(input);
  if (!clearOfProjected(edge, proj, rect, 0, true, 0)) return false;
  const br = rectOfBox(input.view, boxOfPlacement(placed));
  if (br) {
    for (let i = 0; i < proj.faces.length; i++) if (overlaps(br, proj.faces[i])) return false;
    if (proj.speaker && overlaps(br, proj.speaker)) return false;
  }
  return true;
};

/** Is a caption hanging at `placed` wholly inside this view, whatever it lies over? */
export const stillInView = (view: SeatView, placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): boolean => {
  const pts = cornersOfPlacement(placed);
  if (pts.some((p) => seen(view, p)[2] <= NEAR)) return false;
  const rect = rectOfPoints(view, pts);
  return rect !== null && inside(rect, viewRect(view));
};

/**
 * `room` is more free space kept around the faces, in degrees: asked for when a caption is first hung, so a head that sways does not at once push it away.
 * `edge` is the view rectangle (already inset by `held` degrees when placing a new caption).
 */
const BASE_MARGIN = Math.tan(rad(ui.caption.marginDegrees));

const clearOfProjectedFast = (
  edge: Rect,
  proj: ProjectedInput,
  rect: Rect,
  margin: number,
  off: number,
  cardOff: number,
  checkSoft: boolean,
  sp: number,
  checkTable: boolean,
): boolean => {
  if (!inside(rect, edge, margin)) return false;
  if (proj.speaker && overlaps(rect, proj.speaker, off)) return false;
  if (proj.cards && overlaps(rect, proj.cards, cardOff)) return false;
  if (proj.facesBB && overlaps(rect, proj.facesBB, off)) {
    for (let i = 0; i < proj.faces.length; i++) {
      if (overlaps(rect, proj.faces[i], off)) return false;
    }
  }
  if (proj.obstaclesBB && overlaps(rect, proj.obstaclesBB, off)) {
    for (let i = 0; i < proj.obstacles.length; i++) {
      if (overlaps(rect, proj.obstacles[i], off)) return false;
    }
  }
  if (checkTable && proj.tableBB && overlaps(rect, proj.tableBB, off)) {
    for (let i = 0; i < proj.tableObstacles.length; i++) {
      if (overlaps(rect, proj.tableObstacles[i], off)) return false;
    }
  }
  if (checkSoft && proj.softBB && overlaps(rect, proj.softBB, sp)) {
    for (let i = 0; i < proj.softObstacles.length; i++) {
      if (overlaps(rect, proj.softObstacles[i], sp)) return false;
    }
  }
  for (let i = 0; i < proj.taken.length; i++) {
    if (overlaps(rect, proj.taken[i], margin)) return false;
  }
  return true;
};

const clearOfProjected = (edge: Rect, proj: ProjectedInput, rect: Rect, room = 0, checkSoft = true, softPad?: number, checkTable = true): boolean => {
  const off = room === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + room));
  const cardOff = room >= ui.caption.headRoomDegrees ? Math.tan(rad(ui.caption.marginDegrees + 1)) : BASE_MARGIN;
  return clearOfProjectedFast(edge, proj, rect, BASE_MARGIN, off, cardOff, checkSoft, softPad ?? BASE_MARGIN, checkTable);
};

// Reusable scratch buffers for placeCaption's grid memoization (zero per-call allocation).
// gridState: 0 = unvisited, 1 = hard-blocked at room=0 / outside bounds, 2 = hard-clear at room=0.
let gridStateBuf = new Uint8Array(8192);
let gridDataBuf = new Float64Array(8192 * 5);
const ensureGridBuf = (n: number): void => {
  if (n > gridStateBuf.length) {
    const next = Math.max(n, gridStateBuf.length * 2);
    gridStateBuf = new Uint8Array(next);
    gridDataBuf = new Float64Array(next * 5);
  }
};

/**
 * The height in metres of a capital letter on a flat card of words that faces the eyes from
 * distanceM away, so that the capital that looks smallest (the one in the card's far corner) still
 * stands `degrees` tall to the eyes: no letter is under config captions.textHeightDegrees. A flat card's
 * letters look bigger toward its middle (by the square of the cosine of the angle off it), so the letters
 * in the middle of the card stand a little taller: capDegreesAtMiddle says how much.
 *
 * Decision B35 (the lead, Dec 2, 2026): config captions.textHeightDegrees is a FLOOR met by the smallest
 * letter of a card: 1.40 degrees at the far corner, 1.44 to 1.48 in the middle of a wide caption
 * (kit/03-METHOD.md says the text height "meets" the number). Do not move the unit to the card's middle:
 * the corners of a caption then stand 1.34, of the help card 1.29, of the ranking card 1.28 (MEASURED).
 */
export const capMetresFor = (widthCaps: number, heightCaps: number, distanceM: number, degrees: number): number => {
  const want = rad(degrees);
  let capM = 2 * distanceM * Math.tan(want / 2);
  for (let i = 0; i < 12; i++) {
    const w = (widthCaps * capM) / 2;
    const h = (heightCaps * capM) / 2;
    const top: Vec3 = [w, h, -distanceM];
    const foot: Vec3 = [w, h - capM, -distanceM];
    const seenAs = Math.acos(Math.min(1, (top[0] * foot[0] + top[1] * foot[1] + top[2] * foot[2]) / (len(top) * len(foot))));
    capM *= want / seenAs;
  }
  return capM;
};
/** The height in degrees, as the eyes see it, of a capital in the middle of a card whose capitals are capM high. */
export const capDegreesAtMiddle = (distanceM: number, capM: number): number => (2 * Math.atan(capM / 2 / distanceM) * 180) / Math.PI;

let placeCaptionCallCount = 0;
/** Number of times `placeCaption` has run since the last reset (diagnostic counter for B447). */
export const placeCaptionCalls = (): number => placeCaptionCallCount;
/** Resets the `placeCaption` call counter (diagnostic helper for B447). */
export const resetPlaceCaptionCalls = (): void => {
  placeCaptionCallCount = 0;
};

/**
 * Where the caption goes. The first choice is just under the speaker's face; from there the nearest
 * free place is taken, a place lower down before one higher up. A caption is always given a place: when
 * the view has no free place of that size at all, the place that covers least is taken (`forced`), a man's
 * face spared before the player's cards, the cards before another caption, and as much of the card inside
 * the view as can be. A line that is spoken is never left unshown.
 */
/** Resumable 3-stage placement job (B1457 4 / B1473 6): deterministic, bit-identical to `placeCaption`. */
export interface PlaceJob {
  /** Advances one deterministic stage (0: primary, 1: table/soft/plain, 2: forced). Returns Placement when done, or null to resume next tick. */
  step(): Placement | null;
}

export const startPlaceCaption = (input: PlacerInput, c: ShowcaseConfig = config): PlaceJob => {
  placeCaptionCallCount++;
  const { view } = input;
  const t = ui.caption;
  const bounds = viewRect(view);
  const mid: Vec3 = mul(add(input.speaker.min, input.speaker.max), 0.5);
  const away = len(sub(mid, view.eye));
  const distanceM = input.distanceM ?? Math.min(t.farM, Math.max(t.nearM, away * t.depthShare));
  // B690 (2)(e): Image-plane-aligned cards keep circular portraits 1:1 round everywhere in the frame.
  // Vertical foreshortening at (x, y) on an image-plane card is hypot(x, 1) / hypot(x, y, 1), so sizing
  // capM for each candidate (x, y) keeps center cards uninflated while guaranteeing >= textHeightDegrees
  // at every corner without growing post-search.
  const baseCapM = 2 * distanceM * Math.tan(rad(c.captions.textHeightDegrees) / 2);
  const wantRad = rad(c.captions.textHeightDegrees) * 1.026;
  const halfWCaps = input.widthCaps * 0.5;
  const halfHCaps = input.heightCaps * 0.5;
  const capAt = (x: number, y: number): number => {
    const zc = distanceM / Math.sqrt(x * x + y * y + 1);
    const px = (x < 0 ? -x : x) * zc;
    const py = (y < 0 ? -y : y) * zc;
    const zc2 = zc * zc;
    // Two fixed-point steps give the exact worst-corner capM for this image-plane-aligned card.
    let cM = baseCapM;
    for (let k = 0; k < 2; k++) {
      const cx = px + halfWCaps * cM;
      const cy = py + halfHCaps * cM;
      const r2 = cx * cx + cy * cy + zc2;
      cM = (wantRad * r2) / Math.sqrt(cx * cx + zc2);
    }
    return cM;
  };
  const capM0 = capAt(0, 0);
  const widthM0 = input.widthCaps * capM0;
  const heightM0 = input.heightCaps * capM0;
  const halfH = heightM0 / 2 / distanceM;
  if (input.bottomMarginDegrees && input.bottomMarginDegrees > 0) {
    const minY0 = -Math.tan(rad(Math.max(1, view.fovYDegrees / 2 - input.bottomMarginDegrees)));
    if (bounds.y0 < minY0) bounds.y0 = minY0;
  }

  // Project all obstacles to 2D view rectangles ONCE before the placement grid search.
  const proj = projectInput(input);
  const head = proj.speaker;
  const s = seen(view, mid);
  const inView = head !== null && s[2] > NEAR && overlaps(head, bounds);
  let wantX: number;
  let wantY: number;
  if (inView && head) {
    wantX = (head.x0 + head.x1) / 2;
    wantY = head.y0 - Math.tan(rad(t.dropDegrees)) - halfH;
  } else {
    // Out of view: the edge of view on his side, at his height as far as the view reaches.
    const side = s[0] >= 0 ? 1 : -1;
    wantX = side * bounds.x1;
    wantY = s[2] > NEAR ? Math.min(bounds.y1, Math.max(bounds.y0, s[1] / s[2])) : 0;
  }

  const step = Math.tan(rad(t.stepDegrees));
  let best: { cost: number; x: number; y: number } | null = null;
  // First with room for the heads to move and for the eyes to turn (the held place), then, if the view has
  // no such place, with less: without the heads' room, then without the eyes', then right up to the plain margin.
  const heldDegrees = input.ignoreHeldMargin ? 0 : c.captions.heldDegrees;
  const heldBounds =
    heldDegrees > 0
      ? viewRect({
          ...view,
          fovXDegrees: Math.max(1, view.fovXDegrees - 2 * heldDegrees),
          fovYDegrees: Math.max(1, view.fovYDegrees - 2 * heldDegrees),
        })
      : bounds;
  if (heldBounds.y0 < bounds.y0) heldBounds.y0 = bounds.y0;
  const basis = makeViewBasis(view);
  const tmpRect: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const tmpBoxRect: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 };
  // B1508 (3): reject any candidate slot whose smallest corner capital stands under captions.textHeightDegrees.
  const cosMinCapRad = Math.cos(rad(c.captions.textHeightDegrees + 1e-4));
  const cosMinCapRadSq = cosMinCapRad * cosMinCapRad;
  const slotMeetsCapBar = (x: number, y: number, cM: number): boolean => {
    const inv = distanceM / Math.sqrt(x * x + y * y + 1);
    const px = x * inv, py = y * inv, pz = -inv;
    const hw = halfWCaps * cM;
    const hh = halfHCaps * cM;
    const hwx = basis.vrx * hw, hwy = basis.vry * hw, hwz = basis.vrz * hw;
    const hhx = basis.vux * hh, hhy = basis.vuy * hh, hhz = basis.vuz * hh;
    const cux = basis.vux * cM, cuy = basis.vuy * cM, cuz = basis.vuz * cM;
    for (let i = 0; i < 4; i++) {
      const sx = (i & 1) === 0 ? -1 : 1;
      const sy = (i & 2) === 0 ? -1 : 1;
      const cx = px + sx * hwx + sy * hhx;
      const cy = py + sx * hwy + sy * hhy;
      const cz = pz + sx * hwz + sy * hhz;
      const ix = cx - sy * cux;
      const iy = cy - sy * cuy;
      const iz = cz - sy * cuz;
      const dot = cx * ix + cy * iy + cz * iz;
      const l2 = (cx * cx + cy * cy + cz * cz) * (ix * ix + iy * iy + iz * iz);
      if (dot > 0 && dot * dot > cosMinCapRadSq * l2) return false;
    }
    return true;
  };
  const boxClearsFaces = (x: number, y: number, cM: number): boolean => {
    if (!slotMeetsCapBar(x, y, cM)) return false;
    const hw = halfWCaps * cM;
    const hh = halfHCaps * cM;
    const inv = distanceM / Math.sqrt(x * x + y * y + 1);
    const vx = x * inv, vy = y * inv, vz = -inv;
    const hx = basis.arx * hw + basis.aux * hh;
    const hy = basis.ary * hw + basis.auy * hh;
    const hz = basis.arz * hw + basis.auz * hh;
    const dx0 = basis.r00 * hx, dx1 = basis.r01 * hy, dx2 = basis.r02 * hz;
    const dy0 = basis.r10 * hx, dy1 = basis.r11 * hy, dy2 = basis.r12 * hz;
    const dz0 = basis.r20 * hx, dz1 = basis.r21 * hy, dz2 = basis.r22 * hz;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    let any = false;
    for (let i = 0; i < 8; i++) {
      const sx = (i & 1) === 0 ? -1 : 1;
      const sy = (i & 2) === 0 ? -1 : 1;
      const sz = (i & 4) === 0 ? -1 : 1;
      const cz = -(vz + sx * dz0 + sy * dz1 + sz * dz2);
      if (cz <= NEAR) continue;
      any = true;
      const qx = (vx + sx * dx0 + sy * dx1 + sz * dx2) / cz;
      const qy = (vy + sx * dy0 + sy * dy1 + sz * dy2) / cz;
      if (qx < x0) x0 = qx;
      if (qx > x1) x1 = qx;
      if (qy < y0) y0 = qy;
      if (qy > y1) y1 = qy;
    }
    if (!any) return true;
    tmpBoxRect.x0 = x0; tmpBoxRect.y0 = y0; tmpBoxRect.x1 = x1; tmpBoxRect.y1 = y1;
    for (let i = 0; i < proj.faces.length; i++) if (overlaps(tmpBoxRect, proj.faces[i])) return false;
    if (proj.speaker && overlaps(tmpBoxRect, proj.speaker)) return false;
    for (let i = 0; i < proj.taken.length; i++) if (overlaps(tmpBoxRect, proj.taken[i])) return false;
    return true;
  };
  const headRoom = input.headRoomDegrees ?? t.headRoomDegrees;
  const minHalfW = ((widthM0 / 2) / distanceM) * 0.85;
  const minHalfH = halfH * 0.85;
  const gridRange = (lo: number, hi: number, base: number, st: number): [number, number] => {
    const k0 = Math.max(0, Math.ceil((lo - base) / st));
    return [base + k0 * st, hi + 1e-9];
  };
  const gridIndexRange = (lo: number, hi: number, base: number, st: number): [number, number] => {
    const k0 = Math.max(0, Math.ceil((lo - base) / st));
    const k1 = Math.floor((hi + 1e-9 - base) / st);
    return [k0, k1];
  };
  // Lazily memoize each (kx, ky) grid cell's capM + projected rect + hard-clear-at-room=0 flag across all passes.
  const maxKx = Math.max(0, Math.floor((bounds.x1 - minHalfW + 1e-9 - bounds.x0) / step)) + 1;
  const maxKy = Math.max(0, Math.floor((bounds.y1 - minHalfH + 1e-9 - bounds.y0) / step)) + 1;
  const gridStride = maxKx + 1;
  const gridTotal = gridStride * (maxKy + 1);
  ensureGridBuf(gridTotal);
  gridStateBuf.fill(0, 0, gridTotal);
  let gridState = gridStateBuf;
  let gridData = gridDataBuf;
  let detached = false;
  const detachBuffers = () => {
    if (!detached) {
      gridState = gridStateBuf.slice(0, gridTotal);
      gridData = gridDataBuf.slice(0, gridTotal * 5);
      detached = true;
    }
  };
  // Exact conservative obstacle pre-marking valid for any camera pitch/yaw/roll:
  // for every (x, y) in bounds, tmpRect.x0 <= x - lbX, tmpRect.x1 >= x + lbX, tmpRect.y0 <= y - lbY, tmpRect.y1 >= y + lbY.
  {
    const maxX = Math.max(Math.abs(bounds.x0), Math.abs(bounds.x1));
    const maxY = Math.max(Math.abs(bounds.y0), Math.abs(bounds.y1));
    const hw0 = widthM0 * 0.5;
    const hh0 = heightM0 * 0.5;
    const maxCz = distanceM + hw0 * Math.abs(basis.vrz) + hh0 * Math.abs(basis.vuz);
    const lbX = (Math.max(0, Math.abs(basis.vrx) - maxX * Math.abs(basis.vrz)) * hw0 / maxCz) * (1 - 1e-6);
    const lbY = (Math.max(0, Math.abs(basis.vuy) - maxY * Math.abs(basis.vuz)) * hh0 / maxCz) * (1 - 1e-6);
    const markBit = (r: Rect, pad: number, bit: number) => {
      const ix0 = Math.max(0, Math.floor((r.x0 - pad - lbX - bounds.x0) / step) + 1);
      const ix1 = Math.min(maxKx, Math.ceil((r.x1 + pad + lbX - bounds.x0) / step) - 1);
      const iy0 = Math.max(0, Math.floor((r.y0 - pad - lbY - bounds.y0) / step) + 1);
      const iy1 = Math.min(maxKy, Math.ceil((r.y1 + pad + lbY - bounds.y0) / step) - 1);
      if (ix0 > ix1 || iy0 > iy1) return;
      if (bit === 3) {
        for (let ky = iy0; ky <= iy1; ky++) {
          const rowOff = ky * gridStride;
          gridState.fill(3, rowOff + ix0, rowOff + ix1 + 1);
        }
      } else {
        for (let ky = iy0; ky <= iy1; ky++) {
          const rowOff = ky * gridStride;
          for (let kx = ix0; kx <= ix1; kx++) gridState[rowOff + kx] |= bit;
        }
      }
    };
    for (let i = 0; i < proj.faces.length; i++) markBit(proj.faces[i], BASE_MARGIN, 3);
    if (proj.speaker) markBit(proj.speaker, BASE_MARGIN, 3);
    for (let i = 0; i < proj.obstacles.length; i++) markBit(proj.obstacles[i], BASE_MARGIN, 3);
    if (proj.cards) markBit(proj.cards, BASE_MARGIN, 3);
    for (let i = 0; i < proj.taken.length; i++) markBit(proj.taken[i], BASE_MARGIN, 3);
    for (let i = 0; i < proj.softObstacles.length; i++) markBit(proj.softObstacles[i], 0, 4);
    for (let i = 0; i < proj.tableObstacles.length; i++) markBit(proj.tableObstacles[i], BASE_MARGIN, 8);
  }
  // gridState bits: 1 = visited (gridData populated), 2 = hard-blocked at room=0 / outside bounds,
  // 4 = softObstacles-blocked at sp=0, 8 = tableObstacles-blocked at room=0,
  // 16 = boxClearsFaces checked, 32 = boxClearsFaces passed.
  const boxClearsFacesCached = (idx: number, x: number, y: number, cM: number): boolean => {
    const st = gridState[idx];
    if ((st & 16) !== 0) return (st & 32) !== 0;
    const ok = boxClearsFaces(x, y, cM);
    gridState[idx] = st | 16 | (ok ? 32 : 0);
    return ok;
  };
  const loadGridCell = (kx: number, ky: number, x: number, y: number, rejectMask: number): number => {
    const idx = ky * gridStride + kx;
    let st = gridState[idx];
    if ((st & rejectMask) !== 0) return -1;
    if ((st & 1) !== 0) {
      const o = idx * 5;
      tmpRect.x0 = gridData[o];
      tmpRect.y0 = gridData[o + 1];
      tmpRect.x1 = gridData[o + 2];
      tmpRect.y1 = gridData[o + 3];
      return gridData[o + 4];
    }
    const cM = capAt(x, y);
    hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect);
    if (!clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, false, BASE_MARGIN, false)) {
      gridState[idx] = 3;
      return -1;
    }
    st |= 1;
    if ((st & 4) === 0 && proj.softBB && overlaps(tmpRect, proj.softBB, 0)) {
      for (let i = 0; i < proj.softObstacles.length; i++) {
        if (overlaps(tmpRect, proj.softObstacles[i], 0)) {
          st |= 4;
          break;
        }
      }
    }
    if ((st & 8) === 0 && proj.tableBB && overlaps(tmpRect, proj.tableBB, BASE_MARGIN)) {
      for (let i = 0; i < proj.tableObstacles.length; i++) {
        if (overlaps(tmpRect, proj.tableObstacles[i], BASE_MARGIN)) {
          st |= 8;
          break;
        }
      }
    }
    gridState[idx] = st;
    const o = idx * 5;
    gridData[o] = tmpRect.x0;
    gridData[o + 1] = tmpRect.y0;
    gridData[o + 2] = tmpRect.x1;
    gridData[o + 3] = tmpRect.y1;
    gridData[o + 4] = cM;
    return (st & rejectMask) !== 0 ? -1 : cM;
  };
  // B1473 (3)(a) / B1508 (3): speaker's horizontal third of the frame for center x.
  const fullW = bounds.x1 - bounds.x0;
  const bandX0 =
    input.sideBand === "middle"
      ? bounds.x0 + fullW / 3
      : input.sideBand === "right"
        ? bounds.x0 + (2 * fullW) / 3
        : bounds.x0;
  const bandX1 =
    input.sideBand === "left"
      ? bounds.x0 + fullW / 3
      : input.sideBand === "middle"
        ? bounds.x0 + (2 * fullW) / 3
        : bounds.x1;
  // Outward-from-(wantX, wantY) 2D grid sweep: finds a low-cost candidate immediately and prunes rows/cols by best.cost.
  const sweepGrid = (
    edge: Rect,
    visitCell: (kx: number, ky: number, x: number, y: number, distCost: number) => void,
    useBand = false,
  ): void => {
    const [ky0, ky1] = gridIndexRange(edge.y0 + minHalfH, edge.y1 - minHalfH, bounds.y0, step);
    const effEdgeX0 = useBand ? bounds.x0 : edge.x0;
    const effEdgeX1 = useBand ? bounds.x1 : edge.x1;
    const minX = useBand ? Math.max(effEdgeX0 + minHalfW, bandX0) : effEdgeX0 + minHalfW;
    const maxX = useBand ? Math.min(effEdgeX1 - minHalfW, bandX1) : effEdgeX1 - minHalfW;
    const [kx0, kx1] = gridIndexRange(minX, maxX, bounds.x0, step);
    if (ky0 > ky1 || kx0 > kx1) return;
    const cy = Math.max(ky0, Math.min(ky1, Math.round((wantY - bounds.y0) / step)));
    const cx = Math.max(kx0, Math.min(kx1, Math.round((wantX - bounds.x0) / step)));
    const visitRow = (ky: number): boolean => {
      const y = bounds.y0 + ky * step;
      const dy = y - wantY;
      const dyCost = dy > 0 ? dy * 2.5 : -dy;
      if (best && dyCost >= best.cost) return false;
      const xCenter = bounds.x0 + cx * step;
      const dxCenter = Math.abs(xCenter - wantX) * 1.25;
      if (!best || dyCost + dxCenter < best.cost) {
        visitCell(cx, ky, xCenter, y, dyCost + dxCenter);
      }
      for (let d = 1; ; d++) {
        let anyX = false;
        const kl = cx - d;
        if (kl >= kx0) {
          const xl = bounds.x0 + kl * step;
          const dc = dyCost + Math.abs(xl - wantX) * 1.25;
          if (!best || dc < best.cost) {
            anyX = true;
            visitCell(kl, ky, xl, y, dc);
          }
        }
        const kr = cx + d;
        if (kr <= kx1) {
          const xr = bounds.x0 + kr * step;
          const dc = dyCost + Math.abs(xr - wantX) * 1.25;
          if (!best || dc < best.cost) {
            anyX = true;
            visitCell(kr, ky, xr, y, dc);
          }
        }
        if (!anyX) break;
      }
      return true;
    };
    visitRow(cy);
    for (let d = 1; ; d++) {
      let anyY = false;
      const kd = cy - d;
      if (kd >= ky0 && visitRow(kd)) anyY = true;
      const ku = cy + d;
      if (ku <= ky1 && visitRow(ku)) anyY = true;
      if (!anyY) break;
    }
  };
  const halfSoftPad = Math.tan(rad(ui.caption.marginDegrees / 2));
  const cardOffWithHeadRoom = Math.tan(rad(ui.caption.marginDegrees + 1));
  const offFull = headRoom === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + headRoom));
  const offHalf = headRoom === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + headRoom / 2));
  const cardOffFull = headRoom >= ui.caption.headRoomDegrees ? cardOffWithHeadRoom : BASE_MARGIN;
  const cardOffHalf = headRoom / 2 >= ui.caption.headRoomDegrees ? cardOffWithHeadRoom : BASE_MARGIN;
  const runCross = (edge: Rect, off: number, cardOff: number, sp: number, cur: { cost: number; x: number; y: number } | null, useBand = false) => {
    let b = cur;
    const tryAt = (x: number, y: number) => {
      if (useBand && (x < bandX0 || x > bandX1)) return;
      const dx = Math.abs(x - wantX);
      const dy = y - wantY;
      const cost = dx * 1.25 + (dy > 0 ? dy * 2.5 : -dy);
      if (b && cost >= b.cost) return;
      const cM = capAt(x, y);
      if (
        clearOfProjectedFast(edge, proj, hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect), BASE_MARGIN, off, cardOff, true, sp, true) &&
        boxClearsFaces(x, y, cM)
      ) {
        b = { cost, x, y };
      }
    };
    const [yStart2, yEnd2] = gridRange(edge.y0 + minHalfH, edge.y1 - minHalfH, bounds.y0, step / 2);
    const [xStart2, xEnd2] = gridRange(
      useBand ? Math.max(edge.x0 + minHalfW, bandX0) : edge.x0 + minHalfW,
      useBand ? Math.min(edge.x1 - minHalfW, bandX1) : edge.x1 - minHalfW,
      bounds.x0,
      step / 2,
    );
    if (wantX >= edge.x0 + minHalfW && wantX <= edge.x1 - minHalfW) {
      for (let y = yStart2; y <= yEnd2; y += step / 2) tryAt(wantX, y);
    }
    if (wantY >= edge.y0 + minHalfH && wantY <= edge.y1 - minHalfH) {
      for (let x = xStart2; x <= xEnd2; x += step / 2) tryAt(x, wantY);
    }
    return b;
  };
  const tryDirect = (edge: Rect, room: number, off: number, cardOff: number, sp: number, useBand = false) => {
    const x = wantX;
    if (useBand && (x < bandX0 || x > bandX1)) return null;
    const y = wantY - Math.tan(rad(room));
    const dx = Math.abs(x - wantX);
    const dy = y - wantY;
    const cost = dx * 1.25 + (dy > 0 ? dy * 2.5 : -dy);
    const cM = capAt(x, y);
    if (
      clearOfProjectedFast(edge, proj, hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect), BASE_MARGIN, off, cardOff, true, sp, true) &&
      boxClearsFaces(x, y, cM)
    ) {
      return { cost, x, y };
    }
    return null;
  };
  let obstacleHit = false;
  let softHit = false;
  let stage = 0;
  let donePlacement: Placement | null = null;
  const finalize = (forcedFlag: boolean): Placement => {
    const found = best as unknown as { cost: number; x: number; y: number };
    const capM = capAt(found.x, found.y);
    const widthM = input.widthCaps * capM;
    const heightM = input.heightCaps * capM;
    const hung = hang(view, found.x, found.y, distanceM, widthM, heightM);
    const rAxis = turn([1, 0, 0], hung.q);
    const uAxis = turn([0, 1, 0], hung.q);
    let minDeg = Infinity;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const corner = add(add(hung.p, mul(rAxis, (sx * widthM) / 2)), mul(uAxis, (sy * heightM) / 2));
        const inward = add(corner, mul(uAxis, -sy * capM));
        const v1 = sub(corner, view.eye);
        const v2 = sub(inward, view.eye);
        const dp = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
        const d = (Math.acos(Math.min(1, Math.max(-1, dp / (len(v1) * len(v2))))) * 180) / Math.PI;
        if (d < minDeg) minDeg = d;
      }
    }
    return {
      p: hung.p,
      q: hung.q,
      widthM,
      heightM,
      capM,
      capDegrees: minDeg,
      distanceM,
      atEdge: !inView,
      forced: forcedFlag,
      softHit,
      obstacleHit,
      rect: hung.rect,
    };
  };
  const shared = (a: Rect, b: Rect, pad = 0) =>
    Math.max(0, Math.min(a.x1, b.x1 + pad) - Math.max(a.x0, b.x0 - pad)) *
    Math.max(0, Math.min(a.y1, b.y1 + pad) - Math.max(a.y0, b.y0 - pad));

  const runStage0 = (): Placement | null => {
  const bandOuter = input.sideBand === "left" || input.sideBand === "right";
  const g1Edge = bandOuter ? bounds : heldBounds;
  for (const useBand of input.sideBand ? [true, false] : [false]) {
  // Group 1 (heldBounds / bounds for sideBand outer): passes [headRoom, headRoom/2, 0] in ONE single grid scan.
  best = tryDirect(g1Edge, headRoom, offFull, cardOffFull, BASE_MARGIN, useBand);
  if (!best) {
    let b0: { cost: number; x: number; y: number } | null = null;
    let b1: { cost: number; x: number; y: number } | null = tryDirect(g1Edge, headRoom / 2, offHalf, cardOffHalf, BASE_MARGIN, useBand);
    let b2: { cost: number; x: number; y: number } | null = tryDirect(g1Edge, 0, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, useBand);
    sweepGrid(g1Edge, (kx, ky, x, y, cost) => {
      if (b0 && cost >= b0.cost) return;
      const cM = loadGridCell(kx, ky, x, y, 14);
      if (cM < 0) return;
      const idx = ky * gridStride + kx;
      if (clearOfProjectedFast(g1Edge, proj, tmpRect, BASE_MARGIN, offFull, cardOffFull, true, BASE_MARGIN, true) && boxClearsFacesCached(idx, x, y, cM)) {
        b0 = { cost, x, y };
        best = b0;
        return;
      }
      if (!b0 && (!b1 || cost < b1.cost)) {
        if (clearOfProjectedFast(g1Edge, proj, tmpRect, BASE_MARGIN, offHalf, cardOffHalf, true, BASE_MARGIN, true) && boxClearsFacesCached(idx, x, y, cM)) {
          b1 = { cost, x, y };
        }
      }
      if (!b0 && !b1 && (!b2 || cost < b2.cost)) {
        if (clearOfProjectedFast(g1Edge, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, true, BASE_MARGIN, true) && boxClearsFacesCached(idx, x, y, cM)) {
          b2 = { cost, x, y };
        }
      }
    }, useBand);
    best = runCross(g1Edge, offFull, cardOffFull, BASE_MARGIN, b0, useBand)
      ?? runCross(g1Edge, offHalf, cardOffHalf, BASE_MARGIN, b1, useBand)
      ?? runCross(g1Edge, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, b2, useBand);
  }
  // Group 2 (bounds): passes [headRoom, 0, halfSoftPad] in ONE single grid scan.
  if (!best) {
    best = tryDirect(bounds, headRoom, offFull, cardOffFull, BASE_MARGIN, useBand);
    if (!best) {
      let b3: { cost: number; x: number; y: number } | null = null;
      let b4: { cost: number; x: number; y: number } | null = tryDirect(bounds, 0, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, useBand);
      let b5: { cost: number; x: number; y: number } | null =
        proj.softObstacles.length > 0 ? tryDirect(bounds, 0, BASE_MARGIN, BASE_MARGIN, halfSoftPad, useBand) : null;
      sweepGrid(bounds, (kx, ky, x, y, cost) => {
        if (b3 && cost >= b3.cost) return;
        const cM = loadGridCell(kx, ky, x, y, 14);
        if (cM < 0) return;
        const idx = ky * gridStride + kx;
        if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, offFull, cardOffFull, true, BASE_MARGIN, true) && boxClearsFacesCached(idx, x, y, cM)) {
          b3 = { cost, x, y };
          best = b3;
          return;
        }
        if (!b3 && (!b4 || cost < b4.cost)) {
          if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, true, BASE_MARGIN, true) && boxClearsFacesCached(idx, x, y, cM)) {
            b4 = { cost, x, y };
          }
        }
        if (!b3 && !b4 && proj.softObstacles.length > 0 && (!b5 || cost < b5.cost)) {
          if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, true, halfSoftPad, true) && boxClearsFacesCached(idx, x, y, cM)) {
            b5 = { cost, x, y };
          }
        }
      }, useBand);
      best = runCross(bounds, offFull, cardOffFull, BASE_MARGIN, b3, useBand)
        ?? runCross(bounds, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, b4, useBand)
        ?? (proj.softObstacles.length > 0 ? runCross(bounds, BASE_MARGIN, BASE_MARGIN, halfSoftPad, b5, useBand) : null);
    }
  }
  if (best) break;
  }
    if (best) return finalize(false);
    return null;
  };
  const runStage1 = (): Placement | null => {
  // B1309 (4): If no slot clears both lying table props and player hands/sleeves, keep faces,
  // men's hands/fans, player cards, taken captions, AND player hands/sleeves strictly clear (0 px overlap)
  // by relaxing only tableObstacles.
  if (!best && proj.softObstacles.length > 0 && proj.tableObstacles.length > 0) {
    const obsMargin = BASE_MARGIN;
    const tableCost = (distCost: number, cur: { cost: number; x: number; y: number } | null): number => {
      const edgePenalty = inside(tmpRect, heldBounds, obsMargin) ? 0 : 20;
      if (cur && edgePenalty + distCost >= cur.cost) return Infinity;
      let o = 0;
      if (proj.tableBB && overlaps(tmpRect, proj.tableBB, 0)) {
        for (let i = 0; i < proj.tableObstacles.length; i++) o += shared(tmpRect, proj.tableObstacles[i]);
      }
      const area = Math.max(1e-12, (tmpRect.x1 - tmpRect.x0) * (tmpRect.y1 - tmpRect.y0));
      return edgePenalty + (o / area) * 15 + distCost;
    };
    // tryTable Group 1 (heldBounds): [headRoom, headRoom/2] in ONE scan.
    let t0: { cost: number; x: number; y: number } | null = null;
    let t1: { cost: number; x: number; y: number } | null = null;
    sweepGrid(heldBounds, (kx, ky, x, y, distCost) => {
      if (t0 && distCost >= t0.cost) return;
      const cM = loadGridCell(kx, ky, x, y, 6);
      if (cM < 0) return;
      const idx = ky * gridStride + kx;
      if (clearOfProjectedFast(heldBounds, proj, tmpRect, BASE_MARGIN, offFull, cardOffFull, true, BASE_MARGIN, false)) {
        const cost = tableCost(distCost, t0);
        if ((!t0 || cost < t0.cost) && boxClearsFacesCached(idx, x, y, cM)) {
          t0 = { cost, x, y };
          best = t0;
          return;
        }
      }
      if (!t0 && (!t1 || distCost < t1.cost)) {
        if (clearOfProjectedFast(heldBounds, proj, tmpRect, BASE_MARGIN, offHalf, cardOffHalf, true, BASE_MARGIN, false)) {
          const cost = tableCost(distCost, t1);
          if ((!t1 || cost < t1.cost) && boxClearsFacesCached(idx, x, y, cM)) {
            t1 = { cost, x, y };
          }
        }
      }
    });
    best = t0 ?? t1;
    // tryTable Group 2 (bounds): [headRoom/BASE, headRoom/2/BASE, headRoom/2/halfSoftPad, headRoom/2/0] in ONE scan.
    if (!best) {
      let t2: { cost: number; x: number; y: number } | null = null;
      let t3: { cost: number; x: number; y: number } | null = null;
      let t4: { cost: number; x: number; y: number } | null = null;
      let t5: { cost: number; x: number; y: number } | null = null;
      sweepGrid(bounds, (kx, ky, x, y, distCost) => {
        if (t2 && distCost >= t2.cost) return;
        const cM = loadGridCell(kx, ky, x, y, 6);
        if (cM < 0) return;
        const idx = ky * gridStride + kx;
        if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, offFull, cardOffFull, true, BASE_MARGIN, false)) {
          const cost = tableCost(distCost, t2);
          if ((!t2 || cost < t2.cost) && boxClearsFacesCached(idx, x, y, cM)) {
            t2 = { cost, x, y };
            best = t2;
            return;
          }
        }
        if (t2) return;
        // All three remaining tiers share offHalf & cardOffHalf; check hard+cards+taken+soft(0) once.
        if (!clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, offHalf, cardOffHalf, true, 0, false)) return;
        // Check softObstacles clearance at BASE_MARGIN and halfSoftPad:
        let clearFull = true;
        let clearHalf = true;
        if (proj.softBB && overlaps(tmpRect, proj.softBB, BASE_MARGIN)) {
          for (let i = 0; i < proj.softObstacles.length; i++) {
            const s = proj.softObstacles[i];
            if (overlaps(tmpRect, s, BASE_MARGIN)) {
              clearFull = false;
              if (overlaps(tmpRect, s, halfSoftPad)) {
                clearHalf = false;
                break;
              }
            }
          }
        }
        if (clearFull) {
          if (!t3 || distCost < t3.cost) {
            const cost = tableCost(distCost, t3);
            if ((!t3 || cost < t3.cost) && boxClearsFacesCached(idx, x, y, cM)) {
              t3 = { cost, x, y };
            }
          }
        } else if (!t3 && clearHalf) {
          if (!t4 || distCost < t4.cost) {
            const cost = tableCost(distCost, t4);
            if ((!t4 || cost < t4.cost) && boxClearsFacesCached(idx, x, y, cM)) {
              t4 = { cost, x, y };
            }
          }
        } else if (!t3 && !t4) {
          if (!t5 || distCost < t5.cost) {
            const cost = tableCost(distCost, t5);
            if ((!t5 || cost < t5.cost) && boxClearsFacesCached(idx, x, y, cM)) {
              t5 = { cost, x, y };
            }
          }
        }
      });
      best = t2 ?? t3 ?? t4 ?? t5;
    }
    if (best) obstacleHit = true;
  }
  softHit = !best && proj.softObstacles.length > 0;
  if (!best && input.skipSoft) {
    return {
      p: [0, 0, 0],
      q: [0, 0, 0, 1],
      widthM: widthM0,
      heightM: heightM0,
      capM: capM0,
      capDegrees: c.captions.textHeightDegrees,
      distanceM,
      atEdge: !inView,
      forced: true,
      softHit,
      obstacleHit: false,
      rect: { x0: 0, y0: 0, x1: 0, y1: 0 },
    };
  }
  // If no slot clears both hard obstacles (with headRoom/heldBounds) and softObstacles (player hands/sleeves),
  // keep faces, men's hands/fans, cards, taken, and heldBounds strictly clear with headRoom before falling back
  // to the 0-room / 0-edge pass (B1255 2, B1318 3, B1339 4).
  if (!best && proj.softObstacles.length > 0) {
    const softMargin = BASE_MARGIN;
    for (const [room, edge] of [
      [headRoom, heldBounds] as const,
      [headRoom / 2, heldBounds] as const,
      [0, bounds] as const,
    ]) {
      const off = room === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + room));
      const cardOff = room >= ui.caption.headRoomDegrees ? cardOffWithHeadRoom : BASE_MARGIN;
      const evalSoft = (idx: number, x: number, y: number, cM: number, distCost: number) => {
        if (!clearOfProjectedFast(edge, proj, tmpRect, BASE_MARGIN, off, cardOff, false, BASE_MARGIN, true)) return;
        const edgePenalty = inside(tmpRect, heldBounds, softMargin) ? 0 : 20;
        if (best && edgePenalty + distCost >= best.cost) return;
        const area = Math.max(1e-12, (tmpRect.x1 - tmpRect.x0) * (tmpRect.y1 - tmpRect.y0));
        let s = 0;
        for (let i = 0; i < proj.softObstacles.length; i++) s += shared(tmpRect, proj.softObstacles[i]);
        const cost = edgePenalty + (s / area) * 15 + distCost;
        if (best && cost >= best.cost) return;
        if (idx >= 0 ? boxClearsFacesCached(idx, x, y, cM) : boxClearsFaces(x, y, cM)) best = { cost, x, y };
      };
      sweepGrid(edge, (kx, ky, x, y, distCost) => {
        if (best && distCost >= best.cost) return;
        const cM = loadGridCell(kx, ky, x, y, 10);
        if (cM < 0) return;
        evalSoft(ky * gridStride + kx, x, y, cM, distCost);
      });
      const trySoftDirect = (x: number, y: number) => {
        const dx = Math.abs(x - wantX);
        const dy = y - wantY;
        const distCost = dx * 1.25 + (dy > 0 ? dy * 2.5 : -dy);
        if (best && distCost >= best.cost) return;
        const cM = capAt(x, y);
        hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect);
        evalSoft(-1, x, y, cM, distCost);
      };
      const [yStart2, yEnd2] = gridRange(edge.y0 + minHalfH, edge.y1 - minHalfH, bounds.y0, step / 2);
      const [xStart2, xEnd2] = gridRange(edge.x0 + minHalfW, edge.x1 - minHalfW, bounds.x0, step / 2);
      if (wantX >= edge.x0 + minHalfW && wantX <= edge.x1 - minHalfW) {
        for (let y = yStart2; y <= yEnd2; y += step / 2) trySoftDirect(wantX, y);
      }
      if (wantY >= edge.y0 + minHalfH && wantY <= edge.y1 - minHalfH) {
        for (let x = xStart2; x <= xEnd2; x += step / 2) trySoftDirect(x, wantY);
      }
      if (best) break;
    }
  }
  if (!best) {
    // Plain [0, bounds] pass when no softObstacles were supplied (or trySoft found nothing).
    sweepGrid(bounds, (kx, ky, x, y, cost) => {
      if (best && cost >= best.cost) return;
      const cM = loadGridCell(kx, ky, x, y, 10);
      if (cM < 0) return;
      if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, false, BASE_MARGIN, true) && boxClearsFacesCached(ky * gridStride + kx, x, y, cM)) {
        best = { cost, x, y };
      }
    });
  }
  if (best) return finalize(false);
  if (input.skipForced) {
    return {
      p: [0, 0, 0],
      q: [0, 0, 0, 1],
      widthM: widthM0,
      heightM: heightM0,
      capM: capM0,
      capDegrees: c.captions.textHeightDegrees,
      distanceM,
      atEdge: !inView,
      forced: true,
      softHit,
      obstacleHit: false,
      rect: { x0: 0, y0: 0, x1: 0, y1: 0 },
    };
  }
  return null;
  };
  let forcedRunner: (() => Placement | null) | null = null;
  const initForced = (): (() => Placement | null) => {
    if (best) return () => finalize(true);
    // No free place: the one that covers least. Every place of the same grid is weighed by what the card
    // would lie over, as a share of the card's own area on the view.
    const allFaces = proj.speaker ? [...proj.faces, proj.speaker] : proj.faces;
    const allFacesBB = allFaces.length > 0 ? unionRects(allFaces) : null;
    const margin = BASE_MARGIN;
    const faceBoxPad = Math.max(margin, 0.08);
    const fOutside = t.forced.outside * 100;
    const fFace10 = t.forced.face * 10;
    const fFace5 = t.forced.face * 5;
    const fFace2 = t.forced.face * 2;
    const fCards = t.forced.cards;
    const fFar = t.forced.far;
    const maxX = Math.max(Math.abs(bounds.x0), Math.abs(bounds.x1));
    const maxY = Math.max(Math.abs(bounds.y0), Math.abs(bounds.y1));
    const hw0 = widthM0 * 0.5;
    const hh0 = heightM0 * 0.5;
    const maxCz = distanceM + hw0 * Math.abs(basis.vrz) + hh0 * Math.abs(basis.vuz);
    const fLbX = Math.max(0, (Math.max(0, Math.abs(basis.vrx) - maxX * Math.abs(basis.vrz)) * hw0 / maxCz) * (1 - 1e-6) - 2e-3);
    const fLbY = Math.max(0, (Math.max(0, Math.abs(basis.vuy) - maxY * Math.abs(basis.vuz)) * hh0 / maxCz) * (1 - 1e-6) - 2e-3);
    // Conservative upper bound on half-height ry across bounds for exact row-level obstacle pre-filtering.
    const capMax = capAt(maxX, maxY);
    const hwMax = (input.widthCaps * capMax) * 0.5;
    const hhMax = (input.heightCaps * capMax) * 0.5;
    const minInv = distanceM / Math.sqrt(maxX * maxX + maxY * maxY + 1);
    const minCz = Math.max(NEAR, minInv - hwMax * Math.abs(basis.vrz) - hhMax * Math.abs(basis.vuz));
    const fUbY = ((Math.abs(basis.vry) + maxY * Math.abs(basis.vrz)) * hwMax + (Math.abs(basis.vuy) + maxY * Math.abs(basis.vuz)) * hhMax) / minCz + 1e-4;
    let curRowObs: Rect[] = proj.obstacles;
    let curRowSoft: Rect[] = proj.softObstacles;
    let bestCost = Infinity;
    let bestX = 0;
    let bestY = 0;
    const weigh = (x: number, y: number, allowTie = false) => {
      const dx = Math.abs(x - wantX);
      const dy = y - wantY;
      const farCost = (dx * 1.25 + (dy > 0 ? dy * 2.5 : -dy)) * fFar;
      if (farCost > bestCost) return;
      if (bestCost <= 250 && allFacesBB) {
        const px = faceBoxPad + fLbX, py = faceBoxPad + fLbY;
        if (x > allFacesBB.x0 - px && x < allFacesBB.x1 + px && y > allFacesBB.y0 - py && y < allFacesBB.y1 + py) {
          for (let i = 0; i < allFaces.length; i++) {
            const f = allFaces[i];
            if (x > f.x0 - px && x < f.x1 + px && y > f.y0 - py && y < f.y1 + py) return;
          }
        }
      }
      if (bestCost <= 150 && proj.cards) {
        const cRect = proj.cards;
        if (x > cRect.x0 - margin - fLbX && x < cRect.x1 + margin + fLbX && y > cRect.y0 - margin - fLbY && y < cRect.y1 + margin + fLbY) return;
      }
      if (bestCost <= 800 && proj.taken.length > 0) {
        for (let i = 0; i < proj.taken.length; i++) {
          const tk = proj.taken[i];
          if (x > tk.x0 - fLbX && x < tk.x1 + fLbX && y > tk.y0 - fLbY && y < tk.y1 + fLbY) return;
        }
      }
      const cM = capAt(x, y);
      const r = hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect);
      const area = Math.max(1e-12, (r.x1 - r.x0) * (r.y1 - r.y0));
      const invArea = 1 / area;
      let cost = farCost;
      if (r.x0 < bounds.x0 || r.x1 > bounds.x1 || r.y0 < bounds.y0 || r.y1 > bounds.y1) {
        const outside = 1 - shared(r, bounds) * invArea;
        cost += (outside > 1e-6 ? 5000 : 0) + outside * fOutside;
        if (cost > bestCost) return;
      }
      let faceOver = 0;
      if (allFacesBB && overlaps(r, allFacesBB, faceBoxPad)) {
        let m0 = 0, m1 = 0, m2 = 0;
        for (let i = 0; i < allFaces.length; i++) {
          const f = allFaces[i];
          const s2 = shared(r, f, faceBoxPad);
          if (s2 > 0) {
            if (s2 > m2) m2 = s2;
            const s1 = shared(r, f, margin);
            if (s1 > 0) {
              if (s1 > m1) m1 = s1;
              const s0 = shared(r, f, 0);
              if (s0 > m0) m0 = s0;
            }
          }
        }
        faceOver = m0 * invArea;
        const faceNear = m1 * invArea;
        const faceBoxNear = m2 * invArea;
        cost +=
          (faceOver > 0 ? 1000 : 0) + faceOver * fFace10 +
          (faceNear > 0 ? 500 : 0) + faceNear * fFace5 +
          (faceBoxNear > 0 ? 250 : 0) + faceBoxNear * fFace2;
        if (cost > bestCost) return;
      }
      if (proj.cards) {
        const s1 = shared(r, proj.cards, margin);
        if (s1 > 0) {
          const cardsNear = s1 * invArea;
          const cardsOver = shared(r, proj.cards, 0) * invArea;
          cost +=
            (cardsOver > 0 ? 300 : 0) + cardsOver * fCards +
            150 + cardsNear * fCards;
          if (cost > bestCost) return;
        }
      }
      let takenOver = 0;
      if (proj.taken.length > 0) {
        let mt = 0;
        for (let i = 0; i < proj.taken.length; i++) {
          const st = shared(r, proj.taken[i], 0);
          if (st > mt) mt = st;
        }
        takenOver = mt * invArea;
        if (takenOver > 0) {
          cost += 800 + takenOver * 400;
          if (cost > bestCost) return;
        }
      }
      if (curRowObs.length > 0) {
        let s = 0;
        for (let i = 0; i < curRowObs.length; i++) s += shared(r, curRowObs[i], 0);
        cost += s * invArea * 30;
        if (cost > bestCost) return;
      }
      if (curRowSoft.length > 0) {
        let s = 0;
        for (let i = 0; i < curRowSoft.length; i++) s += shared(r, curRowSoft[i], 0);
        cost += s * invArea * 10;
        if (cost > bestCost) return;
      }
      if (cost < bestCost || (allowTie && cost === bestCost && (y < bestY || (y === bestY && x < bestX)))) {
        if ((faceOver === 0 || takenOver === 0) && !boxClearsFaces(x, y, cM)) cost += 2000;
        if (cost < bestCost || (allowTie && cost === bestCost && (y < bestY || (y === bestY && x < bestX)))) {
          bestCost = cost;
          bestX = x;
          bestY = y;
        }
      }
    };
    // The card's middle is kept far enough inside the view for the whole card to be in it, where the view is big enough.
    const halfW = widthM0 / 2 / distanceM;
    const x0 = Math.min(0, bounds.x0 + halfW + margin);
    const x1 = Math.max(0, bounds.x1 - halfW - margin);
    const y0 = Math.min(0, bounds.y0 + halfH + margin);
    const y1 = Math.max(0, bounds.y1 - halfH - margin);
    const xs: number[] = [];
    for (let x = x0; x <= x1 + 1e-9; x += step) xs.push(x);
    const ys: number[] = [];
    for (let y = y0; y <= y1 + 1e-9; y += step) ys.push(y);
    const cx = Math.max(0, Math.min(xs.length - 1, Math.round((wantX - x0) / step)));
    const cy = Math.max(0, Math.min(ys.length - 1, Math.round((wantY - y0) / step)));
    const rowObsBuf: Rect[] = [];
    const rowSoftBuf: Rect[] = [];
    const sweepForcedRow = (iy: number): boolean => {
      const y = ys[iy];
      const dy = y - wantY;
      const dyFar = (dy > 0 ? dy * 2.5 : -dy) * fFar;
      if (dyFar > bestCost) return false;
      rowObsBuf.length = 0;
      if (proj.obstaclesBB && y + fUbY > proj.obstaclesBB.y0 && y - fUbY < proj.obstaclesBB.y1) {
        for (let i = 0; i < proj.obstacles.length; i++) {
          const o = proj.obstacles[i];
          if (y + fUbY > o.y0 && y - fUbY < o.y1) rowObsBuf.push(o);
        }
      }
      curRowObs = rowObsBuf;
      rowSoftBuf.length = 0;
      if (proj.softBB && y + fUbY > proj.softBB.y0 && y - fUbY < proj.softBB.y1) {
        for (let i = 0; i < proj.softObstacles.length; i++) {
          const s = proj.softObstacles[i];
          if (y + fUbY > s.y0 && y - fUbY < s.y1) rowSoftBuf.push(s);
        }
      }
      curRowSoft = rowSoftBuf;
      weigh(xs[cx], y, true);
      for (let d = 1; ; d++) {
        let anyX = false;
        const il = cx - d;
        if (il >= 0) {
          const xl = xs[il];
          if (dyFar + Math.abs(xl - wantX) * 1.25 * fFar <= bestCost) {
            anyX = true;
            weigh(xl, y, true);
          }
        }
        const ir = cx + d;
        if (ir < xs.length) {
          const xr = xs[ir];
          if (dyFar + Math.abs(xr - wantX) * 1.25 * fFar <= bestCost) {
            anyX = true;
            weigh(xr, y, true);
          }
        }
        if (!anyX) break;
      }
      return true;
    };
    const maxD = Math.max(cy, ys.length - 1 - cy);
    const ROWS_PER_SLICE = 18;
    let curD = 0;
    let seeded = false;
    return (): Placement | null => {
      if (ys.length > 0 && xs.length > 0) {
        if (!seeded) {
          seeded = true;
          const nx1 = xs.length - 1;
          const ny1 = ys.length - 1;
          const seedPts: [number, number][] = [
            [cx, cy],
            [cx, ny1],
            [0, ny1],
            [nx1, ny1],
            [0, 0],
            [nx1, 0],
          ];
          for (let k = 0; k < seedPts.length; k++) {
            const [six, siy] = seedPts[k];
            weigh(xs[six], ys[siy], true);
          }
          sweepForcedRow(cy);
          curD = 1;
        }
        let rowsDone = 0;
        while (curD <= maxD && rowsDone < ROWS_PER_SLICE) {
          let anyY = false;
          const id = cy - curD;
          if (id >= 0 && sweepForcedRow(id)) anyY = true;
          const iu = cy + curD;
          if (iu < ys.length && sweepForcedRow(iu)) anyY = true;
          curD++;
          rowsDone += 2;
          if (!anyY) {
            curD = maxD + 1;
            break;
          }
        }
        if (curD <= maxD) return null;
      }
      curRowObs = proj.obstacles;
      curRowSoft = proj.softObstacles;
      weigh(Math.min(x1, Math.max(x0, wantX)), Math.min(y1, Math.max(y0, wantY)), false);
      if (bestCost < Infinity) best = { cost: bestCost, x: bestX, y: bestY };
      return finalize(true);
    };
  };
  return {
    step(): Placement | null {
      if (donePlacement) return donePlacement;
      if (stage === 0) {
        const res = runStage0();
        if (res) {
          donePlacement = res;
          return res;
        }
        detachBuffers();
        stage = 1;
        return null;
      }
      if (stage === 1) {
        const res = runStage1();
        if (res) {
          donePlacement = res;
          return res;
        }
        stage = 2;
        return null;
      }
      if (!forcedRunner) forcedRunner = initForced();
      const res = forcedRunner();
      if (res) {
        donePlacement = res;
        return res;
      }
      return null;
    },
  };
};

export const placeCaption = (input: PlacerInput, c: ShowcaseConfig = config): Placement => {
  const job = startPlaceCaption(input, c);
  for (;;) {
    const res = job.step();
    if (res) return res;
  }
};

/**
 * The view a caption is placed for at the seat: THE VIEW THAT IS DRAWN (Decision B29). Its upright angle is
 * eyesFovDegrees (src/capture/views.ts, the one place: formats.seatFovDegrees, 70) and its width follows from
 * the shape of the preview frame (102.4 degrees at 16:9), exactly as the capture's camera is set.
 */
export const seatView = (eye: Vec3, q: Quat, c: ShowcaseConfig = config): SeatView => {
  const aspect = c.formats.preview.width / c.formats.preview.height;
  const fovY = eyesFovDegrees(c, aspect);
  const fovX = (2 * Math.atan(Math.tan(rad(fovY) / 2) * aspect) * 180) / Math.PI;
  return { eye, q, fovXDegrees: fovX, fovYDegrees: fovY };
};
/**
 * The same for the head of the world at a tick, as the capture draws it (src/capture/gamescene.ts, aim): a
 * head that is not turned (no headset, no script) looks the way of room.v1, the view straight ahead from the seat.
 */
export const eyesView = (head: { p: Vec3; q: Quat }, c: ShowcaseConfig = config): SeatView => {
  const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
  if (turned) return seatView(head.p, head.q, c);
  const v1 = gameViews["room.v1"];
  const facing = unit(sub(v1.from, v1.aim));
  const right = unit(cross([0, 1, 0], facing));
  return seatView(head.p, quatOfAxes(right, cross(facing, right), facing), c);
};

/** The turn of a card at p that faces the eyes and stands level with upHint (camera up or room up). */
export const turnedTo = (eye: Vec3, p: Vec3, upHint: Vec3 = [0, 1, 0]): Quat => {
  const facing = unit(sub(eye, p));
  let right = cross(upHint, facing);
  right = len(right) > 1e-6 ? unit(right) : [1, 0, 0];
  return quatOfAxes(right, cross(facing, right), facing);
};
