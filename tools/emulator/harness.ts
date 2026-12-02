// tools/emulator harness page. Three procedural heads, each with every face shape named in faces.shapes as
// a morph target, under one shadow-casting spot lamp over a table-sized disc in a room box. The page draws
// only when a script asks: there is no animation loop of its own and nothing reads a wall clock or an
// unseeded random number on the way to a pixel (the clock is read only to time a draw).
//
//   /tools/emulator/index.html?points=30000              plain page, one view
//   /tools/emulator/index.html?points=30000&xr=emulator  WebXR emulator (IWER, Meta Quest 3 profile), stereo
//
// The emulator module is reached only by the dynamic import below, behind the address parameter.
// The emulator is not a headset: what a real Quest 3 does stays UNKNOWN.
/// <reference types="vite/client" />
import * as THREE from "three";
import config from "../../config/showcase.json";
import type { Emulator } from "./xr-emulator";

const params = new URLSearchParams(location.search);
const wantXr = params.get("xr") === "emulator";
const points = Number(params.get("points") ?? config.faces.budgets.film.headPoints);
const seed = Number(params.get("seed") ?? config.seed);
const shadowSize = Number(params.get("shadow") ?? 1024);
const antialias = params.get("aa") === "1";
let width = Number(params.get("w") ?? config.formats.preview.width);
let height = Number(params.get("h") ?? config.formats.preview.height);

// Every face shape named in faces.shapes: 52 ARKit names, 15 visemes and the extras of every man.
// ?targets=0 builds the heads with no shapes at all: the control that shows what the shapes cost.
const allShapeNames: string[] = [
  ...config.faces.shapes.arkit,
  ...config.faces.shapes.visemes,
  ...Object.values(config.faces.shapes.extras as Record<string, string[]>).flat(),
];
const shapeNames = allShapeNames.slice(0, Number(params.get("targets") ?? allShapeNames.length));

// ---- seeded numbers (never Math.random) ----
const mulberry32 = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---- a head-like closed surface, as a function of two parameters ----
type Bump = { cx: number; cy: number; cz: number; cosCut: number; inv: number; dx: number; dy: number; dz: number };
type HeadShape = { sx: number; sy: number; sz: number; features: Bump[] };

const grid = (count: number) => {
  // rows x cols = count exactly when a divisor is near the 3:4 shape, else the nearest product.
  const ideal = Math.round(Math.sqrt((count * 3) / 4));
  let rows = ideal;
  for (let d = 0; d <= 12; d++) {
    if (count % (ideal + d) === 0) { rows = ideal + d; break; }
    if (ideal - d > 2 && count % (ideal - d) === 0) { rows = ideal - d; break; }
  }
  return { rows, cols: Math.round(count / rows) };
};

const out = new Float64Array(3);
// Point of the surface at (u around, v top to bottom), with one optional extra bump (a morph target).
const surface = (shape: HeadShape, u: number, v: number, extra: Bump | null, weight: number) => {
  const theta = v * Math.PI;
  const phi = u * Math.PI * 2;
  const st = Math.sin(theta);
  const dx = st * Math.sin(phi);
  const dy = Math.cos(theta);
  const dz = st * Math.cos(phi); // the face looks along +z
  let x = dx * shape.sx;
  let y = dy * shape.sy;
  let z = dz * shape.sz;
  for (const f of shape.features) {
    const c = dx * f.cx + dy * f.cy + dz * f.cz;
    if (c < f.cosCut) continue;
    const s = 1 - (1 - c) * f.inv;
    const w = s * s; // 1 at the centre, 0 with no slope at the rim: no crease where the bump ends
    x += f.dx * w;
    y += f.dy * w;
    z += f.dz * w;
  }
  if (extra) {
    const c = dx * extra.cx + dy * extra.cy + dz * extra.cz;
    if (c >= extra.cosCut) {
      const s = 1 - (1 - c) * extra.inv;
      const w = s * s * weight;
      x += extra.dx * w;
      y += extra.dy * w;
      z += extra.dz * w;
    }
  }
  out[0] = x;
  out[1] = y;
  out[2] = z;
  return out;
};

