// The ui system (src/core/CONTRACT.md, sections A and C): the one writer of world.ui. Each tick it
// reads the talk, the hands and the game and writes which captions show and where they hang, whether
// the help is open, the name of the player's hand, and which screen the page is on.
// init and step run with no browser; the drawing is in words3d.ts, loaded only by build.
import { copy } from "../copy";
import { readingFocusTarget, stepReadingFocus, type FocusRamp } from "../capture/focus";
import type { ManName } from "../game/events";
import { clockNumbers, look, type ShowcaseConfig } from "../core/config";
import type { Caption, Ctx, FrameInfo, Inputs, Quat, Stage, System, Vec3, World } from "../core/world";
import { armAim, SLEEVE, xrArmPose } from "../hands/sleeve";
import { add, dot, len, norm, scale, sub, toLocal, toRoom } from "../hands/math";
import { restPose } from "../hands/poses";
import { watchSeat, watchWrist } from "../hands/watch-seat";
import { CHARACTERS, headBox, manPose } from "../scenes/sal/puppet/api";
type ManPose = ReturnType<typeof manPose>;
import { cardIdOf, pathAt, pathEnd, rowCardPose, startPath } from "../scenes/table/cards";
import { KINDS } from "../scenes/table/kinds";
import { captionParts, type CaptionPart } from "../talk/captions";
import { LINE } from "../talk/data";
import { capPxFor, captionSize, handNameSize } from "./cards";
import { boxOfPlacement, capMetresFor, eyesView, eyesViewInto, inside, overlaps, placeCaption, plateHiddenByTableOrRail, rectOfBox, rectOfPlacement, stillGood, stillInView, turn, turnedTo, viewRect, warmupPlacer, type Box, type Placement, type PlacerInput, type Rect, type SeatView } from "./placer";
import { helpFoldTicks, helpRectForView } from "./help";
import { ui } from "./tuning";

export const PRESS_HELP = "watch.help";
/** The names the hands' watch gives the two press-and-hold items (src/hands/system.ts), and the ui's names for them. */
const HELD: Record<string, "setSeat" | "leave"> = { seat: "setSeat", leave: "leave" };

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/**
 * The box no caption may cover: a man's head, his hair and what he has in his mouth, where his pose
 * puts them at the world's tick (the men's own answer, src/scenes/sal/puppet/api.ts). The ui's step
 * asks it of the tick that is drawn, one on from the tick being stepped.
 */
export const faceBox = (world: Readonly<World>, man: ManName, c: ShowcaseConfig): Box => headBox(world, man, c);

interface HeadBoxOffset {
  minDx: number; minDy: number; minDz: number;
  maxDx: number; maxDy: number; maxDz: number;
}

/**
 * Exact `headBox` from an already-computed `ManPose` without calling `manPose` a second time.
 * `headBox(world, man, c)` is a pure translation of `p.head`, so we compute the constant delta once per `(world, man)`.
 */
const headBoxFromPose = (
  cache: WorldUiCache | undefined,
  world: Readonly<World>,
  man: ManName,
  p: ManPose,
  c: ShowcaseConfig,
): Box => {
  if (!cache) return headBox(world, man, c);
  let off = cache.headBoxOffsets.get(man);
  if (!off) {
    const hb = headBox(world, man, c);
    off = {
      minDx: hb.min[0] - p.head[0],
      minDy: hb.min[1] - p.head[1],
      minDz: hb.min[2] - p.head[2],
      maxDx: hb.max[0] - p.head[0],
      maxDy: hb.max[1] - p.head[1],
      maxDz: hb.max[2] - p.head[2],
    };
    cache.headBoxOffsets.set(man, off);
  }
  return {
    min: [p.head[0] + off.minDx, p.head[1] + off.minDy, p.head[2] + off.minDz],
    max: [p.head[0] + off.maxDx, p.head[1] + off.maxDy, p.head[2] + off.maxDz],
  };
};

/** Extract both face boxes and hand/fan obstacle boxes from a single `manPose` pass per man (3 poses total instead of 9). */
const menFacesAndObstacles = (
  world: Readonly<World>,
  c: ShowcaseConfig,
  precomputedFaces?: Box[],
  cache?: WorldUiCache,
): { faces: Box[]; menHands: Box[]; obstacles: Box[]; tableObstacles: Box[]; poses: ManPose[] } => {
  const faces: Box[] = precomputedFaces ? precomputedFaces.slice() : [];
  const menHands: Box[] = [];
  const obstacles: Box[] = [];
  const tableObstacles: Box[] = [];
  const poses: ManPose[] = [];
  for (let mi = 0; mi < MEN.length; mi++) {
    const man = MEN[mi];
    const p = manPose(world, man, c);
    poses.push(p);
    if (!precomputedFaces) {
      const hb = headBoxFromPose(cache, world, man, p, c);
      faces.push({
        min: [hb.min[0], hb.min[1] - 0.008, hb.min[2]],
        max: [hb.max[0], hb.max[1] + 0.008, hb.max[2]],
      });
    }
    const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
    const handRad = limb * 1.2;
    const hands: [Vec3, string | null][] = [
      [p.handL, p.holdsL],
      [p.handR, p.holdsR],
    ];
    for (const [hp, holds] of hands) {
      const holdingCards = holds === "cards" || holds === "card";
      const r = Math.max(handRad, holdingCards ? 0.075 : 0.055);
      const topExtra = holdingCards ? 0.07 : 0;
      const box: Box = {
        min: [hp[0] - r, hp[1] - r, hp[2] - r],
        max: [hp[0] + r, hp[1] + r + topExtra, hp[2] + r],
      };
      obstacles.push(box);
      menHands.push(box);
    }
  }
  for (const thing of world.things.list) {
    if (thing.where === "away") continue;
    const spot = thing.data.spot;
    if (thing.kind === "card") {
      if (thing.owner === "You") continue;
      if (spot !== "fan" && thing.where !== "hand" && thing.where !== "man") continue;
      const pad = 0.055;
      obstacles.push({
        min: [thing.p[0] - pad, thing.p[1] - pad, thing.p[2] - pad],
        max: [thing.p[0] + pad, thing.p[1] + pad, thing.p[2] + pad],
      });
      continue;
    }
    if (thing.where !== "table") continue;
    // B420 (2): keep captions clear of the lying ranking card, pot stacks/bills/rolls, and served order items in orderLandings.
    const isRankingCard = thing.kind === "ranking_card";
    const isPotMoney =
      (thing.kind === "stack" || thing.kind === "bill" || thing.kind === "roll") &&
      (spot === "pot" || thing.owner === "pot" || Math.hypot(thing.p[0], thing.p[2]) < 0.28);
    const inOrderLanding =
      thing.p[0] >= -0.51 && thing.p[0] <= 0.51 && thing.p[2] >= -0.101 && thing.p[2] <= 0.29;
    const isServedOrder =
      thing.kind === "house_card" ||
      thing.data.order != null ||
      thing.data.served != null ||
      (inOrderLanding && thing.kind !== "stack" && thing.kind !== "bill" && thing.kind !== "roll");
    if (!isRankingCard && !isPotMoney && !isServedOrder) continue;
    const sz = KINDS[thing.kind]?.size ?? [0.08, 0.08, 0.08];
    const hx = Math.max(0.025, sz[0] * 0.5 + 0.008);
    const hy = Math.max(0.012, sz[1] * 0.5 + 0.008);
    const hz = Math.max(0.025, sz[2] * 0.5 + 0.008);
    tableObstacles.push({
      min: [thing.p[0] - hx, thing.p[1] - hy, thing.p[2] - hz],
      max: [thing.p[0] + hx, thing.p[1] + hy, thing.p[2] + hz],
    });
  }
  return { faces, menHands, obstacles, tableObstacles, poses };
};

/** Boxes around every man's two hands and every man's held card/fan (B401 1d, Fault 5). */
export const menHandsAndFansBoxes = (world: Readonly<World>, c: ShowcaseConfig): Box[] => menFacesAndObstacles(world, c).obstacles;

/** B1659 (3)(a): Trial E caption type scale (0.8x of today's 1.4 deg = 1.12 deg floor >= 1.0 deg). */
export const TRIAL_E_TEXT_SCALE = 0.8;

/**
 * THE HOUSE CARD IN HIS HAND, AS IT STANDS (the lead's B8370, Dec 16, 2026: "Sal's caption obscures the held house
 * card while purchasing"). The box kept clear for a held thing was the kind's LYING size about its middle, with no
 * turn: for the house card 0.19 x 0.001 x 0.125 m, so a card turned up to his eyes was kept as a strip 4 cm tall.
 * MEASURED on b36a6909d by the mouse's own way to buy (tests/ui.caption-housecard.test.ts): 21.7 percent of the
 * read card's picture lay outside every kept box, 46.4 at the most. This is the same box (the same 0.015 m pad and
 * the same least halves) turned as the card is turned, and the box about that: with no turn, the same numbers.
 */
export const heldHouseCardBox = (thing: { kind: string; p: Vec3; q?: Quat }): Box => {
  const sz = KINDS[thing.kind]?.size ?? [0.07, 0.07, 0.07];
  const h: Vec3 = [Math.max(0.03, sz[0] * 0.5 + 0.015), Math.max(0.02, sz[1] * 0.5 + 0.015), Math.max(0.03, sz[2] * 0.5 + 0.015)];
  const q = thing.q;
  const n = q ? Math.hypot(q[0], q[1], q[2], q[3]) : 0;
  let ex = h[0], ey = h[1], ez = h[2];
  if (q && Number.isFinite(n) && n > 1e-9 && (q[0] !== 0 || q[1] !== 0 || q[2] !== 0)) {
    const u: Quat = [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
    const ax = turn([h[0], 0, 0], u);
    const ay = turn([0, h[1], 0], u);
    const az = turn([0, 0, h[2]], u);
    ex = Math.abs(ax[0]) + Math.abs(ay[0]) + Math.abs(az[0]);
    ey = Math.abs(ax[1]) + Math.abs(ay[1]) + Math.abs(az[1]);
    ez = Math.abs(ax[2]) + Math.abs(ay[2]) + Math.abs(az[2]);
  }
  return { min: [thing.p[0] - ex, thing.p[1] - ey, thing.p[2] - ez], max: [thing.p[0] + ex, thing.p[1] + ey, thing.p[2] + ez] };
};
/**
 * The house card's box while a hand holds it (heldHouseCardBox), or null: no array is made when no hand holds a thing.
 * `kind`: the same for another card that is read in the hand (B8405: the worn card of hands, "ranking_card").
 */
export const heldMenuBox = (world: Readonly<World>, kind = "house_card"): Box | null => {
  const l = world.hands?.left?.holds ?? null;
  const r = world.hands?.right?.holds ?? null;
  if (l === null && r === null) return null;
  const list = world.things?.list;
  if (!list) return null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (t.kind === kind && (t.id === l || t.id === r)) return heldHouseCardBox(t);
  }
  return null;
};
/** A plate that hangs is not moved off the held house card before it has hung this many ticks (B1418 (3): a plate stays put 30 ticks). */
export const MENU_REHANG_MIN_TICKS = 30;
/**
 * B8442: a plate that hangs is not moved off a face it has come to lie on (the player turned his head, or a man moved as
 * the read ahead at its hanging did not know) before it has hung this many ticks: the same 30, so no plate moves twice in them.
 */
export const FACE_REHANG_MIN_TICKS = 30;
/**
 * B8442: a plate that lies on a face is first moved the least way off it, up, down or to a side, to stand this many degrees
 * clear of the face, when that is no more than FACE_NUDGE_MAX_DEGREES and the place is free and wholly in view: it stays where it is read.
 * Only when no such place is free is it hung anew by the placer (which may hang it far off: MEASURED, hand.pot seed 1987,
 * 60 degrees). Hung just clear, with no room, the turn of the head that brought it on brings it on again (MEASURED,
 * hand.showdown seed 9, a head turned 20 degrees: 5 moves of 0.4 degrees and 162 ticks on a face).
 */
export const FACE_NUDGE_CLEAR_DEGREES = 1;
export const FACE_NUDGE_MAX_DEGREES = 4;
/**
 * B8442: the head stays when it has turned less than 0.05 degrees a tick (3 degrees a second) for this many ticks. A plate
 * that lies on a face within FACE_NUDGE_MAX_DEGREES of the view's edge is not moved off it until then.
 */
export const FACE_EDGE_STILL_TICKS = 10;
const HEAD_STILL_DOT = Math.cos((0.025 * Math.PI) / 180);
const FACE_NEAR_M = 0.02;
const _plateRect = [0, 0, 0, 0];
const _faceRect = [0, 0, 0, 0];
/** rectOfBox (src/ui/placer.ts) for a box given as six numbers, into `out` (x0, y0, x1, y1), with no object made: false when it is behind the eyes. */
const rectOfNumbersInto = (
  view: { eye: Vec3; q: Quat },
  minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number,
  out: number[],
): boolean => {
  const qx = -view.q[0], qy = -view.q[1], qz = -view.q[2], qw = view.q[3];
  const xx = qx * qx, yy = qy * qy, zz = qz * qz;
  const xy = qx * qy, xz = qx * qz, yz = qy * qz;
  const wx = qw * qx, wy = qw * qy, wz = qw * qz;
  const r00 = 1 - 2 * (yy + zz), r01 = 2 * (xy - wz), r02 = 2 * (xz + wy);
  const r10 = 2 * (xy + wz), r11 = 1 - 2 * (xx + zz), r12 = 2 * (yz - wx);
  const r20 = 2 * (xz - wy), r21 = 2 * (yz + wx), r22 = 1 - 2 * (xx + yy);
  const ex = view.eye[0], ey = view.eye[1], ez = view.eye[2];
  let any = false;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    const dx = ((i & 1) === 0 ? minX : maxX) - ex;
    const dy = ((i & 2) === 0 ? minY : maxY) - ey;
    const dz = ((i & 4) === 0 ? minZ : maxZ) - ez;
    const sx = r00 * dx + r01 * dy + r02 * dz;
    const sy = r10 * dx + r11 * dy + r12 * dz;
    const sz = -(r20 * dx + r21 * dy + r22 * dz);
    if (sz > FACE_NEAR_M) any = true;
    const z = sz > FACE_NEAR_M ? sz : FACE_NEAR_M;
    const px = sx / z;
    const py = sy / z;
    if (px < x0) x0 = px;
    if (px > x1) x1 = px;
    if (py < y0) y0 = py;
    if (py > y1) y1 = py;
  }
  out[0] = x0;
  out[1] = y0;
  out[2] = x1;
  out[3] = y1;
  return any;
};
/**
 * Does the plate hung at `place` share any of the view with one of the boxes in `boxes` (six numbers each: min x y z, max x y z)?
 * The plate's rectangle is rectOfPlacement(view, place), its four corners as they are seen, and a box's is rectOfBox(view, box)
 * (src/ui/placer.ts), to the number, with no object made (B1997 (2): a tick on which the plates stay makes none). False when a
 * corner of the plate is behind the eyes.
 */
