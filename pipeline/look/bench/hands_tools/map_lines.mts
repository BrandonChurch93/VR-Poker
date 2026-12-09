// The lines' way of the sleeve's weave in the seat's picture, reckoned from the mesh's map alone (a software drawer over the
// sleeve's own triangles: no light, no normal map), by cells of a box of a 1360x765 still, with the mesh under each cell.
// Run from the repo dir (needs the tree where armAim has stretch):
//   npx tsx pipeline/look/bench/hands_tools/map_lines.mts <tier> 1 0 x0,y0,x1,y1 <cells across> <px a cell>
import fs from "node:fs";
import * as THREE from "../../../../node_modules/three/build/three.module.js";
import { GLTFLoader } from "../../../../node_modules/three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../../../src/core/config";
import { captureClayHandRest, poseClayHand } from "../../../../src/hands/clay-pose";
import { SLEEVE, armAim } from "../../../../src/hands/sleeve";
const [tier, fineS, peS, pvS, lrS] = process.argv.slice(2);
const fine = Number(fineS), pe = Number(peS), pv = Number(pvS ?? peS), Lr = Number(lrS ?? 0.1);
const g = globalThis as any; g.window = globalThis; g.self = globalThis; g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
const buf = fs.readFileSync(`public/models/hands/right-hand.${tier}.glb`);
const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
const rig = captureClayHandRest(root);
const head = { c: [-0.02890841734374045, 1.2179834337330895, -0.7513890627732653], q: [0.011022326521303919, -0.1736839115862484, 0.001944071501255809, 0.9847378472264363], half: [0.1643, 0.2429, 0.1821] };
const wrist: any = { p: [0.1286091, 0.9343776, 0.3220397], q: [0.0553958, 0.0499754, -0.0028887, 0.9972088], heads: [{ c: head.c, r: Math.max(...head.half), q: head.q, half: head.half }] };
poseClayHand(rig, "right", wrist, 0, [0, 0, 0, 0, 0]);
const stretch = armAim("right", wrist, config).stretch;
root.updateMatrixWorld(true);
const W = 1360, H = 765;
const cam = new THREE.PerspectiveCamera(70, W / H, 0.01, 50); cam.position.set(0, 1.2, 0.9); cam.quaternion.set(-0.0880416, 0, 0, 0.9961168).normalize(); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
const T = tier === "rough" ? { sheetW: 1280, sheetH: 768, x0: 736, row0: 300, tileW: 256, tileH: 256 } : { sheetW: 1024, sheetH: 1024, x0: 0, row0: 256, tileW: 512, tileH: 512 };
const depth = new Float32Array(W * H).fill(Infinity), U = new Float32Array(W * H), V = new Float32Array(W * H), Z = new Float32Array(W * H).fill(-1), FACE = new Int8Array(W * H), MESH = new Int16Array(W * H).fill(-1), CLOTH = new Int8Array(W * H);
const meshNames: string[] = [];
let n0 = 0, sz = 0, sv = 0, szz = 0, szv = 0, tris = 0;
root.traverse((o: any) => {
  if (!o.isSkinnedMesh || /_shadow/i.test(o.name)) return;
  const geo = o.geometry, at = geo.getAttribute("position"), uv = geo.getAttribute("uv"), part = geo.getAttribute("_part"), idx = geo.index;
  const mat = Array.isArray(o.material) ? o.material[0] : o.material;
  const cloth = (i: number) => (part ? Math.round(part.getX(i)) === 1 : /denim/i.test(mat.name));
  const v = new THREE.Vector3();
  // view-space places; triangles cut at a near plane 0.05 m before the eye, then drawn
  const vx = new Float32Array(at.count), vy = new Float32Array(at.count), vz = new Float32Array(at.count);
  for (let i = 0; i < at.count; i++) {
    o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
    vx[i] = v.x; vy[i] = v.y; vz[i] = -v.z;
    const z = at.getZ(i);
    if (uv && cloth(i) && z >= 0.06 && z <= 0.25) { n0++; sz += z; sv += uv.getY(i); szz += z * z; szv += z * uv.getY(i); }
  }
  const f = (H / 2) / Math.tan((35 * Math.PI) / 180), NEAR = 0.05;
  type V = [number, number, number, number, number, number];          // x, y, depth, u, rest z, v
  const meshId = meshNames.push(`${o.name}/${mat.name}`) - 1;
  const draw = (A: V, B: V, C: V, isCloth: boolean) => {
    const P = [A, B, C].map((p) => [W / 2 + (p[0] / p[2]) * f, H / 2 - (p[1] / p[2]) * f, p[2], p[3], p[4], p[5]] as V);
    const [a, b, c] = P as [V, V, V];
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-9 || x1 < x0 || y1 < y0) return;
    tris++;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const wa = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / area, wb = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / area, wc = 1 - wa - wb;
      if (wa < 0 || wb < 0 || wc < 0) continue;
      const ia = wa / a[2], ib = wb / b[2], ic = wc / c[2], d = 1 / (ia + ib + ic), k = y * W + x;
      if (d >= depth[k]!) continue;
      depth[k] = d;
      U[k] = (ia * a[3] + ib * b[3] + ic * c[3]) * d; Z[k] = (ia * a[4] + ib * b[4] + ic * c[4]) * d; V[k] = (ia * a[5] + ib * b[5] + ic * c[5]) * d; FACE[k] = area > 0 ? 1 : -1; MESH[k] = meshId; CLOTH[k] = isCloth ? 1 : 0;
    }
  };
  for (let t = 0; t < idx.count; t += 3) {
    const ids = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
    const isCloth = ids.every(cloth);
    let poly: V[] = ids.map((i) => [vx[i]!, vy[i]!, vz[i]!, uv ? uv.getX(i) : 0, at.getZ(i), uv ? uv.getY(i) : 0] as V);
    const cut: V[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!, q2 = poly[(i + 1) % poly.length]!;
      const pin = p[2] >= NEAR, qin = q2[2] >= NEAR;
      if (pin) cut.push(p);
      if (pin !== qin) { const s = (NEAR - p[2]) / (q2[2] - p[2]); cut.push(p.map((n, j) => n + (q2[j]! - n) * s) as V); }
    }
    for (let i = 1; i + 1 < cut.length; i++) draw(cut[0]!, cut[i]!, cut[i + 1]!, isCloth);
  }
});
const perM = (n0 * szv - sz * sv) / (n0 * szz - sz * sz), v0 = (sv - perM * sz) / n0;
const RU = tier === "rough" ? 235 : 94, RV = tier === "rough" ? 201 : 134;      // the sheet's ribs a unit of u and of v
const ph = new Float32Array(W * H);
for (let k = 0; k < W * H; k++) ph[k] = RU * U[k]! - RV * (V[k]! + (stretch - 1) * Math.max(0, Z[k]! - SLEEVE.forearmM) * perM);
const same = (a: number, b: number) => MESH[a] === MESH[b] && FACE[a] === FACE[b] && CLOTH[a] === CLOTH[b];
const lineAt = (x: number, y: number): string => {
  const k = y * W + x; if (MESH[k]! < 0) return "  --";
  if (!same(k, k + 1) || !same(k, k - 1) || !same(k, k + W) || !same(k, k - W)) return "  ed";
  const gx = (ph[k + 1]! - ph[k - 1]!) / 2, gy = (ph[k + W]! - ph[k - W]!) / 2; if (Math.hypot(gx, gy) > 0.5 || Math.hypot(gx, gy) < 1e-4) return "  jp";
  let a = Math.atan2(gx, -gy) * 180 / Math.PI; a = ((a + 90) % 180 + 180) % 180 - 90;     // the lines' way, down to the right plus
  return a.toFixed(0).padStart(4);
};
const [X0, Y0, X1, Y1] = (process.argv[5] ?? "860,650,1085,764").split(",").map(Number) as [number, number, number, number];
const SX = Number(process.argv[6] ?? 12), SY = Number(process.argv[7] ?? 8);
console.log(`${tier}: stretch ${stretch.toFixed(3)}; meshes ${meshNames.map((n, i) => `${i}=${n}`).join(", ")}; perM ${perM.toFixed(4)}; elbow at z ${SLEEVE.forearmM}, sleeve end ${SLEEVE.endM}, thin ${SLEEVE.thinM}`);
const grid = (name: string, f: (k: number, x: number, y: number) => string) => {
  console.log(name + " (cell px across: " + Array.from({ length: Math.floor((X1 - X0) / SX) + 1 }, (_, i) => i * SX).join(" ") + ")");
  for (let y = Y0; y < Y1; y += SY) console.log(String(y - Y0).padStart(3) + ": " + Array.from({ length: Math.floor((X1 - X0) / SX) + 1 }, (_, i) => f(y * W + X0 + i * SX, X0 + i * SX, y)).join(""));
};
grid("the lines' way by the sheet's weave, deg (down to the right plus; ed = an edge of a part here; jp = the weave's phase jumps)", (_k, x, y) => lineAt(x, y));
grid("mesh, cloth (c) or not (n), front (+) or back (-) of the face seen", (k) => (MESH[k]! < 0 ? "  --" : ` ${MESH[k]}${CLOTH[k] ? "c" : "n"}${FACE[k]! > 0 ? "+" : "-"}`));
grid("metres up the built arm (z), cm", (k) => (MESH[k]! < 0 ? "  --" : (Z[k]! * 100).toFixed(0).padStart(4)));
grid("u of the sheet, hundredths", (k) => (MESH[k]! < 0 ? "  --" : (U[k]! * 100).toFixed(0).padStart(4)));
grid("v of the sheet, hundredths", (k) => (MESH[k]! < 0 ? "  --" : (V[k]! * 100).toFixed(0).padStart(4)));
