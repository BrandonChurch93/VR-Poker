// THE ROOM'S ONE DATA FILE: every place, size and timing the room's blockout uses, each with how it was read.
//
// Space (src/core/CONTRACT.md, A): metres, room space, origin on the floor under the centre of the table, y up.
// The player sits at +z and looks toward -z. Sal at -z, Vince at -x (the player's left), Donnie at +x.
//
// How the places were read (room_builder, Dec 2, 2026 MT, from copies of the approved pictures in out/work/):
//  - Picture T is a drawing made in code with a scale bar (50 cm = 148 px in the picture at 1430 px wide,
//    so 296 px a metre). Places read from T are MEASURED on T: the player's seat centre is 266 px from the
//    table's centre (0.90 m), which is what stillInputs() of the contract uses for the eyes.
//  - V1, V2 and V3 are generated pictures, not metric views. A place was read from them as a direction from
//    the eye: the picture's pixel against the camera of the seat (formats.seatFovDegrees is the upright field
//    of view, as the Phase 0 scene and the frame interface use it), then pushed out along that direction until
//    it met a wall, the floor or a real size (a door, a keg, a wall phone at the height a hand reaches).
//    These are READ ROUGHLY and say so. Where V1 and V2 or V3 disagree, V1 (the view from the seat straight
//    ahead) was followed for the back of the room; `differences` at the foot of this file lists each case.
//  - Sizes of everyday things (a door, a keg, a crate, a dartboard) are real sizes (kit/02: "at the size of
//    real people in a real room"), STATED by the planner's rule, not measured on a picture.
//  - Timings are the room builder's starting numbers; nothing in the config or the kit sets them.
// Phase 4 models the room in Blender from V1 to V3; these rows are where that model starts, not its limit.
import { config } from "../../core/config";
import { stillInputs, type Vec3 } from "../../core/world";
import { FITTED } from "./fit";

export type ViewName = "V1" | "V2" | "V3";
/** The part of parts/PARTS.json a shape stands in for. */
export type RoomPart =
  | "room.walls"
  | "room.floor"
  | "room.door"
  | "room.beads"
  | "room.neon-sign"
  | "room.fan"
  | "room.lamp"
  | "room.lamp-chain"
  | "room.shelf"
  | "room.crates"
  | "room.kegs"
  | "room.radio"
  | "room.phone"
  | "room.calendar"
  | "room.dartboard"
  | "room.smoke-in-the-room"
  | "room.light-bake";
/**
 * What a solid is to a thing or a hand:
 *   floor, wall, ceiling  the shell of the room: nothing passes
 *   big                   a big thing standing in the room (a crate, a keg, the shelf): nothing passes, a thing may rest on top
 *   hanging               the lamp's shade at rest: it gives way (the room swings it), a thing bounces off
 *   curtain               the beads: a thing passes through and the room sways them; behind them is the alcove
 */
export type SolidKind = "floor" | "wall" | "ceiling" | "big" | "hanging" | "curtain";

export interface Place {
  id: string;
  part: RoomPart;
  /** A box, or a cylinder standing along `axis` (size is then across, along, across for axis y). */
  shape: "box" | "cylinder";
  axis?: "x" | "y" | "z";
  /** The centre. */
  at: Vec3;
  /** The whole extent along x, y, z. */
  size: Vec3;
  solid: SolidKind | null;
  /** A flat colour for the stand-in, near the picture's. Not a look. */
  colour: number;
  /** How the place and size were read. */
  read: string;
}

const seat = config.seat;
const round = (v: number) => Math.round(v * 1e4) / 1e4;

// ---- the shell ----
/** The inside of the room. */
export const shell = {
  /** The left wall (Vince's side) and the right wall (Donnie's side), inner faces. */
  xLeft: -1.3,
  xRight: 2.5,
  /** The back wall, behind Sal, with the doorway; and the outside wall, behind the player. */
  zBack: -2.0,
  zOutside: 2.0,
  ceiling: 2.6,
  wallThick: 0.2,
  read:
    "READ ROUGHLY. V1: the corner of the left and back walls stands 24 degrees left of straight ahead, the door 16 degrees right, the fan 26 degrees left and 23 up. " +
    "No single box fits V1, V2 and V3 at once, so the box is a real room that keeps a chair's depth behind each man, the kegs and crates behind Vince and Sal, and the fan clear of every wall: 4.0 m wide, 3.8 m deep, 2.6 m high. How far the back wall is: two things of a known real size in V1 give it. READ ROUGHLY on the 900 px copy of V1: the door's opening is about 13.3 percent of the picture's width (120 px; 150 px with its frame) and the dartboard 7.2 percent (65 px); a 0.9 m opening and a 0.45 m board look that big 2.7 m and 2.5 m from the eye. The wall is at 2.7 m (z -1.8), which still leaves Sal his chair and the crates and kegs their depth. tests/room.views.test.ts holds the door's share of V1 in the blockout to that (13.4 percent by the camera's arithmetic). " +
    "SECOND OWNER, MEASURED Dec 2, 2026, 3:10 AM MT, under the fitted V1 (fit.ts): the door's opening (0.547 to 0.680 of the width, top at 0.147 of the height) is 0.90 m wide and 2.04 m high on a wall 2.9 m ahead of the eye, and the dartboard's middle is then 1.75 m up, so the back wall is at z -2.0 (a real door and a real board's height at once; the same fractions at z -1.8 give 0.83 m and 1.99 m). The corner of the left and back walls is drawn at 0.322 of the width (pixel 875 of 2720): on that back wall it is x -1.26, and a left wall through pixel 875 at x -1.2 meets the back wall at z -2.0; x -1.3 keeps 0.3 m behind T's shape of Vince (his oval ends at x -0.99). The right wall stays at x 2.0: V1 draws the back wall on to its right edge (x 3.6 on that wall) with no corner, V2 draws the right wall just behind the side table (x 0.93 in T); 2.0 keeps V1's phone (x 1.47 to 1.82) on the back wall. The ceiling is in no picture: 2.6 m is the first owner's. " +
    "The wall behind the player is in no picture; it is the outside wall (decided here: it is the one wall with nothing on it).",
};