export const plateOnBoxNumbers = (
  view: { eye: Vec3; q: Quat },
  place: { p: Vec3; q: Quat; widthM: number; heightM: number },
  boxes: readonly number[],
): boolean => {
  const pqx = place.q[0], pqy = place.q[1], pqz = place.q[2], pqw = place.q[3];
  const hw = place.widthM * 0.5;
  const hh = place.heightM * 0.5;
  // the plate's right and up, turned by its q, by half its width and height
  const hwx = (1 - 2 * (pqy * pqy + pqz * pqz)) * hw, hwy = 2 * (pqx * pqy + pqw * pqz) * hw, hwz = 2 * (pqx * pqz - pqw * pqy) * hw;
  const hhx = 2 * (pqx * pqy - pqw * pqz) * hh, hhy = (1 - 2 * (pqx * pqx + pqz * pqz)) * hh, hhz = 2 * (pqy * pqz + pqw * pqx) * hh;
  const qx = -view.q[0], qy = -view.q[1], qz = -view.q[2], qw = view.q[3];
  const xx = qx * qx, yy = qy * qy, zz = qz * qz;
  const xy = qx * qy, xz = qx * qz, yz = qy * qz;
  const wx = qw * qx, wy = qw * qy, wz = qw * qz;
  const r00 = 1 - 2 * (yy + zz), r01 = 2 * (xy - wz), r02 = 2 * (xz + wy);
  const r10 = 2 * (xy + wz), r11 = 1 - 2 * (xx + zz), r12 = 2 * (yz - wx);
  const r20 = 2 * (xz - wy), r21 = 2 * (yz + wx), r22 = 1 - 2 * (xx + yy);
  const cx = place.p[0] - view.eye[0], cy = place.p[1] - view.eye[1], cz = place.p[2] - view.eye[2];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 4; i++) {
    const sw = (i & 1) === 0 ? 1 : -1;
    const sh = (i & 2) === 0 ? 1 : -1;
    const dx = cx + sw * hwx + sh * hhx;
    const dy = cy + sw * hwy + sh * hhy;
    const dz = cz + sw * hwz + sh * hhz;
    const sz = -(r20 * dx + r21 * dy + r22 * dz);
    if (sz <= FACE_NEAR_M) return false;
    const px = (r00 * dx + r01 * dy + r02 * dz) / sz;
    const py = (r10 * dx + r11 * dy + r12 * dz) / sz;
    if (px < x0) x0 = px;
    if (px > x1) x1 = px;
    if (py < y0) y0 = py;
    if (py > y1) y1 = py;
  }
  _plateRect[0] = x0;
  _plateRect[1] = y0;
  _plateRect[2] = x1;
  _plateRect[3] = y1;
  for (let o = 0; o + 5 < boxes.length; o += 6) {
    if (!rectOfNumbersInto(view, boxes[o], boxes[o + 1], boxes[o + 2], boxes[o + 3], boxes[o + 4], boxes[o + 5], _faceRect)) continue;
    if (_plateRect[0] < _faceRect[2] && _plateRect[2] > _faceRect[0] && _plateRect[1] < _faceRect[3] && _plateRect[3] > _faceRect[1]) return true;
  }
  return false;
};

/**
 * B1659 (3)(b)-(c) Trial E: partition player hands/watch/reached things into exact priority tiers
 * (NO sleeves, rail, felt, or player bills):
 * - Tier 1 (`cardsHandObstacles`): bare hand holding the player's cards.
 * - Tier 2 (`reachObstacles`): reaching or pressing bare hand + its target thing (held item, sliding item, watch when up/touched, or nearest table thing within 0.22 m).
 * - Tier 4 (`restObstacles`): player's bare hand(s) at rest + watch at rest.
 */
export const trialEPlayerObstacles = (
  world: Readonly<World>,
  c: ShowcaseConfig,
): { cardsHandObstacles: Box[]; reachObstacles: Box[]; restObstacles: Box[]; activeSig: string } => {
  const cardsHandObstacles: Box[] = [];
  const reachObstacles: Box[] = [];
  const restObstacles: Box[] = [];
  const bareHandBoxes = (p: Vec3, q: Quat, r = 0.055): Box[] => {
    const fwd = turn([0, 0, -0.09], q);
    const palm: Vec3 = [p[0] + fwd[0], p[1] + fwd[1], p[2] + fwd[2]];
    return [
      { min: [p[0] - r, p[1] - r, p[2] - r], max: [p[0] + r, p[1] + r, p[2] + r] },
      { min: [palm[0] - r, palm[1] - r, palm[2] - r], max: [palm[0] + r, palm[1] + r, palm[2] + r] },
    ];
  };
  const thingBox = (thing: { kind: string; p: Vec3 }): Box => {
    const sz = KINDS[thing.kind]?.size ?? [0.07, 0.07, 0.07];
    const hx = Math.max(0.03, sz[0] * 0.5 + 0.015);
    const hy = Math.max(0.02, sz[1] * 0.5 + 0.015);
    const hz = Math.max(0.03, sz[2] * 0.5 + 0.015);
    return {
      min: [thing.p[0] - hx, thing.p[1] - hy, thing.p[2] - hz],
      max: [thing.p[0] + hx, thing.p[1] + hy, thing.p[2] + hz],
    };
  };
  const watchActive = Boolean(world.hands.more?.watch?.up || world.hands.more?.watch?.touching != null);
  const playerHandCards = world.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where === "hand");
  if (playerHandCards.length > 0) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < playerHandCards.length; i++) {
      const p = playerHandCards[i].p;
      const pad = 0.055;
      if (p[0] - pad < x0) x0 = p[0] - pad;
      if (p[1] - pad < y0) y0 = p[1] - pad;
      if (p[2] - pad < z0) z0 = p[2] - pad;
      if (p[0] + pad > x1) x1 = p[0] + pad;
      if (p[1] + pad > y1) y1 = p[1] + pad;
      if (p[2] + pad > z1) z1 = p[2] + pad;
    }
    cardsHandObstacles.push({ min: [x0, y0, z0], max: [x1, y1, z1] });
  }
  let activeSig = watchActive ? "w1" : "w0";
  for (const side of ["left", "right"] as const) {
    const h = world.hands[side];
    if (!h?.wrist) continue;
    const wp = h.wrist.p;
    const wq = h.wrist.q;
    const heldThing = h.holds ? world.things.list.find((t) => t.id === h.holds) ?? null : null;
    const holdsCard =
      heldThing?.kind === "card" ||
      playerHandCards.some((card) => Math.hypot(card.p[0] - wp[0], card.p[1] - wp[1], card.p[2] - wp[2]) < 0.20);
    if (holdsCard) {
      cardsHandObstacles.push(...bareHandBoxes(wp, wq));
      activeSig += `|${side}:c:${Math.round(wp[0] * 50)},${Math.round(wp[1] * 50)}`;
      continue;
    }
    const rp = restPose(side, c).p;
    const distFromRest = Math.hypot(wp[0] - rp[0], wp[1] - rp[1], wp[2] - rp[2]);
    const more = world.hands.more?.[side];
    const isReaching =
      heldThing !== null ||
      more?.slide != null ||
      distFromRest > 0.045 ||
      (side === "left" && watchActive) ||
      (side === "right" && world.hands.more?.watch?.touching != null);
    if (isReaching) {
      reachObstacles.push(...bareHandBoxes(wp, wq));
      activeSig += `|${side}:r:${Math.round(wp[0] * 50)},${Math.round(wp[1] * 50)}`;
      if (heldThing) {
        reachObstacles.push(heldThing.kind === "house_card" || heldThing.kind === "ranking_card" ? heldHouseCardBox(heldThing) : thingBox(heldThing));
      } else if (more?.slide?.id) {
        const sliding = world.things.list.find((t) => t.id === more.slide!.id);
        if (sliding) reachObstacles.push(thingBox(sliding));
      } else if (side === "left" && watchActive) {
        const ws = watchSeat(watchWrist(world, c), c).p;
        reachObstacles.push({
          min: [ws[0] - 0.03, ws[1] - 0.03, ws[2] - 0.03],
          max: [ws[0] + 0.03, ws[1] + 0.03, ws[2] + 0.03],
        });
      } else if (!watchActive) {
        // Reaching empty: protect the nearest table thing within 0.22 m of the fingertips.
        const fwd = turn([0, 0, -0.11], wq);
        const tip: Vec3 = [wp[0] + fwd[0], wp[1] + fwd[1], wp[2] + fwd[2]];
        let bestDist = 0.22;
        let bestThing: { kind: string; p: Vec3 } | null = null;
        for (const t of world.things.list) {
          if (t.where !== "table") continue;
          const d = Math.hypot(t.p[0] - tip[0], t.p[1] - tip[1], t.p[2] - tip[2]);
          if (d < bestDist) {
            bestDist = d;
            bestThing = t;
          }
        }
        if (bestThing) reachObstacles.push(thingBox(bestThing));
      }
    } else {
      restObstacles.push(...bareHandBoxes(wp, wq));
      if (side === "left") {
        const ws = watchSeat(watchWrist(world, c), c).p;
        restObstacles.push({
          min: [ws[0] - 0.025, ws[1] - 0.025, ws[2] - 0.025],
          max: [ws[0] + 0.025, ws[1] + 0.025, ws[2] + 0.025],
        });
      }
    }
  }
  return { cardsHandObstacles, reachObstacles, restObstacles, activeSig };
};

/** Boxes around the player's own left & right hands (wrist, palm/fingers, forearm and upper sleeve to SLEEVE.endM) and any player-held card (B555 4c, B1255 2, B1309 4). */
export const playerHandObstacles = (
  world: Readonly<World>,
  r = 0.065,
  wristOnly = false,
  c?: ShowcaseConfig,
): Box[] => {
  const out: Box[] = [];
  for (const side of ["left", "right"] as const) {
    const h = world.hands[side];
    if (!h?.wrist) continue;
    const wp = h.wrist.p;
    const pts: Vec3[] = [wp];
    if (!wristOnly) {
      const fwd = turn([0, 0, -0.09], h.wrist.q);
      pts.push([wp[0] + fwd[0], wp[1] + fwd[1], wp[2] + fwd[2]]);
    }
    for (const pt of pts) {
      out.push({
        min: [pt[0] - r, pt[1] - r, pt[2] - r],
        max: [pt[0] + r, pt[1] + r, pt[2] + r],
      });
    }
    if (!wristOnly) {
      // armAim returns forearm/upper poses in hand-local frame; transform the sleeve's own cross-section
      // (SLEEVE.endHalfWideM x SLEEVE.endHalfDeepM) through wrist.q into room space out to SLEEVE.endM (0.52 m).
      const aim = armAim(side, xrArmPose(world, h.wrist, c), c);
      const pushRing = (pose: { p: Vec3; q: Quat }, z: number, hw: number, hd: number) => {
        let x0 = Infinity, y0 = Infinity, z0 = Infinity;
        let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
        for (const [lx, ly] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]] as const) {
          const inHand = turn([lx, ly, z], pose.q);
          const inRoom = turn([inHand[0] + pose.p[0], inHand[1] + pose.p[1], inHand[2] + pose.p[2]], h.wrist.q);
          const wx = inRoom[0] + wp[0], wy = inRoom[1] + wp[1], wz = inRoom[2] + wp[2];
          if (wx < x0) x0 = wx; if (wx > x1) x1 = wx;
          if (wy < y0) y0 = wy; if (wy > y1) y1 = wy;
          if (wz < z0) z0 = wz; if (wz > z1) z1 = wz;
        }
        out.push({ min: [x0, y0, z0], max: [x1, y1, z1] });
      };
      for (const z of [SLEEVE.forearmM * 0.35, SLEEVE.forearmM * 0.7, SLEEVE.forearmM]) {
        pushRing(aim.forearm, z, SLEEVE.endHalfWideM, SLEEVE.endHalfDeepM);
      }
      const upperLen = SLEEVE.endM - SLEEVE.forearmM;
      for (const z of [SLEEVE.forearmM + upperLen * 0.35, SLEEVE.forearmM + upperLen * 0.7, SLEEVE.endM]) {
        pushRing(aim.upper, z, SLEEVE.endHalfWideM, SLEEVE.endHalfDeepM);
      }
    }
  }
  for (const thing of world.things.list) {
    if (thing.where !== "hand") continue;
    const pad = 0.065;
    out.push({
      min: [thing.p[0] - pad, thing.p[1] - pad, thing.p[2] - pad],
      max: [thing.p[0] + pad, thing.p[1] + pad, thing.p[2] + pad],
    });
  }
  return out;
};

const cardBounds = (p: Vec3, pad: number = ui.cardPadM): Box => ({
  min: [p[0] - pad, p[1] - pad, p[2] - pad],
  max: [p[0] + pad, p[1] + pad, p[2] + pad],
});

