// Live 3D house card & bench prop renderer for Phase 6 shop (browser-only, loaded by shopSystem.build).
// Uses MeshStandardMaterial so the laminated house card and 3D miniature props receive Join 37's live
// tungsten lamp, bounce, neon, fill (src/world/lights.ts) and G3 grade (src/world/look.ts).
import { loadShopFaces, PEN, SHOP_FACES, shopFacesIn, TYPEWRITER } from "./type";
import * as THREE from "three";
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../core/world";
import { shell as roomShell } from "../scenes/room/index";
import { SEATS, TABLE } from "../scenes/table/layout";
import {
  applyHouseCardHoverHit,
  CARD_PALETTE,
  getHouseCardLayout,
  hitTestHouseCardUv,
  HOUSE_CARD_LAYOUT,
  uvBoxToCanvasRect,
  type HouseCardHitResult,
} from "./card";
import type { ShopItemId } from "./catalog";
import {
  getExpandedDetailView,
  getVisibleTiles,
  type HouseCardState,
} from "./menu";
import { sanitizeNonNegFinite, sanitizeNonNegInt, sanitizeShopBought } from "./memory";
import { BOUGHT, KINDS } from "../scenes/table/kinds";
import { isBrokenVessel } from "../scenes/table/brokendraw";
import { buildShopPropMesh, buildShopKindMesh, disposeObject3D, shutBoughtLighter } from "./props3d";
import { ROUGH_THINGS_CAST_SHADOW, castersOf, makeRoughTable, makeShadowShape, makeStillShape, makeStillSheet, mergeThingForRough, oneShadowShapeAsked, oneStillShapeAsked, stillPartOf, type Casters, type OneShadowShape, type OneStillShape, type ShadowShape, type StillShape, type StillSheet } from "./roughthing";
import { buildFlareFx } from "./flare3d";
import { buildPrintPictures } from "./printpicture3d";
import { buildBoomDoor } from "./boomdoor3d";
import { buildBoomKeys } from "./boomkeys3d";
import { buildUsesFx } from "./uses3d";
import { placeRocketInList, shopRocketOf } from "./rocket";
import { dartsHeldOf, placeDartsHeldInList, placeStuckInList, stuckDartsOf } from "./stuck";
import { heldBallsOf, placeHeldBallsInList } from "./ballback";
import { orderUidOfThing, thingIdsOfOrder } from "./buying";
import { placeKeptInList } from "./kept";
import { placePrintsOutInList, printsOutOf } from "./printout";
import { stillReserved, vinceKeptOf, type VinceBack } from "./vincekeeps";
import { placeShownInList, shownOf } from "./showrows";
import { boughtUidOf, drawnThings, MAX_DRAWN_THINGS, SHOP_MODEL_OF_KIND } from "./things";
import { layDart } from "./dartlay";
import { plateFromWorld, plateText, type ShopPlate } from "./plate";

export {
  applyHouseCardHoverHit,
  canvasNormRectToUvBox,
  CARD_PALETTE,
  getHouseCardLayout,
  hitTestHouseCardUv,
  HOUSE_CARD_LAYOUT,
  HOUSE_CARD_NAV_DIRECTIONS,
  hoverPressFromHit,
  navigateHouseCard,
  updateHouseCardHoverFromUv,
  uvBoxToCanvasRect,
  type CanvasRect,
  type HouseCardButtonRegion,
  type HouseCardHitKind,
  type HouseCardHitRegion,
  type HouseCardHitResult,
  type HouseCardLayout,
  type HouseCardNavDirection,
  type HouseCardNavResult,
  type HouseCardTabRegion,
  type HouseCardTileRegion,
  type UvBox,
} from "./card";

// Exact physical dimensions of house_card from src/scenes/table/kinds.ts (0.19 m x 0.125 m).
/**
 * The lifted card's own light (the lead's B1917, 2): held up to the eyes the card's face turns from the lamp, and
 * black print on its paper stood under 4.5 to 1 from the seat (3.14 on a tile, 2.78 on an unlit tab, MEASURED
 * Dec 6, 2026). So the face gives this share of its own picture back as light while it is lifted, times the lamp's
 * level: none where it lies on the felt, none with the lamp out. Raised from 0.16 until the film tier's unlit tab
 * read 4.5 by its core in the eyes' own still: 4.35 at 0.16, 4.57 at 0.18, 4.77 at 0.20 (tests/shop.paper).
 */
/**
 * THE THUMB'S SHADE ON THE HELD CARD (the lead's B2014, 3 and B2068, 3): a soft shade on the card's ground beside
 * the thumb of the hand that holds it, made in the card's own material and there only while the card is in the
 * grip. Metres on the printed face, x from the card's left edge, y up from its foot, for the left hand (mirrored
 * across the card for the right). The thumb is a round-ended bar from `a` to `b`, `radiusM` thick (read from the
 * drawn skin's outline in the rough read-lens still; the hands' builder's joints put it at the same place across
 * within 1 mm).
 *
 * IT HAS A DIRECTION. The shade is the bar moved `throwM` across the face, away from the lamp, `strength` inside
 * it and falling to nothing `softM` outside it. Where the lamp stands, seen from the held card: `lampDeg` to the
 * right of straight up the page (11.9 degrees for the left hand, and 16.0 degrees behind the face's own plane;
 * MEASURED from the room's lamp at rest, its bulb at 0, 1.61, 0, and the card's pose in the preset shop.card.held
 * 120 ticks after the grip; held in tests/shop.thumbshade.test.ts). So the shade lies down the page and a little
 * to the left of the thumb, as the dark under a tile's picture does, and none of it past the thumb's tip.
 * `strength` 0 turns it off; VITE_SHOP_THUMB_SHADE=0 at the build draws the still without it, for a proof's pair.
 */
export const CARD_THUMB_SHADE = {
  strength: Number((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SHOP_THUMB_SHADE ?? 0.25),
  softM: 0.008,
  a: [0.0604, -0.012] as const,
  b: [0.0612, 0.0118] as const,
  radiusM: 0.0105,
  lampDeg: 11.9,
  throwM: 0.02,
};
/** How far, and which way across the face (x to the right, y up the page), the shade is thrown: away from the lamp. Left hand. */
export const cardThumbShadeThrow = (): [number, number] => {
  const a = (CARD_THUMB_SHADE.lampDeg * Math.PI) / 180;
  return [-Math.sin(a) * CARD_THUMB_SHADE.throwM, -Math.cos(a) * CARD_THUMB_SHADE.throwM];
};
/**
 * The shade at a point of the printed face, 0 (none) to `strength`: the material's own sum, step for step, for a
 * row to read (the left hand's; metres from the card's left edge and up from its foot).
 */
export const cardThumbShadeAt = (x: number, y: number, shade: { strength: number; softM: number; a: readonly [number, number]; b: readonly [number, number]; radiusM: number } = CARD_THUMB_SHADE, thrown: readonly [number, number] = cardThumbShadeThrow()): number => {
  const px = x - thrown[0] - shade.a[0];
  const py = y - thrown[1] - shade.a[1];
  const bx = shade.b[0] - shade.a[0];
  const by = shade.b[1] - shade.a[1];
  const h = Math.min(1, Math.max(0, (px * bx + py * by) / (bx * bx + by * by)));
  const d = Math.hypot(px - bx * h, py - by * h) - shade.radiusM;
  const t = Math.min(1, Math.max(0, d / shade.softM));
  return shade.strength * (1 - t * t * (3 - 2 * t));
};
export const CARD_OWN_LIGHT = 0.18;
/** The heights over the felt, in metres, between which the own light comes up: none at the first, whole at the second. */
export const CARD_OWN_LIGHT_LIFT = [0.03, 0.2] as const;
/** The share of its picture the card's face gives as light, at a height over the felt and a level of the lamp. */
export const cardOwnLight = (overFeltM: number, lampLevel: number, whole: number = CARD_OWN_LIGHT): number => {
  if (!Number.isFinite(overFeltM) || !Number.isFinite(lampLevel)) return 0;
  const up = Math.min(1, Math.max(0, (overFeltM - CARD_OWN_LIGHT_LIFT[0]) / (CARD_OWN_LIGHT_LIFT[1] - CARD_OWN_LIGHT_LIFT[0])));
  return whole * up * up * (3 - 2 * up) * Math.min(1, Math.max(0, lampLevel));
};
export const CARD_WIDTH_M = 0.19;
export const CARD_HEIGHT_M = 0.125;
export const CARD_THICKNESS_M = 0.0016;
/**
 * The house card is one shape with one material and one picture (the lead's ruling B373: one draw, and on the rough
 * tier no shadow in the lamp's pass). Its printed face is the box's +y side; the four edges and the back take one texel of the
 * picture's card stock (`HOUSE_CARD_STOCK_PIXEL`). The printed face is told from the others by its normal.
 */
/**
 * The radius of the house card's four corners, in metres (the lead's B1978, 3; 6 mm, taken from the hand: no
 * approved picture shows the card). ONE NUMBER: the card's plate is made from it (`houseCardOutline`), and whoever
 * reads the card's face as it is drawn reads the same outline from here (`onHouseCardPlate`). The table's bound
 * for the card at rest stays its rectangle; this is the card's picture.
 */
export const HOUSE_CARD_CORNER_M = 0.006;
/** The straight steps each corner's quarter round is drawn in. Even, so the middle of the round is a point of it. */
export const HOUSE_CARD_CORNER_STEPS = 6;
/**
 * The plate's outline in the card's own plane, metres from its middle: x across the card, z along its height
 * (the card's local x and z). Counter-clockwise seen from the printed face's side with z turned up the page.
 */
export const houseCardOutline = (
  r: number = HOUSE_CARD_CORNER_M,
  steps: number = HOUSE_CARD_CORNER_STEPS,
): [number, number][] => {
  const hw = CARD_WIDTH_M / 2;
  const hh = CARD_HEIGHT_M / 2;
  const centres: [number, number, number][] = [
    [hw - r, -hh + r, -Math.PI / 2],
    [hw - r, hh - r, 0],
    [-hw + r, hh - r, Math.PI / 2],
    [-hw + r, -hh + r, Math.PI],
  ];
  const out: [number, number][] = [];
  for (const [cx, cz, from] of centres) {
    for (let i = 0; i <= steps; i++) {
      const a = from + ((i / steps) * Math.PI) / 2;
      out.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
    }
  }
  return out;
};
/**
 * Whether a point of the card's own plane (x across, z along its height, metres from its middle) is a point of
 * the card's face: inside the rectangle and, at a corner, inside the round of `HOUSE_CARD_CORNER_M`.
 */
export const onHouseCardPlate = (x: number, z: number, r: number = HOUSE_CARD_CORNER_M): boolean => {
  const ax = Math.abs(x);
  const az = Math.abs(z);
  const hw = CARD_WIDTH_M / 2;
  const hh = CARD_HEIGHT_M / 2;
  if (!(ax <= hw) || !(az <= hh)) return false;
  const dx = ax - (hw - r);
  const dz = az - (hh - r);
  return dx <= 0 || dz <= 0 || dx * dx + dz * dz <= r * r;
};
export const isHouseCardPrintedFace = (face: { normal: { y: number } } | null | undefined): boolean =>
  !!face && face.normal.y > 0.5;
/** The pixel of the card's picture, from its top left, that the edges and the back are coloured by: bare card stock outside the border. */
export const HOUSE_CARD_STOCK_PIXEL = 3;
/**
 * The colour the card's four edges and its back are seen in: the colour their own material had while the card was
 * six groups. The one material multiplies the stock texel by a colour held on each corner (`color`): 1 on the
 * printed face, and on the edges and the back this colour over the stock's, so nothing seen changes.
 */
export const HOUSE_CARD_EDGE_COLOR = 0xd8c8a8;

export interface HouseCardRaycastResult extends HouseCardHitResult {
  readonly hitMesh: boolean;
  readonly hitUv?: readonly [number, number];
  readonly point?: THREE.Vector3;
  readonly distance?: number;
}

/** Maps a normalized UV `(u, v)` on the card's printed +Y face to local mesh coordinates. */
export const houseCardUvToLocalPoint = (u: number, v: number, target = new THREE.Vector3()): THREE.Vector3 =>
  target.set((u - 0.5) * CARD_WIDTH_M, CARD_THICKNESS_M * 0.5, (0.5 - v) * CARD_HEIGHT_M);

/** Maps a normalized UV `(u, v)` on the card's printed +Y face to world coordinates for its current pose. */
export const houseCardUvToWorldPoint = (
  cardMesh: THREE.Mesh,
  u: number,
  v: number,
  target = new THREE.Vector3(),
): THREE.Vector3 => {
  cardMesh.updateMatrixWorld(true);
  return houseCardUvToLocalPoint(u, v, target).applyMatrix4(cardMesh.matrixWorld);
};

const isFiniteVec3 = (v: THREE.Vector3): boolean =>
  Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);

const isValidRaycaster = (raycaster: THREE.Raycaster): boolean => {
  if (!raycaster || !raycaster.ray) return false;
  const { origin, direction } = raycaster.ray;
  if (!isFiniteVec3(origin) || !isFiniteVec3(direction)) return false;
  if (direction.lengthSq() <= 1e-12) return false;
  if (Number.isNaN(raycaster.near) || Number.isNaN(raycaster.far)) return false;
  return true;
};

const isObjectChainVisible = (obj: THREE.Object3D): boolean => {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
};

/**
 * Raycasts a Three.js `Raycaster` against the 3D house card mesh in its current world pose
 * (felt-rest, open-on-felt, or held-in-hand) and resolves the hit UV via `hitTestHouseCardUv`.
 */
export const raycastHouseCard = (
  raycaster: THREE.Raycaster,
  cardMesh: THREE.Mesh,
  state: Readonly<HouseCardState>,
  cfg: ShowcaseConfig = defaultConfig,
): HouseCardRaycastResult => {
  if (
    !cardMesh ||
    !cardMesh.parent ||
    !isObjectChainVisible(cardMesh) ||
    !cardMesh.geometry?.attributes?.position ||
    !isValidRaycaster(raycaster)
  ) {
    return { kind: "none", hitMesh: false };
  }
  cardMesh.updateMatrixWorld(true);
  if (!cardMesh.matrixWorld.elements.every(Number.isFinite)) {
    return { kind: "none", hitMesh: false };
  }
  const hits = raycaster.intersectObject(cardMesh, false);
  const first = hits[0];
  if (!first || !Number.isFinite(first.distance) || !isFiniteVec3(first.point)) {
    return { kind: "none", hitMesh: false };
  }
  if (
    !isHouseCardPrintedFace(first.face) ||
    !first.uv ||
    !Number.isFinite(first.uv.x) ||
    !Number.isFinite(first.uv.y)
  ) {
    return {
      kind: "none",
      hitMesh: true,
      point: first.point.clone(),
      distance: first.distance,
    };
  }
  const hit = hitTestHouseCardUv(first.uv.x, first.uv.y, state, cfg);
  return {
    ...hit,
    hitMesh: true,
    hitUv: [first.uv.x, first.uv.y],
    point: first.point.clone(),
    distance: first.distance,
  };
};

/**
 * Grid tile price font size as a fraction of canvas width (~21% larger than Pass 4's 0.026 ->
 * 32 px vs 27 px at 1024 px film width) for crisp legibility with zero tile overflow.
 */
export const GRID_PRICE_FONT_RATIO = 0.0315;

/**
 * The two figures of a sale tile (the struck old price and the pen's new one beside it), as a multiple of the
 * size of a price that stands alone in the grid (the lead's B2147, 5, Dec 6, 2026). Two readers of the card as it
 * lies on the table, seen from the seat at 25 px a degree, did not read the first figure of the beer's tile nor
 * see a strike: the digits stood 4 to 5 px high there with strokes of 1 px. It is the most the narrowest sale
 * tile (the tab of seven, four to a row) holds at its own width. A price that stands alone keeps
 * GRID_PRICE_FONT_RATIO (B1871).
 */
export const GRID_SALE_FIGURES = 1.4;

/** The pen's new price, as a multiple of the type of the figure it stands beside (the struck old price). */
export const PEN_OF_TYPE = 1.04;

/**
 * The pen's 1 and 0 stood upright (the lead's B2343, 4 and B2354, 3, Dec 7, 2026: the hand-written figures need a
 * close look, the 1 and the 0 among them; Permanent Marker stays, B1871). The face's own 0 is a loop whose long
 * axis leans 22.1 degrees to the right and its 1 a stem that leans 7.0 (MEASURED on the file's glyphs drawn
 * 1,000 px high). Each of the two is drawn alone on a canvas sheared along the type's line, about the line the
 * word is drawn by, so that its long axis stands upright: the number is how far the canvas is moved across for
 * each 1 up. The figure keeps its place in the word (the face's own advance) and its size; no other figure and no
 * other word is sheared.
 */
export const PEN_UPRIGHT: Readonly<Record<string, number>> = { "0": 0.164, "1": 0.114 };

/**
 * Shear the canvas along x about the row `y`: a point `d` over that row moves `k * d` to the left, one under it
 * to the right. Made of a move, two turns and a stretch (the shear's own parts), which every canvas has.
 */
const shearAbout = (ctx: CanvasRenderingContext2D, k: number, y: number): void => {
  const s = (k + Math.hypot(k, 2)) / 2;
  const a = Math.atan2(2, k) / 2;
  ctx.translate(0, y);
  ctx.rotate(a);
  ctx.scale(s, 1 / s);
  ctx.rotate(a - Math.PI / 2);
};

/**
 * The pen's stroke through its dollar sign, as parts of the pen's type's size (the lead's B2256, 2, Dec 7, 2026: a
 * fresh reader of the card from the seat called the hand-written dollar sign a squiggle). Permanent Marker's own
 * sign is an S with a stub over its head and nothing under its foot, and the neck between its two bows is 0.09
 * of the type's size wide: on the still from the seat, 8 px high, the neck stood at 0.38 of the paper's light or
 * lighter between bows at 0.16 or darker.
 * The stroke is upright, through the neck of the S (`at`, from the sign's left), `width` wide (the stem of the
 * pen's 1 is 0.137), from `over` above the middle the figure is drawn by to `under` below it: the sign's head
 * stands 0.32 over that middle and its foot 0.44 under it in the browser's own drawing of the face. It stands
 * 0.16 over the head and ends at the foot (0.03 past it): on a sale tile of the grid the pen's figure stands
 * 0.13 of its size over the tile's edge, where the tile's own line is drawn, and a stroke that went 0.08 under
 * the foot ran into that line on the still from the seat. Its end stays a tenth of the size clear of the edge.
 */
