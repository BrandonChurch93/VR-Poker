// The house card where it lies, under the player's resting hands as his eyes see it (the lead's B1722, 3, Dec 6,
// 2026: "a row that no box of the buy card lies under the resting hand as seen from the seat").
//
// Two hands rest there. The capture's still hand (src/core/world.ts stillHand: what a take with no hands of its
// own shows, as in the picture the lead read) and the hands' rest (src/hands/poses.ts restPose: where a script's
// and the desktop's hands come to rest). Each is read two ways:
//   by the skin: where the drawn hand's skin lies on the card's face, MEASURED on one picture of each, by strips
//     of u, 0.025 wide (from the card's left edge), the lowest and the highest v (up from its lower edge) of the
//     skin. Every skin-coloured pixel joined to the hand was sent along its ray from the eyes to the card's face.
//     Both pictures: the rough tier, 1280 by 720, from the eyes through a 30 degree lens aimed at the card,
//     0.53 mm of the card to a pixel at its lower edge. Read three times: with the card at [0.055, 0.29] (scratch
//     merge ec81406e); after the lead's B1749 moved the card and not the hand, at [0.010, 0.29] (scratch 326d96f2);
//     and at [0.000, 0.281], the table's three places (its 051005be; the lead's B1897, B1899, B1931 (2), B2025 (5)),
//     on the scratch merge 0198ec0d (0.54 mm to a pixel there).
//       still hand: take hand.before-draw, seed 1987, frame 33 (tick 66). At [0.055, 0.29] skin on 2,422 of the
//         card's 44,281 pixels, none in a box, the nearest box 3.3 mm off (the first tab's sixth tile). At
//         [0.010, 0.29] no skin on the card's 44,601 pixels; the nearest box 14.6 mm from the right hand. At
//         [0.000, 0.281] no skin of either hand on the card's 43,290 pixels; the nearest box 27.5 mm from the right
//         hand (the first tab's sixth tile), 28.5 mm from the left.
//       hands' rest: take shop.card.in-hand, frame 347 (tick 694), the card laid down shut. At [0.055, 0.29] skin
//         on 5,044 of 44,281; 1,287 of the 3,093 pixels of the first tab's sixth tile were skin, the skin reaching
//         41.0 mm into it from its right side. At [0.010, 0.29] skin on 482 of 44,601, all right of u 0.90, none
//         in a box; the nearest box 3.2 mm off (the same tile); the left hand 22.8 mm from its nearest box. At
//         [0.000, 0.281] no skin of either hand on the card's 43,290 pixels; the nearest box 15.8 mm from the right
//         hand (the same tile) and 15.8 mm from the left (the card now lies midway between the hands).
//   by the bones: the hands' own 25 joints (src/hands/skeleton.ts jointsOf) joined by their bones, each a ball of
//     the hands' own radii, thrown along the rays from the eyes onto the card's face. This follows the hand where
//     the strips cannot. The skin lies outside those balls: by 11.1 mm at most on the rest's picture, 13.3 mm on
//     the still hand's (the heel of the thumb, which no ball stands for), both read at [0.055, 0.29].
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
import { GRID_PRICE_FONT_RATIO, GRID_SALE_FIGURES, isRepriced, PEN_OF_TYPE } from "../src/shop/draw3d";
import { createHouseCardState, type HouseCardState } from "../src/shop/menu";
import { CARD_HEIGHT_M, CARD_THICKNESS_M, CARD_WIDTH_M, cardLocal, cardPoseOfWorld, openCardFeltPose, quatOfEulerXYZ, type CardPose } from "../src/shop/touch";

/** The skin outside the joints' balls, on the card's face, metres: 13.3 mm at most MEASURED (above), rounded up. Used where a hand is far off. */
const SKIN_M = 0.014;

type Strip = readonly [u0: number, u1: number, vLow: number, vHigh: number];
/** The still right hand's skin on the lying card (MEASURED, above): none of it over the card where the card now lies. */
const STILL_RIGHT_SKIN: readonly Strip[] = [];
/**
 * The right hand's skin at the hands' rest on the lying card (MEASURED, above): none of it over the card where the
 * card now lies, [0.000, 0.281]. At [0.010, 0.29] it lay over the right margin and the lower right corner, in the
 * strips [0.9, 0.925, 0.003, 0.01], [0.925, 0.95, 0.003, 0.036], [0.95, 0.975, 0.002, 0.292], [0.975, 1, 0.109, 0.393].
 */
