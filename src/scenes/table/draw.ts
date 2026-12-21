// THE TABLE DRAWN AS STAND-INS (Phase 2: a blockout). Plain unlit shapes, each flagged as the stand-in of
// its part, so the `standins` view paints it and the parts check finds it. Three.js is imported here and
// nowhere else in this folder: the state and its rules load in a test with no browser.
//
// Everything is set from the world alone on each draw: nothing of the state lives here.
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { loadGlb } from "../../core/prefetch";
import { cutterInFlight } from "../../shop/stockcutter";
import type { Ctx, FrameInfo, Pose, Stage, Thing, World } from "../../core/world";
import { drawCardFans } from "../../sound/card-fan";
import { CRATE, LINE, REACH_LINE, ROOM, SEATS, SEAT_HEIGHT_M, SEAT_NAMES, SIDE_TABLE, TABLE, VIEW_FROM_ABOVE, VIEW_FROM_SEAT } from "./layout";
import { KINDS, hasKind, kindOf, qTurn } from "./kinds";
import { fanCardPose, fanUpOf, fanWayPose, fanWayShare, holdPointOf, rideWayPose, rowCardPose, salFanHoldAt, salFanUp, salShowFanHoldAt, showSinceOf, showTurnOf, showTurnShare, spotOf, wayFromOf, wayShareOf } from "./cards";
import { drawnOnMove } from "./onmove";
import { drawsLiquid, liquidOf, salHoldsGlassAt, salSipGlassPose, salSipGlassRow, tiltOf } from "./glass";
import { setDrawer } from "./index";
import { builtState } from "../sal/built";
import { heldBy, mayCarryGlass, sipHomeTicks, type GlassRow, type HeldBody, type HeldNow } from "../men/holds";
import { levelLiquidOf, levelLiquidRoom } from "./level";
import { makePourDraw } from "./pourdraw";
import { makeLighterDraw } from "./lighterdraw";
import { isBrokenVessel, makeBrokenDraw } from "./brokendraw";
import { glassDebris } from "./glass-return";
import { peanutsLeft } from "./peanut";
import { FAR, makeOneCaster } from "./farcast";
import { rankingCardTexture } from "../../ui/words3d";
import { forInstances, instancesOf, type Instances } from "../../core/instances";
import { sendIfChanged } from "../../core/sendonce";
import { CARD_UV_OFFSET_ATTR, cardAtlasOffset, cardFaceAtlasTexture, forCardFaces } from "./card-atlas";
import * as worldLights from "../../world/lights";
import { hyp2, hyp3, hyp4 } from "./hyp";

/**
 * The light's own number for the held-card fill (the lead's B1244, 3): `HELD_CARD_FILL_UNIFORM` of
 * src/world/lights.ts, which the light's builder writes on every frame from the lamp. It is read by its name
 * from whatever that file exports: on a tree whose lights.ts has not got it yet (this branch, before
 * agent/light-join is joined) the fill is (0, 0, 0), and the shader's own gate then adds nothing to a pixel.
 */
const HELD_CARD_FILL_NAME: string = "HELD_CARD_FILL_UNIFORM";
const HELD_CARD_FILL_UNIFORM: { value: THREE.Vector3 } =
  (worldLights as unknown as Record<string, { value: THREE.Vector3 } | undefined>)[HELD_CARD_FILL_NAME] ?? { value: new THREE.Vector3(0, 0, 0) };

/**
 * The same for the cards the player holds (the lead's B1271, 4, Dec 5, 2026): their own fill and the point it
 * comes from, by their names from src/world/lights.ts when the light's builder exports them. Until he does the
 * fill is (0, 0, 0) and no pixel changes. Why they need their own: the face of a card in the player's hand is
 * turned to his eyes and away from the lamp (MEASURED in Node, the wrist upright: the face's normal on the way
 * to the bulb -0.58 to -0.59 on all five cards), so the lamp's own light on it is nothing and what is left,
 * the room's two sky-and-ground lights, is one number for one normal: one colour across all five faces. A
 * fill that comes from a point on the player's side has a shade across them (the way to the point differs
 * from card to card).
 */
export const HELD_CARD_FILL_YOU_NAME: string = "HELD_CARD_FILL_YOU_UNIFORM";
export const HELD_CARD_FILL_YOU_FROM_NAME: string = "HELD_CARD_FILL_YOU_FROM_UNIFORM";
/** Where the player's cards' fill comes from when the light names no point: his eyes over his chair (layout.ts, eyesOf). */
export const HELD_CARD_FILL_YOU_FROM_DEFAULT: readonly [number, number, number] = [0, 1.2, 0.898];
const HELD_CARD_FILL_YOU_UNIFORM: { value: THREE.Vector3 } =
  (worldLights as unknown as Record<string, { value: THREE.Vector3 } | undefined>)[HELD_CARD_FILL_YOU_NAME] ?? { value: new THREE.Vector3(0, 0, 0) };
const HELD_CARD_FILL_YOU_FROM_UNIFORM: { value: THREE.Vector3 } =
  (worldLights as unknown as Record<string, { value: THREE.Vector3 } | undefined>)[HELD_CARD_FILL_YOU_FROM_NAME] ?? { value: new THREE.Vector3(...HELD_CARD_FILL_YOU_FROM_DEFAULT) };

/**
 * Per-instance card-state attribute for held-card lighting (B1224 / B1236 (3)): 1=Sal, 2=Vince, 3=Donnie in
 * his hand; 4 a card in the player's hand (his fan, or a single card he holds: B1271, 4); 0 every other card.
 */
export const CARD_HELD_SEAT_ATTR = "cardHeldSeat";
export const CARD_HELD_SEAT_CODE: Readonly<Record<"Sal" | "Vince" | "Donnie" | "You", number>> = { Sal: 1, Vince: 2, Donnie: 3, You: 4 };

/**
 * THE EDGE OF A HELD CARD THAT LIES ON THE WHITE FACE OF THE CARD BEHIND IT (the lead's B1306 (4), Dec 5, 2026).
 * The hands' reader found 3 of 5 long edges on the player's fan at 0.33 rad on both tiers: the edges of cards 2
 * and 4 lie on the white face of the card behind, at one brightness on both sides. MEASURED on a /tmp copy of
 * H5 at 3x and 8x: its edges read by a shade the card in front lays on the face behind it, a soft band about
 * 10 px wide at 2720, darkest 119 of 255 against 176 to 181 on the open face (the king of hearts over the
 * ace); no dark line is drawn round a card there.
 * So each card held in a hand carries where the card in front of it lies, in its own frame (CARD_FRONT_ATTR:
 * the front card's middle in this card's x and z, and its x axis there), and the cards' one program takes
 * `depth` of the light off this card's face at the front card's edge, falling to none `widthM` away from it.
 * No shape and no draw is added; a card with no card in front carries zeros and is lit as before.
 * The numbers are this unit's reading of H5 (0.34 of the light gone at the edge); the card's outline is the
 * model's (63.5 by 89 mm, corners of 5.6 mm).
 */
export const CARD_FRONT_ATTR = "cardFront";
export const CARD_FRONT_SHADE = { depth: 0.34, widthM: 0.005, halfWideM: 0.03175, halfLongM: 0.0445, cornerM: 0.0056, mostApartM: 0.004, leastAlike: 0.9 } as const;

/**
 * Where `front` lies for `card`: [its middle's x, its middle's z, its x axis's x, its x axis's z] in `card`'s own
 * frame (a card's face is its +y). Null where `front` is not in front of it: not on its face's side, farther
 * than `mostApartM` off its face, or not lying nearly as it lies.
 */
export const cardInFront = (card: Pose, front: Pose, out: [number, number, number, number] = [0, 0, 0, 0]): [number, number, number, number] | null => {
  // Into `card`'s own frame: a turn by its quaternion's reverse. Sums only, nothing made: this runs every frame.
  const qx = -card.q[0], qy = -card.q[1], qz = -card.q[2], qw = card.q[3];
  const own = (x: number, y: number, z: number, part: 0 | 1 | 2): number => {
    const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    return part === 0 ? x + qw * tx + (qy * tz - qz * ty) : part === 1 ? y + qw * ty + (qz * tx - qx * tz) : z + qw * tz + (qx * ty - qy * tx);
  };
  const dx = front.p[0] - card.p[0], dy = front.p[1] - card.p[1], dz = front.p[2] - card.p[2];
  const off = own(dx, dy, dz, 1);
  if (!(off > 0) || off > CARD_FRONT_SHADE.mostApartM) return null;
  // The front card's own y and x axes in the room (the second and first columns of its turn).
  const [fx, fy, fz, fw] = front.q;
  const ux = 2 * (fx * fy - fz * fw), uy = 1 - 2 * (fx * fx + fz * fz), uz = 2 * (fy * fz + fx * fw);
  if (own(ux, uy, uz, 1) < CARD_FRONT_SHADE.leastAlike) return null;
  const rx = 1 - 2 * (fy * fy + fz * fz), ry = 2 * (fx * fy + fz * fw), rz = 2 * (fx * fz - fy * fw);
  const ax = own(rx, ry, rz, 0), az = own(rx, ry, rz, 2);
  const long = hyp2(ax, az);
  if (!(long > 1e-6)) return null;
  out[0] = own(dx, dy, dz, 0);
  out[1] = own(dx, dy, dz, 2);
  out[2] = ax / long;
  out[3] = az / long;
  return out;
};

/** The share of its light a point of a card's face keeps, at (x, z) of the card's own frame: the program's own sum. */
export const cardFrontShade = (x: number, z: number, front: readonly number[]): number => {
  const c = CARD_FRONT_SHADE;
  const ax = front[2] ?? 0, az = front[3] ?? 0;
  if (ax * ax + az * az < 0.25) return 1;
  const dx = x - (front[0] ?? 0), dz = z - (front[1] ?? 0);
  const ex = Math.abs(dx * ax + dz * az) - (c.halfWideM - c.cornerM);
  const ez = Math.abs(-dx * az + dz * ax) - (c.halfLongM - c.cornerM);
  const out = hyp2(Math.max(ex, 0), Math.max(ez, 0)) + Math.min(Math.max(ex, ez), 0) - c.cornerM;
  const t = Math.min(1, Math.max(0, out / c.widthM));
  return 1 - c.depth * (1 - t * t * (3 - 2 * t));
};

/** The two named views of the table, as numbers. The scene that owns the views registers them (see applyView). */
export const VIEWS = { [VIEW_FROM_ABOVE.name]: VIEW_FROM_ABOVE, [VIEW_FROM_SEAT.name]: VIEW_FROM_SEAT } as const;
export type TableView = typeof VIEW_FROM_ABOVE | typeof VIEW_FROM_SEAT;

/** Points a camera by one of the table's views. `origin` is where room space (the floor under the table's centre) lies in the scene. */
export const applyView = (camera: THREE.PerspectiveCamera, view: TableView, origin: readonly [number, number, number] = [0, 0, 0]): void => {
  camera.position.set(view.from[0] + origin[0], view.from[1] + origin[1], view.from[2] + origin[2]);
  camera.up.set(view.up[0], view.up[1], view.up[2]);
  camera.lookAt(view.aim[0] + origin[0], view.aim[1] + origin[1], view.aim[2] + origin[2]);
  camera.fov = view.fieldOfViewDegrees;
  camera.near = view.near;
  camera.updateProjectionMatrix();
};

const COLOUR = {
  wood: 0x4a2f1c, felt: 0x1f5a3a, rail: 0x2a1a12, line: 0xf4e7b0, potDisc: 0x2a6b47, reach: 0xe23b2e,
  box: 0x6b5236, chair: 0x3a2a20, cardFace: 0xf3ead8, cardBack: 0x7a1f1f, cardEdge: 0xd8d2c4, liquid: 0xc8842a,
} as const;
const TEXTURE_SLOTS = [
  "map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap", "alphaMap",
  "bumpMap", "envMap", "lightMap", "specularMap", "clearcoatMap", "clearcoatNormalMap",
  "clearcoatRoughnessMap", "sheenColorMap", "sheenRoughnessMap", "transmissionMap",
  "thicknessMap", "iridescenceMap", "iridescenceThicknessMap", "specularColorMap",
  "specularIntensityMap",
] as const;

const collectMaterialTextures = (mat: THREE.Material, out: Set<THREE.Texture>): void => {
  const rec = mat as unknown as Record<string, unknown>;
  for (const slot of TEXTURE_SLOTS) {
    const tex = rec[slot];
    if (tex instanceof THREE.Texture) out.add(tex);
  }
};

/**
 * Per-BuiltSal cache of `holds.L` pose at each sip clip's grab step. Keyed weakly by the `builtSal` object
 * instance: when a scene is torn down and built again, the old `builtSal` becomes unreachable and GC frees
 * its entry automatically. Made once, at module level (Sal's 557c995c; the lead's ruling B356).
 */
const grabHoldCache = new WeakMap<object, Map<string, Pose>>();

/**
 * Per built man: his left hold as his slice and a tick give it (`holdLThen`). What is kept is the answer of a
 * question with one answer, under the whole of the question as its key, so a still is the same whether the
 * night was played to it or stepped to it from any tick before.
 */
const thenHoldCache = new WeakMap<object, Map<string, Pose>>();
const THEN_HOLDS_MOST = 48;

/** Teardown handle for the currently mounted table scene, if any. */
let activeDispose: (() => void) | null = null;
let mounted: { geometries: Set<THREE.BufferGeometry>; materials: Set<THREE.Material>; textures: Set<THREE.Texture> } | null = null;

/** Disposes all GPU resources (geometries, materials, textures, instanced meshes) owned by the active table mount. */
export const disposeTable = (): void => {
  activeDispose?.();
};

const ensureBounds = (g: THREE.BufferGeometry): void => {
  if (!g.boundingBox) g.computeBoundingBox();
  if (!g.boundingSphere) g.computeBoundingSphere();
};

/**
 * The case bottle's crown is part of one continuous lathe, not a removable
 * mesh (build_props.py, build_beer_bottle). Turn the three rings above the
 * collar inward once at mount: one lip, an inner wall and a recessed dark
 * floor. Keep the authored body, index, UV seam and both tiers' segment counts.
 * The sealed mesh and the separate physical cap never share these vertices.
 */
const uncappedBeer = (sealed: THREE.BufferGeometry): THREE.BufferGeometry => {
  const g = sealed.clone();
  const p = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  const normal = g.getAttribute("normal");
  const tangent = g.getAttribute("tangent");
  const tint = new THREE.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < 0.104) continue;
    const x = p.getX(i), z = p.getZ(i);
    const r = hyp2(x, z);
    const nx = r ? x / r : 0, nz = r ? z / r : 0;
    // Sample amber glass, not the metallic crown (GLB V < 0.10).
    // The floor has a separate UV island even at the coincident rim.
    // Keep the tangent orthogonal on both sides of the old seam.
    const floor = y > 0.114 && uv.getY(i) > 0.025;
    if (floor) {
      uv.setXY(i, 0.5 + 0.012 * nx, 0.17 + 0.012 * nz);
      tangent?.setXYZW(i, 1, 0, 0, -1);
    } else {
      uv.setY(i, y < 0.106 ? 0.16 : y < 0.11 ? 0.15 : y < 0.114 ? 0.14 : 0.13);
      tangent?.setXYZW(i, -nz, 0, nx, -1);
    }
    if (y < 0.106) {
      normal.setXYZ(i, 0.6 * nx, 0.8, 0.6 * nz);
    } else if (y < 0.11) {
      p.setXYZ(i, 0.009 * nx, 0.105, 0.009 * nz);
      normal.setXYZ(i, -0.6 * nx, 0.8, -0.6 * nz);
    } else if (y < 0.114) {
      p.setXYZ(i, 0.0088 * nx, 0.103, 0.0088 * nz);
      normal.setXYZ(i, -nx, 0, -nz);
      tint.setXYZ(i, 0.28, 0.22, 0.18);
    } else {
      p.setXYZ(i, 0.0088 * nx, 0.091, 0.0088 * nz);
      if (floor) normal.setXYZ(i, 0, 1, 0);
      else normal.setXYZ(i, -nx, 0, -nz);
      tint.setXYZ(i, 0.03, 0.02, 0.02);
    }
  }
  g.setAttribute("color", tint);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
};

/** Clones a GLB prop Group while passing existing geometry/material to Mesh so zero throwaway GPU objects are allocated. */
const cloneGroupZeroAlloc = (src: THREE.Group): THREE.Group => {
  const cloneNode = (node: THREE.Object3D): THREE.Object3D => {
    const out =
      node instanceof THREE.Mesh
        ? new THREE.Mesh(node.geometry, node.material)
        : new THREE.Group();
    out.name = node.name;
    out.position.copy(node.position);
    out.quaternion.copy(node.quaternion);
    out.scale.copy(node.scale);
    out.castShadow = node.castShadow;
    if (node.customDepthMaterial) out.customDepthMaterial = node.customDepthMaterial;
    out.receiveShadow = node.receiveShadow;
    out.renderOrder = node.renderOrder;
    out.frustumCulled = node.frustumCulled;
    for (const child of node.children) out.add(cloneNode(child));
    return out;
  };
  return cloneNode(src) as THREE.Group;
};

/** How thick a loose bill is drawn, metres: a sheet thinner than a millimetre is drawn a millimetre thick (geometryOf). */
const BILL_DRAWN_M = 0.001;
/** Pre-allocated instance capacities per prop kind so draw() never grows buffers mid-game. */
const DEFAULT_ROOM: Readonly<Record<string, number>> = {
  card: 52,
  stack: 128,
  bill: 64,
  roll: 16,
  liquid: 16,
  peanut: 32,
  cap: 32,
  die: 16,
  dart: 16,
  cigar: 16,
  glass: 8,
  whiskey_bottle: 8,
  beer_bottle: 16,
};
const defaultRoomFor = (kindName: string): number => DEFAULT_ROOM[kindName] ?? 8;

