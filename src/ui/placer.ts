// Where a caption hangs (kit/11-TALK.md, section 6; kit/02-SUBJECT.md, Framing checks): in the room,
// low in front of the man who is speaking and turned to the player; at the edge of view on his side
// when he is out of view; never over a man's face or the player's cards, and never outside the view.
// A pure function of what it is given: no state, no clock, no random number, no browser.
import { config, type ShowcaseConfig } from "../core/config";
import { eyesFovDegrees, gameViews } from "../capture/views";
import type { HeadsetField, Quat, Vec3 } from "../core/world";
import { CLOSEST_PLATE_M } from "../core/eyes";
import { TABLE } from "../scenes/table/layout";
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
  /** Rehang a stationary plate when the player leans too close for the shared eye cone. */
  minDepthM?: number;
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
  /** Visible wrist guide, projected from its four corners in this view. */
  guide?: Rect | null;
  /** The head of the man who is speaking. */
  speaker: Box;
  /** Every face that must stay clear: the three men's (the speaker's among them). */
  faces: Box[];
  /** Additional room boxes captions must not cover (men's hands, held fans). */
  obstacles?: Box[];
  /** Un-inflated men's hand boxes used only when testing whether a speaker's lastPlace stays free (B1710 3). */
  exactObstacles?: Box[];
  /** Un-inflated player cards-hand boxes used only when testing whether a speaker's lastPlace stays free (B1710 3). */
  exactCardsHand?: Box[];
  /** Lying table props (ranking_card, house_card, pot money, serve landings): cleared first, yielding to player hands when crowded (B1309 4). */
  tableObstacles?: Box[];
  /** Secondary obstacles (player bare hands at rest + watch at rest): cleared whenever a free slot exists (B1659 3c). */
  softObstacles?: Box[];
  /** B1659 (3)(c) Tier 1: bare hand holding the player's cards. */
  cardsHandObstacles?: Box[];
  /** B1659 (3)(c) Tier 2: reaching or pressing player hand and its target thing. */
  reachObstacles?: Box[];
  /** B1659 (3)(a) optional type scale (e.g. 0.8), clamped so capital height >= 1.0 deg. */
  textScale?: number;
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
  /** B1677 (4) First way: optional last free place in room space to try (with its local ring) before sweeping. */
  lastPlace?: Pick<Placement, "p"> | null;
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
export const quatOfAxes = (x: Vec3, y: Vec3, z: Vec3): Quat => {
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
  guide?: Rect | null;
  faces: Rect[];
  facesBB: Rect | null;
  cardsHandObstacles: Rect[];
  cardsHandBB: Rect | null;
  reachObstacles: Rect[];
  reachBB: Rect | null;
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
  const cardsHandObstacles: Rect[] = [];
  if (input.cardsHandObstacles) {
    for (const o of input.cardsHandObstacles) {
      const r = rectOfBox(view, o);
      if (r) cardsHandObstacles.push(r);
    }
  }
  const reachObstacles: Rect[] = [];
  if (input.reachObstacles) {
    for (const o of input.reachObstacles) {
      const r = rectOfBox(view, o);
      if (r) reachObstacles.push(r);
    }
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
    guide: input.guide,
    cardsHandObstacles,
    cardsHandBB: unionRects(cardsHandObstacles),
    reachObstacles,
    reachBB: unionRects(reachObstacles),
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
  if (pts.some((p) => seen(view, p)[2] <= (view.minDepthM ?? NEAR))) return null;
  return rectOfPoints(view, pts);
};

/**
 * Earliest ray parameter t in (0, 1] where the line of sight from `eye` to any corner/midpoint/center
 * of `placed` enters the solid table/rail cylinder (radius TABLE.radius + pad, top TABLE.feltY + TABLE.railRise + pad).
 * Returns 1 when wholly clear in front of the table and rail.
 */
export const minTableRailHitT = (
  eye: Vec3,
  placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">,
  pad = 0.02,
): number => {
  const topY = TABLE.feltY + TABLE.railRise + pad;
  const R = TABLE.radius + pad;
  const R2 = R * R;
  const right = turn([1, 0, 0], placed.q);
  const up = turn([0, 1, 0], placed.q);
  const hw = placed.widthM / 2;
  const hh = placed.heightM / 2;
  let minT = 1;
  for (let sx = -1; sx <= 1; sx++) {
    for (let sy = -1; sy <= 1; sy++) {
      const px = placed.p[0] + right[0] * sx * hw + up[0] * sy * hh;
      const py = placed.p[1] + right[1] * sx * hw + up[1] * sy * hh;
      const pz = placed.p[2] + right[2] * sx * hw + up[2] * sy * hh;
      const dx = px - eye[0];
      const dy = py - eye[1];
      const dz = pz - eye[2];
      // 1. Top plane y = topY
      if (py < topY && Math.abs(dy) > 1e-6) {
        const t = (topY - eye[1]) / dy;
        if (t > 0 && t < minT) {
          const ix = eye[0] + t * dx;
          const iz = eye[2] + t * dz;
          if (ix * ix + iz * iz <= R2) minT = t;
        }
      }
      // 2. Side cylinder x^2 + z^2 = R^2 below topY
      const a = dx * dx + dz * dz;
      if (a > 1e-9) {
        const b = 2 * (eye[0] * dx + eye[2] * dz);
        const c = eye[0] * eye[0] + eye[2] * eye[2] - R2;
        const disc = b * b - 4 * a * c;
        if (disc >= 0) {
          const s = Math.sqrt(disc);
          const t0 = (-b - s) / (2 * a);
          const t1 = (-b + s) / (2 * a);
          if (t0 > 0 && t0 < minT && eye[1] + t0 * dy <= topY) minT = t0;
          else if (t1 > 0 && t1 < minT && eye[1] + t1 * dy <= topY) minT = t1;
        }
      }
    }
  }
  return minT;
};

export const plateHiddenByTableOrRail = (
  eye: Vec3,
  placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">,
  pad = 0.015,
): boolean => minTableRailHitT(eye, placed, pad) < 1;

export const stillGood = (input: PlacerInput, placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): boolean => {
  const rect = rectOfPlacement(input.view, placed);
  if (rect === null) return false;
  if (input.distanceM === undefined && plateHiddenByTableOrRail(input.view.eye, placed)) return false;
  const edge = viewRect(input.view);
  const margin = Math.tan(rad(ui.caption.marginDegrees));
  if (!inside(rect, edge, margin)) return false;
  const proj = projectInput(input);
  // B1659 (3)(c): A hanging plate moves only if it hits Tier 0 (faces), Tier 1 (held cards + holding hand),
  // Tier 2 (reaching/pressing hand + thing), another caption, or leaves the view.
  if (!clearOfProjectedFast(edge, proj, rect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, false, 0, false, false)) return false;
  const br = rectOfBox(input.view, boxOfPlacement(placed));
  if (br) {
    for (let i = 0; i < proj.faces.length; i++) if (overlaps(br, proj.faces[i])) return false;
    if (proj.speaker && overlaps(br, proj.speaker)) return false;
  }
  return true;
};

/** Is a caption hanging at `placed` wholly inside this view, whatever it lies over? (allocation-free) */
export const stillInView = (view: SeatView, placed: Pick<Placement, "p" | "q" | "widthM" | "heightM">): boolean => {
  // Turn [1, 0, 0] and [0, 1, 0] by placed.q without allocating
  const pqx = placed.q[0], pqy = placed.q[1], pqz = placed.q[2], pqw = placed.q[3];
  const rx = 1 - 2 * (pqy * pqy + pqz * pqz);
  const ry = 2 * (pqx * pqy + pqw * pqz);
  const rz = 2 * (pqx * pqz - pqw * pqy);
  const ux = 2 * (pqx * pqy - pqw * pqz);
  const uy = 1 - 2 * (pqx * pqx + pqz * pqz);
  const uz = 2 * (pqy * pqz + pqw * pqx);
  const hw = placed.widthM * 0.5;
  const hh = placed.heightM * 0.5;
  const hwx = rx * hw, hwy = ry * hw, hwz = rz * hw;
  const hhx = ux * hh, hhy = uy * hh, hhz = uz * hh;

  // Rotation matrix for back(view.q)
  const qx = -view.q[0], qy = -view.q[1], qz = -view.q[2], qw = view.q[3];
  const xx = qx * qx, yy = qy * qy, zz = qz * qz;
  const xy = qx * qy, xz = qx * qz, yz = qy * qz;
  const wx = qw * qx, wy = qw * qy, wz = qw * qz;
  const r00 = 1 - 2 * (yy + zz), r01 = 2 * (xy - wz), r02 = 2 * (xz + wy);
  const r10 = 2 * (xy + wz), r11 = 1 - 2 * (xx + zz), r12 = 2 * (yz - wx);
  const r20 = 2 * (xz - wy), r21 = 2 * (yz + wx), r22 = 1 - 2 * (xx + yy);

  const ex = view.eye[0], ey = view.eye[1], ez = view.eye[2];
  const px0 = placed.p[0] - ex, py0 = placed.p[1] - ey, pz0 = placed.p[2] - ez;
  const tx = Math.tan(rad(view.fovXDegrees) / 2);
  const ty = Math.tan(rad(view.fovYDegrees) / 2);

  for (let i = 0; i < 4; i++) {
    const sw = (i & 1) === 0 ? 1 : -1;
    const sh = (i & 2) === 0 ? 1 : -1;
    const dx = px0 + sw * hwx + sh * hhx;
    const dy = py0 + sw * hwy + sh * hhy;
    const dz = pz0 + sw * hwz + sh * hhz;
    const sz = -(r20 * dx + r21 * dy + r22 * dz);
    if (sz <= (view.minDepthM ?? NEAR)) return false;
    const sx = (r00 * dx + r01 * dy + r02 * dz) / sz;
    const sy = (r10 * dx + r11 * dy + r12 * dz) / sz;
    if (sx < -tx || sx > tx || sy < -ty || sy > ty) return false;
  }
  return true;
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
  checkMenHands = true,
  checkLegacyCards = true,
): boolean => {
  if (!inside(rect, edge, margin)) return false;
  if (proj.guide && overlaps(rect, proj.guide, margin)) return false;
  if (proj.speaker && overlaps(rect, proj.speaker, off)) return false;
  if (checkLegacyCards && proj.cards && overlaps(rect, proj.cards, cardOff)) return false;
  if (proj.facesBB && overlaps(rect, proj.facesBB, off)) {
    for (let i = 0; i < proj.faces.length; i++) {
      if (overlaps(rect, proj.faces[i], off)) return false;
    }
  }
  if (proj.cardsHandBB && overlaps(rect, proj.cardsHandBB, cardOff)) {
    for (let i = 0; i < proj.cardsHandObstacles.length; i++) {
      if (overlaps(rect, proj.cardsHandObstacles[i], cardOff)) return false;
    }
  }
  const reachOff = cardOff > BASE_MARGIN ? cardOff + 0.06 : cardOff;
  if (proj.reachBB && overlaps(rect, proj.reachBB, reachOff)) {
    for (let i = 0; i < proj.reachObstacles.length; i++) {
      if (overlaps(rect, proj.reachObstacles[i], reachOff)) return false;
    }
  }
  if (checkMenHands && proj.obstaclesBB && overlaps(rect, proj.obstaclesBB, off)) {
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
  return clearOfProjectedFast(edge, proj, rect, BASE_MARGIN, off, cardOff, checkSoft, softPad ?? BASE_MARGIN, checkTable, true);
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
export const placeCaption = (input: PlacerInput, c: ShowcaseConfig = config): Placement => {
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
  // B1659 (3)(a): optional 0.8x type scale, floored at 1.0 deg capital height at the seat.
  const effTextDeg = input.textScale ? Math.max(1.0, c.captions.textHeightDegrees * input.textScale) : c.captions.textHeightDegrees;
  const baseCapM = 2 * distanceM * Math.tan(rad(effTextDeg) / 2);
  const wantRad = rad(effTextDeg) * 1.026;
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

  let wantX: number;
  let wantY: number;
  if (inView && head) {
    wantX = (head.x0 + head.x1) / 2;
    wantY = Math.max(head.y0 - Math.tan(rad(t.dropDegrees)) - halfH, heldBounds.y0 + halfH);
  } else {
    // Out of view: when gazing steeply down and the speaker is horizontally within view, place at top edge toward him;
    // otherwise place at the edge of view on his side.
    if (view.q[0] < -0.35 && s[2] > NEAR && Math.abs(s[0] / s[2]) <= bounds.x1) {
      wantX = s[0] / s[2];
    } else {
      const side = s[0] >= 0 ? 1 : -1;
      wantX = side * bounds.x1;
    }
    wantY = s[2] > NEAR ? Math.min(bounds.y1, Math.max(bounds.y0, s[1] / s[2])) : 0;
  }

  const step = Math.tan(rad(t.stepDegrees));
  let best: { cost: number; x: number; y: number } | null = null;
  // First with room for the heads to move and for the eyes to turn (the held place), then, if the view has
  // no such place, with less: without the heads' room, then without the eyes', then right up to the plain margin.
  const basis = makeViewBasis(view);
  const tmpRect: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const tmpBoxRect: Rect = { x0: 0, y0: 0, x1: 0, y1: 0 };
  // Steep downward gaze head-turn safety: when looking sharply down at cards while an out-of-view speaker
  // begins a line, also require the plate to stay clear of faces/men's hands/cards if the player turns +-46 deg
  // left/right or raises gaze while turning. Lazily computed only when !inView && view.q[0] < -0.35.
  let yawedCache: { v: SeatView; hard: Rect[] }[] | null = null;
  const clearsSteepYaw = (x: number, y: number, cM: number): boolean => {
    if (inView || view.q[0] >= -0.35) return true;
    if (!yawedCache) {
      yawedCache = [];
      const rawObs: Box[] = [];
      if (input.speaker) rawObs.push(input.speaker);
      if (input.faces) {
        const fStep = Math.max(1, Math.floor(input.faces.length / 12));
        for (let i = 0; i < input.faces.length; i += fStep) rawObs.push(input.faces[i]);
      }
      const yawObs = input.exactObstacles ?? input.obstacles;
      if (yawObs) {
        const oStep = Math.max(1, Math.floor(yawObs.length / 24));
        for (let i = 0; i < yawObs.length; i += oStep) rawObs.push(yawObs[i]);
      }
      if (input.cards) rawObs.push(input.cards);
      if (rawObs.length > 0) {
        const [qx, qy, qz, qw] = view.q;
        const addView = (q: [number, number, number, number]) => {
          const v: SeatView = { ...view, q };
          const hard: Rect[] = [];
          for (let i = 0; i < rawObs.length; i++) {
            const r = rectOfBox(v, rawObs[i]);
            if (r) hard.push(r);
          }
          yawedCache!.push({ v, hard });
        };
        for (const a of [-0.80, 0.80]) {
          const sy = Math.sin(a / 2);
          const cy = Math.cos(a / 2);
          addView([cy * qx + sy * qz, cy * qy + sy * qw, cy * qz - sy * qx, cy * qw - sy * qy]);
          const sp = -0.26;
          const cp = 0.965608616;
          addView([cy * sp, sy * cp, -sy * sp, cy * cp]);
        }
      }
    }
    if (yawedCache.length === 0) return true;
    const wM = input.widthCaps * cM;
    const hM = input.heightCaps * cM;
    const h = hang(view, x, y, distanceM, wM, hM);
    const cand = { p: h.p, q: h.q, widthM: wM, heightM: hM };
    for (let k = 0; k < yawedCache.length; k++) {
      const { v, hard } = yawedCache[k];
      const pr = rectOfPlacement(v, cand);
      if (!pr) continue;
      for (let i = 0; i < hard.length; i++) {
        if (overlaps(pr, hard[i], 0.004)) return false;
      }
    }
    return true;
  };
  const boxClearsFaces = (x: number, y: number, cM: number): boolean => {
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
    return clearsSteepYaw(x, y, cM);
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
  const gridState = gridStateBuf;
  const gridData = gridDataBuf;
  // gridState bits: 1 = visited, 2 = Tier 0/1/2 blocked at room=0 / outside bounds,
  // 4 = softObstacles (rest hands) blocked at sp=0, 8 = tableObstacles blocked at room=0,
  // 16 = obstacles (men's hands) blocked at room=0.
  const loadGridCell = (kx: number, ky: number, x: number, y: number, rejectMask: number): number => {
    const idx = ky * gridStride + kx;
    let st = gridState[idx];
    if (st !== 0) {
      if ((st & rejectMask) !== 0) return -1;
      const o = idx * 5;
      tmpRect.x0 = gridData[o];
      tmpRect.y0 = gridData[o + 1];
      tmpRect.x1 = gridData[o + 2];
      tmpRect.y1 = gridData[o + 3];
      return gridData[o + 4];
    }
    const cM = capAt(x, y);
    hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect);
    if (!clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, false, BASE_MARGIN, false, false, false)) {
      gridState[idx] = 3;
      return -1;
    }
    st = 1;
    if (proj.cards && overlaps(tmpRect, proj.cards, BASE_MARGIN)) {
      st |= 32;
    }
    if (proj.softBB && overlaps(tmpRect, proj.softBB, 0)) {
      for (let i = 0; i < proj.softObstacles.length; i++) {
        if (overlaps(tmpRect, proj.softObstacles[i], 0)) {
          st |= 4;
          break;
        }
      }
    }
    if (proj.tableBB && overlaps(tmpRect, proj.tableBB, BASE_MARGIN)) {
      for (let i = 0; i < proj.tableObstacles.length; i++) {
        if (overlaps(tmpRect, proj.tableObstacles[i], BASE_MARGIN)) {
          st |= 8;
          break;
        }
      }
    }
    if (proj.obstaclesBB && overlaps(tmpRect, proj.obstaclesBB, BASE_MARGIN)) {
      for (let i = 0; i < proj.obstacles.length; i++) {
        if (overlaps(tmpRect, proj.obstacles[i], BASE_MARGIN)) {
          st |= 16;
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
  // B1677 (4) First way: 2-level coarse (stride 3) -> refine (±2 cells) outward-from-(wantX, wantY) sweep.
  // Deterministic fixed-stride budget; falls back to stride 1 only if coarse finds no candidate at all.
  // B8843: rejectMask is the mask the caller's visit hands to loadGridCell. A cell whose state is already known
  // and refused under that mask made the visit return at once, having changed nothing; such a cell is now passed
  // over here, before the call, by the same test on the same stored state.
  const sweepGrid = (
    edge: Rect,
    rejectMask: number,
    visitCell: (kx: number, ky: number, x: number, y: number, distCost: number) => void,
    coarseStride = 3,
  ): void => {
    const [ky0, ky1] = gridIndexRange(edge.y0 + minHalfH, edge.y1 - minHalfH, bounds.y0, step);
    const [kx0, kx1] = gridIndexRange(edge.x0 + minHalfW, edge.x1 - minHalfW, bounds.x0, step);
    if (ky0 > ky1 || kx0 > kx1) return;
    const cy = Math.max(ky0, Math.min(ky1, Math.round((wantY - bounds.y0) / step)));
    const cx = Math.max(kx0, Math.min(kx1, Math.round((wantX - bounds.x0) / step)));
    const runStride = (stride: number): void => {
      const visitRow = (ky: number): boolean => {
        const y = bounds.y0 + ky * step;
        const dy = y - wantY;
        const dyCost = dy > 0 ? dy * 1.4 : -dy;
        if (best && dyCost >= best.cost) return false;
        const xCenter = bounds.x0 + cx * step;
        const dxCenter = Math.abs(xCenter - wantX) * 1.25;
        if (!best || dyCost + dxCenter < best.cost) {
          const st = gridState[ky * gridStride + cx];
          if (st === 0 || (st & rejectMask) === 0) visitCell(cx, ky, xCenter, y, dyCost + dxCenter);
        }
        for (let d = stride; ; d += stride) {
          let anyX = false;
          const kl = cx - d;
          if (kl >= kx0) {
            const xl = bounds.x0 + kl * step;
            const dc = dyCost + Math.abs(xl - wantX) * 1.25;
            if (!best || dc < best.cost) {
              anyX = true;
              const st = gridState[ky * gridStride + kl];
              if (st === 0 || (st & rejectMask) === 0) visitCell(kl, ky, xl, y, dc);
            }
          }
          const kr = cx + d;
          if (kr <= kx1) {
            const xr = bounds.x0 + kr * step;
            const dc = dyCost + Math.abs(xr - wantX) * 1.25;
            if (!best || dc < best.cost) {
              anyX = true;
              const st = gridState[ky * gridStride + kr];
              if (st === 0 || (st & rejectMask) === 0) visitCell(kr, ky, xr, y, dc);
            }
          }
          if (!anyX) break;
        }
        return true;
      };
      visitRow(cy);
      for (let d = stride; ; d += stride) {
        let anyY = false;
        const kd = cy - d;
        if (kd >= ky0 && visitRow(kd)) anyY = true;
        const ku = cy + d;
        if (ku <= ky1 && visitRow(ku)) anyY = true;
        if (!anyY) break;
      }
    };
    const hadBest = best;
    runStride(coarseStride);
    if (best && best !== hadBest) {
      // Refine in a ±2 cell ring around the coarse winner.
      const bx = Math.max(kx0, Math.min(kx1, Math.round((best.x - bounds.x0) / step)));
      const by = Math.max(ky0, Math.min(ky1, Math.round((best.y - bounds.y0) / step)));
      const ry0 = Math.max(ky0, by - 2);
      const ry1 = Math.min(ky1, by + 2);
      const rx0 = Math.max(kx0, bx - 2);
      const rx1 = Math.min(kx1, bx + 2);
      for (let ky = ry0; ky <= ry1; ky++) {
        const y = bounds.y0 + ky * step;
        const dy = y - wantY;
        const dyCost = dy > 0 ? dy * 1.4 : -dy;
        if (best && dyCost >= best.cost) continue;
        for (let kx = rx0; kx <= rx1; kx++) {
          const x = bounds.x0 + kx * step;
          const dc = dyCost + Math.abs(x - wantX) * 1.25;
          if (!best || dc < best.cost) {
            const st = gridState[ky * gridStride + kx];
            if (st === 0 || (st & rejectMask) === 0) visitCell(kx, ky, x, y, dc);
          }
        }
      }
    }
  };
  // B1710 (3) + B1677 (4): try the speaker's last free place itself FIRST (no drift limit when still free
  // of faces, hands, cards and inside view), then its small ±2 local ring before any full sweep.
  if (input.lastPlace) {
    const sv = seen(view, input.lastPlace.p);
    if (sv[2] > NEAR) {
      const px = sv[0] / sv[2];
      const py = sv[1] / sv[2];
      const off0 = headRoom === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + headRoom));
      const cardOff0 = headRoom >= ui.caption.headRoomDegrees ? Math.tan(rad(ui.caption.marginDegrees + 1)) : BASE_MARGIN;
      const tryExactAt = (
        tx: number,
        ty: number,
        edge: Rect,
        facePad: number,
        obsPad: number,
        cardPad: number,
        useTable: boolean,
        softPad: number,
        checkBox = true,
        useSoft = true,
        checkLegacyCards = true,
      ): boolean => {
        const cM = capAt(tx, ty);
        const wM = input.widthCaps * cM;
        const hM = input.heightCaps * cM;
        if (
          clearOfProjectedFast(
            edge,
            proj,
            hangRectInto(basis, tx, ty, distanceM, wM / 2, hM / 2, tmpRect),
            facePad,
            obsPad,
            cardPad,
            useSoft,
            softPad,
            useTable,
            true,
            checkLegacyCards,
          ) &&
          (!checkBox || boxClearsFaces(tx, ty, cM)) &&
          clearsSteepYaw(tx, ty, cM)
        ) {
          best = { cost: 0, x: tx, y: ty };
          return true;
        }
        return false;
      };
      const tryExact = (
        edge: Rect,
        facePad: number,
        obsPad: number,
        cardPad: number,
        useTable: boolean,
        softPad: number,
        checkBox = true,
        useSoft = true,
        checkLegacyCards = true,
      ): boolean => tryExactAt(px, py, edge, facePad, obsPad, cardPad, useTable, softPad, checkBox, useSoft, checkLegacyCards);
      const fullView = viewRect(view);
      const tryClampedExact = (): boolean => {
        const cM = capAt(px, py);
        const hw = (input.widthCaps * cM) / 2 / distanceM;
        const hh = (input.heightCaps * cM) / 2 / distanceM;
        const cx = Math.max(heldBounds.x0 + hw, Math.min(heldBounds.x1 - hw, px));
        const cy = Math.max(heldBounds.y0 + hh, Math.min(heldBounds.y1 - hh, py));
        const deg = (Math.hypot(Math.atan(cx) - Math.atan(px), Math.atan(cy) - Math.atan(py)) * 180) / Math.PI;
        if (deg > 0.9) return false;
        return tryExactAt(cx, cy, heldBounds, 0, 0, 0, false, 0, false, true, false);
      };
      const tryExactUnpadded = (): boolean => {
        if (!input.exactObstacles) return false;
        const exactObs: Rect[] = [];
        for (let i = 0; i < input.exactObstacles.length; i++) {
          const r = rectOfBox(view, input.exactObstacles[i]);
          if (r) exactObs.push(r);
        }
        let exactCH = proj.cardsHandObstacles;
        if (input.exactCardsHand) {
          exactCH = [];
          for (let i = 0; i < input.exactCardsHand.length; i++) {
            const r = rectOfBox(view, input.exactCardsHand[i]);
            if (r) exactCH.push(r);
          }
        }
        const exactProj = { ...proj, obstacles: exactObs, cardsHandObstacles: exactCH };
        const cM0 = capAt(px, py);
        const hw0 = (input.widthCaps * cM0) / 2 / distanceM;
        const hh0 = (input.heightCaps * cM0) / 2 / distanceM;
        const clampX = Math.max(heldBounds.x0 + hw0, Math.min(heldBounds.x1 - hw0, px));
        const clampY = Math.max(heldBounds.y0 + hh0, Math.min(heldBounds.y1 - hh0, py));
        const offsets: readonly [number, number][] = [
          [0, 0],
          [clampX - px, clampY - py],
          [0, 0.008],
          [0, 0.015],
          [-0.008, 0],
          [0.008, 0],
          [-0.015, 0],
          [0.015, 0],
          [0, -0.008],
          [0, -0.015],
          [-0.012, 0.008],
          [0.012, 0.008],
          [-0.012, -0.008],
          [0.012, -0.008],
        ];
        for (let oi = 0; oi < offsets.length; oi++) {
          const tx = px + offsets[oi][0];
          const ty = py + offsets[oi][1];
          const deg = (Math.hypot(Math.atan(tx) - Math.atan(px), Math.atan(ty) - Math.atan(py)) * 180) / Math.PI;
          if (deg > 0.9) continue;
          const cM = capAt(tx, ty);
          const wM = input.widthCaps * cM;
          const hM = input.heightCaps * cM;
          const rTest = hangRectInto(basis, tx, ty, distanceM, wM / 2, hM / 2, tmpRect);
          if (clearOfProjectedFast(heldBounds, exactProj, rTest, 0, 0, 0, true, 0, false, true, false) && clearsSteepYaw(tx, ty, cM)) {
            best = { cost: 0, x: tx, y: ty };
            return true;
          }
        }
        return false;
      };
      if (
        !tryExact(heldBounds, BASE_MARGIN, off0, cardOff0, true, BASE_MARGIN, true, true, true) &&
        !tryExact(heldBounds, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, true, BASE_MARGIN, true, true, true) &&
        !tryExact(heldBounds, BASE_MARGIN, 0, BASE_MARGIN, false, BASE_MARGIN, true, true, true) &&
        !tryExact(heldBounds, 0, 0, 0, false, 0, false, true, false) &&
        !tryExactUnpadded() &&
        !tryClampedExact()
      ) {
        const tryRing = (x: number, y: number, edge: Rect, off: number, cardOff: number) => {
          const dx = Math.abs(x - wantX);
          const dy = y - wantY;
          const cost = dx * 1.25 + (dy > 0 ? dy * 1.4 : -dy);
          if (cost > 0.35 || (best && cost >= best.cost)) return;
          const cM = capAt(x, y);
          if (
            clearOfProjectedFast(edge, proj, hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect), BASE_MARGIN, off, cardOff, true, BASE_MARGIN, true) &&
            boxClearsFaces(x, y, cM)
          ) {
            best = { cost, x, y };
          }
        };
        for (const [edge, off, cardOff] of [
          [heldBounds, off0, cardOff0] as const,
        ]) {
          for (let r = 1; r <= 2 && !best; r++) {
            for (let dy = -r; dy <= r; dy++) {
              for (let dx = -r; dx <= r; dx++) {
                if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
                tryRing(px + dx * step, py + dy * step, edge, off, cardOff);
              }
            }
          }
          if (best) break;
        }
      }
    }
  }
  const halfSoftPad = Math.tan(rad(ui.caption.marginDegrees / 2));
  const cardOffWithHeadRoom = Math.tan(rad(ui.caption.marginDegrees + 5));
  const cardOffMid = Math.tan(rad(ui.caption.marginDegrees + 4));
  if (!best) for (const [room, edge, softPad, cardOff, useSoft] of [
    [headRoom, heldBounds, undefined, cardOffWithHeadRoom, true] as const,
    [0, heldBounds, undefined, cardOffWithHeadRoom, true] as const,
    [0, heldBounds, undefined, cardOffMid, true] as const,
    [0, heldBounds, undefined, BASE_MARGIN, true] as const,
    [0, bounds, undefined, cardOffWithHeadRoom, true] as const,
    [0, bounds, undefined, cardOffMid, true] as const,
    [0, bounds, undefined, BASE_MARGIN, true] as const,
  ]) {
    if (softPad !== undefined && softPad > 0 && proj.softObstacles.length === 0) continue;
    const off = room === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + room));
    const sp = softPad ?? BASE_MARGIN;
    const tryAt = (x: number, y: number) => {
      const dx = Math.abs(x - wantX);
      const dy = y - wantY;
      // Lower is better than higher; sideways costs a little more than down.
      const cost = dx * 1.25 + (dy > 0 ? dy * 1.4 : -dy);
      if (best && cost >= best.cost) return;
      const cM = capAt(x, y);
      if (
        clearOfProjectedFast(edge, proj, hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect), BASE_MARGIN, off, cardOff, useSoft, sp, true) &&
        boxClearsFaces(x, y, cM)
      ) {
        best = { cost, x, y };
      }
    };
    tryAt(wantX, wantY);
    if (!best) {
      sweepGrid(edge, useSoft ? 62 : 58, (kx, ky, x, y, cost) => {
        if (best && cost >= best.cost) return;
        const cM = loadGridCell(kx, ky, x, y, useSoft ? 62 : 58);
        if (cM < 0) return;
        if (clearOfProjectedFast(edge, proj, tmpRect, BASE_MARGIN, off, cardOff, useSoft, sp, true, true) && boxClearsFaces(x, y, cM)) {
          best = { cost, x, y };
        }
      });
    }
    if (best) break;
  }
  const shared = (a: Rect, b: Rect, pad = 0) =>
    Math.max(0, Math.min(a.x1, b.x1 + pad) - Math.max(a.x0, b.x0 - pad)) *
    Math.max(0, Math.min(a.y1, b.y1 + pad) - Math.max(a.y0, b.y0 - pad));
  // B1309 (4): If no slot clears both lying table props and player hands/sleeves, keep faces,
  // men's hands/fans, player cards, taken captions, AND player hands/sleeves strictly clear (0 px overlap)
  // by relaxing only tableObstacles.
  let obstacleHit = false;
  if (!best && proj.tableObstacles.length > 0) {
    const obsMargin = BASE_MARGIN;
    for (const [room, edge, sp] of [
      [headRoom, heldBounds, undefined] as const,
      [headRoom / 2, heldBounds, undefined] as const,
      [headRoom, bounds, undefined] as const,
      [headRoom / 2, bounds, undefined] as const,
      [headRoom / 2, bounds, halfSoftPad] as const,
      [headRoom / 2, bounds, 0] as const,
    ]) {
      const off = room === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + room));
      const cardOff = room > 0 ? cardOffWithHeadRoom : BASE_MARGIN;
      const spVal = sp ?? BASE_MARGIN;
      sweepGrid(edge, 54, (kx, ky, x, y, distCost) => {
        if (best && distCost >= best.cost) return;
        const cM = loadGridCell(kx, ky, x, y, 54);
        if (cM < 0) return;
        if (!clearOfProjectedFast(edge, proj, tmpRect, BASE_MARGIN, off, cardOff, true, spVal, false, true)) return;
        const edgePenalty = inside(tmpRect, heldBounds, obsMargin) ? 0 : 20;
        if (best && edgePenalty + distCost >= best.cost) return;
        const area = Math.max(1e-12, (tmpRect.x1 - tmpRect.x0) * (tmpRect.y1 - tmpRect.y0));
        let o = 0;
        for (let i = 0; i < proj.tableObstacles.length; i++) o += shared(tmpRect, proj.tableObstacles[i]);
        const cost = edgePenalty + (o / area) * 15 + distCost;
        if (best && cost >= best.cost) return;
        if (boxClearsFaces(x, y, cM)) best = { cost, x, y };
      });
      if (best) {
        obstacleHit = true;
        break;
      }
    }
  }
  const softHit = !best && proj.softObstacles.length > 0;
  // If no slot clears both hard obstacles (with headRoom/heldBounds) and softObstacles (player hands/sleeves),
  // keep faces, men's hands/fans, cards, taken, and heldBounds strictly clear with headRoom before falling back
  // to the 0-room / 0-edge pass (B1255 2, B1318 3, B1339 4).
  if (!best && proj.softObstacles.length > 0) {
    const softMargin = BASE_MARGIN;
    for (const [room, edge] of [
      [headRoom, heldBounds] as const,
      [0, bounds] as const,
    ]) {
      const off = room === 0 ? BASE_MARGIN : Math.tan(rad(ui.caption.marginDegrees + room));
      const cardOff = room > 0 ? cardOffWithHeadRoom : BASE_MARGIN;
      const evalSoft = (x: number, y: number, cM: number, distCost: number) => {
        if (!clearOfProjectedFast(edge, proj, tmpRect, BASE_MARGIN, off, cardOff, false, BASE_MARGIN, true)) return;
        const edgePenalty = inside(tmpRect, heldBounds, softMargin) ? 0 : 20;
        if (best && edgePenalty + distCost >= best.cost) return;
        const area = Math.max(1e-12, (tmpRect.x1 - tmpRect.x0) * (tmpRect.y1 - tmpRect.y0));
        let s = 0;
        for (let i = 0; i < proj.softObstacles.length; i++) s += shared(tmpRect, proj.softObstacles[i]);
        const cost = edgePenalty + (s / area) * 15 + distCost;
        if (best && cost >= best.cost) return;
        if (boxClearsFaces(x, y, cM)) best = { cost, x, y };
      };
      sweepGrid(edge, 58, (kx, ky, x, y, distCost) => {
        if (best && distCost >= best.cost) return;
        const cM = loadGridCell(kx, ky, x, y, 58);
        if (cM < 0) return;
        evalSoft(x, y, cM, distCost);
      }, 4);
      if (best) break;
    }
  }
  if (!best) {
    // Plain [0, bounds] pass keeping Tier 0 (faces), Tier 1 (cards+holding hand), Tier 2 (reach+thing), Tier 3 (men's hands) clear, relaxing table + rest hands.
    sweepGrid(bounds, 50, (kx, ky, x, y, cost) => {
      if (best && cost >= best.cost) return;
      const cM = loadGridCell(kx, ky, x, y, 50);
      if (cM < 0) return;
      if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, false, BASE_MARGIN, false, true) && boxClearsFaces(x, y, cM)) {
        const area = Math.max(1e-12, (tmpRect.x1 - tmpRect.x0) * (tmpRect.y1 - tmpRect.y0));
        let s = 0;
        for (let i = 0; i < proj.softObstacles.length; i++) s += shared(tmpRect, proj.softObstacles[i]);
        const cCost = (s / area) * 15 + cost;
        if (!best || cCost < best.cost) best = { cost: cCost, x, y };
      }
    }, 4);
  }
  let menHandsHit = false;
  if (!best) {
    // B1659 (3)(c) Pass 4: relax Tier 3 (men's hands) while keeping Tier 0 (faces), Tier 1 (held cards + holding hand),
    // and Tier 2 (reaching/pressing hand + thing) strictly clear!
    sweepGrid(bounds, 2, (kx, ky, x, y, distCost) => {
      if (best && distCost >= best.cost) return;
      const cM = loadGridCell(kx, ky, x, y, 2);
      if (cM < 0) return;
      if (clearOfProjectedFast(bounds, proj, tmpRect, BASE_MARGIN, BASE_MARGIN, BASE_MARGIN, false, BASE_MARGIN, false, false, false) && boxClearsFaces(x, y, cM)) {
        const area = Math.max(1e-12, (tmpRect.x1 - tmpRect.x0) * (tmpRect.y1 - tmpRect.y0));
        let m = 0;
        for (let i = 0; i < proj.obstacles.length; i++) m += shared(tmpRect, proj.obstacles[i]);
        let s = 0;
        for (let i = 0; i < proj.softObstacles.length; i++) s += shared(tmpRect, proj.softObstacles[i]);
        const cCost = (m / area) * 30 + (s / area) * 10 + distCost;
        if (!best || cCost < best.cost) best = { cost: cCost, x, y };
      }
    }, 4);
    if (best) menHandsHit = true;
  }
  const forced = !best || menHandsHit;
  if (!best) {
    // No free place: the one that covers least. Every place of the same grid is weighed by what the card
    // would lie over, as a share of the card's own area on the view.
    const allFaces = proj.speaker ? [...proj.faces, proj.speaker] : proj.faces;
    const cardsList = proj.cards ? [proj.cards] : [];
    const margin = BASE_MARGIN;
    const faceBoxPad = Math.max(margin, 0.08);
    const over = (r: Rect, area: number, list: Rect[], pad = 0) => {
      let m = 0;
      for (let i = 0; i < list.length; i++) {
        const sArea = shared(r, list[i], pad);
        if (sArea > m) m = sArea;
      }
      return m / area;
    };
    const sumOver = (r: Rect, area: number, list: Rect[]) => {
      let s = 0;
      for (let i = 0; i < list.length; i++) s += shared(r, list[i]);
      return s / area;
    };
    const weigh = (x: number, y: number) => {
      const dx = Math.abs(x - wantX);
      const dy = y - wantY;
      const farCost = (dx * 1.25 + (dy > 0 ? dy * 1.4 : -dy)) * t.forced.far;
      if (best && farCost >= best.cost) return;
      const cM = capAt(x, y);
      const r = hangRectInto(basis, x, y, distanceM, (input.widthCaps * cM) / 2, (input.heightCaps * cM) / 2, tmpRect);
      const area = Math.max(1e-12, (r.x1 - r.x0) * (r.y1 - r.y0));
      const outside = 1 - shared(r, bounds) / area;
      // View bounds strictly win first, then faces (with margin and 3D AABB clearance), then cards, then taken captions, then hard obstacles, then soft obstacles.
      const faceOver = over(r, area, allFaces);
      const faceNear = over(r, area, allFaces, margin);
      const faceBoxNear = over(r, area, allFaces, faceBoxPad);
      const cardsOver = over(r, area, cardsList);
      const cardsNear = over(r, area, cardsList, margin);
      const cardsHandOver = sumOver(r, area, proj.cardsHandObstacles);
      const reachOver = sumOver(r, area, proj.reachObstacles);
      const takenOver = over(r, area, proj.taken);
      const guideOver = proj.guide ? shared(r, proj.guide) / area : 0;
      let cost =
        (outside > 1e-6 ? 5000 : 0) +
        outside * t.forced.outside * 100 +
        (faceOver > 0 ? 1000 : 0) +
        faceOver * t.forced.face * 10 +
        (faceNear > 0 ? 500 : 0) +
        faceNear * t.forced.face * 5 +
        (faceBoxNear > 0 ? 250 : 0) +
        faceBoxNear * t.forced.face * 2 +
        (cardsOver > 0 ? 300 : 0) +
        cardsOver * t.forced.cards +
        (cardsNear > 0 ? 150 : 0) +
        cardsNear * t.forced.cards +
        (cardsHandOver > 0 ? 250 : 0) +
        cardsHandOver * 200 +
        (guideOver > 0 ? 220 + 150 * guideOver : 0) +
        (reachOver > 0 ? 180 : 0) +
        reachOver * 120 +
        (takenOver > 0 ? 800 : 0) +
        takenOver * 400 +
        sumOver(r, area, proj.obstacles) * 30 +
        sumOver(r, area, proj.softObstacles) * 10 +
        farCost;
      if (!best || cost < best.cost) {
        if ((faceOver === 0 || takenOver === 0) && !boxClearsFaces(x, y, cM)) cost += 2000;
        if (!best || cost < best.cost) best = { cost, x, y };
      }
    };
    // The card's middle is kept far enough inside the view for the whole card to be in it, where the view is big enough.
    const halfW = widthM0 / 2 / distanceM;
    const x0 = Math.min(0, bounds.x0 + halfW + margin);
    const x1 = Math.max(0, bounds.x1 - halfW - margin);
    const y0 = Math.min(0, bounds.y0 + halfH + margin);
    const y1 = Math.max(0, bounds.y1 - halfH - margin);
    const coarseStep = step * 3;
    for (let y = y0; y <= y1 + 1e-9; y += coarseStep) for (let x = x0; x <= x1 + 1e-9; x += coarseStep) weigh(x, y);
    weigh(Math.min(x1, Math.max(x0, wantX)), Math.min(y1, Math.max(y0, wantY)));
    if (best) {
      const bx = (best as { x: number; y: number }).x;
      const by = (best as { x: number; y: number }).y;
      const rx0 = Math.max(x0, bx - step * 2);
      const rx1 = Math.min(x1, bx + step * 2);
      const ry0 = Math.max(y0, by - step * 2);
      const ry1 = Math.min(y1, by + step * 2);
      for (let y = ry0; y <= ry1 + 1e-9; y += step) for (let x = rx0; x <= rx1 + 1e-9; x += step) weigh(x, y);
    }
  }
  const found = best as unknown as { cost: number; x: number; y: number };
  let finalDist = distanceM;
  let capM = capAt(found.x, found.y);
  let widthM = input.widthCaps * capM;
  let heightM = input.heightCaps * capM;
  let hung = hang(view, found.x, found.y, finalDist, widthM, heightM);
  // B1677 (3) depth mend: pull plate forward along the exact same view ray whenever any corner/edge
  // would stand behind the table or rail solid. Preserves 2D view rect and angular capDegrees identically.
  if (input.distanceM === undefined) {
    const hitT = minTableRailHitT(view.eye, { p: hung.p, q: hung.q, widthM, heightM }, 0.02);
    if (hitT < 1) {
      const pulled = Math.max(CLOSEST_PLATE_M, finalDist * hitT * 0.94);
      const scale = pulled / finalDist;
      finalDist = pulled;
      capM *= scale;
      widthM = input.widthCaps * capM;
      heightM = input.heightCaps * capM;
      hung = hang(view, found.x, found.y, finalDist, widthM, heightM);
    }
  }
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
    distanceM: finalDist,
    atEdge: !inView,
    forced,
    softHit,
    obstacleHit,
    rect: hung.rect,
  };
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
const _defaultRoomQ: Quat = (() => {
  const v1 = gameViews["room.v1"];
  const facing = unit(sub(v1.from, v1.aim));
  const right = unit(cross([0, 1, 0], facing));
  return quatOfAxes(right, cross(facing, right), facing);
})();
const _scratchEyesView: SeatView = { eye: [0, 0, 0], q: _defaultRoomQ, fovXDegrees: 0, fovYDegrees: 0 };

