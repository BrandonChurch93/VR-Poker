// The house card where it lies, under the player's resting hands as his eyes see it (the lead's B1722, 3, Dec 6,
// 2026: "a row that no box of the buy card lies under the resting hand as seen from the seat").
//
// Two hands rest there. The capture's still hand (src/core/world.ts stillHand: what a take with no hands of its
// own shows, as in the picture the lead read) and the hands' rest (src/hands/poses.ts restPose: where a script's
// and the desktop's hands come to rest). Each is read two ways:
//   by the skin: where the drawn hand's skin lies on the card's face, MEASURED on one picture of each, by strips
//     of u, 0.025 wide (from the card's left edge), the lowest and the highest v (up from its lower edge) of the
//     skin. Every skin-coloured pixel joined to the hand was sent along its ray from the eyes to the card's face.
//     Both pictures: scratch merge ec81406e, the rough tier, 1280 by 720, from the eyes through a 30 degree lens
//     aimed at the card, 0.53 mm of the card to a pixel at its lower edge.
//       still hand: take hand.before-draw, seed 1987, frame 33 (tick 66). Skin on 2,422 of the card's 44,281
//         pixels; none in a box; the nearest box 3.3 mm off (the first tab's sixth tile).
//       hands' rest: take shop.card.in-hand, frame 347 (tick 694), the card laid down shut. Skin on 5,044 of
//         44,281; 1,287 of the 3,093 pixels of the first tab's sixth tile are skin.
//   by the bones: the hands' own 25 joints (src/hands/skeleton.ts jointsOf) joined by their bones, each a ball of
//     the hands' own radii, thrown along the rays from the eyes onto the card's face. This follows the hand where
//     the strips cannot. The skin lies outside those balls: by 11.1 mm at most on the rest's picture, 13.3 mm on
//     the still hand's (the heel of the thumb, which no ball stands for).
// The strips hold for the places they were read at; the first row pins those places, so a moved hand or card
// asks for a new reading and does not pass on the old one.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type FiveFingers, type HandSide, type Quat, type Vec3, type World } from "../src/core/world";
import { restPose } from "../src/hands/poses";
import { HAND, JOINT, JOINT_NAMES, jointPlace, jointsOf } from "../src/hands/skeleton";
import { getHouseCardLayout, type UvBox } from "../src/shop/card";
import { SHOP_CATEGORIES } from "../src/shop/catalog";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPoseOfWorld, openCardFeltPose, quatOfEulerXYZ, type CardPose } from "../src/shop/touch";

/** The skin outside the joints' balls, on the card's face, metres: 13.3 mm at most MEASURED (above), rounded up. Used where a hand is far off. */
const SKIN_M = 0.014;

type Strip = readonly [u0: number, u1: number, vLow: number, vHigh: number];
/** The still right hand's skin on the lying card (MEASURED, above): the thumb over the lower band, the first finger over the right margin. */
const STILL_RIGHT_SKIN: readonly Strip[] = [
  [0.75, 0.775, 0.115, 0.158], [0.775, 0.8, 0.098, 0.254], [0.8, 0.825, 0.081, 0.254], [0.825, 0.85, 0.063, 0.235], [0.85, 0.875, 0.046, 0.218],
  [0.875, 0.9, 0.036, 0.2], [0.9, 0.925, 0.027, 0.189], [0.925, 0.95, 0.002, 0.179], [0.95, 0.975, 0, 0.603], [0.975, 1, 0.002, 0.992],
];
/** The right hand's skin at the hands' rest on the lying card (MEASURED, above). */
const REST_RIGHT_SKIN: readonly Strip[] = [
  [0.675, 0.7, 0.003, 0.023], [0.7, 0.725, 0, 0.264], [0.725, 0.75, 0.004, 0.363], [0.75, 0.775, 0.108, 0.413], [0.775, 0.8, 0.016, 0.439],
  [0.8, 0.825, 0, 0.446], [0.825, 0.85, 0.015, 0.451], [0.85, 0.875, 0, 0.439], [0.875, 0.9, 0.002, 0.413], [0.9, 0.925, 0, 0.437],
  [0.925, 0.95, 0.002, 0.465], [0.95, 0.975, 0, 0.477], [0.975, 1, 0.002, 0.49],
];
const underSkin = (box: UvBox, skin: readonly Strip[]): boolean => skin.some(([u0, u1, vLow, vHigh]) => box[2] > u0 && box[0] < u1 && box[3] > vLow && box[1] < vHigh);
const EYES: Vec3 = stillInputs(0, config).head.p as Vec3;