// A line can begin during the ante and still be up when the next five cards
// are dealt. Even before the first one leaves the deck it counts as the
// player's card. Protect that path as well as replacements during a draw.
// On the first lift the other hand is about to be used for the opening
// bet. Don't reserve the pile again after the draw: the player may be
// looking back at the replacement cards rather than reaching for money.
const reserveCardRoutes = (world: Readonly<World>, c: ShowcaseConfig, out: Box[], reach: Box[]): void => {
  const view = world.game.view;
  if (!view) return;
  const firstDeal = view.stage === "ante" || view.stage === "deal";
  if (!firstDeal && !view.seats.You.inHand) return;
  const left = world.hands.left.holds === "fan.You";
  if (left || world.hands.right.holds === "fan.You") {
    const hand = world.hands[left ? "right" : "left"];
    if (view.stage === "draw" && view.turn === "You" && view.seats.You.swapped === null) {
      // Reserve the movement as the free hand comes up to the fan, before
      // it pinches a card. The same words can still be up at the discard.
      const card = world.things.list.find(t => t.kind === "card" && t.owner === "You" && t.data.spot === "loose" && t.where !== "away");
      const wrist = hand.wrist.p;
      const pinching = !hand.holds && wrist[1] > c.seat.tableHeightM + 0.16 && Math.abs(wrist[0]) < 0.20;
      if (card || pinching) {
        // The loose card crosses the line, not the fan. Leave open the
        // angle between the two as it descends toward the discard pile.
        const side = left ? 1 : -1;
        const near = world.hands[left ? "left" : "right"].wrist.p[2] - 0.11;
        const felt = c.seat.tableHeightM;
        out.push(cardBounds([side * 0.08, wrist[1], wrist[2]], 0.065));
        out.push(cardBounds([side * 0.08, felt, 0.08], 0.065));
        if (card) {
          // A second card can join the first. Cover the near corner of
          // their combined box through the turn back toward the fan.
          out.push(cardBounds([side * 0.14, felt + 0.09, near], 0.09));
          out.push(cardBounds([side * 0.12, felt + 0.16, (near + 0.08) / 2], 0.09));
        }
      }
      return;
    }
    if (view.turn !== "You" || view.stage !== "before_draw") return;
    if (hand.holds) {
      // As the betting hand goes out, the other hand brings the fan
      // back toward the middle of the player's field of view.
      const fan = world.hands[left ? "left" : "right"].wrist.p;
      out.push(cardBounds([fan[0] + (left ? 0.14 : -0.14), fan[1] + 0.04, fan[2] - 0.08], 0.09));
    }
    for (const t of world.things.list) {
      if (t.kind !== "stack" || t.owner !== "You" || t.data.spot !== "pile" || (t.where !== "table" && t.id !== hand.holds)) continue;
      if (hand.holds && t.id !== hand.holds) continue;
      reach.push(cardBounds([t.p[0], t.p[1] + 0.06, t.p[2] + 0.07], 0.09));
      if (!hand.holds) continue;
      // The cuff trails the stack by a palm's length on the way to
      // the line. It shouldn't arrive underneath a freshly placed line.
      reach.push(cardBounds([t.p[0], t.p[1] + 0.035, t.p[2] + 0.21], 0.095));
      reach.push(cardBounds([t.p[0] * 0.54, t.p[1] + 0.085, t.p[2] * 0.54 + 0.08], 0.085));
    }
    return;
  }
  if (!firstDeal && (view.stage !== "draw" || view.seats.You.swapped !== null)) return;
  let top: World["things"]["list"][number] | undefined;
  let bottom: World["things"]["list"][number] | undefined;
  for (const t of world.things.list) {
    if (t.kind !== "card" || t.where === "away" || t.data.spot !== "deck") continue;
    if (!top || t.p[1] > top.p[1]) top = t;
    if (!bottom || t.p[1] < bottom.p[1]) bottom = t;
  }
  if (!top) return;
  if (firstDeal && bottom) {
    // The entire deck can be spoken for at once, with staggered releases.
    // Reserve both ends of the pile, not just the arc from its top card.
    out.push(cardBounds(bottom.p), cardBounds(top.p));
  }
  const clock = clockNumbers(c);
  for (let slot = 0; slot < 5; slot++) {
    const row = rowCardPose("You", slot);
    out.push(cardBounds(row.p));
    // Use the table's deal on a private copy. No move, reveal or RNG draw.
    const card = { ...top, data: { ...top.data } };
    startPath(card, [row.p[0], row.p[2]], row.q, 0, clock);
    const end = pathEnd(card);
    for (let at = 0; at < end; at += 4) out.push(cardBounds(pathAt(world.things.list, card, at).p, 0.055));
    out.push(cardBounds(pathAt(world.things.list, card, end).p));
  }
};

const cardsBox = (world: Readonly<World>, side?: "left" | "right"): Box | null => {
  let box: Box | null = null;
  for (const thing of world.things.list) {
    if (thing.kind !== "card" || thing.owner !== "You" || thing.where === "away") continue;
    if (side && (thing.heldBy !== side || thing.data.spot !== "fan")) continue;
    if (!box) box = { min: [...thing.p], max: [...thing.p] };
    for (let i = 0; i < 3; i++) {
      box.min[i] = Math.min(box.min[i], thing.p[i]);
      box.max[i] = Math.max(box.max[i], thing.p[i]);
    }
  }
  if (box) for (let i = 0; i < 3; i++) {
    box.min[i] -= ui.cardPadM;
    box.max[i] += ui.cardPadM;
  }
  return box;
};

/** The box around the player's cards, wherever they are; null when he has none on the table or in his hands. */
export const playerCardsBox = (world: Readonly<World>): Box | null => cardsBox(world);

// The game knows the new five before the dealer even picks up the replacements.
// Record what the player has picked up, not just the number of cards held: a
// returned card is known, a new card in the very same slot is not. Keep this
// in the replayable UI slice rather than a renderer cache or a Help-open flag.
const readHand = (world: World): string | null => {
  const { ui, game } = world;
  const view = game.view;
  const you = view?.seats.You;
  if (!view || !you?.handName || view.nightOver || game.over) {
    delete ui.readCards;
    return null;
  }
  // Layout-only views can supply pre-written lettering without a dealt hand.
  if (!you.cards?.length) return you.handName;
  if (you.cards.length !== 5) return null;
  let read = ui.readCards;
  if (!read || read.night !== view.nightNumber || read.hand !== view.handNumber ||
      game.happenings.some(e => e.kind === "deal_started" || e.kind === "deal_done")) {
    // A tied keys hand can be dealt again without advancing the hand counter.
    read = ui.readCards = { night: view.nightNumber, hand: view.handNumber, ids: [] };
  }
  const ids = read.ids;
  const allRead = () => ids.length >= 5 && you.cards.every(c => ids.includes(cardIdOf(c)));
  if (allRead()) return you.handName;
  for (const t of world.things.list) {
    if (t.kind !== "card" || t.owner !== "You" || t.data.seat !== "You" || t.data.path) continue;
    // The table's faceUp flag is false for a fan turned towards its holder.
    const lifted = t.where === "hand" && t.heldBy && (t.data.spot === "fan" || t.data.spot === "loose");
    const shown = t.where === "table" && t.data.spot === "row" && t.data.faceUp === true;
    if ((lifted || shown) && !ids.includes(t.id) && you.cards.some(c => cardIdOf(c) === t.id)) ids.push(t.id);
  }
  return allRead() ? you.handName : null;
};

type HandPlate = Pick<Placement, "p" | "q" | "widthM" | "heightM"> & { singleLine?: boolean };

// The padded obstacle for speech is intentionally much bigger than the cards.
// Project the actual eight corners of each tilted card to find the lower edge
// of the fan. Don't move the anchor when the free hand carries a loose card.
const raisedName = (world: Readonly<World>, c: ShowcaseConfig, name: string, side: "left" | "right"): HandPlate | null => {
  const v = eyesView(world.hands.head, c, world.ui.handField);
  const head = { p: v.eye, q: v.q };
  const [w, h, d] = KINDS.card.size;
  const fan = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  let near = Infinity;
  for (const t of world.things.list) {
    if (t.kind !== "card" || t.owner !== "You" || t.where !== "hand" || t.heldBy !== side || t.data.spot !== "fan") continue;
    for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) {
      const point = toLocal(head, toRoom(t, [i * w, j * h, k * d]));
      if (-point[2] <= (v.minDepthM ?? 0.02)) continue;
      const x = -point[0] / point[2], y = -point[1] / point[2];
      fan.x0 = Math.min(fan.x0, x); fan.x1 = Math.max(fan.x1, x);
      fan.y0 = Math.min(fan.y0, y); fan.y1 = Math.max(fan.y1, y);
      near = Math.min(near, len(point));
    }
  }
  const frame = viewRect(v);
  if (!Number.isFinite(near) || !overlaps(fan, frame)) return null;
  // The page can crop the sides of the preview in a narrow window. In XR
  // leave room for the lateral shift of the near label in the two eyes.
  const distance = Math.max(0.36, near - 0.025);
  const limit = v.minDepthM ? frame.x1 - 0.035 / (v.minDepthM + 0.001) : Math.min(frame.x1, frame.y1);
  const safe = { ...frame, x0: -limit, x1: limit };
  const gap = 0.014;
  const centre = (fan.x0 + fan.x1) / 2;
  const layout = (singleLine: boolean, above: boolean): HandPlate | null => {
    const a = handNameSize(name, capPxFor("rough", c), singleLine);
    const b = handNameSize(name, capPxFor("film", c), singleLine);
    const width = Math.max(a.widthCaps, b.widthCaps);
    const height = Math.max(a.heightCaps, b.heightCaps);
    const cap = capMetresFor(width, height, distance, c.captions.textHeightDegrees);
    const widthM = width * cap, heightM = height * cap;
    const edge = above ? fan.y1 + gap : fan.y0 - gap;
    let x = Math.min(limit, Math.max(-limit, centre));
    let y = edge + (above ? 1 : -1) * heightM / (2 * distance);
    // The face is perpendicular to the line of sight, not the image plane.
    // Fit the projected edges, not the unprojected half-width and height.
    for (let n = 0; n < 8; n++) {
      const p = add(v.eye, turn(scale(norm([x, y, -1]), distance), v.q));
      const plate = { p, q: turnedTo(v.eye, p, turn([0, 1, y], v.q)), widthM, heightM, singleLine };
      const r = rectOfPlacement(v, plate);
      if (!r) return null;
      const dy = edge - (above ? r.y0 : r.y1);
      if (Math.abs(dy) < 0.0002 && inside(r, safe, gap) && !overlaps(r, fan)) return plate;
      x += Math.max(0, safe.x0 + 2 * gap - r.x0) - Math.max(0, r.x1 - safe.x1 + 2 * gap);
      y += dy;
    }
    return null;
  };
  // Use the usual wrapping whenever it fits. Only if the fan is at the
  // bottom with no space even for one row, use its opposite edge.
  const fit = (above: boolean) => layout(false, above) ?? (name.length > 18 ? layout(true, above) : null);
  return fit(false) ?? fit(true);
};

/** One room-space plate for the tick and the drawing. Size for the largest rounding of
 * the lettering so the place is independent of the drawing tier and the type never shrinks. */
export const handNamePlate = (
  world: Readonly<World>, c: ShowcaseConfig, cards?: Box | null,
): HandPlate | null => {
  const name = world.ui.handName;
  if (!name || (world.ui as { refusalLine?: string | null }).refusalLine) return null;
  // A card in the other hand or a replacement on the felt is still a caption
  // obstacle, but must not pull the name away from the fan. Keep the row fallback.
  const side = world.hands.left.holds === "fan.You" ? "left" : world.hands.right.holds === "fan.You" ? "right" : null;
  if (side && cardsBox(world, side)) return raisedName(world, c, name, side);
  const fan = cards === undefined ? playerCardsBox(world) : cards;
  if (!fan) return null;
  const rough = handNameSize(name, capPxFor("rough", c));
  const film = handNameSize(name, capPxFor("film", c));
  const widthCaps = Math.max(rough.widthCaps, film.widthCaps);
  const heightCaps = Math.max(rough.heightCaps, film.heightCaps);
  const { p: eye, q } = world.hands.head;
  const camUp = turn([0, 1, 0], q);
  const ray = sub(scale(add(fan.min, fan.max), 0.5), eye);
  const away = Math.max(len(ray), 1e-6);
  const sight = scale(ray, 1 / away);
  const under = sub(scale(sight, dot(camUp, sight)), camUp);
  const down: Vec3 = dot(under, under) < 1e-8 ? [0, 0, 1] : norm(under);
  const half = scale(sub(fan.max, fan.min), 0.5);
  const reach = (axis: Vec3) => Math.abs(axis[0]) * half[0] + Math.abs(axis[1]) * half[1] + Math.abs(axis[2]) * half[2];
  const near = Math.max(away - reach(sight), away / 2);
  const reachDown = reach(down);
  const capAt = (d: number) => capMetresFor(widthCaps, heightCaps, d, c.captions.textHeightDegrees);
  let capM = capAt(near);
  let drop = 0;
  for (let i = 0; i < 4; i++) {
    const halfHeight = heightCaps * capM / 2;
    drop = ((reachDown + halfHeight) * near) / away + halfHeight;
    capM = capAt(Math.hypot(near, drop));
  }
  const p = add(add(eye, scale(sight, near)), scale(down, drop));
  return { p, q: turnedTo(eye, p, camUp), widthM: widthCaps * capM, heightM: heightCaps * capM };
};

const handNameRect = (world: Readonly<World>, view: SeatView, c: ShowcaseConfig, cards?: Box | null): Rect | null => {
  const plate = handNamePlate(world, c, cards);
  return plate ? rectOfPlacement(view, plate) : null;
};

// The shared plate is placed from the head, but the near wrist shifts farther than
// speech in either eye. Reserve each sheet's horizontal sweep separately. Capture
// already places for its own camera. HeadsetField gives a common cone, not IPD;
// use a 35 mm lateral design allowance on each side, in the head's own frame.
const liveWords = (world: Readonly<World>, view: SeatView, c: ShowcaseConfig, tick: number, cards?: Box | null) => {
  const at = (v: SeatView) => ({
    view: v, guide: helpRectForView(world, v, c, tick), handName: handNameRect(world, v, c, cards),
  });
  const centre = at(view);
  const views = [centre];
  if (view.minDepthM && (centre.guide || centre.handName)) {
    const side = turn([0.035, 0, 0], view.q);
    views.push(at({ ...view, eye: sub(view.eye, side) }), at({ ...view, eye: add(view.eye, side) }));
  }
  const sweep = (key: "guide" | "handName") => {
    const rect = centre[key];
    if (!rect || views.length === 1) return rect;
    const out = { ...rect };
    for (const v of views) {
      const r = v[key];
      if (r) { out.x0 = Math.min(out.x0, r.x0); out.x1 = Math.max(out.x1, r.x1); }
    }
    return out;
  };
  return { guide: sweep("guide"), handName: sweep("handName"), views };
};

/** Angle in degrees between the left watch dial's face normal (+y in wrist space) and the eye. */
export const watchAngleDeg = (world: Readonly<World>, eye: Vec3): number => {
  const wrist = world.hands.left.wrist;
  const out = turn([0, 1, 0], wrist.q);
  const to: Vec3 = [eye[0] - wrist.p[0], eye[1] - wrist.p[1], eye[2] - wrist.p[2]];
  const l = Math.hypot(to[0], to[1], to[2]);
  if (l <= 0) return 180;
  const cos = Math.max(-1, Math.min(1, (out[0] * to[0] + out[1] * to[1] + out[2] * to[2]) / l));
  return (Math.acos(cos) * 180) / Math.PI;
};

/** Is the watch's face turned to the eyes? The watch sits on the back of the left wrist, whose own y axis points out of it. */
const watchIsUp = (world: Readonly<World>, eye: Vec3): boolean => watchAngleDeg(world, eye) <= ui.watch.upWithinDegrees;

/** The rows of a caption, parted from its text. */
export const captionRows = (caption: Pick<Caption, "text">): string[] => caption.text.split("\n");

