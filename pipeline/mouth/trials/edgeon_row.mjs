#!/usr/bin/env node
// edgeon_row.mjs <head.glb> <pose.json> [--thin 0.25] [--list n]   (B3787 (b): the row of the dots' cause, in node, no browser, no draw by a page)
// What the dots were traced to (README, 8:29 AM Dec 8): a triangle of the mouth's inside that faces the eye, stands BEHIND the skin and is seen nearly
// edge-on, so that its depth changes by many mm across one px; one sample of a px then shows it through the skin. An offset of the piece's depth by its
// own slope, factor 1, cleared every such dot (B3776): factor 1 sets a triangle back by the change of its depth over one px.
// THE COUNT: the head's one draw is posed as the far frame has it (pose.json: the head's world matrix, the shapes, the eye, the aim, the lens, the frame's
// px) and every px's four sample places (STATED the usual ones: 0.375,0.125 0.875,0.375 0.125,0.625 0.625,0.875) are read by this file's own depth
// buffer. The skin's depth at a sample place = the nearest skin triangle (no corner of _PART 1 to 5... of any part but 0) that faces the eye. A triangle of
// the piece (a corner in _PART 1 to 5) that faces the eye is COUNTED at a sample place it holds if it is behind the skin there by less than its own depth's
// change over one px (the greater of the change across and the change down): that is, exactly where a slope-1 offset is what keeps it behind.
// The row's number: the counted triangles that are thinner than --thin px in the picture (least width = twice the area over the longest side; default a
// quarter px: the edge-on ones). Bar 0. Printed beside, deciding nothing: all counted triangles, by part; the sample places; for each px named in
// pose.json's "dots" whether a counted triangle holds a sample place in it or in a px beside it. Exit 1 if the row's number is over 0.
import { readFileSync } from "node:fs";
const args = process.argv.slice(2); const src = args[0], pose = JSON.parse(readFileSync(args[1], "utf8"));
const opt = (n, d) => (args.includes(n) ? Number(args[args.indexOf(n) + 1]) : d); const THIN = opt("--thin", 0.25), LIST = opt("--list", 12);
const raw = readFileSync(src); const jl = raw.readUInt32LE(12); const g = JSON.parse(raw.subarray(20, 20 + jl).toString("utf8")); const b0 = 20 + jl + 8;
const CT = { 5126: [4, (o) => raw.readFloatLE(o)], 5121: [1, (o) => raw.readUInt8(o)], 5123: [2, (o) => raw.readUInt16LE(o)], 5125: [4, (o) => raw.readUInt32LE(o)] };
const NW = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const view = (bvi, off, ct, n, stride0) => { const bv = g.bufferViews[bvi]; const [sz, rd] = CT[ct]; const st = bv.byteStride || stride0; const out = new Float64Array(n); const per = stride0 / sz; for (let i = 0; i < n; i++) out[i] = rd(b0 + (bv.byteOffset || 0) + off + Math.floor(i / per) * st + (i % per) * sz); return out; };
const acc = (i) => { const a = g.accessors[i]; const w = NW[a.type]; const sz = CT[a.componentType][0]; let out = a.bufferView !== undefined ? view(a.bufferView, a.byteOffset || 0, a.componentType, a.count * w, w * sz) : new Float64Array(a.count * w);
  if (a.sparse) { const sp = a.sparse; const ix = view(sp.indices.bufferView, sp.indices.byteOffset || 0, sp.indices.componentType, sp.count, CT[sp.indices.componentType][0]); const vs = view(sp.values.bufferView, sp.values.byteOffset || 0, a.componentType, sp.count * w, w * sz); for (let k = 0; k < sp.count; k++) for (let c = 0; c < w; c++) out[ix[k] * w + c] = vs[k * w + c]; }
  return out; };
let P = null, part = null, F = null, miss = [];
for (const m of g.meshes) { const tn = (m.extras || {}).targetNames || []; for (const p of m.primitives) { if (P || p.attributes._PART === undefined) continue; P = acc(p.attributes.POSITION); part = Array.from(acc(p.attributes._PART), Math.round); F = Array.from(acc(p.indices));
  for (const [s, w] of Object.entries(pose.shapes)) { const k = tn.indexOf(s); if (k < 0) { miss.push(s); continue; } const d = acc(p.targets[k].POSITION); for (let i = 0; i < P.length; i++) P[i] += w * d[i]; } } }
