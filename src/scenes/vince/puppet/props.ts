// VINCE'S SEAT-SIDE TABLE PROPS (Phase 4):
// 1. Five-card poker fan attached to `vince_hold_L` during card actions (and idle when holding cards).
// 2. NO GLASS IN THE GAME (the lead's rulings B510 and B621, Dec 5, 2026): one glass is drawn at each place and
//    it is the table's (`glass.Vince`, src/scenes/table/draw.ts), carried in his right hold through a sip by
//    the steps of src/scenes/vince/built/glass.json (src/scenes/men/holds.ts). His own whiskey rocks glass
//    (wall and whiskey) is built on no tier unless `ownGlass` is asked for: a bench that draws no table.
// Pure Three.js geometry (no external asset requests; zero effect on room files or shut config/look.json).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import type { Body } from "../../../faces/body";
import { TABLE } from "../../table/layout";
import seconds from "../built/seconds.json";

export interface VincePropState {
  showCards: boolean;
  glassMode: "table" | "hand";
}

export interface VinceSeatProps {
  /** His own 5-card fan under `body.holdL` (`vince_hold_L`). Null in the game (B505: the table's cards are his hand): only with `ownFan`. */
  cardFan: THREE.Group | null;
  /** His own whiskey rocks glass under `tableAnchor` (resting) or `body.holdR` (during sip). Null in the game (B510): only with `ownGlass`. */
  whiskeyGlass: THREE.Group | null;
  /** Table-rest anchor under Vince's root at his `@glass` spot on the felt surface. Null with no own glass. */
  tableAnchor: THREE.Group | null;
  /** Hand-sip anchor under `body.holdR` (`vince_hold_R`). Null with no own glass. */
  handGlassAnchor: THREE.Group | null;
  /** Current state applied on the most recent update. */
  readonly state: Readonly<VincePropState>;
  /** Update visibility and parent attachment deterministically for `(actionName, step, holdingCards)`. */
  update(actionName: string, step: number, holdingCards?: boolean): Readonly<VincePropState>;
  /** Dispose all procedural prop geometries and materials. */
  dispose(): void;
}

/** Actions where Vince holds or handles his poker card fan in his left hand. */
export const CARD_ACTIONS = new Set<string>([
  "vince.action.look-at-his-cards",
  "vince.action.show-his-cards",
  "vince.action.ask-for-cards",
  "vince.action.swap-cards",
  "vince.action.fold",
]);

/** Actions where Vince lifts his whiskey rocks glass with his right hand. */
export const SIP_ACTIONS = new Set<string>(["vince.action.sip"]);

/** On the bench as at the table, he only has the glass after closing his fingers and before setting it down. */
const sips: Readonly<Record<string, { grab: number; back: number }>> = seconds.sips;
const firstSip = seconds.sips["vince.action.sip.1"];
export const SIP_HOLD_STEPS = { start: firstSip.grab + 1, end: firstSip.back - 1 } as const;

/**
 * The step of each fold from which the fan is out of his hand (the lead's ruling B792 (2), Dec 5, 2026): the
 * last step of the push's hold, where the fan's hold is nearest his row (MEASURED 82 mm on both, rough and
 * film). It was "step 18 or later" for every fold: `fold.1` has 17 steps, so the two variants of the puppet's
 * three that draw it never laid the fan down (MEASURED 0 of 14 folds on three whole nights), and `fold.2`
 * laid it down with the hand 276 mm from the row, on its way home. tests/men.fold.test.ts holds a row for
 * every fold the file has.
 */
export const FOLD_DOWN_STEP: Readonly<Record<string, number>> = {
  "vince.action.fold.1": 9, "vince.action.fold.2": 15, "vince.action.fold.3": 9,
};
/** A fold with no row above: as it was before B792. */
const FOLD_DOWN_STEP_OTHER = 18;

const stripVariant = (actionName: string): string => actionName.replace(/\.\d+$/, "");

/**
 * Pure deterministic prop state for any Vince performance + step.
 * - Card fan shows during card-handling actions, and during idle/table actions when `holdingCards` is true
 *   (hidden after fold push completes or during stand-up).
 * - Whiskey glass moves from the felt table spot into `vince_hold_R` during the lifted portion of `sip` clips.
 */
