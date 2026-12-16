// THE LAYOUT OF THE TABLE, READ FROM PICTURE T (kit/06-ASSETS.md; settled S1: T wins for where things are).
// This is the one data file of measured places. Nothing else in the game repeats one of these numbers.
//
// How T was read (table_builder, Dec 2, 2026 MT, from a copy in out/work/, never the approved file itself):
//   - The table's outer edge, outline included, is 674 pixels across in the 2720x1530 picture, and T says the
//     table is seat.tableDiameterM across, so one metre is 674 / 1.2 = 561.7 pixels. T's own scale bar
//     (50 cm = 280 pixels between its end caps) agrees within 1 pixel in 280.
//   - The table's centre is at pixel (790.5, 800.5). A place is ((px - 790.5) / 561.7, (py - 800.5) / 561.7).
//   - Space: the room space of src/core/CONTRACT.md. x is the player's right, z is toward the player, the
//     origin is under the table's centre. A place here is [x, z] in metres as seen from above.
//   - Each thing was read against a 5 cm grid drawn over a copy at twice its size; a place is the middle of
//     the drawn thing (not of its number badge), good to about 1 cm.
// What T does not draw is marked `inT: false` and says who placed it and why.
import { config } from "../../core/config";
import type { SeatName } from "../../game/events";
import { hyp2 } from "./hyp";

const seat = config.seat;

/** [x, z] in metres, seen from above. */
export type Flat = [number, number];

export const PICTURE_T = {
  file: config.keys.T.file,
  pixelsPerMetre: 674 / seat.tableDiameterM,
  centrePixel: [790.5, 800.5] as Flat,
} as const;

// ---- the table itself ----
export const TABLE = {
  /** Outer radius, from the config. */
  radius: seat.tableDiameterM / 2,
  /** The felt's own radius: its edge is 0.083 m inside the outer edge in T (pixel 120 of the bottom crop). */
  feltRadius: 0.517,
  /** The top of the felt. */
  feltY: seat.tableHeightM,
  /** How far the leather rail stands above the felt. Not in T (a view from above); read from V1, roughly. */
  railRise: 0.012,
} as const;

/**
 * THE LINE. T draws no stitched line (MEASURED: there is none on its felt). Placed by table_builder and
 * kept by the lead as a STARTING NUMBER (Dec 2, 2026, 12:58 AM MT) that the blockout from the seat and
 * Brandon's eyes may move: an arc of this radius around the table's centre. Every seat's line is the part
 * of that ring on its own side; a thing is past the line when its middle is nearer the centre than this.
 * 0.16 m is the largest ring that leaves the player's dice, ashtray, bottle and keys on his own side, and
 * it lies just outside T's pale pot disc (radius 0.125 m).
 */
export const LINE = {
  radius: 0.16,
  /** Half the angle of each seat's stitched arc, as drawn. Only for the picture: the rule above is the ring. */
  halfAngle: Math.PI / 4,
  /** T's pale disc under the pot. */
  potDiscRadius: 0.125,
} as const;

/** How far the player's edge of the table is from his line, along the centre line. */
export const lineFromPlayersEdgeM = TABLE.radius - LINE.radius;

// ---- the seats ----
export interface SeatSpot {
  /** The middle of the seat (of the head drawn in T). */
  at: Flat;
  /** The way he faces, a unit vector seen from above. */
  facing: Flat;
  /** A man as a simple solid for now: an upright cylinder of this radius, floor to ceiling. */
  solidRadius: number;
  read: string;
}
export const SEATS: Record<SeatName, SeatSpot> = {
  You: { at: [0, 0.898], facing: [0, -1], solidRadius: 0, read: "T: the middle of the YOU oval, pixel (789, 1305)" },
  Sal: { at: [0, -0.859], facing: [0, 1], solidRadius: 0.22, read: "T: the middle of THE BOSS oval, pixel (789.5, 318)" },
  Vince: { at: [-0.859, 0], facing: [1, 0], solidRadius: 0.22, read: "T: the middle of the left oval, pixel (308, 799)" },
  Donnie: { at: [0.857, 0], facing: [-1, 0], solidRadius: 0.22, read: "T: the middle of the right oval, pixel (1271, 799)" },
};
export const SEAT_NAMES: readonly SeatName[] = config.game.order as SeatName[];

/** The point of the table's edge nearest a seat. */
export const edgeOf = (name: SeatName): Flat => {
  const f = SEATS[name].facing;
  return [-f[0] * TABLE.radius, -f[1] * TABLE.radius];
};