/** Cached caption parts and max plate size per spoken line (depends only on lineId, startTick, endTick, and config). */
interface CachedLineInfo {
  startTick: number;
  endTick: number;
  charactersPerLine: number;
  maxLines: number;
  textHeightDegrees: number;
  parts: CaptionPart[];
  texts: string[];
  maxW: number;
  maxH: number;
}
const lineInfoCache = new Map<string, CachedLineInfo>();
const getLineInfo = (lineId: string, startTick: number, endTick: number, c: ShowcaseConfig): CachedLineInfo | null => {
  const cpl = c.captions.charactersPerLine;
  const ml = c.captions.maxLines;
  const thd = c.captions.textHeightDegrees;
  const hit = lineInfoCache.get(lineId);
  if (
    hit &&
    hit.startTick === startTick &&
    hit.endTick === endTick &&
    hit.charactersPerLine === cpl &&
    hit.maxLines === ml &&
    hit.textHeightDegrees === thd
  ) {
    return hit;
  }
  const row = LINE.get(lineId);
  if (!row) return null;
  const parts = captionParts(lineId, startTick, endTick, c);
  const texts: string[] = [];
  let maxW = 0;
  let maxH = 0;
  for (const p of parts) {
    const rows = p.rows.map(([from, to]) => row.spoken.slice(from, to));
    texts.push(rows.join("\n"));
    const s = captionSize(rows, c);
    if (s.widthCaps > maxW) maxW = s.widthCaps;
    if (s.heightCaps > maxH) maxH = s.heightCaps;
  }
  const info: CachedLineInfo = {
    startTick,
    endTick,
    charactersPerLine: cpl,
    maxLines: ml,
    textHeightDegrees: thd,
    parts,
    texts,
    maxW,
    maxH,
  };
  if (lineInfoCache.size > 256) lineInfoCache.clear();
  lineInfoCache.set(lineId, info);
  return info;
};

const LEAN_FACE_SHIFT: Record<ManName, Vec3> = {
  Sal: [0, -0.1, 0.39],
  Vince: [0.25, -0.05, 0],
  Donnie: [-0.28, -0.06, 0],
};

const MOVE_REACH_ACTION: Record<string, string> = {
  bet: "push a bet",
  call: "call",
  raise: "raise",
  fold: "fold",
  check: "knock",
};

const actionReachCache = new WeakMap<ShowcaseConfig, Map<string, { hands: readonly Box[]; heads: readonly Box[] }>>();

/**
 * B1755 (3): Cached hand-reach and head-lean boxes for a single `(man, action)` across every 4-tick
 * puppet step of that action (0 manPose calls per tick during play once cached).
 */
const actionReachBoxes = (
  world: Readonly<World>,
  man: ManName,
  action: string,
  c: ShowcaseConfig,
): { hands: readonly Box[]; heads: readonly Box[] } => {
  let byKey = actionReachCache.get(c);
  if (!byKey) {
    byKey = new Map();
    actionReachCache.set(c, byKey);
  }
  const key = `${man}:${action}`;
  const cached = byKey.get(key);
  if (cached) return cached;
  const base = world.men[man];
  if (!base) return { hands: [], heads: [] };
  const hands: Box[] = [];
  const heads: Box[] = [];
  const keptH: Vec3[] = [];
  const stride = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  const minSepSq = 0.06 * 0.06;
  const fakeMan = { ...base, action, actionSince: 0, actionUntil: 120 };
  const fakeMen = { ...world.men, [man]: fakeMan };
  const basePose = manPose({ men: fakeMen, tick: 0, seed: world.seed }, man, c);
  const baseBox = headBox({ ...world, men: fakeMen, tick: 0 }, man, c);
  let fMinX = baseBox.min[0], fMinY = baseBox.min[1], fMinZ = baseBox.min[2];
  let fMaxX = baseBox.max[0], fMaxY = baseBox.max[1], fMaxZ = baseBox.max[2];
  for (let t = 0; t <= 120; t += stride) {
    const p = manPose({ men: fakeMen, tick: t, seed: world.seed }, man, c);
    const dxF = p.head[0] - basePose.head[0];
    const dyF = p.head[1] - basePose.head[1];
    const dzF = p.head[2] - basePose.head[2];
    if (baseBox.min[0] + dxF < fMinX) fMinX = baseBox.min[0] + dxF;
    if (baseBox.min[1] + dyF < fMinY) fMinY = baseBox.min[1] + dyF;
    if (baseBox.min[2] + dzF < fMinZ) fMinZ = baseBox.min[2] + dzF;
    if (baseBox.max[0] + dxF > fMaxX) fMaxX = baseBox.max[0] + dxF;
    if (baseBox.max[1] + dyF > fMaxY) fMaxY = baseBox.max[1] + dyF;
    if (baseBox.max[2] + dzF > fMaxZ) fMaxZ = baseBox.max[2] + dzF;
    const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
    const r = Math.max(limb * 1.2, 0.055);
    for (const h of [p.handL, p.handR]) {
      let dup = false;
      for (let i = 0; i < keptH.length; i++) {
        const k = keptH[i];
        const dx = h[0] - k[0];
        const dy = h[1] - k[1];
        const dz = h[2] - k[2];
        if (dx * dx + dy * dy + dz * dz < minSepSq) {
          dup = true;
          break;
        }
      }
      if (dup) continue;
      keptH.push(h);
      hands.push({
        min: [h[0] - r, h[1] - r, h[2] - r],
        max: [h[0] + r, h[1] + r, h[2] + r],
      });
    }
  }
  heads.push({ min: [fMinX, fMinY, fMinZ], max: [fMaxX, fMaxY, fMaxZ] });
  const res = { hands, heads };
  byKey.set(key, res);
  return res;
};

/** Warm common `(man, action)` reach envelopes during `init()` so play ticks never pay cold-start cost. */
const manReachBoxes = (world: Readonly<World>, c: ShowcaseConfig): void => {
  for (const act of ["call the ante", "ante", "push a bet", "call", "raise", "deal", "push the pot", "pull in the pot", "gather the cards"]) {
    actionReachBoxes(world, "Sal", act, c);
  }
  for (const man of ["Vince", "Donnie"] as const) {
    for (const act of ["ante", "push a bet", "call", "raise", "pull in the pot"]) {
      actionReachBoxes(world, man, act, c);
    }
  }
};

/**
 * B1755 (3): Reach & head-lean boxes for any man's action triggered by `world.game.happenings` within
 * the current 4-tick puppet window (whose puppet step has not yet flipped `world.men[man].action`).
 */
const activeReachBoxes = (world: Readonly<World>, c: ShowcaseConfig): { hands: Box[]; heads: Box[] } => {
  const haps = world.game.happenings;
  const stage = world.game.view?.stage;
  if ((!haps || haps.length === 0) && stage !== "ante") return { hands: [], heads: [] };
  const stride = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  const hands: Box[] = [];
  const heads: Box[] = [];
  const add = (man: ManName, act: string) => {
    const r = actionReachBoxes(world, man, act, c);
    hands.push(...r.hands);
    heads.push(...r.heads);
  };
  const isMan = (s: unknown): s is ManName => s === "Sal" || s === "Vince" || s === "Donnie";
  if (stage === "ante") {
    for (const m of MEN) {
      heads.push(...actionReachBoxes(world, m, "ante", c).heads);
    }
  }
  if (!haps) return { hands, heads };
  for (let i = haps.length - 1; i >= 0; i--) {
    const h = haps[i];
    if (world.tick - h.tick > stride) break;
    if (h.kind === "ante_called") {
      add("Sal", "call the ante");
    } else if (h.kind === "ante_paid" && isMan(h.seat)) {
      add(h.seat, "ante");
    } else if (h.kind === "deal_started") {
      add("Sal", "deal");
    } else if (h.kind === "move" && isMan(h.seat)) {
      const act = MOVE_REACH_ACTION[h.move];
      if (act) add(h.seat, act);
    } else if (h.kind === "hand_ended") {
      add("Sal", "gather the cards");
    }
  }
  return { hands, heads };
};

/**
 * B1710 (4) & B1755 (3): Append deterministic lookahead boxes across `[fromTick, toTick]`
 * sampling the 3 faces, hands, held cards and flying cards. Longer actions use a
 * multiple of the puppet step. Normally keep distinct head samples: the empty
 * space between a man's poses can be essential to a short move on a head turn.
 * During a shuffle, reserve even the small final rise under a hanging plate.
 */
const appendLineLookaheadRange = (
  world: Readonly<World>,
  fromTick: number,
  toTick: number,
  c: ShowcaseConfig,
  facesOut: Box[],
  obstaclesOut: Box[],
  cardsHandOut: Box[],
  stride = 4,
  menHandsOut?: Box[],
  cache?: WorldUiCache,
  poseMemo?: Map<number, ManPose>,
): void => {
  const lastHead: (Vec3 | null)[] = [null, null, null];
  const baseHead: (Vec3 | null)[] = [null, null, null];
  const baseHeadBox: (Box | null)[] = [null, null, null];
  const lastHandL: (Vec3 | null)[] = [null, null, null];
  const lastHandR: (Vec3 | null)[] = [null, null, null];
  const per = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  const movedEnough = (prev: Vec3 | null, cur: Vec3, threshSq: number): boolean => {
    if (!prev) return true;
    const dx = cur[0] - prev[0];
    const dy = cur[1] - prev[1];
    const dz = cur[2] - prev[2];
    return dx * dx + dy * dy + dz * dz >= threshSq;
  };
  const end = Math.max(fromTick, toTick);
  const sw: { -readonly [K in keyof World]: World[K] } = { ...world };
  const sampleManAt = (mi: number, man: ManName, ft: number) => {
    const stepKey = mi * 1_000_000 + Math.floor(ft / per);
    let p = poseMemo?.get(stepKey);
    if (!p) {
      sw.tick = ft;
      p = manPose(sw, man, c);
      poseMemo?.set(stepKey, p);
    }
    const shuffle = world.men[man].action === "shuffle";
    if (shuffle || movedEnough(lastHead[mi], p.head, 0.015 * 0.015)) {
      lastHead[mi] = p.head;
      const bb = baseHeadBox[mi];
      if (!bb) {
        baseHead[mi] = p.head;
        sw.tick = ft;
        baseHeadBox[mi] = headBoxFromPose(cache, sw, man, p, c);
        facesOut.push(baseHeadBox[mi]!);
      } else if (shuffle) {
        sw.tick = ft;
        const sample = headBoxFromPose(cache, sw, man, p, c);
        for (let axis = 0; axis < 3; axis++) {
          bb.min[axis] = Math.min(bb.min[axis], sample.min[axis]);
          bb.max[axis] = Math.max(bb.max[axis], sample.max[axis]);
        }
      } else {
        const bh = baseHead[mi]!;
        const dx = p.head[0] - bh[0];
        const dy = p.head[1] - bh[1];
        const dz = p.head[2] - bh[2];
        facesOut.push({
          min: [bb.min[0] + dx, bb.min[1] + dy, bb.min[2] + dz],
          max: [bb.max[0] + dx, bb.max[1] + dy, bb.max[2] + dz],
        });
      }
    }
    const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
    const handRad = limb * 1.2;
    for (let hi = 0; hi < 2; hi++) {
      const hp = hi === 0 ? p.handL : p.handR;
      const holds = hi === 0 ? p.holdsL : p.holdsR;
      const arr = hi === 0 ? lastHandL : lastHandR;
      if (!movedEnough(arr[mi], hp, 0.025 * 0.025)) continue;
      arr[mi] = hp;
      const holdingCards = holds === "cards" || holds === "card";
      const r = Math.max(handRad, holdingCards ? 0.075 : 0.055);
      const topExtra = holdingCards ? 0.07 : 0;
      const box: Box = {
        min: [hp[0] - r, hp[1] - r, hp[2] - r],
        max: [hp[0] + r, hp[1] + r + topExtra, hp[2] + r],
      };
      obstaclesOut.push(box);
      if (holdingCards) cardsHandOut.push(box);
      if (menHandsOut) menHandsOut.push(box);
    }
  };
  for (let mi = 0; mi < MEN.length; mi++) {
    const man = MEN[mi];
    const mState = world.men[man];
    const hasAction = Boolean(mState && mState.action !== "idle" && mState.actionUntil >= fromTick);
    const activeEnd = hasAction ? Math.min(end, mState.actionUntil + stride) : fromTick;
    const spanT = activeEnd - fromTick;
    const manStride = spanT > stride * 6 ? Math.max(stride, Math.ceil(spanT / 6 / stride) * stride) : stride;
    const firstFt = hasAction ? fromTick - (fromTick % stride) + (fromTick % stride === 0 ? 0 : stride) : fromTick;
    let lastFt = -1;
    if (firstFt > fromTick) {
      sampleManAt(mi, man, fromTick);
      lastFt = fromTick;
    }
    for (let ft = firstFt; ft <= activeEnd; ft += manStride) {
      sampleManAt(mi, man, ft);
      lastFt = ft;
    }
    if (hasAction && activeEnd > lastFt) {
      sampleManAt(mi, man, activeEnd);
    }
  }
  const list = world.things.list;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (t.kind !== "card" || !t.data.path || t.where === "away") continue;
    let prev: Vec3 | null = null;
    // A moving card can cross its own projected width between puppet steps.
    // Reserve its actual route including the final landing, not just the air.
    const increment = t.owner === "You" ? 2 : stride * 2;
    for (let ft = fromTick; ; ft = Math.min(end, ft + increment)) {
      const res = pathAt(list, t, ft);
      const at = res.p;
      if (res.done || ft === end || movedEnough(prev, at, 0.03 * 0.03)) {
        prev = at;
        (t.owner === "You" ? cardsHandOut : obstaclesOut).push(cardBounds(at, 0.055));
      }
      if (res.done || ft === end) break;
    }
  }
};

interface PreplaceJob {
  key: string;
  lineId: string;
  speaker: ManName;
  startTick: number;
  endTick: number;
  widthCaps: number;
  heightCaps: number;
  sliceRanges: [number, number][];
  sliceIdx: number;
  faces: Box[];
  obstacles: Box[];
  menHands: Box[];
  cardsHandObstacles: Box[];
}

interface ReadySlotJob {
  speakerIdx: number;
  sliceIdx: number;
  faces: Box[];
  obstacles: Box[];
  menHands: Box[];
  cardsHandObstacles: Box[];
}