const eps = 1e-4;
const nrm = new Float64Array(3);
// Normal of the surface by differences of the same function, so base and morphed normals agree.
const surfaceNormal = (shape: HeadShape, u: number, v: number, extra: Bump | null) => {
  const vc = Math.min(Math.max(v, 0.002), 0.998); // keep off the poles, where the ring has no width
  const a = surface(shape, u + eps, vc, extra, 1);
  const ax = a[0], ay = a[1], az = a[2];
  const b = surface(shape, u - eps, vc, extra, 1);
  const tux = ax - b[0], tuy = ay - b[1], tuz = az - b[2];
  const c = surface(shape, u, vc + eps, extra, 1);
  const cx = c[0], cy = c[1], cz = c[2];
  const d = surface(shape, u, vc - eps, extra, 1);
  const tvx = cx - d[0], tvy = cy - d[1], tvz = cz - d[2];
  let nx = tvy * tuz - tvz * tuy;
  let ny = tvz * tux - tvx * tuz;
  let nz = tvx * tuy - tvy * tux;
  const p = surface(shape, u, vc, extra, 1);
  if (nx * p[0] + ny * p[1] + nz * p[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const l = Math.hypot(nx, ny, nz) || 1;
  nrm[0] = nx / l;
  nrm[1] = ny / l;
  nrm[2] = nz / l;
  return nrm;
};

const bump = (cx: number, cy: number, cz: number, sigma: number, dx: number, dy: number, dz: number): Bump => {
  const l = Math.hypot(cx, cy, cz) || 1;
  const cosCut = Math.cos(Math.min(sigma * 2.4, Math.PI)); // the bump's rim, 2.4 widths out
  return { cx: cx / l, cy: cy / l, cz: cz / l, cosCut, inv: 1 / (1 - cosCut), dx, dy, dz };
};

const makeHeadShape = (rand: () => number): HeadShape => {
  const j = (base: number, spread: number) => base + (rand() - 0.5) * spread;
  return {
    sx: j(0.78, 0.06),
    sy: j(1.0, 0.06),
    sz: j(0.9, 0.06),
    features: [
      bump(0, -0.12, 1, j(0.16, 0.03), 0, -0.02, j(0.2, 0.05)), // nose
      bump(0, -0.75, 0.55, j(0.33, 0.04), 0, j(-0.13, 0.04), j(0.1, 0.03)), // chin and jaw
      bump(-0.36, 0.14, 0.9, 0.13, 0, 0, j(-0.06, 0.02)), // eye sockets
      bump(0.36, 0.14, 0.9, 0.13, 0, 0, j(-0.06, 0.02)),
      bump(0, 0.36, 0.92, j(0.3, 0.04), 0, 0, j(0.05, 0.02)), // brow
      bump(-1, -0.05, 0, 0.14, j(-0.09, 0.03), 0, 0), // ears
      bump(1, -0.05, 0, 0.14, j(0.09, 0.03), 0, 0),
      bump(0, -0.45, 0.88, 0.1, 0, 0, j(-0.035, 0.01)), // mouth line
      bump(0, -1, -0.1, 0.5, 0, 0.18, 0), // neck flattening
    ],
  };
};

// One small local bump per shape name, each in a different place on the face side of the head.
const makeTargets = (rand: () => number): Bump[] =>
  shapeNames.map((_, i) => {
    // a spiral over the front of the head, so no two targets share a centre
    const t = (i + 0.5) / shapeNames.length;
    const polar = 0.25 + 1.25 * t + (rand() - 0.5) * 0.08; // angle from the nose direction, radians
    const around = i * 2.399963 + rand() * 0.3; // golden angle
    const cx = Math.sin(polar) * Math.cos(around);
    const cy = Math.sin(polar) * Math.sin(around);
    const cz = Math.cos(polar);
    const sigma = 0.11 + rand() * 0.07;
    const amp = 0.05 + rand() * 0.05;
    const sideways = (rand() - 0.5) * 0.06;
    // mostly outward along the centre direction, with a little slide across the surface
    return bump(cx, cy, cz, sigma, cx * amp + cy * sideways, cy * amp - cx * sideways, cz * amp * (rand() < 0.3 ? -1 : 1));
  });

type HeadBuild = { geometry: THREE.BufferGeometry; vertices: number; triangles: number; morphBytes: number };

const buildHead = (headSeed: number, count: number): HeadBuild => {
  const rand = mulberry32(headSeed);
  const shape = makeHeadShape(rand);
  const targets = makeTargets(rand);
  const { rows, cols } = grid(count);
  const n = rows * cols;
  const position = new Float32Array(n * 3);
  const normal = new Float32Array(n * 3);
  const us = new Float32Array(n);
  const vs = new Float32Array(n);
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1); // the last column sits on the first: the seam, so the surface is closed
      const i = r * cols + c;
      us[i] = u;
      vs[i] = v;
      const p = surface(shape, u, v, null, 0);
      position[i * 3] = p[0];
      position[i * 3 + 1] = p[1];
      position[i * 3 + 2] = p[2];
      const m = surfaceNormal(shape, u, v, null);
      normal[i * 3] = m[0];
      normal[i * 3 + 1] = m[1];
      normal[i * 3 + 2] = m[2];
    }
  }
  const index: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      if (r !== 0) index.push(a, d, b); // no zero-area triangles at the top pole
      if (r !== rows - 2) index.push(b, d, e); // nor at the bottom pole
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(index, 1) : new THREE.Uint16BufferAttribute(index, 1));
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  const morphPositions: THREE.BufferAttribute[] = [];
  const morphNormals: THREE.BufferAttribute[] = [];
  let morphBytes = 0;
  targets.forEach((target, t) => {
    const dp = new Float32Array(n * 3);
    const dn = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const theta = vs[i] * Math.PI;
      const phi = us[i] * Math.PI * 2;
      const st = Math.sin(theta);
      const c = st * Math.sin(phi) * target.cx + Math.cos(theta) * target.cy + st * Math.cos(phi) * target.cz;
      if (c < target.cosCut) continue; // outside the bump: the delta stays zero
      const p = surface(shape, us[i], vs[i], target, 1);
      dp[i * 3] = p[0] - position[i * 3];
      dp[i * 3 + 1] = p[1] - position[i * 3 + 1];
      dp[i * 3 + 2] = p[2] - position[i * 3 + 2];
      const m = surfaceNormal(shape, us[i], vs[i], target);
      dn[i * 3] = m[0] - normal[i * 3];
      dn[i * 3 + 1] = m[1] - normal[i * 3 + 1];
      dn[i * 3 + 2] = m[2] - normal[i * 3 + 2];
    }
    const pa = new THREE.BufferAttribute(dp, 3);
    pa.name = shapeNames[t];
    const na = new THREE.BufferAttribute(dn, 3);
    na.name = shapeNames[t];
    morphPositions.push(pa);
    morphNormals.push(na);
    morphBytes += dp.byteLength + dn.byteLength;
  });
  if (targets.length > 0) {
    geometry.morphAttributes.position = morphPositions;
    geometry.morphAttributes.normal = morphNormals;
    geometry.morphTargetsRelative = true;
  }
  geometry.computeBoundingSphere();
  return { geometry, vertices: n, triangles: index.length / 3, morphBytes };
};