/** The doorway behind Sal, in the back wall, and the alcove behind the beads that holds the neon. */
export const door = {
  /** The opening: centre, width, height. */
  x: 0.765,
  width: 0.9,
  height: 2.04,
  /** The frame's boards at the sides are this wide; the board over the head is this high and lies across both. */
  frame: 0.1,
  headHigh: 0.16,
  /** The alcove behind the beads is this deep; things thrown through the beads stay in it. */
  alcoveDepth: 0.6,
  /** Behind the wall the alcove is wider than the door to the right by this much, and this high: the neon runs on behind the right of the frame (V1). */
  alcoveWiderRight: 0.45,
  alcoveHigh: 2.2,
  read:
    "MEASURED on the copy of V1 (2720 px wide), second job, Dec 2, 2026, with the camera of views.V1: the beads' opening runs from 0.547 to 0.680 of the picture's width (0.9 m at the back wall, 2.7 m away, so its middle is at x 0.75) and its top edge is 0.147 of the height from the top, which is 2.2 m up; the frame's side boards are 0.015 of the width (0.10 m) and the frame's top edge is at 0.10 of the height (the head board 0.14 high). The blockout had a real door's 2.05 m at x 0.85, STATED; the picture wins. " +
    "kit/02: the only way out, nobody goes through it; so behind the beads is a shallow closed alcove with the neon on its back. V1 shows the neon running on to the right behind the frame, so the alcove is wider than the door on that side. Placed again by the room's second owner (Dec 2, 2026, 3:10 to 3:20 AM MT) under the fitted view V1 (src/scenes/room/fit.ts: straight ahead, 10.1 degrees down, decision B29's upright angle); the fractions of V1 are the first owner's and this owner's readings off the 100 px grid. The opening is 0.317 to 1.213 across (0.90 m) and 2.04 m high at z -2.0; the frame's top edge (0.10 of the height) is 2.21 m up.",
};

const doorLeft = door.x - door.width / 2;
const doorRight = door.x + door.width / 2;
const t = shell.wallThick;
const plaster = 0x8f8566;
const floorColour = 0x3d2d20;
const woodDark = 0x4a3020;
const crateColour = 0x6b4a2c;
const kegColour = 0x8d8f8a;

const box = (id: string, part: RoomPart, at: Vec3, size: Vec3, solid: SolidKind | null, colour: number, read: string): Place => ({
  id,
  part,
  shape: "box",
  at: at.map(round) as Vec3,
  size: size.map(round) as Vec3,
  solid,
  colour,
  read,
});
const cylinder = (id: string, part: RoomPart, at: Vec3, across: number, along: number, solid: SolidKind | null, colour: number, read: string, axis: "x" | "y" | "z" = "y"): Place => ({
  id,
  part,
  shape: "cylinder",
  axis,
  at: at.map(round) as Vec3,
  size: (axis === "y" ? [across, along, across] : axis === "x" ? [along, across, across] : [across, across, along]).map(round) as Vec3,
  solid,
  colour,
  read,
});
/** A stack of equal things standing on the floor, bottom first. `shift` moves each one a little, as stacked by hand. */
const stack = (id: string, part: RoomPart, shape: "box" | "cylinder", x: number, z: number, across: number, high: number, count: number, colour: number, read: string, shift: readonly number[] = []): Place[] =>
  Array.from({ length: count }, (_, i) => {
    const at: Vec3 = [x + (shift[i] ?? 0), high * (i + 0.5), z];
    return shape === "box" ? box(`${id}.${i + 1}`, part, at, [across, high, across], "big", colour, read) : cylinder(`${id}.${i + 1}`, part, at, across, high, "big", colour, read);
  });

const midZ = (shell.zBack + shell.zOutside) / 2;
const deep = shell.zOutside - shell.zBack;
const wide = shell.xRight - shell.xLeft;
/** The shell is not the same width each side of the table since the second owner read V1 (xLeft -1.3): its middle. */
const midX = round((shell.xLeft + shell.xRight) / 2);
const shellRead = "The shell: see `shell.read`.";
const alcoveRead = "The alcove behind the beads: see `door.read`.";

// ---- what stands still ----
const crateSize = 0.56;
const crateSmall = 0.45;
/** The crates of the back left corner, as V1 has them under the fitted view: a column against the left wall, one behind it against the back wall with its top above the first, a low one beside Sal. */
const cornerCrates = { wide: 0.45, deep: 0.45, high: 0.37, rows: 4, x: -1.075, z: -1.3 } as const;
/** The two keg stacks behind Vince and Sal stand in front of the crates at the back wall. */
const kegsBackZ = -1.0;
const kegsTallX = -0.695;
const kegsLeftX = round(kegsTallX - 0.29);
const kegsLeftZ = -0.89;
const keg = { across: 0.286, high: 0.45, second: "SECOND OWNER, MEASURED under the fitted V1: the tall stack's top (0.315 of the height) is 1.33 m up where it stands, 1.9 m ahead, and it is 175 px across there, 0.33 m; the radio's keg top is 0.86 m. M163 Point 7: narrowed across to 0.286 m so the top keg reads ~182 px wide matching V1 (was ~229 px at 0.36 m).", read: "A keg is a real half barrel 0.4 m across (STATED size); V1 draws its kegs about as high as they are wide and the tall stack's top 9 degrees above eye level, so a keg here is 0.5 m high and three of them end at 1.5 m (MEASURED on the copy of V1, second job)." };