type JointName = (typeof JOINT_NAMES)[number];
const radiusOf = (name: JointName): number => (name === "wrist" ? HAND.wristRadius : name.endsWith("-tip") || name.endsWith("-distal") || name.endsWith("-intermediate") ? HAND.tipRadius : HAND.knuckleRadius);
const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;
const BONES: [JointName, JointName][] = [
  ...FINGERS.flatMap((f): [JointName, JointName][] => [
    ["wrist", `${f}-metacarpal`],
    [`${f}-metacarpal`, `${f}-phalanx-proximal`],
    [`${f}-phalanx-proximal`, `${f}-phalanx-intermediate`],
    [`${f}-phalanx-intermediate`, `${f}-phalanx-distal`],
    [`${f}-phalanx-distal`, `${f}-tip`],
  ]),
  ["wrist", "thumb-metacarpal"],
  ["thumb-metacarpal", "thumb-phalanx-proximal"],
  ["thumb-phalanx-proximal", "thumb-phalanx-distal"],
  ["thumb-phalanx-distal", "thumb-tip"],
  // across the palm: knuckle to knuckle, and the heel of the hand
  ["index-finger-phalanx-proximal", "middle-finger-phalanx-proximal"],
  ["middle-finger-phalanx-proximal", "ring-finger-phalanx-proximal"],
  ["ring-finger-phalanx-proximal", "pinky-finger-phalanx-proximal"],
  ["index-finger-metacarpal", "pinky-finger-metacarpal"],
];

interface Disc { x: number; z: number; r: number; bone: string }
interface HandAt { p: Vec3; q: Quat; pinch: number; curl: FiveFingers }

/** The hand on the card's face as the eyes see it: discs in metres of the card (x along u, z against v), the skin added. */
const shadowOnCard = (pose: CardPose, side: HandSide, hand: HandAt, skinM: number): Disc[] => {
  const joints = jointsOf(side, { p: hand.p, q: hand.q }, hand.pinch, hand.curl);
  const eye = cardLocal(pose, EYES);
  const face = CARD_THICKNESS_M * 0.5;
  const out: Disc[] = [];
  for (const [a, b] of BONES) {
    const pa = jointPlace(joints, JOINT[a]);
    const pb = jointPlace(joints, JOINT[b]);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const l = cardLocal(pose, [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t, pa[2] + (pb[2] - pa[2]) * t]);
      if (eye[1] <= l[1]) continue;
      const k = (eye[1] - face) / (eye[1] - l[1]);
      out.push({ x: eye[0] + (l[0] - eye[0]) * k, z: eye[2] + (l[2] - eye[2]) * k, r: (radiusOf(a) + (radiusOf(b) - radiusOf(a)) * t) * k + skinM, bone: `${a} to ${b}` });
    }
  }
  return out;
};

/** How deep a box of the card lies under the hand, mm (above 0: under it; below: that far clear), and under which bone. */
const underHand = (box: UvBox, discs: readonly Disc[]): { mm: number; bone: string } => {
  const x0 = (box[0] - 0.5) * CARD_WIDTH_M, x1 = (box[2] - 0.5) * CARD_WIDTH_M;
  const z0 = (0.5 - box[3]) * CARD_HEIGHT_M, z1 = (0.5 - box[1]) * CARD_HEIGHT_M;
  let mm = -Infinity;
  let bone = "";
  for (const d of discs) {
    const inside = (d.r - Math.hypot(Math.max(x0 - d.x, 0, d.x - x1), Math.max(z0 - d.z, 0, d.z - z1))) * 1000;
    if (inside > mm) { mm = inside; bone = d.bone; }
  }
  return { mm, bone };
};

/** Every box of the shut card's face, tab by tab: the three tags and the tab's tiles. Laid down, the card shows a grid (putDownHouseCard). */
const boxesOf = (category: (typeof SHOP_CATEGORIES)[number]): { name: string; uv: UvBox }[] => {
  const state: HouseCardState = { ...createHouseCardState(config), open: false, category, view: "grid", selectedItemId: null, hoveredItemId: null };
  const layout = getHouseCardLayout(state, config);
  return [...layout.tabs.map((t, n) => ({ name: `${category}: tag ${n + 1}`, uv: t.uv })), ...layout.tiles.map((t, n) => ({ name: `${category}: tile ${n + 1} ${t.id}`, uv: t.uv }))];
};
/** The boxes under the hand by its bones, the skin's width added to every ball. */
const hiddenBy = (pose: CardPose, side: HandSide, hand: HandAt, skinM: number): string[] => {
  const discs = shadowOnCard(pose, side, hand, skinM);
  return SHOP_CATEGORIES.flatMap((category) => boxesOf(category).flatMap((b) => { const u = underHand(b.uv, discs); return u.mm > 0 ? [`${b.name}, ${u.mm.toFixed(1)} mm under the ${side} hand (${u.bone})`] : []; }));
};
/** The boxes under the hand by its skin as MEASURED. */
const hiddenBySkin = (skin: readonly Strip[]): string[] => SHOP_CATEGORIES.flatMap((category) => boxesOf(category).flatMap((b) => (underSkin(b.uv, skin) ? [b.name] : [])));
const restOf = (side: HandSide): HandAt => { const r = restPose(side, config); return { p: r.p as Vec3, q: r.q as Quat, pinch: r.pinch, curl: r.curl as FiveFingers }; };