export const propStateFor = (
  actionName: string,
  step: number,
  holdingCards = true,
): VincePropState => {
  const part = stripVariant(actionName);
  const sip = sips[actionName];
  const glassMode: "table" | "hand" =
    sip && step > sip.grab && step < sip.back ? "hand" : "table";

  let showCards = holdingCards;
  if (part === "vince.action.stand-up" || part === "vince.action.top-up-his-money") {
    showCards = false;
  } else if (part === "vince.action.fold") {
    // The cards stay in his hand as he slides them forward and leave it on the last step of the push's hold.
    showCards = step < (FOLD_DOWN_STEP[actionName] ?? FOLD_DOWN_STEP_OTHER);
  } else if (CARD_ACTIONS.has(part)) {
    showCards = true;
  }
  return { showCards, glassMode };
};

/** The fan's three colours and how rough each is, left to right in the atlas: a card's edge, its face, its back. */
const CARD_SWATCHES = [
  { colour: 0xded5c2, roughness: 0.85 },
  { colour: 0xf1e9d8, roughness: 0.78 },
  { colour: 0x7b2d26, roughness: 0.72 },
] as const;
/** The atlas is four texels wide (a power of two); the fourth repeats the third and no corner reads it. */
const CARD_ATLAS_WIDTH = 4;

/** One texel a swatch, read at its middle and never blended with its neighbour. */
const swatchTexture = (name: string, texel: (i: number) => [number, number, number], colour: boolean): THREE.DataTexture => {
  const data = new Uint8Array(CARD_ATLAS_WIDTH * 4);
  for (let i = 0; i < CARD_ATLAS_WIDTH; i++) data.set([...texel(Math.min(i, CARD_SWATCHES.length - 1)), 255], i * 4);
  const t = new THREE.DataTexture(data, CARD_ATLAS_WIDTH, 1, THREE.RGBAFormat);
  t.name = name;
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
};

/**
 * Build a 5-card fanned poker hand scaled to real playing cards (63.5 mm x 88.9 mm).
 *
 * The fan is ONE mesh with ONE material (the lead's ruling B373, Dec 4, 2026, made in the whole-game join): the
 * five cards' boxes are merged where each stood, and an atlas of three texels (edge, face, back) gives every
 * side the colour and the roughness its own material gave it before. It was five meshes of six materials each:
 * 30 draws, and 30 more in the lamp's shadow pass (MEASURED on the join 6656f9c2, rough, room.v1); it is now 1
 * and 1. Same boxes, same places, same colours: 60 triangles.
 */
const buildCardFan = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "vince.prop.cardFan";
  const atlas = swatchTexture("vince.prop.cards.atlas", (i) => {
    const c = CARD_SWATCHES[i].colour;
    return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  }, true);
  // Roughness is read from the green channel and multiplied by the material's own roughness (1 here).
  const roughAtlas = swatchTexture("vince.prop.cards.roughness", (i) => {
    const r = Math.round(CARD_SWATCHES[i].roughness * 255);
    return [r, r, r];
  }, false);
  const mat = new THREE.MeshStandardMaterial({
    name: "vince.prop.cards",
    map: atlas,
    roughnessMap: roughAtlas,
    roughness: 1,
    metalness: 0.0,
  });
  // A box's 24 corners come side by side: +x, -x, +y, -y (the four edges), then +z (the face), then -z (the back).
  const swatchOfCorner = (corner: number): number => (corner < 16 ? 0 : corner < 20 ? 1 : 2);

  const count = 5;
  const boxes: THREE.BufferGeometry[] = [];
  const place = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const t = i - (count - 1) / 2;
    const box = new THREE.BoxGeometry(0.063, 0.088, 0.0006);
    const uv = box.getAttribute("uv");
    for (let corner = 0; corner < uv.count; corner++) uv.setXY(corner, (swatchOfCorner(corner) + 0.5) / CARD_ATLAS_WIDTH, 0.5);
    box.clearGroups();
    place.compose(
      new THREE.Vector3(t * 0.011, 0.036, t * 0.0012),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, 0.0, -t * 0.14)),
      new THREE.Vector3(1, 1, 1),
    );
    box.applyMatrix4(place);
    boxes.push(box);
  }
  const cards = new THREE.Mesh(mergeGeometries(boxes, false), mat);
  for (const box of boxes) box.dispose();
  cards.name = "vince.prop.cards";
  cards.castShadow = true;
  cards.receiveShadow = true;
  g.add(cards);
  // Lifted +3.2 cm into the thumb-to-finger pinch inside vince_hold_L so the full 5-card fan reads above the hand
  // with zero finger poke-through in idle (home) and look-at-his-cards.
  g.position.set(0.0, 0.050, 0.020);
  g.rotation.set(-0.14, 0.16, 0.04);
  return g;
};