/** Per-world caption placement state: active slide targets and last full pose-check signature so steady captions don't re-solve poses every tick. */
interface WorldUiCache {
  slideTargets: Map<string, { target: Placement; startedTick: number }>;
  softBlocked: Map<string, string>;
  lastSpeakerPlace: Map<ManName, Pick<Placement, "p" | "q" | "atEdge" | "widthM" | "heightM">>;
  headBoxOffsets: Map<ManName, HeadBoxOffset>;
  preplaced: Map<string, { lineId: string; firstPartTick: number; place: Placement; eyeP: Vec3; eyeQ: Quat; prevP: Vec3 | null; actionsKey: string }>;
  preplaceJob: PreplaceJob | null;
  readySlot: Map<ManName, { place: Placement; tick: number; eyeP: Vec3; eyeQ: Quat }>;
  readyJob: ReadySlotJob;
  lastCheckTick: number;
  headP: Vec3;
  headQ: Quat;
  actionsKey: string;
  linesKey: string;
  cardsSig: string;
  lastMinFaceGap: number;
  /** B8442: the three faces as they are drawn (six numbers each), kept from one puppet step to the next: the men's poses change by the step. */
  faceWatch: number[];
  faceWatchStep: number;
  faceWatchActs: string[];
  /** B8442: the head's turn at the last tick a caption showed, and for how many ticks it has stayed (FACE_EDGE_STILL_TICKS). */
  headWatchQ: number[];
  headStillTicks: number;
  rankingOpenLinear: number;
  refusalTurnInit: boolean;
  refusalTurnHand: number;
  refusalTurnStage: string;
  refusalTurnActor: string;
  refusalTurnWhat: string;
  refusalCount: number;
  refusalText: string | null;
  refusalUntilTick: number;
  focusRamp: FocusRamp;
}
const uiCacheMap = new WeakMap<object, WorldUiCache>();
const uiCacheOf = (world: Readonly<World>): WorldUiCache => {
  let c = uiCacheMap.get(world);
  if (!c) {
    c = {
      slideTargets: new Map(),
      softBlocked: new Map(),
      lastSpeakerPlace: new Map(),
      headBoxOffsets: new Map(),
      preplaced: new Map(),
      preplaceJob: null,
      readySlot: new Map(),
      readyJob: { speakerIdx: 0, sliceIdx: 0, faces: [], obstacles: [], menHands: [], cardsHandObstacles: [] },
      lastCheckTick: -999,
      headP: [0, 0, 0],
      headQ: [0, 0, 0, 1],
      actionsKey: "",
      linesKey: "",
      cardsSig: "",
      lastMinFaceGap: 0,
      faceWatch: new Array<number>(18).fill(0),
      faceWatchStep: -1,
      faceWatchActs: ["", "", ""],
      headWatchQ: [0, 0, 0, 0],
      headStillTicks: 0,
      rankingOpenLinear: 0,
      refusalTurnInit: false,
      refusalTurnHand: 0,
      refusalTurnStage: "",
      refusalTurnActor: "",
      refusalTurnWhat: "",
      refusalCount: 0,
      refusalText: null,
      refusalUntilTick: -1,
      focusRamp: { blend: 0, nearM: 1.25 },
    };
    uiCacheMap.set(world, c);
  }
  return c;
};

let uiSystemWarmedUp = false;
const init = (world: World, ctx: Ctx): void => {
  // The capture switch (config captions.captureSwitch) may already have been set on the slice; it is kept.
  const on = world.ui ? world.ui.captionsOn : ctx.config.captions.on;
  const resetUiState = () => {
    world.ui = { captionsOn: on, captions: [], helpOpen: false, handName: null, watchUp: false, screen: "page", helpSince: 0, hold: null };
    (world.ui as { rankingOpen?: number; refusalLine?: string | null; focus?: FocusRamp }).rankingOpen = 0;
    (world.ui as { rankingOpen?: number; refusalLine?: string | null; focus?: FocusRamp }).refusalLine = null;
    (world.ui as { rankingOpen?: number; refusalLine?: string | null; focus?: FocusRamp }).focus = { blend: 0, nearM: 1.25 };
    uiCacheMap.set(world, {
      slideTargets: new Map(),
      softBlocked: new Map(),
      lastSpeakerPlace: new Map(),
      headBoxOffsets: new Map(),
      preplaced: new Map(),
      preplaceJob: null,
      readySlot: new Map(),
      readyJob: { speakerIdx: 0, sliceIdx: 0, faces: [], obstacles: [], menHands: [], cardsHandObstacles: [] },
      lastCheckTick: -999,
      headP: [0, 0, 0],
      headQ: [0, 0, 0, 1],
      actionsKey: "",
      linesKey: "",
      cardsSig: "",
      lastMinFaceGap: 0,
      faceWatch: new Array<number>(18).fill(0),
      faceWatchStep: -1,
      faceWatchActs: ["", "", ""],
      headWatchQ: [0, 0, 0, 0],
      headStillTicks: 0,
      rankingOpenLinear: 0,
      refusalTurnInit: false,
      refusalTurnHand: 0,
      refusalTurnStage: "",
      refusalTurnActor: "",
      refusalTurnWhat: "",
      refusalCount: 0,
      refusalText: null,
      refusalUntilTick: -1,
      focusRamp: { blend: 0, nearM: 1.25 },
    });
  };
  resetUiState();
  // B1710 (7): Warm up JIT compilation of the placer, pose helpers, and step() once while loading, before tick 0.
  if (!uiSystemWarmedUp && world.men && world.hands?.head) {
    uiSystemWarmedUp = true;
    warmupPlacer(ctx.config);
    // B1710 (7): Run the placer + lookahead on a made-up line before tick 0 to eliminate cold-start peaks.
    const warmHand = {
      tracked: true,
      wrist: { p: [0, 0.78, 0.7] as Vec3, q: [0, 0, 0, 1] as Quat },
      pinch: 0,
      curl: [0, 0, 0, 0, 0] as [number, number, number, number, number],
      joints: null,
    };
    const warmInputs: Inputs = {
      tick: 0,
      head: { p: [...world.hands.head.p] as Vec3, q: [...world.hands.head.q] as Quat },
      hands: { left: warmHand, right: warmHand },
      presses: [],
    };
    const warmEyes = eyesView(warmInputs.head, ctx.config);
    const { faces: wf, menHands: wmh } = menFacesAndObstacles(world, ctx.config);
    const { cardsHandObstacles: wch, reachObstacles: wr, restObstacles: wrest } = trialEPlayerObstacles(world, ctx.config);
    const wlaFaces: Box[] = wf.slice();
    const wlaObs: Box[] = wmh.slice();
    const wlaMen: Box[] = wmh.slice();
    const wlaCH: Box[] = wch.slice();
    manReachBoxes(world, ctx.config);
    for (let i = 0; i < 32; i++) {
      const wfTmp: Box[] = [];
      const woTmp: Box[] = [];
      const wmTmp: Box[] = [];
      const wchTmp: Box[] = [];
      appendLineLookaheadRange(world, 1, 20, ctx.config, wfTmp, woTmp, wchTmp, 4, wmTmp);
    }
    for (let i = 0; i < 24; i++) {
      const spk = MEN[i % MEN.length];
      placeCaption(
        {
          view: warmEyes,
          speaker: headBox(world, spk, ctx.config),
          faces: wlaFaces,
          obstacles: wlaObs,
          exactObstacles: wlaMen,
          exactCardsHand: wch,
          cardsHandObstacles: wlaCH,
          reachObstacles: wr,
          tableObstacles: [],
          softObstacles: wrest,
          cards: playerCardsBox(world),
          taken: [],
          textScale: TRIAL_E_TEXT_SCALE,
          widthCaps: 18,
          heightCaps: 3.6,
          lastPlace: i >= 3 ? { p: [0, 0.9, 0] } : null,
        },
        ctx.config,
      );
    }
    let warmLineId: string | undefined;
    let warmedLines = 0;
    for (const [id, row] of LINE) {
      if (row.kind !== "line") continue;
      if (!warmLineId) warmLineId = id;
      getLineInfo(id, 0, 180, ctx.config);
      if (++warmedLines >= 8) break;
    }
    const warmWorld: World = {
      ...world,
      ui: { ...world.ui, captionsOn: true, captions: [] },
      talk: {
        ...world.talk,
        speaking: warmLineId
          ? [{ lineId: warmLineId, speaker: "Sal", what: "line", startTick: 0, endTick: 180, cutTick: null, momentId: "warm" }]
          : world.talk.speaking,
      },
    };
    for (let i = 0; i < 60; i++) {
      if (i % 10 === 0) {
        warmWorld.ui.captions = [];
        uiCacheOf(warmWorld).preplaced.clear();
        uiCacheOf(warmWorld).preplaceJob = null;
      }
      step(warmWorld, warmInputs, i % 10, ctx);
    }
    resetUiState();
  }
};

const MAX_SLIDE_DEG_PER_TICK = 0.75; // <= 45 deg/s; never jumps (> 1 deg in one tick), B405 item 4

const slidePlacement = (
  eye: Vec3,
  from: NonNullable<Caption["place"]>,
  to: { p: Vec3; q: [number, number, number, number]; widthM: number; heightM: number; atEdge: boolean },
  tick: number,
  maxDeg = MAX_SLIDE_DEG_PER_TICK,
): NonNullable<Caption["place"]> => {
  const ax = from.p[0] - eye[0];
  const ay = from.p[1] - eye[1];
  const az = from.p[2] - eye[2];
  const bx = to.p[0] - eye[0];
  const by = to.p[1] - eye[1];
  const bz = to.p[2] - eye[2];
  const la = Math.hypot(ax, ay, az);
  const lb = Math.hypot(bx, by, bz);
  if (la < 1e-6 || lb < 1e-6) return { ...to, sinceTick: tick };
  const dot = Math.max(-1, Math.min(1, (ax * bx + ay * by + az * bz) / (la * lb)));
  const deg = (Math.acos(dot) * 180) / Math.PI;
  if (deg <= maxDeg) return { ...to, sinceTick: tick };
  const t = maxDeg / deg;
  const p: Vec3 = [
    from.p[0] + (to.p[0] - from.p[0]) * t,
    from.p[1] + (to.p[1] - from.p[1]) * t,
    from.p[2] + (to.p[2] - from.p[2]) * t,
  ];
  // B872: turnedTo(eye, p) faces the plate toward the eyes (never mirrored from behind).
  const q = turnedTo(eye, p);
  const widthM = from.widthM + (to.widthM - from.widthM) * t;
  const heightM = from.heightM + (to.heightM - from.heightM) * t;
  return { p, q, widthM, heightM, atEdge: to.atEdge, sinceTick: tick };
};

