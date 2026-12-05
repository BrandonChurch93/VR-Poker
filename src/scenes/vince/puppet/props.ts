// VINCE'S SEAT-SIDE TABLE PROPS (Phase 4):
// 1. Five-card poker fan attached to `vince_hold_L` during card actions (and idle when holding cards).
// 2. Whiskey rocks glass resting on Vince's table spot (`@glass`) and lifted cleanly to `vince_hold_R` during `sip` actions,
//    clear of the table rail and chin/head.
// Pure Three.js geometry (no external asset requests; zero effect on room files or shut config/look.json).
import * as THREE from "three";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import type { Body } from "../../../faces/body";
import { TABLE } from "../../table/layout";

export interface VincePropState {
  showCards: boolean;
  glassMode: "table" | "hand";
}

export interface VinceSeatProps {
  /** 5-card fanned poker hand mounted under `body.holdL` (`vince_hold_L`). */
  cardFan: THREE.Group;
  /** Whiskey rocks glass mounted under `tableAnchor` (resting) or `body.holdR` (during sip). */
  whiskeyGlass: THREE.Group;
  /** Table-rest anchor under Vince's root at his `@glass` spot on the felt surface. */
  tableAnchor: THREE.Group;
  /** Hand-sip anchor under `body.holdR` (`vince_hold_R`) tuned for clean rim-to-mouth & rail clearance. */
  handGlassAnchor: THREE.Group;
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

/** Step window [firstLiftedStep, lastLiftedStep] inside sip clips where the glass is held in hand_R. */
export const SIP_HOLD_STEPS = { start: 6, end: 29 } as const;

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
  const isSip = SIP_ACTIONS.has(part);
  const glassMode: "table" | "hand" =
    isSip && step >= SIP_HOLD_STEPS.start && step <= SIP_HOLD_STEPS.end ? "hand" : "table";

  let showCards = holdingCards;
  if (part === "vince.action.stand-up" || part === "vince.action.top-up-his-money") {
    showCards = false;
  } else if (part === "vince.action.fold") {
    // Cards remain visible as he slides them forward, then release onto the felt after push peak (step >= 18).
    showCards = step < 18;
  } else if (CARD_ACTIONS.has(part)) {
    showCards = true;
  }
  return { showCards, glassMode };
};

/** Build a 5-card fanned poker hand scaled to real playing cards (63.5 mm x 88.9 mm). */
const buildCardFan = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "vince.prop.cardFan";
  const cardGeo = new THREE.BoxGeometry(0.063, 0.088, 0.0006);
  const backMat = new THREE.MeshStandardMaterial({
    name: "vince.prop.cardBack",
    color: 0x7b2d26,
    roughness: 0.72,
    metalness: 0.0,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    name: "vince.prop.cardFace",
    color: 0xf1e9d8,
    roughness: 0.78,
    metalness: 0.0,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    name: "vince.prop.cardEdge",
    color: 0xded5c2,
    roughness: 0.85,
    metalness: 0.0,
  });
  const mats = [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, backMat];

  const count = 5;
  for (let i = 0; i < count; i++) {
    const t = i - (count - 1) / 2;
    const card = new THREE.Mesh(cardGeo, mats);
    card.name = `vince.prop.card.${i + 1}`;
    card.position.set(t * 0.011, 0.036, t * 0.0012);
    card.rotation.set(0.08, 0.0, -t * 0.14);
    card.castShadow = true;
    card.receiveShadow = true;
    g.add(card);
  }
  // Lifted +3.2 cm into the thumb-to-finger pinch inside vince_hold_L so the full 5-card fan reads above the hand
  // with zero finger poke-through in idle (home) and look-at-his-cards.
  g.position.set(0.0, 0.050, 0.020);
  g.rotation.set(-0.14, 0.16, 0.04);
  return g;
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

  const glassGeo = new THREE.CylinderGeometry(0.036, 0.032, 0.086, 20, 1, false);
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

  const liquidGeo = new THREE.CylinderGeometry(0.031, 0.028, 0.036, 18);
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
 * Attach Vince's seat-side table props (card fan + whiskey glass) to his built body sockets
 * (`vince_hold_L`, `vince_hold_R`) and table rest anchor.
 */
export const attachVinceProps = (
  root: THREE.Group,
  body: Body,
  _config: ShowcaseConfig,
  tier?: Tier,
): VinceSeatProps => {
  const cardFan = buildCardFan();
  body.holds.L.add(cardFan);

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

  const state: VincePropState = { showCards: true, glassMode: "table" };

  const update = (actionName: string, step: number, holdingCards = true): Readonly<VincePropState> => {
    const next = propStateFor(actionName, step, holdingCards);
    state.showCards = next.showCards;
    state.glassMode = next.glassMode;
    cardFan.visible = next.showCards;
    const desiredParent = next.glassMode === "hand" ? handGlassAnchor : tableAnchor;
    if (whiskeyGlass.parent !== desiredParent) {
      desiredParent.add(whiskeyGlass);
      whiskeyGlass.position.set(0, 0, 0);
      whiskeyGlass.rotation.set(0, 0, 0);
    }
    return state;
  };

  const dispose = (): void => {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    for (const grp of [cardFan, whiskeyGlass]) {
      grp.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        if (m.geometry) geos.add(m.geometry);
        if (Array.isArray(m.material)) m.material.forEach((mt) => mats.add(mt));
        else if (m.material) mats.add(m.material);
      });
    }
    geos.forEach((geo) => geo.dispose());
    mats.forEach((mt) => mt.dispose());
  };

  return { cardFan, whiskeyGlass, tableAnchor, handGlassAnchor, state, update, dispose };
};