/**
 * Allocation-free `eyesView` writing into a reusable `SeatView` (default: module scratch).
 * Callers that only inspect the view synchronously within the same tick avoid per-tick object/array churn.
 */
export const eyesViewInto = (head: { p: Vec3; q: Quat }, c: ShowcaseConfig = config, out: SeatView = _scratchEyesView, field?: HeadsetField): SeatView => {
  if (field) {
    out.eye = head.p;
    out.q = head.q;
    out.fovXDegrees = field.fovXDegrees;
    out.fovYDegrees = field.fovYDegrees;
    out.minDepthM = field.minDepthM;
    return out;
  }
  if (out.minDepthM !== undefined) delete out.minDepthM;
  const aspect = c.formats.preview.width / c.formats.preview.height;
  const fovY = eyesFovDegrees(c, aspect);
  const fovX = (2 * Math.atan(Math.tan(rad(fovY) / 2) * aspect) * 180) / Math.PI;
  const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
  out.eye = head.p;
  out.q = turned ? head.q : _defaultRoomQ;
  out.fovXDegrees = fovX;
  out.fovYDegrees = fovY;
  return out;
};

/**
 * The same for the head of the world at a tick, as the capture draws it (src/capture/gamescene.ts, aim): a
 * head that is not turned (no headset, no script) looks the way of room.v1, the view straight ahead from the seat.
 */