// ---- the reach line ----
/**
 * The dashed red line of T, as drawn: the middle of each of its 48 dashes, from the lower left, over the
 * table, to the lower right. MEASURED: it is not a circle of seat.reachM around the player's edge. It is a
 * flat-topped curve around the player that crosses the table's centre line 0.63 m past his edge (the config
 * says seat.reachM, 0.6: inside seat.layoutToleranceM) and takes in both side spots. The picture wins, so
 * "inside the seated reach" means inside this curve. Its dashes run off the bottom of the picture; the
 * curve is closed straight across there, behind the player.
 */
export const REACH_LINE: readonly Flat[] = [
  [-0.71, 1.254], [-0.761, 1.201], [-0.806, 1.141], [-0.879, 1.009], [-0.904, 0.94], [-0.923, 0.868],
  [-0.935, 0.794], [-0.938, 0.719], [-0.935, 0.645], [-0.924, 0.571], [-0.906, 0.498], [-0.881, 0.428],
  [-0.849, 0.36], [-0.809, 0.296], [-0.765, 0.237], [-0.714, 0.182], [-0.658, 0.132], [-0.597, 0.088],
  [-0.533, 0.051], [-0.465, 0.02], [-0.394, -0.004], [-0.321, -0.021], [-0.247, -0.03], [-0.164, -0.032],
  [-0.098, -0.026], [0.124, -0.029], [0.197, -0.032], [0.272, -0.027], [0.346, -0.015], [0.418, 0.005],
  [0.555, 0.064], [0.619, 0.105], [0.676, 0.151], [0.731, 0.202], [0.779, 0.259], [0.822, 0.32],
  [0.858, 0.385], [0.91, 0.527], [0.926, 0.598], [0.934, 0.675], [0.934, 0.747], [0.927, 0.822],
  [0.913, 0.896], [0.892, 0.967], [0.864, 1.036], [0.786, 1.164], [0.739, 1.222], [0.684, 1.274],
];

