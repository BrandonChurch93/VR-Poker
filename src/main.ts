// Phase 0 test page. Plain stand-in shapes with the frame interface the helper commands drive
// (kit/05-ARCHITECTURE.md, The frame interface). Step 8 of Phase 0 replaces the scene with the heavy test scene.
// Nothing here reads a wall clock or an unseeded random number on the way to a pixel.
import * as THREE from "three";
import config from "../config/showcase.json";
import lookFile from "../config/look.json";
import facts from "virtual:vr-poker-facts";
import { copy } from "./copy";
import { ConfigError, assertConfig } from "./core/validate";

// Startup validation: a bad config stops the page here, with every problem named.
try {
  assertConfig(config, { files: facts.files, look: lookFile });
} catch (e) {
  const text = e instanceof ConfigError ? e.message : String(e);
  const box = document.getElementById("note");
  if (box) box.textContent = text;
  (window as unknown as { vrPoker: unknown }).vrPoker = { ready: Promise.reject(new Error(text)), failed: text };
  throw e;
}

type Tier = "rough" | "preview" | "film";
type ViewName = string;

const params = new URLSearchParams(location.search);
const mode = params.get("mode") ?? "live";
let tier: Tier = (params.get("tier") as Tier) ?? "rough";
const seed = Number(params.get("seed") ?? config.seed);

const canvas = document.getElementById("view") as HTMLCanvasElement;
const note = document.getElementById("note") as HTMLDivElement;
let width = Number(params.get("w") ?? config.formats.preview.width);
let height = Number(params.get("h") ?? config.formats.preview.height);

const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
if (!gl) {
  note.textContent = copy.noWebgl2;
  throw new Error(copy.noWebgl2);
}
const renderer = new THREE.WebGLRenderer({ canvas, context: gl as WebGL2RenderingContext });
renderer.setPixelRatio(1);
renderer.setSize(width, height, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// The accumulation canvas: a tier with more than one sample averages jittered draws.
const sum = document.createElement("canvas");
const sum2d = sum.getContext("2d")!;

const seat = config.seat;
const tableY = seat.tableHeightM;
const tableR = seat.tableDiameterM / 2;
const eye = new THREE.Vector3(0, seat.eyeHeightM, 0);
const tableCentre = new THREE.Vector3(0, tableY, -(tableR + 0.16));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0806);
const clay = (hex: number, rough = 0.92) => new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0 });

const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
};

// Room: floor, three walls.
add(new THREE.BoxGeometry(6, 0.1, 6), clay(0x3a2a1c), 0, -0.05, -1);
add(new THREE.BoxGeometry(6, 3, 0.1), clay(0x4a3a2a), 0, 1.5, -3.2);
add(new THREE.BoxGeometry(0.1, 3, 6), clay(0x45362a), -2.6, 1.5, -1);
add(new THREE.BoxGeometry(0.1, 3, 6), clay(0x45362a), 2.6, 1.5, -1);
// Table: felt top, rail, pedestal.
add(new THREE.CylinderGeometry(tableR, tableR, 0.04, 64), clay(0x1f5a3a, 1), tableCentre.x, tableY - 0.02, tableCentre.z);
add(new THREE.TorusGeometry(tableR, 0.035, 12, 64).rotateX(Math.PI / 2), clay(0x5a3418, 0.6), tableCentre.x, tableY, tableCentre.z);
add(new THREE.CylinderGeometry(0.09, 0.22, tableY - 0.04, 24), clay(0x3b2414, 0.7), tableCentre.x, (tableY - 0.04) / 2, tableCentre.z);
// Lamp above the table.
add(new THREE.ConeGeometry(0.28, 0.2, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x2c4a36, roughness: 0.5, side: THREE.DoubleSide }), tableCentre.x, 1.86, tableCentre.z);
const lamp = new THREE.SpotLight(0xffd9a0, 9, 6, Math.PI / 3.1, 0.55, 1.6);
lamp.position.set(tableCentre.x, 1.84, tableCentre.z);
lamp.target.position.copy(tableCentre);
lamp.castShadow = true;
lamp.shadow.mapSize.set(1024, 1024);
lamp.shadow.bias = -0.0005;
scene.add(lamp, lamp.target);
scene.add(new THREE.HemisphereLight(0x6a5a4a, 0x120c08, 0.5));
const neon = new THREE.PointLight(0xff3b5c, 1.2, 5, 2);
neon.position.set(-1.6, 1.9, -3.0);
scene.add(neon);