// table.thing.peanut-bowl: one indexed mesh, vessel first, then disjoint nuts
// in layers, top pair last (both shipped layouts checked in table.built).
// One cutoff per instance. A hidden nut's complete triangles collapse to a
// point, in both the colour and shadow passes. No model edits or extra draws.
const cutBowl = <M extends THREE.Material>(mat: M): M => {
  const before = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  mat.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    const marker = "#include <begin_vertex>";
    if (!shader.vertexShader.includes(marker)) throw new Error("peanut bowl: missing begin_vertex");
    shader.vertexShader = "attribute float bowlVertexCount;\n" + shader.vertexShader.replace(marker,
      marker + "\nif (float(gl_VertexID) >= bowlVertexCount) transformed = vec3(0.0);");
  };
  mat.customProgramCacheKey = () => key + "/bowl-contents";
  return mat;
};

/**
 * A card's box with three runs of triangles in place of six: its four edges (one material) in one run,
 * then its face (+y, cards.ts, faceOf), then its back. The same points and the same triangles as the box
 * three.js makes; only their order in the list and the runs change, so a card is 3 draws and not 6.
 * `CARD_MATERIALS` names the run each material of a card's list is for.
 */
export const CARD_MATERIALS = ["edge", "face", "back"] as const;
const cardBox = (wide: number, tall: number, deep: number): THREE.BufferGeometry => {
  const g = new THREE.BoxGeometry(wide, tall, deep);
  const index = g.getIndex()!;
  // The box's six sides, six numbers each, in three.js's order: +x, -x, +y, -y, +z, -z.
  const side = (i: number): number[] => Array.from({ length: 6 }, (_, k) => index.getX(i * 6 + k));
  g.setIndex([...side(0), ...side(1), ...side(4), ...side(5), ...side(2), ...side(3)]);
  g.clearGroups();
  g.addGroup(0, 24, 0);
  g.addGroup(24, 6, 1);
  g.addGroup(30, 6, 2);
  ensureBounds(g);
  return g;
};

/** Several shapes that never move apart, as one: their points and triangles one after another, unchanged. Each must have only points and an index, and stand where the group stands. */
const joined = (parts: readonly THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const points: number[] = [];
  const index: number[] = [];
  for (const part of parts) {
    const at = part.getAttribute("position");
    const first = points.length / 3;
    for (let i = 0; i < at.count; i++) points.push(at.getX(i), at.getY(i), at.getZ(i));
    const list = part.getIndex()!;
    for (let i = 0; i < list.count; i++) index.push(first + list.getX(i));
    part.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  ensureBounds(g);
  return g;
};

/**
 * THE BUILT PARTS (the lead's B441, 3, Dec 4, 2026): the parts this file draws from the table's own models
 * (public/models/table/table.{film,rough}.glb and table_props.{film,rough}.glb), and the ranking card, whose
 * box is lit paper with the words' picture on it. None of them is flagged as a stand-in anywhere, and in a
 * browser none of them is ever drawn as a plain shape: a table file that does not load, or a props file with
 * no model for a kind of one of these parts, is an error thrown by name (loadTableGlbs, flagOrFail).
 * Where there is no browser (a test) no file is read and nothing is ever drawn: the plain shapes are made
 * there, unflagged, so that a test can read off a scene where each thing is.
 */
export const BUILT_PARTS: ReadonlySet<string> = new Set([
  "table.table",
  "table.felt",
  "table.rail",
  "table.the-line",
  "table.chairs",
  "table.side-table",
  "table.side-crate",
  "table.thing.cards",
  "table.thing.banded-stack",
  "table.thing.roll",
  "table.thing.whiskey-glass",
  "table.thing.whiskey-bottle",
  "table.thing.beer-bottle",
  "table.thing.ashtray",
  "table.thing.lighter",
  "table.thing.dice",
  "table.thing.car-keys",
  "table.thing.peanut-bowl",
  "table.thing.peanut",
  "table.thing.cigars",
  "table.thing.cigar-cutter",
  "table.thing.matchbook",
  "table.thing.bottle-opener",
  "table.thing.bottle-caps",
  "table.thing.liquid",
  "table.words.ranking-card",
  // The house card (the shop's builder, Dec 15, 2026, on the lead's B8030): its box here is lit paper, as the
  // ranking card's is; its printed face is the shop's (src/shop/draw3d.ts, `shop.house-card.lit`), which hides
  // this box whenever its own is up. No stand-in flag is left for it.
  "shop.house-card",
]);

/**
 * The parts of bought things whose model the shop has built (src/shop/props3d.ts). The table makes no shape
 * for a thing of such a part, plain or otherwise: the shop's drawer (src/shop/draw3d.ts) draws it wherever
 * it is, and says so on the stage's root while it is up (`userData.shopDrawsBought`). Asked to draw one all
 * the same (no drawer of the shop's on this stage, or a thing with no `data.bought`), the table fails by the
 * part's name. Rulings B441 (3), B500 (1) and B522 (5); the shop's commit 10d0e034, taken in by the table's hand.
 */
const SHOP_DRAWS = new Set<string>();
const shopDrawsIt = (part: string): (() => never) => {
  SHOP_DRAWS.add(part);
  return (): never => {
    throw new Error(`The table was asked to draw a thing of the part ${part}. The shop has built its model and draws it itself; no stand-in shape is drawn for it. The shop's scene is not up on this stage, or the thing carries no data.bought.`);
  };
};
/** The parts the shop draws: a test reads them. */
export const SHOP_DRAWN_PARTS: ReadonlySet<string> = SHOP_DRAWS;
/**
 * Flags a loose thing's shape by the part it stands in for, for the parts that are not built yet. Each id is
 * written out in its own call: the parts check reads the source for them.
 */
const FLAG: Record<string, (stage: Stage, o: THREE.Object3D) => void> = {
  "shop.item.darts": shopDrawsIt("shop.item.darts"),
  // The bought things that are not a second copy of a thing of the table (the lead's ruling, Dec 4, 2026,
  // 4:27 PM MT): the shop's builder writes their rows in kinds.ts; a thing of such a kind draws as its
  // stand-in shape under its own part of parts/PARTS.json until the shop builds its model.
  // All eleven of them, and the darts above, have their model (the roll's loose quarter, the camera's print and
  // the single cracker since Dec 15, 2026: src/shop/props3d.ts): no stand-in is flagged for them and none is made.
  "shop.item.ball": shopDrawsIt("shop.item.ball"),
  "shop.item.quarters": shopDrawsIt("shop.item.quarters"),
  "shop.item.camera": shopDrawsIt("shop.item.camera"),
  "shop.item.boombox": shopDrawsIt("shop.item.boombox"),
  "shop.item.hairspray": shopDrawsIt("shop.item.hairspray"),
  "shop.item.flare": shopDrawsIt("shop.item.flare"),
  "shop.item.firecrackers": shopDrawsIt("shop.item.firecrackers"),
  "shop.item.bottle-rocket": shopDrawsIt("shop.item.bottle-rocket"),
  "shop.item.extinguisher": shopDrawsIt("shop.item.extinguisher"),
  "shop.item.clippers": shopDrawsIt("shop.item.clippers"),
  "shop.item.tonic": shopDrawsIt("shop.item.tonic"),
};
/** Every kind's part is built (BUILT_PARTS) or has a flag above, never both: a kind added without either fails in the browser's first build and in tests/table.draw.test.ts. */
export const FLAGGED_PARTS: readonly string[] = Object.keys(FLAG);

/** A thin flat piece of a ring lying on the felt, between two room angles (0 is toward the player, +z; turning toward +x). */
const arc = (radius: number, width: number, from: number, to: number, y: number): THREE.BufferGeometry => {
  const steps = 6;
  const points: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    for (const r of [radius - width / 2, radius + width / 2]) points.push(Math.sin(a) * r, y, Math.cos(a) * r);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  ensureBounds(g);
  return g;
};

/**
 * Patches a GLB playing-card MeshStandardMaterial so each instance in `every card` samples its own 13x4 face
 * cell via `cardUvOffset` while keeping the plum lattice back (`v <= 0.33`) and card edges untouched.
 * Single draw call for all 52 distinct cards (M145 pt 2d, pt 3).
 */
const forGlbCardAtlas = <M extends THREE.MeshStandardMaterial>(material: M): M => {
  const copy = material.clone() as M;
  copy.onBeforeCompile = (shader) => {
    shader.uniforms.uHeldCardFill = HELD_CARD_FILL_UNIFORM;
    shader.uniforms.uHeldCardFillYou = HELD_CARD_FILL_YOU_UNIFORM;
    shader.uniforms.uHeldCardFillYouFrom = HELD_CARD_FILL_YOU_FROM_UNIFORM;
    shader.vertexShader = shader.vertexShader
      .replace(
        "void main() {",
        `attribute vec2 ${CARD_UV_OFFSET_ATTR};\nattribute float ${CARD_HELD_SEAT_ATTR};\nattribute vec4 ${CARD_FRONT_ATTR};\nvarying vec2 vCardUvOff;\nvarying float vCardHeldSeat;\nvarying vec4 vCardFront;\nvarying vec3 vCardOwn;\nvarying vec3 vCardWorldPos;\nvarying vec3 vCardWorldNormal;\nvoid main() {`,
      )
      .replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>\nvCardUvOff = ${CARD_UV_OFFSET_ATTR};\nvCardHeldSeat = ${CARD_HELD_SEAT_ATTR};\nvCardFront = ${CARD_FRONT_ATTR};\nvCardOwn = vec3( position.x, normal.y, position.z );`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nvec4 hcWorldPos = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n  hcWorldPos = instanceMatrix * hcWorldPos;\n#endif\nhcWorldPos = modelMatrix * hcWorldPos;\nvCardWorldPos = hcWorldPos.xyz;\nvec3 hcWorldNorm = objectNormal;\n#ifdef USE_INSTANCING\n  hcWorldNorm = mat3(instanceMatrix) * hcWorldNorm;\n#endif\nvCardWorldNormal = normalize(mat3(modelMatrix) * hcWorldNorm);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "varying vec2 vCardUvOff;\nvarying float vCardHeldSeat;\nvarying vec4 vCardFront;\nvarying vec3 vCardOwn;\nvarying vec3 vCardWorldPos;\nvarying vec3 vCardWorldNormal;\nuniform vec3 uHeldCardFill;\nuniform vec3 uHeldCardFillYou;\nuniform vec3 uHeldCardFillYouFrom;\nvoid main() {",
      )
      .replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
          vec2 cardUv = vMapUv;
          if (cardUv.y > 0.33) {
            cardUv += vec2(vCardUvOff.x, -vCardUvOff.y * 0.66);
          }
          vec4 sampledDiffuseColor = texture2D( map, cardUv );
          diffuseColor *= sampledDiffuseColor;
        #endif`,
      )
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        {
          // A man's held card (1, 2, 3): the light's fill from a point by the lamp on his side, as it was.
          if (vCardHeldSeat > 0.5 && vCardHeldSeat < 3.5 && dot(uHeldCardFill, vec3(1.0)) > 0.0001) {
            vec3 hcN = normalize(vCardWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
            vec3 hcSrc = vec3(0.0, 1.27, 0.25);
            if (vCardHeldSeat > 1.5 && vCardHeldSeat < 2.5) hcSrc = vec3(0.25, 1.27, 0.0);
            else if (vCardHeldSeat > 2.5) hcSrc = vec3(-0.25, 1.27, 0.0);
            vec3 hcL = normalize(hcSrc - vCardWorldPos);
            float hcNdotL = max(dot(hcN, hcL), 0.0);
            reflectedLight.directDiffuse += diffuseColor.rgb * (uHeldCardFill * hcNdotL * 0.318309886);
          }
          // A card in the player's hand (4): its own fill, from its own point.
          if (vCardHeldSeat > 3.5 && dot(uHeldCardFillYou, vec3(1.0)) > 0.0001) {
            vec3 hcN = normalize(vCardWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0);
            vec3 hcL = normalize(uHeldCardFillYouFrom - vCardWorldPos);
            float hcNdotL = max(dot(hcN, hcL), 0.0);
            reflectedLight.directDiffuse += diffuseColor.rgb * (uHeldCardFillYou * hcNdotL * 0.318309886);
          }
          // The card in front lays its shade on this card's face, by its edge (CARD_FRONT_ATTR; cardFrontShade is the same sum).
          if (vCardOwn.y > 0.5 && dot(vCardFront.zw, vCardFront.zw) > 0.25) {
            vec2 cfD = vCardOwn.xz - vCardFront.xy;
            vec2 cfE = abs(vec2(dot(cfD, vCardFront.zw), dot(cfD, vec2(-vCardFront.w, vCardFront.z)))) - vec2(${glsl(CARD_FRONT_SHADE.halfWideM - CARD_FRONT_SHADE.cornerM)}, ${glsl(CARD_FRONT_SHADE.halfLongM - CARD_FRONT_SHADE.cornerM)});
            float cfOut = length(max(cfE, 0.0)) + min(max(cfE.x, cfE.y), 0.0) - ${glsl(CARD_FRONT_SHADE.cornerM)};
            float cfKeep = 1.0 - ${glsl(CARD_FRONT_SHADE.depth)} * (1.0 - smoothstep(0.0, ${glsl(CARD_FRONT_SHADE.widthM)}, cfOut));
            reflectedLight.directDiffuse *= cfKeep;
            reflectedLight.indirectDiffuse *= cfKeep;
            reflectedLight.directSpecular *= cfKeep;
            reflectedLight.indirectSpecular *= cfKeep;
          }
        }`,
      );
  };
  copy.customProgramCacheKey = () => "table/glb-card-atlas-v4-held-cards-front";
  return copy;
};

/** Part name -> GLB mesh name mapping for table_props.{film,rough}.glb. */
export const PROP_GLB_NAME: Readonly<Record<string, string>> = {
  card: "table.thing.cards",
  stack: "table.thing.banded-stack",
  roll: "table.thing.roll",
  glass: "table.thing.whiskey-glass",
  liquid: "table.thing.liquid",
  whiskey_bottle: "table.thing.whiskey-bottle",
  beer_bottle: "table.thing.beer-bottle",
  beer_case: "table.thing.beer-case",
  ashtray: "table.thing.ashtray",
  lighter: "table.thing.lighter",
  die: "table.thing.dice",
  keys: "table.thing.car-keys",
  peanut_bowl: "table.thing.peanut-bowl",
  peanut: "table.thing.peanut",
  cigar: "table.thing.cigars",
  cigar_box: "table.thing.cigar-box",
  cigar_cutter: "table.thing.cigar-cutter",
  matchbook: "table.thing.matchbook",
  bottle_opener: "table.thing.bottle-opener",
  cap: "table.thing.bottle-caps",
};

const CLEAR_GLASS_KINDS = new Set(["glass", "whiskey_bottle", "ashtray"]);

/**
 * TUNING (the lead's B442, 4, Dec 4, 2026): how much of the lamp's light a clear thing stops on its way to the
 * felt, on the film tier. A glass, the bottle and the ashtray's glass throw a thin shadow, not a solid one: this
 * share of the points of the lamp's shadow picture is written, in a fixed pattern of 4 by 4 points, and the
 * lamp's own softening spreads it. One number for a kind; no number is a look judged yet. The rough tier draws
 * none of it: each would be one more draw in the lamp's shadow pass, and the table's share there is spent.
 */
export const THIN_SHADOW_COVER: Readonly<Record<string, number>> = { glass: 0.375, whiskey_bottle: 0.5, ashtray: 0.375 };

/** The share for a kind on a tier: none on the rough tier, none for a kind that is not clear glass. */
export const thinShadowCover = (kindName: string, tier: Stage["tier"]): number | undefined => (tier === "film" ? THIN_SHADOW_COVER[kindName] : undefined);

/**
 * WHAT LIES FLAT ON THE TABLE'S TOP (the lead's B584 a and B657 1, Dec 5, 2026), by the name of its shape as it is
 * drawn: the felt, the line, the tape on the rail, the cards and the ranking card. On the rough tier none of them
 * is drawn into the lamp's shadow picture: each was one draw there, with its triangles a second time, for a
 * shadow no taller than the thing is thick. On the film tier each casts as before.
 */
export const FLAT_ON_THE_TOP: ReadonlySet<string> = new Set(["tablefelt", "tablethe-line", "tablerailtape", "every card", "ranking_card"]);

/**
 * THE TAPE STANDS CLEAR OF THE RAIL (the lead's B1538, Dec 6, 2026: "the brown rail shows through the grey tape
 * on the front-left rail as a seam 1 px wide"; "the tape stands clear of the rail so that no sample flips: lift
 * it by the least height that ends the flip and say it in mm, or give its material a polygon offset").
 *
 * MEASURED on the two files (tests/table.audit.test.ts reads them the same way): in table.rough.glb the rail's
 * faces stand over the tape's by up to 0.725 mm (2.5 % of the rail's face under the tape): a crossing of the
 * two shapes, drawn the same in every one of 20 draws, not a tie in the depth. In table.film.glb the tape is
 * 0.236 mm or more over the rail everywhere. So the tape is lifted, each corner along its own normal, when
 * the file is loaded: by 1.0 mm on the rough file (0.5 mm leaves the rail over it by 0.217 mm, 0.8 mm leaves
 * it 0.086 mm clear, 1.0 mm leaves it 0.285 mm clear, as much as the film file has) and by nothing on the film
 * file. Not a polygon offset: an offset that hides 0.725 mm from the seat would draw the tape over what stands
 * some 18 mm over it from 3 m, since a step of the depth is that much longer there.
 */
export const TAPE_LIFT_M: Readonly<Record<"rough" | "film", number>> = { rough: 0.001, film: 0 };
/** The corners `positions` (x, y, z in turn), each moved `m` along its own normal: a new array. */
export const liftedAlongNormals = (positions: ArrayLike<number>, normals: ArrayLike<number>, m: number): Float32Array => {
  const out = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i++) out[i] = positions[i]! + normals[i]! * m;
  return out;
};
const liftTape = (g: THREE.BufferGeometry, m: number): void => {
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  if (m === 0 || !p || !n) return;
  const at = new Float32Array(p.count * 3);
  const up = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    at[i * 3] = p.getX(i); at[i * 3 + 1] = p.getY(i); at[i * 3 + 2] = p.getZ(i);
    up[i * 3] = n.getX(i); up[i * 3 + 1] = n.getY(i); up[i * 3 + 2] = n.getZ(i);
  }
  const lifted = liftedAlongNormals(at, up, m);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, lifted[i * 3]!, lifted[i * 3 + 1]!, lifted[i * 3 + 2]!);
  p.needsUpdate = true;
  g.computeBoundingBox();
  g.computeBoundingSphere();
};

/** Whether a solid shape of the table is drawn into the lamp's shadow picture on a tier. */
export const castsOnTier = (shape: string, tier: Stage["tier"]): boolean => tier === "film" || !FLAT_ON_THE_TOP.has(shape);

/**
 * Whether a shape of the table's own file is drawn into the lamp's shadow picture (the lead's B657 3 and B704 1).
 * A packed rough file (`pipeline/table/pack_rough.mjs --merge-table`) joins the table's eight shapes into two,
 * `table.cast` and `table.flat`, and says on each which it is: `castShadow` in the node's extras, which three hands
 * on as the mesh's `userData`. Where that word is there it decides on the rough tier; where it is not (today's
 * files, one shape a part) the shape's name decides as before. On the film tier every shape casts.
 */
export const tableShapeCasts = (shape: string, userData: { castShadow?: unknown } | undefined, tier: Stage["tier"]): boolean => {
  if (tier === "film") return true;
  if (typeof userData?.castShadow === "boolean") return userData.castShadow;
  return castsOnTier(shape, tier);
};

/** The depth material of a thin shadow: three.js's own, less the points the pattern leaves out. */
export const thinShadowMaterial = (cover: number): THREE.MeshDepthMaterial => {
  const m = new THREE.MeshDepthMaterial();
  m.name = `thin shadow ${cover}`;
  m.userData.cover = cover;
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "float thinBayer2( vec2 a ) { a = floor( a ); return fract( a.x / 2.0 + a.y * a.y * 0.75 ); }\nvoid main() {")
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>\n\tif ( thinBayer2( 0.5 * gl_FragCoord.xy ) * 0.25 + thinBayer2( gl_FragCoord.xy ) >= ${cover.toFixed(4)} ) discard;`,
      );
  };
  m.customProgramCacheKey = () => `table.thin-shadow.${cover.toFixed(4)}`;
  return m;
};

