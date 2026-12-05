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
  /** Additional room boxes captions must not cover (men's hands, held fans, serve landings). */
  obstacles?: Box[];
  /** The player's cards, or null when he has none. */
  cards: Box | null;
  /** Captions already hanging (boxOfPlacement), when two men speak at once: this one keeps off them too. */
  taken?: Box[];
  /** The caption card's size in capital-letter heights (WordCard.widthCaps, heightCaps). */
  widthCaps: number;
  heightCaps: number;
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
const corners = (b: Box): Vec3[] => {
  const out: Vec3[] = [];
  for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) out.push([x, y, z]);
  return out;
};
/** The rectangle a box of the room covers on the view; null when it is behind the eyes. */
export const rectOfBox = (view: SeatView, box: Box): Rect | null => rectOfPoints(view, corners(box));
/** The edges of the view. */
export const viewRect = (view: SeatView): Rect => {
  const tx = Math.tan(rad(view.fovXDegrees) / 2);
  const ty = Math.tan(rad(view.fovYDegrees) / 2);
  return { x0: -tx, y0: -ty, x1: tx, y1: ty };
};
export const overlaps = (a: Rect, b: Rect, margin = 0): boolean => a.x0 < b.x1 + margin && a.x1 > b.x0 - margin && a.y0 < b.y1 + margin && a.y1 > b.y0 - margin;
export const inside = (a: Rect, outer: Rect, margin = 0): boolean => a.x0 >= outer.x0 + margin && a.x1 <= outer.x1 - margin && a.y0 >= outer.y0 + margin && a.y1 <= outer.y1 - margin;