/** The card where the table lays it on a night's first ticks, shut. */
const lyingCard = (): { pose: CardPose; world: World } => {
  const night = startNight({ preset: "night.first" });
  for (let i = 0; i < 120; i++) night.engine.step(1);
  const world = night.engine.world;
  const pose = cardPoseOfWorld(world)!;
  expect(pose.how).toBe("lying");
  return { pose, world };
};

describe("the house card under the resting hands, from the seat (B1722, 3)", () => {
  it("the places the skin was read at stand: the card lies shut where the table lays it and shows a grid of 27 boxes over the three tabs, the eyes, the still hand and the hands' rest are where they were", () => {
    const { pose, world } = lyingCard();
    expect([pose.p[0], pose.p[2]]).toEqual([0.055, 0.29]);
    expect(pose.q).toEqual([0, 0, 0, 1]);
    expect(SHOP_CATEGORIES.map((c) => boxesOf(c).length)).toEqual([9, 8, 10]);
    expect(EYES.map((v) => +v.toFixed(6))).toEqual([0, 1.2, 0.9]);
    expect(world.hands.right.wrist.p.map((v) => +v.toFixed(4))).toEqual([0.18, 0.7758, 0.42]);
    expect(world.hands.right.wrist.q).toEqual([0, 0, 0, 1]);
    expect(world.hands.right.curl).toEqual([0, 0, 0, 0, 0]);
    const rest = restOf("right");
    expect(rest.p.map((v) => +v.toFixed(4))).toEqual([0.14, 0.825, 0.52]);
    expect(rest.q.map((v) => +v.toFixed(4))).toEqual([0.0499, 0.0443, -0.0022, 0.9978]);
    expect(rest.curl).toEqual([0.25, 0.3, 0.32, 0.34, 0.36]);
  });

  it("no box of the lying card is under the capture's still right hand: none by its skin as measured, none by its bones", () => {
    const { pose, world } = lyingCard();
    expect(hiddenBySkin(STILL_RIGHT_SKIN)).toEqual([]);
    const hand: HandAt = { p: world.hands.right.wrist.p as Vec3, q: world.hands.right.wrist.q as Quat, pinch: world.hands.right.pinch, curl: world.hands.right.curl as FiveFingers };
    expect(hiddenBy(pose, "right", hand, 0)).toEqual([]);
  });

  it("no box of the lying card is under either left hand, and no box of the card open on the felt is under a hand at rest, the skin's 14 mm added to the bones", () => {
    const { pose, world } = lyingCard();
    expect(hiddenBy(pose, "left", restOf("left"), SKIN_M)).toEqual([]);
    const still: HandAt = { p: world.hands.left.wrist.p as Vec3, q: world.hands.left.wrist.q as Quat, pinch: world.hands.left.pinch, curl: world.hands.left.curl as FiveFingers };
    expect(hiddenBy(pose, "left", still, SKIN_M)).toEqual([]);
    const o = openCardFeltPose(config);
    const open: CardPose = { p: o.p, q: quatOfEulerXYZ(o.rot[0], o.rot[1], o.rot[2]), scale: o.scale, how: "open on the felt", heldBy: null };
    expect(hiddenBy(open, "left", restOf("left"), SKIN_M)).toEqual([]);
    expect(hiddenBy(open, "right", restOf("right"), SKIN_M)).toEqual([]);
  });

  // NOT MET today: at the hands' rest the right hand lies over the first tab's sixth tile (by the skin: 1,287 of its
  // 3,093 pixels; by the bones: 11.0 mm under the middle finger's end). Written as an expected failure until the
  // mend is ruled and made; the mend turns this into a plain row, with the strips read again where the hand then is.
  it.fails("no box of the lying card is under the right hand at the hands' rest: none by its skin as measured, none by its bones", () => {
    const { pose } = lyingCard();
    expect(hiddenBySkin(REST_RIGHT_SKIN)).toEqual([]);
    expect(hiddenBy(pose, "right", restOf("right"), 0)).toEqual([]);
  });
});
