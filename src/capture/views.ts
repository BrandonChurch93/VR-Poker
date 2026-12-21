// THE LIST OF VIEWS that `still`, `sheet` and the address's `camera` read, for the game's presets
// (src/core/CONTRACT.md, section H). Plain numbers in room space (the origin is the floor under the
// table's centre); no three.js here, so a test can read the list with no browser.
// Each folder keeps its own views and this file only names them:
//   room.v1, room.v2, room.v3     src/scenes/room (stillViews: the three views from the seat, kit/06)
//   table.top, table.player       src/scenes/table (VIEW_FROM_ABOVE, VIEW_FROM_SEAT)
//   shop.things                   src/shop/showrows.ts (VIEW_SHOP_THINGS: the eighteen in rows, from the seat)
//   sal.seat, vince.seat, donnie.seat, hands.seat, <man>.close, table.side, table.crate
//                                 this file (seatViews, below): the views from the seat the kit names by unit
// "eyes" is not in the list: it is the player's head of the world at that tick.
import { config } from "../core/config";
import { stillInputs, type DesktopSample, type Inputs, type Vec3 } from "../core/world";
import { stillViews } from "../scenes/room/views";
import { CRATE, MAN_HOLD, SEATS, SIDE_TABLE, TABLE, VIEW_FROM_ABOVE, VIEW_FROM_SEAT, eyesOf } from "../scenes/table/layout";
import { VIEW_SHOP_THINGS } from "../shop/showrows";

export interface ViewNumbers {
  from: Vec3;
  aim: Vec3;
  up: Vec3;
  /** The upright field of view, in degrees. */
  fovDegrees: number;
  /** Nothing nearer the camera than this is drawn; left out, the camera keeps its own. */
  near?: number;
}

const fromRoom = (v: { from: Vec3; to: Vec3; fovDegrees: number }): ViewNumbers => ({ from: [...v.from] as Vec3, aim: [...v.to] as Vec3, up: [0, 1, 0], fovDegrees: v.fovDegrees });
const fromTable = (v: { from: readonly number[]; aim: readonly number[]; up: readonly number[]; fieldOfViewDegrees: number; near: number }): ViewNumbers => ({
  from: [...v.from] as Vec3,
  aim: [...v.aim] as Vec3,
  up: [...v.up] as Vec3,
  fovDegrees: v.fieldOfViewDegrees,
  near: v.near,
});

// ---- THE VIEWS FROM THE SEAT THAT THE KIT NAMES BY UNIT (kit/07-QUALITY-BAR.md, the table of stills) ----
// Cameras alone: every one stands at the seat's eyes (room.v1's place) and is plain arithmetic on places the
// folders already give (the men's seats and eyes, the side table and the crate of src/scenes/table/layout.ts,
// the resting hands of src/core/world.ts). Nothing here draws, lights or poses anything: what is IN the view
// is the preset's (a hand at the table, a line being said, the lamp), so a view says only where the camera is.
//   sal.seat, donnie.seat, vince.seat   "beside V1", "beside V2", "beside V3": the room's own three cameras
//                                       under the man's name, since "Sal is judged in V1, Vince in V3 and
//                                       Donnie in V2, where each man sits in the room".
//   hands.seat                          "both hands at the table from the seat; beside H5": straight ahead and
//                                       lower than V1, Sal's eyes as far over the picture's middle as the
//                                       player's resting wrists are under it, at the angle of the eyes.
//   sal.close, vince.close, donnie.close  "his head, shoulders and hands at the table, filling the frame":
//                                       the top of his head and the felt where he holds his cards hold
//                                       CLOSE_FILL of the picture's height.
//   table.side, table.crate             "the side table, close", "the crate, close": the top and what stands
//                                       on it, inside the middle CLOSE_FILL of a square picture (so of any wider one).
// NOT here, since no camera alone makes them: `*.sheet`, `*.faces`, `men.lineup`, `hands.h3`, `hands.h4` (a man
// or a hand alone on plain grey, laid out as its picture), `room.lampoff` (room.v1 with the lamp off: a preset),
// `hands.fan`, `shop.card`, `shop.big`, `shop.hair` (a moment of the game held to the camera).
const add = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const less = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dotOf = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossOf = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unitOf = (a: Readonly<Vec3>): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

/** The part of a close picture's height (or of its square) that the thing it shows holds. */
export const CLOSE_FILL = 0.8;
/** A man's head above his eyes and how high things stand on the side table and the crate, in metres: starting numbers for a camera's frame, read from no picture. */
export const CLOSE_ROOM = { headOverEyesM: 0.16, thingsStandM: 0.3 } as const;