/**
 * A thin shadow is thrown by both sides of the glass. three.js draws a one-sided thing's back faces into the
 * lamp's shadow picture (WebGLShadowMap: front side in, back side drawn), which keeps a solid thing from
 * shading itself. For clear glass under a lamp overhead the back faces are the far wall and the underside,
 * and the underside lies on the felt: MEASURED on 7fd62bb6, the glasses' shades were crescents on the side
 * away from the lamp and the ashtray's glass threw none that showed. With both sides drawn the whole outline
 * throws the shade. The pattern is fixed to the shadow picture's points, so two layers of glass over a point
 * take no more light than one.
 */
const castsFromBothSides = (m: THREE.Material): void => {
  m.shadowSide = THREE.DoubleSide;
};

interface LoadedGlbProp {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
  group?: THREE.Group;
  /** Where `material` is made for one draw of a shape written twice (rough): the same material as three.js draws it, for a shape written once. */
  twoDraws?: THREE.Material;
}

interface LoadedTableAssets {
  tableScene: THREE.Group;
  props: Map<string, LoadedGlbProp>;
}

/**
 * A built model's solid (not see-through) material is drawn on its outer side only. The files mark every
 * material two-sided, so each hidden inner face was lit and shaded as well: MEASURED at 1280x720 in the
 * headless browser (software drawing), one still of `room.v1` took 2.2 to 2.3 s two-sided and 1.9 to 2.0 s
 * one-sided; of each still's 921,600 pixels, 7 to 35 changed in `table.top`, `room.v1`, `room.v2`, `room.v3`
 * and `table.player` (thin lines where an inner face used to show through a seam;
 * pipeline/look/bench/table_tools/NOTES.md).
 * Shadows are still cast by both sides, as before. Glass and whiskey stay as they were.
 */
const outerSideOnly = <M extends THREE.Material>(mat: M): M => {
  if (!mat.transparent) {
    mat.side = THREE.FrontSide;
    mat.shadowSide = THREE.DoubleSide;
  }
  return mat;
};

/**
 * How a clear glass thing is drawn in one drawing, with no second drawing of the room behind it
 * (`transmission` stays 0 on both tiers: MEASURED by the hands unit, 147 draws and 213,380 triangles for
 * one glass with it). Alpha blending alone gives a pale veil over what is behind. So, in the material's own
 * shader, read against V1's bottle, tumblers and ashtray:
 *  1. where the surface turns away from the eye (the two sides of a round wall, a shoulder, a neck) the glass
 *     covers more, by `edge`, and is dark there: V1's glass is outlined dark, not light;
 *  2. thin wall (little cover in the model's own picture) keeps `body` of its lit paint: a grey breath;
 *  3. thick glass (the base, the lip: more cover in the picture) is lit `thick` times its paint: the bright
 *     foot and the bright rim;
 *  4. just inside that dark edge runs a bright line (`streak`), lit by the light that falls there: with the lamp
 *     out it is as dark as the rest;
 *  4b. the lamp's glint keeps its full strength and covers what is behind it;
 *  5. painted parts (a label, a neck band: cover over 0.9) are left as they are.
 * The numbers are this unit's choices (pipeline/look/bench/table_tools/NOTES.md).
 */
interface GlassLook {
  /** How much of the thin wall's own lit paint is kept, 0 to 1. */
  body: number;
  /** The lit paint of thick glass (base, lip) as a multiple. */
  thick: number;
  /** The least cover of the clear wall, whatever the model's picture says: the glass's own colour over what is behind. */
  least: number;
  /** The glass's own colour, as a multiple of its paint: red, green, blue. */
  tint: readonly [number, number, number];
  /** The most cover the turning edge adds, 0 to 1. */
  edge: number;
  /** How fast the edge falls off toward the eye: the power on (1 - |normal . eye|). */
  edgePower: number;
  /** The edge's own light as a share of the light that falls on it (small: the edge is dark). */
  edgeLight: number;
  /** The bright line that runs just inside the dark edge, where a round wall gathers the lamp: its cover, 0 to 1. */
  streak: number;
  /**
   * How far the light on thick glass (the base, the lip, a painted point) is taken as the light on a level top,
   * 0 to 1: thick glass gathers the lamp from above and is lit on the side turned from it too (V1's tumbler: the
   * base toward the seat is its brightest part). 0 or left out: lit as its skin lies.
   */
  through?: number;
}
export const GLASS_LOOK: Readonly<Record<string, GlassLook>> = {
  glass: { body: 0.3, thick: 0.5, least: 0.06, tint: [1, 0.92, 0.84], edge: 0.85, edgePower: 3, edgeLight: 0.02, streak: 0.4, through: 0.75 },
  whiskey_bottle: { body: 0.3, thick: 0.7, least: 0.08, tint: [1, 0.93, 0.86], edge: 0.9, edgePower: 2, edgeLight: 0.015, streak: 0.45, through: 0.33 },
  ashtray: { body: 0.16, thick: 0.32, least: 0.18, tint: [0.85, 0.84, 0.8], edge: 0.8, edgePower: 2.5, edgeLight: 0.02, streak: 0.5 },
};
const glsl = (n: number): string => (Number.isInteger(n) ? `${n}.0` : `${n}`);
const vec3Of = (v: readonly number[]): string => `vec3( ${v.map(glsl).join(", ")} )`;
const asClearGlass = <M extends THREE.MeshStandardMaterial>(mat: M, kindName: string): M => {
  const look = GLASS_LOOK[kindName];
  if (!look) return mat;
  const through = look.through ?? 0;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec3 gSkin = normal;
        normal = normalize( mix( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), ${glsl(through)} * smoothstep( 0.14, 0.30, diffuseColor.a ) ) );`,
      )
      .replace(
      "#include <opaque_fragment>",
      `{
        float gClear = 1.0 - smoothstep( 0.80, 0.95, diffuseColor.a );
        float gA = mix( diffuseColor.a, max( diffuseColor.a, ${glsl(look.least)} ), gClear );
        float gTurn = 1.0 - abs( dot( gSkin, normalize( vViewPosition ) ) );
        float gEdge = pow( gTurn, ${glsl(look.edgePower)} ) * ${glsl(look.edge)} * gClear;
        float gThick = smoothstep( 0.14, 0.30, diffuseColor.a ) * gClear;
        vec3 gShine = max( outgoingLight - totalDiffuse - totalEmissiveRadiance, vec3( 0.0 ) );
        float gGlintCover = clamp( max( gShine.r, max( gShine.g, gShine.b ) ), 0.0, 1.0 ) * gClear;
        float gStreak = smoothstep( 0.40, 0.48, gTurn ) * ( 1.0 - smoothstep( 0.50, 0.58, gTurn ) ) * ${glsl(look.streak)} * gClear;
        float gUnder = ( 1.0 - gA ) * ( 1.0 - gEdge );
        float gCover = max( 1.0 - gUnder * ( 1.0 - gStreak ), gGlintCover );
        vec3 gOwn = totalDiffuse * mix( vec3( 1.0 ), ${vec3Of(look.tint)}, gClear );
        vec3 gPaint = gOwn * mix( 1.0, mix( ${glsl(look.body)}, ${glsl(look.thick)}, gThick ), gClear );
        vec3 gLight = gPaint * gA + gOwn * ${glsl(look.edgeLight)} * gEdge * ( 1.0 - gA ) + totalDiffuse * gStreak * gUnder + gShine + totalEmissiveRadiance;
        outgoingLight = gLight / max( gCover, 0.001 );
        diffuseColor.a = gCover;
      }
      #include <opaque_fragment>`,
    );
  };
  mat.customProgramCacheKey = () => `table/clear-glass-v7/${kindName}`;
  return mat;
};

/**
 * The whiskey in a glass or the bottle, read against V1: not one flat orange. Through the middle of the
 * column the eye looks through the most whiskey, so it is darkest there (`core`); toward the two sides it is
 * thinner and lighter (`side`); near the foot the thick glass gathers the lamp's light (`foot`); the level top
 * is lighter than the core, with a brighter line where it meets the wall (`top`, `line`). All of it is paint:
 * the lamp and the room's light fall on it as on any other thing, and with the lamp out it is dark.
 * The shape is the unit column of the props file: y from -0.5 to 0.5, radius 1.
 */
export const WHISKEY_LOOK = {
  /** Each is a multiple of the whiskey's own painted colour (the props file's picture), red, green, blue. */
  core: [0.3, 0.25, 0.025],
  side: [0.9, 1.0, 0.5],
  /** How far the light on the column's side is taken as the light on a level top, 0 to 1. */
  through: 0.8,
  foot: [1.25, 1.5, 0.9],
  /**
   * The whiskey's wall is lit amber, brighter toward the foot (the lead's B736, 2b): it glows most at the vessel's
   * inner floor and the glow falls off over `glowTall` metres up. V1's reads (155,96,36) just over the foot and
   * (102,56,22) in the middle of the wall. A glass's painted foot covers the lowest 6.5 mm over its inner floor
   * (pipeline/blender/table/prop_textures.py, FOOT_PAINT.topV), so the glow must reach higher than that to be seen.
   */
  glow: [1.4, 1.9, 0.12],
  glowTall: 0.03,
  /** Just under its top the wall is thin whiskey over the far wall's light, not a dark line: this much of the way to `side`, in the `underTall` metres under the top. */
  under: 0.6,
  underTall: 0.012,
  /**
   * The level top falls from pale to amber (the lead's B714, 2): pale and more see-through at its far edge
   * (`topFar`, `coverFar`), amber at the edge toward the eye (`top`); V1's reads (157,120,77) far and
   * (117,52,10) near. `line` is the line where it meets the wall.
   */
  top: [1.7, 2.1, 0.05],
  topFar: [2.5, 4.6, 2.0],
  coverFar: 0.6,
  line: [2.4, 3.2, 0.6],
  /** The bright bent streaks on the whiskey's top (the approved seat view's: gold on amber): how much brighter than the top, red, green, blue. */
  streak: [1.6, 1.0, 0.3],
  /** How much of the room's mirrored picture the whiskey keeps (the props file gives 1). */
  mirror: 0.1,
  /** How much of what is behind the whiskey it covers, through its middle and at its two sides. */
  coverCore: 0.95,
  coverSide: 0.8,
} as const;
/**
 * HOW THE WHISKEY IS FITTED TO ITS VESSEL (the lead's B598, 1: the whiskey reaches the walls, nothing floats).
 * The whiskey is one unit column for every glass and the bottle, one draw on both tiers. Its vertex program
 * gives each one the shape of its vessel: a glass's straight slope from foot to rim, the bottle's rounded
 * square with its narrowed heel. It is drawn `inset` inside the vessel's OUTER wall: a round wall of glass
 * shows what it holds out to its own outline, so a column drawn to the inner wall reads as a plug. The numbers
 * are the vessels' as pipeline/blender/table/build_props.py builds them (build_whiskey_glass,
 * build_whiskey_bottle); tests/table.built.test.ts holds this outline against the two models, both tiers.
 * Heights are over the vessel's foot, metres. `top` is where the wall stops running straight (a glass's lip, the
 * bottle's shoulder): the whiskey is drawn no higher, so a full bottle reads as filled to its shoulder.
 */
export const WHISKEY_FIT = {
  glass: { inset: 0.0006, bottom: 0.003, heel: 0.0035, heelScale: 1, floor: 0.0155, top: 0.0795, round: { footR: 0.0316, rimR: 0.039, footH: 0.0025, rimH: 0.083 } },
  whiskey_bottle: { inset: 0.0012, bottom: 0.002, heel: 0.008, heelScale: 0.9, floor: 0.012, top: 0.176, square: { half: 0.046 * 0.98, power: 3.3 } },
} as const;
export interface WhiskeyFit {
  /** The column's radius where the wall begins to run straight (for the bottle: its half width, across a flat side). */
  rad: number;
  /** How high over the vessel's foot the column begins. */
  bottom: number;
  /** A round vessel: how much of `rad` the radius gains for each metre of height. The bottle: minus the power of its rounded square. */
  shape: number;
  /** How high over the column's bottom the wall begins to run straight, and how much narrower the bottom is. */
  heel: number;
  heelScale: number;
  /** How high over the column's bottom the vessel's inner floor lies: under it the whiskey is seen through thick glass. */
  floor: number;
  /** The tallest the column is drawn: over it the wall turns in (a glass's lip, the bottle's shoulder). */
  most: number;
}
/** The fit of a vessel that stands upright or is carried on its own axis; `null` for a kind that holds none. */
export const whiskeyFitOf = (kindName: string): WhiskeyFit | null => {
  if (kindName === "glass") {
    const f = WHISKEY_FIT.glass;
    const slope = (f.round.rimR - f.round.footR) / (f.round.rimH - f.round.footH);
    const rad = f.round.footR + slope * (f.heel - f.round.footH) - f.inset;
    return { rad, bottom: f.bottom, shape: slope / rad, heel: f.heel - f.bottom, heelScale: f.heelScale, floor: f.floor - f.bottom, most: f.top - f.bottom };
  }
  if (kindName === "whiskey_bottle") {
    const f = WHISKEY_FIT.whiskey_bottle;
    return { rad: f.square.half - f.inset, bottom: f.bottom, shape: -f.square.power, heel: f.heel - f.bottom, heelScale: f.heelScale, floor: f.floor - f.bottom, most: f.top - f.bottom };
  }
  return null;
};
/**
 * The whiskey's outline as the vertex program draws it: how far from the vessel's axis its side is, `up`
 * metres over the column's bottom, toward `angle` (radians about the axis; a flat side of the bottle is at 0).
 * The same sum as the program's, in the same order.
 */
