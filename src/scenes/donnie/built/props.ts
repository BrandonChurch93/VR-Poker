// DONNIE'S SEAT-SIDE TABLE PROPS (card fan in left hand, whiskey rocks glass on table / in right hand).
// Pure Three.js with no browser-only drawing so both the live room and Node tests run and measure it directly.
import * as THREE from "three";
import { SEATS, TABLE } from "../../table/layout";
import type { Clip } from "./man";
import type { Now } from "./played";

export type PropPlacement = "hand" | "table";

export interface DonniePropState {
  cards: PropPlacement;
  glass: PropPlacement;
}

export interface DonniePropClearances {
  cardsPlacement: PropPlacement;
  glassPlacement: PropPlacement;
  cardsMinY: number;
  cardsClearOfRailM: number;
  cardsClearOfHeadM: number | null;
  glassMinY: number;
  glassClearOfRailM: number;
  glassClearOfHeadM: number | null;
}

export interface DonnieProps {
  cards: THREE.Group;
  glass: THREE.Group;
  state: DonniePropState;
  apply(now: Now, clips: ReadonlyMap<string, Clip>): DonniePropState;
  measure(standInHead: THREE.Object3D | null): DonniePropClearances;
  dispose(): void;
}

/** Room coordinates of Donnie's table-side props (from src/scenes/table/layout.ts). */
export const DONNIE_GLASS_TABLE_ROOM: readonly [number, number, number] = [0.398, TABLE.feltY, -0.143];
export const DONNIE_CARDS_TABLE_ROOM: readonly [number, number, number] = [0.255, TABLE.feltY + 0.002, -0.095];
export const TABLE_RAIL_TOP_Y = TABLE.feltY + TABLE.railRise;

/** Convert a room-space [x, y, z] point into Donnie's seated root local space (seat at [0.857, 0, 0], facing [-1, 0]). */
const roomToDonnieLocal = (roomPos: readonly [number, number, number]): THREE.Vector3 => {
  const sx = SEATS.Donnie.at[0];
  const sz = SEATS.Donnie.at[1];
  const dx = roomPos[0] - sx;
  const dz = roomPos[2] - sz;
  // Donnie faces [-1, 0]: local +Z = room -X, local +X = room +Z
  return new THREE.Vector3(dz, roomPos[1], -dx);
};

/** Deterministic prop placement rule from Donnie's current performance and step. */
export const donniePropsStateAt = (now: Now, clips: ReadonlyMap<string, Clip>): DonniePropState => {
  const name = now.name;
  const step = now.step;
  const steps = clips.get(name)?.steps ?? 1;

  // Whiskey glass: picked up at glass_grab (step 6) and set back down at return glass_grab (steps - 7)
  let glass: PropPlacement = "table";
  if (name.startsWith("donnie.action.sip.")) {
    const pickStep = 5;
    const putStep = Math.max(pickStep + 1, steps - 7);
    if (step >= pickStep && step <= putStep) {
      glass = "hand";
    }
  }

  // Card fan: held in Donnie's left hand at the table (matching V1/V2), laid down on fold/show/pot-pull
  let cards: PropPlacement = "hand";
  if (name.startsWith("donnie.action.fold.") && step >= 6) {
    cards = "table";
  } else if (name.startsWith("donnie.action.show-his-cards.") && step >= 7) {
    cards = "table";
  } else if (name.startsWith("donnie.action.pull-in-the-pot.") && step >= 5 && step <= steps - 4) {
    cards = "table";
  }

  return { cards, glass };
};