const step = (world: World, inputs: Inputs, tick: number, ctx: Ctx): void => {
  const c = ctx.config;
  const u = world.ui;
  const view = world.game.view;
  // B8456: keep screen "seated" while view.nightOver is draining closing farewell/bust lines;
  // only flip to "over" once world.game.over is true so page.ts / headset session.end() / saveMemory()
  // never interrupt the final line or skip saving night memory.
  u.screen = !world.game.started ? "page" : world.game.over ? "over" : "seated";

  // The watch: one press opens the help, the next closes it.
  const presses = world.hands.presses;
  const down = presses.includes(PRESS_HELP);
  const tapped = down && u.helpPressedAt !== tick - 1;
  if (down) u.helpPressedAt = tick;
  if (tapped) {
    u.helpOpen = !u.helpOpen;
    u.helpSince = tick;
    u.helpFold = { foldedDown: u.helpOpen && watchAngleDeg(world, inputs.head.p) > 40, foldSince: tick };
  } else if (u.helpOpen) {
    // Fault 6 (B401 4a): outside the reading pose (> 40 deg off the eye) the card folds flat along the forearm;
    // inside 30 deg it stands again (0.25 s each way). helpOpen and handName do not change.
    const foldSt = (u.helpFold ??= { foldedDown: false, foldSince: 0 });
    const ang = watchAngleDeg(world, inputs.head.p);
    if (!foldSt.foldedDown && ang > 40) {
      foldSt.foldedDown = true;
      foldSt.foldSince = tick;
    } else if (foldSt.foldedDown && ang < 30) {
      foldSt.foldedDown = false;
      foldSt.foldSince = tick;
    }
  } else if (u.helpFold && tick + 1 - u.helpSince >= helpFoldTicks(c)) {
    delete u.helpFold;
  }
  // The hands say what a fingertip rests on and since when (world.hands.more.watch); the ui only shows it.
  const watch = world.hands.more ? world.hands.more.watch : null;
  const held = u.helpOpen && watch && watch.touching ? HELD[watch.touching] ?? null : null;
  u.hold = held && watch ? { item: held, fromTick: watch.touchingSince } : null;
  // The hands' own reading of the raised wrist is the one the watch answers to; with no hands state, the wrist's turn alone.
  u.watchUp = watch ? watch.up : watchIsUp(world, inputs.head.p);

  // The name of his hand shows under the fan while the help is open (kit/02-SUBJECT.md, Help). The game names it.
  const knownName = readHand(world);
  u.handName = u.helpOpen ? knownName : null;
  if (u.handName && inputs.headsetField) u.handField = { ...inputs.headsetField };
  else delete u.handField;

  // B485 (2, 3): Folded ranking card hinge (0 closed on table, 1 open in hand), eased 0.25 s each way.
  // Written to world.ui.rankingOpen (our own slice per src/core/CONTRACT.md); table/draw.ts reads it.
  const rkThing = world.things.list.find((t) => t.kind === "ranking_card");
  const rkHeld = rkThing ? rkThing.where === "hand" : false;
  const rkRate = 1 / Math.max(1, Math.round(0.25 * c.clock.tickHz));
  const cache = uiCacheOf(world);
  cache.rankingOpenLinear = Math.max(0, Math.min(1, cache.rankingOpenLinear + (rkHeld ? rkRate : -rkRate)));
  const s = cache.rankingOpenLinear;
  (u as { rankingOpen?: number }).rankingOpen = s * s * (3 - 2 * s);

  // B397 (d): Refusal line — shown for 3 s at the hand-name plate's place after two refused moves in one turn;
  // never shown on the first refusal; per-turn count resets when the turn passes.
  const turnHand = view?.handNumber ?? 0;
  const turnStage = view?.stage ?? "";
  const turnActor = world.game.pending?.actor ?? "";
  const turnWhat = world.game.pending?.what ?? "";
  const turnChanged =
    cache.refusalTurnInit &&
    (turnHand !== cache.refusalTurnHand ||
      turnStage !== cache.refusalTurnStage ||
      turnActor !== cache.refusalTurnActor ||
      turnWhat !== cache.refusalTurnWhat);
  const turnPassed =
    turnChanged ||
    world.game.happenings.some(
      (h) =>
        h.kind === "hand_started" ||
        h.kind === "hand_ended" ||
        h.kind === "turn_started" ||
        h.kind === "draw_turn_started" ||
        ((h.kind === "move" || h.kind === "cards_swapped" || h.kind === "ante_paid") && h.seat === "You"),
    );
  cache.refusalTurnInit = true;
  cache.refusalTurnHand = turnHand;
  cache.refusalTurnStage = turnStage;
  cache.refusalTurnActor = turnActor;
  cache.refusalTurnWhat = turnWhat;
  if (turnPassed) {
    cache.refusalCount = 0;
    cache.refusalText = null;
    cache.refusalUntilTick = -1;
  }
  const refusalTicks = Math.max(1, Math.round(3 * ctx.clock.tickHz));
  const blocked = world.hands.more?.reader?.blockedPayment;
  if (blocked && !turnPassed && !world.game.happenings.some(h => h.kind === "move_refused")) {
    // Share the existing two-try threshold, but never cover or extend a
    // live rules explanation (e.g. a short call needing another stack).
    const tips = copy.world.blockedPayment;
    cache.refusalCount += 1;
    if (cache.refusalCount >= 2 &&
        (tick >= cache.refusalUntilTick || cache.refusalText === tips.held || cache.refusalText === tips.moving)) {
      cache.refusalText = tips[blocked];
      cache.refusalUntilTick = tick + refusalTicks;
    }
  }
  for (const h of world.game.happenings) {
    if (h.kind !== "move_refused") continue;
    cache.refusalCount += 1;
    if (cache.refusalCount >= 2) {
      cache.refusalText = copy.world.refusal[h.reason] ?? copy.world.refusal.not_now;
      cache.refusalUntilTick = tick + refusalTicks;
    }
  }
  (u as { refusalLine?: string | null }).refusalLine =
    cache.refusalText !== null && tick < cache.refusalUntilTick ? cache.refusalText : null;

  // B8404 / B8456: once the night is ending or over (view.nightOver or screen === "over"), close the wrist
  // help menu, clear any held button fill, hand-name plate, ranking-card hinge, and refusal tip so none linger
  // during closing farewell/bust lines or on the exit frame.
  if (u.screen === "over" || Boolean(view?.nightOver)) {
    u.helpOpen = false;
    u.helpSince = 0;
    u.hold = null;
    u.handName = null;
    u.watchUp = false;
    delete u.helpFold;
    cache.rankingOpenLinear = 0;
    (u as { rankingOpen?: number }).rankingOpen = 0;
    cache.refusalCount = 0;
    cache.refusalText = null;
    cache.refusalUntilTick = -1;
    (u as { refusalLine?: string | null }).refusalLine = null;
    (u as { refusalPlace?: unknown }).refusalPlace = null;
  }

  // B542 (2) & B550 (3): Dynamic thin-lens reading focus (0.2 s to raised watch/help or looked-at player card, 0.2 s back).
  const focusTarget = readingFocusTarget(world, Boolean(cache.focusRamp.heldEngaged));
  (u as { focus?: FocusRamp }).focus = stepReadingFocus(
    cache.focusRamp,
    focusTarget.depthM,
    ctx.clock.tickHz,
    focusTarget.heldEngaged,
    focusTarget.maxInvDelta,
  );

  // Captions: every spoken line being said shows the part of its words that is due now.
  const before = u.captions;
  const now: Caption[] = [];
  let placedCaptionThisTick = false;
  if (u.captionsOn && world.talk.speaking.length) {
    const cache = uiCacheOf(world);
    const slideTargets = cache.slideTargets;
    // Resolve active caption parts first (cheap cached lookup; avoids calling `manPose` when captions are steady).
    const active: { caption: Caption; maxW: number; maxH: number; partIdx: number; effEndTick: number }[] = [];
    for (const line of world.talk.speaking) {
      if (line.what !== "line" || (line.cutTick !== null && tick >= line.cutTick)) continue;
      const info = getLineInfo(line.lineId, line.startTick, line.endTick, c);
      if (!info) continue;
      const partIdx = info.parts.findIndex((p) => tick >= p.startTick && tick < p.endTick);
      if (partIdx < 0) continue;
      const part = info.parts[partIdx];
      const text = info.texts[partIdx];
      const old = before.find((b) => b.lineId === line.lineId);
      const place = old?.place ?? null;
      const effEndTick = line.cutTick !== null ? Math.min(line.cutTick, line.endTick) : line.endTick;
      active.push({
        caption: { lineId: line.lineId, speaker: line.speaker, text, fromTick: part.startTick, toTick: part.endTick, place },
        maxW: info.maxW,
        maxH: info.maxH,
        partIdx,
        effEndTick,
      });
    }
    if (active.length > 0) {
      const eyes = eyesViewInto(inputs.head, c, undefined, inputs.headsetField);
      {
        const hw = cache.headWatchQ;
        const hq0 = inputs.head.q;
        const dot = Math.abs(hw[0] * hq0[0] + hw[1] * hq0[1] + hw[2] * hq0[2] + hw[3] * hq0[3]);
        cache.headStillTicks = dot >= HEAD_STILL_DOT ? cache.headStillTicks + 1 : 0;
        hw[0] = hq0[0];
        hw[1] = hq0[1];
        hw[2] = hq0[2];
        hw[3] = hq0[3];
      }
      // B8370: a plate that hangs where the house card in his hand now stands is hung again clear of it (its prices
      // and its detail are read through that place). Not before it has hung MENU_REHANG_MIN_TICKS.
      // B8405: the same for the worn card of hands in his hand (its box was its lying size too).
      const menuBox = heldMenuBox(world);
      const menuRect = menuBox ? rectOfBox(eyes, menuBox) : null;
      const rankBox = heldMenuBox(world, "ranking_card");
      const rankRect = rankBox ? rectOfBox(eyes, rankBox) : null;
      const { guide, handName, views } = liveWords(world, eyes, c, tick + 1);
      const onWords = (plate: Rect): boolean =>
        !!((guide && overlaps(plate, guide)) || (handName && overlaps(plate, handName)));
      const onHeldMenu = (place: NonNullable<Caption["place"]>): boolean => {
        if ((!menuRect && !rankRect && !guide && !handName) || tick - place.sinceTick < MENU_REHANG_MIN_TICKS) return false;
        if (guide || handName) {
          // An already hanging line need not move just for entering the swept margin.
          for (const v of views) {
            const plate = rectOfPlacement(v.view, place);
            if (plate && ((v.guide && overlaps(plate, v.guide)) || (v.handName && overlaps(plate, v.handName)))) return true;
          }
          if (!menuRect && !rankRect) return false;
        }
        const pr = rectOfBox(eyes, boxOfPlacement(place));
        return pr !== null && ((menuRect !== null && overlaps(pr, menuRect)) || (rankRect !== null && overlaps(pr, rankRect)));
      };
      // B8442: a plate that has come to lie on a face is hung again clear of it, near where it hung. A plate is hung clear of
      // each face for the whole of its line as the men will move (the read ahead below), but the player's own head is
      // not known ahead: a plate hung while he turns it rides onto a face beside it, and stayed there until it left the
      // view (MEASURED, phase6.menu-in-hand's hands, seed 1987: 65 ticks on Donnie's). Not before it has hung
      // FACE_REHANG_MIN_TICKS. The faces are read once a puppet step (the men's poses change by the step), as drawn.
      const onAFace = (place: NonNullable<Caption["place"]>): boolean => {
        if (tick - place.sinceTick < FACE_REHANG_MIN_TICKS || !world.men) return false;
        const perStep = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
        const step = Math.floor((tick + 1) / perStep);
        let fresh = cache.faceWatchStep === step;
        for (let mi = 0; fresh && mi < MEN.length; mi++) if (cache.faceWatchActs[mi] !== world.men[MEN[mi]].action) fresh = false;
        if (!fresh) {
          const drawnMen = { ...world, tick: tick + 1 };
          for (let mi = 0; mi < MEN.length; mi++) {
            const hb = headBox(drawnMen, MEN[mi], c);
            const o = mi * 6;
            cache.faceWatch[o] = hb.min[0];
            cache.faceWatch[o + 1] = hb.min[1];
            cache.faceWatch[o + 2] = hb.min[2];
            cache.faceWatch[o + 3] = hb.max[0];
            cache.faceWatch[o + 4] = hb.max[1];
            cache.faceWatch[o + 5] = hb.max[2];
            cache.faceWatchActs[mi] = world.men[MEN[mi]].action;
          }
          cache.faceWatchStep = step;
        }
        if (!plateOnBoxNumbers(eyes, place, cache.faceWatch)) return false;
        // A plate near the view's edge while the head turns is on its way out, and is hung anew when it has left: moved
        // off the face now, it would move twice (MEASURED, phase6.menu-in-hand's hands: at tick 87 and again at 89).
        // It waits for the head to stay.
        if (cache.headStillTicks >= FACE_EDGE_STILL_TICKS) return true;
        const edge = Math.tan((FACE_NUDGE_MAX_DEGREES * Math.PI) / 180);
        const tx = Math.tan((eyes.fovXDegrees * Math.PI) / 360) - edge;
        const ty = Math.tan((eyes.fovYDegrees * Math.PI) / 360) - edge;
        return _plateRect[0] >= -tx && _plateRect[2] <= tx && _plateRect[1] >= -ty && _plateRect[3] <= ty;
      };
      let anyNeedsPlace = false;
      for (const a of active) {
        if (!a.caption.place || !stillInView(eyes, a.caption.place) || onHeldMenu(a.caption.place) || onAFace(a.caption.place)) {
          anyNeedsPlace = true;
          break;
        }
      }
      if (!anyNeedsPlace) {
        for (const a of active) now.push(a.caption);
      } else {
        let linesKey = "";
        for (const a of active) linesKey += `${a.caption.lineId}:${a.partIdx}|`;
        const hp = inputs.head.p;
        const hq = inputs.head.q;
        const mSal = world.men.Sal;
        const mVince = world.men.Vince;
        const mDonnie = world.men.Donnie;
        const actionsKey = `${mSal.action}|${mVince.action}|${mDonnie.action}`;
        const cards = playerCardsBox(world);
        const { cardsHandObstacles, reachObstacles, restObstacles, activeSig } = trialEPlayerObstacles(world, c);
        reserveCardRoutes(world, c, cardsHandObstacles, reachObstacles);
        const cardsSig =
          (cards
            ? `${Math.round(cards.min[0] * 100)},${Math.round(cards.min[1] * 100)},${Math.round(cards.min[2] * 100)},${Math.round(cards.max[0] * 100)},${Math.round(cards.max[1] * 100)},${Math.round(cards.max[2] * 100)}`
            : "") + `|${activeSig}`;
        const precomputedFaces: Box[] | undefined = undefined;
        cache.lastCheckTick = tick;
        cache.headP = [hp[0], hp[1], hp[2]];
        cache.headQ = [hq[0], hq[1], hq[2], hq[3]];
        cache.actionsKey = actionsKey;
        cache.linesKey = linesKey;
        cache.cardsSig = cardsSig;

        const softBlocked = cache.softBlocked;
        // The men as they are drawn: this step's men, read at the tick the engine moves on to when the step ends
        // (the drawn world is that one). A head that moves this tick is then clear of the caption in the picture.
        const drawn = { ...world, tick: tick + 1 };
        const { faces, menHands, obstacles, tableObstacles, poses: drawnPoses } = menFacesAndObstacles(drawn, c, precomputedFaces, cache);
        const per = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
        const drawnStep = Math.floor((tick + 1) / per);
        const poseMemo = new Map<number, ManPose>();
        for (let mi = 0; mi < MEN.length; mi++) poseMemo.set(mi * 1_000_000 + drawnStep, drawnPoses[mi]);
        const softObstacles = restObstacles;
        // B1418 (3): Look ahead 30 ticks for any acting man so a freshly-hung or relocated plate clears
        // incoming head movement and stays put for at least 30 ticks without a short intermediate stop.
        const MIN_HOLD_TICKS = 30;
        const WAIT_TOP_SLOT_TICKS = 29;
        let lookaheadFacesCache: Box[] | null = null;
        const getLookaheadFaces = (): Box[] => {
          if (lookaheadFacesCache) return lookaheadFacesCache;
          const extra: Box[] = [];
          const imminentLean =
            view?.stage === "pot" ||
            (mSal.action === "deal" && mSal.actionUntil - tick <= 15);
          for (const m of MEN) {
            const st = world.men[m];
            if (st.action !== "idle" && st.action !== "play with his chain") {
              const limit = tick + MIN_HOLD_TICKS;
              for (let ft = tick + 3; ft <= limit; ft += 3) {
                extra.push(headBox({ ...world, tick: ft }, m, c));
              }
            }
            if (imminentLean) {
              const cur = faces[MEN.indexOf(m)];
              const cx = (cur.min[0] + cur.max[0]) * 0.5;
              const leanInX = cx > 0.1 ? -0.10 : cx < -0.1 ? 0.10 : 0;
              extra.push({
                min: [Math.min(cur.min[0], cur.min[0] + leanInX), cur.min[1], cur.min[2]],
                max: [Math.max(cur.max[0], cur.max[0] + leanInX), cur.max[1] + 0.04, cur.max[2] + 0.12],
              });
            }
          }
          lookaheadFacesCache = extra.length > 0 ? [...faces, ...extra] : faces;
          return lookaheadFacesCache;
        };
        // Two men may speak at once: a caption that already hangs keeps its place first, then each new
        // one is hung clear of the faces, the men's hands and held fans, the player's hands and forearms,
        // the player's cards and every caption hung before it.
        const due: { caption: Caption; effEndTick: number; input: PlacerInput }[] = active.map((a) => ({
          caption: a.caption,
          effEndTick: a.effEndTick,
          input: {
            view: eyes,
            guide,
            handName,
            speaker: faces[MEN.indexOf(a.caption.speaker)],
            faces,
            cardsHandObstacles,
            reachObstacles,
            obstacles,
            tableObstacles: [],
            softObstacles,
            cards,
            textScale: TRIAL_E_TEXT_SCALE,
            widthCaps: a.maxW,
            heightCaps: a.maxH,
          },
        }));
        // Prune slide targets and softBlocked state for lines no longer speaking.
        if (slideTargets.size > 0 || softBlocked.size > 0) {
          const activeIds = new Set(due.map((d) => d.caption.lineId));
          for (const id of slideTargets.keys()) if (!activeIds.has(id)) slideTargets.delete(id);
          for (const id of softBlocked.keys()) if (!activeIds.has(id)) softBlocked.delete(id);
        }
        // Reserve an existing caption's place before hanging a second one.
        const taken: Box[] = [];
        const takenMeta: { box: Box; effEndTick: number }[] = [];
        const kept = new Map<Caption, NonNullable<Caption["place"]>>();
        const clearOfSteppedAndDrawnFaces = (place: NonNullable<Caption["place"]>): boolean => {
          const br = rectOfBox(eyes, boxOfPlacement(place));
          if (!br) return true;
          for (let i = 0; i < MEN.length; i++) {
            const hrDrawn = rectOfBox(eyes, faces[i]);
            if (hrDrawn && overlaps(br, hrDrawn)) return false;
            const hrStep = rectOfBox(eyes, headBox(world, MEN[i], c));
            if (hrStep && overlaps(br, hrStep)) return false;
          }
          return true;
        };
        const clearOfHardNoMargin = (place: NonNullable<Caption["place"]>, allowSoft: boolean): boolean => {
          if (!stillInView(eyes, place)) return false;
          if (!clearOfSteppedAndDrawnFaces(place)) return false;
          const br = rectOfBox(eyes, boxOfPlacement(place));
          if (!br) return true;
          if (onWords(br)) return false;
          if (cards) {
            const cr = rectOfBox(eyes, cards);
            if (cr && overlaps(br, cr)) return false;
          }
          if (!allowSoft) {
            for (let i = 0; i < softObstacles.length; i++) {
              const sr = rectOfBox(eyes, softObstacles[i]);
              if (sr && overlaps(br, sr)) return false;
            }
          }
          for (let i = 0; i < taken.length; i++) {
            const tr = rectOfBox(eyes, taken[i]);
            if (tr && overlaps(br, tr)) return false;
          }
          return true;
        };
        // B8442: the plate at `old`, which lies on a face, moved the least way that clears that face by
        // FACE_NUDGE_CLEAR_DEGREES, when the place is in view and free of every face (now and as the men move for the
        // rest of the line), the men's hands, the player's hands, what he holds and reaches for, his cards, the other
        // plates, and is not behind the table or the rail. Null when no such move of FACE_NUDGE_MAX_DEGREES or less is free.
        const nudgedOffFaces = (old: NonNullable<Caption["place"]>, d: { effEndTick: number; input: PlacerInput }): Placement | null => {
          const right = turn([1, 0, 0], eyes.q);
          const up = turn([0, 1, 0], eyes.q);
          const fwd = turn([0, 0, -1], eyes.q);
          const depth = (old.p[0] - eyes.eye[0]) * fwd[0] + (old.p[1] - eyes.eye[1]) * fwd[1] + (old.p[2] - eyes.eye[2]) * fwd[2];
          if (depth <= FACE_NEAR_M) return null;
          const clear = Math.tan((FACE_NUDGE_CLEAR_DEGREES * Math.PI) / 180);
          const most = Math.tan((FACE_NUDGE_MAX_DEGREES * Math.PI) / 180);
          // the least moves off each face it lies on: up, down, left, right, in the view's own measure (the tangent)
          const moves: [number, number][] = [];
          for (let o = 0; o + 5 < cache.faceWatch.length; o += 6) {
            if (!plateOnBoxNumbers(eyes, old, cache.faceWatch.slice(o, o + 6))) continue;
            // plateOnBoxNumbers left the two rectangles in _plateRect and _faceRect
            moves.push([0, _faceRect[3] - _plateRect[1] + clear], [0, -(_plateRect[3] - _faceRect[1] + clear)], [-(_plateRect[2] - _faceRect[0] + clear), 0], [_faceRect[2] - _plateRect[0] + clear, 0]);
          }
          moves.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - (Math.abs(b[0]) + Math.abs(b[1])));
          const viewEdges = viewRect(eyes);
          let ahead: { faces: Box[]; menHands: Box[]; cardsHand: Box[] } | null = null;
          const hits = (cr: Rect, boxes: readonly Box[] | undefined): boolean => {
            if (!boxes) return false;
            for (let i = 0; i < boxes.length; i++) {
              const br = rectOfBox(eyes, boxes[i]);
              if (br && overlaps(cr, br)) return true;
            }
            return false;
          };
          for (const [mx, my] of moves) {
            if (Math.abs(mx) + Math.abs(my) > most) break;
            const cand = {
              p: [old.p[0] + (right[0] * mx + up[0] * my) * depth, old.p[1] + (right[1] * mx + up[1] * my) * depth, old.p[2] + (right[2] * mx + up[2] * my) * depth] as Vec3,
              q: old.q,
              widthM: old.widthM,
              heightM: old.heightM,
            };
            if (!stillInView(eyes, cand) || plateHiddenByTableOrRail(eyes.eye, cand)) continue;
            const cr = rectOfPlacement(eyes, cand);
            // wholly in the view with the same room to its edges: a place at the edge is left by the next turn of the head,
            // and the plate would move twice (MEASURED, phase6.menu-in-hand's hands: moved at tick 88 and again at 89)
            if (!cr || !inside(cr, viewEdges, clear) || onWords(cr)) continue;
            if (hits(cr, d.input.faces) || hits(cr, menHands) || hits(cr, taken) || hits(cr, d.input.cardsHandObstacles) || hits(cr, d.input.reachObstacles) || hits(cr, d.input.softObstacles)) continue;
            if (cards && hits(cr, [cards])) continue;
            if (!ahead) {
              ahead = { faces: [], menHands: [], cardsHand: [] };
              const span = Math.min(240, Math.max(1, d.effEndTick - tick));
              if (span > 4) appendLineLookaheadRange(world, tick + 1, tick + span, c, ahead.faces, [], ahead.cardsHand, 4, ahead.menHands, cache, poseMemo);
            }
            if (hits(cr, ahead.faces) || hits(cr, ahead.menHands) || hits(cr, ahead.cardsHand)) continue;
            const distanceM = Math.hypot(cand.p[0] - eyes.eye[0], cand.p[1] - eyes.eye[1], cand.p[2] - eyes.eye[2]);
            const capM = old.heightM / Math.max(1e-6, d.input.heightCaps);
            return { ...cand, capM, capDegrees: (2 * Math.atan(capM / 2 / distanceM) * 180) / Math.PI, distanceM, atEdge: old.atEdge, forced: false, rect: cr };
          }
          return null;
        };
        // Keep one place across all parts unless it leaves the view.
        const offAFace = new Set<Caption>();
        for (const d of due) {
          const old = d.caption.place;
          const faceMoves = old !== null && old !== undefined && onAFace(old);
          if (faceMoves) offAFace.add(d.caption);
          if (old && stillInView(eyes, old) && !onHeldMenu(old) && !faceMoves) {
            const box = boxOfPlacement(old);
            taken.push(box);
            takenMeta.push({ box, effEndTick: d.effEndTick });
            slideTargets.delete(d.caption.lineId);
          } else {
            if (old) kept.set(d.caption, old);
            d.caption.place = null;
          }
        }
        for (const d of due) {
          if (!d.caption.place) {
            const old = kept.get(d.caption);
            const lineKey = `${d.caption.lineId}@${d.caption.fromTick}`;
            const pre = !old ? cache.preplaced.get(lineKey) : undefined;
            let found: Placement | null = null;
            if (pre) {
              cache.preplaced.delete(lineKey);
              const prevSpk = cache.lastSpeakerPlace.get(d.caption.speaker);
              const preMatchesPrev =
                (!prevSpk && !pre.prevP) ||
                (prevSpk !== undefined &&
                  pre.prevP !== null &&
                  Math.hypot(pre.prevP[0] - prevSpk.p[0], pre.prevP[1] - prevSpk.p[1], pre.prevP[2] - prevSpk.p[2]) < 0.01);
              const eyeDist = Math.hypot(hp[0] - pre.eyeP[0], hp[1] - pre.eyeP[1], hp[2] - pre.eyeP[2]);
              const qDot = Math.abs(hq[0] * pre.eyeQ[0] + hq[1] * pre.eyeQ[1] + hq[2] * pre.eyeQ[2] + hq[3] * pre.eyeQ[3]);
              if (preMatchesPrev && eyeDist < 0.04 && qDot > 0.995 && stillInView(eyes, pre.place)) {
                const pr = rectOfBox(eyes, boxOfPlacement(pre.place));
                let blocked = !!(pr && onWords(pr));
                if (pr) {
                  for (let i = 0; i < faces.length && !blocked; i++) {
                    const fr = rectOfBox(eyes, faces[i]);
                    if (fr && overlaps(pr, fr)) blocked = true;
                  }
                  for (let i = 0; i < taken.length && !blocked; i++) {
                    const tr = rectOfBox(eyes, taken[i]);
                    if (tr && overlaps(pr, tr)) blocked = true;
                  }
                  const cardPad = 0;
                  if (!blocked && cards) {
                    const cr = rectOfBox(eyes, cards);
                    if (cr && overlaps(pr, cr, cardPad)) blocked = true;
                  }
                  for (let i = 0; i < cardsHandObstacles.length && !blocked; i++) {
                    const hr = rectOfBox(eyes, cardsHandObstacles[i]);
                    if (hr && overlaps(pr, hr, cardPad)) blocked = true;
                  }
                  for (let i = 0; i < reachObstacles.length && !blocked; i++) {
                    const rr = rectOfBox(eyes, reachObstacles[i]);
                    if (rr && overlaps(pr, rr, cardPad)) blocked = true;
                  }
                }
                if (!blocked) found = pre.place;
              }
            }
            if (!found && !old) {
              const slot = cache.readySlot.get(d.caption.speaker);
              const prevSpk = cache.lastSpeakerPlace.get(d.caption.speaker);
              const matchesPrev =
                !prevSpk ||
                (slot !== undefined &&
                  Math.hypot(slot.place.p[0] - prevSpk.p[0], slot.place.p[1] - prevSpk.p[1], slot.place.p[2] - prevSpk.p[2]) < 0.01);
              if (slot && matchesPrev && tick - slot.tick <= 30 && d.input.widthCaps <= 22.5 && d.input.heightCaps <= 5.8) {
                const eyeDist = Math.hypot(hp[0] - slot.eyeP[0], hp[1] - slot.eyeP[1], hp[2] - slot.eyeP[2]);
                const qDot = Math.abs(hq[0] * slot.eyeQ[0] + hq[1] * slot.eyeQ[1] + hq[2] * slot.eyeQ[2] + hq[3] * slot.eyeQ[3]);
                if (eyeDist < 0.04 && qDot > 0.996) {
                  // Resize the pre-placed speaker slot to this line's exact plate dimensions (always <= pre-placed box).
                  const capM = slot.place.heightM / 5.8;
                  const cand: Placement = {
                    ...slot.place,
                    widthM: d.input.widthCaps * capM,
                    heightM: d.input.heightCaps * capM,
                  };
                  if (stillInView(eyes, cand)) {
                    const pr = rectOfBox(eyes, boxOfPlacement(cand));
                    let blocked = !!(pr && onWords(pr));
                    if (pr) {
                      for (let i = 0; i < faces.length && !blocked; i++) {
                        const fr = rectOfBox(eyes, faces[i]);
                        if (fr && overlaps(pr, fr)) blocked = true;
                      }
                      for (let i = 0; i < taken.length && !blocked; i++) {
                        const tr = rectOfBox(eyes, taken[i]);
                        if (tr && overlaps(pr, tr)) blocked = true;
                      }
                      const cardPad = prevSpk ? 0 : 0.09;
                      if (!blocked && cards) {
                        const cr = rectOfBox(eyes, cards);
                        if (cr && overlaps(pr, cr, cardPad)) blocked = true;
                      }
                      for (let i = 0; i < cardsHandObstacles.length && !blocked; i++) {
                        const hr = rectOfBox(eyes, cardsHandObstacles[i]);
                        if (hr && overlaps(pr, hr, cardPad)) blocked = true;
                      }
                      for (let i = 0; i < reachObstacles.length && !blocked; i++) {
                        const rr = rectOfBox(eyes, reachObstacles[i]);
                        if (rr && overlaps(pr, rr, cardPad)) blocked = true;
                      }
                    }
                    if (!blocked) found = cand;
                  }
                }
              }
            }
            if (!found && old && offAFace.has(d.caption)) {
              // B8442: the least move off the face, when one is free (see FACE_NUDGE_CLEAR_DEGREES).
              const nudged = nudgedOffFaces(old, d);
              if (nudged) {
                placedCaptionThisTick = true;
                found = nudged;
              }
            }
            if (!found) {
              placedCaptionThisTick = true;
              // B1710 (4) & B1755 (3): Single read-ahead placement across the line's length (faces, men's hands/fans at every 4-tick puppet step, flying cards).
              const reachEnv = activeReachBoxes(world, c);
              const laFaces = [...d.input.faces, ...reachEnv.heads];
              const laObs = [...(d.input.obstacles ?? []), ...reachEnv.hands];
              const laMenHands = [...menHands, ...reachEnv.hands];
              const laCardsHand = (d.input.cardsHandObstacles ?? []).slice();
              const span = Math.min(240, Math.max(1, d.effEndTick - tick));
              if (span > 4) {
                appendLineLookaheadRange(world, tick + 1, tick + span, c, laFaces, laObs, laCardsHand, 4, laMenHands, cache, poseMemo);
              }
              // B8442: a plate that lies on a face and has no free least move off it (nudgedOffFaces) is hung where the placer
              // would hang it afresh, not in the ring about its old place: that ring's places stand as near the face or the
              // view's edge as the old one (MEASURED, phase6.menu-in-hand's hands: 1.9 degrees at tick 88, out of view at 90).
              const lastPlace = offAFace.has(d.caption) ? null : (old ?? cache.lastSpeakerPlace.get(d.caption.speaker) ?? null);
              found = placeCaption(
                {
                  ...d.input,
                  faces: laFaces,
                  obstacles: laObs,
                  exactObstacles: laMenHands,
                  exactCardsHand: laCardsHand,
                  cardsHandObstacles: laCardsHand,
                  taken,
                  lastPlace,
                },
                c,
              );
            }
            const prevSpkFinal = !old ? cache.lastSpeakerPlace.get(d.caption.speaker) : undefined;
            if (
              prevSpkFinal &&
              hq[0] >= -0.35 &&
              Math.hypot(
                prevSpkFinal.p[0] - found.p[0],
                prevSpkFinal.p[1] - found.p[1],
                prevSpkFinal.p[2] - found.p[2],
              ) > 0.01
            ) {
              const distFound = Math.hypot(
                found.p[0] - eyes.eye[0],
                found.p[1] - eyes.eye[1],
                found.p[2] - eyes.eye[2],
              );
              const distPrev = Math.hypot(
                prevSpkFinal.p[0] - eyes.eye[0],
                prevSpkFinal.p[1] - eyes.eye[1],
                prevSpkFinal.p[2] - eyes.eye[2],
              );
              if (distFound > 1e-4 && distPrev > 1e-4) {
                const sc = distPrev / distFound;
                const cand: Placement = {
                  ...found,
                  p: prevSpkFinal.p,
                  q: prevSpkFinal.q,
                  widthM: found.widthM * sc,
                  heightM: found.heightM * sc,
                  atEdge: prevSpkFinal.atEdge,
                };
                if (stillInView(eyes, cand)) {
                  const cr = rectOfPlacement(eyes, cand);
                  if (cr) {
                    const hitsAny = (boxes: readonly Box[] | undefined): boolean => {
                      if (!boxes) return false;
                      for (let i = 0; i < boxes.length; i++) {
                        const br = rectOfBox(eyes, boxes[i]);
                        if (br && overlaps(cr, br)) return true;
                      }
                      return false;
                    };
                    let blocked =
                      onWords(cr) ||
                      hitsAny(d.input.faces) ||
                      hitsAny(menHands) ||
                      hitsAny(taken) ||
                      hitsAny(d.input.cardsHandObstacles) ||
                      hitsAny(d.input.reachObstacles) ||
                      hitsAny(d.input.softObstacles);
                    if (!blocked) {
                      const span = Math.min(240, Math.max(1, d.effEndTick - tick));
                      if (span > 4) {
                        const raFaces: Box[] = [];
                        const raObs: Box[] = [];
                        const raMenHands: Box[] = [];
                        const raCardsHand: Box[] = [];
                        appendLineLookaheadRange(world, tick + 1, tick + span, c, raFaces, raObs, raCardsHand, 4, raMenHands, cache, poseMemo);
                        blocked = hitsAny(raFaces) || hitsAny(raMenHands) || hitsAny(raCardsHand);
                      }
                    }
                    if (!blocked) {
                      found = {
                        ...cand,
                        atEdge: prevSpkFinal.atEdge,
                        obstacleHit: false,
                        softHit: false,
                      };
                    }
                  }
                }
              }
            }
            cache.lastSpeakerPlace.set(d.caption.speaker, {
              p: found.p,
              q: found.q,
              atEdge: found.atEdge,
              widthM: found.widthM,
              heightM: found.heightM,
            });
            if (found.softHit) softBlocked.set(d.caption.lineId, "soft");
            else if (found.obstacleHit) softBlocked.set(d.caption.lineId, "obs");
            else softBlocked.delete(d.caption.lineId);
            d.caption.place = {
              p: found.p,
              q: found.q,
              widthM: found.widthM,
              heightM: found.heightM,
              atEdge: found.atEdge,
              sinceTick: tick,
            };
            const placedBox = boxOfPlacement(d.caption.place);
            taken.push(placedBox);
            takenMeta.push({ box: placedBox, effEndTick: d.effEndTick });
          }
          now.push(d.caption);
        }
        // Compute minimum 2D gap between any active caption and any man's face so intermediate ticks can skip headBox when far away.
        let minFaceGap = Infinity;
        const faceRects = faces.map((f) => rectOfBox(eyes, f));
        for (const cap of now) {
          if (!cap.place) continue;
          const br = rectOfBox(eyes, boxOfPlacement(cap.place));
          if (!br) continue;
          for (let i = 0; i < faceRects.length; i++) {
            const hr = faceRects[i];
            if (!hr) continue;
            const gx = Math.max(0, Math.max(br.x0 - hr.x1, hr.x0 - br.x1));
            const gy = Math.max(0, Math.max(br.y0 - hr.y1, hr.y0 - br.y1));
            const g = Math.max(gx, gy);
            if (g < minFaceGap) minFaceGap = g;
          }
        }
        cache.lastMinFaceGap = minFaceGap;
      }
    }
  }
  u.captions = now;

  // B1710 (6): Sliced pre-placing for upcoming lines (both world.talk.speaking before part 0 starts and
  // world.talk.coming) so a line's arrival tick only shows the plate. Runs at most 1 deterministic slice per tick.
  const coming = world.talk?.coming;
  if (u.captionsOn && !placedCaptionThisTick && world.men && ((coming && coming.length > 0) || world.talk.speaking.length > 0)) {
    // Drop stale preplaceJob if its line was cut or already reached its first caption tick.
    if (cache.preplaceJob) {
      const jk = cache.preplaceJob.key;
      const stillPending =
        cache.preplaceJob.startTick > tick &&
        (world.talk.speaking.some(
          (l) => l.what === "line" && (l.cutTick === null || l.cutTick > tick) && l.lineId === cache.preplaceJob!.lineId,
        ) ||
          (coming ? coming.some((l) => l.cutTick === null && l.lineId === cache.preplaceJob!.lineId) : false));
      if (!stillPending || cache.preplaced.has(jk)) cache.preplaceJob = null;
    }
    if (!cache.preplaceJob) {
      let best: {
        lineId: string;
        speaker: ManName;
        firstPartTick: number;
        endTick: number;
        maxW: number;
        maxH: number;
      } | null = null;
      const consider = (lineId: string, speaker: ManName, startTick: number, endTick: number) => {
        const info = getLineInfo(lineId, startTick, endTick, c);
        if (!info || info.parts.length === 0 || info.maxW <= 0 || info.maxH <= 0) return;
        const firstPartTick = info.parts[0].startTick;
        if (firstPartTick <= tick || firstPartTick - tick > 12) return;
        for (const pre of cache.preplaced.values()) {
          if (pre.lineId === lineId && pre.firstPartTick === firstPartTick) return;
        }
        if (!best || firstPartTick < best.firstPartTick) {
          best = { lineId, speaker, firstPartTick, endTick, maxW: info.maxW, maxH: info.maxH };
        }
      };
      for (const l of world.talk.speaking) {
        if (l.what !== "line" || (l.cutTick !== null && l.cutTick <= tick)) continue;
        consider(l.lineId, l.speaker, l.startTick, l.cutTick !== null ? Math.min(l.cutTick, l.endTick) : l.endTick);
      }
      if (coming) {
        for (const l of coming) {
          if (l.cutTick !== null) continue;
          consider(l.lineId, l.speaker, l.startTick, l.endTick);
        }
      }
      if (best) {
        const b = best as {
          lineId: string;
          speaker: ManName;
          firstPartTick: number;
          endTick: number;
          maxW: number;
          maxH: number;
        };
        const lead = b.firstPartTick - tick;
        const nSlices = Math.min(4, Math.max(0, lead - 1));
        const span = Math.min(240, Math.max(1, b.endTick - b.firstPartTick));
        const sliceRanges: [number, number][] = [];
        if (nSlices > 0) {
          for (let s = 0; s < nSlices; s++) {
            const lo = b.firstPartTick + 1 + Math.floor((span * s) / nSlices);
            const hi = b.firstPartTick + Math.floor((span * (s + 1)) / nSlices);
            if (hi >= lo) sliceRanges.push([lo, hi]);
          }
        }
        const reachEnv = activeReachBoxes(world, c);
        cache.preplaceJob = {
          key: `${b.lineId}@${b.firstPartTick}`,
          lineId: b.lineId,
          speaker: b.speaker,
          startTick: b.firstPartTick,
          endTick: b.endTick,
          widthCaps: b.maxW,
          heightCaps: b.maxH,
          sliceRanges,
          sliceIdx: 0,
          faces: reachEnv.heads.slice(),
          obstacles: reachEnv.hands.slice(),
          menHands: reachEnv.hands.slice(),
          cardsHandObstacles: [],
        };
      }
    }
    const job = cache.preplaceJob;
    if (job) {
      if (job.sliceIdx < job.sliceRanges.length) {
        const [fromT, toT] = job.sliceRanges[job.sliceIdx];
        appendLineLookaheadRange(world, fromT, toT, c, job.faces, job.obstacles, job.cardsHandObstacles, 4, job.menHands, cache);
        job.sliceIdx++;
      } else {
        if (job.sliceRanges.length === 0) {
          const span = Math.min(240, Math.max(1, job.endTick - job.startTick));
          appendLineLookaheadRange(
            world,
            job.startTick + 1,
            job.startTick + span,
            c,
            job.faces,
            job.obstacles,
            job.cardsHandObstacles,
            4,
            job.menHands,
            cache,
          );
        }
        const eyes = eyesView(inputs.head, c, inputs.headsetField);
        const { cardsHandObstacles, reachObstacles, restObstacles } = trialEPlayerObstacles(world, c);
        reserveCardRoutes(world, c, cardsHandObstacles, reachObstacles);
        cardsHandObstacles.push(...job.cardsHandObstacles);
        const cards = playerCardsBox(world);
        const startWorld = { ...world, tick: job.startTick + 1 };
        const speakerBox = headBox(startWorld, job.speaker, c);
        const lastPlace = cache.lastSpeakerPlace.get(job.speaker) ?? null;
        const { guide, handName } = liveWords(world, eyes, c, tick + 1, cards);
        const placed = placeCaption(
          {
            view: eyes,
            guide,
            handName,
            speaker: speakerBox,
            faces: job.faces.length > 0 ? job.faces : MEN.map((m) => headBox(startWorld, m, c)),
            cardsHandObstacles,
            exactCardsHand: cardsHandObstacles,
            reachObstacles,
            obstacles: job.obstacles,
            exactObstacles: job.menHands,
            tableObstacles: [],
            softObstacles: restObstacles,
            cards,
            taken: [],
            textScale: TRIAL_E_TEXT_SCALE,
            widthCaps: job.widthCaps,
            heightCaps: job.heightCaps,
            lastPlace,
          },
          c,
        );
        const hp = inputs.head.p;
        const hq = inputs.head.q;
        const preActionsKey = `${world.men.Sal.action}|${world.men.Vince.action}|${world.men.Donnie.action}`;
        cache.preplaced.set(job.key, {
          lineId: job.lineId,
          firstPartTick: job.startTick,
          place: placed,
          eyeP: [hp[0], hp[1], hp[2]],
          eyeQ: [hq[0], hq[1], hq[2], hq[3]],
          prevP: lastPlace ? [lastPlace.p[0], lastPlace.p[1], lastPlace.p[2]] : null,
          actionsKey: preActionsKey,
        });
        if (cache.preplaced.size > 16) {
          const oldest = cache.preplaced.keys().next().value;
          if (oldest !== undefined) cache.preplaced.delete(oldest);
        }
        cache.preplaceJob = null;
      }
    }
  }

  // B555 (4): Refusal plate uses the caption's own placer at look.lens.focusM, >= 24 px above 720 bottom,
  // and clear of every face, man's hand, player hand, held card, and active caption.
  const activeRefusal = (u as { refusalLine?: string | null }).refusalLine ?? null;
  if (activeRefusal) {
    const eyes = eyesView(inputs.head, c, inputs.headsetField);
    const drawn = { ...world, tick: tick + 1 };
    const { faces, menHands } = menFacesAndObstacles(drawn, c, undefined, cache);
    const pHands = playerHandObstacles(world, 0.065, true);
    const cards = playerCardsBox(world);
    const taken = now.filter((cap) => cap.place).map((cap) => boxOfPlacement(cap.place!));
    const size = handNameSize(activeRefusal);
    // B912 (6): anchor refusal plate beside the reaching hand (20–60 px from hand box at 1280x720),
    // on the side away from the men's faces, never over a face or active speech plate.
    const lWrist = world.hands.left?.wrist;
    const rWrist = world.hands.right?.wrist;
    const reachSide: "left" | "right" =
      lWrist && rWrist ? (lWrist.p[2] <= rWrist.p[2] ? "left" : "right") : lWrist ? "left" : "right";
    const reachWrist = reachSide === "left" ? lWrist : rWrist;
    let anchor: Box = {
      min: [-0.001, c.seat.tableHeightM + 0.28, -0.45],
      max: [0.001, c.seat.tableHeightM + 0.282, -0.448],
    };
    if (reachWrist) {
      const fwd = turn([0, 0, -0.09], reachWrist.q);
      const palm: Vec3 = [reachWrist.p[0] + fwd[0], reachWrist.p[1] + fwd[1], reachWrist.p[2] + fwd[2]];
      const awayX = reachSide === "left" ? -0.145 : 0.145;
      anchor = {
        min: [palm[0] + awayX - 0.001, palm[1] - 0.06, palm[2] - 0.001],
        max: [palm[0] + awayX + 0.001, palm[1] - 0.058, palm[2] + 0.001],
      };
    }
    const baseInput: PlacerInput = {
      view: eyes,
      guide: helpRectForView(world, eyes, c, tick + 1),
      speaker: anchor,
      faces,
      obstacles: [...menHands, ...pHands],
      cards,
      taken,
      widthCaps: size.widthCaps,
      heightCaps: size.heightCaps,
      distanceM: look.lens.focusM,
      bottomMarginDegrees: 2.4,
      ignoreHeldMargin: true,
      headRoomDegrees: 2.5,
    };
    let placed = placeCaption(baseInput, c);
    if (placed.forced) {
      // If table props (pot/served orders) leave no free slot, guarantee zero overlap with faces, hands, and held cards.
      const handsOnly: Box[] = [...pHands];
      for (const man of MEN) {
        const p = manPose(drawn, man, c);
        const limb = 0.027 * (p.headRadius / CHARACTERS[man].build.headTop);
        for (const [hp, holds] of [[p.handL, p.holdsL], [p.handR, p.holdsR]] as [Vec3, string | null][]) {
          const holdingCards = holds === "cards" || holds === "card";
          const r = Math.max(limb * 1.2, holdingCards ? 0.075 : 0.055);
          const topExtra = holdingCards ? 0.07 : 0;
          handsOnly.push({
            min: [hp[0] - r, hp[1] - r, hp[2] - r],
            max: [hp[0] + r, hp[1] + r + topExtra, hp[2] + r],
          });
        }
      }
      placed = placeCaption({ ...baseInput, obstacles: handsOnly }, c);
    }
    (u as { refusalPlace?: Placement | null }).refusalPlace = placed;
  } else {
    (u as { refusalPlace?: Placement | null }).refusalPlace = null;
  }
};