// ---- the scene: the same seat, table and three places as the Phase 0 test page (src/main.ts) ----
const canvas = document.getElementById("view") as HTMLCanvasElement;
const gl = canvas.getContext("webgl2", { antialias, alpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" });
if (!gl) throw new Error("WebGL2 is not available.");
const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
renderer.setPixelRatio(1);
renderer.setSize(width, height, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const seat = config.seat;
const tableY = seat.tableHeightM;
const tableR = seat.tableDiameterM / 2;
const eye = new THREE.Vector3(0, seat.eyeHeightM, 0);
const tableCentre = new THREE.Vector3(0, tableY, -(tableR + 0.16));
const lookTarget = new THREE.Vector3(0, 1.08, tableCentre.z - (tableR + 0.2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0806);
const clay = (hex: number, rough = 0.92) => new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0 });

const room = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3, 6), new THREE.MeshStandardMaterial({ color: 0x6a5644, roughness: 0.95, side: THREE.BackSide }));
room.position.set(0, 1.5, -1);
room.receiveShadow = true;
scene.add(room);
const table = new THREE.Mesh(new THREE.CylinderGeometry(tableR, tableR, 0.04, 64), clay(0x1f5a3a, 1));
table.position.set(tableCentre.x, tableY - 0.02, tableCentre.z);
table.castShadow = true;
table.receiveShadow = true;
scene.add(table);

