// DONNIE'S SEAT-SIDE TABLE PROPS: the card fan in his left hand.
// NO GLASS IN THE GAME (the lead's rulings B510 and B621, Dec 5, 2026): one glass is drawn at each place and it
// is the table's (`glass.Donnie`, src/scenes/table/draw.ts), carried in his right hold through a sip by the
// steps of ./glass.json (src/scenes/men/holds.ts). His own whiskey rocks glass (wall, whiskey, two ice cubes,
// base puck) is built on no tier unless `ownGlass` is asked for: a bench that draws no table.
// Pure Three.js with no browser-only drawing so both the live room and Node tests run and measure it directly.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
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
  /** Null with no own glass (the game, B510). */
  glassMinY: number | null;
  glassClearOfRailM: number | null;
  glassClearOfHeadM: number | null;
}

export interface DonnieProps {
  /** His own fan. Null in the game (B505: the table's cards are his hand): only with `ownFan`. */
  cards: THREE.Group | null;
  /** His own glass. Null in the game (B510): only with `ownGlass`. */
  glass: THREE.Group | null;
  /** Where the fan is, and whether the hand has the glass (the table's, in the game) or it stands on the table. */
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

/** The fan's three colours and how rough each is, left to right in the atlas: the ivory card, its back, the back's inset. */
const CARD_SWATCHES = [
  { colour: 0xeae2d2, roughness: 0.72 },
  { colour: 0x6b2232, roughness: 0.68 },
  { colour: 0xc9b49a, roughness: 0.72 },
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
 * Vintage 5-card poker fan matching V1/V2 (ivory border + deep crimson diamond backs).
 *
 * The fan is ONE mesh with ONE material (the lead's ruling B373, Dec 4, 2026, made in the whole-game join): each
 * card's ivory box, its back and the back's inset are merged where they stood, and an atlas of three texels
 * gives each the colour and the roughness its own material gave it before. It was fifteen meshes: 15 draws,
 * and 15 more in the lamp's shadow pass (MEASURED on the join 6656f9c2, rough, room.v1); it is now 1 and 1.
 * Same shapes, same places, same colours: 80 triangles. Inside the mesh the box comes first, then the back,
 * then the inset, so where two lie at the same depth the later one is the one seen, as it was meant.
 */
const buildCardFan = (): THREE.Group => {
  const group = new THREE.Group();
  group.name = "donnie_prop_cards";

  const cardW = 0.062;
  const cardH = 0.088;
  const cardT = 0.0008;

  const atlas = swatchTexture("donnie.prop.cards.atlas", (i) => {
    const c = CARD_SWATCHES[i].colour;
    return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  }, true);
  // Roughness is read from the green channel and multiplied by the material's own roughness (1 here).
  const roughAtlas = swatchTexture("donnie.prop.cards.roughness", (i) => {
    const r = Math.round(CARD_SWATCHES[i].roughness * 255);
    return [r, r, r];
  }, false);
  const mat = new THREE.MeshStandardMaterial({
    name: "donnie.prop.cards",
    map: atlas,
    roughnessMap: roughAtlas,
    roughness: 1,
    metalness: 0.0,
  });
  /** A copy of a shape whose every corner reads one swatch, put where the shape stood under the fan. */
  const part = (shape: THREE.BufferGeometry, swatch: number, at: THREE.Matrix4): THREE.BufferGeometry => {
    const uv = shape.getAttribute("uv");
    for (let corner = 0; corner < uv.count; corner++) uv.setXY(corner, (swatch + 0.5) / CARD_ATLAS_WIDTH, 0.5);
    shape.clearGroups();
    shape.applyMatrix4(at);
    return shape;
  };

  const count = 5;
  const boxes: THREE.BufferGeometry[] = [];
  const backs: THREE.BufferGeometry[] = [];
  const insets: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1) - 0.5; // -0.5 .. +0.5
    // Pivot fan cleanly around bottom-center grip point: the pivot's place and turn, then the card lifted above it.
    const pivot = new THREE.Matrix4().compose(
      new THREE.Vector3(u * 0.012, 0, -i * 0.0014),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -u * 0.52)),
      new THREE.Vector3(1, 1, 1),
    );
    const card = pivot.clone().multiply(new THREE.Matrix4().makeTranslation(0, cardH * 0.44, 0));
    boxes.push(part(new THREE.BoxGeometry(cardW, cardH, cardT), 0, card));
    // Patterned back (+Z side faces outward toward the table/player when held in left hand)
    backs.push(part(new THREE.PlaneGeometry(cardW * 0.84, cardH * 0.86), 1, card.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, cardT * 0.52))));
    insets.push(part(new THREE.PlaneGeometry(cardW * 0.56, cardH * 0.60), 2, card.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, cardT * 0.56))));
  }
  const shapes = [...boxes, ...backs, ...insets];
  const cards = new THREE.Mesh(mergeGeometries(shapes, false), mat);
  for (const shape of shapes) shape.dispose();
  cards.name = "donnie_cards";
  cards.castShadow = true;
  cards.receiveShadow = true;
  group.add(cards);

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

