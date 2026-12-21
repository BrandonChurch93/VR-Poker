// The house card under the player's fingers (kit/13-SHOP.md, section 3: "The player picks it up in one hand and
// taps it with a fingertip of the other, or taps it where it lies").
//
// Two things are worked out here from the world alone, with no drawing:
//   1. where the card is: in the hand that holds it (the thing's own place, which the table's system keeps in
//      the grip), tilted up on the felt when it is open and not held, or lying where it was left;
//   2. what an index fingertip does to it: the spot of the printed face it is over, and the press a tap there
//      gives (`shop.tile:<id>`, `shop.category:<name>`, `shop.buy`, `shop.back`, or `shop.card.pick` on a card
//      that is not open).
// The drawing (src/shop/draw3d.ts) places the card by the same `cardPoseOfWorld`, so the finger and the picture agree.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import type { FiveFingers, HandSide, Pose, Quat, Vec3, World } from "../core/world";
import { qConj, qMul, qNorm, rot, sub, toRoom } from "../hands/math";
import { HAND, fingerChain, shownCurls } from "../hands/skeleton";
import { hitTestHouseCardUv, type HouseCardHitResult, type UvBox } from "./card";
import { SHOP_CATEGORIES, SHOP_ITEM_BY_ID, type ShopCategory, type ShopItemId } from "./catalog";
import type { HouseCardState } from "./menu";

/** The house card's state as `world.shop` holds it (the face the engine mirrored on its last step). */
export const cardStateOfWorld = (world: Readonly<World>, c: ShowcaseConfig = defaultConfig): HouseCardState => {
  const face = world.shop?.card;
  const isCategory = (cat: unknown): cat is ShopCategory => typeof cat === "string" && (SHOP_CATEGORIES as readonly string[]).includes(cat);
  const category = face && isCategory(face.category) ? face.category : (c.shop.categories[0] as ShopCategory);
  const idOf = (id: unknown): ShopItemId | null => (typeof id === "string" && SHOP_ITEM_BY_ID.has(id as ShopItemId) ? (id as ShopItemId) : null);
  const selected = idOf(face?.selected);
  return {
    open: world.shop?.cardOpen === true,
    pickedUpTonight: world.shop?.cardOpen === true,
    category,
    view: face?.view === "detail" && selected ? "detail" : "grid",
    selectedItemId: selected,
    hoveredItemId: idOf(face?.hovered),
    detailFocus: face?.focus === "buy" || face?.focus === "back" ? face.focus : null,
  };
};

export const CARD_WIDTH_M = 0.19;
export const CARD_HEIGHT_M = 0.125;
export const CARD_THICKNESS_M = 0.0016;

/** How the card is placed: in a hand, open on the felt, or lying where it was left. */
export type CardHow = "held" | "open on the felt" | "lying";
export interface CardPose extends Pose {
  scale: number;
  how: CardHow;
  /** The hand that holds it, or null. */
  heldBy: HandSide | null;
}

const finite = (v: readonly number[] | undefined, n: number): boolean => Array.isArray(v) && v.length === n && v.every((x) => typeof x === "number" && Number.isFinite(x));

/** The turn of three.js's Euler angles in the order XYZ, as a quaternion. */
export const quatOfEulerXYZ = (rx: number, ry: number, rz: number): Quat => {
  const qx: Quat = [Math.sin(rx / 2), 0, 0, Math.cos(rx / 2)];
  const qy: Quat = [0, Math.sin(ry / 2), 0, Math.cos(ry / 2)];
  const qz: Quat = [0, 0, Math.sin(rz / 2), Math.cos(rz / 2)];
  return qNorm(qMul(qMul(qx, qy), qz));
};

/** The open card on the felt, when no hand holds it: between the resting hands, tilted toward the seat. */
export const openCardFeltPose = (c: ShowcaseConfig = defaultConfig): { p: Vec3; rot: Vec3; scale: number } => ({
  p: [0.0, c.seat.tableHeightM + 0.026, 0.24],
  rot: [0.36, 0, 0],
  scale: 0.86,
});