const lamp = new THREE.SpotLight(0xffd9a0, 14, 6, Math.PI / 2.5, 0.5, 1.6);
lamp.position.set(tableCentre.x, 1.84, tableCentre.z);
lamp.target.position.copy(tableCentre);
lamp.castShadow = true;
lamp.shadow.mapSize.set(shadowSize, shadowSize);
lamp.shadow.bias = -0.0005;
lamp.shadow.camera.near = 0.2;
lamp.shadow.camera.far = 4;
scene.add(lamp, lamp.target);
scene.add(new THREE.HemisphereLight(0xffe2b8, 0x3a2a1e, 1.6));

// Sal straight ahead; Vince and Donnie 50 degrees to either side of him around the table's centre. This is
// NOT the game's layout (there they sit at the table's left and right, about 46 degrees off the player's
// nose, which is outside one eye of the emulator's 83-degree-wide view). Here all three heads must be inside
// every view that is timed, so that each view pays for all three.
const ring = tableR + 0.2;
const side = (50 * Math.PI) / 180;
const men = [
  { name: "Sal", x: 0, z: tableCentre.z - ring, hue: 0xc98d6b },
  { name: "Vince", x: -ring * Math.sin(side), z: tableCentre.z - ring * Math.cos(side), hue: 0xb9836a },
  { name: "Donnie", x: ring * Math.sin(side), z: tableCentre.z - ring * Math.cos(side), hue: 0xd09a78 },
] as const;
const heads: THREE.Mesh[] = [];
const builds: HeadBuild[] = [];
const buildStarted = performance.now();
men.forEach((man, h) => {
  const build = buildHead(seed + 101 * (h + 1), points);
  builds.push(build);
  const head = new THREE.Mesh(build.geometry, clay(man.hue, 0.85));
  const scale = (seat.heightsRelativeToVince as Record<string, number>)[man.name];
  const headY = 0.78 + 0.62 * scale;
  head.name = man.name;
  head.scale.setScalar(0.12);
  head.position.set(man.x, headY, man.z);
  head.lookAt(tableCentre.x, headY, tableCentre.z); // +z of the head, its face, turns to the table
  head.castShadow = true;
  head.receiveShadow = true;
  head.frustumCulled = false; // morphing moves points; never drop a head from a frame being timed
  scene.add(head);
  heads.push(head);
});
const buildMs = performance.now() - buildStarted;

const camera = new THREE.PerspectiveCamera(config.formats.seatFovDegrees, width / height, 0.05, 30);
camera.position.copy(eye);
camera.lookAt(lookTarget);
if (params.get("cam") === "close") {
  // A look at one face from half a metre, to see the shapes move. Not a timed view.
  camera.position.set(0.12, heads[0].position.y + 0.03, heads[0].position.z + 0.5);
  camera.lookAt(heads[0].position);
}