/** The shelf on the left wall and its six bottles (V1, V3). */
export const shelf = {
  y: 1.47,
  z: -0.43,
  length: 0.7,
  depth: 0.2,
  bottles: 6,
  bottle: { across: 0.075, high: 0.24 },
  read:
    "READ ROUGHLY. V1: the shelf runs from 40 to 51 degrees left of straight ahead, 15 degrees up; on the left wall that is z -1.5 to -0.7, 1.7 m up. V3 shows six bottles on it. " +
    "V3 draws it wider than V1; V1 was followed. SECOND OWNER, MEASURED under the fitted V1 on the left wall at x -1.3: the board's top runs from the picture's left edge (pixel 0, 320: z -0.20, 1.44 m up) to its right end (pixel 455, 350: z -0.75, 1.51 m up), so the board is 1.47 m up, ends at z -0.78 and runs on toward the player out of the picture; the six bottles stand between z -0.68 and -0.18 and are about 0.2 m high as drawn (0.24 here).",
};

export const places: Place[] = [
  box("floor", "room.floor", [midX, -t / 2, midZ - door.alcoveDepth / 2 - t / 2], [wide + 2 * t, t, deep + door.alcoveDepth + 3 * t], "floor", floorColour, shellRead + " The floor runs on under the beads into the alcove."),
  box("ceiling", "room.walls", [midX, shell.ceiling + t / 2, midZ], [wide + 2 * t, t, deep + 2 * t], "ceiling", 0x6f6850, shellRead),
  box("wall.left", "room.walls", [shell.xLeft - t / 2, shell.ceiling / 2, midZ], [t, shell.ceiling, deep + 2 * t], "wall", plaster, shellRead + " V3 is this wall."),
  box("wall.right", "room.walls", [shell.xRight + t / 2, shell.ceiling / 2, midZ], [t, shell.ceiling, deep + 2 * t], "wall", plaster, shellRead + " V2 is this wall."),
  box("wall.outside", "room.walls", [midX, shell.ceiling / 2, shell.zOutside + t / 2], [wide, shell.ceiling, t], "wall", plaster, shellRead + " The street is heard through it (kit/12, section 8)."),
  box("wall.back.left", "room.walls", [(shell.xLeft + doorLeft) / 2, shell.ceiling / 2, shell.zBack - t / 2], [doorLeft - shell.xLeft, shell.ceiling, t], "wall", plaster, shellRead),
  box("wall.back.right", "room.walls", [(doorRight + shell.xRight) / 2, shell.ceiling / 2, shell.zBack - t / 2], [shell.xRight - doorRight, shell.ceiling, t], "wall", plaster, shellRead),
  box("wall.back.lintel", "room.walls", [door.x, (door.height + shell.ceiling) / 2, shell.zBack - t / 2], [door.width, shell.ceiling - door.height, t], "wall", plaster, shellRead),
  box("alcove.left", "room.walls", [doorLeft - 0.05, door.alcoveHigh / 2, shell.zBack - t - door.alcoveDepth / 2], [0.1, door.alcoveHigh, door.alcoveDepth], "wall", 0x4b2a3a, alcoveRead),
  box("alcove.right", "room.walls", [doorRight + door.alcoveWiderRight + 0.05, door.alcoveHigh / 2, shell.zBack - t - door.alcoveDepth / 2], [0.1, door.alcoveHigh, door.alcoveDepth], "wall", 0x4b2a3a, alcoveRead),
  box("alcove.back", "room.walls", [door.x + door.alcoveWiderRight / 2, door.alcoveHigh / 2, shell.zBack - t - door.alcoveDepth - 0.05], [door.width + door.alcoveWiderRight + 0.2, door.alcoveHigh, 0.1], "wall", 0x4b2a3a, alcoveRead),
  box("alcove.ceiling", "room.walls", [door.x + door.alcoveWiderRight / 2, door.alcoveHigh + 0.05, shell.zBack - t - door.alcoveDepth / 2], [door.width + door.alcoveWiderRight + 0.2, 0.1, door.alcoveDepth], "ceiling", 0x4b2a3a, alcoveRead),

  box("door.jamb.left", "room.door", [doorLeft - door.frame / 2, door.height / 2, shell.zBack + 0.03], [door.frame, door.height, 0.06], null, woodDark, door.read),
  box("door.jamb.right", "room.door", [doorRight + door.frame / 2, door.height / 2, shell.zBack + 0.03], [door.frame, door.height, 0.06], null, woodDark, door.read),
  box("door.head", "room.door", [door.x, door.height + door.headHigh / 2, shell.zBack + 0.03], [door.width + 2 * door.frame + 0.04, door.headHigh, 0.07], null, woodDark, door.read),
  // The beads hang in the opening. The strands are drawn from `beads` below; this row is their place and their solid.
  box("beads", "room.beads", [door.x, door.height / 2, shell.zBack - 0.02], [door.width, door.height, 0.04], "curtain", 0x7a3550, "The beads fill the door's opening (V1). See `door.read`."),

  // Behind Vince and Sal, against the back wall (V1): crates in three columns, two stacks of kegs in front, the radio on the lower stack.
  ...Array.from({ length: cornerCrates.rows }, (_, i) => box(`crates.back.1.${i + 1}`, "room.crates", [cornerCrates.x, cornerCrates.high * (i + 0.5), cornerCrates.z], [cornerCrates.wide, cornerCrates.high, cornerCrates.deep], "big", crateColour, "MEASURED under the fitted V1 (second owner): the front column runs from pixel 600 to 890 of 2720 with its top at pixel 410 of 1530 and a seam at 585; against the left wall (x -1.3) its front is then at z -1.14, it is 0.45 m wide, its top 1.48 m up and a crate 0.31 to 0.37 m high. Four crates of 0.37 m.")),
  ...stack("crates.back.2", "room.crates", "box", -1.03, shell.zBack + 0.235, 0.42, crateSize, 3, crateColour, "MEASURED under the fitted V1 (second owner) & M163 Point 7: shifted left and narrowed slightly (x -1.03, wide 0.42) so ~45-58 px of bare wall shows between the crate's upper-right corner and the dartboard's lower-left edge as in V1.", [0, -0.01, 0]),
  ...stack("crates.back.3", "room.crates", "box", -0.52, shell.zBack + 0.225, 0.3, 0.595, 2, crateColour, "MEASURED under the fitted V1 (second owner): the low crate beside Sal shows from pixel 1040 to 1180 with its top at pixel 575; at z -1.55 that is x -0.71 to -0.40, 1.19 m up. Its left part is behind the kegs. It stays under the dartboard."),
  ...stack("kegs.back.left", "room.kegs", "cylinder", kegsLeftX, kegsLeftZ, keg.across, keg.high, 2, kegColour, "MEASURED on the copy of V1, second job: the keg the radio stands on has its middle at 0.297 of the picture's width (27 degrees left) and stands against the tall stack's left side; two kegs of real width cannot stand as close as the picture draws them, so this stack touches the tall one and is 0.03 of the width further left than drawn. Before: READ ROUGHLY. V1: the keg stack the radio stands on, 27 degrees left; the radio's top is about level with the eye, so two kegs. " + keg.read),
  ...stack("kegs.back.right", "room.kegs", "cylinder", kegsTallX, kegsBackZ, keg.across, keg.high, 3, kegColour, "MEASURED on the copy of V1, second job: the taller keg stack's middle is at 0.349 of the picture's width (20.6 degrees left; at the stack's 1.9 m from the eye x -0.71), its top at 0.315 of the height (9 degrees above eye level; 1.5 m): three kegs. " + keg.read),
  box("radio", "room.radio", [round(kegsLeftX + 0.083), 2 * keg.high + 0.058, kegsLeftZ], [0.202, 0.144, 0.068], null, 0xb9b3a0, "MEASURED under V1 (M163 Point 7): sized (~144 px across) and placed (+54 px right, -18 px down from prior) to match V1 on the lower keg stack, with no top handle and aerial from the top right."),
  cylinder("radio.aerial", "room.radio", [round(kegsLeftX + 0.168), 2 * keg.high + 0.144 + 0.14, kegsLeftZ], 0.008, 0.32, null, 0xcfcfcf, "V1 (M163 Point 7): the aerial rises from the radio's top-right end leaning up-left."),
  cylinder("dartboard", "room.dartboard", [-0.465, 1.75, shell.zBack + 0.015], 0.504, 0.03, null, 0x2c2a26, "MEASURED on the copy of V1, second job & M159: the board's middle is at (-0.465, 1.75) (1174.8, 351.0 px in V1). Sized to 0.504 m diameter (round, centre kept) so left/right edges at centre row match V1's 201 px width within 3 px.", "z"),
  box("phone", "room.phone", [1.64, 1.53, shell.zBack + 0.035], [0.35, 0.37, 0.07], null, 0x8a8478, "MEASURED on the copy of V1, second job: the phone runs from 0.716 to 0.762 of the width and from 0.235 to 0.335 of the height; on the back wall that is 0.31 m wide and 0.37 m high with its middle at x 1.59, 1.73 m up (far larger than a real wall phone; the picture wins), and its cord hangs to 0.455 of the height (1.11 m). Before: READ ROUGHLY. V1: the wall phone is right of the door, 31 degrees right of straight ahead; on the back wall that is x 1.6. Hung where a hand reaches, 1.5 m (STATED size)."),
  box("phone.cord", "room.phone", [1.6, 1.11, shell.zBack + 0.015], [0.03, 0.48, 0.02], null, 0x2a2a2a, "V1: the coiled cord hangs under the phone."),

  // On the left wall (V1, V3): the shelf of bottles, the calendar under it.
  box("shelf.board", "room.shelf", [shell.xLeft + shelf.depth / 2, shelf.y, shelf.z], [shelf.depth, 0.03, shelf.length], "big", woodDark, shelf.read),
  box("shelf.bracket.1", "room.shelf", [shell.xLeft + 0.07, shelf.y - 0.08, shelf.z - 0.25], [0.14, 0.14, 0.03], null, woodDark, shelf.read),
  box("shelf.bracket.2", "room.shelf", [shell.xLeft + 0.07, shelf.y - 0.08, shelf.z + 0.25], [0.14, 0.14, 0.03], null, woodDark, shelf.read),
  ...Array.from({ length: shelf.bottles }, (_, i) =>
    cylinder(`shelf.bottle.${i + 1}`, "room.shelf", [shell.xLeft + shelf.depth / 2, shelf.y + 0.015 + shelf.bottle.high / 2, shelf.z - shelf.length / 2 + 0.1 + (i * (shelf.length - 0.2)) / (shelf.bottles - 1)], shelf.bottle.across, shelf.bottle.high, null, [0x3a5fa8, 0xb98a3a, 0xb06a22, 0x2f7a3a, 0xc9cfc0, 0xb8c4b0][i % 6], "V1 (B25, M163 Point 7): six bottles along z from back wall (-z, right in V1) to player (+z, left in V1): blue/boot, golden-amber/star, amber/crest, green/anchor, clear/crown, clear/rooster — reading left to right in V1 as clear, clear, green, amber, golden-amber, blue."),
  ),
  box("calendar", "room.calendar", [shell.xLeft + 0.005, 1.15, -0.33], [0.01, 0.42, 0.26], null, 0xd8ceb4, "READ ROUGHLY. V1: the calendar hangs under the shelf, 45 to 50 degrees left of straight ahead, at the eye's height. V3 draws it right of the shelf and higher; V1 was followed."),

  // On the right wall, behind Donnie (V1's right edge, V2): a stack of kegs, crates behind it.
  ...stack("kegs.right", "room.kegs", "cylinder", 1.82, -0.6, 0.4, 0.6, 1, kegColour, "MEASURED under the fitted views (second owner, 3:35 AM MT): V1 shows a sliver of one keg from 0.97 of the width to the right edge, between 0.64 and 0.86 of the height, which on the line x 2.0 is a keg 0.59 m high at z -0.6; V2 draws one keg in front of the crates behind Donnie (pixels 1280 to 1510 across, 570 to 920 down), which under the fitted V2 stands near x 2.0, z -0.2, 0.77 m high. V1 rules (B25): one keg, 0.4 across and 0.6 high, at z -0.6, moved 0.18 m toward the table so that the crates fit between it and the wall (its sliver then begins at 0.934 of V1's width, 98 px of 2720 early). The first reading, kept: MEASURED on the copy of V1, second job: only a sliver of this keg shows, from 0.97 of the width to the right edge, so it stands as far right as the wall lets it and 0.23 m nearer the player than first read (its left edge then falls at 0.96 to 0.975 of V1's width by the camera of views.V1, worked out, not looked at). V2 has the stack 62 degrees right of the seat's straight ahead, which would take it out of V1 altogether; V1 is the master (Decision B25). Before: READ ROUGHLY. V1: a keg at the right edge of the picture, 50 degrees right of straight ahead, low; V2 shows two, one on the other, by the wall behind Donnie. " + keg.read),
  ...stack("crates.right.1", "room.crates", "box", 2.26, -0.45, 0.42, 0.58, 3, crateColour, "MEASURED under the fitted V2 (second owner, 3:35 AM MT): the crates behind the keg run from pixel 1205 to 1500 across, the lower one's top at pixel 355 and the upper one's at 105; on the line x 2.3 that is z -0.85 to -0.32, tops at 1.25 m and 1.75 m. Three crates 0.58 high against the right wall, kept out of V1's frame, where the picture shows none. The first reading, kept: READ ROUGHLY. V2: crates stacked behind the kegs against the wall, the top one above Donnie's head. V1 shows bare wall right of Donnie down to 0.47 of the picture's height (MEASURED on the copy, second job), which a third crate here would cover; V1 is the master (Decision B25), so two crates, 1.12 m.", [0, -0.03, 0.02]),
  ...stack("crates.right.2", "room.crates", "box", round(shell.xRight - 0.25), shell.zBack + crateSmall / 2 + 0.005, crateSmall, crateSmall, 2, crateColour, "READ ROUGHLY. V2: the lower crates beside them, in the corner."),
];