export const whiskeyOutline = (fit: WhiskeyFit, up: number, angle: number): number => {
  const power = -fit.shape;
  const turn = fit.shape < 0 ? 1 / (Math.abs(Math.cos(angle)) ** power + Math.abs(Math.sin(angle)) ** power) ** (1 / power) : 1;
  const at = (h: number): number => fit.rad * turn * (fit.shape < 0 ? 1 : 1 + fit.shape * (h - fit.heel));
  if (up >= fit.heel) return at(up);
  const foot = at(0) * fit.heelScale;
  return foot + ((at(fit.heel) - foot) * Math.max(0, up)) / fit.heel;
};
/** The name of the row each whiskey carries: [shape, heel, heelScale, floor] of its fit; all 0 for a plain column. */
export const WHISKEY_FIT_ATTR = "whiskeyFit";
const asWhiskey = <M extends THREE.MeshStandardMaterial>(mat: M): M => {
  const w = WHISKEY_LOOK;
  mat.envMapIntensity = w.mirror;
  mat.onBeforeCompile = (shader) => {
    const fitted = `
        vWhiskeyAt = position;
        vWhiskeyUp = normal.y;
        #ifdef USE_INSTANCING
          float wTall = length( instanceMatrix[ 1 ].xyz );
        #else
          float wTall = 1.0;
        #endif
        float wY = position.y;
        // The ring just over the foot is set where the vessel's wall begins to run straight.
        if ( ${WHISKEY_FIT_ATTR}.y > 0.0 && wY > -0.49 && wY < -0.4 ) wY = -0.5 + min( ${WHISKEY_FIT_ATTR}.y / wTall, 0.45 );
        float wOver = ( wY + 0.5 ) * wTall;
        float wWide = 1.0;
        if ( ${WHISKEY_FIT_ATTR}.x < 0.0 ) {
          float wPower = - ${WHISKEY_FIT_ATTR}.x;
          vec2 wTo = length( position.xz ) > 0.00001 ? abs( normalize( position.xz ) ) : vec2( 1.0, 0.0 );
          wWide = 1.0 / pow( pow( wTo.x, wPower ) + pow( wTo.y, wPower ), 1.0 / wPower );
        } else {
          wWide = 1.0 + ${WHISKEY_FIT_ATTR}.x * ( wOver - ${WHISKEY_FIT_ATTR}.y );
        }
        if ( position.y < -0.49 && ${WHISKEY_FIT_ATTR}.z > 0.0 ) wWide *= ${WHISKEY_FIT_ATTR}.z;
        transformed.y = wY;
        transformed.xz *= wWide;
        // The last is the turn of the streaks on its top: each vessel's own, by where it stands.
        #ifdef USE_INSTANCING
          float wTurn = dot( instanceMatrix[ 3 ].xz, vec2( 37.0, 23.0 ) );
        #else
          float wTurn = 0.0;
        #endif
        vWhiskeyOver = vec4( wOver, ${WHISKEY_FIT_ATTR}.w, wTall, wTurn );
        // How far over the column's middle line this point lies from the eye, in the column's radius: 1 at the far edge.
        #ifdef USE_INSTANCING
          mat4 wSet = modelViewMatrix * instanceMatrix;
        #else
          mat4 wSet = modelViewMatrix;
        #endif
        vWhiskeyFar = ( ( wSet * vec4( 0.0, transformed.y, 0.0, 1.0 ) ).z - ( wSet * vec4( transformed, 1.0 ) ).z ) / max( length( wSet[ 0 ].xyz ) * wWide, 0.00001 );`;
    const turned = `
        if ( ${WHISKEY_FIT_ATTR}.x < 0.0 && abs( normal.y ) < 0.5 && length( position.xz ) > 0.00001 ) {
          // The bottle's rounded square: its side faces the way that shape's own slope turns.
          vec2 wFace = pow( abs( normalize( position.xz ) ), vec2( - ${WHISKEY_FIT_ATTR}.x - 1.0 ) ) * sign( position.xz );
          objectNormal = normalize( vec3( wFace.x, objectNormal.y, wFace.y ) );
        }`;
    const declared = `#include <common>\nattribute vec4 ${WHISKEY_FIT_ATTR};\nvarying vec3 vWhiskeyAt;\nvarying float vWhiskeyUp;\nvarying vec4 vWhiskeyOver;\nvarying float vWhiskeyFar;`;
    const read = shader.vertexShader.includes("#include <begin_vertex>") && shader.vertexShader.includes("#include <beginnormal_vertex>");
    if (!read) throw new Error("table: three.js's vertex program is not as it was read (r185); the whiskey cannot be fitted to its vessel.");
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", declared)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>${turned}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>${fitted}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWhiskeyAt;\nvarying float vWhiskeyUp;\nvarying vec4 vWhiskeyOver;\nvarying float vWhiskeyFar;")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        // The whiskey is lit through, not on its skin: the lamp above lights the whole column, also the side
        // that is turned away from it. Its light is taken as on a level top (${glsl(w.through)} of the way to straight up).
        vec3 wSkin = normal;
        normal = normalize( mix( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), ${glsl(w.through)} ) );`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `{
          float wTop = smoothstep( 0.5, 0.9, vWhiskeyUp );
          float wDeep = smoothstep( 0.6, 0.95, abs( dot( wSkin, normalize( vViewPosition ) ) ) );
          // Under the vessel's inner floor the whiskey is seen through the thick foot; a plain column has none.
          float wFoot = vWhiskeyOver.y > 0.0 ? 1.0 - smoothstep( vWhiskeyOver.y - 0.003, vWhiskeyOver.y + 0.001, vWhiskeyOver.x ) : smoothstep( -0.2, -0.5, vWhiskeyAt.y );
          vec3 wWall = mix( ${vec3Of(w.side)}, ${vec3Of(w.core)}, wDeep );
          wWall = mix( wWall, ${vec3Of(w.foot)}, wFoot * 0.7 );
          float wGlow = vWhiskeyOver.y > 0.0 ? ( 1.0 - smoothstep( vWhiskeyOver.y + 0.001, vWhiskeyOver.y + ${glsl(w.glowTall)}, vWhiskeyOver.x ) ) * ( 1.0 - wFoot ) : 0.0;
          wWall = mix( wWall, ${vec3Of(w.glow)}, wGlow * 0.8 );
          float wUnder = 1.0 - smoothstep( 0.0, ${glsl(w.underTall)}, ( 0.5 - vWhiskeyAt.y ) * vWhiskeyOver.z );
          wWall = mix( wWall, ${vec3Of(w.side)}, wUnder * ${glsl(w.under)} * ( 1.0 - wFoot ) );
          float wFar = smoothstep( -0.7, 0.9, vWhiskeyFar );
          vec3 wLevel = mix( mix( ${vec3Of(w.top)}, ${vec3Of(w.topFar)}, wFar ), ${vec3Of(w.line)}, smoothstep( 0.84, 0.98, length( vWhiskeyAt.xz ) ) * 0.6 );
          // Three bent streaks of light on the top, turned by the vessel's own turn.
          vec2 wOn = mat2( cos( vWhiskeyOver.w ), sin( vWhiskeyOver.w ), - sin( vWhiskeyOver.w ), cos( vWhiskeyOver.w ) ) * vWhiskeyAt.xz;
          vec2 wA = wOn - vec2( 0.0, 0.9 );
          vec2 wB = wOn - vec2( -0.3, 0.6 );
          vec2 wC = wOn - vec2( 0.5, 0.2 );
          float wStreak = smoothstep( 0.085, 0.0, abs( length( wA ) - 0.75 ) ) * smoothstep( 0.6, 0.3, abs( atan( wA.x, - wA.y ) ) );
          wStreak += smoothstep( 0.065, 0.0, abs( length( wB ) - 0.9 ) ) * smoothstep( 0.35, 0.17, abs( atan( wB.x, - wB.y ) - 0.37 ) );
          wStreak += smoothstep( 0.055, 0.0, abs( length( wC ) - 0.45 ) ) * smoothstep( 0.5, 0.25, abs( atan( - wC.y, - wC.x ) + 0.54 ) );
          wLevel *= 1.0 + ${vec3Of(w.streak)} * min( wStreak, 1.0 );
          diffuseColor.rgb *= mix( wWall, wLevel, wTop );
          diffuseColor.a = mix( mix( ${glsl(w.coverSide)}, ${glsl(w.coverCore)}, wDeep ), mix( 0.92, ${glsl(w.coverFar)}, wFar ), wTop );
        }
        #include <emissivemap_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => "table/whiskey-v7";
  return mat;
};

/**
 * A SEE-THROUGH THING'S TWO SIDES IN ONE DRAW, ON THE ROUGH TIER (the lead's B1295 (2), Dec 5, 2026: the table's
 * draws back toward its share of the rough frame). three.js draws a see-through two-sided thing twice, its
 * back faces and then its front faces. MEASURED on the rough tier, 1280x720, hand.before-draw frame 33: the
 * glasses, the whiskey, the bottle and the ashtray's glass were 2 draws each, 8 of the table's 34.
 * Here the same faces go in the same order in one draw: the shape's corners and triangles are written
 * twice, the first copy marked 0 and the second 1 (ONE_DRAW_ATTR); the material is drawn in a single pass
 * (`forceSinglePass`) and its fragment program throws away the front faces of the first copy and the back
 * faces of the second. So the back faces are still all drawn before the front faces, each with the same
 * program and the same numbers as before; the triangles handed to the card are the same count as the two
 * draws handed it. The film tier keeps three.js's two draws (its thin shadows are cast from both sides).
 */
export const ONE_DRAW_ATTR = "tableOneDrawSide";
/** Is this material one three.js draws twice: see-through and two-sided, with no single pass asked. */
export const drawnTwice = (m: THREE.Material): boolean => m.visible && m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass;
/** The shape written twice for one draw: every corner and every triangle once marked 0, then once marked 1. */
export const bothSidesInOneShape = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const n = g.getAttribute("position").count;
  const out = new THREE.BufferGeometry();
  out.name = g.name;
  for (const [name, a] of Object.entries(g.attributes)) {
    const Kind = a.array.constructor as new (length: number) => THREE.TypedArray;
    const twice = new THREE.BufferAttribute(new Kind(n * a.itemSize * 2), a.itemSize, a.normalized);
    for (let i = 0; i < n; i++)
      for (let c = 0; c < a.itemSize; c++) {
        const v = a.getComponent(i, c);
        twice.setComponent(i, c, v);
        twice.setComponent(n + i, c, v);
      }
    out.setAttribute(name, twice);
  }
  const side = new Float32Array(n * 2);
  side.fill(1, n);
  out.setAttribute(ONE_DRAW_ATTR, new THREE.BufferAttribute(side, 1));
  const index = g.getIndex();
  const corners = index ? index.count : n;
  const order = n * 2 > 65535 ? new Uint32Array(corners * 2) : new Uint16Array(corners * 2);
  for (let i = 0; i < corners; i++) {
    const v = index ? index.getX(i) : i;
    order[i] = v;
    order[corners + i] = n + v;
  }
  out.setIndex(new THREE.BufferAttribute(order, 1));
  if (g.boundingBox) out.boundingBox = g.boundingBox.clone();
  if (g.boundingSphere) out.boundingSphere = g.boundingSphere.clone();
  Object.assign(out.userData, g.userData);
  return out;
};
/**
 * The material's program reads the mark: the first copy keeps its back faces, the second its front faces.
 *
 * AND THE LAMP'S SHADOW ON THE BACK FACES IS LOOKED UP AS three.js LOOKS IT UP IN ITS OWN BACK DRAW. In the two
 * draws the back faces have a program of their own (FLIP_SIDED): the corner's normal is turned over before it is
 * handed on, so the place the lamp's shadow is read at is pushed off the wall's inner side (the shadow's
 * `normalBias`). A two-sided program in one pass turns the normal over at each dot, for the light, and leaves the
 * shadow's place pushed off the outer side. MEASURED on the first writing of this (e8a3b8e7, which did not do
 * this), rough, 1280x720, lamp on: 634, 275 and 674 pixels of 921,600 differed in room.v1, v2 and v3, the
 * largest by 88 of 255, on the ashtray's and the glasses' walls; with the lamp out 102, the largest 4.
 * So the first copy's normal is turned over where the shadow's place is reckoned, and nowhere else.
 * (The light itself needs nothing: for its back draw three.js turns the normal picture's two sideways parts
 * over, WebGLMaterials `normalScale.negate()`, which is the same sum as the two-sided program's turning of the
 * tangent and the bitangent at each dot. Turning those as FLIP_SIDED does, tried in 87f08dd8, made 6,452 pixels
 * differ in room.v1 where 634 had.)
 */
export const bothSidesInOneDraw = <M extends THREE.Material>(mat: M): M => {
  const before = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey;
  mat.forceSinglePass = true;
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer);
    const put = (text: string, at: string, to: string): string => {
      const out = text.replace(at, to);
      if (out === text) throw new Error(`The table's one draw of a see-through thing: the program of "${mat.name}" has no "${at}" to write the mark's lines by.`);
      return out;
    };
    let vertex = put(shader.vertexShader, "void main() {", `attribute float ${ONE_DRAW_ATTR};\nvarying float vTableOneDrawSide;\nvoid main() {\n\tvTableOneDrawSide = ${ONE_DRAW_ATTR};`);
    vertex = put(vertex, "#include <shadowmap_vertex>", `if ( ${ONE_DRAW_ATTR} < 0.5 ) transformedNormal = - transformedNormal;\n\t#include <shadowmap_vertex>`);
    shader.vertexShader = vertex;
    shader.fragmentShader = put(shader.fragmentShader, "void main() {", "varying float vTableOneDrawSide;\nvoid main() {\n\tif ( ( vTableOneDrawSide < 0.5 ) == gl_FrontFacing ) discard;");
  };
  mat.customProgramCacheKey = () => `${key.call(mat)}/both-sides-in-one-draw-3`;
  return mat;
};
/** On the rough tier: the shape and the material of a see-through two-sided thing made for one draw; any other as given. */
const oneDrawOnRough = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], tier: Stage["tier"]): THREE.BufferGeometry => {
  if (tier !== "rough" || Array.isArray(material) || !drawnTwice(material) || geometry.groups.length > 0) return geometry;
  bothSidesInOneDraw(material);
  const twice = bothSidesInOneShape(geometry);
  geometry.dispose();
  return twice;
};

/** Configures a GLB prop material with the game's glass, whiskey, and card-atlas rules (M145 pt 3 & 4). */
const configurePropMaterial = (kindName: string, raw: THREE.Material): THREE.Material => {
  const mat = raw.clone();
  if (mat instanceof THREE.MeshStandardMaterial) {
    mat.emissive.setHex(0x000000);
    mat.emissiveIntensity = 0;
    mat.emissiveMap = null;
    if (CLEAR_GLASS_KINDS.has(kindName) && (kindName !== "ashtray" || raw.transparent)) {
      mat.transparent = true;
      mat.depthWrite = false;
      mat.side = THREE.DoubleSide;
      if ("transmission" in mat) (mat as THREE.MeshPhysicalMaterial).transmission = 0;
      asClearGlass(mat, kindName);
    } else if (kindName === "liquid") {
      mat.transparent = true;
      mat.depthWrite = true;
      asWhiskey(mat);
    } else if (kindName === "card") {
      if (mat.map) mat.map.anisotropy = 8;
      const atlasMat = forGlbCardAtlas(mat);
      mat.dispose();
      return outerSideOnly(atlasMat);
    } else if (kindName === "stack" || kindName === "roll") {
      if (mat.map) mat.map.anisotropy = 8;
    }
  }
  return outerSideOnly(mat);
};

// Neither scene has been cloned or attached yet. Release shared items once, never a live mount's.
const discardTableFiles = (table: THREE.Group, props: THREE.Group): void => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  for (const scene of [table, props]) scene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    geometries.add(obj.geometry);
    for (const m of [obj.material].flat()) materials.add(m);
  });
  for (const m of materials) collectMaterialTextures(m, textures);
  for (const g of geometries) if (!mounted?.geometries.has(g)) g.dispose();
  for (const m of materials) if (!mounted?.materials.has(m)) m.dispose();
  for (const t of textures) if (!mounted?.textures.has(t)) t.dispose();
};

// Three can resolve a GLB with a white material after an embedded image fails.
// Reject before replacing the current mount; failed start already offers Try again.
const checkTableAlbedo = (table: GLTF, props: GLTF): void => {
  const positive = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n > 0;
  for (const part of ["felt", "rail", "the-line"]) {
    const mesh = table.scene.getObjectByName("table" + part);
    // All parsed files have asset metadata. Scene-only fixtures supply just the shapes under test.
    if (!mesh && !table.asset) continue;
    const name = `table.${part}.mat`;
    const mat = mesh instanceof THREE.Mesh ? [mesh.material].flat().find((m) => m.name === name) : undefined;
    const image = mat instanceof THREE.MeshStandardMaterial ? mat.map?.image : null;
    if (image && typeof image === "object" && "width" in image && "height" in image && positive(image.width) && positive(image.height)) continue;
    discardTableFiles(table.scene, props.scene);
    throw new Error(`Missing or undecoded table albedo: ${name}`);
  }
};

/**
 * Loads the built table and loose-prop GLBs (`table.{film,rough}.glb` and `table_props.{film,rough}.glb`)
 * when running in a browser, and throws by name when either does not load. Returns null where there is no
 * browser (a test): no file is read there and nothing is drawn, and the plain shapes are made instead.
 */