// ---- face values from the frame number, never the clock ----
const shapeCount = shapeNames.length;
let fixedActive: number | null = null; // null: 8 to 12 a head, by the formula
const setInfluences = (frame: number) => {
  heads.forEach((head, h) => {
    const inf = head.morphTargetInfluences;
    if (!inf || shapeCount === 0) return;
    inf.fill(0);
    const active = Math.min(shapeCount, fixedActive ?? 8 + ((frame + h) % 5));
    const base = (frame * 7 + h * 23) % shapeCount;
    for (let k = 0; k < active; k++) {
      const i = (base + k * 13) % shapeCount; // 13 shares no factor with 69, so the indices are distinct
      inf[i] = 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(0.37 * frame + 1.3 * k + h));
    }
  });
};

// ---- drawing, only when asked ----
type FrameResult = {
  frame: number;
  drawMs: number; // set values + renderer.render + 1x1 read-back
  stepMs: number; // plain: same as drawMs. emulator: the whole stepped XR frame, the emulator's own work included
  calls: number;
  triangles: number;
  pixel: number[];
  activePerHead: number[];
  still?: string;
};
let frameNumber = 0;
const pixel = new Uint8Array(4);
const cut = document.createElement("canvas");

const drawOnce = (wantStill: "none" | "full" | "left"): Omit<FrameResult, "stepMs"> => {
  const frame = frameNumber++;
  const t0 = performance.now();
  setInfluences(frame);
  renderer.render(scene, camera);
  // Software rendering finishes lazily: reading one pixel back makes it finish inside the timed span.
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  const drawMs = performance.now() - t0;
  let still: string | undefined;
  if (wantStill !== "none") {
    // Same task as the draw: the drawing buffer is not kept (preserveDrawingBuffer is off).
    const w = wantStill === "left" ? Math.floor(canvas.width / 2) : canvas.width;
    cut.width = w;
    cut.height = canvas.height;
    cut.getContext("2d")!.drawImage(canvas, 0, 0, w, canvas.height, 0, 0, w, canvas.height);
    still = cut.toDataURL("image/png");
  }
  return {
    frame,
    drawMs,
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    pixel: Array.from(pixel),
    activePerHead: heads.map((h) => (h.morphTargetInfluences ?? []).filter((v) => v !== 0).length),
    still,
  };
};

// ---- the emulator session ----
let emulator: Emulator | null = null;
let session: XRSession | null = null;
let refSpace: XRReferenceSpace | null = null;
let pendingStill: "none" | "full" | "left" = "none";
let lastDraw: Omit<FrameResult, "stepMs"> | null = null;
let probe: ((frame: XRFrame, space: XRReferenceSpace) => unknown) | null = null;
let probeResult: unknown = null;
const events: { type: string; handedness: string; hand: boolean; xrFrame: number }[] = [];
let xrFrameCount = 0;

const xrLoop = (_time: number, frame?: XRFrame) => {
  if (!frame || !session) return; // only ever draws inside a stepped XR frame
  xrFrameCount++;
  if (probe && refSpace) probeResult = probe(frame, refSpace);
  lastDraw = drawOnce(pendingStill);
};