// Three stand-in men: Sal ahead, Vince left, Donnie right. Heights from seat.heightsRelativeToVince.
const men = [
  { name: "Sal", x: 0, z: tableCentre.z - (tableR + 0.2), hue: 0x8a3b2a },
  { name: "Vince", x: -(tableR + 0.2), z: tableCentre.z, hue: 0x2f3440 },
  { name: "Donnie", x: tableR + 0.2, z: tableCentre.z, hue: 0x7a5a1e },
] as const;
const heads: THREE.Mesh[] = [];
for (const man of men) {
  const scale = (seat.heightsRelativeToVince as Record<string, number>)[man.name];
  const headY = 0.78 + 0.62 * scale;
  add(new THREE.CapsuleGeometry(0.21, 0.42 * scale, 8, 24), clay(man.hue), man.x, 0.62 + 0.2 * scale, man.z);
  const head = add(new THREE.SphereGeometry(0.115, 48, 32), clay(0xc98d6b, 0.85), man.x, headY, man.z);
  head.lookAt(tableCentre.x, headY, tableCentre.z);
  add(new THREE.SphereGeometry(0.03, 16, 12), clay(0xb87a5a, 0.85), man.x + (tableCentre.x - man.x) * 0.1, headY - 0.01, man.z + (tableCentre.z - man.z) * 0.1 + 0.0);
  heads.push(head);
}
// A few things on the felt so scale reads: a deck, two stacks, a glass.
add(new THREE.BoxGeometry(0.064, 0.016, 0.089), clay(0x8a1c1c, 0.6), tableCentre.x, tableY + 0.008, tableCentre.z);
add(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 24), clay(0xd8d2c0, 0.5), tableCentre.x - 0.18, tableY + 0.015, tableCentre.z + 0.22);
add(new THREE.CylinderGeometry(0.02, 0.02, 0.045, 24), clay(0x2a5fb0, 0.5), tableCentre.x - 0.13, tableY + 0.0225, tableCentre.z + 0.24);
add(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 24), new THREE.MeshStandardMaterial({ color: 0xd9c9a0, roughness: 0.15, transparent: true, opacity: 0.55 }), tableCentre.x + 0.3, tableY + 0.045, tableCentre.z + 0.1);

const camera = new THREE.PerspectiveCamera(config.formats.seatFovDegrees, width / height, 0.05, 30);
const views: Record<ViewName, { from: THREE.Vector3; to: THREE.Vector3; up?: THREE.Vector3 }> = {
  "room.v1": { from: eye, to: new THREE.Vector3(0, 1.08, men[0].z) },
  "sal.seat": { from: eye, to: new THREE.Vector3(0, 1.12, men[0].z) },
  "vince.seat": { from: eye, to: new THREE.Vector3(men[1].x, 1.2, men[1].z) },
  "donnie.seat": { from: eye, to: new THREE.Vector3(men[2].x, 1.16, men[2].z) },
  "table.top": { from: new THREE.Vector3(tableCentre.x, 2.5, tableCentre.z), to: tableCentre, up: new THREE.Vector3(0, 0, -1) },
  "hands.seat": { from: eye, to: new THREE.Vector3(0, tableY, tableCentre.z + 0.3) },
  "shop.things": { from: eye, to: new THREE.Vector3(0.25, tableY, tableCentre.z + 0.2) },
};
let currentView: ViewName = params.get("view") ?? "room.v1";

const halton = (i: number, base: number) => {
  let f = 1;
  let r = 0;
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
};

const draw = (viewName: ViewName) => {
  const v = views[viewName] ?? views["room.v1"];
  camera.up.copy(v.up ?? new THREE.Vector3(0, 1, 0));
  camera.position.copy(v.from);
  camera.lookAt(v.to);
  camera.aspect = width / height;
  const samples = (config.tiers as unknown as Record<string, { samples: number }>)[tier]?.samples ?? 1;
  if (samples <= 1) {
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    return canvas;
  }
  sum.width = width;
  sum.height = height;
  for (let i = 0; i < samples; i++) {
    camera.setViewOffset(width, height, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5, width, height);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    sum2d.globalAlpha = 1 / (i + 1);
    sum2d.drawImage(canvas, 0, 0);
  }
  camera.clearViewOffset();
  return sum;
};

const standIns = ["room", "table", "sal", "vince", "donnie", "hands", "shop"];
const api = {
  ready: Promise.resolve(true),
  info: () => ({
    name: config.name,
    page: "phase0-test",
    mode,
    tier,
    seed,
    format: { width, height },
    tickHz: config.clock.tickHz,
    three: THREE.REVISION,
    standIns,
    views: Object.keys(views),
    renderer: (() => {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "unknown";
    })(),
  }),
  setTier: (t: Tier) => {
    tier = t;
  },
  setFormat: (w: number, h: number) => {
    width = w;
    height = h;
    renderer.setSize(w, h, false);
  },
  still: (viewName: ViewName) => {
    currentView = viewName;
    const source = draw(viewName);
    return source.toDataURL("image/png");
  },
};
(window as unknown as { vrPoker: typeof api }).vrPoker = api;

if (mode !== "capture") {
  note.textContent = copy.phase0Note;
  draw(currentView);
}