if (!P) { console.log("no draw with _PART in " + src); process.exit(2); }
const n = P.length / 3, nt = F.length / 3, M = pose.matrix, W = pose.w, H = pose.h; const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const f = norm(sub(pose.aim, pose.eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), k = 1 / Math.tan((pose.fov * Math.PI) / 360);
const sx = new Float64Array(n), sy = new Float64Array(n), dz = new Float64Array(n);
for (let i = 0; i < n; i++) { const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2]; const w = [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; const v = sub(w, pose.eye); const vz = dot(v, f); dz[i] = vz; sx[i] = ((dot(v, r) * k) / (W / H) / vz + 1) / 2 * W; sy[i] = (1 - (dot(v, u) * k) / vz) / 2 * H; }
const SP = [[0.375, 0.125], [0.875, 0.375], [0.125, 0.625], [0.625, 0.875]]; const zs = new Float64Array(W * H * 4).fill(Infinity);
const tri = (t) => { const a = F[3 * t], b = F[3 * t + 1], c = F[3 * t + 2]; const ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], cx = sx[c], cy = sy[c]; const area = 0.5 * ((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)); return { a, b, c, ax, ay, bx, by, cx, cy, area, skin: Math.max(part[a], part[b], part[c]) === 0, ok: dz[a] > 0 && dz[b] > 0 && dz[c] > 0 }; };
const each = (T, fn) => { const d = (T.by - T.cy) * (T.ax - T.cx) + (T.cx - T.bx) * (T.ay - T.cy); if (Math.abs(d) < 1e-12) return; const x0 = Math.max(0, Math.floor(Math.min(T.ax, T.bx, T.cx))), x1 = Math.min(W - 1, Math.floor(Math.max(T.ax, T.bx, T.cx))), y0 = Math.max(0, Math.floor(Math.min(T.ay, T.by, T.cy))), y1 = Math.min(H - 1, Math.floor(Math.max(T.ay, T.by, T.cy)));
  const ia = 1 / dz[T.a], ib = 1 / dz[T.b], ic = 1 / dz[T.c];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let s = 0; s < 4; s++) { const gx = x + SP[s][0], gy = y + SP[s][1]; const w0 = ((T.by - T.cy) * (gx - T.cx) + (T.cx - T.bx) * (gy - T.cy)) / d, w1 = ((T.cy - T.ay) * (gx - T.cx) + (T.ax - T.cx) * (gy - T.cy)) / d, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue; fn(x, y, s, 1 / (w0 * ia + w1 * ib + w2 * ic)); }
  return d; };
let skinFront = 0, pieceFront = 0;
for (let t = 0; t < nt; t++) { const T = tri(t); if (!T.ok || !T.skin || T.area >= 0) continue; skinFront++; each(T, (x, y, s, z) => { const i = (y * W + x) * 4 + s; if (z < zs[i]) zs[i] = z; }); }
const NAME = ["skin", "upper row", "lower row", "tongue", "gum", "hollow", "part 6", "part 7"]; const found = [];
for (let t = 0; t < nt; t++) { const T = tri(t); const pt = Math.max(part[T.a], part[T.b], part[T.c]); if (!T.ok || T.skin || pt > 5 || T.area >= 0) continue; pieceFront++;
  const d = (T.by - T.cy) * (T.ax - T.cx) + (T.cx - T.bx) * (T.ay - T.cy); if (Math.abs(d) < 1e-12) continue; const ia = 1 / dz[T.a], ib = 1 / dz[T.b], ic = 1 / dz[T.c];
  const gxi = ((T.by - T.cy) * (ia - ic) + (T.cy - T.ay) * (ib - ic)) / d, gyi = ((T.cx - T.bx) * (ia - ic) + (T.ax - T.cx) * (ib - ic)) / d; const hits = [];
  each(T, (x, y, s, z) => { const zk = zs[(y * W + x) * 4 + s]; if (!(zk < Infinity) || z <= zk) return; const m = z * z * Math.max(Math.abs(gxi), Math.abs(gyi)); if (z - zk < m) hits.push([x, y, s, (z - zk) * 1000, m * 1000]); });
  if (!hits.length) continue; const e = Math.max(Math.hypot(T.bx - T.ax, T.by - T.ay), Math.hypot(T.cx - T.bx, T.cy - T.by), Math.hypot(T.ax - T.cx, T.ay - T.cy)); found.push({ t, pt, thin: (2 * Math.abs(T.area)) / e, long: e, hits }); }
const thin = found.filter((q) => q.thin < THIN); const by = (L) => NAME.slice(1, 6).map((nm, i) => `${nm} ${L.filter((q) => q.pt === i + 1).length}`).join(", ");
console.log(`${src}\n  ${n} points, ${nt} triangles; shapes named that the file lacks: ${miss.length ? miss.join(", ") : "none"}; pose: ${pose.man}, tick ${pose.tick}, ${pose.fov} degrees, ${W} by ${H}`);
console.log(`  skin triangles facing the eye ${skinFront}; the piece's facing the eye ${pieceFront}`);
console.log(`  counted (behind the skin at a sample place by less than its depth's change over one px): ${found.length} triangles at ${found.reduce((s, q) => s + q.hits.length, 0)} sample places (${by(found)})`);
console.log(`  THE ROW: of them thinner than ${THIN} px in the picture: ${thin.length} triangles at ${thin.reduce((s, q) => s + q.hits.length, 0)} sample places (${by(thin)}); bar 0`);
for (const q of [...thin].sort((a, b) => b.hits.length - a.hits.length).slice(0, LIST)) { const h = q.hits; console.log(`    triangle ${q.t} (${NAME[q.pt]}): ${q.long.toFixed(1)} px long, ${q.thin.toFixed(3)} px thin; ${h.length} sample places, px x ${Math.min(...h.map((v) => v[0]))} to ${Math.max(...h.map((v) => v[0]))}, y ${Math.min(...h.map((v) => v[1]))} to ${Math.max(...h.map((v) => v[1]))}; behind the skin by ${Math.min(...h.map((v) => v[3])).toFixed(1)} to ${Math.max(...h.map((v) => v[3])).toFixed(1)} mm; its depth changes ${Math.min(...h.map((v) => v[4])).toFixed(0)} to ${Math.max(...h.map((v) => v[4])).toFixed(0)} mm over one px`); }
for (const [dx, dy] of pose.dots || []) { const at = (L, rad) => L.filter((q) => q.hits.some((v) => Math.abs(v[0] - dx) <= rad && Math.abs(v[1] - dy) <= rad)).map((q) => `${q.t}${q.thin < THIN ? "" : " (not thin)"}`); console.log(`    the page's dot ${dx},${dy}: counted triangles with a sample place in that px: ${at(found, 0).join(", ") || "none"}; within 1 px: ${at(found, 1).join(", ") || "none"}`); }
process.exit(thin.length ? 1 : 0);