export const PEN_DOLLAR_STROKE = { at: 0.36, width: 0.11, over: 0.48, under: 0.47 } as const;

/**
 * The type of the card's small print, as a part of the canvas' width: the tabs' size. The first fresh reading of
 * the card in the hand (fr1, Dec 6 2026) read the tabs right at the stills' own size and guessed at every print
 * smaller than they are, and the lead's bar from it (B1820, 3) is a capital 12 px high and strokes of 3 px at
 * 25 px a degree. The badges OWNED and SHORT are drawn at this size.
 */
export const BAR_TYPE_RATIO = 0.034;

/**
 * How a grid tile is laid out, as parts of the canvas (`W` its width, `H` its height). A tile carries a small
 * picture of the thing and its price, and no other text (kit/13-SHOP.md, section 3; the lead's B1239 and B1845,
 * 2): the name stands on the big view. From the tile's lower edge up: the price, and the picture in the whole of
 * what is left above it. The badges OWNED and SHORT lie over the picture's upper part (the lead's B1820, 4b: "the
 * box may reach into the picture's place"); SHORT goes under OWNED where the two do not go side by side.
 */
export const TILE_PRINT = {
  /** The price's middle above the tile's lower edge, of H (it was 0.042: the room under it goes to the picture). */
  priceUp: 0.030,
  /** The picture's box begins this far under the tile's upper edge, of H. */
  pictureTop: 0.009,
  /** The picture's box ends this far over the price's middle, of W (the dollar sign's upper half and a gap). */
  pictureOverPrice: 0.018,
  /** On a sale tile, whose figures are GRID_SALE_FIGURES of a plain price's: the same two, for the larger type. */
  salePriceUp: 0.039,
  salePictureOverPrice: 0.0265,
  /** The badge's height, of W; its inset from the tile's side, of W; the gap between two badges, of W. */
  badgeH: 0.0275,
  badgeInsetX: 0.008,
  badgeGap: 0.004,
} as const;

/** How far a drawn picture reaches over and under its middle, as parts of its size (the ground's shadow is the lowest of it). */
export const PICTURE_REACH = { over: 0.34, under: 0.41 } as const;

/**
 * A grid tile's picture: its middle and its size on the canvas, for a tile at `rect`. It fills the room between
 * the tile's upper edge and its price (TILE_PRINT): the pictures carry the naming alone (the lead's B1845, 3).
 */
export const tilePicture = (
  rect: { x: number; y: number; w: number; h: number },
  canvasW: number,
  canvasH: number,
  sale = false,
): { cx: number; cy: number; size: number } => {
  const top = rect.y + canvasH * TILE_PRINT.pictureTop;
  // On a sale tile the larger figures stand higher and the picture ends higher over them.
  const bottom = rect.y + rect.h - canvasH * (sale ? TILE_PRINT.salePriceUp : TILE_PRINT.priceUp) - canvasW * (sale ? TILE_PRINT.salePictureOverPrice : TILE_PRINT.pictureOverPrice);
  const size = Math.min(Math.max(1, bottom - top) / (PICTURE_REACH.over + PICTURE_REACH.under), rect.w * 0.9);
  return { cx: rect.x + rect.w / 2, cy: top + size * PICTURE_REACH.over, size };
};

/**
 * The weight given to the typewriter's words, of the type's size: each is drawn with an outline this wide in its
 * own ink. The bundled face's upright stem is 0.104 of its size (the 1's 0.094), which at the card's sizes shows
 * 1.9 to 2.4 px wide in the hand at 25 px a degree; the bar asks for 3 (B1820, 3). With the outline the stem is
 * 0.144 of the size (the 1's 0.134).
 */
export const TYPEWRITER_WEIGHT = 0.04;

/** The size a canvas' font is set to, in its pixels. */
const typeSizeOf = (font: string): number => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 0);

/**
 * Sets the room between the characters for the font just set. The typewriter's face gives every character half
 * its size, and its widest capitals (W, A, Y) fill that whole: with the weight's outline they would touch their
 * neighbours. So the typewriter's words are spaced by the outline's width; the pen's are not spaced.
 */
const spaceType = (ctx: CanvasRenderingContext2D, weight: number = TYPEWRITER_WEIGHT): void => {
  const font = ctx.font;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = font.includes(SHOP_FACES.pen.family) ? "0px" : `${(typeSizeOf(font) * weight).toFixed(2)}px`;
};

/**
 * The weight of a badge's pale words on its dark box, of the type's size: their outline, and the room between
 * their characters. Pale strokes on the dark show thinner than dark ones on the paper: with an outline of 0.045
 * the stems of OWNED showed 2 px in a still of the card in the hand, the bar asks for 3 (B1820, 3).
 */
const BADGE_WEIGHT = 0.045 + TYPEWRITER_WEIGHT;

/** Draws a word of the typewriter's print in the fill's ink, with the weight's outline under it. */
const typeWord = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth?: number): void => {
  const px = typeSizeOf(ctx.font);
  const kept = { stroke: ctx.strokeStyle, width: ctx.lineWidth, join: ctx.lineJoin };
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = px * TYPEWRITER_WEIGHT;
  ctx.lineJoin = "round";
  if (maxWidth !== undefined) {
    ctx.strokeText(text, x, y, maxWidth);
    ctx.fillText(text, x, y, maxWidth);
  } else {
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  }
  ctx.strokeStyle = kept.stroke;
  ctx.lineWidth = kept.width;
  ctx.lineJoin = kept.join;
};

/** Where a digit's head and foot lie from the middle its type is set by, as parts of the type's size, where the canvas cannot say (the typewriter's face's: its line lies 0.25 under the middle, its lowest digit stands 0.635 high). */
const DIGIT_REACH = { head: 0.385, foot: 0.25 } as const;

/**
 * The pen's strike of a struck price (the lead's B1845, 4): ONE line across the whole old figure, from its lower
 * left to its upper right, in the pen's ink, no thicker than half a digit's stroke. `width` is the line's, as a
 * part of the struck type's size (a digit's stroke is 0.135 of it in the type the proof machine draws).
 */
export const STRIKE = { width: 0.067 } as const;

/**
 * The pen's strike on a sale tile of the grid (the lead's B2190, 1, Dec 6, 2026, which lifts B1845, 4 for the sale
 * tiles alone): in the pen's colour, `width` of the struck type's size thick, drawn beneath the figure's ink, its
 * ends standing `past` of the type's size beyond the figure on both sides. It is one straight line that rises from
 * left to right: `from` and `to` are its height at the figure's left and right edges, as parts of the digits'
 * height over their foot.
 *
 * It ran nearly level under the digits' middle (0.41 to 0.55), on the 8's waist. A fresh reader of the stills from
 * the seat could not tell the struck 8 from a struck 0: a bar across a 0's middle is an 8's waist (the lead's
 * B2256, 2). So it runs nearly level about two thirds of the digits' height (B2256, 3), from 0.66 at the figure's
 * left to 0.74 at its right: at the 8's middle the band stands above the waist's ink (0.443 to 0.579 of the 8's
 * height) and the opening under the waist is whole. It lies across the 8's upper opening, which a band 0.20 of
 * the 8's height cannot stand clear of together with the waist (the rows are tests/shop.print's). Run slanted
 * from 0.2 to 0.97 of the digits' height it clears the waist as well. On the rough still from the seat, where
 * the 8 is six px high, neither line leaves the upper opening a px of paper (0.02 of the paper's light at its
 * lightest px with each, 0.92 with the line on the waist); which of the two a fresh reader names as 8 is not
 * known here.
 * The struck price of the opened tile keeps STRIKE.
 */
export const SALE_STRIKE = { width: 0.13, past: 0.18, from: 0.66, to: 0.74 } as const;

/**
 * Ergonomic open-on-felt pose for the house card when the buy menu is open and not held in hand.
 * Centered at x = 0.0 between the player's resting hands (wrists at x = +/-0.14, z = 0.52,
 * thumbs reaching ~x = +/-0.075 at z = 0.34..0.45), placed in the clear felt patch at z = 0.24,
 * gently scaled (0.86x -> 0.163 m wide, x in [-0.082, +0.082]) and tilted toward the player seat
 * (rx = 0.36 rad ~ 20.6 deg) so both resting hands stay completely clear of the card edges.
 */
export const OPEN_CARD_FELT_POSE = {
  p: [0.0, TABLE.feltY + 0.026, 0.24] as readonly [number, number, number],
  rot: [0.36, 0, 0] as readonly [number, number, number],
  scale: 0.86,
} as const;

/**
 * Ergonomic held-in-hand reading pose for the house card when `hc.heldBy === "left" | "right"`.
 * Anchors the card right by the holding hand's fingertips/thumb pinch zone (0.058 m inward and
 * 0.092 m forward of the wrist, 0.052 m above wrist with a rail-clearance floor of feltY +
 * railRise + 0.070 m), tilted (~29 deg pitch + gentle inward yaw) toward the player's eyes while
 * keeping >10 mm clearance from all finger joints, palm, watch, and table rim and strong
 * overhead-lamp illumination (N.L > 0.45).
 */
export const HELD_CARD_SCALE = 0.88;
export const HELD_CARD_PITCH_RAD = 0.50;

const isFiniteTuple3 = (v: unknown): v is readonly [number, number, number] =>
  Array.isArray(v) &&
  v.length === 3 &&
  typeof v[0] === "number" &&
  typeof v[1] === "number" &&
  typeof v[2] === "number" &&
  Number.isFinite(v[0]) &&
  Number.isFinite(v[1]) &&
  Number.isFinite(v[2]);

const clampInRoomTuple3 = (
  v: unknown,
  fallback: readonly [number, number, number],
): [number, number, number] => {
  const src = isFiniteTuple3(v) ? v : fallback;
  return [
    Math.min(roomShell.xRight, Math.max(roomShell.xLeft, src[0])),
    Math.min(roomShell.ceiling, Math.max(0, src[1])),
    Math.min(roomShell.zOutside, Math.max(roomShell.zBack, src[2])),
  ];
};

const sanitizeQuaternionTuple4 = (q: unknown): [number, number, number, number] => {
  if (
    Array.isArray(q) &&
    q.length === 4 &&
    typeof q[0] === "number" &&
    typeof q[1] === "number" &&
    typeof q[2] === "number" &&
    typeof q[3] === "number" &&
    Number.isFinite(q[0]) &&
    Number.isFinite(q[1]) &&
    Number.isFinite(q[2]) &&
    Number.isFinite(q[3])
  ) {
    const lenSq = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
    if (Number.isFinite(lenSq) && lenSq > 1e-12) {
      const inv = 1 / Math.sqrt(lenSq);
      return [q[0] * inv, q[1] * inv, q[2] * inv, q[3] * inv];
    }
  }
  return [0, 0, 0, 1];
};

export const computeHeldCardPose = (
  side: "left" | "right",
  wristPos: readonly [number, number, number],
  eyePos: readonly [number, number, number],
): {
  p: [number, number, number];
  rot: [number, number, number];
  scale: number;
} => {
  const defaultWrist: readonly [number, number, number] = [
    side === "left" ? -0.14 : 0.14,
    TABLE.feltY + 0.08,
    0.52,
  ];
  const defaultEye: readonly [number, number, number] = [
    0,
    defaultConfig.seat.eyeHeightM,
    SEATS.You.at[1],
  ];
  const safeWrist = clampInRoomTuple3(wristPos, defaultWrist);
  const safeEye = clampInRoomTuple3(eyePos, defaultEye);
  const inward = side === "left" ? 1 : -1;
  const x = safeWrist[0] + inward * 0.058;
  const minClearY = TABLE.feltY + TABLE.railRise + 0.070;
  const y = Math.max(safeWrist[1] + 0.052, minClearY);
  const z = Math.min(safeWrist[2] - 0.092, 0.425);

  // Gentle yaw toward the player's eye without twisting the card away from the overhead lamp.
  const dx = safeEye[0] - x;
  const dz = Math.max(0.2, safeEye[2] - z);
  const yaw = Math.max(-0.22, Math.min(0.22, Math.atan2(dx, dz) * 0.7));

  return {
    p: [x, y, z],
    rot: [HELD_CARD_PITCH_RAD, yaw, 0],
    scale: HELD_CARD_SCALE,
  };
};

// Repriced items get Sal's hand-corrected blue pen price next to the struck typewriter price (kit/13-SHOP.md §3).
/** Whether Sal has put a thing's price up: its tile is a sale tile, with the struck old price and the pen's new one. */
export const isRepriced = (itemId: string): boolean => Object.prototype.hasOwnProperty.call(OLD_PRICE, itemId);

const OLD_PRICE: Partial<Record<ShopItemId, number>> = {
  whiskey_bottle: 15,
  beer: 8,
  darts: 15,
  camera: 35,
  boombox: 45,
  flare: 15,
  extinguisher: 35,
  tonic: 25,
};