// ---- the relief of the walls and the floor (the real shapes of pipeline/blender/room; Phase 4) ----
/**
 * Where the plaster has fallen or peeled, as relief the Blender script cuts into the walls. `wall` is a wall's row above;
 * `along` runs along the wall in room space (x for the back wall, z for the side walls), `y` is the height, `across` the
 * patch's widest reach, `deep` how far it lies under the paint.
 */
export interface WallMark {
  wall: "wall.left" | "wall.right" | "wall.back.left" | "wall.back.right";
  along: number;
  y: number;
  across: number;
  deep: number;
  read: string;
}
export const wallRelief = {
  /** The line where the cream paint above meets the grey-green below: its height, and how far it wanders. */
  twoToneY: 1.03,
  twoToneWander: 0.02,
  /** The lower coat stands this far proud of the upper one. */
  twoToneStep: 0.002,
  /** No wall is flat: it bellies in and out by this much over about a metre, and by a tenth of it over a hand's width. */
  belly: 0.012,
  baseboardHigh: 0.11,
  marks: [
    { wall: "wall.right", along: -1.25, y: 1.95, across: 0.3, deep: 0.012, read: "READ ROUGHLY. V1: the largest bare patch, upper right of the picture at 43 degrees right and 20 up, on the right wall." },
    { wall: "wall.right", along: -1.6, y: 2.25, across: 0.14, deep: 0.01, read: "READ ROUGHLY. V1: a smaller patch above and left of it, near the corner." },
    { wall: "wall.right", along: -0.75, y: 1.18, across: 0.26, deep: 0.01, read: "READ ROUGHLY. V1: the paint peels along the two-tone line at the right edge of the picture, behind Donnie." },
    { wall: "wall.back.right", along: 1.72, y: 2.3, across: 0.16, deep: 0.01, read: "READ ROUGHLY. V1: a patch high on the back wall right of the door, above the phone." },
    { wall: "wall.back.right", along: 1.78, y: 1.22, across: 0.12, deep: 0.008, read: "READ ROUGHLY. V1: a small one at the two-tone line under the phone." },
    { wall: "wall.back.left", along: 0.05, y: 2.2, across: 0.12, deep: 0.008, read: "READ ROUGHLY. V1: spots of bare plaster left of the door's head, above Sal." },
    { wall: "wall.left", along: -0.35, y: 0.95, across: 0.16, deep: 0.01, read: "READ ROUGHLY. V1: a bare patch low on the left wall at the picture's left edge, under the calendar's height." },
    { wall: "wall.left", along: 0.5, y: 1.5, across: 0.22, deep: 0.008, read: "READ ROUGHLY. V3: the left wall is stained and scraped right of the shelf (toward the player); one shallow patch stands for it." },
  ] as WallMark[],
  read: "READ ROUGHLY. V1: cream plaster over a grey-green lower coat, the line between them at about the men's shoulders (1.1 m); V3: a wooden baseboard along the left wall, a hand high. Only relief is built before the Look lock; the stains that are colour wait for it.",
};
/** The floor's boards: they run along z, beside the left wall (V3), in rows of uneven width with staggered ends. */
export const floorBoards = {
  wide: [0.12, 0.17] as [number, number],
  long: [1.1, 2.4] as [number, number],
  gap: 0.004,
  thick: 0.02,
  /** A board's top lies this far above or below its neighbours'. */
  step: 0.0015,
  read: "READ ROUGHLY. V3: dark boards run beside the left wall, a hand wide, with open joints and worn ends. The floor's solid stays the flat floor at y 0; the boards' tops lie within `step` of it.",
};

