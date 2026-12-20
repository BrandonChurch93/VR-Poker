// Run from the measured test checkout:
// node --import tsx "$PROOF/mesh.mjs" "$PROOF/full.json"
// Input is the GLASS records from the full run. No hard-coded action times.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const THREE = createRequire(resolve("package.json"))("three");
const { parseGlb } = await import(pathToFileURL(resolve("src/scenes/sal/built/testing.ts")));
const { Vector3, Quaternion, Triangle, Ray } = THREE;

function world(mesh, position, turn) {
  const geometry = mesh.geometry, attr = geometry.getAttribute("position"), idx = geometry.index;
  const vertices = Array.from({ length: attr.count }, (_, i) =>
    new Vector3().fromBufferAttribute(attr, i).applyQuaternion(turn).add(position));
  const triangles = [];
  for (let i = 0; i < idx.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(j => vertices[idx.getX(i + j)]);
    triangles.push(new Triangle(a, b, c));
  }
  return triangles;
}

// An open edge segment crossing the strict interior of the other mesh's
// triangle is a direct witness. Not finding one isn't a separation proof.
function crossings(from, to) {
  const v = new Vector3(), point = new Vector3(), bary = new Vector3(), ray = new Ray();
  let first = null, count = 0;
  for (const [i, f] of from.entries()) for (const [edge, a, b] of [[0, f.a, f.b], [1, f.b, f.c], [2, f.c, f.a]]) {
    const length = v.subVectors(b, a).length();
    if (length < 1e-9) continue;
    ray.set(a, v.normalize());
    for (const [j, t] of to.entries()) {
      if (!ray.intersectTriangle(t.a, t.b, t.c, false, point)) continue;
      const distance = point.distanceTo(a);
      if (distance <= 1e-9 || distance >= length - 1e-9) continue;
      if (!t.getBarycoord(point, bary) || Math.min(...bary.toArray()) <= 1e-7) continue;
      first ??= { i, edge, j, p: point.toArray(), distance, length, bary: bary.toArray() };
      count++;
    }
  }
  return { count, first };
}

// A positive projection gap certifies separation over the whole stack
// height. Clip glass triangles to that slab first, so the wider rim high
// above the stack can't obscure a lower gap. Negative is inconclusive.
function slabGap(stack, glass) {
  const cash = stack.flatMap(t => [t.a, t.b, t.c]);
  const low = Math.min(...cash.map(v => v.y)), high = Math.max(...cash.map(v => v.y));
  function clip(points, y, sign) {
    const kept = [];
    for (let j = 0; j < points.length; j++) {
      const a = points[j], b = points[(j + 1) % points.length];
      const inside = p => sign * (p.y - y) >= 0;
      if (inside(a)) kept.push(a);
      if (inside(a) !== inside(b)) kept.push(a.clone().lerp(b, (y - a.y) / (b.y - a.y)));
    }
    return kept;
  }
  const polygons = glass.map(t => clip(clip([t.a, t.b, t.c], low, 1), high, -1));
  const pieces = polygons.flat();
  if (!pieces.length) return { low, high, empty: true };
  let best = { mm: -Infinity };
  for (const poly of [...polygons, ...stack.map(t => [t.a, t.b, t.c])]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const x = q.z - p.z, z = p.x - q.x, norm = Math.hypot(x, z);
      if (norm < 1e-10) continue;
      const project = v => (x * v.x + z * v.z) / norm;
      const bounds = list => {
        const dots = list.map(project);
        return [Math.min(...dots), Math.max(...dots)];
      };
      const s = bounds(cash), g = bounds(pieces);
      const mm = 1000 * Math.max(s[0] - g[1], g[0] - s[1]);
      if (mm > best.mm) best = { mm, low, high, xz: [x / norm, z / norm], stack: s, glass: g };
    }
  }
  return best;
}

const results = [];
for (const { rig, tier, glass } of JSON.parse(readFileSync(process.argv[2], "utf8"))) {
  if (rig !== "full") throw Error("expected three registered givers");
  const { scene } = await parseGlb("public/models/table/table_props." + tier + ".glb");
  const cash = scene.getObjectByName("tablethingbanded-stack");
  const vessel = scene.getObjectByName("tablethingwhiskey-glass");
  const dims = [cash, vessel].map(m => {
    m.geometry.computeBoundingBox();
    return { name: m.name, triangles: m.geometry.index.count / 3,
      mm: m.geometry.boundingBox.getSize(new Vector3()).multiplyScalar(1000).toArray() };
  });
  const key = glass.evidence.find(r => r.pair[0] === "stack.You.13" && r.t === r.release && r.gap.hit);
  if (!key) throw Error("no matching glass contact");
  const series = glass.evidence.filter(r => r.release === key.release && r.pair[0] === key.pair[0]);
  const samples = [];
  for (const delta of [-1, 0, 0.5, 0.875, 1, 1.0625, 1.5, 2]) {
    const a = series.find(r => r.t === key.release + Math.floor(delta));
    const b = series.find(r => r.t === key.release + Math.ceil(delta));
    const u = delta - Math.floor(delta);
    const pos = k => new Vector3(...a[k]).lerp(new Vector3(...b[k]), u);
    const rot = k => new Quaternion(...a[k]).slerp(new Quaternion(...b[k]), u);
    const s = world(cash, pos("stack"), rot("turn")), g = world(vessel, pos("glass"), rot("glassTurn"));
    samples.push({ t: key.release + delta, cashIntoGlass: crossings(s, g), glassIntoCash: crossings(g, s), slab: slabGap(s, g) });
  }
  results.push({ tier, pair: key.pair, dims, samples });
}
console.log(JSON.stringify(results, null, 2));