/** True when a place is inside the dashed reach line of T. */
export const insideReach = (at: Flat): boolean => {
  let inside = false;
  const n = REACH_LINE.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [xi, zi] = REACH_LINE[i];
    const [xj, zj] = REACH_LINE[j];
    if (zi > at[1] !== zj > at[1] && at[0] < ((xj - xi) * (at[1] - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
};

/** Where the reach line crosses the table's centre line (x = 0), as metres past the player's edge. */
export const reachPastPlayersEdgeM = (): number => {
  for (let i = 1; i < REACH_LINE.length; i++) {
    const a = REACH_LINE[i - 1];
    const b = REACH_LINE[i];
    if (a[0] <= 0 && b[0] > 0) return edgeOf("You")[1] - (a[1] + ((b[1] - a[1]) * (0 - a[0])) / (b[0] - a[0]));
  }
  return Number.NaN;
};

// ---- the two side spots and the solids of the room ----
export interface Box {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** The top, metres above the floor. */
  top: number;
  read: string;
}
/**
 * The seat height. T says "seat height" for the crate; the number is the config's, key seat.seatHeightM
 * (its reason is in seat.note). The name is kept for the files that read it from here.
 */
export const SEAT_HEIGHT_M: number = seat.seatHeightM;
export const SIDE_TABLE: Box = { x0: 0.469, x1: 0.925, z0: 0.58, z1: 1.033, top: seat.tableHeightM, read: "T: the right spot, pixels x 1054 to 1310, y 1126 to 1381; 'table height'" };
export const CRATE: Box = { x0: -0.966, x1: -0.432, z0: 0.617, z1: 1.014, top: SEAT_HEIGHT_M, read: "T: the left spot, pixels x 248 to 548, y 1147 to 1370; 'seat height'" };
/**
 * The walls: THE ROOM'S OWN SHELL since Dec 15, 2026 (the lead's B8140; the room's ask of 9:54 PM MT), not the
 * table's stand-in of before (x -2.0 to 2.0, z -2.3 to 2.1). The numbers are `shell` of src/scenes/room/layout.ts
 * (xLeft, xRight, zBack, zOutside, ceiling), TYPED AGAIN here and held equal by tests/table.room: that file reads
 * this one through its fit (room/fit.ts), so this one cannot read it back. The doorway in the back wall, the
 * alcove behind the beads and the room's big things (kegs, crates, the shelf) are things.ts's, from the room's
 * solids.ts itself.
 */
export const ROOM = { x0: -1.3, x1: 2.5, z0: -2.0, z1: 2.0, ceiling: 2.6 } as const;

// ---- the numbered things of T's key ----
export type KeyColour = "amber" | "white";
export type Surface = "felt" | "side table" | "crate";
export interface PartSpot {
  kind: string;
  /** Its own middle, [x, z]. */
  at: Flat;
  /** Turn about the upright axis, radians, as drawn. */
  yaw: number;
}
export interface Place {
  /** The number in T's key, or null for a thing T does not number. */
  key: number | null;
  id: string;
  name: string;
  /** The colour of its number in T: amber is inside the seated reach, white is a lean across the table. */
  colour: KeyColour | null;
  /** The place the framing checks hold it to: the middle of the thing or of the group. */
  at: Flat;
  on: Surface | "a man" | "the lamp";
  /** Whose it is, for a thing in front of a seat. */
  seat: SeatName | null;
  /** Who makes it: this folder, or another unit whose thing T happens to number. */
  madeBy: "table" | "room" | "sal";
  inT: boolean;
  read: string;
  /** The single things at this place, each at its own measured spot. Empty when another unit makes it. */
  parts: PartSpot[];
}

const deg = (d: number) => (d * Math.PI) / 180;
const CARD_STEP = 0.074;

/**
 * The least gap, seen from above and each thing as it lies, between a card laid at rest on the player's side
 * (the ranking card, the house card) and any other thing on the table. One number, read in two places: the
 * search that finds the ranking card's box and rest place keeps it, and tests/table.layout.test.ts holds the
 * laid cards to it, so the two cannot disagree (the lead's B457, 4, and B476, 2).
 */
export const REST_CLEAR_M = 0.003;

export const PLACES: Place[] = [
  {
    key: 1, id: "cards.You", name: "Player's five cards, face down", colour: "amber", at: [0, 0.418], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "five card shapes, middles at pixels x 707, 749, 790, 832, 873 and y 1035.5; each 0.0605 by 0.087 m as drawn",
    parts: [-2, -1, 0, 1, 2].map((i) => ({ kind: "card", at: [i * CARD_STEP, 0.418] as Flat, yaw: 0 })),
  },
  {
    key: 2, id: "glass.You", name: "Player's whiskey glass", colour: "amber", at: [0.238, 0.328], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "disc, middle at pixel (924, 985), radius 22 pixels",
    parts: [{ kind: "glass", at: [0.238, 0.328], yaw: 0 }],
  },
  {
    key: 3, id: "whiskey_bottle", name: "Whiskey bottle", colour: "amber", at: [0.328, 0.199], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "brown disc, middle at pixel (974.5, 912), radius 26 pixels (settled S3: on the player's side)",
    parts: [{ kind: "whiskey_bottle", at: [0.328, 0.199], yaw: 0 }],
  },
  {
    key: 4, id: "money.You", name: "Player's money (banded stacks, one roll)", colour: "amber", at: [-0.29, 0.335], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "two banded stacks, middles at pixels (608, 977.5) and (633, 1012.5), the second turned 15 degrees; one roll at pixel (675, 968); each stack 0.134 by 0.063 m as drawn (Pass 10: nudged inward within layoutToleranceM so neither stack pile clips the padded leather rail and the roll stays clear of ashtray and stacks)",
    parts: [
      // PILES_APART (see there): as read from T, [-0.32, 0.298], [-0.27, 0.344] and the roll [-0.172, 0.292].
      // THE SECOND AT T'S OWN SPOT AND TURN, THE FIRST ALONGSIDE IT (see PILES_APART, the player's row).
      { kind: "stack", at: [-0.3276, 0.2859], yaw: deg(15) },
      { kind: "stack", at: [-0.27, 0.344], yaw: deg(15) },
      { kind: "roll", at: [-0.165, 0.292], yaw: 0 },
    ],
  },
  {
    key: 5, id: "keys", name: "Car keys", colour: "amber", at: [-0.39, 0.2], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "ring at pixel (560, 917.5) with three keys fanned to the right; the middle of the whole is pixel (571, 913)",
    parts: [{ kind: "keys", at: [-0.39, 0.2], yaw: 0 }],
  },
  {
    key: 6, id: "ashtray", name: "Ashtray", colour: "amber", at: [-0.152, 0.182], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "disc, middle at pixel (706, 906), outer radius 38.5 pixels",
    parts: [{ kind: "ashtray", at: [-0.152, 0.182], yaw: 0 }],
  },
  {
    key: 7, id: "lighter", name: "Lighter, open", colour: "amber", at: [0.428, 0.277], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "yellow shape at the felt's edge, middle at pixel (1031, 956), turned 17 degrees (Pass 10: nudged 24mm inward within layoutToleranceM so the open Zippo lid clears the padded leather rail)",
    parts: [{ kind: "lighter", at: [0.408, 0.264], yaw: deg(17) }],
  },
  {
    key: 8, id: "dice", name: "Dice (two)", colour: "amber", at: [0.11, 0.152], on: "felt", seat: "You", madeBy: "table", inT: true,
    read: "two white squares, middles at pixels (840, 889) and (864, 882)",
    parts: [
      { kind: "die", at: [0.088, 0.158], yaw: deg(-10) },
      { kind: "die", at: [0.131, 0.145], yaw: deg(20) },
    ],
  },
  {
    key: 9, id: "pot", name: "The pot (rolls, banded stacks, loose bills)", colour: "amber", at: [0, 0], on: "felt", seat: null, madeBy: "table", inT: true,
    read: "the middle of the pale disc (radius 70 pixels) under the pot, which is the table's own centre",
    parts: [],
  },
  {
    key: 10, id: "lamp_chain", name: "Lamp pull chain (hangs over the table)", colour: "amber", at: [-0.141, 0.029], on: "the lamp", seat: null, madeBy: "room", inT: true,
    read: "dashed ring with a dot, middle at pixel (711.5, 817)",
    parts: [],
  },
  {
    key: 11, id: "deck", name: "The deck", colour: "white", at: [-0.027, -0.367], on: "felt", seat: "Sal", madeBy: "table", inT: true,
    read: "card shape with a second edge under it, middle at pixel (775, 594.5)",
    parts: [{ kind: "card", at: [-0.027, -0.367], yaw: 0 }],
  },
  {
    key: 12, id: "discards", name: "Discard pile", colour: "white", at: [0.141, -0.217], on: "felt", seat: "Sal", madeBy: "table", inT: true,
    read: "three card shapes fanned loosely, middle of the three at pixel (870, 679)",
    parts: [
      { kind: "card", at: [0.12, -0.225], yaw: deg(25) },
      { kind: "card", at: [0.165, -0.24], yaw: deg(-30) },
      { kind: "card", at: [0.145, -0.2], yaw: deg(-17) },
    ],
  },
  {
    key: 13, id: "glass.Sal", name: "Boss's whiskey glass", colour: "white", at: [0.219, -0.38], on: "felt", seat: "Sal", madeBy: "table", inT: true,
    read: "disc, middle at pixel (913.5, 587)",
    parts: [{ kind: "glass", at: [0.219, -0.38], yaw: 0 }],
  },
  {
    key: 14, id: "money.Sal", name: "Boss's money", colour: "white", at: [-0.245, -0.3], on: "felt", seat: "Sal", madeBy: "table", inT: true,
    read: "two banded stacks, middles at pixels (635.5, 619) and (661.5, 654), the second turned 14 degrees; one roll at pixel (703, 609.5)",
    parts: [
      // PILES_APART (see there): as read from T, [-0.276, -0.323] and [-0.23, -0.26], turned 0 and 14 degrees.
      // THE DEAL'S WAY KEPT FREE (the lead's B8045 and B8048, Dec 15, 2026: a free band for the cards, the
      // piles turned rather than a card floated): a card dealt from the deck (-0.027, -0.367) or from the
      // second deal place (-0.073, -0.327) to Vince's fifth place (-0.26, -0.154) heads 42 degrees off the
      // table's x, and passed 52 mm from the second pile's middle, through its outline. Both piles lie along
      // that way (42 degrees) and stand 38 and 39 mm from where they stood: every straight way from the two
      // deal places to Vince's five places passes 58 mm or more from both outlines (a card's half diagonal
      // is 54.6 mm), the two are 9 mm apart (3 mm or more at the worst of their scatter and turn), 20 mm from
      // Sal's row of cards, 24 mm inside the felt.
      { kind: "stack", at: [-0.3111, -0.3351], yaw: deg(42) },
      { kind: "stack", at: [-0.2601, -0.2841], yaw: deg(42) },
      { kind: "roll", at: [-0.155, -0.34], yaw: 0 },
    ],
  },
  {
    key: 15, id: "cigar.Sal", name: "Boss's cigar (one, in his mouth)", colour: "white", at: [0.05, -0.659], on: "a man", seat: "Sal", madeBy: "sal", inT: true,
    read: "brown bar between the boss and the table, middle at pixel (818.5, 430.5) (settled S4: one cigar, in his mouth)",
    parts: [],
  },
  {
    key: 16, id: "glass.Vince", name: "Slick older man's whiskey glass", colour: "white", at: [-0.39, -0.112], on: "felt", seat: "Vince", madeBy: "table", inT: true,
    read: "disc, middle at pixel (571.5, 737.5)",
    parts: [{ kind: "glass", at: [-0.39, -0.112], yaw: 0 }],
  },
  {
    key: 17, id: "money.Vince", name: "Slick older man's money", colour: "amber", at: [-0.36, 0.045], on: "felt", seat: "Vince", madeBy: "table", inT: true,
    read: "two banded stacks standing lengthways, middles at pixels (568.5, 815) and (594, 850), the second turned 15 degrees; one roll at pixel (636, 805); the place is the end of the number's leader, between the two stacks",
    parts: [
      // PILES_APART (see there): as read from T, [-0.395, 0.026], [-0.35, 0.088] and the roll [-0.275, 0.008].
      // The men's resting pads (tests/men.resthands) stand 4 mm outside both, where [-0.416, 0.026] left 1 mm.
      { kind: "stack", at: [-0.4115, 0.0305], yaw: deg(90) },
      { kind: "stack", at: [-0.325, 0.088], yaw: deg(105) },
      { kind: "roll", at: [-0.2655, 0.008], yaw: 0 },
    ],
  },
  {
    key: 18, id: "glass.Donnie", name: "The kid's whiskey glass", colour: "white", at: [0.398, -0.143], on: "felt", seat: "Donnie", madeBy: "table", inT: true,
    read: "disc, middle at pixel (1014, 720)",
    parts: [{ kind: "glass", at: [0.398, -0.143], yaw: 0 }],
  },
  {
    key: 19, id: "money.Donnie", name: "The kid's money", colour: "amber", at: [0.377, 0.02], on: "felt", seat: "Donnie", madeBy: "table", inT: true,
    read: "two banded stacks standing lengthways, middles at pixels (983, 804.5) and (1008.5, 840), the second turned 14 degrees; one roll at pixel (1050, 794); the place is the end of the number's leader. MEASURED: the roll alone lies 3 cm outside the dashed line; the group's place is inside it",
    parts: [
      // PILES_APART (see there): as read from T, [0.343, 0.007] and [0.388, 0.07], the second turned 14 degrees;
      // the roll is T's. Lengthways as in T and on T's side of his cards, the two side by side. What bounds
      // them: his resting left hand's pads (tests/men.resthands, B1005 (1)) begin at x 0.45, and the second pile
      // at [0.429, 0.084] stood 17.7 mm under them (here 9 mm outside, so its turn is 6 degrees); his thrown
      // cards cross x 0.32 to 0.41 at z -0.11 to 0.03, 84 to 240 mm up (MEASURED, night.later seed 1987, tick
      // 62395: a pile 27 high at [0.343, -0.0335] had his cards fly through it), so both begin at z 0.007; the
      // bottle is 9 mm off. The roll: see PILES_APART (a roll is a box from above), 7 mm from T's on Sal's side.
      // THE BOWL'S ROOM (Dec 15, 2026): with the first pile at [0.324, 0.074] and the second at [0.406, 0.084]
      // turned 6 degrees, the peanut bowl Sal serves had 6.4 mm of room at (0.21, 0.13), against the die, where
      // LANDING.clearM asks 10 (tests/table.landing, red). So the first lies 9.5 mm toward his seat and the
      // second 1 mm, turned 3 degrees to stay off his pads: the bowl lands at (0.22, 0.13) with 12.7 mm.
      { kind: "stack", at: [0.3335, 0.074], yaw: deg(90) },
      { kind: "stack", at: [0.407, 0.084], yaw: deg(93) },
      { kind: "roll", at: [0.462, -0.019], yaw: 0 },
    ],
  },
  {
    key: 20, id: "cigar_box", name: "Cigar box, open", colour: "amber", at: [0.717, 0.697], on: "side table", seat: null, madeBy: "table", inT: true,
    read: "box, pixels x 1132 to 1254.5, y 1152 to 1231.5: 0.218 by 0.142 m",
    parts: [{ kind: "cigar_box", at: [0.717, 0.697], yaw: 0 }],
  },
  {
    key: 21, id: "cigar_cutter", name: "Cigar cutter", colour: "amber", at: [0.557, 0.866], on: "side table", seat: null, madeBy: "table", inT: true,
    read: "grey shape with a hole, middle at pixel (1103.5, 1287), turned 20 degrees",
    parts: [{ kind: "cigar_cutter", at: [0.557, 0.866], yaw: deg(20) }],
  },
  {
    key: 22, id: "matchbook", name: "Matchbook", colour: "amber", at: [0.667, 0.945], on: "side table", seat: null, madeBy: "table", inT: true,
    read: "pale card shape, middle at pixel (1165, 1331.5), turned 15 degrees",
    parts: [{ kind: "matchbook", at: [0.667, 0.945], yaw: deg(-15) }],
  },
  {
    key: 23, id: "peanut_bowl", name: "Bowl of peanuts", colour: "amber", at: [0.816, 0.896], on: "side table", seat: null, madeBy: "table", inT: true,
    read: "disc, middle at pixel (1249, 1303.5), radius 36 pixels",
    parts: [{ kind: "peanut_bowl", at: [0.816, 0.896], yaw: 0 }],
  },
  {
    key: 24, id: "beer_case", name: "Beer case", colour: "amber", at: [-0.79, 0.786], on: "crate", seat: null, madeBy: "table", inT: true,
    read: "box of six bottle tops, pixels x 272 to 422, y 1186 to 1298: 0.267 by 0.2 m",
    parts: [{ kind: "beer_case", at: [-0.79, 0.786], yaw: 0 }],
  },
  {
    key: 25, id: "bottle_opener", name: "Bottle opener", colour: "amber", at: [-0.559, 0.916], on: "crate", seat: null, madeBy: "table", inT: true,
    read: "grey bar with a ring, middle at pixel (476.5, 1315), turned 28 degrees",
    parts: [{ kind: "bottle_opener", at: [-0.559, 0.916], yaw: deg(28) }],
  },
  {
    key: 26, id: "caps", name: "Bottle caps", colour: "amber", at: [-0.548, 0.729], on: "crate", seat: null, madeBy: "table", inT: true,
    read: "three yellow discs, middles at pixels (467, 1208), (492, 1197) and (488, 1225)",
    parts: [
      { kind: "cap", at: [-0.576, 0.726], yaw: 0 },
      { kind: "cap", at: [-0.531, 0.706], yaw: 0 },
      { kind: "cap", at: [-0.538, 0.756], yaw: 0 },
    ],
  },
  {
    key: null, id: "house_card", name: "The house card", colour: null, at: [0.005, 0.286], on: "felt", seat: "You", madeBy: "table", inT: false,
    read: "not in T. Placed by table_builder in the one clear patch of the player's side: between his row of cards and the dice, right of the ashtray, left of his glass. 0.19 by 0.125 m, lying lengthways across him",
    parts: [{ kind: "house_card", at: [0.005, 0.286], yaw: 0 }],
  },
  {
    key: null, id: "ranking_card", name: "The ranking card", colour: null, at: [0, 0.161], on: "felt", seat: "You", madeBy: "table", inT: false,
    read: "not in T. Box and place found by search (the lead's B457, Dec 4, 2026): the largest box of the two shapes tried (0.12 by 0.1259 m and 0.065 by 0.09 m, each in steps of 5 mm of width down to 0.065 m) that has a place on the player's side 3 mm clear of every thing of T, off the pot's disc, with none of it hidden by the rail from the seat, and with every serve's landing as it was. 0.105 by 0.1454 m, turned a quarter so its long side lies across him: between the pot's disc and the house card, right of the ashtray, left of the dice. One size at rest and in the hand",
    parts: [{ kind: "ranking_card", at: [0, 0.161], yaw: deg(90) }],
  },
];

export const placeOf = (id: string): Place => {
  const p = PLACES.find((x) => x.id === id);
  if (!p) throw new Error(`No place named ${id} in the layout.`);
  return p;
};

// ---- where a seat's things go ----
/**
 * The row a seat's five cards are dealt into. The player's is T's item 1. T shows the men with their cards
 * already in hand, so their rows are NOT in T: placed by table_builder in the clear patch in front of each
 * man, between his own things and the line, as a close row (the cards overlap, as a dealer lays them).
 */
export interface RowSpot {
  /** The middle of the row. */
  at: Flat;
  /** From one card to the next, [x, z]. */
  step: Flat;
  /** The turn of each card about the upright axis. */
  yaw: number;
  inT: boolean;
}
export const ROWS: Record<SeatName, RowSpot> = {
  You: { at: [0, 0.418], step: [CARD_STEP, 0], yaw: 0, inT: true },
  Sal: { at: [-0.03, -0.255], step: [-0.022, 0], yaw: Math.PI, inT: false },
  Vince: { at: [-0.26, -0.11], step: [0, -0.022], yaw: Math.PI / 2, inT: false },
  Donnie: { at: [0.255, -0.095], step: [0, 0.022], yaw: -Math.PI / 2, inT: false },
};
export const rowPlace = (name: SeatName, slot: number): Flat => {
  const r = ROWS[name];
  return [r.at[0] + (slot - 2) * r.step[0], r.at[1] + (slot - 2) * r.step[1]];
};

/**
 * PILES_APART (the lead's B8025 item 4 (i), Dec 15, 2026: no pile or stack stands in another, at any seat).
 * T is a plan from above and draws at each seat the second stack over a part of the first: as read from T
 * the two outlines meet at every seat (the least move that parts them: the player 21.9 mm, Sal 6.0, Vince
 * 34.3, Donnie 33.3), and two piles of flat stacks laid there stood in one another (MEASURED,
 * tests/table.pilesapart, night.first seed 2: 112 pairs of one seat's stacks at rest, from tick 1). So each
 * seat's two stack spots are laid apart, 7 mm between the outlines, by the least moves that keep the stacks
 * and the roll clear of the felt's edge, the keys, the ashtray, the roll, the player's cards and the men's
 * rows, and the group's middle inside seat.layoutToleranceM of T's place (tests/table.layout). Found by search,
 * not by eye: the player's first pile 17.6 mm and second 17.3, his roll 11.2; Sal's 5.5 and 8.0; Vince's 21.0
 * and 20.5, his roll 3.0; Donnie's second 43.2, his roll 15.5. The turns are T's. Headset: UNKNOWN.
 * A ROLL IS A BOX FROM ABOVE (Dec 15, 2026). It lies on its side, 66 mm long and 54 across: that search read it
 * as a round of 33 mm, which leaves its four corners out, and with the piles moved off the men's resting hands
 * Donnie's second pile lay 0.9 mm in his roll's corner (tests/table.audit, red: 2.9 mm with that stack's
 * scatter; with the worst of a pile's scatter and turn: Donnie's 3.9 mm in, Vince's 3.9, the player's 2.8,
 * Sal's 9.0 clear). So the three rolls lie 5 to 7 mm on: the player's at x -0.1558, Vince's at x -0.2655,
 * Donnie's at z -0.019; each then 2 mm or more clear of its seat's piles at the worst of their scatter
 * (tests/table.pilesapart, the roll's row).
 * THE PLAYER'S ROW AGAIN (Dec 15, 2026). The spots of that search, [-0.3313, 0.2845] and [-0.2555, 0.3535]
 * turned 15 degrees, left the first pile 8.0 mm from the keys (T: 21.6) and the second 7.5 mm from his first
 * card and 42.1 mm from the deal's straight way to it (T: 23.9 and 57.8). MEASURED: keys let go by the hand 6 mm
 * off their home were laid 9 mm away, a wrist 0.7106 m from its shoulder against 0.71 (tests/hands.mouse-reach,
 * red); a card dealt or gathered beside that pile rose 104 to 106 mm over it (the second builder's measure,
 * night.first seed 2). With the first pile at T's turn of 0 no two spots keep T's room at the keys, the card,
 * the way and the felt's edge and stand 7 mm apart (searched by spot and turn: no place). So the second pile is
 * at T's own spot and turn, and the first lies alongside it at the same turn, 8.0 mm off, 14.3 mm from T's
 * spot: keys 22.6 mm, card 23.9, the way 57.8, the edge 7.0, the roll 9.0 at 7 mm from T's (was 16.2).
 * What is given up: the first pile's turn (T: 0, here 15). Headset: UNKNOWN.
 */
/** Where a seat's money lies: the two stack spots and the roll spot of its place in T. */
export const moneySpots = (name: SeatName): { stacks: PartSpot[]; roll: PartSpot } => {
  const parts = placeOf(`money.${name}`).parts;
  return { stacks: parts.filter((p) => p.kind === "stack"), roll: parts.find((p) => p.kind === "roll")! };
};

/**
 * THE RESERVE PILES (the lead's B8045, Dec 15, 2026: "Overflow into physically valid further piles or a visible
 * reserve with exact total; no unaccounted cap"). A seat's two piles of T grow with its money: 40 stacks in one
 * pile stood 240 mm tall (MEASURED, night.first seed 9, Donnie's 80 stacks). The felt has no room for further
 * piles (searched over the felt on each seat's side, 8 mm from every thing and row and off the cards' ways:
 * the player 0 places, Vince 0). So each seat has two more piles on the leather rail, one on each side of it,
 * lengthways along the rail: RESERVE.offDeg round the table from the seat's own line, their middles
 * RESERVE.radius from the table's middle (the rail runs from the felt's 0.517 m to the edge's 0.6 m; a stack
 * is 63 mm across). MEASURED on the built bodies (rough, the three idle clips): Vince's and Donnie's arms lie
 * over the rail no further than 26 degrees from their own lines; a reserve pile reaches from 29 to 44. Sal's
 * and the player's own arms: UNKNOWN. A reserve pile is laid on only when every pile before it holds
 * RESERVE.openAt stacks (money.ts, nextPile); what lies on it is the seat's money like any other stack.
 * WHICH OF THE TWO IS LAID ON FIRST (the lead's B8338, Dec 16, 2026: "real bone contact at the stacks"): a
 * man's is the one on the side of the hand he pays with, his right (T's two piles of his lie on that side too).
 * Before, every seat's first was the one counter-clockwise from above, a man's left. MEASURED, tests/table.topuppay,
 * night.first seed 1987, the three bodies drawn: the 11 stacks Vince paid from his left one had no bone of a hand
 * of his nearer than 102.6 to 222.8 mm, Donnie's 9 from his left one 70.3 to 146.6; Donnie's 3 from his right
 * one 33.7 to 39.9 (the table's most for a touch: 60). The player's order is as before (his own piles of T lie
 * on his left).
 */
export const RESERVE = { offDeg: 36.5, radius: 0.5565, openAt: 12 } as const;
const reservePilesOf = (name: SeatName): PartSpot[] => {
  const s = SEATS[name];
  const line = Math.atan2(s.at[1], s.at[0]);
  return (name === "You" ? [1, -1] : [-1, 1]).map((side) => {
    const a = line + (side * RESERVE.offDeg * Math.PI) / 180;
    // lengthways along the rail: the stack's own x runs along the tangent there
    return { kind: "stack", at: [Math.cos(a) * RESERVE.radius, Math.sin(a) * RESERVE.radius] as Flat, yaw: -a - Math.PI / 2 } as PartSpot;
  });
};
/** A seat's piles in the order they are laid on: T's two, then its two reserve piles on the rail. */
export const pileSpots = (name: SeatName): PartSpot[] => [...moneySpots(name).stacks, ...reservePilesOf(name)];

/** Where a man holds his fan: a hand's breadth in front of his chest, over the rail. Stand-in numbers until the men's units give their hands. */
export const MAN_HOLD = { fromSeatM: 0.36, aboveFeltM: 0.2 } as const;
/** A man's eyes, for the fan's facing test: over his seat, at the player's eye height scaled by his standing height. */
export const eyesOf = (name: SeatName): [number, number, number] => {
  if (name === "You") return [0, seat.eyeHeightM, SEATS.You.at[1]];
  const s = SEATS[name];
  const rel = seat.heightsRelativeToVince[name as "Sal" | "Vince" | "Donnie"];
  return [s.at[0], seat.tableHeightM + seat.eyeAboveTableM * rel, s.at[1]];
};

/**
 * THE TWO NUMBERS OF THE LINE, for the status that shows the table to Brandon (the lead, Dec 2, 2026, 1:17 AM MT):
 * how far the line is from the player's edge along the centre line, and how far his money travels from
 * where T puts it to cross the line (a stack has crossed when its middle is past the line). Both follow
 * LINE.radius: his word moves the line in that one place.
 */
export const lineNumbers = (): { lineFromPlayersEdgeM: number; moneyToLineM: number; nearestStackToLineM: number; farthestMoneyToLineM: number } => {
  const money = placeOf("money.You");
  const toLine = (at: Flat) => Math.max(0, hyp2(at[0], at[1]) - LINE.radius);
  const each = money.parts.map((p) => toLine(p.at));
  return {
    lineFromPlayersEdgeM: lineFromPlayersEdgeM,
    /** From the middle of T's item 4 (the player's money). */
    moneyToLineM: toLine(money.at),
    nearestStackToLineM: Math.min(...money.parts.filter((p) => p.kind === "stack").map((p) => toLine(p.at))),
    farthestMoneyToLineM: Math.max(...each),
  };
};

/**
 * THE TWO VIEWS OF THE TABLE THAT SHOW THE LINE, as plain numbers in room space (the views of a still live in
 * the scene the lead owns; kit/07-QUALITY-BAR.md names them `table.top` and `table.player`).
 *
 * table.top: the camera straight over the table's centre looking down, the player's edge at the bottom of
 * the picture as in T. At this height and field of view the whole of T's square (2.85 m) is in a square picture.
 */
const ABOVE_M = 3.2;
export const VIEW_FROM_ABOVE = {
  name: "table.top",
  from: [0, seat.tableHeightM + ABOVE_M, 0] as [number, number, number],
  aim: [0, seat.tableHeightM, 0] as [number, number, number],
  /** Looking straight down, "up" in the picture is away from the player. */
  up: [0, 0, -1] as [number, number, number],
  fieldOfViewDegrees: 48,
  /** Nothing nearer the camera than this is drawn: it cuts the ceiling, the lamp and the smoke (all higher than 0.7 m over the felt) out of the picture. */
  near: ABOVE_M - 0.7,
} as const;

/** table.player: the player's eyes (seat.eyeHeightM, over his chair) looking down at his cards, his money, his glass and the line. */
export const VIEW_FROM_SEAT = {
  name: "table.player",
  from: [0, seat.eyeHeightM, SEATS.You.at[1]] as [number, number, number],
  aim: [0, seat.tableHeightM, (LINE.radius + seat.tableDiameterM / 2) / 2] as [number, number, number],
  up: [0, 1, 0] as [number, number, number],
  fieldOfViewDegrees: config.formats.seatFovDegrees,
  near: 0.05,
} as const;
