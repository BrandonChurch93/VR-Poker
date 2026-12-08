// `npx tsx pipeline/heads/donnie/tripo/neck_px_in_the_mouth.tool.ts --out O.json (--file E1.08.json --frame 19 | --laugh) [--down 30] [--head H.glb] [--marks M.json]`
// WHERE the px of tests/scene.donnie.mouth-neck.test.ts stand (B3354): the same count as that test (the join's own: his body and
// the rough head of public/assets/men joined by the game's joiner, posed by the game's drawAt at the page's still, the seat's
// camera 0,1.25,0.898 -> 0.827,1.26,0 at 26.3, 1280 x 720, the cut x 500, y 450, 220 x 160), at ONE mouth, with what stands
// nearest the eye told apart px by px: 0 nothing, 2 his body, 10 the head draw's skin (_PART 0), 11 to 15 the mouth piece's
// parts (_PART 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 hollow), 16 another draw of the head's file. Run it from the
// root of a tree that holds the join's src (it is copied there; the file's place is the same). --head reads another rough head
// file in the place of public/assets/men/donnie-head.rough.glb. --marks: a JSON list of rest places [x, y, z] in mm of the head
// draw's vertices; a skin triangle with a corner at one of them (within 0.02 mm) is told apart as 19.
// For every px of his body inside the opening it prints the classes of its 8 neighbours and, on its line of sight, the nearest
// triangle of the head's file BEHIND the body (its class, how far behind in mm) and the nearest BEFORE it, which is not drawn from
// the eye's side (its class, mm before, its three vertices in the file laid, their rest places in mm, how many stand at a mark). It measures and prints; it judges nothing.
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../../../src/core/config";
import { emptyWorld } from "../../../../src/core/world";
import { faceAt } from "../../../../src/faces";
import { headOf } from "../../../../src/faces/head";
import { LAUGH_MIX_BY_MAN } from "../../../../src/faces/live";
import { readPerformance } from "../../../../src/faces/performance";
import type { FaceWorld } from "../../../../src/faces/types";
import { joinDonnie, seatDonnie } from "../../../../src/scenes/donnie/built/man";

const flag = (n: string): string | null => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? (process.argv[i + 1] ?? null) : null; };
const SEED = 1987, TICK = 4482;
const DONNIE_AT_THE_STILL = JSON.parse(readFileSync("tests/scene.donnie.mouth-neck.test.ts", "utf8").match(/const DONNIE_AT_THE_STILL = (\{.*\});?\n/)![1]!.replace(/;$/, ""));
const PLACE = [0, 1.25, 0.898], AIM = [0.827, 1.26, 0.0], FOV = 26.3, W = 1280, H = 720, CUT = { x: 500, y: 450, w: 220, h: 160 }, NEAR = 0.05, FAR = 50;
const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => { const b = readFileSync(file); new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no); });
};
const headPath = flag("head") ?? "public/assets/men/donnie-head.rough.glb";
const [body, headFile] = await Promise.all([parseGlb("public/assets/men/donnie-body.rough.glb"), parseGlb(headPath)]);
const head = headOf("Donnie", "rough", headFile.scene);
const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
seatDonnie(m, config);
const world = emptyWorld(config, SEED);
world.tick = TICK;
(world.men as unknown as Record<string, unknown>).Donnie = JSON.parse(JSON.stringify(DONNIE_AT_THE_STILL));
const face = m.drawAt(world, TICK).face;
const downNow = (): number => (Math.asin(-new THREE.Vector3(0, 0, 1).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion())).y) * 180) / Math.PI;