const startEmulator = async () => {
  // The only way to the emulator. A build made with VITE_XR_EMULATOR=off has no emulator file at all: the
  // condition is a constant there and the bundler drops the import (MEASURED, README.md).
  const mod = import.meta.env.VITE_XR_EMULATOR === "off" ? null : await import("./xr-emulator");
  if (!mod) throw new Error("This build was made without the emulator.");
  emulator = mod.installEmulator();
  const device = emulator.device;
  // Sit the emulated head where the plain camera sits, looking the same way.
  device.position.set(eye.x, eye.y, eye.z);
  const q = camera.quaternion;
  device.quaternion.set(q.x, q.y, q.z, q.w);
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local-floor");
  renderer.setAnimationLoop(xrLoop);
  // No click: the emulator grants the session to a plain script call.
  session = await navigator.xr!.requestSession("immersive-vr", { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] });
  for (const type of ["selectstart", "select", "selectend", "squeezestart", "squeeze", "squeezeend"] as const) {
    session.addEventListener(type, (e) => {
      const src = (e as XRInputSourceEvent).inputSource;
      // Input events fire at the start of a stepped frame, before the session's frame callbacks run.
      events.push({ type, handedness: src.handedness, hand: !!src.hand, xrFrame: xrFrameCount + 1 });
    });
  }
  await renderer.xr.setSession(session);
  refSpace = renderer.xr.getReferenceSpace();
  // The first stepped frame applies the base layer (the emulator resizes the canvas there).
  emulator.pump.step();
  refSpace = renderer.xr.getReferenceSpace();
};

const stepXr = (wantStill: "none" | "full" | "left"): FrameResult => {
  if (!emulator) throw new Error("The emulator is not loaded: open the page with ?xr=emulator.");
  pendingStill = wantStill;
  lastDraw = null;
  const t0 = performance.now();
  emulator.pump.step(); // one call = one XR frame: the emulator's device frame, then the session's callbacks
  const stepMs = performance.now() - t0;
  pendingStill = "none";
  if (!lastDraw) throw new Error("The stepped frame did not draw.");
  return { ...(lastDraw as Omit<FrameResult, "stepMs">), stepMs };
};

const step = (wantStill: "none" | "full" | "left" = "none"): FrameResult => {
  if (wantXr) return stepXr(wantStill);
  const r = drawOnce(wantStill);
  return { ...r, stepMs: r.drawMs };
};

const yieldTask = () =>
  new Promise<void>((resolve) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = () => resolve();
    ch.port2.postMessage(0);
  });

const v3 = (p: DOMPointReadOnly) => [p.x, p.y, p.z].map((n) => Math.round(n * 1e5) / 1e5);
const q4 = (p: DOMPointReadOnly) => [p.x, p.y, p.z, p.w].map((n) => Math.round(n * 1e5) / 1e5);

const readFrame = (frame: XRFrame, space: XRReferenceSpace) => {
  const pose = frame.getViewerPose(space);
  const layer = frame.session.renderState.baseLayer;
  const views = (pose?.views ?? []).map((view) => {
    const m = view.projectionMatrix;
    const vp = layer?.getViewport(view);
    return {
      eye: view.eye,
      viewport: vp ? { x: vp.x, y: vp.y, width: vp.width, height: vp.height } : null,
      fovYDegrees: Math.round(((2 * Math.atan(1 / m[5]) * 180) / Math.PI) * 1000) / 1000,
      fovXDegrees: Math.round(((2 * Math.atan(1 / m[0]) * 180) / Math.PI) * 1000) / 1000,
      position: v3(view.transform.position),
    };
  });
  const sources = Array.from(frame.session.inputSources).map((src) => {
    const grip = src.gripSpace ? frame.getPose(src.gripSpace, space) : null;
    const ray = frame.getPose(src.targetRaySpace, space);
    const joint = (name: XRHandJoint) => {
      const js = src.hand?.get(name);
      const jp = js && frame.getJointPose ? frame.getJointPose(js, space) : null;
      return jp ? { position: v3(jp.transform.position), radius: Math.round((jp.radius ?? 0) * 1e5) / 1e5 } : null;
    };
    const thumb = joint("thumb-tip");
    const index = joint("index-finger-tip");
    return {
      handedness: src.handedness,
      targetRayMode: src.targetRayMode,
      profiles: Array.from(src.profiles),
      hand: !!src.hand,
      joints: src.hand ? src.hand.size : 0,
      grip: grip ? { position: v3(grip.transform.position), orientation: q4(grip.transform.orientation) } : null,
      targetRay: ray ? { position: v3(ray.transform.position), orientation: q4(ray.transform.orientation) } : null,
      wrist: joint("wrist"),
      thumbTip: thumb,
      indexTip: index,
      thumbToIndexM: thumb && index ? Math.round(Math.hypot(...thumb.position.map((p, i) => p - index.position[i])) * 1e5) / 1e5 : null,
      buttons: src.gamepad ? src.gamepad.buttons.map((b) => Math.round(b.value * 1000) / 1000) : null,
    };
  });
  return {
    xrFrame: xrFrameCount,
    viewer: pose ? { position: v3(pose.transform.position), orientation: q4(pose.transform.orientation) } : null,
    views,
    sources,
  };
};