/** Where the house card is in this world, or null when it is not in the room. */
export const cardPoseOfWorld = (world: Readonly<World>, c: ShowcaseConfig = defaultConfig): CardPose | null => {
  const hc = world.things?.list?.find((t) => t.kind === "house_card" && t.where !== "away") ?? null;
  if (!hc || !finite(hc.p, 3)) return null;
  const q: Quat = finite(hc.q, 4) && hc.q.some((x) => x !== 0) ? qNorm([hc.q[0], hc.q[1], hc.q[2], hc.q[3]]) : [0, 0, 0, 1];
  // Held: the hands say the hand holds it and the table has put it in the grip.
  if ((hc.heldBy === "left" || hc.heldBy === "right") && world.hands?.[hc.heldBy]?.holds === hc.id) return { p: [hc.p[0], hc.p[1], hc.p[2]], q, scale: 1, how: "held", heldBy: hc.heldBy };
  if (world.shop?.cardOpen) {
    const open = openCardFeltPose(c);
    return { p: open.p, q: quatOfEulerXYZ(open.rot[0], open.rot[1], open.rot[2]), scale: open.scale, how: "open on the felt", heldBy: null };
  }
  // Lying: a hair above the thing's own place, so the printed face is not in the felt.
  return { p: [hc.p[0], hc.p[1] + 0.0009, hc.p[2]], q, scale: 1, how: "lying", heldBy: null };
};

// The two things `cardLocal` works with when it is handed an array to write into: the card's turn turned back, and
// the point as it stands from the card's middle. Written anew on each such call, read at once, never given out.
const LOCAL_TURN: Quat = [0, 0, 0, 1];
const LOCAL_FROM: Vec3 = [0, 0, 0];
/**
 * A point of the room in the card's own frame, in metres of the card as it is printed (the scale taken out).
 * Handed `out`, it writes the point there and makes no array; handed none, it makes the arrays it always made. The
 * sums are the same ones in the same order either way (the hands' `qConj`, `sub` and `rot`), so the same bits:
 * held in tests/shop.finger-alloc.test.ts. `out` may not be `room`.
 */
export const cardLocal = (pose: CardPose, room: Vec3, out?: Vec3): Vec3 => {
  if (!out) {
    const l = rot(qConj(pose.q), sub(room, pose.p));
    return [l[0] / pose.scale, l[1] / pose.scale, l[2] / pose.scale];
  }
  LOCAL_TURN[0] = -pose.q[0];
  LOCAL_TURN[1] = -pose.q[1];
  LOCAL_TURN[2] = -pose.q[2];
  LOCAL_TURN[3] = pose.q[3];
  LOCAL_FROM[0] = room[0] - pose.p[0];
  LOCAL_FROM[1] = room[1] - pose.p[1];
  LOCAL_FROM[2] = room[2] - pose.p[2];
  rot(LOCAL_TURN, LOCAL_FROM, out);
  out[0] = out[0] / pose.scale;
  out[1] = out[1] / pose.scale;
  out[2] = out[2] / pose.scale;
  return out;
};
/** The point of the printed face with the texture's (u, v), in the room. */
export const cardPointOfUv = (pose: CardPose, u: number, v: number, lift = 0): Vec3 => {
  const local: Vec3 = [(u - 0.5) * CARD_WIDTH_M * pose.scale, (CARD_THICKNESS_M * 0.5) * pose.scale + lift, (0.5 - v) * CARD_HEIGHT_M * pose.scale];
  const r = rot(pose.q, local);
  return [pose.p[0] + r[0], pose.p[1] + r[1], pose.p[2] + r[2]];
};

/** The numbers of a touch, metres. A fingertip is a ball of the hand's own radius (src/hands/skeleton.ts). */
export const TOUCH = {
  /** The skin of the fingertip is this near the face, or nearer: it touches. */
  touchM: 0.004,
  /** It may be pushed this far through the face and still be read as a touch (a card has no body to stop a tracked finger). */
  throughM: 0.03,
  /** Nearer than this over a tile: the tile is pointed at. */
  hoverM: 0.045,
  /** A fingertip has to have been this far off the face before its next touch is a tap. */
  armM: 0.012,
  /** Seconds between two taps of one hand. */
  againSeconds: 0.2,
  /** A tap is the finger's doing: the fingertip itself comes at the face at least this fast, metres a second... */
  tipTowardMetresPerSecond: 0.03,
  /** ...and the card is not being swung into it: the card's middle moves no faster than this. A touch that is not a tap has to leave the face before the next one counts. */
  cardStillMetresPerSecond: 0.3,
} as const;