/** Vintage 5-card poker fan matching V1/V2 (ivory border + deep crimson diamond backs). */
const buildCardFan = (): THREE.Group => {
  const group = new THREE.Group();
  group.name = "donnie_prop_cards";

  const cardW = 0.062;
  const cardH = 0.088;
  const cardT = 0.0008;

  const borderMat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.card_ivory",
    color: new THREE.Color(0xeae2d2),
    roughness: 0.72,
    metalness: 0.0,
  });
  const backMat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.card_back",
    color: new THREE.Color(0x6b2232),
    roughness: 0.68,
    metalness: 0.0,
  });
  const pipMat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.card_pattern",
    color: new THREE.Color(0xc9b49a),
    roughness: 0.72,
    metalness: 0.0,
  });

  const bodyGeo = new THREE.BoxGeometry(cardW, cardH, cardT);
  const backGeo = new THREE.PlaneGeometry(cardW * 0.84, cardH * 0.86);
  const insetGeo = new THREE.PlaneGeometry(cardW * 0.56, cardH * 0.60);

  const count = 5;
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1) - 0.5; // -0.5 .. +0.5
    const card = new THREE.Group();
    card.name = `donnie_card_${i + 1}`;

    const mesh = new THREE.Mesh(bodyGeo, borderMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    card.add(mesh);

    // Patterned back (+Z side faces outward toward the table/player when held in left hand)
    const back = new THREE.Mesh(backGeo, backMat);
    back.position.z = cardT * 0.52;
    card.add(back);

    const inset = new THREE.Mesh(insetGeo, pipMat);
    inset.position.z = cardT * 0.56;
    card.add(inset);

    // Pivot fan cleanly around bottom-center grip point
    const pivot = new THREE.Group();
    pivot.position.set(u * 0.012, 0, -i * 0.0014);
    pivot.rotation.z = -u * 0.52;
    card.position.set(0, cardH * 0.44, 0);
    pivot.add(card);
    group.add(pivot);
  }

  return group;
};

/** Cut-crystal whiskey rocks glass with warm amber whiskey and two ice cubes (matching V1/V2). */
const buildWhiskeyGlass = (): THREE.Group => {
  const group = new THREE.Group();
  group.name = "donnie_prop_glass";

  const glassH = 0.082;
  const rBot = 0.031;
  const rTop = 0.036;

  const glassMat = new THREE.MeshPhysicalMaterial({
    name: "donnie.prop.whiskey_glass",
    color: new THREE.Color(0xdbe4e8),
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.42,
    transmission: 0.0,
    depthWrite: false,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.whiskey_base",
    color: new THREE.Color(0xcbd5da),
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.58,
  });
  const liquidMat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.whiskey_amber",
    color: new THREE.Color(0xa64b0a),
    roughness: 0.16,
    metalness: 0.05,
    emissive: new THREE.Color(0x2e1102),
    emissiveIntensity: 0.35,
  });
  const iceMat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.whiskey_ice",
    color: new THREE.Color(0xeef5f8),
    roughness: 0.15,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
  });

  // Heavy glass bottom puck
  const base = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 0.98, rBot * 0.96, 0.012, 16), baseMat);
  base.position.y = 0.006;
  base.castShadow = true;
  group.add(base);

  // Outer faceted tumbler wall
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, glassH, 16, 1, true), glassMat);
  wall.position.y = glassH * 0.5;
  wall.castShadow = true;
  group.add(wall);

  // Amber whiskey fill (~45% height)
  const fillH = glassH * 0.44;
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.86, rBot * 0.86, fillH, 16), liquidMat);
  liquid.position.y = 0.012 + fillH * 0.5;
  group.add(liquid);

  // Two slightly tilted ice cubes floating near whiskey surface
  const iceGeo = new THREE.BoxGeometry(0.018, 0.016, 0.018);
  const ice1 = new THREE.Mesh(iceGeo, iceMat);
  ice1.position.set(-0.008, 0.012 + fillH * 0.82, 0.005);
  ice1.rotation.set(0.18, 0.42, -0.14);
  group.add(ice1);

  const ice2 = new THREE.Mesh(iceGeo, iceMat);
  ice2.position.set(0.010, 0.012 + fillH * 0.76, -0.007);
  ice2.rotation.set(-0.15, -0.35, 0.22);
  group.add(ice2);

  return group;
};

const minDistanceBetweenObjects = (a: THREE.Object3D, b: THREE.Object3D): number | null => {
  a.updateMatrixWorld(true);
  b.updateMatrixWorld(true);
  const ptsA: THREE.Vector3[] = [];
  const ptsB: THREE.Vector3[] = [];
  const v = new THREE.Vector3();

  a.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    const pos = m.geometry.getAttribute("position");
    if (!pos) return;
    const step = Math.max(1, Math.floor(pos.count / 96));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      ptsA.push(v.clone());
    }
  });
  b.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    const pos = m.geometry.getAttribute("position");
    if (!pos) return;
    const step = Math.max(1, Math.floor(pos.count / 128));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      ptsB.push(v.clone());
    }
  });
  if (ptsA.length === 0 || ptsB.length === 0) return null;
  let minD2 = Infinity;
  for (const pa of ptsA) {
    for (const pb of ptsB) {
      const d2 = pa.distanceToSquared(pb);
      if (d2 < minD2) minD2 = d2;
    }
  }
  return Math.sqrt(minD2);
};