const api = {
  ready: (async () => {
    if (wantXr) await startEmulator();
    return true;
  })(),
  info: () => {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      mode: wantXr ? "emulator" : "plain",
      three: THREE.REVISION,
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "unknown",
      userAgent: navigator.userAgent,
      canvas: { width: canvas.width, height: canvas.height },
      window: { width: window.innerWidth, height: window.innerHeight },
      antialias,
      shadowMapSize: shadowSize,
      shadowMapType: "PCFShadowMap",
      toneMapping: "ACESFilmic",
      seed,
      pointsAsked: points,
      shapes: shapeNames.length,
      shapeNames,
      heads: heads.map((h, i) => ({
        name: h.name,
        vertices: builds[i].vertices,
        triangles: builds[i].triangles,
        morphTargets: h.morphTargetInfluences?.length ?? 0,
        morphNamesMatch: shapeNames.every((n, k) => h.morphTargetDictionary?.[n] === k),
        morphFloatMb: Math.round((builds[i].morphBytes / 2 ** 20) * 10) / 10,
      })),
      buildMs: Math.round(buildMs),
      emulator: emulator
        ? {
            package: "iwer",
            version: emulator.version,
            profile: emulator.profile,
            stereoEnabled: emulator.device.stereoEnabled,
            ipdM: emulator.device.ipd,
            fovyDegrees: (emulator.device.fovy * 180) / Math.PI,
            frameClearEnabled: emulator.device.frameClearEnabled,
            supportedFrameRates: emulator.device.supportedFrameRates,
            sessionFrameRate: session?.frameRate ?? null,
            enabledFeatures: session?.enabledFeatures ? Array.from(session.enabledFeatures) : null,
            presenting: renderer.xr.isPresenting,
          }
        : null,
    };
  },
  /** null: 8 to 12 shapes a head by the formula. A number: exactly that many a head. */
  setActive: (n: number | null) => {
    fixedActive = n;
  },
  /** Hides or shows the three heads, to time the room, table and lamp alone. */
  setHeadsVisible: (visible: boolean) => {
    for (const h of heads) h.visible = visible;
  },
  setFrame: (n: number) => {
    frameNumber = n;
  },
  step,
  /** Draws `count` frames, one task each, and returns their records. */
  run: async (count: number, wantStillOnLast: "none" | "full" | "left" = "none") => {
    const frames: FrameResult[] = [];
    for (let i = 0; i < count; i++) {
      frames.push(step(i === count - 1 ? wantStillOnLast : "none"));
      await yieldTask();
    }
    return frames;
  },
  /** Steps one XR frame and returns what the session's XRFrame says (poses, views, input sources). */
  stepAndRead: () => {
    probe = readFrame;
    probeResult = null;
    const r = stepXr("none");
    probe = null;
    return { read: probeResult as ReturnType<typeof readFrame>, drawMs: r.drawMs, stepMs: r.stepMs };
  },
  events: () => events.slice(),
  /** The emulated device, for a script to set head, hands and controllers. Only present with ?xr=emulator. */
  device: () => emulator?.device ?? null,
  pump: () => emulator?.pump ?? null,
};
(window as unknown as { emuHarness: typeof api }).emuHarness = api;