const REST_RIGHT_SKIN: readonly Strip[] = [];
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
const boxesOf = (category: (typeof SHOP_CATEGORIES)[number]): { name: string; uv: UvBox; tileId?: string }[] => {
  const state: HouseCardState = { ...createHouseCardState(config), open: false, category, view: "grid", selectedItemId: null, hoveredItemId: null };
  const layout = getHouseCardLayout(state, config);
  return [...layout.tabs.map((t, n) => ({ name: `${category}: tag ${n + 1}`, uv: t.uv })), ...layout.tiles.map((t, n) => ({ name: `${category}: tile ${n + 1} ${t.id}`, uv: t.uv, tileId: t.id }))];
};
/** The boxes under the hand by its bones, the skin's width added to every ball. */
const hiddenBy = (pose: CardPose, side: HandSide, hand: HandAt, skinM: number): string[] => {
  const discs = shadowOnCard(pose, side, hand, skinM);
  return SHOP_CATEGORIES.flatMap((category) => boxesOf(category).flatMap((b) => { const u = underHand(b.uv, discs); return u.mm > 0 ? [`${b.name}, ${u.mm.toFixed(1)} mm under the ${side} hand (${u.bone})`] : []; }));
};
/** The boxes under the hand by its skin as MEASURED. */
const hiddenBySkin = (skin: readonly Strip[]): string[] => SHOP_CATEGORIES.flatMap((category) => boxesOf(category).flatMap((b) => (underSkin(b.uv, skin) ? [b.name] : [])));
const restOf = (side: HandSide): HandAt => { const r = restPose(side, config); return { p: r.p as Vec3, q: r.q as Quat, pinch: r.pinch, curl: r.curl as FiveFingers }; };

/** The tags' type, of the card's width (src/shop/draw3d.ts draws them `bold ${Math.round(w * 0.034)}px 'Courier New'`; tests/shop.card-layout reads that number off the drawn tags). */
const TAG_TYPE_OF_WIDTH = 0.034;
/**
 * The figures a tile of the grid carries, each with its type as a part of the card's width, by the drawer's own
 * numbers (src/shop/draw3d.ts): a tile whose price Sal has put up carries the struck old price at GRID_SALE_FIGURES
 * of a plain price's type and the pen's new price at PEN_OF_TYPE of that; every other tile carries its price alone at
 * GRID_PRICE_FONT_RATIO. tests/shop.card-layout reads these sizes off the drawn figures of every tile, and that no
 * tile's width presses one smaller. Until Dec 7, 2026 this file took a struck price at 0.88 of a price's type on
 * every tile, a number of its own that no tile of the grid carries (the lead's B2235, 2).
 */
const figuresOf = (tileId: string): { what: string; typeOfWidth: number }[] =>
  isRepriced(tileId)
    ? [{ what: "struck price", typeOfWidth: GRID_PRICE_FONT_RATIO * GRID_SALE_FIGURES }, { what: "pen's price", typeOfWidth: GRID_PRICE_FONT_RATIO * GRID_SALE_FIGURES * PEN_OF_TYPE }]
    : [{ what: "price", typeOfWidth: GRID_PRICE_FONT_RATIO }];
/**
 * Pixels of a reading-test frame to a radian of view. The kit's reading test (kit/07-QUALITY-BAR.md, Reading) is read
 * on stills from the seat drawn at `captions.readingPixelsPerDegree` pixels per degree (25: what Meta states for the
 * Quest 3). A 1280 by 720 picture through a 70 degree lens, the measure of tests/ui.ranking-card, holds 0.359 of that.
 */
const PX_PER_TAN = config.captions.readingPixelsPerDegree * (180 / Math.PI);
/**
 * A type's size (the font's em, as drawn) in a box of the card as the eyes see it, in those pixels: across the card
 * (along u) and up it (along v, which a lying card shows foreshortened), each at the box's corner where it is least.
 */