// ---- what moves ----
/** The lamp over the table: a green shade on a chain from the ceiling, a bulb, and the pull chain (T, item 10). */
export const lamp = {
  /** Where the chain is fixed to the ceiling: over the table's centre. */
  pivot: [0, shell.ceiling, 0] as Vec3,
  /** The shade's rim (its lower edge), at rest. Kept for the light origin (rimY + bulbAboveRim = 1.61 m) and pull handle. */
  rimY: 1.53,
  shadeAcross: 0.42,
  shadeHigh: 0.16,
  /**
   * The bulb's widest part is this far above the rim. It was 0.04: the bulb's foot then stood 0.006 m above the rim and
   * the whole bulb was seen in the shade's mouth from the first seat. V1 shows only the bulb's lower end, at the top of
   * the mouth. 0.08 is as high as it goes: the bulb's top (0.07 above this) then meets the shade's inside (0.156 above the rim).
   */
  bulbAboveRim: 0.08,
  /**
   * Drawn shade and bulb geometry (M159): hangs level at rest (zero tilt). Separate from rimY/bulbAboveRim so the
   * locked light origin (1.61 m), cone, bake, and pull handle stay unchanged. The shade solid (solids.ts) follows this.
   */
  drawn: {
    rimY: 1.50,
    shadeRadius: 0.206,
    shadeHigh: 0.136,
    bulbAboveRim: 0.090,
    bulbRadius: 0.036,
  },
  /** The pull chain hangs from here (relative to the table's centre, at rest) and its handle hangs this far below the rim. */
  pull: { x: -0.14, z: 0.03, below: 0.3, handleHigh: 0.06 },
  /** From the pivot to the middle of what swings, for the pendulum. */
  swingLength: 0.95,
  read:
    "The lamp hangs over the table's centre (V1; T, item 10 is its chain). READ ROUGHLY from V1: the rim is 24 degrees above the eye's level 0.9 m ahead, so 1.6 m up, 0.86 m above the felt; the shade is 283 of 1430 px wide at that distance, 0.45 m. " +
    "The pull chain: MEASURED on T, item 10 is 42 px left and 8 px toward the player from the table's centre (x -0.14, z 0.03); V1 agrees (10 degrees left). Its handle hangs 6.5 degrees above the eye's level in V1: 1.3 m up, inside the dashed reach line of T.",
};