const minWorldY = (obj: THREE.Object3D): number => {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  return Number.isFinite(box.min.y) ? box.min.y : 0;
};

/** Attaches Donnie's card fan and whiskey rocks glass to his seated root & hand holds. */
export const attachDonnieProps = (
  root: THREE.Group,
  holdL: THREE.Object3D | null,
  holdR: THREE.Object3D | null,
): DonnieProps => {
  const cards = buildCardFan();
  const glass = buildWhiskeyGlass();

  const glassTableLocal = roomToDonnieLocal(DONNIE_GLASS_TABLE_ROOM);
  const cardsTableLocal = roomToDonnieLocal(DONNIE_CARDS_TABLE_ROOM);

  const state: DonniePropState = { cards: "hand", glass: "table" };

  const placeCards = (where: PropPlacement): void => {
    if (where === "hand" && holdL) {
      if (cards.parent !== holdL) holdL.add(cards);
      // Cradled upright in Donnie's curled left hand, fanned facing Donnie with patterned backs toward the table
      cards.position.set(0.014, 0.026, 0.010);
      cards.rotation.set(0.16, 0.42, -0.20);
    } else {
      if (cards.parent !== root) root.add(cards);
      cards.position.copy(cardsTableLocal);
      cards.rotation.set(-Math.PI / 2, 0, 0.35);
    }
  };

  const _holdQuat = new THREE.Quaternion();
  const _rootQuat = new THREE.Quaternion();
  const _wantQuat = new THREE.Quaternion();
  const _sipTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, 0, 0));
  const _offsetWorld = new THREE.Vector3();

  const placeGlass = (where: PropPlacement): void => {
    if (where === "hand" && holdR) {
      if (glass.parent !== holdR) holdR.add(glass);
      root.updateMatrixWorld(true);
      root.getWorldQuaternion(_rootQuat);
      holdR.getWorldQuaternion(_holdQuat);
      // Keep the rocks glass upright in Donnie's space with a gentle 12.5-degree sip tilt toward his mouth
      _wantQuat.copy(_rootQuat).multiply(_sipTilt);
      glass.quaternion.copy(_holdQuat).invert().multiply(_wantQuat);
      // Center tumbler inside Donnie's curled right fingers, clearing chin/stand-in head
      _offsetWorld.set(0.008, -0.068, 0.056).applyQuaternion(_rootQuat);
      _offsetWorld.applyQuaternion(_holdQuat.clone().invert());
      glass.position.copy(_offsetWorld);
    } else {
      if (glass.parent !== root) root.add(glass);
      glass.position.copy(glassTableLocal);
      glass.rotation.set(0, 0, 0);
    }
  };

  placeCards(state.cards);
  placeGlass(state.glass);

  const apply = (now: Now, clips: ReadonlyMap<string, Clip>): DonniePropState => {
    const next = donniePropsStateAt(now, clips);
    state.cards = next.cards;
    state.glass = next.glass;
    placeCards(state.cards);
    placeGlass(state.glass);
    return { ...state };
  };

  const measure = (standInHead: THREE.Object3D | null): DonniePropClearances => {
    const cardsMinY = minWorldY(cards);
    const glassMinY = minWorldY(glass);
    const cardsClearOfHeadM = standInHead ? minDistanceBetweenObjects(cards, standInHead) : null;
    const glassClearOfHeadM = standInHead ? minDistanceBetweenObjects(glass, standInHead) : null;
    return {
      cardsPlacement: state.cards,
      glassPlacement: state.glass,
      cardsMinY: Number(cardsMinY.toFixed(4)),
      cardsClearOfRailM: Number((cardsMinY - TABLE_RAIL_TOP_Y).toFixed(4)),
      cardsClearOfHeadM: cardsClearOfHeadM === null ? null : Number(cardsClearOfHeadM.toFixed(4)),
      glassMinY: Number(glassMinY.toFixed(4)),
      glassClearOfRailM: Number((glassMinY - TABLE_RAIL_TOP_Y).toFixed(4)),
      glassClearOfHeadM: glassClearOfHeadM === null ? null : Number(glassClearOfHeadM.toFixed(4)),
    };
  };

  const dispose = (): void => {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    for (const grp of [cards, glass]) {
      grp.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        if (m.geometry) geos.add(m.geometry);
        if (Array.isArray(m.material)) {
          for (const mat of m.material) mats.add(mat);
        } else if (m.material) {
          mats.add(m.material);
        }
      });
      grp.parent?.remove(grp);
    }
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
  };

  return { cards, glass, state, apply, measure, dispose };
};