/** The opacity the rough glass's one material has: the wall's own. A part's corners carry its share of it. */
const ROUGH_GLASS_OPACITY = 0.42;

/**
 * The rough tier's glass as ONE mesh with ONE material and no shadow (the lead's rulings B373 and B412, Dec 4,
 * 2026: a man's glass has 1 draw in the main pass and none in the lamp's shadow pass). The glass is built as
 * five meshes, the puck, the wall, the whiskey and two ice cubes, with four materials; the loader made each cast
 * (MEASURED on e5575f45, rough, room.v1: 5 draws and 5 in the shadow pass). Called by built/load.ts on the rough
 * tier only, on the glass `attachDonnieProps` built: the same shapes are merged where they stood, in the order
 * puck, whiskey, ice, wall, and each corner carries its part's colour and its share of the material's opacity
 * (the fourth number of `color`): the wall 1, the puck 0.58 / 0.42, the ice 0.72 / 0.42, the whiskey just under
 * 1 / 0.42, which makes it solid. No depth is written, as the wall never wrote any, so a part is laid over the
 * parts before it in the order the triangles come: the wall over the whiskey and the ice. The half of each ice
 * cube under the whiskey's top, which the whiskey hid, is cut away (`above`).
 * GIVEN UP on the rough tier: the whiskey's own glow (emissive 0x2e1102 at 0.35), and each part's own roughness
 * and metalness (0.12 to 0.18, 0 to 0.08): all five take the wall's 0.12 and 0.05. 184 triangles before; the
 * cut ice changes the count by a few (MEASURED by drawlines.mjs).
 */
/**
 * The part of a shape at or above a height, as a new shape (every triangle cut at the height; position, normal and
 * uv carried to the new corners). The rough glass writes no depth, so the whiskey cannot hide the half of an ice
 * cube that sits under its top as it does on the film tier: that half is cut away instead.
 */
const above = (shape: THREE.BufferGeometry, y: number): THREE.BufferGeometry => {
  const flat = shape.index ? shape.toNonIndexed() : shape.clone();
  const names = ["position", "normal", "uv"] as const;
  const sizes = [3, 3, 2] as const;
  const from = names.map((n) => flat.getAttribute(n));
  const out: number[][] = [[], [], []];
  type Corner = number[][];
  const corner = (i: number): Corner => from.map((a, k) => Array.from({ length: sizes[k] }, (_, c) => a.getComponent(i, c)));
  const mix = (p: Corner, q: Corner, t: number): Corner => p.map((v, k) => v.map((x, c) => x + (q[k]![c]! - x) * t));
  for (let t = 0; t < from[0]!.count; t += 3) {
    const tri = [corner(t), corner(t + 1), corner(t + 2)];
    const kept: Corner[] = [];
    for (let k = 0; k < 3; k++) {
      const p = tri[k]!;
      const q = tri[(k + 1) % 3]!;
      const py = p[0]![1]!;
      const qy = q[0]![1]!;
      if (py >= y) kept.push(p);
      if (py >= y !== qy >= y) kept.push(mix(p, q, (y - py) / (qy - py)));
    }
    for (let k = 1; k + 1 < kept.length; k++) for (const c of [kept[0]!, kept[k]!, kept[k + 1]!]) c.forEach((v, n) => out[n]!.push(...v));
  }
  flat.dispose();
  const cut = new THREE.BufferGeometry();
  names.forEach((n, k) => cut.setAttribute(n, new THREE.BufferAttribute(new Float32Array(out[k]!), sizes[k]!)));
  cut.setIndex(Array.from({ length: out[0]!.length / 3 }, (_, i) => i));
  return cut;
};