/** The seat's eyes: where room.v1 stands. */
const seatEyes = (): Vec3 => [...stillViews["room.v1"].from] as Vec3;

/**
 * A camera at `from`, y up, that looks down the line halfway between two points, so that one is as far over
 * the picture's middle as the other is under it. `fill` (0 to 1) is the part of the picture's height between
 * them, and the angle is made from it; with `fovDegrees` given the angle is that one and `fill` is not read.
 */
export const viewHolding = (from: Readonly<Vec3>, high: Readonly<Vec3>, low: Readonly<Vec3>, o: { fill?: number; fovDegrees?: number }): ViewNumbers => {
  const toHigh = unitOf(less(high, from));
  const toLow = unitOf(less(low, from));
  const axis = unitOf(add(toHigh, toLow));
  const half = Math.acos(Math.min(1, Math.max(-1, dotOf(toHigh, axis))));
  const fovDegrees = o.fovDegrees ?? toDegrees(2 * Math.atan(Math.tan(half) / (o.fill ?? CLOSE_FILL)));
  return { from: [...from] as Vec3, aim: add(from, axis), up: [0, 1, 0], fovDegrees };
};

/**
 * A camera at `from`, y up, aimed at the middle of some points, with the smallest angle that keeps every one
 * inside the middle `fill` of a SQUARE picture: so inside that part of any picture at least as wide as it is high.
 */
export const viewAround = (from: Readonly<Vec3>, points: readonly Readonly<Vec3>[], fill: number = CLOSE_FILL): ViewNumbers => {
  const middle = points.reduce<Vec3>((m, p) => add(m, [p[0] / points.length, p[1] / points.length, p[2] / points.length]), [0, 0, 0]);
  const forward = unitOf(less(middle, from));
  const right = unitOf(crossOf(forward, [0, 1, 0]));
  const up = crossOf(right, forward);
  let reach = 0;
  for (const p of points) {
    const d = less(p, from);
    const depth = dotOf(d, forward);
    reach = Math.max(reach, Math.abs(dotOf(d, right)) / depth, Math.abs(dotOf(d, up)) / depth);
  }
  return { from: [...from] as Vec3, aim: middle, up: [0, 1, 0], fovDegrees: toDegrees(2 * Math.atan(reach / fill)) };
};

/** The top of a man's head and the felt where he holds his cards (MAN_HOLD.fromSeatM in front of his seat): what `<man>.close` holds. */
export const closeOf = (man: "Sal" | "Vince" | "Donnie"): { high: Vec3; low: Vec3 } => {
  const eyes = eyesOf(man);
  const s = SEATS[man];
  return {
    high: [eyes[0], eyes[1] + CLOSE_ROOM.headOverEyesM, eyes[2]],
    low: [s.at[0] + s.facing[0] * MAN_HOLD.fromSeatM, TABLE.feltY, s.at[1] + s.facing[1] * MAN_HOLD.fromSeatM],
  };
};
/** The four corners of a box's top and the four over them where the things on it end. */
const topAndOver = (b: { x0: number; x1: number; z0: number; z1: number; top: number }): Vec3[] =>
  [b.top, b.top + CLOSE_ROOM.thingsStandM].flatMap((y) => [[b.x0, y, b.z0], [b.x1, y, b.z0], [b.x0, y, b.z1], [b.x1, y, b.z1]] as Vec3[]);
/** The middle of the player's two wrists at rest at the table (src/core/world.ts, stillInputs). */
export const restingWrists = (): Vec3 => {
  const h = stillInputs(0, config).hands;
  return [(h.left.wrist.p[0] + h.right.wrist.p[0]) / 2, (h.left.wrist.p[1] + h.right.wrist.p[1]) / 2, (h.left.wrist.p[2] + h.right.wrist.p[2]) / 2];
};

/** The views from the seat named by unit, as `gameViews` holds them. */
export const seatViews: Readonly<Record<string, ViewNumbers>> = {
  "sal.seat": fromRoom(stillViews["room.v1"]),
  "donnie.seat": fromRoom(stillViews["room.v2"]),
  "vince.seat": fromRoom(stillViews["room.v3"]),
  "hands.seat": viewHolding(seatEyes(), eyesOf("Sal"), restingWrists(), { fovDegrees: config.formats.seatFovDegrees }),
  "sal.close": viewHolding(seatEyes(), closeOf("Sal").high, closeOf("Sal").low, { fill: CLOSE_FILL }),
  "vince.close": viewHolding(seatEyes(), closeOf("Vince").high, closeOf("Vince").low, { fill: CLOSE_FILL }),
  "donnie.close": viewHolding(seatEyes(), closeOf("Donnie").high, closeOf("Donnie").low, { fill: CLOSE_FILL }),
  "table.side": viewAround(seatEyes(), topAndOver(SIDE_TABLE)),
  "table.crate": viewAround(seatEyes(), topAndOver(CRATE)),
};

