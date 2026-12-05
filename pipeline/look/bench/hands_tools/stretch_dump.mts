// THE CLAY AS POSED IN THE THREE GRIPS, WRITTEN OUT (for knuckle_sheet.py and for trials of a folder of hand files).
// For each grip of the stretch frames (fan, glass, chip; left and right) the drawn hand's clay is posed by the page's
// poser with the pose the frame's record holds; its points as they lie in the file and as posed, its edges sorted by how
// much longer the pose makes them, and the bones' names go to <dump>/<grip>_<side>_<tier>.{bind.f32,posed.f32,edges.f64,bones.json}.
//   npx tsx pipeline/look/bench/hands_tools/stretch_dump.mts [--dir public/models/hands] --tier rough|film [--raw out/work/stretch] [--dump <folder>] [--top 20] [--json f]
// On the rough tier only the drawn hand is read (the rig folds the shadow pass's hand into the same geometry).
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { captureClayHandRest, poseClayHand } from "../../../../src/hands/clay-pose";
const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
const dir = path.resolve(flag("dir", "public/models/hands")), tier = flag("tier", "film"), dump = flag("dump", ""), top = Number(flag("top", "20")), raw = flag("raw", "out/work/stretch");
const g = globalThis as Record<string, unknown>; g.self ??= globalThis; g.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });
const v = new THREE.Vector3(); const res: Record<string, unknown> = {};
for (const grip of ["fan", "glass", "chip"]) for (const side of ["left", "right"]) {
  const rec = JSON.parse(fs.readFileSync(path.join(raw, `stretch_${grip}_${side}_rough.png.record.json`), "utf8"));
  const h = rec.hands[0];
  const buf = fs.readFileSync(path.join(dir, `${side}-hand.${tier}.glb`));
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene as never);
  let clay: THREE.SkinnedMesh | undefined;
  gltf.scene.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isMesh && m.isSkinnedMesh && (/hand_clay/.test(o.name + " " + (o.parent?.name ?? "")) || o.name === `${side}_hand`)) clay = m; });
  if (!clay) throw new Error("no clay");
  const part = clay.geometry.getAttribute("_part"), si = clay.geometry.getAttribute("skinIndex"), sw = clay.geometry.getAttribute("skinWeight"), ix = clay.geometry.index!;
  const isClay = (i: number) => !part || Math.round(part.getX(i)) === 0;
  const n = si.count; const mainEnd = Math.min(ix.count, (clay.geometry.userData.shadowHand as { main: number } | undefined)?.main ?? ix.count);
  const where = (): Float32Array => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { clay!.getVertexPosition(i, v).applyMatrix4(clay!.matrixWorld); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; } return p; };
  const settle = () => { rig.root.updateMatrixWorld(true); clay!.skeleton.update(); };
  settle(); const bind = where();
  poseClayHand(rig, side as never, h.wrist, h.pinch, h.curl, h.around ?? 0, h.forearm); settle(); const posed = where();
  const seen = new Set<number>(); const edges: number[][] = [];
  const len = (p: Float32Array, a: number, b: number) => Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!);
  for (let t = 0; t < mainEnd; t += 3) { const tri = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)]; if (!tri.every(isClay)) continue;
    for (let e = 0; e < 3; e++) { const a = Math.min(tri[e]!, tri[(e + 1) % 3]!), b = Math.max(tri[e]!, tri[(e + 1) % 3]!), key = a * n + b; if (seen.has(key)) continue; seen.add(key); edges.push([a, b, (len(posed, a, b) - len(bind, a, b)) * 1000, len(bind, a, b) * 1000]); } }
  edges.sort((p, q) => q[2]! - p[2]!);
  const t = edges.slice(0, top);
  res[`${grip}_${side}`] = { edges: edges.length, over2: edges.filter((e) => e[2]! > 2).length, over10: edges.filter((e) => e[2]! > 10).length, most: +edges[0]![2]!.toFixed(2), least: +t[t.length - 1]![2]!.toFixed(2) };
  console.log(`${grip} ${side}: ${edges.length} edges, over 2 mm ${edges.filter((e) => e[2]! > 2).length}, over 10 mm ${edges.filter((e) => e[2]! > 10).length}, over 30 mm ${edges.filter((e) => e[2]! > 30).length}; the ${top} longest ${t[t.length - 1]![2]!.toFixed(2)} to ${edges[0]![2]!.toFixed(2)} mm`);
  if (dump) { fs.mkdirSync(dump, { recursive: true }); const b = `${dump}/${grip}_${side}_${tier}`;
    fs.writeFileSync(`${b}.bind.f32`, Buffer.from(bind.buffer)); fs.writeFileSync(`${b}.posed.f32`, Buffer.from(posed.buffer));
    fs.writeFileSync(`${b}.edges.f64`, Buffer.from(new Float64Array(edges.flat()).buffer));
    fs.writeFileSync(`${b}.bones.json`, JSON.stringify(clay.skeleton.bones.map((x) => x.name))); }
}
if (flag("json", "")) fs.writeFileSync(flag("json", ""), JSON.stringify(res, null, 1));