/** The glass's wall and its whiskey: colour, how see-through, and the shape each has on every tier. */
const GLASS_WALL = { colour: 0xdde5e8, opacity: 0.42, roughness: 0.12, y: 0.043 } as const;
const GLASS_WHISKEY = { colour: 0xa65214, roughness: 0.18, metalness: 0.05, y: 0.031 } as const;
const wallShape = (): THREE.CylinderGeometry => new THREE.CylinderGeometry(0.036, 0.032, 0.086, 20, 1, false);
const whiskeyShape = (): THREE.CylinderGeometry => new THREE.CylinderGeometry(0.031, 0.028, 0.036, 18);

/**
 * The rough tier's glass: ONE mesh, ONE material, no shadow (the lead's rulings B373 and B412, Dec 4, 2026: a
 * man's glass has 1 draw in the main pass and none in the lamp's shadow pass). It was two meshes, the wall and
 * the whiskey, each drawn again in the shadow pass (MEASURED on e5575f45, rough, room.v1: 2 and 2). The same two
 * shapes in the same places are merged, the whiskey's triangles first and the wall's after them, and each corner
 * carries its part's colour and its share of the material's opacity (the fourth number of `color`). The
 * material keeps the wall's opacity 0.42, so the wall's corners carry 1 and the whiskey's carry 1 / 0.42, which
 * makes the whiskey solid (0.42 x 2.38 = 1.00). No depth is written, as the rough wall never did (B356), so the
 * wall's front is laid over the whiskey in the order the triangles come. One roughness for both (the wall's
 * 0.12; the whiskey's was 0.18). The mesh keeps the wall's name, `vince.prop.glassWall`, which
 * tests/join.glass.test.ts looks for. `userData.castShadow = false` is the mark built/load.ts reads too.
 * 152 triangles, as before.
 */