export const gameViews: Readonly<Record<string, ViewNumbers>> = {
  "room.v1": fromRoom(stillViews["room.v1"]),
  "room.v2": fromRoom(stillViews["room.v2"]),
  "room.v3": fromRoom(stillViews["room.v3"]),
  [VIEW_FROM_ABOVE.name]: fromTable(VIEW_FROM_ABOVE),
  [VIEW_FROM_SEAT.name]: fromTable(VIEW_FROM_SEAT),
  [VIEW_SHOP_THINGS.name]: fromTable(VIEW_SHOP_THINGS),
  ...seatViews,
};
export const gameViewNames = (): string[] => Object.keys(gameViews);

/**
 * THE ONE PLACE the angle of the player's eyes is read from, for the capture, the page, the mouse hands and
 * the caption placer (src/ui/placer.ts, seatView): the camera's UPRIGHT angle in degrees, as three.js takes it.
 * Settled by the lead (Decision B29, Dec 2, 2026): formats.seatFovDegrees (70) is the upright angle of the
 * capture camera; the view is then 102.4 degrees wide at 16:9. Picture T seats Vince and Donnie 43.7 degrees
 * off the line to Sal as seen from the seat, so the framing check of kit/02-SUBJECT.md (all three heads in
 * the frame, in thirds) can only pass at that angle. `aspect` is the frame's width over its height.
 */
export const eyesFovDegrees = (c: { formats: { seatFovDegrees: number } }, _aspect: number): number => c.formats.seatFovDegrees;

/** Horizontal angle of a centred perspective camera. Use the render target, not the mouse's startup aspect. */
export const horizontalFovDegrees = (vertical: number, aspect: number): number =>
  2 * Math.atan(Math.tan(vertical * (Math.PI / 180) / 2) * aspect) * (180 / Math.PI);

/** B14919. A carried pose can still contain either field. Neither is evidence
 * of the current frame unless this tick came from the desktop eyes. */
export const desktopEyesInput = (sample: Inputs, tick: number, width: number, height: number, desktopEyes: boolean): Inputs => {
  // A forwarded or frozen sample cannot certify XR. Only a session inside its
  // own frame callback can add a current pair, after this adapter.
  if (sample.stereoView) sample = { ...sample, stereoView: null };
  if (sample.desktopView) sample = { ...sample, desktopView: null };
  const y = sample.desktopFovYDegrees;
  if (desktopEyes && sample.tick === tick && Number.isSafeInteger(tick) && tick >= 0 &&
      sample.stereoView === undefined && sample.headsetField === undefined && sample.xrHandoverAt === undefined &&
      Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0 &&
      y !== undefined && y > 0 && y < 180 && y === eyesFovDegrees(config, width / height)) {
    const x = horizontalFovDegrees(y, width / height);
    if (x > 0 && x < 180) return { ...sample, desktopFovXDegrees: x };
  }
  if (!("desktopFovXDegrees" in sample || "desktopFovYDegrees" in sample)) return sample;
  const { desktopFovXDegrees: _x, desktopFovYDegrees: _y, ...rest } = sample;
  return rest;
};

/** Per live stage, never per tick. A fence skip makes no call to submitted().
 * Keep only the submitted eyes camera, not the world, browser or mutable camera. */
export const desktopSubmissions = () => {
  let previous: DesktopSample | null = null;
  const angle = (x?: number) => typeof x === "number" && x > 0 && x < 180;
  return {
    clear() { previous = null; },
    submitted(sample: DesktopSample) {
      const { head: { p, q }, fovXDegrees: x, fovYDegrees: y } = sample;
      previous = p.length === 3 && q.length === 4 && Number.isFinite(Math.hypot(...p)) &&
        Math.abs(Math.hypot(...q) - 1) <= 1e-6 && angle(x) && angle(y)
        ? { head: { p: [...p], q: [...q] }, fovXDegrees: x, fovYDegrees: y } : null;
    },
    /** Called after desktopEyesInput, which establishes the two current angles. */
    at(input: Inputs, tick: number): Inputs["desktopView"] {
      if (!previous || input.tick !== tick || !Number.isSafeInteger(tick) || tick < 0 ||
          input.desktopView !== undefined || input.stereoView !== undefined ||
          input.xrHandoverAt !== undefined || input.headsetField !== undefined ||
          !angle(input.desktopFovXDegrees) || !angle(input.desktopFovYDegrees)) return null;
      return { tick, previous };
    },
  };
};