/** The ceiling fan. */
export const fan = {
  hub: [-0.797, 1.916, -0.9] as Vec3,
  across: 0.9,
  blades: 4,
  /** Turns a second; one tick sound a turn. */
  turnsPerSecond: 0.75,
  /** The blade the player can see wobble: this one dips by so many radians. */
  wobble: 0.05,
  /** V1 ceiling fan silhouette & pull chain dimensions (M167/M171, room-005), hub-local metres. */
  housing: {
    cupAcross: 0.136,
    cupHigh: 0.055,
    rodRadius: 0.011,
    drumAcross: 0.205,
    drumTopY: 0.046,
    drumBottomY: 0.0,
    ventAcross: 0.188,
    ventBottomY: -0.024,
    switchAcross: 0.074,
    switchBottomY: -0.072,
    tasselOffset: [-0.06, -0.173, 0.01] as Vec3,
    tasselAcross: 0.018,
    tasselHigh: 0.037,
  },
  read:
    "M179 (room-005, C2 final form pass): hub [-0.797, 1.916, -0.9], 0.90 m across (not moved or tilted). Measured on this build's V1 sharp still (?fanAngle=70, 2720x1530, lit walls): " +
    "flat drum side rows 30..59 (box (805,36)-(865,56) median [205,166,152], Y 176.1 vs V1 drum side (810,52)-(875,78) [186,144,124], Y 154.3), " +
    "recessed vented band wall rows 62..80 (box (800,66)-(850,76) median [99,66,55], Y 74.6 vs V1 band wall (810,88)-(875,114) [74,50,45], Y 56.6; ring underside rows 83..95 box (805,83)-(865,94) is [63,41,34], Y 46.8), " +
    "downward-narrowing rounded-under switch housing rows 95..140 (box (816,100)-(852,134) median [111,78,65], Y 86.4 vs V1 switch body (828,124)-(860,148) [128,89,77], Y 99.1), " +
    "narrow shallow-bowed metal blade irons leaving under the vented band and curving to the blade root (M179 LR arm itself: 42 lit px > 110 at x 865..880, med [177,126,99] vs V1 LR arm (874,124)-(934,136) 195 lit px > 110, med [195,126,98]; LL arm dark in hubShadow; M183 shallowed bow to y = -0.0285 m), " +
    "gently tapered round-tip satin red-brown wood blades (UR underside (955,52)-(1015,64) [97,63,53] vs V1 (965,74)-(1030,90) [95,60,53]; LR underside+edge (945,162)-(995,178) [96,63,52], p95 [203,146,122] vs V1 (955,148)-(1020,166) [91,57,50]; LL blade face (650,116)-(730,132) [85,54,47] vs V1 LL blade underside (655,144)-(705,153) [77,49,40]), " +
    "and stationary switch-flank pull-chain stud (y = -0.052 m, strictly below irons' sweep across a full turn, M183) + dark oxblood-red tassel at (792,195)-(804,219) (13x25 px, centre 27.5 px left of rod column matching V1 27.5 px; box (793,196)-(804,219) med [110,59,47] vs V1 (800,198)-(809,218) [121,61,52]); 0 pink neon pixels at ?lamp=0. " +
    "Lowest blade sweep y = 1.8841 m (clears seat.vinceStandingM 1.80 m by +0.0841 m; tassel bottom 1.7245 m lower by design). " +
    "Min shade-to-blade-sweep gap at 2D maxSwing (0.6 rad) is 0.0617 m (>= 0.05 m gate), counting the wobbling blade. " +
    "The speed is 45 turns a minute (0.75 turns/s; smooth film-tier shutter blur in 16 spp); the tick comes once a turn (sound/sounds.json, fan.tick).",
};