// the mouth: a frame of a spoken file as the test reads it, or the laugh's peak
let mouth: Record<string, number> = {};
let name = "";
if (process.argv.includes("--laugh")) {
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) mouth[k] = (mouth[k] ?? 0) + (v ?? 0);
  for (const [k, v] of Object.entries(mix.pulse)) mouth[k] = Math.min(1, (mouth[k] ?? 0) + (v ?? 0));
  name = "the laugh's peak";
} else {
  const f = flag("file")!, i = Number(flag("frame"));
  const perf = readPerformance(JSON.parse(readFileSync(`public/faces/${f}`, "utf8")), () => {})!;
  const w = { seed: SEED, talk: { speaking: [] }, men: { Sal: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 }, Vince: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0 }, Donnie: { action: "idle", lookAt: "You", lookPoint: [0, 1.32, 0.9], lookSince: 0, lineId: perf.id, lineSince: 600 } } } as unknown as FaceWorld;
  const at = faceAt({ man: "Donnie", world: w, tick: 600 + Math.round((i / perf.hz) * config.clock.tickHz), config, performance: perf, stepped: false });
  for (const [k, v] of Object.entries(at.shapes)) if (/^(jaw|viseme_|mouth)/.test(k) && Math.abs(v) > 0.005) mouth[k] = Math.round(v * 1000) / 1000;
  name = `${f} frame ${i}`;
}
const down = flag("down") === null ? null : Number(flag("down"));
const shapes: Record<string, number> = {};
for (const k of Object.keys(face.shapes)) shapes[k] = mouth[k] ?? 0;
let pitch = face.head.pitch;
m.drawAt(world, TICK, { face: { ...face, shapes, head: { ...face.head, pitch } } });
m.root.updateMatrixWorld(true);
if (down !== null) for (let k = 0; k < 6; k++) {
  pitch += ((down - downNow()) * Math.PI) / 180;
  m.drawAt(world, TICK, { face: { ...face, shapes, head: { ...face.head, pitch } } });
  m.root.updateMatrixWorld(true);
}
const camera = new THREE.PerspectiveCamera(FOV, W / H, NEAR, FAR);
camera.position.set(PLACE[0]!, PLACE[1]!, PLACE[2]!);
camera.lookAt(AIM[0]!, AIM[1]!, AIM[2]!);
camera.updateMatrixWorld(true);
camera.updateProjectionMatrix();