const loadTableGlbs = async (tier: Stage["tier"]): Promise<LoadedTableAssets | null> => {
  if (typeof window === "undefined") return null;
  const set = tier === "film" ? "film" : "rough";
  const base = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/?$/, "/");
  const loader = new GLTFLoader();
  try {
    const [tableGltf, propsGltf] = await Promise.all([
      loadGlb(`${base}models/table/table.${set}.glb`, loader),
      loadGlb(`${base}models/table/table_props.${set}.glb`, loader),
    ]);
    checkTableAlbedo(tableGltf, propsGltf);
    tableGltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.name === "tablerailtape") liftTape(obj.geometry, TAPE_LIFT_M[set]);
        ensureBounds(obj.geometry);
        obj.castShadow = tableShapeCasts(obj.name, obj.userData, tier);
        obj.receiveShadow = true;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
            m.emissiveMap = null;
            if (m.map) m.map.anisotropy = 8;
            if (m.normalMap) m.normalMap.anisotropy = 8;
            outerSideOnly(m);
          }
        }
      }
    });
    const norm = (s: string) => s.replace(/\./g, "");
    const byName = new Map<string, THREE.Object3D>();
    for (const child of propsGltf.scene.children) byName.set(norm(child.name), child);
    propsGltf.scene.traverse((obj) => {
      if (obj.name && !byName.has(norm(obj.name))) byName.set(norm(obj.name), obj);
    });
    const props = new Map<string, LoadedGlbProp>();
    const keptTextures = new Set<THREE.Texture>();
    const trackKeptMat = (m: THREE.Material | THREE.Material[]) => {
      for (const item of Array.isArray(m) ? m : [m]) collectMaterialTextures(item, keptTextures);
    };
    for (const [kindName, glbName] of Object.entries(PROP_GLB_NAME)) {
      const node = byName.get(norm(glbName));
      if (!node) continue;
      if (node instanceof THREE.Mesh) {
        const cloned = node.geometry.clone();
        ensureBounds(cloned);
        const mat = Array.isArray(node.material)
          ? node.material.map((m) => configurePropMaterial(kindName, m))
          : configurePropMaterial(kindName, node.material);
        trackKeptMat(mat);
        // The rough tier: a see-through two-sided thing is one draw (B1295 2). The whiskey of a carried glass is a
        // shape of its own, written once each draw, and keeps the material as three.js draws it.
        const geom = oneDrawOnRough(cloned, mat, tier);
        const twoDraws = geom !== cloned && kindName === "liquid" ? configurePropMaterial(kindName, node.material as THREE.Material) : undefined;
        if (twoDraws) trackKeptMat(twoDraws);
        props.set(kindName, { geometry: geom, material: mat, twoDraws });
      } else {
        // Multi-material prop (e.g. beer_case: kraft carrier + 6 brown bottles; ashtray: glass + opaque ash/butts) kept as a Group.
        const grp = node.clone(true) as THREE.Group;
        grp.position.set(0, 0, 0);
        grp.rotation.set(0, 0, 0);
        grp.scale.set(1, 1, 1);
        grp.traverse((c) => {
          if (c instanceof THREE.Mesh) {
            c.geometry = c.geometry.clone();
            ensureBounds(c.geometry);
            const configured = Array.isArray(c.material)
              ? c.material.map((m) => configurePropMaterial(kindName, m))
              : configurePropMaterial(kindName, c.material);
            c.material = configured;
            trackKeptMat(configured);
            c.geometry = oneDrawOnRough(c.geometry, configured, tier);
            const isTransparent = Array.isArray(configured)
              ? configured.some((m) => m.transparent)
              : configured.transparent;
            c.castShadow = !isTransparent;
            // The ashtray's glass throws a thin shadow on the film tier (B442, 4); what lies in it casts as before.
            const cover = isTransparent ? thinShadowCover(kindName, tier) : undefined;
            if (cover !== undefined) {
              c.castShadow = true;
              for (const one of [configured].flat()) castsFromBothSides(one);
              c.customDepthMaterial = thinShadowMaterial(cover);
              trackKeptMat(c.customDepthMaterial);
            }
            c.receiveShadow = true;
            if (isTransparent) c.renderOrder = 2;
          }
        });
        props.set(kindName, { group: grp });
      }
    }
    // A LOOSE BILL IS ONE SHEET OF THE BANDED STACK'S OWN MODEL (Dec 15, 2026; the lead's B8030: "where the real
    // thing is in the game, take the call out so that the real thing is what loads"). The stack's model is in both
    // props files (node table.thing.banded-stack) and is what a stack draws; the kind `bill` is of the same part
    // and had no model, so its plain box was flagged as that part's stand-in on every page. It is drawn from the
    // stack's shape, pressed to the millimetre a sheet is drawn at, in the stack's own paper. NOT A BILL OF ITS
    // OWN: the band's print is on the sheet as it is on the stack. No thing of the kind `bill` is made anywhere
    // under src/ today (searched Dec 15, 2026: kinds.ts has the row, draw() keeps room for 64, nothing makes one),
    // so no player sees this sheet until something does.
    const stackProp = props.get("stack");
    if (stackProp?.geometry && stackProp.material && !props.has("bill")) {
      const sheet = stackProp.geometry.clone();
      sheet.scale(1, BILL_DRAWN_M / KINDS.stack.size[1], 1);
      ensureBounds(sheet);
      props.set("bill", { geometry: sheet, material: stackProp.material });
    }
    // Dispose temporary source geometries/materials (and any unreferenced textures) from propsGltf.scene.
    propsGltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          const unused = new Set<THREE.Texture>();
          collectMaterialTextures(m, unused);
          for (const tex of unused) if (!keptTextures.has(tex)) tex.dispose();
          m.dispose();
        }
      }
    });
    return { tableScene: tableGltf.scene, props };
  } catch (cause) {
    // Nothing ships with a stand-in (the lead's B441, 3): the plain shapes are not drawn in the table's place.
    throw new Error(
      `The table's models did not load (models/table/table.${set}.glb, models/table/table_props.${set}.glb): ${cause instanceof Error ? cause.message : String(cause)}. The table and the things on it are built parts; no stand-in is drawn for them.`,
    );
  }
};

/**
 * Builds the table and every loose thing it can show, and registers the function that moves them each frame.
 * Loads the built GLB files in the browser (`table.{film,rough}.glb`, `table_props.{film,rough}.glb`); a file
 * that does not load is an error. Where there is no browser (a test) the plain shapes are made, unflagged.
 */
