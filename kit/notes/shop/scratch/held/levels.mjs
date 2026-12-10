// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5624 (3)). The triangles of each shape in each level the
// files hold today (public/models and public/assets/men: *.rough.glb and *.film.glb), read from the files' own
// accessors. A shape's triangles: the index's count / 3 of each of its primitives (mode 4), or its places / 3.
// Usage: node /tmp/fg/lv/levels.mjs
import { readFileSync, readdirSync } from "node:fs";
const ROOT = "/home/user/workspace/VR-Poker/public";
const files = [];
for (const d of ["models/hands", "models/room", "models/table", "assets/men"]) for (const f of readdirSync(`${ROOT}/${d}`)) if (f.endsWith(".glb")) files.push(`${d}/${f}`);
const read = (p) => {
  const b = readFileSync(`${ROOT}/${p}`);
  const g = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
  const out = new Map();
  const skinned = new Set((g.nodes ?? []).filter((n) => n.mesh !== undefined && n.skin !== undefined).map((n) => n.mesh));
  const nodeOf = new Map(); (g.nodes ?? []).forEach((n) => { if (n.mesh !== undefined && !nodeOf.has(n.mesh)) nodeOf.set(n.mesh, n.name); });
  (g.meshes ?? []).forEach((m, i) => {
    let t = 0, morphs = 0;
    for (const pr of m.primitives) { if ((pr.mode ?? 4) !== 4) continue; t += (pr.indices !== undefined ? g.accessors[pr.indices].count : g.accessors[pr.attributes.POSITION].count) / 3; morphs = Math.max(morphs, (pr.targets ?? []).length); }
    const name = nodeOf.get(i) ?? m.name ?? `mesh ${i}`;
    const was = out.get(name) ?? { t: 0, prims: 0, skinned: false, morphs: 0 };
    out.set(name, { t: was.t + t, prims: was.prims + m.primitives.length, skinned: was.skinned || skinned.has(i), morphs: Math.max(was.morphs, morphs) });
  });
  return out;
};
const things = [...new Set(files.map((f) => f.replace(/\.(rough|film)\.glb$/, "")))];
for (const th of things) {
  const r = files.includes(`${th}.rough.glb`) ? read(`${th}.rough.glb`) : null, f = files.includes(`${th}.film.glb`) ? read(`${th}.film.glb`) : null;
  const names = [...new Set([...(r ? r.keys() : []), ...(f ? f.keys() : [])])];
  const sum = (m) => (m ? [...m.values()].reduce((a, x) => a + x.t, 0) : null);
  console.log(`FILE ${th}: rough ${sum(r) ?? "none"} triangles in ${r ? r.size : 0} shapes; film ${sum(f) ?? "none"} in ${f ? f.size : 0}`);
  names.sort((a, b) => ((r?.get(b)?.t ?? 0) - (r?.get(a)?.t ?? 0)) || ((f?.get(b)?.t ?? 0) - (f?.get(a)?.t ?? 0)));
  for (const n of names) { const a = r?.get(n), b = f?.get(n); console.log(`  SHAPE ${n}: rough ${a ? a.t : "not in the file"}; film ${b ? b.t : "not in the file"}${(a ?? b).skinned ? "; skinned" : ""}${(a ?? b).morphs ? `; ${(a ?? b).morphs} morphs` : ""}${(a ?? b).prims > 1 ? `; ${(a ?? b).prims} pieces` : ""}`); }
}
