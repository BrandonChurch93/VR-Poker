// THE THREE VIEWS FITTED TO THE PICTURES (the second owner of the room, Dec 2, 2026, 3:05 to 3:20 AM MT).
//
// What is fixed and not fitted: the eye (the contract's stillInputs: seat.eyeHeightM up, at T's seat) and the
// angle of the lens (formats.seatFovDegrees read as the UPRIGHT angle, decision B29; tests/room.views.test.ts
// holds it equal to eyesFovDegrees of src/capture/views.ts, the one place it lives). What is fitted: where the
// view looks, as a turn to the right (yaw) and a tilt up (pitch, negative is down), in degrees. No roll.
//
// The landmarks: things whose place in the room picture T fixes (settled S1: T wins for where things are),
// read from src/scenes/table/layout.ts and the config, never typed again here; and where each is drawn in the
// approved picture, MEASURED as a pixel of a copy of the picture (2720 by 1530, under out/work/room-refs/, never
// the file under references/approved/) off a grid drawn every 100 pixels over the copy, so each reading is
// good to about 15 pixels.
//
// The rule of the fit, one for all three views: the yaw and pitch that make the sum over every landmark's two
// pixel distances (across and down) of softL1(distance / SOFT_PX) smallest, softL1(z) = 2 (sqrt(1 + z^2) - 1).
// It is least squares for a landmark that lands near its place and grows only in proportion for one that lands
// far, so a group the picture draws out of perspective (V2's side table, V3's crate) cannot drag the view off the
// man it looks at. V1 is the view straight ahead (kit/06), so its yaw is held at 0 and only its pitch is fitted.
// FITTED below is that minimum to a tenth of a degree; tests/room.views.test.ts searches for it again and fails
// when FITTED is not it, and fails when a landmark lands further from its measured pixel than its `withinPx`.
import { config } from "../../core/config";
import type { Vec3 } from "../../core/world";
import { SEATS, SIDE_TABLE, TABLE, eyesOf, placeOf } from "../table/layout";
import type { ViewName } from "./layout";

/** The copy the pixels were measured on: the approved pictures' own size. */
export const MEASURED_ON = { width: config.formats.seatStill.width, height: config.formats.seatStill.height } as const;
export const SOFT_PX = 60;

export interface Landmark {
  name: string;
  /** Its place in the room, from T and the config. */
  at: Vec3;
  /** Where the picture draws it: pixels across and down from the top left corner of the 2720 by 1530 copy. MEASURED. */
  pixel: [number, number];
  /** How far from `pixel` it lands in the fitted view, in pixels of that copy, rounded up to the next ten: what is left over. The test holds it. */
  withinPx: number;
  what: string;
}

const felt = TABLE.feltY;
const onFelt = (id: string): Vec3 => {
  const p = placeOf(id).at;
  return [p[0], felt, p[1]];
};
const cardStep = placeOf("cards.You").parts![1].at[0] - placeOf("cards.You").parts![0].at[0];
const mark = (name: string, at: Vec3, pixel: [number, number], withinPx: number, what: string): Landmark => ({ name, at, pixel, withinPx, what });