const PALETTE = CARD_PALETTE;

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const drawCoffeeRing = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void => {
  ctx.save();
  ctx.strokeStyle = PALETTE.coffeeRing;
  ctx.lineWidth = r * 0.11;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = r * 0.04;
  ctx.strokeStyle = "rgba(138, 92, 48, 0.09)";
  ctx.beginPath();
  ctx.arc(cx + r * 0.06, cy - r * 0.04, r * 0.92, 0.4, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
};

/** Draws a crisp miniature clay-style illustration of a shop item centered in (cx, cy) with size s. */
const drawItemIcon = (
  ctx: CanvasRenderingContext2D,
  id: ShopItemId,
  cx: number,
  cy: number,
  s: number,
): void => {
  ctx.save();
  ctx.translate(cx, cy);
  const stroke = "#2b1c12";
  ctx.lineWidth = Math.max(1.5, s * 0.025);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Soft ground shadow oval
  ctx.fillStyle = "rgba(60, 42, 24, 0.14)";
  ctx.beginPath();
  ctx.ellipse(0, s * 0.34, s * 0.28, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (id) {
    case "lighter": {
      ctx.fillStyle = "#c98b32";
      roundRect(ctx, -s * 0.16, -s * 0.10, s * 0.32, s * 0.40, s * 0.04);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillStyle = "#9e251e";
      ctx.fillRect(-s * 0.15, s * 0.04, s * 0.30, s * 0.12);
      ctx.fillStyle = "#d9c298";
      ctx.fillRect(-s * 0.16, -s * 0.24, s * 0.10, s * 0.14);
      ctx.strokeRect(-s * 0.16, -s * 0.24, s * 0.10, s * 0.14);
      // Flame
      ctx.fillStyle = "#e67e22";
      ctx.beginPath();
      ctx.moveTo(s * 0.02, -s * 0.10);
      ctx.quadraticCurveTo(s * 0.12, -s * 0.22, s * 0.02, -s * 0.34);
      ctx.quadraticCurveTo(-s * 0.08, -s * 0.22, s * 0.02, -s * 0.10);
      ctx.fill();
      break;
    }
    case "whiskey_bottle": {
      ctx.fillStyle = "#8c3f18";
      roundRect(ctx, -s * 0.16, -s * 0.08, s * 0.32, s * 0.40, s * 0.04);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillRect(-s * 0.06, -s * 0.28, s * 0.12, s * 0.20);
      ctx.strokeRect(-s * 0.06, -s * 0.28, s * 0.12, s * 0.20);
      ctx.fillStyle = "#2c1e16";
      ctx.fillRect(-s * 0.07, -s * 0.34, s * 0.14, s * 0.07);
      ctx.fillStyle = "#efe0c4";
      ctx.fillRect(-s * 0.12, s * 0.02, s * 0.24, s * 0.18);
      ctx.strokeRect(-s * 0.12, s * 0.02, s * 0.24, s * 0.18);
      break;
    }
    case "glass": {
      ctx.fillStyle = "#d8c8ae";
      ctx.beginPath();
      ctx.moveTo(-s * 0.17, -s * 0.22);
      ctx.lineTo(s * 0.17, -s * 0.22);
      ctx.lineTo(s * 0.13, s * 0.30);
      ctx.lineTo(-s * 0.13, s * 0.30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillStyle = "#c87424";
      ctx.beginPath();
      ctx.moveTo(-s * 0.15, 0);
      ctx.lineTo(s * 0.15, 0);
      ctx.lineTo(s * 0.13, s * 0.28);
      ctx.lineTo(-s * 0.13, s * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#efe5d4";
      ctx.fillRect(-s * 0.09, s * 0.05, s * 0.09, s * 0.09);
      ctx.fillRect(s * 0.02, s * 0.10, s * 0.08, s * 0.08);
      break;
    }
    case "beer": {
      ctx.fillStyle = "#7a3b18";
      ctx.beginPath();
      ctx.moveTo(-s * 0.05, -s * 0.34);
      ctx.lineTo(s * 0.05, -s * 0.34);
      ctx.lineTo(s * 0.07, -s * 0.12);
      ctx.lineTo(s * 0.14, 0);
      ctx.lineTo(s * 0.14, s * 0.32);
      ctx.lineTo(-s * 0.14, s * 0.32);
      ctx.lineTo(-s * 0.14, 0);
      ctx.lineTo(-s * 0.07, -s * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillStyle = "#e8d7b8";
      ctx.fillRect(-s * 0.11, s * 0.05, s * 0.22, s * 0.16);
      ctx.strokeRect(-s * 0.11, s * 0.05, s * 0.22, s * 0.16);
      break;
    }
    case "dice": {
      const drawDie = (dx: number, dy: number, pips: [number, number][]) => {
        ctx.fillStyle = "#b52520";
        roundRect(ctx, dx - s * 0.14, dy - s * 0.14, s * 0.28, s * 0.28, s * 0.04);
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.stroke();
        ctx.fillStyle = "#f2e7d0";
        for (const [px, py] of pips) {
          ctx.beginPath();
          ctx.arc(dx + px * s * 0.07, dy + py * s * 0.07, s * 0.026, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawDie(-s * 0.14, -s * 0.02, [[-1, -1], [0, 0], [1, 1]]);
      drawDie(s * 0.14, s * 0.08, [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]);
      break;
    }
    case "peanuts": {
      ctx.fillStyle = "#8a4822";
      ctx.beginPath();
      ctx.arc(0, s * 0.04, s * 0.26, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillStyle = "#d9ad68";
      for (const [px, py] of [[-0.14, 0.0], [0, -0.04], [0.14, 0.0], [-0.07, -0.10], [0.08, -0.09]]) {
        ctx.beginPath();
        ctx.ellipse(px * s, py * s, s * 0.09, s * 0.045, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case "tonic": {
      ctx.fillStyle = "#1f7a3e";
      roundRect(ctx, -s * 0.18, -s * 0.10, s * 0.36, s * 0.42, s * 0.05);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillRect(-s * 0.06, -s * 0.24, s * 0.12, s * 0.14);
      ctx.strokeRect(-s * 0.06, -s * 0.24, s * 0.12, s * 0.14);
      ctx.fillStyle = "#c89a38";
      ctx.fillRect(-s * 0.08, -s * 0.32, s * 0.16, s * 0.09);
      ctx.strokeRect(-s * 0.08, -s * 0.32, s * 0.16, s * 0.09);
      ctx.fillStyle = "#ead9b8";
      ctx.fillRect(-s * 0.13, -s * 0.02, s * 0.26, s * 0.26);
      ctx.strokeRect(-s * 0.13, -s * 0.02, s * 0.26, s * 0.26);
      ctx.fillStyle = "#c98b2c";
      ctx.fillRect(-s * 0.12, -s * 0.01, s * 0.24, s * 0.06);
      // The label's mark is a drawn crown, and the label carries no words. Its words (CROWN, TONIC) stood 8 px
      // high on the opened tile and about 4 in the grid, 1 to 2 px from the label's frame (the third fresh reading,
      // the lead's B1835), and at the bar's 12 px CROWN is wider than the bottle. No print under the bar inside a
      // picture (tests/shop.print); the opened tile types the thing's name beside it.
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(-s * 0.07, s * 0.205);
      ctx.lineTo(-s * 0.09, s * 0.09);
      ctx.lineTo(-s * 0.04, s * 0.145);
      ctx.lineTo(0, s * 0.075);
      ctx.lineTo(s * 0.04, s * 0.145);
      ctx.lineTo(s * 0.09, s * 0.09);
      ctx.lineTo(s * 0.07, s * 0.205);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "boombox": {
      ctx.strokeStyle = stroke;
      // Handle
      ctx.lineWidth = Math.max(2, s * 0.04);
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s * 0.14);
      ctx.lineTo(-s * 0.22, -s * 0.26);
      ctx.lineTo(s * 0.22, -s * 0.26);
      ctx.lineTo(s * 0.22, -s * 0.14);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.5, s * 0.025);
      // Chassis
      ctx.fillStyle = "#5c5650";
      roundRect(ctx, -s * 0.34, -s * 0.14, s * 0.68, s * 0.42, s * 0.04);
      ctx.fill();
      ctx.stroke();
      // Dial bar
      ctx.fillStyle = "#221e1b";
      ctx.fillRect(-s * 0.26, -s * 0.09, s * 0.52, s * 0.08);
      // Dual speakers
      for (const sx of [-s * 0.20, s * 0.20]) {
        ctx.fillStyle = "#1c1917";
        ctx.beginPath();
        ctx.arc(sx, s * 0.12, s * 0.11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8c867e";
        ctx.beginPath();
        ctx.arc(sx, s * 0.12, s * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cassette deck
      ctx.fillStyle = "#d8a832";
      ctx.fillRect(-s * 0.07, s * 0.04, s * 0.14, s * 0.15);
      ctx.strokeRect(-s * 0.07, s * 0.04, s * 0.14, s * 0.15);
      break;
    }
    case "extinguisher": {
      // Drawn again after the fresh readings of Dec 6, 2026 (it read as a red bottle: no hose, handle or gauge).
      // The tank, round-shouldered
      ctx.fillStyle = "#b8221e";
      roundRect(ctx, -s * 0.10, -s * 0.10, s * 0.30, s * 0.48, s * 0.09);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      // The pale label with its dark bar: a second tone on the red
      ctx.fillStyle = "#efe6d0";
      ctx.fillRect(-s * 0.06, s * 0.06, s * 0.22, s * 0.16);
      ctx.strokeRect(-s * 0.06, s * 0.06, s * 0.22, s * 0.16);
      ctx.fillStyle = "#1c1816";
      ctx.fillRect(-s * 0.03, s * 0.12, s * 0.16, s * 0.04);
      // The valve's neck
      ctx.fillStyle = "#8f8a80";
      ctx.fillRect(s * 0.01, -s * 0.17, s * 0.08, s * 0.08);
      ctx.strokeRect(s * 0.01, -s * 0.17, s * 0.08, s * 0.08);
      // The two levers of the handle, the upper one lifted
      ctx.fillStyle = "#1c1816";
      ctx.beginPath();
      ctx.moveTo(-s * 0.01, -s * 0.17);
      ctx.lineTo(s * 0.30, -s * 0.20);
      ctx.lineTo(s * 0.30, -s * 0.15);
      ctx.lineTo(-s * 0.01, -s * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.01, -s * 0.20);
      ctx.lineTo(s * 0.32, -s * 0.32);
      ctx.lineTo(s * 0.34, -s * 0.27);
      ctx.lineTo(s * 0.02, -s * 0.16);
      ctx.closePath();
      ctx.fill();
      // The gauge
      ctx.fillStyle = "#efe6d0";
      ctx.beginPath();
      ctx.arc(-s * 0.03, -s * 0.215, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // The hose, out of the valve and down the tank's side, with its horn
      ctx.strokeStyle = "#1c1816";
      ctx.lineWidth = Math.max(2.5, s * 0.06);
      ctx.beginPath();
      ctx.moveTo(s * 0.01, -s * 0.13);
      ctx.quadraticCurveTo((-s * 0.26 + -s * 0.24) / 2, (-s * 0.16 + s * 0.02) / 2, -s * 0.22, s * 0.16);
      ctx.stroke();
      ctx.fillStyle = "#1c1816";
      ctx.beginPath();
      ctx.moveTo(-s * 0.25, s * 0.14);
      ctx.lineTo(-s * 0.19, s * 0.14);
      ctx.lineTo(-s * 0.14, s * 0.34);
      ctx.lineTo(-s * 0.32, s * 0.34);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "camera": {
      ctx.fillStyle = "#2b2623";
      roundRect(ctx, -s * 0.26, -s * 0.20, s * 0.52, s * 0.38, s * 0.05);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      ctx.fillStyle = "#9a968e";
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#182830";
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e3d6be";
      ctx.fillRect(-s * 0.14, s * 0.18, s * 0.28, s * 0.16);
      ctx.strokeRect(-s * 0.14, s * 0.18, s * 0.28, s * 0.16);
      break;
    }
    case "ball": {
      // Pink (fr2, Dec 6 2026: it was seen brick red, 1.4 to 1 on the card). The card's light takes most of the
      // blue and green of a colour, so the fill is paler than the ball; a dark rim and a shade inside it carry it.
      ctx.fillStyle = "#1c1816";
      ctx.beginPath();
      ctx.arc(0, s * 0.04, s * 0.27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffa6cf";
      ctx.beginPath();
      ctx.arc(0, s * 0.04, s * 0.23, 0, Math.PI * 2);
      ctx.fill();
      // The shade at its lower right and the shine at its upper left
      ctx.fillStyle = "#d9588f";
      ctx.beginPath();
      ctx.arc(0, s * 0.04, s * 0.23, -0.35, Math.PI * 0.85);
      ctx.quadraticCurveTo((-s * 0.02 + s * 0.16) / 2, (s * 0.20 + s * 0.12) / 2, s * 0.216, -s * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff4f8";
      ctx.beginPath();
      ctx.ellipse(-s * 0.09, -s * 0.06, s * 0.065, s * 0.04, -0.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "darts": {
      // Drawn again after the fresh readings of Dec 6, 2026 (they read as matches or flags): each dart with its
      // steel point, its barrel, its shaft and its flight of four fins, the three fanned with their points down.
      for (const [dx, turn] of [[-0.2, -0.3], [0, 0], [0.2, 0.3]] as const) {
        ctx.save();
        ctx.translate(dx * s, s * 0.03);
        ctx.rotate(turn);
        // The point
        ctx.strokeStyle = "#1c1816";
        ctx.lineWidth = Math.max(1.2, s * 0.022);
        ctx.beginPath();
        ctx.moveTo(0, s * 0.33);
        ctx.lineTo(0, s * 0.17);
        ctx.stroke();
        // The shaft
        ctx.lineWidth = Math.max(1.5, s * 0.03);
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.02);
        ctx.lineTo(0, -s * 0.16);
        ctx.stroke();
        // The barrel, brass, with its grip's rings
        ctx.strokeStyle = stroke;
        ctx.lineWidth = Math.max(1.2, s * 0.02);
        ctx.fillStyle = "#e0b040";
        roundRect(ctx, -s * 0.042, -s * 0.03, s * 0.084, s * 0.21, s * 0.03);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1c1816";
        ctx.fillRect(-s * 0.042, s * 0.03, s * 0.084, s * 0.02);
        ctx.fillRect(-s * 0.042, s * 0.09, s * 0.084, s * 0.02);
        // The flight: two fins wide, red and pale
        ctx.fillStyle = "#c4281c";
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.12);
        ctx.lineTo(-s * 0.1, -s * 0.24);
        ctx.lineTo(-s * 0.1, -s * 0.36);
        ctx.lineTo(0, -s * 0.29);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#efe6d0";
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.12);
        ctx.lineTo(s * 0.1, -s * 0.24);
        ctx.lineTo(s * 0.1, -s * 0.36);
        ctx.lineTo(0, -s * 0.29);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case "quarters": {
      // Drawn again after the fresh readings of Dec 6, 2026 (not named even enlarged; the coins' fill stood 1.08
      // to 1 on the card): the roll lying, its paper torn back at the right end to the stack of coins' rims and
      // the last coin's face; two loose coins before it, each pale with a dark ring inside its rim.
      const coin = "#f2eee4";
      const rim = "#1c1816";
      // The paper, with its two printed bands
      ctx.fillStyle = "#d9742c";
      ctx.fillRect(-s * 0.3, -s * 0.2, s * 0.34, s * 0.3);
      ctx.strokeStyle = stroke;
      ctx.strokeRect(-s * 0.3, -s * 0.2, s * 0.34, s * 0.3);
      ctx.fillStyle = "#efe6d0";
      ctx.fillRect(-s * 0.24, -s * 0.2, s * 0.06, s * 0.3);
      ctx.fillRect(-s * 0.1, -s * 0.2, s * 0.06, s * 0.3);
      // The folded end at the left
      ctx.fillStyle = "#9c4a16";
      ctx.beginPath();
      ctx.ellipse(-s * 0.3, -s * 0.05, s * 0.05, s * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // The bare coins at the right: three rims, then the last coin's face
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = coin;
        ctx.beginPath();
        ctx.ellipse(s * (0.06 + i * 0.055), -s * 0.05, s * 0.06, s * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rim;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(s * 0.225, -s * 0.05, s * 0.032, s * 0.09, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Two loose coins lying before the roll
      for (const [ox, oy] of [[-0.14, 0.25], [0.12, 0.27]] as const) {
        ctx.fillStyle = coin;
        ctx.beginPath();
        ctx.ellipse(ox * s, oy * s, s * 0.13, s * 0.075, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rim;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(ox * s, oy * s, s * 0.075, s * 0.038, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "hairspray": {
      // Tall teal aerosol can
      ctx.fillStyle = "#2b8a7d";
      roundRect(ctx, -s * 0.14, -s * 0.16, s * 0.28, s * 0.48, s * 0.05);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      // Pink wrap band
      ctx.fillStyle = "#c04f72";
      ctx.fillRect(-s * 0.135, -s * 0.04, s * 0.27, s * 0.15);
      ctx.strokeRect(-s * 0.135, -s * 0.04, s * 0.27, s * 0.15);
      // Cream cap & dark nozzle
      ctx.fillStyle = "#d8c8ae";
      roundRect(ctx, -s * 0.09, -s * 0.30, s * 0.18, s * 0.14, s * 0.03);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#26211e";
      ctx.fillRect(s * 0.04, -s * 0.26, s * 0.06, s * 0.05);
      break;
    }
    case "flare": {
      // Drawn again after the fresh readings of Dec 6, 2026 (it read as a stick of something): the red tube
      // standing aslant, its cap at the foot, its pale band, and the flame it burns with at the head.
      ctx.save();
      ctx.rotate(-0.5);
      // Red waxed tube
      ctx.fillStyle = "#c4281c";
      ctx.fillRect(-s * 0.26, -s * 0.07, s * 0.4, s * 0.14);
      ctx.strokeStyle = stroke;
      ctx.strokeRect(-s * 0.26, -s * 0.07, s * 0.4, s * 0.14);
      // Pale band
      ctx.fillStyle = "#efe6d0";
      ctx.fillRect(-s * 0.1, -s * 0.07, s * 0.1, s * 0.14);
      ctx.strokeRect(-s * 0.1, -s * 0.07, s * 0.1, s * 0.14);
      // The cap at the foot, wider than the tube
      ctx.fillStyle = "#1c1816";
      roundRect(ctx, -s * 0.36, -s * 0.095, s * 0.12, s * 0.19, s * 0.02);
      ctx.fill();
      // The flame: a red tongue, an orange one inside it and a pale core, and three sparks
      ctx.fillStyle = "#d9742c";
      ctx.beginPath();
      ctx.moveTo(s * 0.14, -s * 0.085);
      ctx.quadraticCurveTo((s * 0.22 + s * 0.34) / 2, (-s * 0.2 + -s * 0.1) / 2, s * 0.46, -s * 0.02);
      ctx.quadraticCurveTo((s * 0.34 + s * 0.24) / 2, (s * 0.06 + s * 0.2) / 2, s * 0.14, s * 0.085);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff0b0";
      ctx.beginPath();
      ctx.moveTo(s * 0.15, -s * 0.045);
      ctx.quadraticCurveTo((s * 0.2 + s * 0.27) / 2, (-s * 0.09 + -s * 0.05) / 2, s * 0.33, -s * 0.01);
      ctx.quadraticCurveTo((s * 0.27 + s * 0.2) / 2, (s * 0.04 + s * 0.09) / 2, s * 0.15, s * 0.045);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#fff0b0";
      for (const [ox, oy] of [[0.2, -0.34], [0.36, -0.12], [0.33, -0.3]] as const) {
        ctx.fillRect(ox * s - s * 0.018, oy * s - s * 0.018, s * 0.036, s * 0.036);
      }
      break;
    }
    case "firecrackers": {
      // Drawn again after the fresh readings of Dec 6, 2026 (they read as a ladder of capsules): the crackers hang
      // from one fuse, each by its own short wick, aslant like leaves on a stem, and the fuse burns at its head.
      const fuse = "#1c1816";
      ctx.strokeStyle = fuse;
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(s * 0.05, -s * 0.27);
      ctx.quadraticCurveTo((-s * 0.06 + s * 0.06) / 2, (-s * 0.12 + s * 0.02) / 2, 0, s * 0.16);
      ctx.stroke();
      // The spark at the fuse's head
      ctx.fillStyle = "#fff0b0";
      ctx.strokeStyle = "#d9742c";
      ctx.lineWidth = Math.max(1, s * 0.02);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = s * (i % 2 === 0 ? 0.085 : 0.035);
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const px = s * 0.07 + Math.cos(a) * r;
        const py = -s * 0.275 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Six crackers, three to a side
      ctx.lineWidth = Math.max(1.2, s * 0.02);
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const hangY = -s * 0.15 + i * s * 0.055;
        ctx.save();
        ctx.translate(side * s * 0.01, hangY);
        ctx.rotate(side * -0.95);
        // its wick
        ctx.strokeStyle = fuse;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, s * 0.06);
        ctx.stroke();
        // its red tube, the pale band round it and the dark plug at its end
        ctx.fillStyle = "#c4281c";
        ctx.fillRect(-s * 0.04, s * 0.06, s * 0.08, s * 0.24);
        ctx.fillStyle = "#efe6d0";
        ctx.fillRect(-s * 0.04, s * 0.1, s * 0.08, s * 0.04);
        ctx.fillStyle = fuse;
        ctx.fillRect(-s * 0.04, s * 0.27, s * 0.08, s * 0.03);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(-s * 0.04, s * 0.06, s * 0.08, s * 0.24);
        ctx.restore();
      }
      break;
    }
    case "bottle_rocket": {
      ctx.save();
      ctx.rotate(-0.62);
      // Bamboo stick
      ctx.fillStyle = "#b89660";
      ctx.fillRect(-s * 0.34, -s * 0.025, s * 0.42, s * 0.05);
      ctx.strokeStyle = stroke;
      ctx.strokeRect(-s * 0.34, -s * 0.025, s * 0.42, s * 0.05);
      // Rocket body (red + cream stripe)
      ctx.fillStyle = "#9a1e18";
      roundRect(ctx, -s * 0.04, -s * 0.09, s * 0.26, s * 0.18, s * 0.03);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e8dcc2";
      ctx.fillRect(s * 0.05, -s * 0.085, s * 0.08, s * 0.17);
      // Pointed nose cone
      ctx.fillStyle = "#b82420";
      ctx.beginPath();
      ctx.moveTo(s * 0.22, -s * 0.10);
      ctx.lineTo(s * 0.38, 0);
      ctx.lineTo(s * 0.22, s * 0.10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "clippers": {
      // Drawn again after the fresh readings of Dec 6, 2026 (they read as a jar or a gadget: no teeth or blade
      // drawn, and the body's fill stood 1.09 to 1 on the card): a black body with its pale grip, the steel head
      // with its row of teeth, the switch and the cord.
      // The cord, behind the body
      ctx.strokeStyle = "#1c1816";
      ctx.lineWidth = Math.max(2, s * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.quadraticCurveTo((s * 0.02 + s * 0.26) / 2, (s * 0.42 + s * 0.4) / 2, s * 0.3, s * 0.22);
      ctx.stroke();
      // The body, narrower toward the cord
      ctx.fillStyle = "#1c1816";
      ctx.beginPath();
      ctx.moveTo(-s * 0.15, -s * 0.14);
      ctx.lineTo(s * 0.15, -s * 0.14);
      ctx.lineTo(s * 0.1, s * 0.32);
      ctx.lineTo(-s * 0.1, s * 0.32);
      ctx.closePath();
      ctx.fill();
      // The pale grip on it, and the red switch
      ctx.fillStyle = "#efe6d0";
      roundRect(ctx, -s * 0.07, s * 0.04, s * 0.14, s * 0.22, s * 0.03);
      ctx.fill();
      ctx.fillStyle = "#c4281c";
      ctx.fillRect(-s * 0.04, -s * 0.09, s * 0.08, s * 0.08);
      // The steel head
      ctx.lineWidth = Math.max(1.2, s * 0.02);
      ctx.strokeStyle = "#1c1816";
      ctx.fillStyle = "#f2eee4";
      ctx.fillRect(-s * 0.18, -s * 0.22, s * 0.36, s * 0.08);
      ctx.strokeRect(-s * 0.18, -s * 0.22, s * 0.36, s * 0.08);
      // The teeth: five, with the gaps between them as wide as they are
      for (let i = 0; i < 5; i++) {
        const tx = -s * 0.18 + i * s * 0.08;
        ctx.fillRect(tx, -s * 0.34, s * 0.04, s * 0.12);
        ctx.strokeRect(tx, -s * 0.34, s * 0.04, s * 0.12);
      }
      break;
    }
    default: {
      ctx.fillStyle = "#9c6d48";
      roundRect(ctx, -s * 0.16, -s * 0.16, s * 0.32, s * 0.38, s * 0.05);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
};

/**
 * Formats a non-negative dollar amount for house-card display (`$0`, `$5`, `$999`, `$99,999`).
 * Clamps NaN, Infinity, and negative values to `$0` so displayed strings never emit NaN or `-`.
 */
export const formatShopDollars = (amount: number): string => {
  const safe = Math.round(sanitizeNonNegFinite(amount, 0));
  const grouped = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${grouped}`;
};

/**
 * The nought of a typed price that stands alone (the lead's B2256, 3; Dec 7, 2026). The outline that gives the
 * figures their weight is left off the nought, whose inside it would close (B1820, 4a: 3 px open or more in the
 * hand), so its sides were the face's own, 0.094 of the type's size beside a 1 whose stem with its outline is
 * 0.159: from the seat a fresh reader found every nought thinner and paler than the two signs before it and the
 * price open to be taken for one dollar. So each nought is drawn once more on its own, over the face's: `wide`
 * times as wide about its own middle, with an outline of `outline` of the type's size before the widening. Its
 * sides are then (0.094 + 0.036) x 1.224 = 0.159 of the type's size, the 1's stem, and its inside
 * (0.196 - 0.036) x 1.224 = 0.196, what the face's own nought has. It is 0.514 of the type's size across in a
 * room of 0.54, and 0.036 higher than the face's (the other figures' outline makes them 0.065 higher).
 */
export const TYPED_NOUGHT = { wide: 1.224, outline: 0.036 } as const;
const drawTypedNoughts = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontPx: number,
  align: CanvasTextAlign,
  maxWidth?: number,
): void => {
  if (!text.includes("0")) return;
  const whole = ctx.measureText(text).width;
  const pressed = maxWidth !== undefined && maxWidth > 0 && whole > maxWidth ? maxWidth / whole : 1;
  const left = align === "right" || align === "end" ? x - whole * pressed : align === "center" ? x - (whole * pressed) / 2 : x;
  for (let k = 0; k < text.length; k++) {
    if (text[k] !== "0") continue;
    // The face gives every character half its size; the room between characters follows each.
    const middle = left + (ctx.measureText(text.slice(0, k)).width + fontPx * 0.25) * pressed;
    const wide = TYPED_NOUGHT.wide * pressed;
    ctx.save();
    (ctx as unknown as { letterSpacing: string }).letterSpacing = "0px";
    ctx.textAlign = "center";
    ctx.lineWidth = fontPx * TYPED_NOUGHT.outline;
    ctx.scale(wide, 1);
    ctx.strokeText("0", middle / wide, y);
    ctx.fillText("0", middle / wide, y);
    ctx.restore();
  }
};

/**
 * A thing's price. Where Sal has put a price up, the typewriter's old price stands struck beside the pen's new one.
 *
 * The struck price after the fresh readings of Dec 6, 2026 (fr1 guessed four struck digits of the grid; fr2 could
 * not rule a 6 out of a struck 5; the lead's B1820, 4b): in the grid it is the size and weight of a price that
 * stands alone (`struckOfPrice` 1; on the big view 0.88 of it, as it was, which is above the bar there), in the
 * price's own ink, and the pen's strike is one thin line across the whole old figure from its lower left to its
 * upper right, no thicker than half a digit's stroke (the lead's B1845, 4; a short slash between two figures was
 * tried first and did not read as a strike).
 */
const drawPrice = (
  ctx: CanvasRenderingContext2D,
  itemId: ShopItemId,
  price: number,
  x: number,
  y: number,
  fontPx: number,
  align: CanvasTextAlign = "right",
  maxWidth?: number,
  struckOfPrice = 0.88,
  saleTile = false,
): void => {
  const oldP =
    typeof itemId === "string" && Object.prototype.hasOwnProperty.call(OLD_PRICE, itemId)
      ? OLD_PRICE[itemId]
      : undefined;
  ctx.save();
  ctx.textBaseline = "middle";
  if (oldP !== undefined) {
    const newText = formatShopDollars(price);
    const oldText = formatShopDollars(oldP);
    let effFontPx = fontPx;
    ctx.font = `bold italic ${Math.round(effFontPx * PEN_OF_TYPE)}px ${PEN}`;
    spaceType(ctx);
    let newW = ctx.measureText(newText).width;
    ctx.font = `bold ${Math.round(effFontPx * struckOfPrice)}px ${TYPEWRITER}`;
    spaceType(ctx);
    let oldW = ctx.measureText(oldText).width;
    let gap = effFontPx * 0.32;
    const totalW = oldW + gap + newW;
    if (maxWidth !== undefined && maxWidth > 0 && totalW > maxWidth) {
      const scale = maxWidth / totalW;
      effFontPx = Math.max(8, effFontPx * scale);
      ctx.font = `bold italic ${Math.round(effFontPx * PEN_OF_TYPE)}px ${PEN}`;
      spaceType(ctx);
      newW = ctx.measureText(newText).width;
      ctx.font = `bold ${Math.round(effFontPx * struckOfPrice)}px ${TYPEWRITER}`;
      spaceType(ctx);
      oldW = ctx.measureText(oldText).width;
      gap = effFontPx * 0.32;
    }
    const struckPx = Math.round(effFontPx * struckOfPrice);

    const oldX = align === "right" ? x - newW - gap : x;
    const newX = align === "right" ? x : x + oldW + gap;

    ctx.textAlign = align === "right" ? "right" : "left";
    const oldLeft = align === "right" ? oldX - oldW : oldX;
    const digits = ctx.measureText(oldText.slice(1));
    const over = (digits as Partial<TextMetrics>).actualBoundingBoxAscent;
    const under = (digits as Partial<TextMetrics>).actualBoundingBoxDescent;
    const head = y - (typeof over === "number" && Number.isFinite(over) && over > 0 ? over : struckPx * DIGIT_REACH.head);
    const foot = y + (typeof under === "number" && Number.isFinite(under) && under > 0 ? under : struckPx * DIGIT_REACH.foot);
    if (saleTile) {
      // The pen's strike on a sale tile (B2190, 1): beneath the figure's ink, its ends past the figure.
      const yAt = (part: number): number => foot + (head - foot) * part;
      const rise = (yAt(SALE_STRIKE.to) - yAt(SALE_STRIKE.from)) / oldW;
      const past = struckPx * SALE_STRIKE.past;
      ctx.strokeStyle = PALETTE.penBlue;
      ctx.lineWidth = struckPx * SALE_STRIKE.width;
      ctx.beginPath();
      ctx.moveTo(oldLeft - past, yAt(SALE_STRIKE.from) - rise * past);
      ctx.lineTo(oldLeft + oldW + past, yAt(SALE_STRIKE.to) + rise * past);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.ink;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = Math.max(0.7, struckPx * (0.025 + TYPEWRITER_WEIGHT));
    ctx.lineJoin = "round";
    ctx.strokeText(oldText, oldX, y);
    ctx.fillText(oldText, oldX, y);

    if (!saleTile) {
      // The pen's strike: one thin line across the whole old figure, from its lower left to its upper right.
      ctx.strokeStyle = PALETTE.penBlue;
      ctx.lineWidth = struckPx * STRIKE.width;
      ctx.beginPath();
      ctx.moveTo(oldLeft, foot);
      ctx.lineTo(oldLeft + oldW, head);
      ctx.stroke();
    }

    ctx.font = `bold italic ${Math.round(effFontPx * PEN_OF_TYPE)}px ${PEN}`;

    spaceType(ctx);
    ctx.fillStyle = PALETTE.penBlue;
    // The pen's figures are drawn as the pen's face has them, with no outline: its 1's stem is 0.155 of its size
    // and its other strokes are wider, and an outline would close its nought (B1845, 6: 3 px open or more).
    ctx.textAlign = align === "right" ? "right" : "left";
    const penPx = Math.round(effFontPx * PEN_OF_TYPE);
    const penY = y - effFontPx * 0.03;
    const penLeft = align === "right" ? newX - newW : newX;
    // The word is drawn from its left in runs: a 1 or a 0 alone on a sheared canvas (PEN_UPRIGHT), what stands
    // between them as the face has it. Each run stands where the face's advances put it.
    ctx.textAlign = "left";
    for (let k = 0, from = 0; k <= newText.length; k++) {
      const lean = k < newText.length ? PEN_UPRIGHT[newText[k]] : 0;
      if (lean === undefined) continue;
      if (k > from) ctx.fillText(newText.slice(from, k), penLeft + ctx.measureText(newText.slice(0, from)).width, penY);
      from = k + 1;
      if (k === newText.length) break;
      ctx.save();
      shearAbout(ctx, lean, penY);
      ctx.fillText(newText[k], penLeft + ctx.measureText(newText.slice(0, k)).width, 0);
      ctx.restore();
    }
    // The pen's stroke through its dollar sign (PEN_DOLLAR_STROKE).
    const barX = penLeft + penPx * PEN_DOLLAR_STROKE.at;
    const barHalf = (penPx * PEN_DOLLAR_STROKE.width) / 2;
    ctx.beginPath();
    ctx.moveTo(barX - barHalf, penY - penPx * PEN_DOLLAR_STROKE.over);
    ctx.lineTo(barX + barHalf, penY - penPx * PEN_DOLLAR_STROKE.over);
    ctx.lineTo(barX + barHalf, penY + penPx * PEN_DOLLAR_STROKE.under);
    ctx.lineTo(barX - barHalf, penY + penPx * PEN_DOLLAR_STROKE.under);
    ctx.closePath();
    ctx.fill();
  } else {
    const newText = formatShopDollars(price);
    ctx.font = `bold ${fontPx}px ${TYPEWRITER}`;
    spaceType(ctx);
    ctx.fillStyle = PALETTE.ink;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = Math.max(0.7, fontPx * (0.025 + TYPEWRITER_WEIGHT));
    ctx.lineJoin = "round";
    ctx.textAlign = align;
    // The outline that gives the figures their weight is left off the nought, whose inside it would close (the
    // typewriter's face gives every character the same room, so a space stands in for it): the bar asks for an
    // inside 3 px open (B1820, 4a). The nought gets its weight from its own drawing (TYPED_NOUGHT).
    const outlined = newText.replace(/0/g, " ");
    if (maxWidth !== undefined && maxWidth > 0) {
      ctx.strokeText(outlined, x, y, maxWidth);
      ctx.fillText(newText, x, y, maxWidth);
    } else {
      ctx.strokeText(outlined, x, y);
      ctx.fillText(newText, x, y);
    }
    drawTypedNoughts(ctx, newText, x, y, fontPx, align, maxWidth);
  }
  ctx.restore();
};

export interface HouseCardRenderContext {
  /** Count of each item currently owned/bought tonight (derived from world.shop.bought). */
  readonly ownedCounts?: Readonly<Partial<Record<ShopItemId, number>>>;
  /** What the BUY plate of the thing's page says (src/shop/plate.ts; read from the world by `plateFromWorld`). With none, or BUY, the plate is drawn as before. */
  readonly plate?: ShopPlate;
  /** What each thing's order says on its tile of the grid (the lead's B8954, i): the same plate its own page has, for every thing whose plate is not BUY. */
  readonly tilePlates?: Readonly<Partial<Record<ShopItemId, ShopPlate>>>;
}

/**
 * THE GRID SAYS WHAT A THING'S ORDER DOES (the lead's B8920 and B8954, i; Dec 16, 2026). BEFORE the words ORDERED,
 * TABLE'S FULL and NO MONEY stood on the thing's own page alone: with the grid or another page up, an order that
 * waited, was dropped by the guard or left for want of dollars showed nothing. NOW the thing's tile says the
 * plate's own words (src/shop/plate.ts), in a badge of the plates' family under OWNED and SHORT, for as long as
 * the page says them.
 *
 * The words go into the tile's width at the bar's size: the typewriter's face is of one advance (half its size)
 * and a badge's letters stand `BADGE_WEIGHT` of the size apart, so 9 letters go into a tile of four columns and 12
 * into one of three. Words longer than that are broken at their last space into two badges, one under the other.
 */
export const TILE_WORD_LETTERS = { 3: 12, 4: 9 } as const;
export const tileWordsOf = (text: string, cols: number): readonly string[] => {
  const most = cols >= 4 ? TILE_WORD_LETTERS[4] : TILE_WORD_LETTERS[3];
  const cut = text.lastIndexOf(" ");
  return text.length <= most || cut <= 0 ? [text] : [text.slice(0, cut), text.slice(cut + 1)];
};

/** The plate of every thing with an order that waits, is under way, or left within the plate's time: none for a thing whose plate is BUY. Null with nothing to say. */
export const tilePlatesFromWorld = (shop: Parameters<typeof plateFromWorld>[0], items: readonly { readonly id: string }[]): Partial<Record<ShopItemId, ShopPlate>> | null => {
  const some = (list: unknown): boolean => Array.isArray(list) && list.length > 0;
  if (!some(shop.orders) && !shop.serve && !some(shop.full) && !some(shop.short)) return null;
  let out: Partial<Record<ShopItemId, ShopPlate>> | null = null;
  for (const item of items) {
    const plate = plateFromWorld(shop, item.id);
    if (plate.word !== "BUY") (out ??= Object.create(null) as Partial<Record<ShopItemId, ShopPlate>>)[item.id as ShopItemId] = plate;
  }
  return out;
};

/**
 * How the plate looks when it says ORDERED or TABLE'S FULL (the lead's B907, 3 and B930, 3). The numbers are
 * the words' builder's (Dec 5, 2026), after `ui.backing.soft` in src/ui/tuning.ts: its ground and its ink.
 * The border is 2 px on the card's 1024 px canvas and 1 px on its 512 px one. The type is the BUY plate's.
 */
export const PLATE_LOOK = {
  orderedFill: "#1e1712",
  fullFill: "#2a1814",
  border: "#9c7b43",
  /** ORDERED with the plate in focus, while one more order of it can be paid for. */
  borderFocus: "#c8a564",
  ink: "#f8efda",
  borderPxAt1024: 2,
  typeOfWidth: 0.040,
} as const;

/**
 * How the OWNED badge looks (the lead's B980, 2a): of the plates' family. The numbers are the words' builder's
 * (Dec 5, 2026): the ORDERED plate's ground and border, a quieter ink, the border 2 px on the card's 1024 px
 * canvas and 1 px on its 512 px one. The badge keeps its own box and its own type (the plate's 0.040 type does
 * not go into its 43 px box: STATED by the words' builder). It looks the same hovered, in focus or neither.
 */
export const OWNED_LOOK = {
  fill: PLATE_LOOK.orderedFill,
  border: PLATE_LOOK.border,
  ink: "#d0c0a2",
  borderPxAt1024: PLATE_LOOK.borderPxAt1024,
} as const;

/** The room at each side of a badge's words inside its box, in px of the canvas. */
const BADGE_PAD_X = 3;

const drawCornerBadge = (
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  align: "left" | "right",
  bgColor: string,
  fontPx: number,
  badgeH: number,
  radius: number,
  maxWidth?: number,
  look?: { readonly border: string; readonly borderPx: number; readonly ink: string },
): void => {
  ctx.save();
  ctx.font = `bold ${fontPx}px ${TYPEWRITER}`;
  spaceType(ctx, BADGE_WEIGHT);
  const rawTextW = ctx.measureText(label).width;
  const padX = BADGE_PAD_X;
  const uncappedW = rawTextW + padX * 2;
  const badgeW = maxWidth !== undefined && maxWidth > 0 ? Math.min(uncappedW, maxWidth) : uncappedW;
  const innerTextMaxW = Math.max(1, badgeW - padX * 2);
  const bx = align === "right" ? x - badgeW : x;
  ctx.fillStyle = bgColor;
  roundRect(ctx, bx, y, badgeW, badgeH, radius);
  ctx.fill();
  if (look) {
    ctx.strokeStyle = look.border;
    ctx.lineWidth = look.borderPx;
    ctx.stroke();
  }
  ctx.fillStyle = look ? look.ink : PALETTE.creamText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // The pale words on the dark box are drawn with an outline in their own ink: without it their strokes showed
  // 2 px in a still of the card in the hand, the bar asks for 3 (B1820, 3).
  ctx.strokeStyle = look ? look.ink : PALETTE.creamText;
  ctx.lineWidth = Math.max(0.8, fontPx * BADGE_WEIGHT);
  ctx.lineJoin = "round";
  if (rawTextW > innerTextMaxW) {
    ctx.strokeText(label, bx + badgeW / 2, y + badgeH / 2 + 0.5, innerTextMaxW);
    ctx.fillText(label, bx + badgeW / 2, y + badgeH / 2 + 0.5, innerTextMaxW);
  } else {
    ctx.strokeText(label, bx + badgeW / 2, y + badgeH / 2 + 0.5);
    ctx.fillText(label, bx + badgeW / 2, y + badgeH / 2 + 0.5);
  }
  ctx.restore();
};

/** Renders the live house card UI onto a 2D canvas from HouseCardState + non-pot dollars. */
export const renderHouseCardCanvas = (
  canvas: HTMLCanvasElement,
  state: Readonly<HouseCardState>,
  playerNonPotDollars: number,
  cfg: ShowcaseConfig,
  renderCtx?: HouseCardRenderContext,
): void => {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d")!;
  const ownedCounts = renderCtx?.ownedCounts;
  const ownedLook = { border: OWNED_LOOK.border, borderPx: Math.max(1, Math.round((w * OWNED_LOOK.borderPxAt1024) / 1024)), ink: OWNED_LOOK.ink };

  // Card stock background
  ctx.fillStyle = PALETTE.cardBg;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper grain speckles (deterministic)
  ctx.fillStyle = "rgba(80, 56, 32, 0.035)";
  for (let i = 0; i < 160; i++) {
    const gx = ((i * 733) % 997) / 997 * w;
    const gy = ((i * 419) % 991) / 991 * h;
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Double crimson diner border
  const padOut = Math.round(w * 0.02);
  const padIn = Math.round(w * 0.032);
  ctx.strokeStyle = PALETTE.crimson;
  ctx.lineWidth = Math.max(3, w * 0.0055);
  roundRect(ctx, padOut, padOut, w - padOut * 2, h - padOut * 2, w * 0.018);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.5, w * 0.0024);
  roundRect(ctx, padIn, padIn, w - padIn * 2, h - padIn * 2, w * 0.012);
  ctx.stroke();

  const layout = getHouseCardLayout(state, cfg);

  // The coffee ring: one stain, at one place in both views, in the lower band where no tile, plate or price stands (B1315, 6).
  drawCoffeeRing(ctx, w * HOUSE_CARD_LAYOUT.bandRingX, h * HOUSE_CARD_LAYOUT.bandRingY, w * HOUSE_CARD_LAYOUT.bandRingR);

  if (layout.view === "detail" && layout.buy && layout.back) {
    const detail = getExpandedDetailView(state, playerNonPotDollars, cfg);
    if (detail) {
      // Left large item tile
      const tileX = w * 0.06;
      const tileY = h * 0.10;
      const tileW = w * 0.36;
      const tileH = h * 0.80;
      ctx.fillStyle = PALETTE.tileBg;
      roundRect(ctx, tileX, tileY, tileW, tileH, w * 0.018);
      ctx.fill();
      ctx.strokeStyle = PALETTE.tileBorder;
      ctx.lineWidth = Math.max(2, w * 0.003);
      ctx.stroke();
      drawItemIcon(ctx, detail.id, tileX + tileW / 2, tileY + tileH / 2, Math.min(tileW, tileH) * 0.78);

      // Right info column (aligned to the shared BUY/BACK UV boxes)
      const buyRect = uvBoxToCanvasRect(layout.buy.uv, w, h);
      const backRect = uvBoxToCanvasRect(layout.back.uv, w, h);
      const rx = buyRect.x;
      const rw = buyRect.w;
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold ${Math.round(w * 0.038)}px ${TYPEWRITER}`;
      spaceType(ctx);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      // A name that does not go into the column at its own width goes on two lines, broken at the space nearest
      // its middle (the first fresh reading's bar, B1820: no word pressed narrower; one name is so long).
      const nameLinesOf = (name: string): string[] => {
        if (ctx.measureText(name).width <= rw) return [name];
        const spaces = [...name].map((ch, i) => (ch === " " ? i : -1)).filter((i) => i > 0);
        if (spaces.length === 0) return [name];
        const at = spaces.reduce((best, i) => (Math.abs(i - name.length / 2) < Math.abs(best - name.length / 2) ? i : best));
        return [name.slice(0, at), name.slice(at + 1)];
      };
      const detailName = nameLinesOf(detail.name);
      if (detailName.length === 1) typeWord(ctx, detail.name, rx, h * 0.20, rw);
      else detailName.forEach((line, n) => typeWord(ctx, line, rx, h * (n === 0 ? 0.155 : 0.225), rw));

      // Thin divider
      ctx.strokeStyle = PALETTE.tileBorder;
      ctx.lineWidth = Math.max(1.5, w * 0.002);
      ctx.beginPath();
      ctx.moveTo(rx, h * 0.27);
      ctx.lineTo(rx + rw, h * 0.27);
      ctx.stroke();

      // Owned badge in detail view when item was already bought tonight
      const detailOwned = sanitizeNonNegInt(ownedCounts?.[detail.id], 0);
      const priceMaxW = detailOwned > 0 ? rw * 0.54 : rw;
      const badgeMaxW = rw * 0.42;

      // Price
      drawPrice(ctx, detail.id, detail.price, rx, h * 0.37, Math.round(w * 0.044), "left", priceMaxW);

      if (detailOwned > 0) {
        const badgeLabel = detailOwned > 1 ? `OWNED x${detailOwned}` : "OWNED";
        drawCornerBadge(
          ctx,
          badgeLabel,
          rx + rw,
          h * 0.335,
          "right",
          OWNED_LOOK.fill,
          Math.round(w * BAR_TYPE_RATIO),
          h * 0.064,
          w * 0.008,
          badgeMaxW,
          ownedLook,
        );
      }

      // BUY button (drawn from shared layout.buy.uv). While an order of the thing is in the queue or under way
      // it reads ORDERED (with the count over one); for 3 s after the guard dropped one, TABLE'S FULL; for 3 s
      // after one left for want of dollars, NO MONEY (B1537, 3), on TABLE'S FULL's ground.
      const plate = renderCtx?.plate && renderCtx.plate.word !== "BUY" ? renderCtx.plate : null;
      if (plate) {
        ctx.fillStyle = plate.word === "ORDERED" ? PLATE_LOOK.orderedFill : PLATE_LOOK.fullFill;
        roundRect(ctx, buyRect.x, buyRect.y, buyRect.w, buyRect.h, w * 0.016);
        ctx.fill();
        // In focus the border is the lighter brass, and only while a press would be one more order he can pay for.
        ctx.strokeStyle = plate.word === "ORDERED" && detail.canBuy && state.detailFocus === "buy" ? PLATE_LOOK.borderFocus : PLATE_LOOK.border;
        ctx.lineWidth = Math.max(1, Math.round((w * PLATE_LOOK.borderPxAt1024) / 1024));
        ctx.stroke();
        ctx.fillStyle = PLATE_LOOK.ink;
        ctx.font = `bold ${Math.round(w * PLATE_LOOK.typeOfWidth)}px ${TYPEWRITER}`;
        spaceType(ctx);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        typeWord(ctx, plateText(plate), buyRect.x + buyRect.w / 2, buyRect.y + buyRect.h / 2);
      } else if (detail.canBuy) {
        ctx.fillStyle = PALETTE.crimson;
        roundRect(ctx, buyRect.x, buyRect.y, buyRect.w, buyRect.h, w * 0.016);
        ctx.fill();
        ctx.strokeStyle = PALETTE.crimsonDark;
        ctx.lineWidth = Math.max(2, w * 0.003);
        ctx.stroke();
        ctx.fillStyle = PALETTE.creamText;
        ctx.font = `bold ${Math.round(w * 0.040)}px ${TYPEWRITER}`;
        spaceType(ctx);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        typeWord(ctx, "BUY", buyRect.x + buyRect.w / 2, buyRect.y + buyRect.h / 2);
      } else {
        ctx.fillStyle = PALETTE.struckFill;
        roundRect(ctx, buyRect.x, buyRect.y, buyRect.w, buyRect.h, w * 0.016);
        ctx.fill();
        ctx.strokeStyle = PALETTE.struckBorder;
        ctx.lineWidth = Math.max(2, w * 0.003);
        ctx.stroke();
        ctx.fillStyle = PALETTE.struckText;
        ctx.font = `bold ${Math.round(w * 0.038)}px ${TYPEWRITER}`;
        spaceType(ctx);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        typeWord(ctx, "BUY", buyRect.x + buyRect.w / 2, buyRect.y + buyRect.h / 2);
        // Clear crimson strikethrough across BUY button
        ctx.strokeStyle = PALETTE.crimson;
        ctx.lineWidth = Math.max(3, w * 0.006);
        ctx.beginPath();
        ctx.moveTo(buyRect.x + buyRect.w * 0.08, buyRect.y + buyRect.h * 0.54);
        ctx.lineTo(buyRect.x + buyRect.w * 0.92, buyRect.y + buyRect.h * 0.46);
        ctx.stroke();
      }
      if (!plate && state.detailFocus === "buy") {
        const inset = Math.max(4, w * 0.0052);
        ctx.strokeStyle = PALETTE.hoverInnerRing;
        ctx.lineWidth = Math.max(2.2, w * 0.0028);
        roundRect(
          ctx,
          buyRect.x + inset,
          buyRect.y + inset,
          buyRect.w - inset * 2,
          buyRect.h - inset * 2,
          w * 0.012,
        );
        ctx.stroke();
      }

      // BACK button (drawn from shared layout.back.uv)
      ctx.fillStyle = PALETTE.backFill;
      roundRect(ctx, backRect.x, backRect.y, backRect.w, backRect.h, w * 0.016);
      ctx.fill();
      if (state.detailFocus === "back") {
        ctx.strokeStyle = PALETTE.crimson;
        ctx.lineWidth = Math.max(4.5, w * 0.0064);
        ctx.stroke();
        const inset = Math.max(4, w * 0.0052);
        ctx.strokeStyle = PALETTE.hoverInnerRing;
        ctx.lineWidth = Math.max(1.8, w * 0.0024);
        roundRect(
          ctx,
          backRect.x + inset,
          backRect.y + inset,
          backRect.w - inset * 2,
          backRect.h - inset * 2,
          w * 0.012,
        );
        ctx.stroke();
      } else {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = Math.max(2, w * 0.0032);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `bold ${Math.round(w * 0.038)}px ${TYPEWRITER}`;
      spaceType(ctx);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      typeWord(ctx, "BACK", backRect.x + backRect.w / 2, backRect.y + backRect.h / 2);
      return;
    }
  }

  // ---- Grid view: 3 category tabs across top + 3x2 / 4x2 item tiles ----
  // One rule in the border's ink closes the grid at the band's top (B1315, 6): the grid's width, the inner border's weight.
  ctx.strokeStyle = PALETTE.crimson;
  ctx.lineWidth = Math.max(1.5, w * 0.0024);
  ctx.beginPath();
  ctx.moveTo(w * HOUSE_CARD_LAYOUT.gridX, h * HOUSE_CARD_LAYOUT.bandRuleY);
  ctx.lineTo(w * (1 - HOUSE_CARD_LAYOUT.gridX), h * HOUSE_CARD_LAYOUT.bandRuleY);
  ctx.stroke();

  for (const tabRegion of layout.tabs) {
    const rect = uvBoxToCanvasRect(tabRegion.uv, w, h);
    const active = tabRegion.id === state.category;
    ctx.fillStyle = active ? PALETTE.activeTabBg : PALETTE.inactiveTabBg;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, w * 0.014);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.crimsonDark : PALETTE.tileBorder;
    ctx.lineWidth = Math.max(2, w * (active ? 0.0036 : 0.0024));
    ctx.stroke();

    if (active) {
      // Warm brass underline accent inside active tab for unmistakable active-tab state
      const accentH = Math.max(3, rect.h * 0.11);
      const accentInset = w * 0.014;
      ctx.fillStyle = PALETTE.activeTabAccent;
      ctx.fillRect(
        rect.x + accentInset,
        rect.y + rect.h - accentH - Math.max(2, rect.h * 0.06),
        rect.w - accentInset * 2,
        accentH,
      );
    }

    ctx.fillStyle = active ? PALETTE.creamText : PALETTE.ink;
    ctx.font = `bold ${Math.round(w * 0.034)}px ${TYPEWRITER}`;
    spaceType(ctx);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    typeWord(ctx, tabRegion.id, rect.x + rect.w / 2, rect.y + rect.h * (active ? 0.45 : 0.50), rect.w * 0.92);
  }

  const tilesById = new Map(getVisibleTiles(state, playerNonPotDollars, cfg).map((t) => [t.id, t]));
  const cols = layout.cols;

  // The badges in the bar's type, and the pictures' place (TILE_PRINT, BAR_TYPE_RATIO).
  const barFontPx = Math.round(w * BAR_TYPE_RATIO);
  const badgeH = Math.round(w * TILE_PRINT.badgeH);
  const badgeInsetX = w * TILE_PRINT.badgeInsetX;
  const badgeInsetY = h * TILE_PRINT.pictureTop;
  const badgeGap = w * TILE_PRINT.badgeGap;
  void cols;

  for (const tileRegion of layout.tiles) {
    const tile = tilesById.get(tileRegion.id);
    if (!tile) continue;
    const rect = uvBoxToCanvasRect(tileRegion.uv, w, h);
    const { x, y, w: cellW, h: cellH } = rect;
    const affordable = tile.affordable;
    const hovered = state.hoveredItemId === tile.id;
    const ownedCount = sanitizeNonNegInt(ownedCounts?.[tile.id], 0);

    // Tile fill reflects hover/focus and low-bankroll affordability
    ctx.fillStyle = hovered
      ? affordable
        ? PALETTE.hoverTileBg
        : PALETTE.unaffordableHoverBg
      : affordable
        ? PALETTE.tileBg
        : PALETTE.unaffordableBg;
    roundRect(ctx, x, y, cellW, cellH, w * 0.014);
    ctx.fill();

    if (hovered) {
      // Bold crimson focus ring + crisp inner highlight ring (clean clearance around badges & prices)
      ctx.strokeStyle = PALETTE.crimson;
      ctx.lineWidth = Math.max(4.5, w * 0.0064);
      ctx.stroke();

      const inset = Math.max(4, w * 0.0052);
      ctx.strokeStyle = PALETTE.hoverInnerRing;
      ctx.lineWidth = Math.max(1.8, w * 0.0024);
      roundRect(ctx, x + inset, y + inset, cellW - inset * 2, cellH - inset * 2, w * 0.010);
      ctx.stroke();
    } else {
      ctx.strokeStyle = affordable ? PALETTE.tileBorder : PALETTE.struckBorder;
      ctx.lineWidth = Math.max(1.5, w * 0.0024);
      ctx.stroke();
    }

    const sale = isRepriced(tile.id);
    const picture = tilePicture(rect, w, h, sale);
    ctx.save();
    if (!affordable) ctx.globalAlpha = 0.45;
    drawItemIcon(ctx, tile.id, picture.cx, picture.cy, picture.size);
    ctx.restore();

    // The badges, over the picture's upper part: OWNED at the right; SHORT at the left on OWNED's line where the
    // two go side by side at their own width, under it where they do not. Neither is pressed narrower than its
    // words while it goes into the tile's width.
    const innerBadgeSpan = Math.max(1, cellW - badgeInsetX * 2);
    ctx.save();
    ctx.font = `bold ${barFontPx}px ${TYPEWRITER}`;
    spaceType(ctx, BADGE_WEIGHT);
    const badgeWidthOf = (label: string): number => ctx.measureText(label).width + BADGE_PAD_X * 2;
    const ownedLabel = ownedCount > 1 ? `OWNED x${ownedCount}` : "OWNED";
    const ownedW = ownedCount > 0 ? badgeWidthOf(ownedLabel) : 0;
    const shortW = !affordable ? badgeWidthOf("SHORT") : 0;
    ctx.restore();
    const sideBySide = ownedCount === 0 || affordable || ownedW + badgeGap + shortW <= innerBadgeSpan;
    // The order's words (B8954, i), under the badges above. Three lines of badges at most lie over the picture:
    // where OWNED over SHORT and two lines of the order's words would make four, OWNED gives way while they stand.
    const tilePlate = renderCtx?.tilePlates?.[tile.id];
    const orderWords = tilePlate && tilePlate.word !== "BUY" ? tileWordsOf(plateText(tilePlate), layout.cols) : [];
    const ownedShown = ownedCount > 0 && !(orderWords.length > 1 && !affordable && !sideBySide);
    const shortLine = ownedShown && !sideBySide ? 1 : 0;
    const orderLine = ownedShown || !affordable ? shortLine + 1 : 0;
    orderWords.forEach((word, i) => {
      drawCornerBadge(
        ctx,
        word,
        x + cellW - badgeInsetX,
        y + badgeInsetY + (orderLine + i) * (badgeH + badgeGap),
        "right",
        tilePlate!.word === "ORDERED" ? PLATE_LOOK.orderedFill : PLATE_LOOK.fullFill,
        barFontPx,
        badgeH,
        w * 0.006,
        innerBadgeSpan,
        ownedLook,
      );
    });

    if (ownedShown) {
      drawCornerBadge(
        ctx,
        ownedLabel,
        x + cellW - badgeInsetX,
        y + badgeInsetY,
        "right",
        OWNED_LOOK.fill,
        barFontPx,
        badgeH,
        w * 0.006,
        innerBadgeSpan,
        ownedLook,
      );
    }

    if (!affordable) {
      drawCornerBadge(
        ctx,
        "SHORT",
        x + badgeInsetX,
        y + badgeInsetY + shortLine * (badgeH + badgeGap),
        "left",
        PALETTE.shortBadgeBg,
        barFontPx,
        badgeH,
        w * 0.006,
        innerBadgeSpan,
      );
    }

    const priceY = y + cellH - h * (sale ? TILE_PRINT.salePriceUp : TILE_PRINT.priceUp);

    const priceInsetX = w * 0.015;
    drawPrice(
      ctx,
      tile.id,
      tile.price,
      x + cellW - priceInsetX,
      priceY,
      Math.round(w * GRID_PRICE_FONT_RATIO * (sale ? GRID_SALE_FIGURES : 1)),
      "right",
      Math.max(1, cellW - priceInsetX * 2),
      1,
      sale,
    );
  }
};

export interface ShopBenchOverride {
  cardState?: HouseCardState;
  playerNonPotDollars?: number;
  /** Optional custom world position [x, y, z], Euler rotation [rx, ry, rz], and scale for the house card. */
  cardPose?: { p: [number, number, number]; rot: [number, number, number]; scale?: number } | null;
  /** Optional override for live held-in-hand pose (`hc.heldBy = "left" | "right" | null`). */
  heldBy?: "left" | "right" | null;
  /** Optional override for live `world.shop.bought` active tabletop props. */
  bought?: readonly { item: ShopItemId; tick: number }[];
  /** Show the 3D miniature shop props showcase on the table felt (`true` = 12 legacy showcase props, `"pass8"` = 6 Buy-it-again props, `"all18"` = all 18 bespoke props together). */
  showProps?: boolean | "pass8" | "all18";
  /** Hide hands/stand-in clutter on the table for clean prop/card inspection. */
  hideTableCards?: boolean;
}

export interface ShopSceneOptions {
  /** Optional canvas factory (for headless Node unit tests without a DOM). */
  createCanvas?: (width: number, height: number) => HTMLCanvasElement | null;
  /** The one shadow-only shape for the resting bought things (src/shop/roughthing.ts, B719, B803): given here, it is used in place of the setting and the page's query. Rough tier only. */
  oneShadowShape?: OneShadowShape;
  /** The one shape in the frame for the resting plain bought things (src/shop/roughthing.ts, B394, B930): given here, it is used in place of the setting and the page's query. Rough tier only. */
  oneStillShape?: OneStillShape;
}

/**
 * Builds the canonical visual state key for the 3D house card's 2D canvas texture.
 * Only changes to open state, view, active tab, selected item, hovered item, bankroll,
 * or owned counts produce a new key, preventing redundant 2D canvas redraws while idle
 * or while hovering the same tile across frames.
 */
export const buildHouseCardRenderKey = (
  state: Readonly<HouseCardState>,
  playerNonPotDollars: number,
  ownedCounts: Readonly<Partial<Record<ShopItemId, number>>>,
  plate?: ShopPlate,
  tilePlates?: Readonly<Partial<Record<ShopItemId, ShopPlate>>> | null,
): string => {
  const safeDollars = sanitizeNonNegFinite(playerNonPotDollars, 0);
  const ownedKey = Object.entries(ownedCounts)
    .map(([k, count]) => [k, sanitizeNonNegInt(count, 0)] as const)
    .filter(([, count]) => count > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join(",");
  // The orders' words on the grid's tiles (B8954, i): nothing is added to the key where no tile says one.
  const tilesKey = tilePlates && state.view === "grid"
    ? Object.entries(tilePlates)
        .filter(([, p]) => p && p.word !== "BUY")
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, p]) => `|${k}=${plateText(p as ShopPlate)}`)
        .join("")
    : "";
  return `${state.open ? "open" : "closed"}|${state.view}|${state.category}|${state.selectedItemId ?? ""}|${state.hoveredItemId ?? ""}|${state.detailFocus ?? ""}|${safeDollars}|${ownedKey}${plate && plate.word !== "BUY" ? `|${plateText(plate)}` : ""}${tilesKey}`;
};

export interface ShopSceneDrawer {
  readonly group: THREE.Group;
  readonly cardMesh: THREE.Mesh;
  readonly activePropsGroup: THREE.Group;
  readonly lastRenderKey: () => string;
  /** Number of 2D canvas redraws + CanvasTexture uploads performed since buildShopScene(). */
  readonly canvasRedrawCount: number;
  hitTestRay(raycaster: THREE.Raycaster, state: Readonly<HouseCardState>): HouseCardRaycastResult;
  hoverFromRay(raycaster: THREE.Raycaster, state: HouseCardState): HouseCardRaycastResult;
  draw(
    world: Readonly<World>,
    frame: FrameInfo,
    liveState: Readonly<HouseCardState>,
    liveNonPotDollars: number,
  ): void;
  dispose(): void;
}

const isShopBenchQuery = (): boolean =>
  typeof window !== "undefined" && new URLSearchParams(window.location.search).get("shopbench") === "1";

/** Curated three-row tabletop layout of 12 3D miniature shop props on a lit PBR felt tray under Join 37's lamp. */
const BENCH_MAT_Y = TABLE.feltY + 0.036;
const BENCH_PROP_LAYOUT: readonly { id: ShopItemId; x: number; z: number; yaw: number }[] = [
  // Back row (tall props)
  { id: "extinguisher", x: -0.20, z: -0.075, yaw: 0.28 },
  { id: "boombox", x: -0.04, z: -0.085, yaw: 0.08 },
  { id: "tonic", x: 0.11, z: -0.075, yaw: -0.18 },
  { id: "hairspray", x: 0.21, z: -0.065, yaw: 0.22 },
  // Middle row (medium props)
  { id: "flare", x: -0.18, z: 0.025, yaw: 0.18 },
  { id: "ball", x: -0.07, z: 0.025, yaw: 0.0 },
  { id: "camera", x: 0.04, z: 0.015, yaw: -0.14 },
  { id: "firecrackers", x: 0.18, z: 0.005, yaw: -0.12 },
  // Front row (small & low tabletop props)
  { id: "bottle_rocket", x: -0.18, z: 0.115, yaw: -0.10 },
  { id: "quarters", x: -0.05, z: 0.105, yaw: 0.10 },
  { id: "clippers", x: 0.07, z: 0.105, yaw: 0.35 },
  { id: "darts", x: 0.19, z: 0.125, yaw: -0.22 },
];

/** Curated 2x3 tabletop layout of the 6 Pass 8 Buy-it-again 3D PBR props on the lit felt tray. */
const BENCH_PASS8_PROP_LAYOUT: readonly { id: ShopItemId; x: number; z: number; yaw: number }[] = [
  // Back row (tall/medium vessels)
  { id: "whiskey_bottle", x: -0.15, z: -0.055, yaw: 0.16 },
  { id: "beer", x: 0.0, z: -0.060, yaw: -0.08 },
  { id: "glass", x: 0.15, z: -0.050, yaw: -0.20 },
  // Front row (small/low pub items)
  { id: "lighter", x: -0.15, z: 0.080, yaw: 0.24 },
  { id: "dice", x: 0.0, z: 0.085, yaw: 0.06 },
  { id: "peanuts", x: 0.15, z: 0.080, yaw: -0.18 },
];

/** Curated 3x6 tabletop layout of all 18 bespoke 3D PBR shop props together on the lit felt tray (Pass 9). */
const BENCH_ALL18_PROP_LAYOUT: readonly { id: ShopItemId; x: number; z: number; yaw: number }[] = [
  // Back row (6 tall props)
  { id: "extinguisher", x: -0.265, z: -0.105, yaw: 0.22 },
  { id: "whiskey_bottle", x: -0.170, z: -0.105, yaw: 0.14 },
  { id: "boombox", x: -0.025, z: -0.105, yaw: 0.04 },
  { id: "beer", x: 0.105, z: -0.105, yaw: -0.08 },
  { id: "tonic", x: 0.185, z: -0.105, yaw: -0.16 },
  { id: "hairspray", x: 0.265, z: -0.105, yaw: 0.18 },
  // Middle row (6 medium props)
  { id: "glass", x: -0.265, z: 0.020, yaw: 0.18 },
  { id: "flare", x: -0.155, z: 0.020, yaw: 0.14 },
  { id: "ball", x: -0.055, z: 0.020, yaw: 0.0 },
  { id: "camera", x: 0.045, z: 0.020, yaw: -0.14 },
  { id: "peanuts", x: 0.155, z: 0.020, yaw: -0.15 },
  { id: "firecrackers", x: 0.260, z: 0.020, yaw: -0.10 },
  // Front row (6 small & low tabletop props)
  { id: "lighter", x: -0.265, z: 0.135, yaw: 0.24 },
  { id: "bottle_rocket", x: -0.145, z: 0.135, yaw: -0.08 },
  { id: "dice", x: -0.030, z: 0.135, yaw: 0.06 },
  { id: "quarters", x: 0.065, z: 0.135, yaw: 0.12 },
  { id: "clippers", x: 0.160, z: 0.135, yaw: 0.32 },
  { id: "darts", x: 0.260, z: 0.135, yaw: -0.22 },
];

export const buildShopScene = (
  stage: Stage,
  ctx: Ctx,
  options: ShopSceneOptions = {},
): ShopSceneDrawer => {
  // The card's two faces are asked for first, as the shop is built: the card's first draw waits for them (see
  // draw), and a label of a model made below before they are in is drawn again when they are (src/shop/props3d.ts).
  void loadShopFaces();
  const cfg = ctx.config;
  const group = new THREE.Group();
  group.name = "shop.scene";
  stage.root.add(group);

  // Offscreen canvas for the laminated house card face (1024x674 at film/preview, 512x337 at rough).
  const pxW = stage.tier === "rough" ? 512 : 1024;
  const pxH = Math.round(pxW * (CARD_HEIGHT_M / CARD_WIDTH_M));
  let canvas: HTMLCanvasElement | null = null;
  if (options.createCanvas) {
    canvas = options.createCanvas(pxW, pxH);
  } else if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = pxW;
    c.height = pxH;
    canvas = c;
  }

  let tex: THREE.CanvasTexture | null = null;
  if (canvas) {
    // B10098: keep the same raster path from the first upload. Otherwise Chromium
    // may switch after reading the texture and round the grid's fractional rule
    // differently on the next repaint. The canvas is still reused.
    canvas.getContext?.("2d", { willReadFrequently: true });
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = stage.tier === "rough" ? 2 : 8;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
  }

  // Laminated card stock PBR material: responds genuinely to Join 37's lights & G3 grade.
  const cardFaceMat = new THREE.MeshStandardMaterial({
    color: tex ? 0xffffff : 0xc4b28d,
    map: tex,
    // A TRIAL (the lead's B980, 2b; the words' builder's numbers): the card's face fully rough and with nothing
    // of the room's picture in it, against roughness 0.72 and envMapIntensity not set (1) before.
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0.0,
    // The card's own light: its own picture again, none until the card is lifted with the lamp on (see draw and
    // CARD_OWN_LIGHT). On the material, where the shop's rows read it (the lead's B1953).
    emissive: tex ? 0xffffff : 0xc4b28d,
    emissiveMap: tex,
    emissiveIntensity: 0,
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  // The thumb's shade (B2068, 3), in the card's own material: three uniforms, no texture read, no draw call.
  const cardShade = {
    uShopThumbSeg: { value: new THREE.Vector4(CARD_THUMB_SHADE.a[0], CARD_THUMB_SHADE.a[1], CARD_THUMB_SHADE.b[0], CARD_THUMB_SHADE.b[1]) },
    uShopThumb: { value: new THREE.Vector3(CARD_THUMB_SHADE.radiusM, CARD_THUMB_SHADE.softM, 0) },
    uShopThrow: { value: new THREE.Vector2(...cardThumbShadeThrow()) },
  };
  if (tex && CARD_THUMB_SHADE.strength > 0) {
    cardFaceMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, cardShade);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform vec4 uShopThumbSeg;\nuniform vec3 uShopThumb;\nuniform vec2 uShopThrow;",
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  float shopShade = 1.0;
  if (uShopThumb.z > 0.0) {
    vec2 q = vec2(vMapUv.x * ${CARD_WIDTH_M.toFixed(4)}, vMapUv.y * ${CARD_HEIGHT_M.toFixed(4)}) - uShopThrow;
    vec2 pa = q - uShopThumbSeg.xy;
    vec2 ba = uShopThumbSeg.zw - uShopThumbSeg.xy;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    float d = length(pa - ba * h) - uShopThumb.x;
    shopShade = 1.0 - uShopThumb.z * (1.0 - smoothstep(0.0, uShopThumb.y, d));
    diffuseColor.rgb *= shopShade;
  }`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance *= shopShade;");
    };
    cardFaceMat.customProgramCacheKey = () => "shop.card.thumb-shade";
  }

  // Card mesh: one shape, one material, one picture, so one draw. The top face (+Y) carries the printed menu;
  // the four edges and the back are given one texel of the picture's bare card stock, outside its border,
  // times a colour on their corners that brings it to HOUSE_CARD_EDGE_COLOR, the colour they had before.
  // On the rough tier it casts no shadow in the lamp's pass (it is 1.6 mm thick); on the film tier it does.
  // The plate: the card's rectangle with its four corners rounded by HOUSE_CARD_CORNER_M (the lead's B1978, 3),
  // as thick as the card. It was a box. The printed face is the side that looks up from the card (normal +y); it
  // keeps the whole picture, laid across the rectangle as it was, so nothing printed moves.
  const cardGeo: THREE.BufferGeometry = (() => {
    const shape = new THREE.Shape(houseCardOutline().map(([x, z]) => new THREE.Vector2(x, z)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: CARD_THICKNESS_M, bevelEnabled: false, steps: 1 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -CARD_THICKNESS_M / 2, 0);
    g.computeVertexNormals();
    return g;
  })();
  {
    const pos = cardGeo.getAttribute("position") as THREE.BufferAttribute;
    const nor = cardGeo.getAttribute("normal") as THREE.BufferAttribute;
    const uv = cardGeo.getAttribute("uv") as THREE.BufferAttribute;
    const su = (HOUSE_CARD_STOCK_PIXEL + 0.5) / pxW;
    const sv = 1 - (HOUSE_CARD_STOCK_PIXEL + 0.5) / pxH;
    // The colour on each corner, in the renderer's working (linear) colours: the edge's colour over the stock's.
    const edge = new THREE.Color(HOUSE_CARD_EDGE_COLOR);
    const stock = new THREE.Color(PALETTE.cardBg);
    const tint = new Float32Array(uv.count * 3);
    for (let i = 0; i < uv.count; i++) {
      const printed = nor.getY(i) > 0.5;
      if (printed) uv.setXY(i, pos.getX(i) / CARD_WIDTH_M + 0.5, 0.5 - pos.getZ(i) / CARD_HEIGHT_M);
      else uv.setXY(i, su, sv);
      tint[i * 3] = printed ? 1 : edge.r / stock.r;
      tint[i * 3 + 1] = printed ? 1 : edge.g / stock.g;
      tint[i * 3 + 2] = printed ? 1 : edge.b / stock.b;
    }
    uv.needsUpdate = true;
    cardGeo.setAttribute("color", new THREE.BufferAttribute(tint, 3));
    cardGeo.clearGroups();
  }
  cardGeo.computeBoundingBox();
  cardGeo.computeBoundingSphere();
  const cardMesh = new THREE.Mesh(cardGeo, cardFaceMat);
  cardMesh.name = "shop.house-card.lit";
  cardMesh.castShadow = stage.tier !== "rough";
  cardMesh.receiveShadow = true;
  cardMesh.visible = false;
  group.add(cardMesh);

  // The shop's model of every bought thing (src/shop/things.ts), each at the pose of its thing in world.things
  // (the lead's ruling B357: the table makes, slides and takes away every bought thing; the shop draws its model
  // where the thing is, held or loose, and places none itself). One copy (the lead's rulings B408 and B421,
  // point 3): while this scene is up it says so on the stage's root, and the table's draw passes over every
  // thing that carries `data.bought`; taken down, it takes the word back and the table draws them again.
  const activePropsGroup = new THREE.Group();
  activePropsGroup.name = "shop.active.props";
  group.add(activePropsGroup);
  stage.root.userData.shopDrawsBought = true;
  const thingModels = new Map<string, THREE.Group>();
  let lastThings: readonly Thing[] = [];
  let lastServe: World["shop"]["serve"] = null;

  // Optional bench-only 3D miniature shop props showcase (only built if ?shopbench=1).
  let benchOverride: ShopBenchOverride | null = null;
  let benchHandle: unknown = null;
  let propsGroup: THREE.Group | null = null;
  let trayWoodMesh: THREE.Mesh | null = null;
  let trayFeltMesh: THREE.Mesh | null = null;
  let legacyPropsItems: THREE.Group | null = null;
  let pass8PropsItems: THREE.Group | null = null;
  let all18PropsItems: THREE.Group | null = null;

  if (isShopBenchQuery()) {
    propsGroup = new THREE.Group();
    propsGroup.name = "shop.bench.props";
    propsGroup.visible = false;

    // Lit PBR green-felt presentation tray with walnut trim (clears unlit stand-in ashtray/pot/dice and receives Join 37 shadows).
    const trayWoodGeo = new THREE.BoxGeometry(0.58, 0.034, 0.36);
    trayWoodGeo.computeBoundingBox();
    trayWoodGeo.computeBoundingSphere();
    trayWoodMesh = new THREE.Mesh(
      trayWoodGeo,
      new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.78, metalness: 0.0 }),
    );
    trayWoodMesh.position.set(0, TABLE.feltY + 0.017, 0.02);
    trayWoodMesh.castShadow = true;
    trayWoodMesh.receiveShadow = true;
    propsGroup.add(trayWoodMesh);

    const trayFeltGeo = new THREE.BoxGeometry(0.54, 0.003, 0.32);
    trayFeltGeo.computeBoundingBox();
    trayFeltGeo.computeBoundingSphere();
    trayFeltMesh = new THREE.Mesh(
      trayFeltGeo,
      new THREE.MeshStandardMaterial({ color: 0x1a4d31, roughness: 0.92, metalness: 0.0 }),
    );
    trayFeltMesh.position.set(0, TABLE.feltY + 0.0345, 0.02);
    trayFeltMesh.receiveShadow = true;
    propsGroup.add(trayFeltMesh);

    legacyPropsItems = new THREE.Group();
    legacyPropsItems.name = "shop.bench.props.legacy12";
    for (const entry of BENCH_PROP_LAYOUT) {
      const prop = buildShopPropMesh(entry.id);
      prop.position.set(entry.x, BENCH_MAT_Y, entry.z);
      prop.rotation.y = entry.yaw;
      legacyPropsItems.add(prop);
    }
    propsGroup.add(legacyPropsItems);

    pass8PropsItems = new THREE.Group();
    pass8PropsItems.name = "shop.bench.props.pass8";
    pass8PropsItems.visible = false;
    for (const entry of BENCH_PASS8_PROP_LAYOUT) {
      const prop = buildShopPropMesh(entry.id);
      prop.position.set(entry.x, BENCH_MAT_Y, entry.z);
      prop.rotation.y = entry.yaw;
      pass8PropsItems.add(prop);
    }
    propsGroup.add(pass8PropsItems);

    all18PropsItems = new THREE.Group();
    all18PropsItems.name = "shop.bench.props.all18";
    all18PropsItems.visible = false;
    for (const entry of BENCH_ALL18_PROP_LAYOUT) {
      const prop = buildShopPropMesh(entry.id);
      prop.position.set(entry.x, BENCH_MAT_Y, entry.z);
      prop.rotation.y = entry.yaw;
      all18PropsItems.add(prop);
    }
    propsGroup.add(all18PropsItems);
    group.add(propsGroup);

    benchHandle = {
      set(next: ShopBenchOverride | null) {
        benchOverride = next;
        lastKey = "";
      },
      getCardMesh: () => cardMesh,
      getPropsGroup: () => propsGroup,
      propCount: BENCH_ALL18_PROP_LAYOUT.length,
    };
    (window as unknown as { vrPokerShopBench?: unknown }).vrPokerShopBench = benchHandle;
  }

  let lastKey = "";
  let redrawCount = 0;
  let hiddenStandIn: THREE.Object3D | null = null;
  let disposed = false;

  // For the capture tools (pipeline/look/bench/shop_tools): where a bought thing is put and how big it is,
  // so a tool can aim a camera at it. Read-only; play never calls it.
  const thingForTools = (t: Thing | undefined) => {
    if (!t || t.where === "away") return null;
    const size = (Object.prototype.hasOwnProperty.call(KINDS, t.kind) ? KINDS[t.kind].size : [0, 0, 0]) as readonly [number, number, number];
    return {
      id: t.id,
      kind: t.kind,
      centre: [t.p[0], t.p[1], t.p[2]] as [number, number, number],
      q: [t.q[0], t.q[1], t.q[2], t.q[3]] as [number, number, number, number],
      size: [size[0], size[1], size[2]] as [number, number, number],
      radius: Math.hypot(size[0], size[1], size[2]) / 2,
      where: t.where,
      heldBy: t.heldBy,
      model: thingModels.has(t.id),
    };
  };
  // A fixture for a still: the words the open page's plate shows in place of the world's, until it is set to null.
  // NO MONEY and TABLE'S FULL stand for seconds only, many seconds after a press, and no short take reaches them
  // (src/shop/plate.ts). It changes no world and play never calls it.
  let plateForStill: ShopPlate | null = null;
  /** What the card's canvas was last drawn from: kept for the tool's `canvas`, read by nothing else. */
  let lastCardDraw: { state: HouseCardState; dollars: number; ownedCounts: Partial<Record<ShopItemId, number>>; plate: ShopPlate | undefined; tilePlates?: Partial<Record<ShopItemId, ShopPlate>> } | null = null;
  const toolHandle = {
    plateForStill: (plate: ShopPlate | null) => {
      plateForStill = plate && typeof plate.word === "string" ? { word: plate.word, orders: Number.isFinite(plate.orders) ? plate.orders : 0 } : null;
      lastKey = "";
    },
    info: () => ({ models: thingModels.size, feltY: TABLE.feltY }),
    /**
     * The card's own canvas as this browser drew it last, for a row to count ink on (tests/shop.canvas.browser.test.ts):
     * its size and its pixels (RGBA, row by row, base64), and the same drawing made once more on a canvas of the
     * same size whose context keeps each word asked of it (the word, where, its type, and where each of its
     * characters begins across the canvas by the browser's own measure). Null until the card has been drawn. Play
     * never calls it.
     */
    canvas: () => {
      if (!canvas || !lastCardDraw || typeof document === "undefined") return null;
      const pixelsOf = (c: HTMLCanvasElement): string => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let s = "";
        for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode(...d.subarray(i, i + 0x8000));
        return btoa(s);
      };
      const again = document.createElement("canvas");
      again.width = canvas.width;
      again.height = canvas.height;
      const ctx = again.getContext("2d", { willReadFrequently: true })!;
      const words: Array<{ how: "fill" | "stroke"; text: string; x: number; y: number; font: string; align: string; baseline: string; lineWidth: number; most: number | null; moved: boolean; edges: number[] }> = [];
      const keep = (how: "fill" | "stroke") => {
        const real = (how === "fill" ? ctx.fillText : ctx.strokeText).bind(ctx);
        return (text: string, x: number, y: number, most?: number): void => {
          const t = ctx.getTransform();
          const edges: number[] = [];
          for (let i = 0; i <= text.length; i++) edges.push(ctx.measureText(text.slice(0, i)).width);
          words.push({ how, text, x: t.a * x + t.c * y + t.e, y: t.b * x + t.d * y + t.f, font: ctx.font, align: ctx.textAlign, baseline: ctx.textBaseline, lineWidth: ctx.lineWidth, most: most ?? null, moved: !(t.a === 1 && t.b === 0 && t.c === 0 && t.d === 1), edges });
          if (most === undefined) real(text, x, y);
          else real(text, x, y, most);
        };
      };
      ctx.fillText = keep("fill");
      ctx.strokeText = keep("stroke");
      renderHouseCardCanvas(again, lastCardDraw.state, lastCardDraw.dollars, cfg, { ownedCounts: lastCardDraw.ownedCounts, plate: lastCardDraw.plate, ...(lastCardDraw.tilePlates ? { tilePlates: lastCardDraw.tilePlates } : {}) });
      return { width: canvas.width, height: canvas.height, rgba: pixelsOf(canvas), again: pixelsOf(again), words, drew: { view: lastCardDraw.state.view, category: lastCardDraw.state.category, selectedItemId: lastCardDraw.state.selectedItemId, dollars: lastCardDraw.dollars } };
    },
    /** Where the card was drawn on the last frame: its middle in the room, and whether it was shown. */
    card: () => ({ shown: cardMesh.visible, centre: [cardMesh.position.x, cardMesh.position.y, cardMesh.position.z] as [number, number, number], scale: cardMesh.scale.x }),
    /** The flare as it was drawn in the frame last drawn: its light, its smoke, how many puffs and sparks, and the burning end. */
    flare: () => flareFx.last(),
    /** The prints' pictures as they stood in the frame last drawn: the targets alive, the lens's draws, what the drawer has made, the rows left plain, each kept row. */
    printPictures: () => printPictures.last(),
    /** The px of a kept row's target, rows from the bottom, 4 bytes a px; null when it has none. */
    printPicture: (row: string) => printPictures.px(row),
    /** The boombox's keys as drawn in the frame last drawn: each boombox shown and its keys down (src/shop/boomkeys3d.ts). */
    boomKeys: () => boomKeys.last(),
    /** The boombox's tape door as drawn in the frame last drawn: each boombox shown and how far open (src/shop/boomdoor3d.ts). */
    boomDoor: () => boomDoor.last(),
    /** What the other used things showed in the frame last drawn (src/shop/uses.ts): what was counted, and every piece by its name. */
    uses: () => ({ shown: { ...usesFx.last() }, pieces: usesFx.pieces().map((p) => ({ name: p.name, at: [p.at[0], p.at[1], p.at[2]], size: p.size, alpha: p.alpha })) }),
    /** The thing of the serve that is sliding in the frame last drawn, as the table has it in world.things. Null when none slides or the table has made none. */
    sliding: () => (lastServe && lastServe.phase === "sliding" ? thingForTools(lastThings.find((t) => t.id === lastServe?.uid)) : null),
    /** A thing of world.things by its id, in the frame last drawn: the middle of its box in the room, its kind's size, the radius of the ball around it, and whether the shop drew a model for it. */
    thing: (id: string) => thingForTools(lastThings.find((t) => t.id === id)),
    /** The ids of the things the shop drew a model for in the frame last drawn. */
    models: () => [...thingModels.keys()],
  };
  if (typeof window !== "undefined") (window as unknown as { vrPokerShop?: unknown }).vrPokerShop = toolHandle;

  const syncStandInCardVisibility = (litVisible: boolean): void => {
    const standIn = stage.root.getObjectByName("every house_card") ?? hiddenStandIn;
    if (standIn) {
      standIn.visible = !litVisible;
      hiddenStandIn = litVisible ? standIn : null;
    }
  };

  /**
   * One of the shop's models, made the size of its thing's kind. The model is made small with its foot at its
   * own origin (a miniature on a tray); the thing is the size the table's list of kinds gives it and its `p` is
   * the middle of its box. One scale for all three directions, set by the kind's longest side. `userData.middle`
   * is the point of the scaled model that is put at the thing's `p`: the middle of the model's box across and
   * along, and half the kind's height above the model's foot, so that the model's foot is the box's foot and a
   * thing that stands or lies on the felt neither sinks into it nor floats.
   */
  // The rough tier's small picture of roughness and metalness, one for all the bought things (src/shop/roughthing.ts).
  const roughTable = makeRoughTable();
  // The one shadow-only shape (B719, point 2; B803; src/shop/roughthing.ts). Off: none of this runs.
  const oneShadow: OneShadowShape = stage.tier === "rough" && ROUGH_THINGS_CAST_SHADOW ? (options.oneShadowShape ?? oneShadowShapeAsked()) : "off";
  // The one shape in the frame for the resting plain things (B394, point 4; B930, point 7; src/shop/roughthing.ts). Off: none of this runs.
  const oneStill: OneStillShape = stage.tier === "rough" ? (options.oneStillShape ?? oneStillShapeAsked()) : "off";
  // The one still shape's own copies of the pictures (B930 (7) step B; src/shop/roughthing.ts, STILL_SHEET): made the first
  // time a thing is asked whether it can stand in the one shape; null where there is no page with canvases.
  let stillSheet: StillSheet | null | undefined;
  const sheetOfStill = (): StillSheet | null => {
    if (stillSheet === undefined) stillSheet = oneStill !== "off" ? makeStillSheet() : null;
    return stillSheet;
  };
  // Both merges bake the hinge. Keep two fitted poses per lighter, only one in the scene.
  const lighterPoses = new WeakMap<THREE.Group, { open: THREE.Group; shut: THREE.Group }>();
  const disposeThingModel = (holder: THREE.Group): void => {
    const poses = lighterPoses.get(holder);
    if (poses) disposeObject3D(holder === poses.open ? poses.shut : poses.open);
    disposeObject3D(holder);
  };
  const buildThingModel = (t: Thing): THREE.Group | null => {
    const item = (SHOP_MODEL_OF_KIND[t.kind] as ShopItemId | undefined) ?? null;
    const row = KINDS[t.kind];
    const model = buildShopKindMesh(t.kind, item, { shape: row.shape, size: row.size, colour: row.colour }, stage.tier === "rough");
    if (!model) return null;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    if (box.isEmpty()) return null;
    const want = row.size;
    // The lighter (B535, 1): the table's kind stands now (0.0684 x 0.0694 x 0.013 m, src/scenes/table/kinds.ts)
    // and the model comes laid on its back with its lid toward -z. While the kind's box is taller than it is
    // deep and the model lies, the model is turned up again, lid on top, to stand in its kind's box. Without
    // this the lying model, 0.016 m high, was scaled until that height was the box's 0.0694 m: drawn
    // 0.247 x 0.069 x 0.300 m (MEASURED by tests/shop.props3d.audit.test.ts and tests/shop.things3d.test.ts).
    if (t.kind === "lighter" && want[1] > want[2]) {
      const lying = box.getSize(new THREE.Vector3());
      if (lying.y < lying.z) {
        const up = new THREE.Matrix4().makeRotationX(Math.PI / 2);
        for (const child of model.children) child.applyMatrix4(up);
        model.updateMatrixWorld(true);
        box.setFromObject(model);
      }
    }
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const axis = want[0] >= want[1] && want[0] >= want[2] ? 0 : want[1] >= want[2] ? 1 : 2;
    const have = size.getComponent(axis);
    const k = have > 1e-6 ? want[axis] / have : 1;
    // A dart lies on two fins (src/shop/dartlay.ts, B4730 (1)): rolled within its own shape. The scale and the
    // middle above are the maker's dart's (a roll about its length moves neither): the thing stands where the
    // table has it.
    if (t.kind === "dart") layDart(model);
    model.scale.setScalar(k);
    model.userData.thing = t.id;
    model.userData.thingId = t.id;
    model.userData.boughtUid = boughtUidOf(t);
    model.userData.kind = t.kind;
    model.userData.item = item;
    model.userData.scale = k;
    model.userData.middle = [centre.x * k, box.min.y * k + want[1] / 2, centre.z * k];
    if (t.kind === "lighter") {
      const shut = shutBoughtLighter();
      shut.scale.copy(model.scale);
      shut.userData = { ...model.userData };
      const poses = { open: finishModel(model), shut: finishModel(shut) };
      lighterPoses.set(model, poses);
      lighterPoses.set(shut, poses);
      return t.data.open === true ? model : shut;
    }
    return finishModel(model);
  };
  const finishModel = (model: THREE.Group): THREE.Group => {
    // The rough tier (B605, B656): the thing's solid shapes are one shape with one material, and whether it is
    // drawn in the lamp's shadow pass is read from the one flag of src/shop/roughthing.ts. The film tier keeps
    // the model as it was made, shape for shape.
    if (stage.tier === "rough") {
      const done = mergeThingForRough(model, roughTable, ROUGH_THINGS_CAST_SHADOW);
      model.userData.roughJoined = done.joined;
      model.userData.roughKept = done.kept;
      // The joined shape if it can stand in the one still shape, and whether it casts by itself: read before the
      // one shadow shape below takes any resting thing's own shapes out of the shadow pass.
      const still = oneStill !== "off" ? stillPartOf(done.merged, roughTable, sheetOfStill()) : null;
      model.userData.stillPart = still;
      model.userData.stillCasts = still ? still.castShadow : false;
      model.userData.inStillShape = false;
      model.userData.poseWas = null;
      model.userData.restsNow = false;
      if (oneShadow !== "off") {
        const casters = castersOf(model);
        model.userData.casters = casters && casters.index.length > 0 ? casters : null;
        model.userData.inShadowShape = false;
      }
    }
    return model;
  };
  const scratchMiddle = new THREE.Vector3();

  // The one shadow-only shape: what puts a resting thing in it and takes it out.
  let shadowShape: ShadowShape | null = null;
  const scratchInv = new THREE.Matrix4();
  /** A thing rests when the table says so (asleep, in no hand, on no path, on the table or the floor) and it is where it was at the last draw. */
  const restsNow = (t: Thing, holder: THREE.Group): boolean => {
    const was = holder.userData.poseWas as Float64Array | null;
    let moved = false;
    if (was) {
      for (let i = 0; i < 3 && !moved; i++) moved = was[i] !== t.p[i];
      for (let i = 0; i < 4 && !moved; i++) moved = was[3 + i] !== t.q[i];
    }
    const now = was ?? new Float64Array(7);
    now[0] = t.p[0];
    now[1] = t.p[1];
    now[2] = t.p[2];
    now[3] = t.q[0];
    now[4] = t.q[1];
    now[5] = t.q[2];
    now[6] = t.q[3];
    holder.userData.poseWas = now;
    if (moved) return false;
    return t.asleep === true && t.heldBy === null && !(t.data && t.data.path) && (t.where === "table" || t.where === "floor");
  };
  const syncShadowShape = (list: readonly Thing[], leftOne: boolean): void => {
    let dirty = leftOne;
    for (const t of list) {
      const holder = thingModels.get(t.id);
      if (!holder) continue;
      const rests = holder.userData.restsNow === true && holder.userData.casters !== null;
      if (rests === holder.userData.inShadowShape) continue;
      holder.userData.inShadowShape = rests;
      const casters = holder.userData.casters as Casters | null;
      if (casters) for (const m of casters.meshes) m.castShadow = !rests;
      dirty = true;
    }
    if (dirty) {
      if (!shadowShape) {
        shadowShape = makeShadowShape(oneShadow as Exclude<OneShadowShape, "off">);
        group.add(shadowShape.mesh);
      }
      group.updateWorldMatrix(true, false);
      scratchInv.copy(group.matrixWorld).invert();
      const parts: { casters: Casters; matrix: THREE.Matrix4 }[] = [];
      for (const t of list) {
        const holder = thingModels.get(t.id);
        if (!holder || holder.userData.inShadowShape !== true) continue;
        holder.updateWorldMatrix(true, false);
        parts.push({ casters: holder.userData.casters as Casters, matrix: new THREE.Matrix4().multiplyMatrices(scratchInv, holder.matrixWorld) });
      }
      shadowShape.set(parts);
    }
    if (shadowShape) shadowShape.mesh.visible = activePropsGroup.visible && shadowShape.count().triangles > 0;
  };

  // The one still shape: what puts a resting plain thing in it and takes it out.
  let stillShape: StillShape | null = null;
  const syncStillShape = (list: readonly Thing[], leftOne: boolean): void => {
    let dirty = leftOne;
    for (const t of list) {
      const holder = thingModels.get(t.id);
      if (!holder) continue;
      const part = holder.userData.stillPart as THREE.Mesh | null;
      if (!part) continue;
      // Its shadow: with the one shadow shape, the thing is in that shape (or never cast); without it, the one
      // still shape casts as the flag says, and so must the thing.
      const shadowKept = oneShadow !== "off" ? holder.userData.inShadowShape === true || holder.userData.stillCasts === false : holder.userData.stillCasts === ROUGH_THINGS_CAST_SHADOW;
      const inIt = holder.userData.restsNow === true && shadowKept;
      if (inIt === holder.userData.inStillShape) continue;
      holder.userData.inStillShape = inIt;
      part.visible = !inIt;
      dirty = true;
    }
    if (dirty) {
      if (!stillShape) {
        stillShape = makeStillShape(roughTable, oneShadow === "off" && ROUGH_THINGS_CAST_SHADOW, sheetOfStill());
        group.add(stillShape.mesh);
      }
      group.updateWorldMatrix(true, false);
      scratchInv.copy(group.matrixWorld).invert();
      const parts: { part: THREE.Mesh; matrix: THREE.Matrix4 }[] = [];
      for (const t of list) {
        const holder = thingModels.get(t.id);
        if (!holder || holder.userData.inStillShape !== true) continue;
        const part = holder.userData.stillPart as THREE.Mesh;
        part.updateWorldMatrix(true, false);
        parts.push({ part, matrix: new THREE.Matrix4().multiplyMatrices(scratchInv, part.matrixWorld) });
      }
      stillShape.set(parts);
    }
    if (stillShape) stillShape.mesh.visible = activePropsGroup.visible && stillShape.count().triangles > 0;
  };

  // On release the one-step back message replaces kept. The table will
  // accept it next step. Use the same spare-slot rule as kept, never an
  // extra copy of a ball (ballHeld) or the stock cutter (table).
  const placeReturns = (list: Thing[], world: Readonly<World>): void => {
    const back = (world.shop as { back?: VinceBack[] } | undefined)?.back;
    if (!Array.isArray(back) || !Array.isArray(world.shop.bought)) return;
    for (const row of back) {
      if (list.length >= MAX_DRAWN_THINGS) break;
      if (!row || !isFiniteTuple3(row.p) || !isFiniteTuple3(row.v)) continue;
      if (row.overflow && row.returnedAt !== world.tick - 1) continue;
      const uid = orderUidOfThing(row.id);
      if (!uid || list.some(t => t.id === row.id) || back.filter(r => r?.id === row.id).length !== 1) continue;
      const sources = lastThings.filter(t => t?.id === row.id);
      const t = sources[0];
      if (sources.length !== 1 || !t || t.where !== "away" || t.heldBy !== null || t.kind === "ball" ||
          boughtUidOf(t) !== uid || t.data.path || t.data.broken) continue;
      const order = world.shop.bought.find(o => o?.uid === uid);
      if (!order || order.item !== SHOP_MODEL_OF_KIND[t.kind] || BOUGHT[order.item]?.kind !== t.kind ||
          !thingIdsOfOrder(uid, BOUGHT[order.item].count).includes(t.id)) continue;
      list.push({ ...t, p: row.p, v: row.v, w: [0, 0, 0], asleep: false, where: "air" });
    }
  };

  // Keep an existing winner in the ordinary allocation at its physical
  // position in table order. Never evict from a full drawer after the fact.
  // The very same pose/identity checks apply as for the spare-slot paths.
  const allocation = (world: Readonly<World>): Thing[] => {
    const kept = vinceKeptOf(world);
    const back = (world.shop as { back?: VinceBack[] } | undefined)?.back;
    const returning = Array.isArray(back) && back.some(b => b?.overflow);
    if (!returning && !kept.some(k => k?.overflow)) return drawnThings(lastThings);
    const tick = world.tick - 1;
    const poses: Thing[] = [];
    for (const row of kept) {
      if (!row?.overflow || !row.away || row.man !== "Vince" || row.since >= tick ||
          kept.filter(k => k?.id === row.id).length !== 1 ||
          (Array.isArray(back) && back.some(b => b?.id === row.id)) || !stillReserved(world, row)) continue;
      placeKeptInList(poses, [row], lastThings, tick, MAX_DRAWN_THINGS);
    }
    if (returning && back) {
      const returns: Thing[] = [];
      placeReturns(returns, world);
      for (const t of returns) {
        const row = back.find(b => b?.id === t.id);
        if (row?.overflow && !kept.some(k => k?.id === t.id) && stillReserved(world, row)) poses.push(t);
      }
    }
    // Two competing claims could change which made row would be left out.
    // In that case do not extend either reservation.
    const pose = poses.length === 1 ? poses[0] : undefined;
    return drawnThings(pose ? lastThings.map(t => t?.id === pose.id ? pose : t) : lastThings);
  };

  const syncThings = (world: Readonly<World>, hideForBench: boolean): void => {
    activePropsGroup.visible = !hideForBench;
    lastThings = Array.isArray(world.things?.list) ? world.things.list : [];
    lastServe = world.shop?.serve ?? null;
    const list = allocation(world);
    // The table draws the contents of loaded bowls and the shards of broken
    // vessels. Leave menu pictures, shop-only mounts and show-only rows alone.
    const bowls = stage.root.userData.tableDrawsPeanutBowls === true;
    const shards = stage.root.userData.tableDrawsBrokenVessels === true;
    if (bowls || shards) {
      let kept = 0;
      for (const t of list) {
        if ((bowls && t.kind === "peanut_bowl") || (shards && isBrokenVessel(t))) continue;
        list[kept++] = t;
      }
      list.length = kept;
    }
    // A launched rocket is drawn on its path, not where its row in world.things still lies (src/shop/rocket.ts).
    placeRocketInList(list, shopRocketOf(world), world.tick, lastThings);
    // A stuck dart is drawn where it stuck, by the shop's word alone (src/shop/stuck.ts).
    // The tick drawn is the last step's own (world.tick is one on): the shop's rows are stamped with theirs.
    placeStuckInList(list, stuckDartsOf(world), lastThings, world.tick - 1);
    // A dart a man caught is drawn where he caught it while he holds it (src/shop/stuck.ts, DartHeld).
    placeDartsHeldInList(list, dartsHeldOf(world), lastThings);
    // A ball a man caught is drawn in his hand until he gives it back (src/shop/ballback.ts).
    placeHeldBallsInList(list, heldBallsOf(world), lastThings, MAX_DRAWN_THINGS, world.tick - 1);
    // A thing Vince took is drawn on its way to his hand and at its rest by him until he gives it back (src/shop/kept.ts).
    placeKeptInList(list, vinceKeptOf(world), lastThings, world.tick - 1, MAX_DRAWN_THINGS);
    placeReturns(list, world);
    // A print slides out of the camera before it lies where the table has it (src/shop/printout.ts).
    placePrintsOutInList(list, printsOutOf(world), lastThings, world.tick - 1);
    // The eighteen set out in rows that the table has not made: the shop's own models (src/shop/showrows.ts).
    placeShownInList(list, shownOf(world), lastThings);
    let changed = false;
    let leftShadowShape = false;
    let leftStillShape = false;
    for (const t of list) {
      let holder: THREE.Group | undefined = thingModels.get(t.id);
      if (holder && holder.userData.kind !== t.kind) {
        if (holder.userData.inShadowShape === true) leftShadowShape = true;
        if (holder.userData.inStillShape === true) leftStillShape = true;
        activePropsGroup.remove(holder);
        disposeThingModel(holder);
        thingModels.delete(t.id);
        holder = undefined;
      }
      if (!holder) {
        holder = buildThingModel(t) ?? undefined;
        if (!holder) continue;
        activePropsGroup.add(holder);
        thingModels.set(t.id, holder);
      }
      const poses = t.kind === "lighter" ? lighterPoses.get(holder) : undefined;
      if (poses) {
        const next = t.data.open === true ? poses.open : poses.shut;
        if (next !== holder) {
          // A resting batch can change its vertices even when the thing's pose hasn't moved.
          if (holder.userData.inShadowShape || next.userData.inShadowShape) leftShadowShape = true;
          if (holder.userData.inStillShape || next.userData.inStillShape) leftStillShape = true;
          next.userData.poseWas = holder.userData.poseWas;
          activePropsGroup.remove(holder);
          activePropsGroup.add(next);
          thingModels.set(t.id, next);
          holder = next;
        }
      }
      const safeQ = sanitizeQuaternionTuple4(t.q);
      const middle = holder.userData.middle as [number, number, number];
      holder.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
      scratchMiddle.set(middle[0], middle[1], middle[2]).applyQuaternion(holder.quaternion);
      holder.position.set(t.p[0] - scratchMiddle.x, t.p[1] - scratchMiddle.y, t.p[2] - scratchMiddle.z);
      changed = true;
    }
    if (thingModels.size > list.length) {
      for (const [id, holder] of thingModels.entries()) {
        if (list.some((t) => t.id === id)) continue;
        if (holder.userData.inShadowShape === true) leftShadowShape = true;
        if (holder.userData.inStillShape === true) leftStillShape = true;
        activePropsGroup.remove(holder);
        disposeThingModel(holder);
        thingModels.delete(id);
      }
    }
    if (changed) activePropsGroup.updateMatrixWorld(true);
    if (oneShadow !== "off" || oneStill !== "off") {
      // Whether each thing rests, read once a frame (the reading keeps where the thing was at the last draw).
      for (const t of list) {
        const holder = thingModels.get(t.id);
        if (holder) holder.userData.restsNow = restsNow(t, holder);
      }
    }
    if (oneShadow !== "off") syncShadowShape(list, leftShadowShape);
    if (oneStill !== "off") syncStillShape(list, leftStillShape);
  };

  // The struck flare's light, glare, sparks and smoke (world.shop.flare).
  const flareFx = buildFlareFx(group, TABLE.feltY, cfg);
  // The prints' pictures: the lens's draw of a snap's frame and the field on each kept print's face (world.shop.prints).
  const printPictures = buildPrintPictures(group, cfg);
  // What the other used things show: the lighter's flame, the spray, the ball of fire, the flash, the crackers,
  // the extinguisher's blast (src/shop/uses.ts), from the world alone.
  const usesFx = buildUsesFx(group, flareFx.pictures, cfg);
  // The boombox's three keys on its top bar (src/shop/boomkeys.ts): one shape for each boombox in the room.
  const boomKeys = buildBoomKeys(group);
  // Its tape door, shut or open with the tape in it (src/shop/boomdoor.ts): one shape for each boombox in the room.
  const boomDoor = buildBoomDoor(group);

  return {
    group,
    cardMesh,
    activePropsGroup,
    lastRenderKey: () => lastKey,
    get canvasRedrawCount(): number {
      return redrawCount;
    },
    hitTestRay(raycaster: THREE.Raycaster, state: Readonly<HouseCardState>): HouseCardRaycastResult {
      if (disposed || !cardMesh.parent || !group.parent) {
        return { kind: "none", hitMesh: false };
      }
      return raycastHouseCard(raycaster, cardMesh, state, cfg);
    },
    hoverFromRay(raycaster: THREE.Raycaster, state: HouseCardState): HouseCardRaycastResult {
      if (disposed || !cardMesh.parent || !group.parent) {
        applyHouseCardHoverHit(state, { kind: "none" });
        return { kind: "none", hitMesh: false };
      }
      const res = raycastHouseCard(raycaster, cardMesh, state, cfg);
      applyHouseCardHoverHit(state, res);
      return res;
    },
    draw(
      world: Readonly<World>,
      _frame: FrameInfo,
      liveState: Readonly<HouseCardState>,
      liveNonPotDollars: number,
    ): void {
      if (disposed) return;
      const state = benchOverride?.cardState ?? liveState;
      const dollars = sanitizeNonNegFinite(benchOverride?.playerNonPotDollars ?? liveNonPotDollars);
      const activeBought = sanitizeShopBought(benchOverride?.bought ?? world.shop?.bought, cfg);

      const showPropsMode = benchOverride?.showProps ?? false;
      const showBenchProps = Boolean(showPropsMode);
      if (propsGroup) {
        propsGroup.visible = showBenchProps;
        const isAll18 = showPropsMode === "all18";
        if (trayWoodMesh) trayWoodMesh.scale.set(isAll18 ? 1.24 : 1, 1, isAll18 ? 1.18 : 1);
        if (trayFeltMesh) trayFeltMesh.scale.set(isAll18 ? 1.24 : 1, 1, isAll18 ? 1.18 : 1);
        if (legacyPropsItems) legacyPropsItems.visible = showPropsMode === true;
        if (pass8PropsItems) pass8PropsItems.visible = showPropsMode === "pass8";
        if (all18PropsItems) all18PropsItems.visible = isAll18;
        if (showBenchProps) propsGroup.updateMatrixWorld(true);
      }
      syncThings(world, showBenchProps);
      flareFx.draw(showBenchProps ? ({ ...world, shop: { ...world.shop, flare: null } } as World) : world, _frame);
      printPictures.draw(world, _frame);
      if (showBenchProps) usesFx.group.visible = false;
      else {
        usesFx.group.visible = true;
        usesFx.draw(world, _frame);
      }
      boomKeys.draw(world);
      boomDoor.draw(world);

      const hc = benchOverride?.cardPose
        ? null
        : (world.things.list.find((t) => t.kind === "house_card" && t.where !== "away") ?? null);
      const cardVisible = Boolean(benchOverride?.cardPose || hc);

      if (!cardVisible) {
        cardMesh.visible = false;
        syncStandInCardVisibility(false);
        return;
      }

      const ownedCounts: Partial<Record<ShopItemId, number>> = Object.create(null);
      for (const entry of activeBought) {
        const id = entry.item as ShopItemId;
        ownedCounts[id] = (ownedCounts[id] ?? 0) + 1;
      }
      // What the plate of the page that is open says, read from the world alone (src/shop/plate.ts).
      const plate = state.view === "detail" && state.selectedItemId ? plateForStill ?? (world.shop ? plateFromWorld(world.shop, state.selectedItemId) : undefined) : undefined;
      // What each tile of the grid says of its thing's order, from the world alone (B8954, i). A still's own plate is of one page.
      const tilePlates = state.view === "grid" && world.shop && !plateForStill ? tilePlatesFromWorld(world.shop, cfg.shop.items) : null;
      const key = buildHouseCardRenderKey(state, dollars, ownedCounts, plate, tilePlates);
      // The card's first draw waits for its two faces (src/shop/type.ts): until they are in, nothing is drawn and
      // no key is kept, so the first tick after them draws the card.
      if (key !== lastKey && shopFacesIn()) {
        if (canvas && canvas.getContext?.("2d")) {
          renderHouseCardCanvas(canvas, state, dollars, cfg, tilePlates ? { ownedCounts, plate, tilePlates } : { ownedCounts, plate });
          lastCardDraw = { state: { ...state }, dollars, ownedCounts: { ...ownedCounts }, plate, ...(tilePlates ? { tilePlates } : {}) };
          if (tex) tex.needsUpdate = true;
          redrawCount += 1;
        }
        lastKey = key;
      }

      if (benchOverride?.cardPose) {
        const safeP = clampInRoomTuple3(benchOverride.cardPose.p, OPEN_CARD_FELT_POSE.p);
        const safeRot = isFiniteTuple3(benchOverride.cardPose.rot)
          ? benchOverride.cardPose.rot
          : OPEN_CARD_FELT_POSE.rot;
        const rawScale = benchOverride.cardPose.scale;
        const safeScale =
          typeof rawScale === "number" && Number.isFinite(rawScale) && rawScale > 0 && rawScale <= 10
            ? rawScale
            : 1;
        cardMesh.visible = true;
        cardMesh.position.set(safeP[0], safeP[1], safeP[2]);
        cardMesh.rotation.set(safeRot[0], safeRot[1], safeRot[2]);
        cardMesh.scale.setScalar(safeScale);
        cardMesh.updateMatrixWorld(true);
        cardFaceMat.emissiveIntensity = cardOwnLight(cardMesh.position.y - TABLE.feltY, world.room.lamp.level);
        syncStandInCardVisibility(true);
        return;
      }

      if (!hc) {
        cardMesh.visible = false;
        syncStandInCardVisibility(false);
        return;
      }
      cardMesh.visible = true;
      syncStandInCardVisibility(true);

      const effectiveHeldBy =
        benchOverride?.heldBy !== undefined ? benchOverride.heldBy : hc.heldBy;

      const inTheGrip =
        benchOverride?.heldBy === undefined &&
        (hc.heldBy === "left" || hc.heldBy === "right") &&
        world.hands?.[hc.heldBy]?.holds === hc.id;
      if (inTheGrip) {
        // The hand has it (src/hands says so, and the table keeps the thing in the grip): the card is drawn
        // where the thing is, so it is between the fingers and the fingertip of the other hand taps what it shows
        // (src/shop/touch.ts places it the same way).
        const safeP = clampInRoomTuple3(hc.p, OPEN_CARD_FELT_POSE.p);
        const safeQ = sanitizeQuaternionTuple4(hc.q);
        cardMesh.position.set(safeP[0], safeP[1], safeP[2]);
        cardMesh.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
        cardMesh.scale.setScalar(1);
      } else if (effectiveHeldBy === "left" || effectiveHeldBy === "right") {
        // Held with no grip to go by (a bench's override, a world made by hand): by the wrist alone, tilted
        // toward the player's eyes while clearing fingers, palm, and table rim.
        const wrist = world.hands?.[effectiveHeldBy]?.wrist?.p as readonly [number, number, number];
        const eyePos: readonly [number, number, number] = [
          0,
          cfg.seat.eyeHeightM,
          SEATS.You.at[1],
        ];
        const heldPose = computeHeldCardPose(effectiveHeldBy, wrist, eyePos);
        cardMesh.position.set(heldPose.p[0], heldPose.p[1], heldPose.p[2]);
        cardMesh.rotation.set(heldPose.rot[0], heldPose.rot[1], heldPose.rot[2]);
        cardMesh.scale.setScalar(heldPose.scale);
      } else if (state.open) {
        // Open on the felt: center cleanly between both resting hands and tilt toward the player seat.
        cardMesh.position.set(
          OPEN_CARD_FELT_POSE.p[0],
          OPEN_CARD_FELT_POSE.p[1],
          OPEN_CARD_FELT_POSE.p[2],
        );
        cardMesh.rotation.set(
          OPEN_CARD_FELT_POSE.rot[0],
          OPEN_CARD_FELT_POSE.rot[1],
          OPEN_CARD_FELT_POSE.rot[2],
        );
        cardMesh.scale.setScalar(OPEN_CARD_FELT_POSE.scale);
      } else {
        const restFallback: readonly [number, number, number] = [
          OPEN_CARD_FELT_POSE.p[0],
          TABLE.feltY,
          OPEN_CARD_FELT_POSE.p[2],
        ];
        const safeP = clampInRoomTuple3(hc.p, restFallback);
        const safeQ = sanitizeQuaternionTuple4(hc.q);
        cardMesh.position.set(safeP[0], safeP[1] + 0.0009, safeP[2]);
        cardMesh.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
        cardMesh.scale.setScalar(1);
      }
      cardMesh.updateMatrixWorld(true);
      cardFaceMat.emissiveIntensity = cardOwnLight(cardMesh.position.y - TABLE.feltY, world.room.lamp.level);
      {
        // The thumb's shade is there only while a hand has the card in its grip; mirrored across the card for the right.
        const right = inTheGrip && hc.heldBy === "right";
        const mx = (x: number): number => (right ? CARD_WIDTH_M - x : x);
        const thrown = cardThumbShadeThrow();
        cardShade.uShopThumbSeg.value.set(mx(CARD_THUMB_SHADE.a[0]), CARD_THUMB_SHADE.a[1], mx(CARD_THUMB_SHADE.b[0]), CARD_THUMB_SHADE.b[1]);
        cardShade.uShopThrow.value.set(right ? -thrown[0] : thrown[0], thrown[1]);
        cardShade.uShopThumb.value.z = inTheGrip ? CARD_THUMB_SHADE.strength : 0;
      }
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      cardMesh.visible = false;
      activePropsGroup.visible = false;
      syncStandInCardVisibility(false);
      for (const holder of thingModels.values()) {
        activePropsGroup.remove(holder);
        disposeThingModel(holder);
      }
      thingModels.clear();
      if (shadowShape) shadowShape.dispose();
      shadowShape = null;
      if (stillShape) stillShape.dispose();
      stillShape = null;
      if (stillSheet) stillSheet.dispose();
      stillSheet = undefined;
      delete stage.root.userData.shopDrawsBought;
      lastThings = [];
      lastServe = null;
      flareFx.dispose();
      printPictures.dispose();
      usesFx.dispose();
      boomKeys.dispose();
      boomDoor.dispose();
      roughTable.dispose();
      disposeObject3D(group);
      // tex is already disposed via cardFaceMat.map inside disposeObject3D(group);
      // only dispose directly if it was detached from cardFaceMat.
      if (tex && cardFaceMat.map !== tex) tex.dispose();
      tex = null;
      canvas = null;
      benchOverride = null;
      hiddenStandIn = null;
      group.clear();
      stage.root.remove(group);
      if (typeof window !== "undefined") {
        const w = window as unknown as { vrPokerShop?: unknown };
        if (w.vrPokerShop === toolHandle) delete w.vrPokerShop;
      }
      if (typeof window !== "undefined" && benchHandle !== null) {
        const w = window as unknown as { vrPokerShopBench?: unknown };
        if (w.vrPokerShopBench === benchHandle) delete w.vrPokerShopBench;
      }
      benchHandle = null;
    },
  };
};