export const packRoughGlass = (glass: THREE.Group): THREE.Mesh => {
  const old = glass.children.filter((o): o is THREE.Mesh => (o as THREE.Mesh).isMesh);
  const order = ["donnie.prop.whiskey_base", "donnie.prop.whiskey_amber", "donnie.prop.whiskey_ice", "donnie.prop.whiskey_glass"];
  const nameOf = (m: THREE.Mesh): string => (m.material as THREE.Material).name;
  const sorted = [...old].sort((a, b) => order.indexOf(nameOf(a)) - order.indexOf(nameOf(b)));
  let whiskeyTop = -Infinity;
  const parts = sorted.map((m) => {
    if (!order.includes(nameOf(m))) throw new Error(`Donnie's glass has a part this pack does not know: ${nameOf(m)}`);
    const mat = m.material as THREE.MeshStandardMaterial;
    let shape = m.geometry.clone();
    m.updateMatrix();
    shape.applyMatrix4(m.matrix);
    if (nameOf(m) === "donnie.prop.whiskey_amber") {
      shape.computeBoundingBox();
      whiskeyTop = shape.boundingBox!.max.y;
    }
    if (nameOf(m) === "donnie.prop.whiskey_ice") {
      const whole = shape;
      shape = above(whole, whiskeyTop);
      whole.dispose();
    }
    // Just under opacity / 0.42, so a solid part never comes out above 1 when multiplied back.
    const alpha = Math.floor(((mat.transparent ? mat.opacity : 1) / ROUGH_GLASS_OPACITY) * 1e5) / 1e5;
    const n = shape.getAttribute("position").count;
    const rgba = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) rgba.set([mat.color.r, mat.color.g, mat.color.b, alpha], i * 4);
    shape.setAttribute("color", new THREE.BufferAttribute(rgba, 4));
    shape.clearGroups();
    return shape;
  });
  const geos = new Set(old.map((m) => m.geometry));
  const mats = new Set(old.map((m) => m.material as THREE.Material));
  for (const m of old) glass.remove(m);
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  const material = new THREE.MeshPhysicalMaterial({
    name: "donnie.prop.whiskey_glass",
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0,
    transparent: true,
    opacity: ROUGH_GLASS_OPACITY,
    depthWrite: false,
  });
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error("Donnie's glass: its parts do not merge");
  for (const part of parts) part.dispose();
  const mesh = new THREE.Mesh(merged, material);
  mesh.name = "donnie_glass";
  mesh.castShadow = false;
  mesh.userData.castShadow = false;
  mesh.receiveShadow = true;
  glass.add(mesh);
  return mesh;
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

/**
 * Attaches Donnie's seat-side props, each only where it is asked for (a bench with no table; never in the game,
 * where the table's cards and the table's glass are his: B505, B510): with `ownFan` his card fan on his seated
 * root and left hold; with `ownGlass` his own whiskey rocks glass.
 */
export const attachDonnieProps = (
  root: THREE.Group,
  holdL: THREE.Object3D | null,
  holdR: THREE.Object3D | null,
  ownGlass = false,
  ownFan = false,
): DonnieProps => {
  const cards = ownFan ? buildCardFan() : null;
  const glass = ownGlass ? buildWhiskeyGlass() : null;

  const glassTableLocal = roomToDonnieLocal(DONNIE_GLASS_TABLE_ROOM);
  const cardsTableLocal = roomToDonnieLocal(DONNIE_CARDS_TABLE_ROOM);

  const state: DonniePropState = { cards: "hand", glass: "table" };

  const placeCards = (where: PropPlacement): void => {
    if (!cards) return;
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
    if (!glass) return;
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
    // With no fan of his own (the game) its numbers are the felt's height and no clearance.
    const cardsMinY = cards ? minWorldY(cards) : TABLE.feltY;
    const glassMinY = glass ? minWorldY(glass) : null;
    const cardsClearOfHeadM = cards && standInHead ? minDistanceBetweenObjects(cards, standInHead) : null;
    const glassClearOfHeadM = glass && standInHead ? minDistanceBetweenObjects(glass, standInHead) : null;
    return {
      cardsPlacement: state.cards,
      glassPlacement: state.glass,
      cardsMinY: Number(cardsMinY.toFixed(4)),
      cardsClearOfRailM: Number((cardsMinY - TABLE_RAIL_TOP_Y).toFixed(4)),
      cardsClearOfHeadM: cardsClearOfHeadM === null ? null : Number(cardsClearOfHeadM.toFixed(4)),
      glassMinY: glassMinY === null ? null : Number(glassMinY.toFixed(4)),
      glassClearOfRailM: glassMinY === null ? null : Number((glassMinY - TABLE_RAIL_TOP_Y).toFixed(4)),
      glassClearOfHeadM: glassClearOfHeadM === null ? null : Number(glassClearOfHeadM.toFixed(4)),
    };
  };

  const dispose = (): void => {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    for (const grp of [cards, glass]) {
      if (!grp) continue;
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
    for (const m of mats) {
      // The fan's two atlases are this file's own; nothing else holds them.
      const std = m as THREE.MeshStandardMaterial;
      std.map?.dispose();
      std.roughnessMap?.dispose();
      m.dispose();
    }
  };

  return { cards, glass, state, apply, measure, dispose };
};