export interface FingerOnCard {
  side: HandSide;
  /** The texture's u and v under the fingertip (0 to 1 on the face), or null when it is not over the face. */
  uv: [number, number] | null;
  /** Metres from the fingertip's skin to the face, along the face's own normal; under 0 when it is through it. */
  gapM: number;
  touching: boolean;
  /** What is printed there. */
  hit: HouseCardHitResult;
  /** The middle of the fingertip, room space; null when the hand gives none. */
  tip: Vec3 | null;
}

/**
 * The four points the index's chain is written into (the lead's B2045, 4): the hands' `fingerChain` fills the
 * points handed to it and makes none. The chain is read at once, its tip turned into the room as a new point, and
 * nothing of these four is kept or given out. Before, a new chain was made on every tick for each hand: 4.98 MB
 * over 7,200 ticks, MEASURED by the hands' builder. Held in tests/shop.touchtip-alloc.test.ts.
 */
const INDEX_CHAIN: Vec3[] = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
];

/**
 * The middle of the index fingertip, room space: the one point of the hand a touch is read from. It is
 * `handPoints(side, wrist, pinch, curl).tips[1]` of src/hands/skeleton.ts by the same steps in the same order (the
 * shown curls, the index's chain, the chain's tip turned into the room), so the same number to the last bit; the
 * thumb's chain, the three other fingers', the knuckles and the pinch point are not made (the lead's B1449, 3: this
 * read stood at 2.72 s of the shop's 3.53 s in a night's take, MEASURED by the sound's owner). Held against
 * handPoints in tests/shop.touchtip.test.ts. Handed `out`, the point is written there and no array is made for it
 * (the hands' `toRoom` writes into the array it is handed); handed none, the point is a new array.
 */
export const indexTipOf = (side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers, out?: Vec3): Vec3 => toRoom(wrist, fingerChain(side, 1, shownCurls(pinch, curl)[1], INDEX_CHAIN)[3], out);

/** Nothing is printed there. One object for every answer that says so: it is never written to. */
const NO_HIT: HouseCardHitResult = Object.freeze({ kind: "none" }) as HouseCardHitResult;

/**
 * An answer of `fingerOnCard` that is kept and written anew on each call, with the arrays it writes into (the
 * lead's B2078, 4). `f` is the answer; `f.uv` is `uv` or null, `f.tip` is `tip` or null; `local` is the fingertip
 * in the card's own frame. Whoever keeps one reads `f` before the next call with it and gives out copies only.
 */
export interface KeptFinger {
  f: FingerOnCard;
  uv: [number, number];
  tip: Vec3;
  local: Vec3;
}
export const keptFinger = (side: HandSide): KeptFinger => ({ f: { side, uv: null, gapM: Infinity, touching: false, hit: NO_HIT, tip: null }, uv: [0, 0], tip: [0, 0, 0], local: [0, 0, 0] });

/** The answer that says there is no fingertip to read, or none over the face: new, or written into the kept one. */
const fingerOff = (side: HandSide, gapM: number, tip: Vec3 | null, kept: KeptFinger | undefined): FingerOnCard => {
  if (!kept) return { side, uv: null, gapM, touching: false, hit: NO_HIT, tip };
  const f = kept.f;
  f.side = side;
  f.uv = null;
  f.gapM = gapM;
  f.touching = false;
  f.hit = NO_HIT;
  f.tip = tip;
  return f;
};

/**
 * Where the index fingertip of one hand is against the card.
 *
 * Handed `kept`, it writes its answer into `kept.f` and makes no array and no object here: the fingertip goes into
 * `kept.tip`, its place on the card into `kept.local`, the u and v into `kept.uv` (the lead's B2078, 4; before, each
 * call made the answer, the answer for "nothing", the fingertip, three arrays for the card's frame and the u and v:
 * 10.47 MB of a night of 7,200 ticks by one reading of a heap probe, Dec 6). Handed none, the answer and its arrays
 * are new, as they were.
 * The numbers are the same bits either way. Held in tests/shop.finger-alloc.test.ts.
 */
