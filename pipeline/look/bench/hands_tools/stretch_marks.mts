#!/usr/bin/env npx tsx
// THE EDGES A GRIP STRETCHES MOST, AND WHERE THEY FALL ON A FRAME FROM THE EYES (ruling B1065, 2).
//
//   npx tsx pipeline/look/bench/hands_tools/stretch_marks.mts --raw <folder of run_views' stretch_* frames> [--tier film] [--top 20]
//
// For each frame stretch_<grip>_<side>_<tier>.png of run_views.ts, its record names the hand's pose and the camera.
// The hand's own file (public/models/hands/<side>-hand.<tier>.glb) is posed here by the page's own poser
// (src/hands/clay-pose.ts) with the same numbers. An edge of the clay is read once; how much longer it lies in the grip
// than as the bones lie in the file is its stretch. The --top longest are written with their ends' pixels on the frame
// (the same plain pinhole as run_views' marks) and which of 11 places along it the eye reaches: a ray from the eye is
// tried against every drawn triangle of the hand's file as posed (the clay, the nails, the cuff, the sleeve, the watch)
// and against the held things (a box, or a disc as its cylinder). Nothing is drawn here: stretch_sheet.py draws.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FiveFingers, HandSide, Pose } from "../../../../src/core/world";
import { captureClayHandRest, poseClayHand } from "../../../../src/hands/clay-pose";

const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
const raw = path.resolve(flag("raw", "out/work/stretch")), tier = flag("tier", "film"), top = Number(flag("top", "20"));
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const groupOf = (bone: string): string =>
  /^thumb-(tip|phalanx-distal)/.test(bone) ? "thumb pad" : /^thumb/.test(bone) ? "thumb root" : /metacarpal|wrist/.test(bone) ? "palm" : /^index/.test(bone) ? "index" : /^middle/.test(bone) ? "middle" : /^ring/.test(bone) ? "ring" : "little";