export const eyesView = (head: { p: Vec3; q: Quat }, c: ShowcaseConfig = config, field?: HeadsetField): SeatView => {
  if (field) return { eye: head.p, q: head.q, ...field };
  const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
  if (turned) return seatView(head.p, head.q, c);
  return seatView(head.p, _defaultRoomQ, c);
};

/** The turn of a card at p that faces the eyes and stands level with upHint (camera up or room up). */
export const turnedTo = (eye: Vec3, p: Vec3, upHint: Vec3 = [0, 1, 0]): Quat => {
  const facing = unit(sub(eye, p));
  let right = cross(upHint, facing);
  right = len(right) > 1e-6 ? unit(right) : [1, 0, 0];
  return quatOfAxes(right, cross(facing, right), facing);
};

let placerWarmedUp = false;
/**
 * B1710 (7): Warm up JIT compilation of the placer on synthetic inputs once while loading, before tick 0,
 * without firing test place-call observers or mutating any world state.
 */
export const warmupPlacer = (c: ShowcaseConfig = config): void => {
  if (placerWarmedUp) return;
  placerWarmedUp = true;
  const view = eyesView({ p: [0, 1.15, 0.72], q: [0, 0, 0, 1] }, c);
  const spk: Box = { min: [-0.1, 1.15, -0.75], max: [0.1, 1.38, -0.55] };
  const base: PlacerInput = {
    view,
    speaker: spk,
    faces: [spk, { min: [-0.7, 1.15, -0.25], max: [-0.5, 1.38, -0.05] }, { min: [0.5, 1.15, -0.25], max: [0.7, 1.38, -0.05] }],
    cardsHandObstacles: [{ min: [-0.12, 0.85, 0.32], max: [0.12, 1.0, 0.48] }],
    reachObstacles: [{ min: [0.15, 0.78, 0.25], max: [0.28, 0.9, 0.38] }],
    obstacles: [{ min: [-0.2, 0.8, -0.4], max: [0.2, 0.95, -0.2] }],
    tableObstacles: [{ min: [-0.1, 0.74, -0.1], max: [0.1, 0.8, 0.1] }],
    softObstacles: [{ min: [-0.35, 0.75, 0.45], max: [-0.22, 0.88, 0.58] }],
    cards: { min: [-0.1, 0.85, 0.35], max: [0.1, 0.98, 0.45] },
    taken: [],
    textScale: 0.8,
    widthCaps: 14,
    heightCaps: 2.4,
  };
  for (let i = 0; i < 25; i++) {
    const p1 = placeCaption(base, c);
    stillGood(base, p1);
    const p2 = placeCaption({ ...base, lastPlace: { p: p1.p } }, c);
    stillGood(base, p2);
    if (i < 5) placeCaption({ ...base, faces: [{ min: [-2, 0, -2], max: [2, 2.5, 0.4] }] }, c);
  }
};