export const buildTable = async (stage: Stage, ctx: Ctx): Promise<void> => {
  const glb = await loadTableGlbs(stage.tier);

  // Tear down any previous table mount before installing the new one so re-mounts never leak GPU resources.
  disposeTable();

  const root = new THREE.Group();
  root.name = "table";
  stage.root.add(root);

  const ownedGeometries = new Set<THREE.BufferGeometry>();
  const ownedMaterials = new Set<THREE.Material>();
  const ownedTextures = new Set<THREE.Texture>();
  const ownedInstancedMeshes = new Set<THREE.InstancedMesh>();

  const trackGeometry = <G extends THREE.BufferGeometry>(g: G): G => {
    ensureBounds(g);
    ownedGeometries.add(g);
    return g;
  };
  const trackMaterial = <M extends THREE.Material | THREE.Material[]>(m: M): M => {
    for (const item of Array.isArray(m) ? m : [m]) {
      ownedMaterials.add(item);
      collectMaterialTextures(item, ownedTextures);
    }
    return m;
  };
  const trackObject = (obj: THREE.Object3D): void => {
    obj.traverse((c) => {
      if (c instanceof THREE.InstancedMesh) ownedInstancedMeshes.add(c);
      if (c instanceof THREE.Mesh) {
        if (c.geometry) {
          ensureBounds(c.geometry);
          ownedGeometries.add(c.geometry);
        }
        if (c.material) trackMaterial(c.material);
      }
    });
  };

  /**
   * A plain unlit material of one colour, scoped to this mount so teardown disposes it cleanly
   * without leaving stale entries in a module-level cache.
   */
  const plains = new Map<string, THREE.MeshBasicMaterial>();
  const plain = (color: number, more: { side?: THREE.Side } = {}): THREE.MeshBasicMaterial => {
    const key = `${color}/${more.side ?? THREE.FrontSide}`;
    let m = plains.get(key);
    if (!m) {
      m = trackMaterial(new THREE.MeshBasicMaterial({ color, ...more }));
      plains.set(key, m);
    }
    return m;
  };

  if (glb) {
    root.add(glb.tableScene);
    trackObject(glb.tableScene);
    for (const prop of glb.props.values()) {
      if (prop.geometry) trackGeometry(prop.geometry);
      if (prop.material) trackMaterial(prop.material);
      if (prop.group) trackObject(prop.group);
    }
  } else {
    root.name = "table (plain shapes, no browser)";
    // ---- what does not move, where there is no browser (a test): plain shapes at the built parts' places, ----
    // ---- unflagged (BUILT_PARTS). In a browser this branch is never reached: loadTableGlbs throws.         ----
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(TABLE.radius, TABLE.radius, TABLE.feltY, 48), plain(COLOUR.wood));
    drum.position.y = TABLE.feltY / 2;
    root.add(drum);

    const felt = new THREE.Group();
    const feltTop = new THREE.Mesh(new THREE.CircleGeometry(TABLE.feltRadius, 64), plain(COLOUR.felt));
    feltTop.rotation.x = -Math.PI / 2;
    feltTop.position.y = TABLE.feltY + 0.0005;
    const potDisc = new THREE.Mesh(new THREE.CircleGeometry(LINE.potDiscRadius, 48), plain(COLOUR.potDisc));
    potDisc.rotation.x = -Math.PI / 2;
    potDisc.position.y = TABLE.feltY + 0.0008;
    felt.add(feltTop, potDisc);
    root.add(felt);

    const rail = new THREE.Mesh(new THREE.CylinderGeometry(TABLE.radius, TABLE.radius, TABLE.railRise, 64, 1, true), plain(COLOUR.rail, { side: THREE.DoubleSide }));
    rail.position.y = TABLE.feltY + TABLE.railRise / 2;
    const railTop = new THREE.Mesh(new THREE.RingGeometry(TABLE.feltRadius, TABLE.radius, 64), plain(COLOUR.rail));
    railTop.rotation.x = -Math.PI / 2;
    railTop.position.y = TABLE.feltY + TABLE.railRise;
    const railGroup = new THREE.Group();
    railGroup.add(rail, railTop);
    root.add(railGroup);

    // The line stitched on the felt: one arc for each seat, by the one rule (the ring of LINE.radius), drawn as
    // stitches. A seat's stitches never move apart, so they are one shape: 4 draws for the line, not 36.
    const line = new THREE.Group();
    const lineMaterial = plain(COLOUR.line, { side: THREE.DoubleSide });
    const STITCHES = 9;
    for (const name of SEAT_NAMES) {
      const f = SEATS[name].facing;
      const middle = Math.atan2(-f[0], -f[1]); // the room angle of the seat, from +z toward +x
      const span = (LINE.halfAngle * 2) / STITCHES;
      const stitches: THREE.BufferGeometry[] = [];
      for (let i = 0; i < STITCHES; i++) {
        const from = middle - LINE.halfAngle + span * (i + 0.12);
        stitches.push(arc(LINE.radius, 0.008, from, from + span * 0.76, TABLE.feltY + 0.0012));
      }
      const arcOfSeat = new THREE.Mesh(joined(stitches), lineMaterial);
      arcOfSeat.name = `the line before ${name}`;
      line.add(arcOfSeat);
    }
    root.add(line);

    const boxOf = (b: { x0: number; x1: number; z0: number; z1: number; top: number }, color: number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.top, b.z1 - b.z0), plain(color));
      mesh.position.set((b.x0 + b.x1) / 2, b.top / 2, (b.z0 + b.z1) / 2);
      root.add(mesh);
      return mesh;
    };
    boxOf(SIDE_TABLE, COLOUR.box).name = "side table";
    boxOf(CRATE, COLOUR.box).name = "side crate";

    const chairs = new THREE.Group();
    for (const name of SEAT_NAMES) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), plain(COLOUR.chair));
      seat.position.set(SEATS[name].at[0], SEAT_HEIGHT_M - 0.02, SEATS[name].at[1]);
      chairs.add(seat);
    }
    root.add(chairs);
  }

  // The dashed line of the seated reach is T's own drawing, not a thing in the room: shown only in a diagnostic view.
  const guides = new THREE.Group();
  guides.name = "reach line of picture T (a guide, not a part)";
  const dash = trackGeometry(new THREE.CircleGeometry(0.012, 8));
  const reachMaterial = plain(COLOUR.reach);
  for (const at of REACH_LINE) {
    const m = new THREE.Mesh(dash, reachMaterial);
    m.rotation.x = -Math.PI / 2;
    m.position.set(at[0], TABLE.feltY + TABLE.railRise + 0.002, at[1]);
    guides.add(m);
  }
  guides.visible = false;
  root.add(guides);
  trackObject(root);

  // ---- the loose things: one shape for each, made when first seen, set from the world on each draw ----
  const geometries = new Map<string, THREE.BufferGeometry>();
  const materials = new Map<string, THREE.Material | THREE.Material[]>();
  const geometryOf = (kindName: string): THREE.BufferGeometry => {
    let g = geometries.get(kindName);
    if (!g) {
      const loaded = glb?.props.get(kindName);
      if (loaded?.geometry) {
        g = loaded.geometry;
      } else {
        const kind = kindOf(kindName);
        // A sheet thinner than a millimetre is drawn a millimetre thick, so it does not flicker against the felt.
        const tall = Math.max(kind.size[1], 0.001);
        g = kind.shape === "disc" ? new THREE.CylinderGeometry(kind.size[0] / 2, kind.size[0] / 2, tall, 20) : kindName === "card" ? cardBox(kind.size[0], tall, kind.size[2]) : new THREE.BoxGeometry(kind.size[0], tall, kind.size[2]);
      }
      trackGeometry(g);
      geometries.set(kindName, g);
    }
    return g;
  };
  const cardFaceMap = glb ? null : cardFaceAtlasTexture(stage.tier);
  if (cardFaceMap) ownedTextures.add(cardFaceMap);
  const materialOf = (kindName: string): THREE.Material | THREE.Material[] => {
    let m = materials.get(kindName);
    if (!m) {
      const loaded = glb?.props.get(kindName);
      if (loaded?.material) {
        m = loaded.material;
      } else if (glb || kindName === "ranking_card") {
        // Lit matte material (zero emissive) for table-owned cards/props without a GLB mesh (e.g. house_card, ranking_card)
        // so they darken naturally under ?lamp=0 alongside felt, bills, and whiskey. The ranking card's box is this
        // lit paper with or without the table's files: it is a built part and draws no plain shape anywhere.
        m = new THREE.MeshStandardMaterial({
          color: KINDS[kindName].colour,
          roughness: 0.88,
          metalness: 0.0,
          emissive: 0x000000,
          emissiveIntensity: 0,
        });
        // The rough tier: the ranking card's box is drawn in its face's draw (`rankingFaceGeometry`, B1295 2), so
        // the box's own material draws nothing there. The box stays in the scene: it is what the face hangs on.
        if (kindName === "ranking_card" && stage.tier === "rough") m.visible = false;
      } else {
        // A card's face is its own +y side (cards.ts, faceOf). The list is in the order of CARD_MATERIALS: the edges, the face, the back.
        // All 52 distinct card faces share one 13x4 atlas and sample their cell via per-instance cardUvOffset (1 draw call).
        m = kindName === "card" ? [plain(COLOUR.cardEdge), new THREE.MeshBasicMaterial({ map: cardFaceMap! }), plain(COLOUR.cardBack)] : plain(KINDS[kindName].colour);
      }
      trackMaterial(m);
      materials.set(kindName, m);
    }
    return m;
  };
  const shapes = new Map<string, THREE.Object3D>();
  const loadedLiquid = glb?.props.get("liquid");
  const liquidGeometry = trackGeometry(loadedLiquid?.geometry ?? new THREE.CylinderGeometry(1, 1, 1, 20));
  const liquidMaterial = trackMaterial(
    (loadedLiquid?.material as THREE.Material | undefined) ??
      (glb
        ? new THREE.MeshStandardMaterial({
            color: COLOUR.liquid,
            roughness: 0.15,
            metalness: 0.0,
            transparent: true,
            opacity: 0.72,
            emissive: 0x000000,
            emissiveIntensity: 0,
          })
        : plain(COLOUR.liquid)),
  );
  /**
   * The things of one kind share a shape and never differ but in where they are: they are drawn together,
   * one draw for a kind, each at its own place (src/core/instances.ts). A kind is made at its first thing,
   * with room for as many as the world holds of it.
   */
  /**
   * A shape made here, not taken from the props file. Of a part that is not built yet it is that part's
   * stand-in and is flagged. Of a built part (BUILT_PARTS) it carries no flag, and with the table's files
   * loaded it may not be made at all: the props file has no model for it, which is an error by name. Only
   * the ranking card and the house card are made here by design (lit paper; the words' picture on the one, the
   * shop's printed face over the other). With no file loaded
   * there is no browser (loadTableGlbs), and the plain shape is for a test to read.
   */
  const flagOrFail = (shape: THREE.Object3D, part: string, what: string): void => {
    if (BUILT_PARTS.has(part)) {
      if (glb && part !== "table.words.ranking-card" && part !== "shop.house-card")
        throw new Error(`The table's props file has no model for ${what} (part ${part}). It is a built part; no stand-in is drawn for it.`);
      return;
    }
    const flag = FLAG[part];
    if (!flag) throw new Error(`${what} has no stand-in flag for its part ${part}, and the part is not among the built ones.`);
    flag(stage, shape);
  };
  const many = new Map<string, Instances>();
  const manyOf = (name: string, kindName: string, room: () => number, geometry: () => THREE.BufferGeometry, material: () => THREE.Material | THREE.Material[], part: string): Instances => {
    let m = many.get(name);
    if (!m) {
      // Before any shape is made: a part whose model the shop has built gets none here.
      if (SHOP_DRAWS.has(part)) FLAG[part](stage, root);
      const given = material();
      const isGlbProp = Boolean(glb?.props.has(kindName));
      const isLit = isGlbProp || Boolean(glb);
      const mat = isLit
        ? given
        : Array.isArray(given)
          ? given.map((item, idx) => {
              if (name === "every card" && idx === 1) {
                const inst = forInstances(item);
                const face = forCardFaces(inst);
                inst.dispose();
                return face;
              }
              return forInstances(item);
            })
          : forInstances(given);
      trackMaterial(mat);
      const geom = trackGeometry(geometry());
      const initialRoom = Math.max(1, room());
      if (name === "every card") {
        const uvAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(52, initialRoom) * 2), 2);
        uvAttr.setUsage(THREE.DynamicDrawUsage);
        geom.setAttribute(CARD_UV_OFFSET_ATTR, uvAttr);
        const heldAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(52, initialRoom)), 1);
        heldAttr.setUsage(THREE.DynamicDrawUsage);
        geom.setAttribute(CARD_HELD_SEAT_ATTR, heldAttr);
        const frontAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(52, initialRoom) * 4), 4);
        frontAttr.setUsage(THREE.DynamicDrawUsage);
        geom.setAttribute(CARD_FRONT_ATTR, frontAttr);
      }
      m = instancesOf({ name, geometry: geom, material: mat, room: initialRoom, scene: stage.scene });
      ownedInstancedMeshes.add(m.mesh);
      // Shadows and transparency draw order for lit props (M145 pt 4).
      if (isLit) {
        if (kindName === "liquid") {
          m.mesh.renderOrder = 1;
          m.mesh.castShadow = false;
          m.mesh.receiveShadow = true;
        } else if (CLEAR_GLASS_KINDS.has(kindName)) {
          m.mesh.renderOrder = 2;
          // A glass and the bottle throw a thin shadow on the felt on the film tier (B442, 4): one more draw each
          // in the lamp's shadow pass there. On the rough tier they cast none.
          const cover = thinShadowCover(kindName, stage.tier);
          m.mesh.castShadow = cover !== undefined;
          if (cover !== undefined) {
            m.mesh.customDepthMaterial = trackMaterial(thinShadowMaterial(cover));
            for (const one of [mat].flat()) castsFromBothSides(one);
          }
          m.mesh.receiveShadow = true;
        } else {
          m.mesh.castShadow = castsOnTier(name, stage.tier);
          m.mesh.receiveShadow = true;
        }
      }
      // Which thing each row is, this frame: the picture's own record of what it drew where.
      m.mesh.userData.rows = [] as string[];
      m.mesh.userData.place = m.place;
      if (name === "every card") {
        m.mesh.userData.cardIndices = [] as number[];
        m.mesh.userData.cardHeldSeats = [] as number[];
        m.mesh.userData.cardFronts = [] as (readonly number[])[];
      }
      root.add(m.mesh);
      if (!isGlbProp) flagOrFail(m.mesh, part, name);
      many.set(name, m);
    }
    return m;
  };
  /** The name of the one shape that draws every thing of a kind. */
  const kindShape = (kindName: string): string => `every ${kindName}`;
  /** A kind drawn individually (ranking card with its own face, or multi-material GLB group like beer_case). */
  const isAlone = (kindName: string): boolean => kindName === "ranking_card" || Boolean(glb?.props.get(kindName)?.group);
  const shapeOf = (t: Thing): THREE.Object3D => {
    let obj = shapes.get(t.id);
    if (!obj) {
      if (SHOP_DRAWS.has(kindOf(t.kind).part)) FLAG[kindOf(t.kind).part](stage, root);
      const grp = glb?.props.get(t.kind)?.group;
      if (grp) {
        obj = cloneGroupZeroAlloc(grp);
        obj.name = t.id;
        root.add(obj);
      } else {
        const mesh = new THREE.Mesh(geometryOf(t.kind), materialOf(t.kind));
        mesh.name = t.id;
        if (glb) {
          mesh.castShadow = castsOnTier(t.kind, stage.tier);
          mesh.receiveShadow = true;
        }
        root.add(mesh);
        flagOrFail(mesh, kindOf(t.kind).part, t.kind);
        if (t.kind === "ranking_card") mesh.add(rankingFace());
        obj = mesh;
      }
      shapes.set(t.id, obj);
    }
    return obj;
  };
  /**
   * The ranking card's face (the page's own picture, src/ui/words3d.ts) on the card's upper side: the whole
   * picture, unstretched, as large as the card's box lets it be, its top away from whoever it lies before.
   * The box is the size of a card that fits the spot on the felt (layout.ts), which is smaller than the
   * size the picture is read at (`widthM` by `heightM`): `RANKING_FACE.readAt` says how much smaller.
   * It fills the entire card outline (no extra margin bands or jutting corners), is lit by the room (zero
   * self-light), and has a subtle 3D dog-ear bend at the lower-right corner (the words unit, 1b8f9ae1).
   * Pre-built once during buildTable so draw() performs zero GPU allocations (the table unit).
   */
  const rankingTex = rankingCardTexture(stage.tier, ctx.config);
  ownedTextures.add(rankingTex.texture);
  const rankingBox = kindOf("ranking_card").size;
  /** How far over the middle of the card's box its face lies. */
  const rankingFaceLift = Math.max(rankingBox[1], 0.0008) / 2 + 0.0002;
  /**
   * THE RANKING CARD AS ONE DRAW ON THE ROUGH TIER (the lead's B1295 (2), Dec 5, 2026). The card was two
   * draws, its box (12 triangles, lit paper) and its face over it (8). Here the box's 12 triangles are written
   * into the face's shape, behind the face's own, where the box is (the same box `geometryOf` makes, in the
   * face's own frame), and the box's own material draws nothing on this tier. The box's corners all read ONE
   * dot of the face's picture: the dot of its middle row that is nearest the box's colour, so the box's sides,
   * its underside and what shows under the lifted corner stay paper of about that colour (how near is said
   * in `userData.boxDot`). 20 triangles as before, in one draw.
   */
  const boxUnderFace = (face: THREE.BufferGeometry, picture: THREE.DataTexture): void => {
    const box = new THREE.BoxGeometry(rankingBox[0], Math.max(rankingBox[1], 0.001), rankingBox[2]);
    const { data, width, height } = picture.image as { data: Uint8ClampedArray; width: number; height: number };
    const hex = KINDS.ranking_card.colour;
    const want = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
    const row = Math.floor(height / 2);
    let best = 0;
    let bestOff = Infinity;
    for (let x = 0; x < width; x++) {
      const at = (row * width + x) * 4;
      const off = Math.abs(data[at] - want[0]) + Math.abs(data[at + 1] - want[1]) + Math.abs(data[at + 2] - want[2]);
      if (off < bestOff) {
        bestOff = off;
        best = x;
      }
    }
    const dot: [number, number] = [(best + 0.5) / width, (row + 0.5) / height];
    const fp = face.getAttribute("position");
    const fn = face.getAttribute("normal");
    const fu = face.getAttribute("uv");
    const bp = box.getAttribute("position");
    const bn = box.getAttribute("normal");
    const n = fp.count;
    const total = n + bp.count;
    const position = new Float32Array(total * 3);
    const normal = new Float32Array(total * 3);
    const uv = new Float32Array(total * 2);
    position.set(fp.array as Float32Array);
    normal.set(fn.array as Float32Array);
    uv.set(fu.array as Float32Array);
    // The face is turned a quarter about x and lifted over the box's middle: box (x, y, z) is face (x, -z, y - lift).
    for (let i = 0; i < bp.count; i++) {
      position.set([bp.getX(i), -bp.getZ(i), bp.getY(i) - rankingFaceLift], (n + i) * 3);
      normal.set([bn.getX(i), -bn.getZ(i), bn.getY(i)], (n + i) * 3);
      uv.set(dot, (n + i) * 2);
    }
    const order: number[] = Array.from(face.getIndex()!.array);
    const bi = box.getIndex()!;
    for (let i = 0; i < bi.count; i++) order.push(n + bi.getX(i));
    face.setAttribute("position", new THREE.BufferAttribute(position, 3));
    face.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
    face.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    face.setIndex(order);
    face.userData.boxDot = { uv: dot, offOf255: bestOff / 3, faceTriangles: face.getIndex()!.count / 3 - bi.count / 3, boxTriangles: bi.count / 3 };
    face.computeBoundingBox();
    face.computeBoundingSphere();
    box.dispose();
  };
  const rankingShrink = Math.min(rankingBox[0] / rankingTex.widthM, rankingBox[2] / rankingTex.heightM);
  const rankingFaceMaterial = trackMaterial(
    new THREE.MeshStandardMaterial({
      map: rankingTex.texture,
      color: 0xffffff,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.86,
      metalness: 0.0,
      // One side only (the lead's B881, Dec 5, 2026): the card's box is under it, and under the lifted corner a
      // low eye would read the face's back with its words mirrored.
      side: THREE.FrontSide,
    }),
  );
  const rankingFaceGeometry = trackGeometry(
    (() => {
      const pw = rankingTex.widthM * rankingShrink;
      const ph = rankingTex.heightM * rankingShrink;
      // The words unit (6c47a435, B431 4): the rough tier's face is 2 by 2 (8 triangles, the mark is 16); the film tier keeps the 8 by 10 dog-ear mesh.
      const geo = new THREE.PlaneGeometry(pw, ph, stage.tier === "rough" ? 2 : 8, stage.tier === "rough" ? 2 : 10);
      // Subtle physical dog-ear lift on the lower-right corner (+x, -y in PlaneGeometry before -PI/2 X rotation).
      const pos = geo.getAttribute("position");
      const hw = pw / 2;
      const hh = ph / 2;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const fromRight = hw - vx;
        const fromBottom = hh + vy;
        const d = fromRight + fromBottom;
        if (d < 0.022) {
          const lift = ((0.022 - d) / 0.022) ** 2 * 0.0045;
          pos.setZ(i, lift);
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      if (stage.tier === "rough") boxUnderFace(geo, rankingTex.texture);
      return geo;
    })(),
  );
  const rankingFace = (): THREE.Mesh => {
    const face = new THREE.Mesh(rankingFaceGeometry, rankingFaceMaterial);
    face.name = "ranking_card face";
    face.rotation.x = -Math.PI / 2;
    face.position.y = rankingFaceLift;
    // The join: the words unit set castShadow here; the table's test (tests/table.pbr-and-budget.test.ts) holds
    // that the face casts none, since the card's box under it casts the shadow. The table's rule is kept.
    face.castShadow = false;
    face.receiveShadow = true;
    face.userData.readAt = { widthM: rankingTex.widthM, heightM: rankingTex.heightM, shrink: rankingShrink };
    return face;
  };

  // Pre-allocate all prop geometries, materials, and instanced meshes during buildTable so draw()
  // performs zero per-tick BufferGeometry / Material / Texture / InstancedBufferAttribute allocations.
  for (const [kindName, kind] of Object.entries(KINDS)) {
    // Nothing is made for a kind the shop draws.
    if (SHOP_DRAWS.has(kind.part)) continue;
    if (isAlone(kindName)) {
      if (!glb?.props.get(kindName)?.group) {
        geometryOf(kindName);
        materialOf(kindName);
      }
    } else {
      const inst = manyOf(
        kindShape(kindName),
        kindName,
        () => defaultRoomFor(kindName),
        () => geometryOf(kindName),
        () => materialOf(kindName),
        kind.part,
      );
      inst.mesh.visible = false;
    }
  }
  const beer = glb?.props.get("beer_bottle");
  const openBeer = beer?.geometry && beer.material && !Array.isArray(beer.material)
    ? manyOf("every open beer_bottle", "beer_bottle", () => defaultRoomFor("beer_bottle"),
        () => uncappedBeer(beer.geometry!), () => {
          const material = (beer.material as THREE.Material).clone();
          material.vertexColors = true;
          return material;
        }, KINDS.beer_bottle.part)
    : null;
  if (openBeer) openBeer.mesh.visible = false;
  const bowls = many.get(kindShape("peanut_bowl"))!.mesh;
  const vessel = stage.tier === "film" ? 319 : 209;
  const nut = stage.tier === "film" ? 91 : 63;
  const shells = (bowls.geometry.getAttribute("position").count - vessel) / nut;
  // No browser or a plain test shape: the shop retains its own model.
  const sharedBowls = Boolean(glb) && Number.isInteger(shells) && shells > 0;
  const bowlRows = (size: number) => new THREE.InstancedBufferAttribute(new Float32Array(size), 1).setUsage(THREE.DynamicDrawUsage);
  let bowlCuts: THREE.InstancedBufferAttribute | undefined;
  if (sharedBowls) {
    bowlCuts = bowlRows(bowls.instanceMatrix.count);
    bowls.geometry.setAttribute("bowlVertexCount", bowlCuts);
    for (const mat of [bowls.material].flat()) cutBowl(mat);
    bowls.customDepthMaterial = trackMaterial(cutBowl(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })));
    bowls.customDistanceMaterial = trackMaterial(cutBowl(new THREE.MeshDistanceMaterial()));
  }
  const putBowl = (row: number, t: Thing): void => {
    if (!bowlCuts) return;
    if (row >= bowlCuts.count) {
      const grown = bowlRows(bowls.instanceMatrix.count);
      grown.array.set(bowlCuts.array);
      bowls.geometry.setAttribute("bowlVertexCount", bowlCuts = grown);
    }
    const cut = vessel + nut * Math.max(0, Math.min(shells, peanutsLeft(t, ctx.config.shop.peanutsPerBowl)));
    if (bowlCuts.getX(row) === cut) return;
    bowlCuts.setX(row, cut);
    bowlCuts.needsUpdate = true;
  };
  const liquidInstances = manyOf(
    "every liquid",
    "liquid",
    () => defaultRoomFor("liquid"),
    () => liquidGeometry,
    () => liquidMaterial,
    "table.thing.liquid",
  );
  liquidInstances.mesh.visible = false;
  /** Writes one whiskey's fit into its row (WHISKEY_FIT_ATTR); `null` is a plain column. */
  const putWhiskeyFit = (row: number, fit: WhiskeyFit | null): void => {
    const geometry = liquidInstances.mesh.geometry;
    let rows = geometry.getAttribute(WHISKEY_FIT_ATTR) as THREE.InstancedBufferAttribute | undefined;
    if (!rows || row >= rows.count) {
      const grown = new Float32Array(Math.max(row + 1, (rows?.count ?? 8) * 2) * 4);
      if (rows) grown.set(rows.array as Float32Array);
      rows = new THREE.InstancedBufferAttribute(grown, 4);
      rows.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(WHISKEY_FIT_ATTR, rows);
    }
    rows.setXYZW(row, fit ? fit.shape : 0, fit ? fit.heel : 0, fit ? fit.heelScale : 0, fit ? fit.floor : 0);
    sendIfChanged(rows);
  };
  putWhiskeyFit(0, null);
  // The whiskey of the glasses the men carry (B651, 3): the inside of each glass cut by a level plane, so its top
  // stays level in the room while the glass tilts (level.ts). One mesh for the three men's, shown only while one
  // is carried; the corners are written each draw. The material is the table's liquid's own.
  const CARRIED_GLASSES = 3;
  const carriedRoom = levelLiquidRoom();
  const carriedGeometry = new THREE.BufferGeometry();
  carriedGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CARRIED_GLASSES * carriedRoom * 3), 3).setUsage(THREE.DynamicDrawUsage));
  carriedGeometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(CARRIED_GLASSES * carriedRoom * 3), 3).setUsage(THREE.DynamicDrawUsage));
  carriedGeometry.setDrawRange(0, 0);
  // Its corners move every draw, so its bounds are the room over the table (2.5 m around a point 1 m over the
  // floor's middle), set once: every place a man can carry a glass to is inside, and so is the unwritten corner.
  carriedGeometry.boundingBox = new THREE.Box3(new THREE.Vector3(-2.5, -1.5, -2.5), new THREE.Vector3(2.5, 3.5, 2.5));
  carriedGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.5);
  trackGeometry(carriedGeometry);
  // On the rough tier the table's liquid is made for a shape written twice (one draw, B1295 2); this shape is
  // written once each draw, so it takes the same material as three.js draws it, back faces and then front faces.
  const carriedMaterial = loadedLiquid?.twoDraws ? trackMaterial(loadedLiquid.twoDraws) : liquidMaterial;
  const carriedLiquid = new THREE.Mesh(carriedGeometry, carriedMaterial);
  carriedLiquid.name = "carried liquid";
  carriedLiquid.visible = false;
  carriedLiquid.frustumCulled = false;
  carriedLiquid.castShadow = false;
  carriedLiquid.receiveShadow = Boolean(glb);
  carriedLiquid.renderOrder = liquidInstances.mesh.renderOrder;
  carriedLiquid.userData.rows = [] as string[];
  carriedLiquid.userData.levels = [] as { topY: number; nominalTopY: number; rimLowY: number; crossesRim: boolean; tilt: number; middle: [number, number, number]; first: number; corners: number }[];
  root.add(carriedLiquid);
  if (!glb?.props.has("liquid")) flagOrFail(carriedLiquid, "table.thing.liquid", "the whiskey of a carried glass");
  // Hinged open/shut lighter lid driven by data.open === true (lighterdraw.ts; B8141).
  const lighterDraw = makeLighterDraw(geometryOf("lighter"), materialOf("lighter"), {
    castShadow: true,
    receiveShadow: Boolean(glb),
  });
  root.add(lighterDraw.group);
  // Deterministic broken glass / whiskey / beer smash clusters driven by data.broken === true (brokendraw.ts; B8141 / B8163).
  const brokenDraw = makeBrokenDraw({ receiveShadow: Boolean(glb), plain: !glb });
  root.add(brokenDraw.group);
  // A stream that pours, what runs over a full glass and the wet places (pourdraw.ts; the lead's B8072): the liquid's own material.
  const poured = makePourDraw(carriedMaterial);
  trackGeometry(poured.mesh.geometry);
  poured.mesh.receiveShadow = Boolean(glb);
  poured.mesh.renderOrder = liquidInstances.mesh.renderOrder;
  root.add(poured.mesh);
  if (!glb?.props.has("liquid")) flagOrFail(poured.mesh, "table.thing.liquid", "the whiskey that pours and lies wet");
  let carriedCorners = 0;
  // B886 and B967 (farcast.ts), on the rough tier only and on unless asked off: one caster for what never moves,
  // and kinds that cast no shadow while they lie at rest.
  // The caster hangs beside the table's group, not in it: it is no shape of the table (no draw of the main pass,
  // no picture, on no film tier), and it casts only while the table's group is shown.
  const farOn = stage.tier === "rough" && Boolean(glb);
  const oneCaster =
    farOn && FAR.oneCaster && glb
      ? makeOneCaster(
          stage.root,
          [glb.tableScene, ...[...FAR.stillKinds].map((k) => glb.props.get(k)?.group).filter((g): g is THREE.Group => Boolean(g))],
          root,
          // Room for the kinds drawn in instances that cast through it at rest (B1295 (2), step b): as many of each
          // as its shape has room for from the start.
          [...FAR.restInCaster].flatMap((k) => {
            const geometry = glb.props.get(k)?.geometry;
            return geometry ? [{ geometry, room: defaultRoomFor(k) }] : [];
          }),
        )
      : null;
  if (oneCaster) {
    trackGeometry(oneCaster.mesh.geometry);
    trackMaterial(oneCaster.mesh.material);
  }
  const casterMembers: THREE.Object3D[] = [];
  const shapesUp = new Set<string>();
  /** The shapes drawn in instances from which a thing not at rest is drawn this frame. */
  const shapesAwake = new Set<string>();

  const MAX_DRAW_COORD = 1e4;
  const drawPos: [number, number, number] = [0, 0, 0];
  const drawQuat: [number, number, number, number] = [0, 0, 0, 1];
  const liquidPos: [number, number, number] = [0, 0, 0];
  const liquidScale: [number, number, number] = [1, 1, 1];

  /** The cards held in a hand this frame (kept and written over, frame after frame), and how many of them are this frame's. */
  const heldCards: { row: number; code: number; p: [number, number, number]; q: [number, number, number, number]; front: [number, number, number, number] }[] = [];
  let heldCardsN = 0;
  const cardFrontTry: [number, number, number, number] = [0, 0, 0, 0];
  const NO_CARD_IN_FRONT: readonly number[] = [0, 0, 0, 0];
  /** A card whose middle is this far from another's or farther lays no shade on it (the cards are 109 mm corner to corner). */
  const CARD_FRONT_REACH_M = 0.11;
  const sanitizeDrawPos = (p: unknown): [number, number, number] => {
    if (!Array.isArray(p) || p.length < 3) {
      drawPos[0] = 0; drawPos[1] = 0; drawPos[2] = 0;
      return drawPos;
    }
    for (let i = 0; i < 3; i++) {
      const v = p[i];
      drawPos[i] = Number.isFinite(v) ? Math.max(-MAX_DRAW_COORD, Math.min(MAX_DRAW_COORD, v)) : 0;
    }
    return drawPos;
  };
  const sanitizeDrawQuat = (q: unknown): [number, number, number, number] => {
    if (!Array.isArray(q) || q.length < 4) {
      drawQuat[0] = 0; drawQuat[1] = 0; drawQuat[2] = 0; drawQuat[3] = 1;
      return drawQuat;
    }
    const q0 = q[0], q1 = q[1], q2 = q[2], q3 = q[3];
    if (!Number.isFinite(q0) || !Number.isFinite(q1) || !Number.isFinite(q2) || !Number.isFinite(q3)) {
      drawQuat[0] = 0; drawQuat[1] = 0; drawQuat[2] = 0; drawQuat[3] = 1;
      return drawQuat;
    }
    const n = hyp4(q0, q1, q2, q3);
    if (!Number.isFinite(n) || n < 1e-12) {
      drawQuat[0] = 0; drawQuat[1] = 0; drawQuat[2] = 0; drawQuat[3] = 1;
      return drawQuat;
    }
    if (Math.abs(n - 1) <= 1e-6) {
      drawQuat[0] = q0;
      drawQuat[1] = q1;
      drawQuat[2] = q2;
      drawQuat[3] = q3;
      return drawQuat;
    }
    drawQuat[0] = q0 / n;
    drawQuat[1] = q1 / n;
    drawQuat[2] = q2 / n;
    drawQuat[3] = q3 / n;
    return drawQuat;
  };

  let disposed = false;

  const _holdL = new THREE.Vector3();
  const _holdLQ = new THREE.Quaternion();
  const _rootQ = new THREE.Quaternion();
  const readHoldLPose = (holdNode: THREE.Object3D): Pose => {
    root.updateMatrixWorld(true);
    holdNode.getWorldPosition(_holdL);
    root.worldToLocal(_holdL);
    holdNode.getWorldQuaternion(_holdLQ);
    root.getWorldQuaternion(_rootQ).invert();
    _holdLQ.premultiply(_rootQ);
    return { p: [_holdL.x, _holdL.y, _holdL.z], q: [_holdLQ.x, _holdLQ.y, _holdLQ.z, _holdLQ.w] };
  };
  // A gift was already visible before the catch. Its kept stamps survive the
  // transfer, so require this very path, still waiting at its owner's palm.
  const palms = { Sal: holdPointOf("Sal"), Donnie: holdPointOf("Donnie"), Vince: holdPointOf("Vince") };
  const caughtStack = (world: Readonly<World>, t: Thing, tick: number): boolean => {
    const { owner, data: d } = t;
    if ((owner !== "Sal" && owner !== "Vince" && owner !== "Donnie") || d.keptBy !== owner ||
        d.spot !== "pile" || d.path !== true || d.mvSeat != null || d.mvKind != null ||
        t.heldBy !== null || world.hands.left.holds === t.id || world.hands.right.holds === t.id) return false;
    // A world numbered N records step N-1. pathAt still holds on pathT0.
    const since = d.keptTick, leaves = d.keptLeaves;
    if (typeof since !== "number" || !Number.isSafeInteger(since) || since < 0 ||
        typeof leaves !== "number" || !Number.isSafeInteger(leaves) || leaves <= since ||
        d.pathT0 !== leaves || !(tick > since && tick <= leaves + 1)) return false;
    const p = palms[owner];
    return d.fromX === p[0] && d.fromY === p[1] && d.fromZ === p[2] &&
      t.p[0] === p[0] && t.p[1] === p[1] && t.p[2] === p[2];
  };
  setDrawer((world: Readonly<World>, frame: FrameInfo) => {
    if (disposed) return;
    guides.visible = (frame?.diagnostic ?? "none") !== "none";
    for (const obj of shapes.values()) obj.visible = false;
    carriedCorners = 0;
    carriedLiquid.visible = false;
    carriedGeometry.setDrawRange(0, 0);
    lighterDraw.begin();
    brokenDraw.begin();
    (carriedLiquid.userData.rows as string[]).length = 0;
    (carriedLiquid.userData.levels as unknown[]).length = 0;
    for (const m of many.values()) {
      m.clear();
      (m.mesh.userData.rows as string[]).length = 0;
      const indices = m.mesh.userData.cardIndices as number[] | undefined;
      if (indices) indices.length = 0;
      const heldSeats = m.mesh.userData.cardHeldSeats as number[] | undefined;
      if (heldSeats) heldSeats.length = 0;
    }
    const list = world?.things?.list;
    if (!Array.isArray(list)) {
      for (const m of many.values()) m.mesh.visible = false;
      return;
    }
    // Whole-game join: the table's draw loop (blender-table) and the men's prop poses meet here; both kept.
    const salPropPoses = new Map<string, Pose>();
    const manHeldSeat = new Map<string, number>();
    const builtSal = builtState().man;
    // The men's cards (B505: the table's instances are the game's cards, so they are what a man holds). One reading
    // for the three men: the cards of a built man's fan stand in his left hold, fanned in the frame `fanAt` makes of
    // that hold's pose at this tick; at the steps where his cards are not in his hand (`down`) they lie face down
    // in his row. Each man's frame and steps are his scene's (Sal: cards.ts; Vince, Donnie: src/scenes/men/holds.ts).
    // A man's bones are put in this frame's pose once for his fan and his glass, when his step or a hold of his is
    // first asked for.
    const shownOf = new Map<HeldBody, HeldNow>();
    const nowOf = (man: HeldBody): HeldNow => {
      let shown = shownOf.get(man);
      if (!shown) shownOf.set(man, (shown = man.drawAt(world as never, frame.tick).now));
      return shown;
    };
    // A card goes between the two places over FAN_WAY_TICKS ticks (rulings B528 and B785, 4), not in one step.
    // How far it is from the row (0) to the hand (1) is the lesser of two: the card's own `fanUpOf` (cards.ts:
    // kept in the world by the table's step from the tick the game takes it up or lays it down) and `byPlay`,
    // what the man plays at this tick (he lays the fan down for a step of his own). `fanWayPose` is its place there.
    // A CARD THAT HAS LEFT A HAND TAKES NONE OF THE HAND'S LATER STEPS (the lead's B960 (2)). His left hold as
    // it was on a tick gone by: his slice is read back to the start he was in on that tick (`before`,
    // `befores`), he is posed on it, the hold is read, and he is posed again as he is now. MEASURED Dec 5, 2026
    // on the list-read night of seed 2 with the holds' 08a649a8 and Sal's c77db17f merged: card.37, six ticks
    // out of Vince's fan, stepped 60.5 mm at tick 45264, 43.0 mm of it the world's and the rest 11/17 of his
    // left hold's step of 31.6 mm with what the built hand is away from the world's coming off.
    type Start = { action: string; variant: number; since: number; line?: unknown; lineSince?: unknown };
    type Slice = { action: string; variant: number; actionSince: number; actionUntil?: number; before?: Start | null; befores?: Start[] };
    // His slice as it stood on a tick gone by: read back to the start he was in on that tick.
    const sliceThen = (name: "Sal" | "Vince" | "Donnie", tick: number): Slice => {
      let slice = world.men[name] as unknown as Slice;
      for (let n = 0; n < 12 && tick < slice.actionSince; n++) {
        const before = slice.befores && slice.befores.length > 0 ? slice.befores[0] : slice.before;
        if (!before) break;
        const rest = (slice.befores ?? []).slice(1);
        slice = { ...slice, action: before.action, variant: before.variant, actionSince: before.since, actionUntil: slice.actionSince, before: rest[0] ?? null, befores: rest };
      }
      return slice;
    };
    const holdLThen = (name: "Sal" | "Vince" | "Donnie", man: HeldBody, tick: number): Pose => {
      const slice = sliceThen(name, tick);
      const starts = (slice.befores && slice.befores.length > 0 ? slice.befores : slice.before ? [slice.before] : []).map((b) => `${b.action}.${b.variant}.${b.since}`).join(",");
      const key = `${tick}|${slice.action}.${slice.variant}.${slice.actionSince}.${slice.actionUntil ?? ""}|${starts}`;
      let kept = thenHoldCache.get(man);
      if (!kept) thenHoldCache.set(man, (kept = new Map()));
      const had = kept.get(key);
      if (had) return had;
      man.drawAt({ ...world, men: { ...world.men, [name]: slice } } as never, tick);
      const pose = readHoldLPose(man.body.holds.L as THREE.Object3D);
      shownOf.set(man, man.drawAt(world as never, frame.tick).now);
      if (kept.size >= THEN_HOLDS_MOST) kept.clear();
      kept.set(key, pose);
      return pose;
    };
    const carryFan = (name: "Sal" | "Vince" | "Donnie", man: HeldBody | null, byPlay: (now: () => HeldNow) => number, fanAt: (holdL: Pose, tick: number, t: Thing | null) => Pose): void => {
      if (!man || !world.men?.[name] || !frame || !Number.isFinite(frame.tick)) return;
      const inFan = (t: Thing): boolean => spotOf(t) === "fan";
      // His fan, and the cards of his row that are still on their way down from his hand.
      const fan = list
        .filter((t) => t && t.kind === "card" && t.data?.seat === name && (inFan(t) || (spotOf(t) === "row" && !t.data.path && t.where !== "away" && t.heldBy === null && fanUpOf(t) > 0)))
        .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
      // The cards that left his fan on a path with some of their way from his hand still on them (a fold, a
      // discard, a gather: cards.ts, wayLeftOf): drawn from his built hand as it was on the tick they left it,
      // not from the world's fixed hold.
      const riders = list.filter((t) => t && t.kind === "card" && t.where !== "away" && wayFromOf(t)?.seat === name);
      if (riders.length > 0) {
        nowOf(man);
        const holdL = readHoldLPose(man.body.holds.L as THREE.Object3D);
        for (const t of riders) {
          const from = wayFromOf(t)!;
          const onMove = drawnOnMove(world, t, frame.tick);
          if (onMove?.hidden) continue;
          const then = from.at !== null && from.at < frame.tick ? holdLThen(name, man, from.at) : holdL;
          const open = t.data.toFaceUp === true;
          salPropPoses.set(t.id, rideWayPose(onMove ?? { p: t.p, q: t.q }, fanCardPose(fanAt(then, from.at !== null && from.at < frame.tick ? from.at : frame.tick, t), from.i, from.n), from.hand, onMove ? (onMove.way ?? 0) : wayShareOf(t), rowCardPose(name, 0, open).q, open, list, typeof t.data.fromYaw === "number" ? t.data.fromYaw : undefined));
        }
      }
      if (fan.length === 0) return;
      const now = (): HeldNow => nowOf(man);
      const played = fan.some(inFan) ? byPlay(now) : 1;
      // A card Sal gives up in his own exchange is in his left hand until it lets it go, whatever his play says of his fan (salswap.ts; the lead's B8546).
      const givesUp = (t: Thing): boolean => inFan(t) && typeof t.data.swapFrom === "number" && typeof t.data.fanI === "number" && typeof t.data.fanN === "number" && t.data.fanN >= 1;
      const shares = fan.map((t) => (givesUp(t) ? 1 : inFan(t) ? Math.min(played, fanUpOf(t)) : fanUpOf(t)));
      // In the row: a card of the fan at its slot's place face down, a card of the row at its slot's place, turned
      // as it lies (the world's own place of a card on its way is on the way too: `stepFanWays`).
      const lying = (t: Thing): Pose => (inFan(t) ? rowCardPose(name, Number(t.data.slot), false) : { p: rowCardPose(name, Number(t.data.slot), t.data.faceUp === true).p, q: t.q });
      if (shares.every((s) => s <= 0)) {
        fan.forEach((t) => salPropPoses.set(t.id, lying(t)));
        return;
      }
      now();
      const holdL = readHoldLPose(man.body.holds.L as THREE.Object3D);
      const hold = fanAt(holdL, frame.tick, fan[0] ?? null);
      const seatCode = CARD_HELD_SEAT_CODE[name];
      fan.forEach((t, i) => {
        // The light's held-card fill (B1244, 3) is for a card that is in his hand: one on its way between his
        // row and his hand (a share under 1) reads 0, as a card that lies in his row does.
        if (shares[i]! >= 1) manHeldSeat.set(t.id, seatCode);
        // A card on its way down is the card of the fan it was when it was laid (cards.ts, layFanOnItsWay).
        const was = givesUp(t) || (!inFan(t) && typeof t.data.fanI === "number" && typeof t.data.fanN === "number" && t.data.fanN >= 1);
        const inHand = was ? fanCardPose(hold, Number(t.data.fanI), Number(t.data.fanN)) : fanCardPose(hold, i, fan.length);
        // A CARD GOING DOWN TURNS FROM THE HAND AS IT STOOD ON THE TICK IT WAS LAID (the lead's B1084 (1), as
        // B960 (2) has it for a card that leaves on a path): its place is still on the line to his hand of
        // this tick, its turn is from the fan as his hand held it then. MEASURED before, list-read nights of
        // seeds 2, 5 and 9: 28, 58 and 100 steps of Vince's cards over 30 degrees in a tick, the most 90.6, all
        // in "show his cards" on the tick his body steps (his hand turns over in one step of his clip with
        // the five cards on their way down from it).
        const laid = was && !givesUp(t) && typeof t.data.fanAt === "number" && Number.isFinite(t.data.fanAt) && t.data.fanAt < frame.tick ? t.data.fanAt : null;
        const turnedAs = laid === null ? inHand.q : fanCardPose(fanAt(holdLThen(name, man, laid), laid, t), Number(t.data.fanI), Number(t.data.fanN)).q;
        salPropPoses.set(t.id, shares[i]! >= 1 ? inHand : fanWayPose(lying(t), { p: inHand.p, q: turnedAs }, shares[i]!, holdL.p, t.data.faceUp === true, list));
      });
    };
    // HIS FAN TURNS WITH HIS HAND WHILE HE SHOWS IT (cards.ts, `salShowFanHoldAt`; the lead's B8503): for a card
    // his hand shows, or one laid from the show and still on its way down, the fan is the upright fan of the tick
    // the show began on carried by the turn his left hold has made since, a puppet step's turn over its ticks.
    // Every other card of his is in the upright fan at his hold's place, as before, and so is every card with
    // no body of his drawn. Nothing is kept here: his hold on the ticks gone by is read from his slice (`holdLThen`).
    carryFan("Sal", builtSal as HeldBody | null, () => salFanUp(world.men.Sal, frame.tick), (holdL, tick, t) => {
      const since = showSinceOf(t);
      if (since === null || !builtSal || !(tick > since)) return salFanHoldAt(holdL.p);
      const sal = builtSal as HeldBody;
      const from = holdLThen("Sal", sal, since);
      const { ago, share } = showTurnShare(sliceThen("Sal", tick).actionSince, tick);
      const before = share >= 1 ? null : tick - ago > since ? holdLThen("Sal", sal, tick - ago) : from;
      return salShowFanHoldAt(holdL, from, before, share);
    });
    for (const name of ["Vince", "Donnie"] as const) {
      const held = heldBy(name);
      // `fanFlipTicks` (src/scenes/men/holds.ts) is the ticks since he last laid his fan down or took it up in what he plays.
      if (held)
        carryFan(
          name,
          held.man as unknown as HeldBody,
          (now) => {
            const gone = fanWayShare(held.fanFlipTicks(world.men[name], frame.tick));
            return held.fanDown(now()) ? 1 - gone : gone;
          },
          held.fanHold,
        );
    }
    // The men's glasses (B510: one glass at each place, the table's). One reading for the three men: while a man
    // plays a sip between its steps `grab` and `back`, his glass is carried from its rest by the turn and the move,
    // since the step `grab`, of the hold of the hand that lifts it; each man's steps and hand are in his
    // built/glass.json (Sal's own; src/scenes/men/holds.ts). What the man plays decides (B708, 3), and he is asked
    // while the game has him sip and, after a sip of his was ended, for as long as he can take to carry the glass
    // home, whatever has started since (`mayCarryGlass` and `sipHomeTicks` of src/scenes/men/holds.ts, which read
    // his `befores` back to the sip): so a man whose sip was cut can carry the glass home in his hand, and it is
    // let go at its place, at the first tick he plays no step between `grab` and `back`. At every other tick he
    // is not posed for this. Before (the lead's B2559; found by the holds' builder) he was asked only while the
    // action was the sip or its `cutOf` was: a sip cut to rest and the rest begun over by another action has no
    // `cutOf` of sip, and the glass was drawn at its place while the hand walked the sip's last steps empty
    // (tests/table.carryglass.test.ts holds it).
    const carryGlass = (name: "Sal" | "Vince" | "Donnie", man: HeldBody | null, hand: "L" | "R", rowOf: (now: HeldNow, clipSteps?: number) => GlassRow | null): void => {
      const glass = list.find((t) => t && t.id === `glass.${name}`);
      const state = world.men?.[name];
      if (!man || !glass || !state || !frame || !Number.isFinite(frame.tick)) return;
      if (!mayCarryGlass(state, frame.tick, sipHomeTicks(name))) return;
      if (glass.where !== "table" || glass.data.on !== "felt" || tiltOf(glass) >= 0.25) return;
      const now = nowOf(man);
      const row = rowOf(now, man.clips.get(now.name)?.steps);
      if (!row || now.step <= row.grab || now.step >= row.back) return;
      const holdNow = readHoldLPose(man.body.holds[hand] as THREE.Object3D);
      let byClip = grabHoldCache.get(man);
      if (!byClip) grabHoldCache.set(man, (byClip = new Map()));
      let holdAtGrab = byClip.get(now.name);
      if (!holdAtGrab) {
        man.pose(now.name, row.grab);
        man.root.updateMatrixWorld(true);
        holdAtGrab = readHoldLPose(man.body.holds[hand] as THREE.Object3D);
        byClip.set(now.name, holdAtGrab);
        // Put the man's bones back in this frame's pose.
        man.drawAt(world as never, frame.tick);
      }
      salPropPoses.set(glass.id, salSipGlassPose(holdNow, holdAtGrab, { p: glass.p, q: glass.q }, TABLE.feltY));
    };
    carryGlass("Sal", builtSal as HeldBody | null, "L", salSipGlassRow);
    for (const name of ["Vince", "Donnie"] as const) {
      const held = heldBy(name);
      if (held) carryGlass(name, held.man as unknown as HeldBody, held.glassHand, held.glassRow);
    }
    // The held cards of this frame are counted again from none (the card in front of each: B1306 4).
    heldCardsN = 0;
    const roomFor = (kindName: string) => () => Math.max(defaultRoomFor(kindName), list.reduce((n, t) => n + (t?.kind === kindName ? 1 : 0), 0));
    // One copy of a bought thing (rulings B408 and B421, point 3): while the shop's scene is up it draws its
    // own model of every thing that carries `data.bought`, and says so on the stage's root. Such a thing is
    // passed over here by its own `data.bought`, not by its kind: the table's own lighter, glasses, bottle
    // and dice carry none and are drawn. The same words as boughtUidOf in src/shop/things.ts.
    const shopDrawsBought = stage.root.userData.shopDrawsBought === true;
    casterMembers.length = 0;
    shapesUp.clear();
    shapesAwake.clear();
    if (oneCaster && glb) casterMembers.push(glb.tableScene);
    const pickup = drawCardFans(world, frame);
    for (const t of list) {
      if (!t || typeof t !== "object" || !hasKind(t.kind)) continue;
      const cutter = t.where === "away" ? cutterInFlight(world, t) : null;
      if (t.where === "away" && !cutter) continue;
      if (shopDrawsBought && typeof t.data?.bought === "string" && t.data.bought.length > 0 && !(sharedBowls && t.kind === "peanut_bowl") && !isBrokenVessel(t)) continue;
      // What a use of a bought thing made (bought.ts, WHAT A USE MAKES: a loose quarter, a print, one cracker)
      // carries `data.made` and no `data.bought`; it is the shop's to draw as well. The same words as madeRowOf
      // in src/shop/things.ts.
      if (shopDrawsBought && typeof t.data?.made === "string" && t.data.made.length > 0 && (t.kind === "quarter" || t.kind === "print" || t.kind === "firecracker")) continue;
      // A thing on a man's move stands, rides at his hold and goes on, by his scene's steps (B528, B572; onmove.ts).
      const onMove = salPropPoses.has(t.id) || !frame || !Number.isFinite(frame.tick) ? null : drawnOnMove(world, t, frame.tick);
      if (onMove?.hidden) continue;
      // A stack still in a man's hand as the world has it (made where "man", its way not begun: a top up, a roll
      // broken) is not out yet. With no hand's steps to draw it by it is not drawn: before, it was drawn hanging
      // at his hold point, 1 to 77 ticks, each of a top up's 20 in the one place (the lead's B8025 item 4 (ii)).
      if (!onMove && !salPropPoses.has(t.id) && t.kind === "stack" && t.where === "man") {
        // A floor ten was already in sight. Only its physical lift carries this
        // stamp; draw that same row through the last held pose, never a proxy.
        const floorLift = ((t.owner === "You" && t.data.spot === "pile") || (t.owner === null && t.data.spot === "pot")) && t.data.path === true &&
          (typeof t.data.stackLiftTicks === "number" || t.data.stackLiftEnd === true);
        if (!floorLift && !caughtStack(world, t, frame?.tick)) continue;
      }
      // A card the game turns face up where it lies in a man's row is drawn on its turn (cards.ts, `showTurnOf`).
      const override = cutter ?? salPropPoses.get(t.id) ?? onMove ?? (t.kind === "card" ? showTurnOf(t) : null);
      const pos = sanitizeDrawPos(override ? override.p : t.p);
      const quat = sanitizeDrawQuat(override ? override.q : t.q);
      // At rest: in no hand, on no man's move, not in the air, and not moved by the world itself either (on a path,
      // or awake: a slide, a push by a hand, a tip, a roll). The table's builder's condition 2 on B967.
      const atRest = !override && t.where !== "hand" && t.where !== "air" && t.where !== "man" && !t.data?.path && t.asleep !== false;
      // A shape casts if ANY thing drawn from it does: one of a kind that keeps its shadow, or one not at rest
      // (two kinds may draw from one shape; the builder's condition 3).
      if (farOn && !isAlone(t.kind) && (!atRest || !FAR.restNoShadow.has(t.kind))) shapesUp.add(kindShape(t.kind));
      if (oneCaster && !atRest && !isAlone(t.kind)) shapesAwake.add(kindShape(t.kind));
      if (t.kind === "lighter") {
        lighterDraw.put(t, pos, quat);
        continue;
      }
      if (t.kind === "glass" && t.data.glassDebris) for (const { p, data } of glassDebris(t)) {
        brokenDraw.put({ id: t.id, kind: t.kind, where: "shards", heldBy: null, data }, p, t.q, frame.tick);
      }
      if (isBrokenVessel(t)) {
        brokenDraw.put(t, pos, quat, frame.tick);
        continue;
      }
      if (openBeer && t.kind === "beer_bottle" && t.data?.sealed !== true) {
        const row = openBeer.put(pos, quat);
        openBeer.mesh.userData.rows[row] = t.id;
        continue;
      }
      if (isAlone(t.kind)) {
        const obj = shapeOf(t);
        obj.visible = true;
        obj.position.set(pos[0], pos[1], pos[2]);
        obj.quaternion.set(quat[0], quat[1], quat[2], quat[3]);
        if (oneCaster && atRest && FAR.stillKinds.has(t.kind)) casterMembers.push(obj);
      } else {
        // A geometry of its own for the kind's one shape: the rows are written into it.
        const m = many.get(kindShape(t.kind)) ?? manyOf(kindShape(t.kind), t.kind, roomFor(t.kind), () => geometryOf(t.kind), () => materialOf(t.kind), kindOf(t.kind).part);
        const row = m.put(pos, quat);
        (m.mesh.userData.rows as string[])[row] = t.id ?? "";
        if (t.kind === "peanut_bowl") putBowl(row, t);
        if (t.kind === "card") {
          pickup?.(t, pos);
          const rawIdx = Number(t.data?.index ?? 0);
          const cardIdx = Number.isFinite(rawIdx) ? ((Math.trunc(rawIdx) % 52) + 52) % 52 : 0;
          (m.mesh.userData.cardIndices as number[])[row] = cardIdx;
          let uvAttr = m.mesh.geometry.getAttribute(CARD_UV_OFFSET_ATTR) as THREE.InstancedBufferAttribute;
          if (row >= uvAttr.count) {
            const grown = new Float32Array(Math.max(row + 1, uvAttr.count * 2) * 2);
            grown.set(uvAttr.array as Float32Array);
            uvAttr = new THREE.InstancedBufferAttribute(grown, 2);
            uvAttr.setUsage(THREE.DynamicDrawUsage);
            m.mesh.geometry.setAttribute(CARD_UV_OFFSET_ATTR, uvAttr);
          }
          const [uOff, vOff] = cardAtlasOffset(cardIdx);
          uvAttr.setXY(row, uOff, vOff);
          sendIfChanged(uvAttr);
          // In a man's hand his seat's number; in the player's hand (his fan or a single card: `heldBy` is his
          // hand's side) the player's; every other card 0.
          const heldCode = manHeldSeat.get(t.id) ?? (t.heldBy === "left" || t.heldBy === "right" ? CARD_HELD_SEAT_CODE.You : 0);
          (m.mesh.userData.cardHeldSeats as number[])[row] = heldCode;
          let heldAttr = m.mesh.geometry.getAttribute(CARD_HELD_SEAT_ATTR) as THREE.InstancedBufferAttribute | undefined;
          if (!heldAttr || row >= heldAttr.count) {
            const grownH = new Float32Array(Math.max(row + 1, heldAttr ? heldAttr.count * 2 : 52));
            if (heldAttr) grownH.set(heldAttr.array as Float32Array);
            heldAttr = new THREE.InstancedBufferAttribute(grownH, 1);
            heldAttr.setUsage(THREE.DynamicDrawUsage);
            m.mesh.geometry.setAttribute(CARD_HELD_SEAT_ATTR, heldAttr);
          }
          heldAttr.setX(row, heldCode);
          sendIfChanged(heldAttr);
          // No card in front of it, until the held cards are set beside each other below.
          (m.mesh.userData.cardFronts as (readonly number[])[])[row] = NO_CARD_IN_FRONT;
          if (heldCode > 0) {
            const held = heldCards[heldCardsN] ?? (heldCards[heldCardsN] = { row: 0, code: 0, p: [0, 0, 0], q: [0, 0, 0, 1], front: [0, 0, 0, 0] });
            heldCardsN++;
            held.row = row;
            held.code = heldCode;
            held.p[0] = pos[0]; held.p[1] = pos[1]; held.p[2] = pos[2];
            held.q[0] = quat[0]; held.q[1] = quat[1]; held.q[2] = quat[2]; held.q[3] = quat[3];
          }
        }
      }
      if (!drawsLiquid(t)) continue;
      const kind = kindOf(t.kind);
      // With the models: the whiskey is fitted to its vessel (WHISKEY_FIT). Without them the plain column of before.
      const fit = glb ? whiskeyFitOf(t.kind) : null;
      // The plain column of a glass that leans: 0.39 of the glass's width (it was 0.41), inside the narrower foot of B598 (2).
      const plainRad = t.kind === "whiskey_bottle" ? kind.size[0] * 0.44 : kind.size[0] * 0.39;
      const plainLift = glb ? (t.kind === "glass" ? 0.0155 : t.kind === "whiskey_bottle" ? 0.012 : 0) : 0;
      if (override) {
        // A glass a man carries (carryGlass; B651, 3): the inside of the glass cut by a level plane, so the top of
        // the whiskey stays level in the room at every tilt and none of it is outside the wall (level.ts). Its
        // width and the lift over the thick glass base are the table's (blender-table).
        const liquid = liquidOf({ ...t, p: [pos[0], pos[1], pos[2]], q: [quat[0], quat[1], quat[2], quat[3]] });
        if (!Number.isFinite(liquid.fill) || liquid.fill <= 0) continue;
        // From the vessel's inner floor up (the resting whiskey's lowest part is seen through the thick foot and is not
        // cut here); as wide as the resting whiskey where its wall begins to run straight.
        const baseLift = fit ? fit.bottom + fit.floor : plainLift;
        const rad = fit ? fit.rad : plainRad;
        const level = levelLiquidOf(pos, quat, { tall: kind.size[1], baseLift, radius: rad, fill: liquid.fill });
        const corners = level.positions.length / 3;
        if (corners === 0 || level.topY === null || level.middle === null || carriedCorners + corners > CARRIED_GLASSES * carriedRoom) continue;
        (carriedGeometry.getAttribute("position").array as Float32Array).set(level.positions, carriedCorners * 3);
        (carriedGeometry.getAttribute("normal").array as Float32Array).set(level.normals, carriedCorners * 3);
        (carriedLiquid.userData.rows as string[]).push(`${t.id ?? ""} liquid`);
        (carriedLiquid.userData.levels as unknown[]).push({ topY: level.topY, nominalTopY: level.nominalTopY, rimLowY: level.rimLowY, crossesRim: level.crossesRim, tilt: level.tilt, middle: level.middle, first: carriedCorners, corners });
        carriedCorners += corners;
        continue;
      }
      // Level and tilt only: a level-topped column from the glass's foot up to the liquid's top.
      const liquid = liquidOf(t);
      if (!Number.isFinite(liquid.fill) || liquid.fill <= 0) continue;
      const tilt = Number.isFinite(liquid.tilt) ? liquid.tilt : 0;
      // A vessel that leans keeps the plain, narrower column: an upright column fitted to a leaning wall would pass through it.
      const fitted = fit && tilt < 0.02 ? fit : null;
      const baseLift = fitted ? fitted.bottom : plainLift;
      const rad = fitted ? fitted.rad : plainRad;
      const lean = Math.cos(tilt);
      const topY = pos[1] + lean * kind.size[1] * (liquid.fill - 0.5);
      const bottomY = pos[1] - (kind.size[1] / 2) * Math.abs(lean) - (kind.size[0] / 2) * Math.sin(tilt) + baseLift;
      const maxTall = hyp2(kind.size[0], kind.size[1]);
      const tall = Math.max(0.001, Math.min(fitted ? fitted.most : maxTall, topY - bottomY));
      liquidPos[0] = pos[0];
      liquidPos[1] = bottomY + tall / 2;
      liquidPos[2] = pos[2];
      liquidScale[0] = rad;
      liquidScale[1] = tall;
      liquidScale[2] = rad;
      // The bottle is not round: its whiskey is turned about the upright as the bottle is. A glass's stays unturned.
      let turned: readonly number[] = UPRIGHT;
      if (fitted && fitted.shape < 0) {
        const about = hyp2(quat[1], quat[3]);
        if (about > 1e-6) turned = [0, quat[1] / about, 0, quat[3] / about];
      }
      const row = liquidInstances.put(liquidPos, turned, liquidScale);
      (liquidInstances.mesh.userData.rows as string[])[row] = `${t.id ?? ""} liquid`;
      putWhiskeyFit(row, fitted);
    }
    // Each card held in a hand: the card of the same hand that lies nearest in front of its face (cardInFront).
    const cardsMesh = many.get(kindShape("card"))?.mesh;
    if (cardsMesh) {
      const fronts = cardsMesh.userData.cardFronts as (readonly number[])[];
      fronts.length = many.get(kindShape("card"))!.count();
      for (let i = 0; i < heldCardsN; i++) {
        const card = heldCards[i]!;
        let nearest = CARD_FRONT_REACH_M;
        for (let j = 0; j < heldCardsN; j++) {
          const other = heldCards[j]!;
          if (j === i || other.code !== card.code) continue;
          const apart = hyp3(other.p[0] - card.p[0], other.p[1] - card.p[1], other.p[2] - card.p[2]);
          if (apart >= nearest || !cardInFront(card, other, cardFrontTry)) continue;
          nearest = apart;
          card.front[0] = cardFrontTry[0]; card.front[1] = cardFrontTry[1]; card.front[2] = cardFrontTry[2]; card.front[3] = cardFrontTry[3];
          fronts[card.row] = card.front;
        }
      }
      const rows = fronts.length;
      let frontAttr = cardsMesh.geometry.getAttribute(CARD_FRONT_ATTR) as THREE.InstancedBufferAttribute | undefined;
      if (!frontAttr || rows > frontAttr.count) {
        frontAttr = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(rows, frontAttr ? frontAttr.count * 2 : 52) * 4), 4);
        frontAttr.setUsage(THREE.DynamicDrawUsage);
        cardsMesh.geometry.setAttribute(CARD_FRONT_ATTR, frontAttr);
      }
      for (let row = 0; row < rows; row++) {
        const f = fronts[row] ?? NO_CARD_IN_FRONT;
        frontAttr.setXYZW(row, f[0]!, f[1]!, f[2]!, f[3]!);
      }
      sendIfChanged(frontAttr);
    }
    for (const m of many.values()) {
      const mesh = m.mesh;
      mesh.visible = m.count() > 0;
      // B10079: three sorts even uncullable transparent batches by the cached sphere center.
      // The rows were just rebuilt. A first draw with a raised glass must not set the order
      // of the glasses and bottle for every later draw (or vice versa).
      const mat = mesh.material;
      if (mesh.visible && (Array.isArray(mat) ? mat.some((part) => part.transparent) : mat.transparent)) mesh.computeBoundingSphere();
    }
    if (oneCaster) {
      // B1295 (2), step (b): a kind drawn in instances casts through the caster while every thing drawn from its
      // shape lies at rest; with one of them in a hand, in the air, with a man or moved, the shape casts by itself.
      // They come after what never moves, so that the caster is written again from them on only.
      for (const kind of FAR.restInCaster) {
        const shape = kindShape(kind);
        const m = many.get(shape);
        if (m && m.count() > 0 && !shapesAwake.has(shape) && kind !== "liquid" && !CLEAR_GLASS_KINDS.has(kind) && castsOnTier(shape, stage.tier)) casterMembers.push(m.mesh);
      }
      oneCaster.set(casterMembers);
    }
    if (farOn) {
      for (const kind of FAR.restNoShadow) {
        const shape = kindShape(kind);
        const m = many.get(shape);
        if (m && kind !== "liquid" && !CLEAR_GLASS_KINDS.has(kind) && castsOnTier(shape, stage.tier)) m.mesh.castShadow = shapesUp.has(shape);
      }
    }
    if (carriedCorners > 0) {
      carriedGeometry.setDrawRange(0, carriedCorners);
      carriedGeometry.getAttribute("position").needsUpdate = true;
      carriedGeometry.getAttribute("normal").needsUpdate = true;
      carriedLiquid.visible = true;
    }
    lighterDraw.end();
    brokenDraw.end();
    poured.draw(world?.things, frame.tick);
  });

  const disposeMount = (): void => {
    if (disposed) return;
    disposed = true;
    if (sharedBowls) delete stage.root.userData.tableDrawsPeanutBowls;
    delete stage.root.userData.tableDrawsBrokenVessels;
    if (activeDispose === disposeMount) {
      activeDispose = null;
      mounted = null;
      setDrawer(null);
    }
    root.removeFromParent();
    oneCaster?.mesh.removeFromParent();
    lighterDraw.dispose();
    brokenDraw.dispose();
    for (const im of ownedInstancedMeshes) im.dispose();
    for (const g of ownedGeometries) g.dispose();
    for (const m of ownedMaterials) m.dispose();
    for (const t of ownedTextures) t.dispose();
    ownedInstancedMeshes.clear();
    ownedGeometries.clear();
    ownedMaterials.clear();
    ownedTextures.clear();
    geometries.clear();
    materials.clear();
    shapes.clear();
    many.clear();
    plains.clear();
  };
  root.userData.dispose = disposeMount;
  if (sharedBowls) stage.root.userData.tableDrawsPeanutBowls = true;
  stage.root.userData.tableDrawsBrokenVessels = true;
  activeDispose = disposeMount;
  mounted = { geometries: ownedGeometries, materials: ownedMaterials, textures: ownedTextures };
};

const UPRIGHT: readonly number[] = [0, 0, 0, 1];

/** The walls this folder steps against, for a scene that wants to show them in a diagnostic view. */
export const ROOM_OF_THE_SOLVER = ROOM;