export const landmarks: Record<ViewName, Landmark[]> = {
  V1: [
    mark("cards.You middle", onFelt("cards.You"), [1362, 1444], 60, "the middle of the third of the player's five cards"),
    mark("cards.You leftmost", [-2 * cardStep, felt, placeOf("cards.You").at[1]], [970, 1454], 120, "the middle of the first card"),
    mark("cards.You rightmost", [2 * cardStep, felt, placeOf("cards.You").at[1]], [1754, 1456], 120, "the middle of the fifth card"),
    mark("glass.You", onFelt("glass.You"), [1970, 1476], 240, "the middle of the foot of the player's glass"),
    mark("whiskey_bottle", onFelt("whiskey_bottle"), [1756, 1080], 180, "the middle of the bottle's foot; V1 stands it beyond the dice, T on the player's side (settled S3)"),
    mark("ashtray", onFelt("ashtray"), [590, 1264], 570, "the middle of the ashtray; V1 has it at the left rail, T near the middle line"),
    mark("keys", onFelt("keys"), [700, 1344], 160, "the middle of the keys"),
    mark("lighter", onFelt("lighter"), [2186, 1250], 170, "the foot of the open lighter"),
    mark("pot", onFelt("pot"), [1380, 1196], 110, "the middle of the pot"),
    mark("far rail", [0, felt + TABLE.railRise, -TABLE.radius], [1380, 1000], 120, "the top of the rail's far side on the middle line, between Sal's hands"),
    mark("Sal's eyes", eyesOf("Sal"), [1360, 524], 110, "between Sal's eyes"),
    mark("Vince's eyes", eyesOf("Vince"), [490, 540], 200, "between Vince's eyes"),
    mark("Donnie's eyes", eyesOf("Donnie"), [2320, 584], 100, "between Donnie's eyes"),
  ],
  V2: [
    mark("Donnie's eyes", eyesOf("Donnie"), [910, 224], 220, "between Donnie's eyes"),
    mark("glass.Donnie", onFelt("glass.Donnie"), [480, 770], 190, "the middle of the foot of Donnie's glass"),
    mark("money.Donnie", onFelt("money.Donnie"), [670, 840], 160, "the middle of Donnie's stacks"),
    mark("lighter", onFelt("lighter"), [616, 1200], 340, "the foot of the open lighter"),
    mark("whiskey_bottle", onFelt("whiskey_bottle"), [190, 1120], 540, "the middle of the bottle's foot"),
    mark("glass.You", onFelt("glass.You"), [160, 1400], 570, "the middle of the foot of the player's glass"),
    mark("side table, the corner toward the table", [SIDE_TABLE.x0, SIDE_TABLE.top, SIDE_TABLE.z0], [1436, 950], 260, "the left corner of the side table's top"),
    mark("cigar_box", [placeOf("cigar_box").at[0], SIDE_TABLE.top, placeOf("cigar_box").at[1]], [2240, 940], 660, "the middle of the box's tray"),
    mark("cigar_cutter", [placeOf("cigar_cutter").at[0], SIDE_TABLE.top, placeOf("cigar_cutter").at[1]], [2050, 1224], 260, "the middle of the cutter"),
    mark("matchbook", [placeOf("matchbook").at[0], SIDE_TABLE.top, placeOf("matchbook").at[1]], [2326, 1200], 380, "the middle of the matchbook"),
    mark("peanut_bowl", [placeOf("peanut_bowl").at[0], SIDE_TABLE.top + 0.02, placeOf("peanut_bowl").at[1]], [2580, 1120], 700, "the middle of the bowl"),
  ],
  V3: [
    mark("Vince's eyes", eyesOf("Vince"), [2130, 236], 200, "between Vince's eyes"),
    mark("glass.Vince", onFelt("glass.Vince"), [2180, 840], 210, "the middle of the foot of Vince's glass"),
    mark("money.Vince", onFelt("money.Vince"), [1980, 1030], 340, "the middle of Vince's stacks"),
    mark("keys", onFelt("keys"), [2140, 1270], 340, "the middle of the keys"),
    mark("ashtray", onFelt("ashtray"), [2600, 1320], 140, "the middle of the ashtray"),
    mark("beer_case", [placeOf("beer_case").at[0], 0.55, placeOf("beer_case").at[1]], [480, 510], 850, "the middle of the case's front, a hand above the crate's top (0.45 m, T: seat height)"),
    mark("bottle_opener", [placeOf("bottle_opener").at[0], 0.45, placeOf("bottle_opener").at[1]], [850, 620], 760, "the middle of the opener"),
    mark("caps", [placeOf("caps").at[0], 0.45, placeOf("caps").at[1]], [630, 686], 910, "the middle of the three caps"),
  ],
};
void SEATS;

