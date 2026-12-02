// The Phase 0 test scene: as heavy as the project's heaviest (kit/08-BUILD-ORDER.md, Phase 0, step 8).
// The room, the table and three morphing heads at faces.budgets.film.headPoints, each head its own
// geometry with every name in faces.shapes, under a shadowed lamp, in 24 layers of smoke.
// Everything but the heads is a plain stand-in shape. It is a test of the machine, not the game.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clockNumbers, config, look, men, shapeNames } from "../../core/config";
import { valueAt } from "../../core/random";
import { rowAt, type Take } from "../../capture/take";
import { bodyPose, eye, faceWeights, fanAngle, lampSway, tableCentre, tableR, tableY } from "./sim";

export type AssetSet = "film" | "rough";
export interface View {
  from: THREE.Vector3;
  to: THREE.Vector3;
  up?: THREE.Vector3;
}

const clock = clockNumbers();
const maxDisturbances = 8;

/** Collects still geometry by material, so the room is a handful of draws however many shapes it has. */
class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    let list = this.parts.get(mat);
    if (!list) this.parts.set(mat, (list = []));
    list.push(g);
  }
  build(parent: THREE.Object3D, name: string) {
    let i = 0;
    for (const [mat, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.name = `${name}.${i++}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
    this.parts.clear();
  }
}

const smokeVertex = /* glsl */ `
attribute float layer;
varying vec3 vWorld;
varying float vLayer;
void main() {
  vLayer = layer;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

// Smoke is a function of the tick, the seed and the disturbances written in the take, and of nothing else.
const smokeFragment = /* glsl */ `
precision highp float;
uniform float seconds;
uniform float seed;
uniform float amount;
uniform vec3 lampAt;
uniform vec3 lampColour;
uniform vec3 neonAt;
uniform vec3 neonColour;
uniform vec4 pushAt[${maxDisturbances}];
uniform vec4 pushBy[${maxDisturbances}];
varying vec3 vWorld;
varying float vLayer;
float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  vec3 p = vWorld;
  // Each disturbance pushes the smoke near it along its push, fading over two seconds.
  for (int i = 0; i < ${maxDisturbances}; i++) {
    float age = pushAt[i].w;
    if (age >= 0.0 && age < 2.0) {
      float near = exp(-dot(p - pushAt[i].xyz, p - pushAt[i].xyz) * 14.0);
      p -= pushBy[i].xyz * near * (1.0 - age * 0.5) * (0.6 + age);
    }
  }
  vec3 q = p * 2.3 + vec3(seed * 0.013, -seconds * 0.035, seconds * 0.02) + vLayer * 3.7;
  float d = noise(q) * 0.55 + noise(q * 2.1 + 4.0) * 0.3 + noise(q * 4.3 + 9.0) * 0.15;
  d = smoothstep(0.38, 0.86, d);
  // Thickest in the lamp's cone above the felt, thin at the floor.
  vec3 toLamp = lampAt - p;
  float below = clamp(toLamp.y, 0.0, 2.0);
  float cone = exp(-(toLamp.x * toLamp.x + toLamp.z * toLamp.z) / (0.12 + below * below * 0.42));
  float neon = 1.0 / (1.0 + dot(neonAt - p, neonAt - p) * 1.4);
  vec3 lit = lampColour * cone * 1.25 + neonColour * neon * 0.5 + vec3(0.012, 0.01, 0.009);
  float height = smoothstep(0.2, 1.3, p.y) * (1.0 - smoothstep(2.2, 2.9, p.y));
  float a = d * amount * height * 0.14;
  gl_FragColor = vec4(lit * a, a);
}`;

export interface Phase0Scene {
  readonly set: AssetSet;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly views: Record<string, View>;
  readonly standIns: string[];
  readonly headFile: string;
  /** For each man: how many of his shape names were found on his head by name, and the names missing. */
  readonly shapes: Record<string, { wanted: number; found: number; missing: string[] }>;
  /** Triangles and points as built, counted from the geometry. */
  readonly built: { triangles: number; headPoints: number; headTriangles: number; meshes: number };
  /** Puts the stepped things (the men) at a whole tick. */
  applyStepped(seed: number, tick: number): void;
  /** Puts what is never stepped (hands, the chip, smoke, fan, lamp, the player's eyes) at a tick that may fall between two. */
  applyMoving(seed: number, take: Take, tick: number): void;
  setDiagnostic(name: string): void;
  /** For `npm run budget`: hides or shows one part (`heads`, `smoke`, `shadows`) to learn what it costs. */
  setPart(part: string, on: boolean): boolean;
  dispose(): void;
}

const std = (hex: number, roughness = 0.9, metalness = 0) => new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });

/** A capsule from one point to another, already in place, so that the ends of arms and tubes meet. */
const limb = (a: THREE.Vector3, b: THREE.Vector3, radius: number, capSeg: number, radialSeg: number) => {
  const dir = b.clone().sub(a);
  const g = new THREE.CapsuleGeometry(radius, dir.length(), capSeg, radialSeg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
};

export const loadHead = async (set: AssetSet): Promise<THREE.Object3D> => {
  const file = `${import.meta.env.BASE_URL}models/test/test-head.${set}.glb`;
  const gltf = await new GLTFLoader().loadAsync(file);
  return gltf.scene;
};

export const buildPhase0Scene = async (set: AssetSet): Promise<Phase0Scene> => {
  const film = set === "film";
  // Segment counts: the film set is the full weight; the rough set is the same scene with fewer segments.
  const seg = (n: number) => Math.max(6, Math.round(n * (film ? 1 : 0.4)));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(look.background);
  const room = new Batch();
  const C = new THREE.Vector3(...tableCentre);

  const wood = std(0x4a2f1a, 0.7);
  const darkWood = std(0x2b1a0f, 0.6);
  const wall = std(0x4c3b2c, 0.95);
  const floorMat = std(0x33241a, 0.85);
  const felt = std(0x1f5a3a, 1);
  const leather = std(0x5a2a16, 0.5);
  const brass = std(0xb08a3a, 0.35, 0.9);
  const glass = std(0x6b7f5a, 0.12, 0.1);
  const cloth = [std(0x8a3b2a, 0.9), std(0x2f3440, 0.9), std(0x7a5a1e, 0.9)];
  const skin = std(0xc98d6b, 0.8);
  const paper = std(0xe6dcc6, 0.7);

  // Room: floor boards, three walls with panelling, a ceiling with beams, a door, a window with blinds.
  for (let i = 0; i < 30; i++) room.add(new THREE.BoxGeometry(0.195, 0.04, 6, 1, 1, seg(40)), floorMat, -2.9 + i * 0.2, -0.02, -1);
  room.add(new THREE.BoxGeometry(6, 3, 0.1, seg(60), seg(30), 1), wall, 0, 1.5, -3.25);
  room.add(new THREE.BoxGeometry(0.1, 3, 6, 1, seg(30), seg(60)), wall, -2.95, 1.5, -1);
  room.add(new THREE.BoxGeometry(0.1, 3, 6, 1, seg(30), seg(60)), wall, 2.95, 1.5, -1);
  room.add(new THREE.BoxGeometry(6, 0.1, 6, seg(60), 1, seg(60)), wall, 0, 3.05, -1);
  for (let i = 0; i < 5; i++) room.add(new THREE.BoxGeometry(6, 0.16, 0.14, seg(60), 2, 2), darkWood, 0, 2.93, -3.0 + i * 1.1);
  for (let i = 0; i < 24; i++) {
    room.add(new THREE.BoxGeometry(0.22, 0.9, 0.03, 2, seg(12), 1), wood, -2.75 + i * 0.24, 0.5, -3.19);
    room.add(new THREE.BoxGeometry(0.03, 0.9, 0.22, 1, seg(12), 2), wood, -2.89, 0.5, -3.7 + i * 0.24);
    room.add(new THREE.BoxGeometry(0.03, 0.9, 0.22, 1, seg(12), 2), wood, 2.89, 0.5, -3.7 + i * 0.24);
  }
  room.add(new THREE.BoxGeometry(0.9, 2.05, 0.06, seg(10), seg(24), 1), darkWood, 2.0, 1.02, -3.17);
  room.add(new THREE.SphereGeometry(0.035, seg(32), seg(24)), brass, 1.66, 1.0, -3.12);
  for (let i = 0; i < 30; i++) room.add(new THREE.BoxGeometry(0.03, 0.03, 1.1, 1, 1, seg(24)), paper, -2.87, 1.35 + i * 0.035, -1.2, 0, 0, 0.5);
  // Shelves of bottles on the far wall.
  const bottleProfile = [0.0, 0.034, 0.036, 0.036, 0.035, 0.03, 0.016, 0.013, 0.013, 0.015].map((r, i) => new THREE.Vector2(Math.max(0.0005, r), [0, 0.004, 0.02, 0.1, 0.16, 0.19, 0.22, 0.26, 0.285, 0.29][i]));
  const bottleShape = (s: number) => new THREE.LatheGeometry(new THREE.SplineCurve(bottleProfile).getPoints(seg(40)), seg(s));
  for (let shelf = 0; shelf < 3; shelf++) {
    room.add(new THREE.BoxGeometry(2.6, 0.03, 0.2, seg(26), 1, 2), wood, -1.2, 1.3 + shelf * 0.42, -3.1);
    for (let i = 0; i < 22; i++) room.add(bottleShape(40), i % 3 === 0 ? brass : glass, -2.4 + i * 0.113, 1.315 + shelf * 0.42, -3.1 + (valueAt(7, shelf, i) - 0.5) * 0.06);
  }
  // A radio on a side table, and the neon sign's tubes on the far wall.
  room.add(new THREE.BoxGeometry(0.5, 0.6, 0.4, 4, 4, 4), wood, -2.5, 0.3, -2.4);
  room.add(new THREE.BoxGeometry(0.34, 0.2, 0.16, seg(16), seg(10), 4), darkWood, -2.5, 0.7, -2.4);
  for (let i = 0; i < 3; i++) room.add(new THREE.CylinderGeometry(0.014, 0.014, 0.02, seg(32), 1).rotateX(Math.PI / 2), brass, -2.6 + i * 0.1, 0.66, -2.31);
  const neonMat = new THREE.MeshStandardMaterial({ color: 0x1a0508, emissive: new THREE.Color(look.lightGroups.neon.colour), emissiveIntensity: 2.6, roughness: 0.4 });
  // The sign is a stand-in with no lettering: a frame and a glass, straight tubes whose ends meet, above the bottles.
  const signAt = new THREE.Vector3(-1.3, 2.68, -3.17);
  const P = (x: number, y: number) => new THREE.Vector3(signAt.x + x, signAt.y + y, signAt.z);
  const tubes: [THREE.Vector3, THREE.Vector3][] = [
    [P(-0.42, -0.2), P(0.42, -0.2)], [P(0.42, -0.2), P(0.42, 0.2)], [P(0.42, 0.2), P(-0.42, 0.2)], [P(-0.42, 0.2), P(-0.42, -0.2)],
    [P(-0.12, 0.12), P(0.12, 0.12)], [P(-0.12, 0.12), P(0, -0.02)], [P(0.12, 0.12), P(0, -0.02)], [P(0, -0.02), P(0, -0.13)], [P(-0.07, -0.13), P(0.07, -0.13)],
  ];
  for (const [a, b] of tubes) room.add(limb(a, b, 0.011, seg(8), seg(16)), neonMat, 0, 0, 0);
  // Four chairs.
  const chairAt: [number, number, number][] = [[0, C.z - tableR - 0.42, 0], [-(tableR + 0.42), C.z, Math.PI / 2], [tableR + 0.42, C.z, -Math.PI / 2], [0, C.z + tableR + 0.5, Math.PI]];
  for (const [x, z, turn] of chairAt) {
    room.add(new THREE.BoxGeometry(0.46, 0.05, 0.46, seg(12), 2, seg(12)), leather, x, 0.46, z, 0, turn, 0);
    room.add(new THREE.BoxGeometry(0.46, 0.6, 0.05, seg(12), seg(16), 2), wood, x - Math.sin(turn) * 0.22, 0.8, z - Math.cos(turn) * 0.22, 0, turn, 0);
    for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) room.add(new THREE.CylinderGeometry(0.022, 0.018, 0.46, seg(20), seg(8)), wood, x + dx, 0.23, z + dz);
  }
  // The table: felt, padded rail, pedestal, and what lies on it.
  room.add(new THREE.CylinderGeometry(tableR, tableR, 0.04, seg(160), 1), felt, C.x, tableY - 0.02, C.z);
  room.add(new THREE.TorusGeometry(tableR, 0.04, seg(28), seg(260)).rotateX(Math.PI / 2), leather, C.x, tableY, C.z);
  const pedestal = [0.3, 0.3, 0.12, 0.08, 0.075, 0.09, 0.14, 0.2, 0.26].map((r, i) => new THREE.Vector2(r, [0, 0.03, 0.08, 0.2, 0.45, 0.6, 0.66, 0.69, 0.7][i]));
  room.add(new THREE.LatheGeometry(new THREE.SplineCurve(pedestal).getPoints(seg(48)), seg(72)), darkWood, C.x, 0, C.z);
  const glassProfile = [0.0, 0.03, 0.034, 0.038, 0.036, 0.033].map((r, i) => new THREE.Vector2(Math.max(0.0005, r), [0, 0.003, 0.03, 0.09, 0.088, 0.008][i]));
  for (const [gx, gz] of [[0.3, 0.1], [-0.34, -0.12], [0.05, -0.42]]) room.add(new THREE.LatheGeometry(new THREE.SplineCurve(glassProfile).getPoints(seg(36)), seg(56)), glass, C.x + gx, tableY, C.z + gz);
  room.add(bottleShape(64), glass, C.x - 0.36, tableY, C.z - 0.24);
  room.add(new THREE.LatheGeometry(new THREE.SplineCurve([new THREE.Vector2(0.001, 0.004), new THREE.Vector2(0.05, 0.004), new THREE.Vector2(0.062, 0.02), new THREE.Vector2(0.058, 0.022), new THREE.Vector2(0.046, 0.01)]).getPoints(seg(24)), seg(64)), brass, C.x + 0.38, tableY, C.z - 0.2);
  room.add(new THREE.BoxGeometry(0.064, 0.016, 0.089, 2, 2, 2), paper, C.x, tableY + 0.008, C.z - 0.05, 0, 0.3, 0);
  for (let i = 0; i < 9; i++) room.add(new THREE.BoxGeometry(0.063, 0.0006, 0.088, 4, 1, 6), paper, C.x - 0.16 + i * 0.07 * (i < 5 ? 1 : 0) + (i >= 5 ? (i - 5) * 0.012 + 0.1 : 0), tableY + 0.0006 + i * 0.0007, C.z + (i < 5 ? -0.02 : 0.36), 0, valueAt(3, i) * 0.4 - 0.2, 0);
  room.build(scene, "room");

  // Chips: one instanced draw. Stacks in front of every seat and a pile in the pot.
  const chipGeo = new THREE.CylinderGeometry(0.0195, 0.0195, 0.0034, seg(48), 1);
  const chipCount = 260;
  const chips = new THREE.InstancedMesh(chipGeo, std(0xffffff, 0.55), chipCount);
  chips.name = "chips";
  chips.castShadow = true;
  chips.receiveShadow = true;
  const chipColours = [0xd8d2c0, 0xb02a2a, 0x2a5fb0, 0x1f7a44, 0x1c1c1c].map((h) => new THREE.Color(h));
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < chipCount; i++) {
    const stack = Math.floor(i / 13);
    const level = i % 13;
    const seatIndex = stack % 4;
    const angle = [Math.PI / 2, Math.PI, 0, -Math.PI / 2][seatIndex];
    const across = (Math.floor(stack / 4) - 2) * 0.046;
    const r = tableR - 0.2;
    const x = C.x + Math.cos(angle) * r - Math.sin(angle) * across + (valueAt(5, i) - 0.5) * 0.002;
    const z = C.z + Math.sin(angle) * r + Math.cos(angle) * across + (valueAt(6, i) - 0.5) * 0.002;
    m4.makeRotationY(valueAt(8, i) * 6.283).setPosition(x, tableY + 0.0017 + level * 0.0034, z);
    chips.setMatrixAt(i, m4);
    chips.setColorAt(i, chipColours[stack % chipColours.length]);
  }
  scene.add(chips);
  const thrownChip = new THREE.Mesh(chipGeo, std(0xb02a2a, 0.55));
  thrownChip.name = "chip.thrown";
  thrownChip.castShadow = true;
  scene.add(thrownChip);

  // The three men: a stand-in body of plain shapes each, merged, with a loaded head of his own.
  const source = await loadHead(set);
  const names = men();
  const seatOf: Record<string, { x: number; z: number; turn: number }> = {
    Sal: { x: C.x, z: C.z - (tableR + 0.3), turn: 0 },
    Vince: { x: C.x - (tableR + 0.3), z: C.z, turn: Math.PI / 2 },
    Donnie: { x: C.x + (tableR + 0.3), z: C.z, turn: -Math.PI / 2 },
  };
  const shapes: Phase0Scene["shapes"] = {};
  const puppets: { name: string; index: number; body: THREE.Group; head: THREE.Object3D; morphs: { mesh: THREE.Mesh; slots: number[] }[]; names: string[]; headY: number }[] = [];
  let headPoints = 0;
  let headTriangles = 0;
  names.forEach((name, index) => {
    const scale = (config.seat.heightsRelativeToVince as Record<string, number>)[name];
    const at = seatOf[name];
    const body = new THREE.Group();
    body.name = `${name}.body`;
    body.position.set(at.x, 0, at.z);
    body.rotation.y = at.turn;
    const parts = new Batch();
    const shoulderY = 0.72 + 0.5 * scale;
    parts.add(new THREE.CapsuleGeometry(0.2, 0.4 * scale, seg(32), seg(128)), cloth[index], 0, 0.52 + 0.24 * scale, 0);
    // Shoulders, arms and neck are joined point to point: nothing floats (the platform's picture check, Dec 1, 2026).
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    parts.add(limb(V(-0.2, shoulderY - 0.1, 0), V(0.2, shoulderY - 0.1, 0), 0.075, seg(16), seg(64)), cloth[index], 0, 0, 0);
    for (const side of [-1, 1]) {
      const shoulder = V(side * 0.22, shoulderY - 0.1, 0);
      const elbow = V(side * 0.3, shoulderY - 0.34, 0.09);
      const wrist = V(side * 0.2, shoulderY - 0.4, 0.37);
      parts.add(limb(shoulder, elbow, 0.055, seg(16), seg(64)), cloth[index], 0, 0, 0);
      parts.add(limb(elbow, wrist, 0.045, seg(16), seg(64)), cloth[index], 0, 0, 0);
      parts.add(new THREE.SphereGeometry(0.05, seg(64), seg(48)), skin, side * 0.2, shoulderY - 0.4, 0.4);
      for (let f = 0; f < 4; f++) parts.add(new THREE.CapsuleGeometry(0.009, 0.05, seg(8), seg(20)), skin, side * 0.2 + (f - 1.5) * 0.021, shoulderY - 0.41, 0.46, 1.5, 0, 0);
    }
    parts.add(new THREE.CylinderGeometry(0.05, 0.06, 0.28, seg(48), seg(8)), skin, 0, shoulderY - 0.03, 0);
    parts.build(body, `${name}.body`);
    const head = source.clone(true);
    head.name = `${name}.head`;
    const headY = shoulderY + 0.2;
    head.position.set(0, headY, 0.02);
    const found = new Set<string>();
    const morphs: { mesh: THREE.Mesh; slots: number[] }[] = [];
    const wanted = shapeNames(name);
    head.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      // Each head is its own geometry, as the three men's will be: nothing is shared between them.
      mesh.geometry = mesh.geometry.clone();
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      if (mesh.name === "head") {
        headPoints += mesh.geometry.attributes.position.count;
      }
      headTriangles += (mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count) / 3;
      const dict = mesh.morphTargetDictionary;
      if (dict && mesh.morphTargetInfluences) {
        const slots = wanted.map((w) => (w in dict ? dict[w] : -1));
        if (mesh.name === "head") for (const w of wanted) if (w in dict) found.add(w);
        morphs.push({ mesh, slots });
      }
    });
    shapes[name] = { wanted: wanted.length, found: found.size, missing: wanted.filter((w) => !found.has(w)) };
    body.add(head);
    scene.add(body);
    puppets.push({ name, index, body, head, morphs, names: wanted, headY });
  });

  // The player's hands: plain stand-in shapes, one merged draw each.
  const handMeshes: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.name = side < 0 ? "hand.left" : "hand.right";
    const parts = new Batch();
    parts.add(new THREE.SphereGeometry(0.042, seg(48), seg(32)).scale(1, 0.45, 1.15), skin, 0, 0, 0);
    for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) parts.add(new THREE.CapsuleGeometry(0.0085, 0.022, seg(8), seg(16)), skin, (f - 1.5) * 0.02, -0.004 * k, -0.055 - k * 0.03, Math.PI / 2 + k * 0.12, 0, 0);
    for (let k = 0; k < 2; k++) parts.add(new THREE.CapsuleGeometry(0.0095, 0.024, seg(8), seg(16)), skin, side * -(0.04 + k * 0.02), 0, -0.02 - k * 0.025, Math.PI / 2, 0, side * 0.9);
    parts.add(new THREE.CapsuleGeometry(0.036, 0.22, seg(16), seg(48)), cloth[1], 0, 0.0, 0.17, Math.PI / 2, 0, 0);
    parts.build(g, g.name);
    scene.add(g);
    handMeshes.push(g);
  }

  // The fan, turning; the lamp, swaying, with the shadowed light under it.
  const fan = new THREE.Group();
  fan.name = "fan";
  const fanParts = new Batch();
  fanParts.add(new THREE.CylinderGeometry(0.08, 0.1, 0.12, seg(48), 2), brass, 0, 0, 0);
  for (let i = 0; i < 4; i++) fanParts.add(new THREE.BoxGeometry(0.62, 0.012, 0.13, seg(24), 1, seg(6)), darkWood, Math.cos((i * Math.PI) / 2) * 0.4, -0.02, Math.sin((i * Math.PI) / 2) * 0.4, 0.12, -(i * Math.PI) / 2, 0);
  fanParts.build(fan, "fan");
  fan.position.set(C.x + 1.2, 2.82, C.z + 0.6);
  scene.add(fan);

  const L = look.lightGroups;
  const lampRig = new THREE.Group();
  lampRig.name = "lamp";
  lampRig.position.set(C.x, 2.98, C.z);
  const lampParts = new Batch();
  lampParts.add(new THREE.CylinderGeometry(0.006, 0.006, 1.1, seg(12), seg(8)), brass, 0, -0.55, 0);
  lampParts.add(new THREE.LatheGeometry([new THREE.Vector2(0.03, 0), new THREE.Vector2(0.08, -0.03), new THREE.Vector2(0.24, -0.14), new THREE.Vector2(0.3, -0.2), new THREE.Vector2(0.305, -0.21)], seg(96)), new THREE.MeshStandardMaterial({ color: 0x2c4a36, roughness: 0.45, side: THREE.DoubleSide }), 0, -1.08, 0);
  lampParts.build(lampRig, "lamp");
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, seg(32), seg(24)), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(L.lamp.colour), emissiveIntensity: 6 }));
  bulb.position.set(0, -1.2, 0);
  lampRig.add(bulb);
  const lamp = new THREE.SpotLight(new THREE.Color(L.lamp.colour), L.lamp.strength, 7, THREE.MathUtils.degToRad(L.lamp.angleDegrees), L.lamp.softness, 1.6);
  lamp.position.set(0, -1.2, 0);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(L.lamp.shadowMapPx, L.lamp.shadowMapPx);
  lamp.shadow.bias = -0.0004;
  lamp.shadow.camera.near = 0.2;
  lamp.shadow.camera.far = 4;
  lampRig.add(lamp);
  const lampTarget = new THREE.Object3D();
  lampTarget.position.set(0, -2.4, 0);
  lampRig.add(lampTarget);
  lamp.target = lampTarget;
  for (const o of lampRig.children) if ((o as THREE.Mesh).isMesh) o.castShadow = false;
  scene.add(lampRig);
  scene.add(new THREE.HemisphereLight(new THREE.Color(L.fill.sky), new THREE.Color(L.fill.ground), L.fill.strength));
  const neon = new THREE.PointLight(new THREE.Color(L.neon.colour), L.neon.strength, 5, 2);
  neon.position.set(-1.3, 2.68, -3.0);
  scene.add(neon);

  // Smoke: look.smoke.layers sheets between the seat and the far wall, one draw.
  const layers = look.smoke.layers;
  const quads: THREE.BufferGeometry[] = [];
  for (let i = 0; i < layers; i++) {
    const g = new THREE.PlaneGeometry(6, 3.2, 1, 1);
    g.translate(0, 1.5, -0.35 - (i / (layers - 1)) * 2.7);
    g.setAttribute("layer", new THREE.BufferAttribute(new Float32Array(4).fill(i), 1));
    quads.push(g);
  }
  const smokeUniforms = {
    seconds: { value: 0 },
    seed: { value: 0 },
    amount: { value: look.smoke.amount },
    lampAt: { value: new THREE.Vector3() },
    lampColour: { value: new THREE.Color(L.lamp.colour) },
    neonAt: { value: neon.position.clone() },
    neonColour: { value: new THREE.Color(L.neon.colour) },
    pushAt: { value: Array.from({ length: maxDisturbances }, () => new THREE.Vector4(0, 0, 0, -1)) },
    pushBy: { value: Array.from({ length: maxDisturbances }, () => new THREE.Vector4()) },
  };
  const smoke = new THREE.Mesh(
    mergeGeometries(quads, false),
    new THREE.ShaderMaterial({ uniforms: smokeUniforms, vertexShader: smokeVertex, fragmentShader: smokeFragment, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
  );
  smoke.name = "smoke";
  smoke.frustumCulled = false;
  smoke.renderOrder = 10;
  scene.add(smoke);

  const camera = new THREE.PerspectiveCamera(config.formats.seatFovDegrees, config.formats.preview.width / config.formats.preview.height, 0.05, 30);
  const eyeV = new THREE.Vector3(...eye);
  const headOf = (n: string) => new THREE.Vector3(seatOf[n].x, puppets.find((p) => p.name === n)!.headY, seatOf[n].z);
  const views: Record<string, View> = {
    "room.v1": { from: eyeV, to: new THREE.Vector3(0, 1.08, seatOf.Sal.z) },
    "sal.seat": { from: eyeV, to: headOf("Sal").add(new THREE.Vector3(0, -0.1, 0)) },
    "vince.seat": { from: eyeV, to: headOf("Vince").add(new THREE.Vector3(0, -0.1, 0)) },
    "donnie.seat": { from: eyeV, to: headOf("Donnie").add(new THREE.Vector3(0, -0.1, 0)) },
    "table.top": { from: new THREE.Vector3(C.x, 2.5, C.z), to: C.clone(), up: new THREE.Vector3(0, 0, -1) },
    "hands.seat": { from: eyeV, to: new THREE.Vector3(0, tableY, C.z + 0.3) },
    "shop.things": { from: eyeV, to: new THREE.Vector3(0.25, tableY, C.z + 0.2) },
    "head.close": { from: headOf("Sal").add(new THREE.Vector3(0.12, 0.02, 0.5)), to: headOf("Sal") },
  };

  let triangles = 0;
  let meshes = 0;
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshes++;
    const g = mesh.geometry;
    const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
    triangles += t * ((mesh as unknown as THREE.InstancedMesh).isInstancedMesh ? (mesh as unknown as THREE.InstancedMesh).count : 1);
  });

  const standInColour = new THREE.MeshBasicMaterial({ color: 0xff00c8 });
  const normalMaterial = new THREE.MeshNormalMaterial();
  const quat = new THREE.Quaternion();

  return {
    set,
    scene,
    camera,
    views,
    // Every unit is a stand-in on this page; the heads are the Blender route's test head, not a man.
    standIns: Object.keys(config.units),
    headFile: `models/test/test-head.${set}.glb`,
    shapes,
    built: { triangles: Math.round(triangles), headPoints, headTriangles: Math.round(headTriangles), meshes },
    applyStepped(seed, tick) {
      for (const p of puppets) {
        const pose = bodyPose(seed, p.index, clock, tick);
        p.body.rotation.set(pose.lean, seatOf[p.name].turn + pose.turn * 0.2, 0);
        p.head.rotation.set(pose.nod, pose.turn, 0);
        const w = faceWeights(seed, p.index, p.names, clock, tick);
        for (const { mesh, slots } of p.morphs) {
          const inf = mesh.morphTargetInfluences!;
          for (let i = 0; i < slots.length; i++) if (slots[i] >= 0) inf[slots[i]] = w[i];
        }
      }
    },
    applyMoving(seed, take, tick) {
      const left = rowAt(take, "left", tick);
      const right = rowAt(take, "right", tick);
      handMeshes[0].position.set(left[0], left[1], left[2]);
      handMeshes[1].position.set(right[0], right[1], right[2]);
      const c = rowAt(take, "chip", tick);
      thrownChip.position.set(c[0], c[1], c[2]);
      thrownChip.quaternion.copy(quat.set(c[3], c[4], c[5], c[6]).normalize());
      fan.rotation.y = fanAngle(clock, tick);
      lampRig.rotation.z = lampSway(clock, tick);
      lampRig.updateMatrixWorld(true);
      lamp.getWorldPosition(smokeUniforms.lampAt.value);
      smokeUniforms.seconds.value = tick / clock.tickHz;
      smokeUniforms.seed.value = seed % 1000;
      // The newest disturbances at or before this tick.
      let slot = 0;
      for (let i = take.disturbances.length - 1; i >= 0 && slot < maxDisturbances; i--) {
        const d = take.disturbances[i];
        if (d.tick > tick) continue;
        const age = (tick - d.tick) / clock.tickHz;
        if (age >= 2) break;
        smokeUniforms.pushAt.value[slot].set(d.at[0], d.at[1], d.at[2], age);
        smokeUniforms.pushBy.value[slot].set(d.push[0], d.push[1], d.push[2], 0);
        slot++;
      }
      for (; slot < maxDisturbances; slot++) smokeUniforms.pushAt.value[slot].set(0, 0, 0, -1);
      const head = take.tracks.head ? rowAt(take, "head", tick) : null;
      if (head) {
        views["eyes"] = { from: new THREE.Vector3(head[0], head[1], head[2]), to: new THREE.Vector3(head[3], head[4], head[5]) };
      }
    },
    setDiagnostic(name) {
      scene.overrideMaterial = name === "standins" ? standInColour : name === "normals" ? normalMaterial : null;
      smoke.visible = name !== "standins" && name !== "normals";
    },
    setPart(part, on) {
      if (part === "heads") for (const p of puppets) p.head.visible = on;
      else if (part === "smoke") smoke.visible = on;
      else if (part === "shadows") lamp.castShadow = on;
      else return false;
      return true;
    },
    dispose() {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) mesh.geometry.dispose();
      });
    },
  };
};