/** The bead curtain's strands, hanging in the door's opening. */
export const beads = {
  strands: 25,
  /** What sways: a strand is this long to its middle. */
  swingLength: 1.0,
  read: "V1: a curtain of bead strands fills the opening; about 25 thin strands (~14.0-14.5 px apart in V1).",
};

/** The neon behind the beads: a tube bent to a rounded box, pink. */
export const neon = {
  at: [1.27, 1.83, shell.zBack - t - door.alcoveDepth + 0.03] as Vec3,
  size: [0.62, 0.24, 0.03] as Vec3,
  colour: 0xff4fa8,
  read: "MEASURED on the copy of V1, second job, Dec 2, 2026, with the camera of views.V1: the tube's left end is at 0.61 of the picture's width and it runs right until the frame hides it at 0.68; it lies between 0.218 and 0.268 of the height from the top. On the alcove's back that is a box of tube 0.22 m high whose middle is 2.1 m up and whose left end is at x 0.93; how far it runs behind the frame is not seen, 0.62 m is the room builder's.",
};

/** The stand-in for the smoke: flat sheets under the lamp. The real smoke is src/world's, in Phase 3. */
export const smoke = {
  sheets: 3,
  across: 1.1,
  fromY: seat.tableHeightM + 0.4,
  toY: 1.5,
  read: "V1: smoke hangs under the lamp and rises from Sal's cigar. kit/03, Smoke: a slow layer under the lamp. The sheets only mark where it is.",
};

// ---- the seat, and marks read from T that other folders own ----
/** The player's eyes when nobody moves: exactly what the contract's stillInputs gives (seat.eyeHeightM up, at the seat). */
export const eye: Vec3 = [...stillInputs(0, config).head.p] as Vec3;
/** The seat: the point on the floor under the eyes. */
export const seatAt: Vec3 = [eye[0], 0, eye[2]];
/**
 * Where the three men sit, MEASURED on T (the middle of each man's shape: Sal 253 px beyond the table's centre,
 * Vince and Donnie 253 px to each side; 0.855 m). The men's folders own the men; the room uses these only to check
 * that the lamp's rim hangs above a seated man's eyes and the rail below them, as in V1.
 */
export const menSeatsFromT: Record<"Sal" | "Vince" | "Donnie", Vec3> = { Sal: [0, 0, -0.855], Vince: [-0.855, 0, 0], Donnie: [0.855, 0, 0] };