/** The card hung at a point of the view (x and y as tangents), a given distance from the eyes. */
const hang = (view: SeatView, x: number, y: number, distanceM: number, widthM: number, heightM: number) => {
  const ahead = unit(turn([x, y, -1], view.q));
  const p = add(view.eye, mul(ahead, distanceM));
  // Level with the room (B351): sideways axis is horizontal (right.y === 0), up is the room's up, and the plate faces the eye.
  const facing = mul(ahead, -1);
  const rawRight = cross([0, 1, 0], facing);
  const right = len(rawRight) > 1e-6 ? unit(rawRight) : unit(turn([1, 0, 0], view.q));
  const up = cross(facing, right);
  const hw = mul(right, widthM / 2);
  const hh = mul(up, heightM / 2);
  const rect = rectOfPoints(view, [add(add(p, hw), hh), add(sub(p, hw), hh), sub(add(p, hw), hh), sub(sub(p, hw), hh)]) as Rect;
  return { p, q: quatOfAxes(right, up, facing), rect };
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
  return rect !== null && clearOf(input, rect);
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
 * `held` is more free space kept to the edge of view, in degrees, asked for when a caption is hung (config
 * captions.heldDegrees): a hung caption keeps its place (stillGood asks for the plain margin only) until the
 * eyes have turned that far past it, so a turning head does not hang it again on every tick.
 */
const clearOf = (input: PlacerInput, rect: Rect, room = 0, held = 0): boolean => {
  const margin = Math.tan(rad(ui.caption.marginDegrees));
  const off = Math.tan(rad(ui.caption.marginDegrees + room));
  // The held room is taken off the view's own half angles, so it is true degrees of turning at the edge
  // (a tangent's worth of 6 degrees at the side edge of a view 102 degrees wide is under 3 degrees of turn).
  const edge: Rect = held > 0 ? viewRect({ ...input.view, fovXDegrees: Math.max(1, input.view.fovXDegrees - 2 * held), fovYDegrees: Math.max(1, input.view.fovYDegrees - 2 * held) }) : viewRect(input.view);
  if (!inside(rect, edge, margin)) return false;
  for (const face of input.faces) {
    const r = rectOfBox(input.view, face);
    if (r && overlaps(rect, r, off)) return false;
  }
  const obsOff = Math.tan(rad(ui.caption.marginDegrees + Math.max(room, 4.5)));
  for (const obs of input.obstacles ?? []) {
    const r = rectOfBox(input.view, obs);
    if (r && overlaps(rect, r, obsOff)) return false;
  }
  for (const other of input.taken ?? []) {
    const r = rectOfBox(input.view, other);
    if (r && overlaps(rect, r, margin)) return false;
  }
  const sp = rectOfBox(input.view, input.speaker);
  if (sp && overlaps(rect, sp, off)) return false;
  if (input.cards) {
    const r = rectOfBox(input.view, input.cards);
    const cardOff = Math.tan(rad(ui.caption.marginDegrees + (room >= ui.caption.headRoomDegrees ? 1 : 0)));
    if (r && overlaps(rect, r, cardOff)) return false;
  }
  return true;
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

/**
 * Where the caption goes. The first choice is just under the speaker's face; from there the nearest
 * free place is taken, a place lower down before one higher up. A caption is always given a place: when
 * the view has no free place of that size at all, the place that covers least is taken (`forced`), a man's
 * face spared before the player's cards, the cards before another caption, and as much of the card inside
 * the view as can be. A line that is spoken is never left unshown.
 */
export const placeCaption = (input: PlacerInput, c: ShowcaseConfig = config): Placement => {
  const { view } = input;
  const t = ui.caption;
  const bounds = viewRect(view);
  const mid: Vec3 = mul(add(input.speaker.min, input.speaker.max), 0.5);
  const away = len(sub(mid, view.eye));
  const distanceM = Math.min(t.farM, Math.max(t.nearM, away * t.depthShare));
  const capM = capMetresFor(input.widthCaps, input.heightCaps, distanceM, c.captions.textHeightDegrees);
  const widthM = input.widthCaps * capM;
  const heightM = input.heightCaps * capM;
  const halfH = heightM / 2 / distanceM;

  // The first choice.
  const head = rectOfBox(view, input.speaker);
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
  const heldDegrees = c.captions.heldDegrees;
  for (const [room, held] of [
    [t.headRoomDegrees, heldDegrees],
    [t.headRoomDegrees / 2, heldDegrees],
    [0, heldDegrees],
    [t.headRoomDegrees, 0],
    [0, 0],
  ]) {
    const tryAt = (x: number, y: number) => {
      const dx = Math.abs(x - wantX);
      const dy = y - wantY;
      // Lower is better than higher; sideways costs a little more than down.
      const cost = dx * 1.25 + (dy > 0 ? dy * 2.5 : -dy);
      if (best && cost >= best.cost) return;
      if (clearOf(input, hang(view, x, y, distanceM, widthM, heightM).rect, room, held)) best = { cost, x, y };
    };
    tryAt(wantX, wantY - Math.tan(rad(room)));
    if (!best) {
      for (let y = bounds.y0; y <= bounds.y1 + 1e-9; y += step) for (let x = bounds.x0; x <= bounds.x1 + 1e-9; x += step) tryAt(x, y);
      // And the rows and columns through the first choice, so a place straight under or beside it is found exactly.
      for (let y = bounds.y0; y <= bounds.y1 + 1e-9; y += step / 2) tryAt(wantX, y);
      for (let x = bounds.x0; x <= bounds.x1 + 1e-9; x += step / 2) tryAt(x, wantY);
    }
    if (best) break;
  }
  const forced = !best;
  if (!best) {
    // No free place: the one that covers least. Every place of the same grid is weighed by what the card
    // would lie over, as a share of the card's own area on the view.
    const rects = {
      faces: [...input.faces, input.speaker].map((f) => rectOfBox(view, f)).filter((r): r is Rect => r !== null),
      obstacles: (input.obstacles ?? []).map((o) => rectOfBox(view, o)).filter((r): r is Rect => r !== null),
      cards: input.cards ? [rectOfBox(view, input.cards)].filter((r): r is Rect => r !== null) : [],
      taken: (input.taken ?? []).map((o) => rectOfBox(view, o)).filter((r): r is Rect => r !== null),
    };
    const shared = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const weigh = (x: number, y: number) => {
      const r = hang(view, x, y, distanceM, widthM, heightM).rect;
      const area = Math.max(1e-12, (r.x1 - r.x0) * (r.y1 - r.y0));
      const over = (list: Rect[]) => Math.max(0, ...list.map((o) => shared(r, o))) / area;
      const outside = 1 - shared(r, bounds) / area;
      const dx = Math.abs(x - wantX);
      const dy = y - wantY;
      const cost =
        outside * t.forced.outside +
        over(rects.faces) * t.forced.face +
        over(rects.obstacles) * 25 +
        over(rects.cards) * t.forced.cards +
        over(rects.taken) * t.forced.taken +
        (dx * 1.25 + (dy > 0 ? dy * 2.5 : -dy)) * t.forced.far;
      if (!best || cost < best.cost) best = { cost, x, y };
    };
    // The card's middle is kept far enough inside the view for the whole card to be in it, where the view is big enough.
    const halfW = widthM / 2 / distanceM;
    const margin = Math.tan(rad(t.marginDegrees));
    const x0 = Math.min(0, bounds.x0 + halfW + margin);
    const x1 = Math.max(0, bounds.x1 - halfW - margin);
    const y0 = Math.min(0, bounds.y0 + halfH + margin);
    const y1 = Math.max(0, bounds.y1 - halfH - margin);
    for (let y = y0; y <= y1 + 1e-9; y += step) for (let x = x0; x <= x1 + 1e-9; x += step) weigh(x, y);
    weigh(Math.min(x1, Math.max(x0, wantX)), Math.min(y1, Math.max(y0, wantY)));
  }
  const found = best as unknown as { cost: number; x: number; y: number };
  const hung = hang(view, found.x, found.y, distanceM, widthM, heightM);
  return {
    p: hung.p,
    q: hung.q,
    widthM,
    heightM,
    capM,
    capDegrees: c.captions.textHeightDegrees,
    distanceM,
    atEdge: !inView,
    forced,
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
