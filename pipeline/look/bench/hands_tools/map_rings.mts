// The sheet's v by centimetres up the built arm, the cloth's vertices by rings. Run from the repo dir: npx tsx pipeline/look/bench/hands_tools/map_rings.mts <tier>
import fs from "node:fs";
import { GLTFLoader } from "../../../../node_modules/three/examples/jsm/loaders/GLTFLoader.js";
const tier = process.argv[2];
const g = globalThis as any; g.window = globalThis; g.self = globalThis; g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
const buf = fs.readFileSync(`public/models/hands/right-hand.${tier}.glb`);
const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
const bins = new Map<number, { n: number; lo: number; hi: number; ulo: number; uhi: number }>();
root.traverse((o: any) => {
  if (!o.isMesh || /_shadow/i.test(o.name)) return;
  const geo = o.geometry, at = geo.getAttribute("position"), uv = geo.getAttribute("uv"), part = geo.getAttribute("_part");
  const mat = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!uv) return;
  for (let i = 0; i < at.count; i++) {
    if (!(part ? Math.round(part.getX(i)) === 1 : /denim/i.test(mat.name))) continue;
    const z = at.getZ(i), b = Math.round(z * 100), v = uv.getY(i), u = uv.getX(i);
    const r = bins.get(b) ?? { n: 0, lo: 9, hi: -9, ulo: 9, uhi: -9 };
    r.n++; r.lo = Math.min(r.lo, v); r.hi = Math.max(r.hi, v); r.ulo = Math.min(r.ulo, u); r.uhi = Math.max(r.uhi, u); bins.set(b, r);
  }
});
console.log(tier + ": cm up the arm: vertices, v least to greatest (u least to greatest)");
for (const b of [...bins.keys()].sort((a, c) => a - c)) { if (b < 18) continue; const r = bins.get(b)!; console.log(`${String(b).padStart(3)}: ${String(r.n).padStart(4)}  v ${r.lo.toFixed(3)} to ${r.hi.toFixed(3)}  (u ${r.ulo.toFixed(2)} to ${r.uhi.toFixed(2)})`); }