const seenPx = (pose: CardPose, uv: UvBox, typeOfWidth: number): { across: number; up: number } => {
  const eye = cardLocal(pose, EYES);
  const em = typeOfWidth * CARD_WIDTH_M;
  let across = Infinity;
  let up = Infinity;
  for (const [u, v] of [[uv[0], uv[1]], [uv[2], uv[1]], [uv[0], uv[3]], [uv[2], uv[3]]]) {
    const r = [(u - 0.5) * CARD_WIDTH_M - eye[0], CARD_THICKNESS_M * 0.5 - eye[1], (0.5 - v) * CARD_HEIGHT_M - eye[2]];
    const d2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
    // A short length along a unit e at the end of the ray r is seen under |e x r| / |r|^2 of a radian.
    across = Math.min(across, (em * Math.hypot(r[1], r[2]) / d2) * PX_PER_TAN);
    up = Math.min(up, (em * Math.hypot(r[0], r[1]) / d2) * PX_PER_TAN);
  }
  return { across, up };
};
/** Every print of the shut card's three tabs: the tags, and each tile's figures at the sizes the drawer gives that tile. */
const printsOf = (pose: CardPose): { name: string; across: number; up: number }[] =>
  SHOP_CATEGORIES.flatMap((category) =>
    boxesOf(category).flatMap((b) =>
      b.tileId === undefined
        ? [{ name: b.name, ...seenPx(pose, b.uv, TAG_TYPE_OF_WIDTH) }]
        : figuresOf(b.tileId).map((f) => ({ name: `${b.name}, ${f.what}`, ...seenPx(pose, b.uv, f.typeOfWidth) })),
    ),
  );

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
    expect([pose.p[0], pose.p[2]]).toEqual([0, 0.281]);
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

  // Was NOT MET with the card at [0.055, 0.29]: the right hand lay over the first tab's sixth tile (by the skin 1,287
  // of its 3,093 pixels; by the bones 11.0 mm under the middle finger's end). The card moved (B1749); the hand did not.
  it("no box of the lying card is under the right hand at the hands' rest: none by its skin as measured, none by its bones", () => {
    const { pose } = lyingCard();
    expect(hiddenBySkin(REST_RIGHT_SKIN)).toEqual([]);
    expect(hiddenBy(pose, "right", restOf("right"), 0)).toEqual([]);
  });

  // The measure is the kit's reading test: pixels of a still from the seat at `captions.readingPixelsPerDegree`
  // (25) pixels per degree. No bar has been set for the buy card where it lies; this row says what the print is
  // there and holds the move to it. It reads the type's size as drawn (the font's em), which is more than a
  // capital's height. Each tile's figures are taken at the sizes the drawer gives that tile (`figuresOf`). For
  // scale: a caption's text is `captions.textHeightDegrees` (1.4) degrees high, 35 of these pixels.
  //
  // NOT MET where the card now lies, [0.000, 0.281] (the table's 051005be): against the place this row holds the
  // card to, [0.055, 0.29], the move took 1.96 in 100 across of one print (the beer's tile) and 2.40 in 100 up of
  // another, and the least print up the card went from 6.25 px to 6.13. What a print loses by a move is the same
  // for every size of type in its box, so the sizes the row takes do not turn it: it was red with a struck price
  // at 0.88 on every tile and is red with the drawer's sizes. Both limits stay (the lead's B2147, 5 and B2235, 2);
  // the place the row holds the card to follows the card's next move (B2235, 3). The row is left red until then.
  it("the lying card's print from the seat, in pixels of a reading-test frame (25 to a degree): the least print of the card is within 1 in 1,000 of what it was where the card lay before the move, and no print lost more than 1 in 100", () => {
    const { pose } = lyingCard();
    const before: CardPose = { ...pose, p: [0.055, pose.p[1], 0.29] };
    const now = printsOf(pose);
    const was = printsOf(before);
    // nine tags; of the eighteen tiles, ten carry a price alone and eight a struck price and the pen's
    expect(now.length).toBe(9 + 10 + 8 * 2);
    expect(now.filter((p) => p.name.endsWith(", struck price")).length).toBe(8);
    const least = (list: typeof now, key: "across" | "up") => list.reduce((a, b) => (b[key] < a[key] ? b : a));
    for (const key of ["across", "up"] as const) {
      expect(least(now, key)[key], `the least print ${key} the card`).toBeGreaterThanOrEqual(least(was, key)[key] * 0.999);
      const lost = now.map((p, i) => ({ name: p.name, share: 1 - p[key] / was[i][key] })).reduce((a, b) => (b.share > a.share ? b : a));
      expect(lost.share, `${lost.name}: the share of its size ${key} the card lost by the move`).toBeLessThanOrEqual(0.01);
    }
    // MEASURED here (arithmetic on the card's place and the type as drawn; no picture): the least type on the card
    // is a plain price's, 10.60 px across and 6.13 px up (0.42 and 0.25 of a degree); a tag's type 6.40 px up.
    // Before the move 10.49 and 6.25. With a struck price at 0.88 of a price on every tile, as this row took it
    // until Dec 7, 2026, the four numbers were 9.39 and 5.50, 9.23 and 5.50.
    expect([least(now, "across").across.toFixed(2), least(now, "up").up.toFixed(2)]).toEqual(["10.60", "6.13"]);
    expect([least(was, "across").across.toFixed(2), least(was, "up").up.toFixed(2)]).toEqual(["10.49", "6.25"]);
    const said = (list: typeof now) => (["across", "up"] as const).map((key) => { const p = least(list, key); return `${key} ${p[key].toFixed(2)} px (${p.name})`; }).join("; ");
    const lostMost = (key: "across" | "up") => now.map((p, i) => ({ name: p.name, share: 1 - p[key] / was[i][key] })).reduce((a, b) => (b.share > a.share ? b : a));
    console.log(`MEASURED the lying card's print from the seat (type size as drawn, px of a reading-test frame at ${config.captions.readingPixelsPerDegree} to a degree): least where it lies ${said(now)}; least where it lay before ${said(was)}; the most one print lost: across ${(lostMost("across").share * 100).toFixed(2)} in 100 (${lostMost("across").name}), up ${(lostMost("up").share * 100).toFixed(2)} in 100 (${lostMost("up").name}); a tag's type least ${Math.min(...now.filter((p) => p.name.includes(": tag ")).map((p) => p.up)).toFixed(2)} px up, a price's ${Math.min(...now.filter((p) => p.name.endsWith(", price")).map((p) => p.up)).toFixed(2)} px up`);
  });

  // The buy card is read in the hand (B1792, 5): the preset shop.card.held has the left hand take the card up and
  // hold it to the eyes. The same measure as the row above, on the card as that hold leaves it. No bar is set here
  // either: the kit's reading test is a fresh reviewer's on stills at this size (pipeline/look/bench/shop_pass62).
  it("the card in the hand's print from the eyes, in pixels of a reading-test frame (25 to a degree): the held card stands within 0.5 m of the eyes and its least print is more than the lying card's, across and up", () => {
    const night = startNight({ preset: "shop.card.held" });
    for (let i = 0; i < 330; i++) night.engine.step(1);
    const pose = cardPoseOfWorld(night.engine.world)!;
    expect([pose.how, pose.heldBy, pose.scale]).toEqual(["held", "left", 1]);
    const eye = cardLocal(pose, EYES);
    const from = Math.hypot(eye[0], eye[1], eye[2]);
    expect(from).toBeLessThanOrEqual(0.5);
    const held = printsOf(pose);
    const lying = printsOf(lyingCard().pose);
    const least = (list: typeof held, key: "across" | "up", what: string) => list.filter((p) => (what === "tag" ? p.name.includes(": tag ") : p.name.endsWith(what))).reduce((a, b) => (b[key] < a[key] ? b : a))[key];
    const all = (list: typeof held, key: "across" | "up") => list.reduce((a, b) => (b[key] < a[key] ? b : a))[key];
    for (const key of ["across", "up"] as const) expect(all(held, key), `the least print ${key} the held card`).toBeGreaterThan(all(lying, key));
    const read = (["tag", ", price", ", struck price", ", pen's price"] as const).map((what) => [least(held, "across", what).toFixed(1), least(held, "up", what).toFixed(1)]);
    console.log(`MEASURED the held card's print from the eyes (type size as drawn, px at ${config.captions.readingPixelsPerDegree} to a degree; the card ${from.toFixed(4)} m from the eyes, the eyes at [${eye.map((v) => v.toFixed(3)).join(", ")}] in the card's frame): a tag's type across ${read[0][0]}, up ${read[0][1]}; a price's ${read[1][0]}, ${read[1][1]}; a struck price's ${read[2][0]}, ${read[2][1]}; the pen's price's ${read[3][0]}, ${read[3][1]}. A caption's text is ${(config.captions.textHeightDegrees * config.captions.readingPixelsPerDegree).toFixed(0)}.`);
    // MEASURED (arithmetic on the card's place in the hold and the type as drawn; least over each box's corners):
    // a tag's type 18.7 px across and 18.9 up, a price's 17.1 and 17.1, a struck price's 23.9 and 24.0 and the
    // pen's price's 24.9 and 24.9 on the eight tiles that carry the two (15.0 and 15.1 for a struck price when
    // this file took it at 0.88 of a price on every tile, until Dec 7, 2026).
    expect(read).toEqual([["18.7", "18.9"], ["17.1", "17.1"], ["23.9", "24.0"], ["24.9", "24.9"]]);
  });
});