const g = globalThis as Record<string, unknown>;
g.self ??= globalThis;
g.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });
const v = new THREE.Vector3();
const out: Record<string, unknown> = {};
for (const grip of ["fan", "glass", "chip"]) for (const side of ["left", "right"] as HandSide[]) {
  const name = `stretch_${grip}_${side}`;
  const rec = JSON.parse(fs.readFileSync(path.join(raw, `${name}_${tier}.png.record.json`), "utf8")) as {
    commit: string; camera: { place: V; aim: V; fov: number }; handsDir: string;
    hands: { side: HandSide; wrist: Pose; pinch: number; curl: FiveFingers; around?: number; forearm?: Pose }[];
    things: { kind: string; shape: "box" | "disc"; size: V; pose: Pose }[];
  };
  const h = rec.hands[0]!;
  const file = path.resolve(rec.handsDir, `${side}-hand.${tier}.glb`);
  const buf = fs.readFileSync(file);
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene as never);
  let clay: THREE.SkinnedMesh | undefined; const drawn: THREE.Mesh[] = [];
  gltf.scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh; if (!m.isMesh) return;
    if (m.isSkinnedMesh && (/hand_clay/.test(o.name + " " + (o.parent?.name ?? "")) || o.name === `${side}_hand`)) clay = m;
    if (!/shadow/.test(o.name)) drawn.push(m);
  });
  if (!clay) throw new Error(`no clay mesh in ${file}`);
  const part = clay.geometry.getAttribute("_part"), si = clay.geometry.getAttribute("skinIndex"), sw = clay.geometry.getAttribute("skinWeight"), ix = clay.geometry.index!;
  const isClay = (i: number) => !part || Math.round(part.getX(i)) === 0;
  const where = (m: THREE.Mesh): Float64Array => {
    const n = m.geometry.getAttribute("position").count, p = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; }
    return p;
  };
  const settle = () => { rig.root.updateMatrixWorld(true); for (const m of drawn) (m as THREE.SkinnedMesh).skeleton?.update(); };
  settle();
  const bind = where(clay);
  poseClayHand(rig, side, h.wrist, h.pinch, h.curl, h.around ?? 0, h.forearm);
  settle();
  const posed = where(clay);
  // On the rough tier the rig folds the shadow pass's hand into the same geometry, after the drawn one
  // (geometry.userData.shadowHand.main: where the drawn hand's index ends). Only the drawn hand is read here: its
  // edges, and its triangles as what hides an edge. (Before this the shadow hand's 4,965 edges were counted in.)
  const mainEnd = Math.min(ix.count, (clay.geometry.userData.shadowHand as { main: number } | undefined)?.main ?? ix.count);
  // the clay's edges, once each
  const seen = new Set<number>(); const edges: { a: number; b: number; bindMm: number; posedMm: number; longerMm: number }[] = [];
  const n = si.count; const len = (p: Float64Array, a: number, b: number) => Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!);
  for (let t = 0; t < mainEnd; t += 3) {
    const tri = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)]; if (!tri.every(isClay)) continue;
    for (let e = 0; e < 3; e++) { const a = Math.min(tri[e]!, tri[(e + 1) % 3]!), b = Math.max(tri[e]!, tri[(e + 1) % 3]!), key = a * n + b; if (seen.has(key)) continue; seen.add(key);
      const was = len(bind, a, b), now = len(posed, a, b); edges.push({ a, b, bindMm: was * 1000, posedMm: now * 1000, longerMm: (now - was) * 1000 }); }
  }
  edges.sort((p, q) => q.longerMm - p.longerMm);
  // what can hide an edge from the eye: every drawn triangle of the file as posed, and the held things
  const tris: Float64Array[] = drawn.filter((m) => m.visible && (m.parent?.visible ?? true)).map((m) => {
    const p = m === clay ? posed : where(m), index = m.geometry.index!, end = m === clay ? mainEnd : index.count; const t = new Float64Array(end * 3);
    for (let i = 0; i < end; i++) { const k = index.getX(i); t[i * 3] = p[k * 3]!; t[i * 3 + 1] = p[k * 3 + 1]!; t[i * 3 + 2] = p[k * 3 + 2]!; }
    return t;
  });
  const eye = rec.camera.place;
  const hitsHand = (to: V): boolean => {
    const d = sub(to, eye), far = Math.hypot(...d), dir: V = [d[0] / far, d[1] / far, d[2] / far];
    for (const t of tris) for (let i = 0; i < t.length; i += 9) {
      const a: V = [t[i]!, t[i + 1]!, t[i + 2]!], e1: V = [t[i + 3]! - a[0], t[i + 4]! - a[1], t[i + 5]! - a[2]], e2: V = [t[i + 6]! - a[0], t[i + 7]! - a[1], t[i + 8]! - a[2]];
      const pv = cross(dir, e2), det = dot(e1, pv); if (Math.abs(det) < 1e-14) continue;
      const tv = sub(eye, a), u = dot(tv, pv) / det; if (u < 0 || u > 1) continue;
      const qv = cross(tv, e1), w = dot(dir, qv) / det; if (w < 0 || u + w > 1) continue;
      const along = dot(e2, qv) / det; if (along > 0.001 && along < far - 0.0007) return true;
    }
    return false;
  };
  const hitsThing = (to: V): string | null => {
    for (const th of rec.things) {
      const q = new THREE.Quaternion(...th.pose.q).invert();
      const o = new THREE.Vector3(...sub(eye, th.pose.p)).applyQuaternion(q), e = new THREE.Vector3(...sub(to, th.pose.p)).applyQuaternion(q);
      // 200 steps along the ray, short of the edge by 0.7 mm: inside the box, or inside the disc's cylinder (its axis y)
      const far = o.distanceTo(e);
      for (let k = 1; k < 200; k++) { const f = (k / 200) * (1 - 0.0007 / far), x = o.x + (e.x - o.x) * f, y = o.y + (e.y - o.y) * f, z = o.z + (e.z - o.z) * f;
        if (Math.abs(y) > th.size[1] / 2) continue;
        if (th.shape === "disc" ? Math.hypot(x, z) <= th.size[0] / 2 : Math.abs(x) <= th.size[0] / 2 && Math.abs(z) <= th.size[2] / 2) return th.kind; }
    }
    return null;
  };
  const W = 2720, H = 1530; // the seat still's size (config formats.seatStill), as run_views draws the seat page
  const fwd = norm(sub(rec.camera.aim, eye)), right = norm(cross(fwd, [0, 1, 0])), upward = cross(right, fwd), focal = H / 2 / Math.tan((rec.camera.fov * Math.PI) / 360);
  const px = (p: V): [number, number] => { const d = sub(p, eye), z = dot(d, fwd); return [+(W / 2 + (dot(d, right) / z) * focal).toFixed(1), +(H / 2 - (dot(d, upward) / z) * focal).toFixed(1)]; };
  const at = (i: number): V => [posed[i * 3]!, posed[i * 3 + 1]!, posed[i * 3 + 2]!];
  const boneOf = (i: number) => { let best = 0, bw = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > bw) { bw = sw.getComponent(i, k); best = si.getComponent(i, k); } return clay!.skeleton.bones[best]?.name ?? ""; };
  // an edge is tried at 11 places along it (5 to 95 in 100 of its length): a stretched edge runs through the hand
  // while its ends lie on the skin, and what shows of it is the part the eye reaches
  const PARTS = 11;
  const rows = edges.slice(0, top).map((e) => {
    const a = at(e.a), b = at(e.b), on = (f: number): V => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    const pa = px(a), pb = px(b), pm = px(on(0.5));
    const parts = Array.from({ length: PARTS }, (_, k) => { const f = 0.05 + (0.9 * k) / (PARTS - 1), p = on(f), q = px(p); const inFrame = q[0] >= 0 && q[0] < W && q[1] >= 0 && q[1] < H; return { f: +f.toFixed(3), inFrame, hiddenBy: hitsHand(p) ? "the hand's own surface" : hitsThing(p) }; });
    const seen = parts.filter((x) => x.inFrame && !x.hiddenBy).length;
    return { bindMm: +e.bindMm.toFixed(2), posedMm: +e.posedMm.toFixed(2), longerMm: +e.longerMm.toFixed(2), bones: [boneOf(e.a), boneOf(e.b)], groups: [groupOf(boneOf(e.a)), groupOf(boneOf(e.b))], px: [pa, pb], middlePx: pm,
      parts: parts.map((x) => (!x.inFrame ? "out" : x.hiddenBy === "the hand's own surface" ? "hand" : x.hiddenBy ? "thing" : "seen")), partsSeen: seen, seenShare: +(seen / PARTS).toFixed(2), seenFromTheEye: seen > 0 };
  });
  // the hand's outline box on the frame, for the sheet's crop
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) if (isClay(i)) { const p = px(at(i)); if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const over2 = edges.filter((e) => e.longerMm > 2).length;
  out[name] = { frame: `${name}_${tier}.png`, frameCommit: rec.commit, file: path.relative(process.cwd(), file), pose: { pinch: h.pinch, curl: h.curl, around: h.around ?? 0 }, camera: rec.camera, edges: edges.length, longerByOver2Mm: over2, mostMm: +edges[0]!.longerMm.toFixed(2), clayBoxPx: [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)], top: rows,
    seenOfTop: rows.filter((r) => r.seenFromTheEye).length, whollyBehindTheHand: rows.filter((r) => r.parts.every((x) => x === "hand")).length, whollyHidden: rows.filter((r) => !r.seenFromTheEye).length, seenShareOfTop: +(rows.reduce((p, r) => p + r.seenShare, 0) / rows.length).toFixed(3) };
  const o = out[name] as { seenOfTop: number; whollyBehindTheHand: number; whollyHidden: number; seenShareOfTop: number };
  console.log(`[stretch] ${name}: ${edges.length} edges, ${over2} longer by over 2 mm, the most ${edges[0]!.longerMm.toFixed(1)} mm; of the ${top} longest: ${o.seenOfTop} with a part the eye reaches, ${o.whollyHidden} wholly hidden (${o.whollyBehindTheHand} wholly behind the hand's own surface), ${(o.seenShareOfTop * 100).toFixed(0)} in 100 of their ${PARTS * top} tried places reached; groups ${[...new Set(rows.flatMap((r) => r.groups))].join(", ")}`);
}
fs.writeFileSync(path.join(raw, `stretch_marks_${tier}.json`), JSON.stringify(out, null, 1) + "\n");