/** The fitted direction of each view, degrees: the minimum of `cost` to a tenth of a degree. */
export const FITTED: Record<ViewName, { yaw: number; pitch: number; yawHeld: boolean }> = {
  V1: { yaw: 0, pitch: -10.1, yawHeld: true },
  V2: { yaw: 60.0, pitch: -19.5, yawHeld: false },
  V3: { yaw: -68.9, pitch: -27.6, yawHeld: false },
};

/** Where a point of the room lands in a picture of MEASURED_ON's size, seen from `eye` with the upright angle `fovDegrees`, turned `yaw` right and tilted `pitch` up. */
export const landsAt = (point: Readonly<Vec3>, eye: Readonly<Vec3>, fovDegrees: number, yaw: number, pitch: number): [number, number] => {
  const y = (yaw * Math.PI) / 180;
  const t = (pitch * Math.PI) / 180;
  const f: Vec3 = [Math.sin(y) * Math.cos(t), Math.sin(t), -Math.cos(y) * Math.cos(t)];
  const r: Vec3 = [Math.cos(y), 0, Math.sin(y)];
  const u: Vec3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const d: Vec3 = [point[0] - eye[0], point[1] - eye[1], point[2] - eye[2]];
  const depth = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
  const focal = MEASURED_ON.height / 2 / Math.tan((fovDegrees * Math.PI) / 360);
  return [MEASURED_ON.width / 2 + (focal * (d[0] * r[0] + d[1] * r[1] + d[2] * r[2])) / depth, MEASURED_ON.height / 2 - (focal * (d[0] * u[0] + d[1] * u[1] + d[2] * u[2])) / depth];
};

const softL1 = (z: number) => 2 * (Math.sqrt(1 + z * z) - 1);
/** What the fit makes smallest. */
export const cost = (name: ViewName, eye: Readonly<Vec3>, fovDegrees: number, yaw: number, pitch: number): number => {
  let sum = 0;
  for (const l of landmarks[name]) {
    const p = landsAt(l.at, eye, fovDegrees, yaw, pitch);
    sum += softL1((p[0] - l.pixel[0]) / SOFT_PX) + softL1((p[1] - l.pixel[1]) / SOFT_PX);
  }
  return sum;
};
/** How far each landmark lands from its measured pixel, in pixels of the 2720 by 1530 copy. */
export const leftOver = (name: ViewName, eye: Readonly<Vec3>, fovDegrees: number, yaw = FITTED[name].yaw, pitch = FITTED[name].pitch): { name: string; lands: [number, number]; offPx: number }[] =>
  landmarks[name].map((l) => {
    const p = landsAt(l.at, eye, fovDegrees, yaw, pitch);
    return { name: l.name, lands: p, offPx: Math.hypot(p[0] - l.pixel[0], p[1] - l.pixel[1]) };
  });
/** The minimum of `cost`, searched on a grid of a twentieth of a degree around a start. */
export const fitView = (name: ViewName, eye: Readonly<Vec3>, fovDegrees: number): { yaw: number; pitch: number } => {
  const held = FITTED[name].yawHeld;
  let best = { yaw: FITTED[name].yaw, pitch: FITTED[name].pitch, c: Infinity };
  // Coarse over every direction that could hold the landmarks, then fine around the best.
  for (const [step, span] of [[1, 60], [0.05, 1.5]] as const) {
    const y0 = best.yaw;
    const p0 = best.pitch;
    for (let yaw = held ? y0 : y0 - span; yaw <= (held ? y0 : y0 + span) + 1e-9; yaw += step)
      for (let pitch = Math.max(-80, p0 - span); pitch <= Math.min(30, p0 + span) + 1e-9; pitch += step) {
        const c = cost(name, eye, fovDegrees, yaw, pitch);
        if (c < best.c) best = { yaw, pitch, c };
      }
  }
  return { yaw: Math.round(best.yaw * 20) / 20, pitch: Math.round(best.pitch * 20) / 20 };
};