const marks: number[][] = flag("marks") ? JSON.parse(readFileSync(flag("marks")!, "utf8")) : [];
const N = CUT.w * CUT.h;
const kind = new Uint8Array(N), cls = new Uint8Array(N), headOnTheRay = new Uint8Array(N);
const depth = new Float32Array(N).fill(Infinity);
const hits: { i: number; z: number; cls: number; drawn: boolean; tri: number[]; rest: number[][]; marked: number }[] = []; // every triangle of the head's file on every px's ray
const v = new THREE.Vector3();
const hitsWanted = true;
m.root.traverse((o) => {
  const mesh = o as THREE.Mesh;
  if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
  let underHead = false;
  for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) underHead = true;
  const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
  const pos = mesh.geometry.attributes.position, n = pos.count, parts = mesh.geometry.attributes._part;
  const marked = new Uint8Array(n);
  if (underHead && mesh.name === "head" && marks.length) for (let i = 0; i < n; i++) for (const q of marks) if (Math.abs(pos.getX(i) * 1000 - q[0]!) < 0.02 && Math.abs(pos.getY(i) * 1000 - q[1]!) < 0.02 && Math.abs(pos.getZ(i) * 1000 - q[2]!) < 0.02) { marked[i] = 1; break; }
  const sx = new Float64Array(n), sy = new Float64Array(n), sz = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    mesh.getVertexPosition(i, v);
    v.applyMatrix4(mesh.matrixWorld).project(camera);
    sx[i] = ((v.x + 1) / 2) * W - CUT.x; sy[i] = ((1 - v.y) / 2) * H - CUT.y; sz[i] = v.z;
  }
  const index = mesh.geometry.index, count = index ? index.count : n;
  const at = (k: number): number => (index ? index.getX(k) : k);
  for (let t = 0; t < count; t += 3) {
    const a = at(t), b = at(t + 1), c = at(t + 2);
    const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area === 0) continue;
    const notDrawn = (material.side === THREE.FrontSide && area > 0) || (material.side === THREE.BackSide && area < 0);
    if (notDrawn && !underHead) continue;
    let c0 = 2;
    if (underHead) {
      if (mesh.name !== "head") c0 = 16;
      else {
        const pk = parts ? Math.max(Math.round(parts.getX(a)), Math.round(parts.getX(b)), Math.round(parts.getX(c))) : 0;
        c0 = pk >= 1 && pk <= 5 ? 10 + pk : marked[a] || marked[b] || marked[c] ? 19 : 10;
      }
    }
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(CUT.w - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(CUT.h - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!;
      const i = y * CUT.w + x;
      if (underHead) { headOnTheRay[i] = 1; if (hitsWanted) hits.push({ i, z, cls: c0, drawn: !notDrawn, tri: [a, b, c], rest: [a, b, c].map((q) => [pos.getX(q), pos.getY(q), pos.getZ(q)].map((u) => Math.round(u * 10000) / 10)), marked: marked[a]! + marked[b]! + marked[c]! }); }
      if (notDrawn) continue;
      if (z < depth[i]!) { depth[i] = z; kind[i] = underHead ? 1 : 2; cls[i] = c0; }
    }
  }
});
// the test's own count: body px that no px of the body joins to the cut's edge, with a triangle of the head on the ray
const seen = new Uint8Array(N), todo: number[] = [];
const push = (x: number, y: number): void => { if (x < 0 || y < 0 || x >= CUT.w || y >= CUT.h) return; const i = y * CUT.w + x; if (kind[i] !== 2 || seen[i]) return; seen[i] = 1; todo.push(i); };
for (let x = 0; x < CUT.w; x++) { push(x, 0); push(x, CUT.h - 1); }
for (let y = 0; y < CUT.h; y++) { push(0, y); push(CUT.w - 1, y); }
while (todo.length) { const i = todo.pop()!; const x = i % CUT.w, y = (i - x) / CUT.w; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
const metres = (z: number): number => (2 * NEAR * FAR) / (FAR + NEAR - z * (FAR - NEAR));
const NAMES: Record<number, string> = { 0: "nothing", 2: "body", 10: "skin", 11: "upper teeth", 12: "lower teeth", 13: "tongue", 14: "gums", 15: "hollow", 16: "another draw of the head's file", 19: "skin at a marked vertex" };
const inside: unknown[] = [];
let outline = 0;
for (let i = 0; i < N; i++) if (kind[i] === 2 && !seen[i]) {
  if (!headOnTheRay[i]) { outline++; continue; }
  const x = i % CUT.w, y = (i - x) / CUT.w;
  const around: Record<string, number> = {};
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { const k = NAMES[cls[(y + dy) * CUT.w + x + dx] ?? 0]!; around[k] = (around[k] ?? 0) + 1; }
  const behind = hits.filter((h) => h.i === i && h.z > depth[i]!).sort((a, b) => a.z - b.z);
  const before = hits.filter((h) => h.i === i && h.z <= depth[i]!).sort((a, b) => b.z - a.z);
  inside.push({ x, y, pictureX: x + CUT.x, pictureY: y + CUT.y, neighbours: around,
    nearestOfTheHeadBehindTheBody: behind[0] ? { is: NAMES[behind[0].cls], drawnFromThisSide: behind[0].drawn, mmBehind: Math.round((metres(behind[0].z) - metres(depth[i]!)) * 10000) / 10 } : null,
    trianglesOfTheHeadOnTheLine: behind.length + before.length,
    nearestOfTheHeadBeforeTheBodyNotDrawn: before[0] ? { is: NAMES[before[0].cls], mmBefore: Math.round((metres(depth[i]!) - metres(before[0].z)) * 10000) / 10, vertices: before[0].tri, restMm: before[0].rest, cornersAtAMark: before[0].marked } : null });
}
const counts: Record<string, number> = {};
for (let i = 0; i < N; i++) { const k = NAMES[cls[i] ?? 0]!; counts[k] = (counts[k] ?? 0) + 1; }
const out = { tool: "pipeline/heads/donnie/tripo/neck_px_in_the_mouth.tool.ts", head: headPath, mouth: name, shapes: mouth, headDownDeg: Math.round(downNow() * 100) / 100, downAsked: down, cut: CUT, picturePx: [W, H], fovDeg: FOV,
  pxNearestTheEyeInTheCut: counts, bodyPxInsideTheOpening: inside.length, outlinePxNotCounted: outline, px: inside, classes: NAMES, map: Array.from(cls) };
writeFileSync(flag("out")!, JSON.stringify(out));
console.log(JSON.stringify({ ...out, map: undefined, classes: undefined }));