export const fingerOnCard = (world: Readonly<World>, side: HandSide, pose: CardPose, state: Readonly<HouseCardState>, c: ShowcaseConfig = defaultConfig, kept?: KeptFinger): FingerOnCard => {
  const hand = world.hands?.[side];
  if (!hand || !hand.wrist || !finite(hand.wrist.p, 3) || !finite(hand.wrist.q, 4) || !finite(hand.curl, 5) || !Number.isFinite(hand.pinch)) return fingerOff(side, Infinity, null, kept);
  const tip = indexTipOf(side, hand.wrist, hand.pinch, hand.curl, kept?.tip);
  if (!finite(tip, 3)) return fingerOff(side, Infinity, null, kept);
  const l = cardLocal(pose, tip, kept?.local);
  const u = l[0] / CARD_WIDTH_M + 0.5;
  const v = 0.5 - l[2] / CARD_HEIGHT_M;
  const gapM = (l[1] - CARD_THICKNESS_M * 0.5) * pose.scale - HAND.tipRadius;
  if (u < 0 || u > 1 || v < 0 || v > 1) return fingerOff(side, gapM, tip, kept);
  const touching = gapM <= TOUCH.touchM && gapM >= -TOUCH.throughM;
  const hit = hitTestHouseCardUv(u, v, state, c);
  if (!kept) return { side, uv: [u, v], gapM, touching, hit, tip };
  const f = kept.f;
  kept.uv[0] = u;
  kept.uv[1] = v;
  f.side = side;
  f.uv = kept.uv;
  f.gapM = gapM;
  f.touching = touching;
  f.hit = hit;
  f.tip = tip;
  return f;
};

/** What the reading remembers of one hand between ticks. */
interface FingerLatch {
  /** The fingertip has been off the face since its last touch. */
  armed: boolean;
  lastTapTick: number;
  /** Where the fingertip was on the tick before, room space: the latch's own array, written anew each tick. */
  tipBefore: Vec3;
  /** There was a fingertip on the tick before. */
  hasTipBefore: boolean;
  middleArmed: boolean;
  middleBefore: Vec3;
  middleTick: number;
}

// B14184: with both controller buttons released the middle pad can stop the
// solid hand at the felt while the index is still 8 mm above the closed card.
// Only this pad hitting the paper on the felt can stand in for the index.
// Never supply a UV, a menu selection or a purchase from the middle finger.
const middleTip: Vec3 = [0, 0, 0];
const middleLocal: Vec3 = [0, 0, 0];
const middleOnFelt = (world: Readonly<World>, side: HandSide, pose: CardPose, f: FingerOnCard,
  l: FingerLatch, tick: number, c: ShowcaseConfig): boolean => {
  const h = world.hands[side], m = world.hands.more?.[side];
  const consecutive = l.middleTick === tick - 1;
  l.middleTick = -Infinity;
  if (!consecutive) l.middleArmed = false;
  // Only the headset's relaxed controller pose (controllerHand), not a
  // scripted point, a fist closing around a thing or a hand catching up.
  if (!world.hands.more?.bodyWithHead || !m || m.recovering || !h.tracked || h.holds || h.pinch !== 0 ||
      h.curl[0] !== 0.3 || h.curl[1] !== 0.25 || h.curl[2] !== 0.3 || h.curl[3] !== 0.3 || h.curl[4] !== 0.3 ||
      !f.uv || !f.tip || f.touching || f.gapM <= TOUCH.touchM || pose.how !== "lying") return false;
  const felt = c.seat.tableHeightM;
  if (pose.p[1] < felt || pose.p[1] > felt + CARD_THICKNESS_M || Math.abs(pose.q[0]) + Math.abs(pose.q[2]) > 1e-5) return false;
  // shownCurls leaves the relaxed middle curl unchanged. Reuse the chain
  // and scratch points just as indexTipOf does; only the latch survives.
  toRoom(h.wrist, fingerChain(side, 2, h.curl[2], INDEX_CHAIN)[3], middleTip);
  const a = cardLocal(pose, middleTip, middleLocal);
  if (Math.abs(a[0]) + HAND.tipRadius > CARD_WIDTH_M / 2 || Math.abs(a[2]) + HAND.tipRadius > CARD_HEIGHT_M / 2) return false;
  const gap = a[1] - CARD_THICKNESS_M / 2 - HAND.tipRadius;
  const last = l.middleBefore, down = last[1] - middleTip[1];
  const across = Math.hypot(last[0] - middleTip[0], last[2] - middleTip[2]);
  last[0] = middleTip[0]; last[1] = middleTip[1]; last[2] = middleTip[2];
  l.middleTick = tick;
  if (gap >= TOUCH.armM) l.middleArmed = true;
  if (!l.middleArmed || gap > 0) return false;
  // Record the actual crossing of the printed face, not the last fraction
  // of the stroke after the pad is already in the paper and the felt stops it.
  l.middleArmed = false;
  if (middleTip[1] - HAND.tipRadius < felt - 1e-6 || f.gapM >= TOUCH.armM ||
      down * c.clock.tickHz < TOUCH.tipTowardMetresPerSecond || across > down) return false;
  for (const thing of world.things.list) {
    if (thing.kind === "house_card") return thing.where === "table" && thing.asleep && thing.data.on === "felt";
  }
  return false;
};
/** A copy of an answer that stands whatever is read later. */
const copyOfFinger = (f: FingerOnCard): FingerOnCard => ({ side: f.side, uv: f.uv ? [f.uv[0], f.uv[1]] : null, gapM: f.gapM, touching: f.touching, hit: f.hit, tip: f.tip ? [f.tip[0], f.tip[1], f.tip[2]] : null });
export interface CardTouchReader {
  /**
   * The presses the player's fingers give the card on this tick, in order. `state` is the card as it is before
   * them. A hand that holds the card does not tap it.
   */
  read(world: Readonly<World>, tick: number, state: Readonly<HouseCardState>, xrBlocked?: boolean): string[];
  /** What was read last: for tests and proof tools. */
  last(): { pose: CardPose | null; fingers: FingerOnCard[]; presses: string[] };
  reset(): void;
}