// ---- the three views from the seat, as named cameras for stills ----
export interface NamedView {
  name: ViewName;
  /** The approved picture it sits beside (a key of config.keys). */
  key: ViewName;
  from: Vec3;
  to: Vec3;
  /** The upright field of view, in degrees, and width over height. */
  fovDegrees: number;
  aspect: number;
  /** The room's things whose centres the picture shows and the view must hold: ids of `places`, or `lamp`, `lamp.pull`, `fan`, `neon`. */
  holds: string[];
  read: string;
}
const aim = (yawDegrees: number, pitchDegrees: number): Vec3 => {
  const yaw = (yawDegrees * Math.PI) / 180;
  const pitch = (pitchDegrees * Math.PI) / 180;
  // Yaw to the right is toward +x; straight ahead is -z.
  return [round(eye[0] + Math.sin(yaw) * Math.cos(pitch)), round(eye[1] + Math.sin(pitch)), round(eye[2] - Math.cos(yaw) * Math.cos(pitch))];
};
const stillShape = config.formats.seatStill;
const view = (name: ViewName, yaw: number, pitch: number, holds: string[], read: string): NamedView => ({
  name,
  key: name,
  from: [...eye] as Vec3,
  to: aim(yaw, pitch),
  fovDegrees: config.formats.seatFovDegrees,
  aspect: stillShape.width / stillShape.height,
  holds,
  read,
});
export const views: Record<ViewName, NamedView> = {
  V1: view(
    "V1",
    FITTED.V1.yaw,
    FITTED.V1.pitch,
    ["lamp", "lamp.pull", "fan", "shelf.board", "calendar", "kegs.back.right.3", "crates.back.3.2", "kegs.back.left.2", "kegs.back.right.2", "radio", "dartboard", "door.head", "beads", "neon", "phone"],
    "FITTED to the picture by the second owner (fit.ts holds the landmarks, the rule and what is left over): straight ahead, 10.1 degrees down. The first owner's reading, kept for the record, was 5.5 degrees down: READ ROUGHLY: the far edge of the rail is 118 of 804 px below the picture's middle, 11.6 degrees under the lens's axis, and it lies 17 degrees under the eye's level, so the view looks 5.5 degrees down.",
  ),
  V2: view(
    "V2",
    FITTED.V2.yaw,
    FITTED.V2.pitch,
    ["wall.right", "kegs.right.1", "crates.right.1.2", "crates.right.1.3"],
    "FITTED to the picture by the second owner (fit.ts): 60.0 degrees right, 19.5 down. The first owner's reading was 63 right, 12 down: T puts Donnie 45 degrees right of straight ahead and the side table 82; a view turned 63 degrees holds both, as V2 does, and looks down at the table's edge and the side table (12 degrees). V2 also shows a corner of the lamp's shade at its upper left edge; its middle is outside the view here, as the lamp hangs straight ahead.",
  ),
  V3: view(
    "V3",
    FITTED.V3.yaw,
    FITTED.V3.pitch,
    // The shelf's board and bottles, placed by V1 (decision B25), fall just above the top edge of the fitted V3 (the board's middle at 1.08 of the half height); its brackets and the calendar are inside.
    ["wall.left", "calendar", "shelf.bracket.1", "shelf.bracket.2"],
    "FITTED to the picture by the second owner (fit.ts): 68.9 degrees left, 27.6 down. The first owner's reading was 63 left, 12 down, the mirror of V2: T puts Vince 45 degrees left and the crate with the beer 83. V3 shows a corner of the lamp's shade at its upper right edge; its middle is outside the view here.",
  ),
};

// ---- timing: the room builder's starting numbers, in seconds (ticks are made from clock.tickHz) ----
export const timing = {
  lamp: {
    /** A pull that turns it off: the light dims to nothing over this long. kit/02, Comfort: over at least a few frames. */
    dimSeconds: 0.6,
    /** A pull that turns it on: the bulb comes up over this long. */
    brightenSeconds: 0.3,
    /** The hand must draw the handle down this far for one pull, and let it rise back under `rearmM` before the next. */
    pullM: 0.04,
    rearmM: 0.015,
    maxPullM: 0.08,
    /** A pinching hand this near the handle has hold of it (from the wrist; src/hands owns the fingers). */
    grabM: 0.12,
    pinchOn: 0.6,
    pinchOff: 0.4,
    /** A hand or a thrown thing this near the shade's middle knocks it. */
    knockM: 0.27,
    /** How much of a hand's or a thing's sideways speed the lamp takes up each tick it is touched. */
    handPush: 0.08,
    thingPush: 0.02,
    /** How fast a swing dies, per second; the largest swing, in radians; under this it is at rest. */
    damping: 0.25,
    maxSwing: 0.6,
    restSwing: 0.0005,
    /** The swing a pull's release or a press gives the lamp, radians a second. */
    pullKick: 0.12,
  },
  beads: {
    damping: 0.9,
    maxSwing: 0.5,
    restSwing: 0.0005,
    /** A thing passing gives the strands this much of its speed through the opening each tick. */
    thingPush: 0.15,
    /** A draught stirs them now and then (sound/sounds.json, beads.click): between these many seconds. */
    stirEverySeconds: [40, 110] as [number, number],
    stirKick: [0.15, 0.35] as [number, number],
  },
  neon: {
    /** It stutters a few times a night (sound/sounds.json, neon.flicker): between these many seconds apart, for this long. */
    flickerEverySeconds: [120, 420] as [number, number],
    flickerSeconds: [0.3, 0.9] as [number, number],
    /** How far a stutter drops the tube's light. */
    depth: 0.7,
    /**
     * One drop holds this long, and drops come no closer than `dropEverySeconds`: at most three a second, the room's own cap for comfort.
     * The first drop of a stutter always happens (the sound is never without the light); each later one by the seed, this share of the time.
     */
    dropSeconds: 4 / 60,
    dropEverySeconds: 1 / 3,
    dropShare: 0.7,
  },
  radio: {
    /** The gap of static between two pieces. */
    gapSeconds: [1.5, 3.5] as [number, number],
    /** The night starts with a piece already this far through, as a share of its length. */
    startShare: [0.1, 0.6] as [number, number],
    stopFadeSeconds: 0.1,
  },
  read: "The room builder's starting numbers (Dec 2, 2026): nothing in config/showcase.json or the kit sets them. The lamp's two times answer kit/02, Comfort (the lamp going out changes the light over at least a few frames): 0.6 s is 18 drawn frames, 0.3 s is 9.",
};

// ---- where the pictures disagree, and what was done ----
export const differences = [
  "The radio: kit/12 says the shelf, kit/02 a crate, V1 shows it on a keg stack behind Vince, V2 shows an aerial behind Donnie. One radio, where V1 has it.",
  "The calendar: under the shelf in V1, right of the shelf and higher in V3. V1 was followed.",
  "The shelf: at the left edge in V1, in the middle of V3 and wider, and the six bottles differ in order and labels between V1 and V3. V1 was followed for both place and the six bottles (B25); see DISAGREEMENTS.md for Review stop 1.",
  "V2's crates stand right of Donnie in a corner; from the seat that corner is left of him. They stand against the right wall behind him, with the kegs V1 shows at its right edge.",
  "V1 draws the door wider and taller than a real door at the back wall's distance; a real door's size was kept (kit/02: real size).",
  "The outside wall is in no picture; it is the wall behind the player.",
];