const buildRoughGlass = (): THREE.Mesh => {
  const paint = (shape: THREE.BufferGeometry, hex: number, alpha: number, y: number): THREE.BufferGeometry => {
    const c = new THREE.Color(hex);
    const n = shape.getAttribute("position").count;
    const rgba = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) rgba.set([c.r, c.g, c.b, alpha], i * 4);
    shape.setAttribute("color", new THREE.BufferAttribute(rgba, 4));
    shape.clearGroups();
    shape.translate(0, y, 0);
    return shape;
  };
  const solid = Math.floor(1e5 / GLASS_WALL.opacity) / 1e5; // just under 1 / 0.42: never above 1 when multiplied back
  const parts = [paint(whiskeyShape(), GLASS_WHISKEY.colour, solid, GLASS_WHISKEY.y), paint(wallShape(), GLASS_WALL.colour, 1, GLASS_WALL.y)];
  const material = new THREE.MeshPhysicalMaterial({
    name: "vince.prop.glassWall",
    color: 0xffffff,
    vertexColors: true,
    roughness: GLASS_WALL.roughness,
    metalness: 0.0,
    transmission: 0,
    ior: 1.5,
    transparent: true,
    opacity: GLASS_WALL.opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(mergeGeometries(parts, false), material);
  for (const part of parts) part.dispose();
  mesh.name = "vince.prop.glassWall";
  mesh.castShadow = false;
  mesh.userData.castShadow = false;
  return mesh;
};

/**
 * Build a heavy-base whiskey rocks glass with amber whiskey inside (radius 3.5 cm, height 8.6 cm).
 *
 * On the rough tier the wall is see-through by its opacity alone, the way Donnie's glass and the table's glasses
 * are (no three.js `transmission`, no depth written): `transmission` above 0 makes three.js draw every solid
 * shape of the frame a second time into a texture for the glass to look through (MEASURED on the join
 * 25262a5e, rough, room.v1: 609,494 triangles in 437 draws with it, 395,954 in 288 without; the lead's ruling
 * B356, made in the join). Film and preview keep `transmission`.
 */
const buildWhiskeyGlass = (tier?: Tier): THREE.Group => {
  const rough = tier === "rough";
  const g = new THREE.Group();
  g.name = "vince.prop.whiskeyGlass";
  if (rough) {
    g.add(buildRoughGlass());
    return g;
  }

  const glassGeo = wallShape();
  const glassMat = new THREE.MeshPhysicalMaterial({
    name: "vince.prop.glassWall",
    color: 0xdde5e8,
    roughness: 0.12,
    metalness: 0.0,
    transmission: rough ? 0 : 0.78,
    transparent: true,
    opacity: 0.42,
    ior: 1.5,
    depthWrite: !rough,
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.name = "vince.prop.glassWall";
  glassMesh.position.y = 0.043;
  glassMesh.castShadow = true;
  g.add(glassMesh);

  const liquidGeo = whiskeyShape();
  const liquidMat = new THREE.MeshStandardMaterial({
    name: "vince.prop.whiskeyLiquid",
    color: 0xa65214,
    roughness: 0.18,
    metalness: 0.05,
  });
  const liquid = new THREE.Mesh(liquidGeo, liquidMat);
  liquid.name = "vince.prop.whiskeyLiquid";
  liquid.position.y = 0.031;
  g.add(liquid);

  return g;
};

/**
 * Attach Vince's seat-side table props to his built body sockets, each only where it is asked for (a bench with
 * no table; never in the game, where the table's cards and the table's glass are his: B505, B510): with `ownFan`
 * the card fan under `vince_hold_L`; with `ownGlass` his own whiskey glass at its table rest anchor and under
 * `vince_hold_R` in a sip.
 */
export const attachVinceProps = (
  root: THREE.Group,
  body: Body,
  _config: ShowcaseConfig,
  tier?: Tier,
  ownGlass = false,
  ownFan = false,
): VinceSeatProps => {
  const cardFan = ownFan ? buildCardFan() : null;
  if (cardFan) body.holds.L.add(cardFan);

  const state: VincePropState = { showCards: true, glassMode: "table" };
  const disposeOf = (groups: (THREE.Group | null)[]) => (): void => {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    for (const grp of groups) {
      grp?.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        if (m.geometry) geos.add(m.geometry);
        if (Array.isArray(m.material)) m.material.forEach((mt) => mats.add(mt));
        else if (m.material) mats.add(m.material);
      });
    }
    geos.forEach((geo) => geo.dispose());
    mats.forEach((mt) => {
      // The fan's two atlases are this file's own; nothing else holds them.
      const std = mt as THREE.MeshStandardMaterial;
      std.map?.dispose();
      std.roughnessMap?.dispose();
      mt.dispose();
    });
  };

  if (!ownGlass) {
    // The game: no glass of his, and no fan of his (B505, B510): `showCards` and `glassMode` still say when the
    // hand has the cards and the glass, which are the table's.
    const update = (actionName: string, step: number, holdingCards = true): Readonly<VincePropState> => {
      const next = propStateFor(actionName, step, holdingCards);
      state.showCards = next.showCards;
      state.glassMode = next.glassMode;
      if (cardFan) cardFan.visible = next.showCards;
      return state;
    };
    return { cardFan, whiskeyGlass: null, tableAnchor: null, handGlassAnchor: null, state, update, dispose: disposeOf([cardFan]) };
  }

  // Local Vince space in glTF: +Z is forward toward table center, +X is Vince's left (-X is right), +Y is up.
  // Nudged ~6 cm clear of Vince's resting left hand in idle (home) while staying 14.7 cm inside the felt edge:
  // local (0.157, TABLE.feltY, 0.524) -> world (-0.335, TABLE.feltY, -0.157), radius 0.370 m < 0.517 m felt.
  const tableAnchor = new THREE.Group();
  tableAnchor.name = "vince.prop.tableGlassAnchor";
  tableAnchor.position.set(0.157, TABLE.feltY, 0.524);
  root.add(tableAnchor);

  // Hand-sip anchor inside vince_hold_R: offset forward & slightly up so glass rim approaches mouth cleanly, clear of chin/rail.
  const handGlassAnchor = new THREE.Group();
  handGlassAnchor.name = "vince.prop.handGlassAnchor";
  handGlassAnchor.position.set(0.0, -0.028, 0.034);
  handGlassAnchor.rotation.set(0.18, 0.0, 0.0);
  body.holds.R.add(handGlassAnchor);

  const whiskeyGlass = buildWhiskeyGlass(tier);
  tableAnchor.add(whiskeyGlass);

  const update = (actionName: string, step: number, holdingCards = true): Readonly<VincePropState> => {
    const next = propStateFor(actionName, step, holdingCards);
    state.showCards = next.showCards;
    state.glassMode = next.glassMode;
    if (cardFan) cardFan.visible = next.showCards;
    const desiredParent = next.glassMode === "hand" ? handGlassAnchor : tableAnchor;
    if (whiskeyGlass.parent !== desiredParent) {
      desiredParent.add(whiskeyGlass);
      whiskeyGlass.position.set(0, 0, 0);
      whiskeyGlass.rotation.set(0, 0, 0);
    }
    return state;
  };

  return { cardFan, whiskeyGlass, tableAnchor, handGlassAnchor, state, update, dispose: disposeOf([cardFan, whiskeyGlass]) };
};