export const createCardTouchReader = (c: ShowcaseConfig = defaultConfig): CardTouchReader => {
  const newLatch = (): FingerLatch => ({ armed: false, lastTapTick: -Infinity, tipBefore: [0, 0, 0], hasTipBefore: false,
    middleArmed: false, middleBefore: [0, 0, 0], middleTick: -Infinity });
  const fresh = (): Record<HandSide, FingerLatch> => ({ left: newLatch(), right: newLatch() });
  let cardBefore: Vec3 | null = null;
  let latch = fresh();
  // Unlike ordinary stroke history, a visibility interruption survives a missing card pose.
  const buyNeedsClear: Record<HandSide, boolean> = { left: false, right: false };
  // Each hand's answer is kept and written anew on each tick (B2078, 4): `fingerOnCard` makes nothing for it. What
  // has to outlast the tick is copied: the fingertip into the latch's own array, and `last()` gives copies.
  const keptFingers: Record<HandSide, KeptFinger> = { left: keptFinger("left"), right: keptFinger("right") };
  let heldBefore: HandSide | null = null;
  let hovered: string | null = null;
  // The plate (BUY or BACK) a fingertip tapped last, and where it stood on the face. While that fingertip has not
  // left the rectangle it lights no tile: BACK shuts the big view, a tile of the first view stands where the plate
  // stood, and the finger that only tapped the plate is not pointing at that tile (B1305, 3). It has left when it is
  // no longer over the rectangle at pointing distance; a tap there is a tap all the same.
  let plateTapped: { side: HandSide; box: UvBox } | null = null;
  let seen: { pose: CardPose | null; fingers: FingerOnCard[]; presses: string[] } = { pose: null, fingers: [], presses: [] };
  const again = Math.max(1, Math.round(TOUCH.againSeconds * c.clock.tickHz));

  return {
    read(world, tick, state, xrBlocked) {
      if (xrBlocked) buyNeedsClear.left = buyNeedsClear.right = true;
      const presses: string[] = [];
      const pose = cardPoseOfWorld(world, c);
      if (!pose) {
        seen = { pose: null, fingers: [], presses };
        heldBefore = null;
        cardBefore = null;
        latch = fresh();
        plateTapped = null;
        return presses;
      }
      const hz = c.clock.tickHz;
      const cardSpeed = cardBefore ? Math.hypot(pose.p[0] - cardBefore[0], pose.p[1] - cardBefore[1], pose.p[2] - cardBefore[2]) * hz : 0;
      cardBefore = [pose.p[0], pose.p[1], pose.p[2]];
      const normal = rot(pose.q, [0, 1, 0]);
      // Taking the card up opens it; putting it down closes it.
      let open = state.open;
      if (pose.heldBy && !heldBefore && !open) {
        presses.push("shop.card.pick");
        open = true;
      } else if (!pose.heldBy && heldBefore && open) {
        presses.push("shop.card.put");
        open = false;
      }
      heldBefore = pose.heldBy;

      const fingers: FingerOnCard[] = [];
      let pointedAt: string | null = null;
      let overFace = false;
      for (const side of ["left", "right"] as const) {
        const l = latch[side];
        if (pose.heldBy === side) {
          // the hand that holds the card does not tap it, and after letting go it has to come off the face first
          l.armed = false;
          l.hasTipBefore = false;
          if (plateTapped?.side === side) plateTapped = null;
          continue;
        }
        const f = fingerOnCard(world, side, pose, state, c, keptFingers[side]);
        fingers.push(f);
        // The wrist catching up after tracking loss is not a fingertip stroke.
        // Keep the measured contact, but require this hand to clear the print
        // under its own tracking before it can tap again.
        const more = world.hands?.more?.[side];
        if (world.hands?.[side]?.tracked === false || more?.recoveryStep || more?.awaitingOpen) {
          l.armed = false;
          l.hasTipBefore = false;
          if (plateTapped?.side === side) plateTapped = null;
          continue;
        }
        // how fast the fingertip itself comes at the face, room space
        const toward = f.tip && l.hasTipBefore ? -((f.tip[0] - l.tipBefore[0]) * normal[0] + (f.tip[1] - l.tipBefore[1]) * normal[1] + (f.tip[2] - l.tipBefore[2]) * normal[2]) * hz : 0;
        if (f.tip) {
          l.tipBefore[0] = f.tip[0];
          l.tipBefore[1] = f.tip[1];
          l.tipBefore[2] = f.tip[2];
          l.hasTipBefore = true;
        } else l.hasTipBefore = false;
        // Clearance during a grip belongs to the carry, not a tap. A hand
        // releasing across the print must clear it empty before it can tap.
        if (world.hands?.[side]?.holds) l.armed = false;
        else if (f.gapM >= TOUCH.armM) {
          l.armed = true;
          // fingerOnCard only returns a non-null tip for a finite measurement.
          if (buyNeedsClear[side] && !xrBlocked && world.hands?.[side]?.tracked === true &&
              f.tip && Number.isFinite(f.gapM)) buyNeedsClear[side] = false;
        }
        const cardStill = cardSpeed <= TOUCH.cardStillMetresPerSecond;
        let stillOnThePlate = false;
        if (plateTapped && plateTapped.side === side) {
          const [u0, v0, u1, v1] = plateTapped.box;
          stillOnThePlate = f.uv !== null && f.uv[0] >= u0 && f.uv[0] <= u1 && f.uv[1] >= v0 && f.uv[1] <= v1 && f.gapM <= TOUCH.hoverM;
          if (!stillOnThePlate) plateTapped = null;
        }
        if (f.uv && f.gapM <= TOUCH.hoverM && f.gapM >= -TOUCH.throughM && cardStill) {
          overFace = true;
          if (f.hit.kind === "tile" && f.hit.id && !stillOnThePlate) pointedAt = f.hit.id;
        }
        const middle = !open && !state.open && middleOnFelt(world, side, pose, f, l, tick, c);
        if ((!f.touching && !middle) || !l.armed) continue;
        // a touch: the finger has to leave the face before the next one counts, tap or not
        l.armed = false;
        if (open && f.hit.press === "shop.buy" && buyNeedsClear[side]) continue;
        if (tick - l.lastTapTick < again || toward < TOUCH.tipTowardMetresPerSecond || !cardStill) continue;
        l.lastTapTick = tick;
        // One tap a tick: a second finger landing on the same tick is not read.
        if (presses.some((p) => p !== "shop.card.put")) continue;
        if (!open) presses.push("shop.card.pick");
        else if (f.hit.kind !== "none" && f.hit.press) {
          presses.push(f.hit.press);
          plateTapped = (f.hit.kind === "buy" || f.hit.kind === "back") && f.hit.uv ? { side, box: f.hit.uv } : null;
        }
      }
      // What the finger points at, told only when it changes.
      if (open && state.view === "grid") {
        const now = overFace ? pointedAt : null;
        if (now !== hovered) {
          presses.push(now ? `shop.hover:${now}` : "shop.hover:none");
          hovered = now;
        }
      } else hovered = null;
      seen = { pose, fingers, presses };
      return presses;
    },
    // The fingers' answers are the kept ones, written anew on the next tick: what is given out is a copy of each.
    last: () => ({ pose: seen.pose, fingers: seen.fingers.map(copyOfFinger), presses: seen.presses }),
    reset() {
      buyNeedsClear.left = buyNeedsClear.right = false;
      latch = fresh();
      cardBefore = null;
      heldBefore = null;
      hovered = null;
      plateTapped = null;
      seen = { pose: null, fingers: [], presses: [] };
    },
  };
};