/**
 * B2099 (2): Re-places the world's active captions against a non-eyes drawn camera view
 * (e.g. room.v1 for film capture) without mutating `world.ui.captions`.
 * When `view` is null (the player's eyes / live play), returns `world.ui.captions` untouched.
 */
export const captionsForView = (
  world: Readonly<World>,
  view: SeatView | null,
  c: ShowcaseConfig,
): Caption[] => {
  const existing = world.ui.captions;
  if (!view || !world.ui.captionsOn || existing.length === 0 || !world.men) return existing;
  const cache = uiCacheOf(world);
  const { faces, obstacles } = menFacesAndObstacles(world, c, undefined, cache);
  const cards = playerCardsBox(world);
  const { cardsHandObstacles, reachObstacles, restObstacles } = trialEPlayerObstacles(world, c);
  const taken: Box[] = [];
  const out: Caption[] = [];
  const guide = helpRectForView(world, view, c);
  const handName = handNameRect(world, view, c, cards);
  for (const cap of existing) {
    const sz = captionSize(cap.text.split("\n"), c);
    const placed = placeCaption(
      {
        view,
        guide,
        handName,
        speaker: faces[MEN.indexOf(cap.speaker)],
        faces,
        cardsHandObstacles,
        reachObstacles: restObstacles.length > 0 ? [...reachObstacles, ...restObstacles] : reachObstacles,
        obstacles,
        tableObstacles: [],
        softObstacles: [],
        cards,
        taken: taken.length > 0 ? taken : undefined,
        textScale: TRIAL_E_TEXT_SCALE,
        widthCaps: sz.widthCaps,
        heightCaps: sz.heightCaps,
      },
      c,
    );
    taken.push(boxOfPlacement(placed));
    out.push({ ...cap, place: { ...placed, sinceTick: cap.place?.sinceTick ?? world.tick } });
  }
  return out;
};

// The drawing, in a browser only: the file with three.js in it is loaded by build and by nothing else.
let words: { draw(world: Readonly<World>, frame: FrameInfo): void; ready: Promise<void> } | null = null;
const build = async (stage: Stage, ctx: Ctx): Promise<void> => {
  const { buildWords } = await import("./words3d");
  words = buildWords(stage, ctx);
  await words.ready;
};
const draw = (world: Readonly<World>, frame: FrameInfo): void => {
  if (words) words.draw(world, frame);
};

export const system: System = { name: "ui", slot: "ui", init, step, build, draw };
