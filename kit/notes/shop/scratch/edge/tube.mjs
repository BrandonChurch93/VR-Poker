// Scratch (B4863 (5)): ONE read of the least distance between the flare's tube and the nearest glass, at a tick.
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
const tier = process.argv[2] ?? "rough";
const ticks = (process.argv[3] ?? "950,1500").split(",").map(Number);
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: 1987, query: { preset: "gag.use.flare.strike", shopOneStill: "off" } });
const out = await page.evaluate(async ({ ticks }) => {
  const w = window, v = w.vrPoker;
  const t = await v.makeTake({ preset: "gag.use.flare.strike", seed: 1987 });
  await v.loadTake(t.text);
  let scene = w.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
  const mul = (m, p) => { const e = m.elements, x = p[0], y = p[1], z = p[2]; const ww = e[3] * x + e[7] * y + e[11] * z + e[15]; return [(e[0] * x + e[4] * y + e[8] * z + e[12]) / ww, (e[1] * x + e[5] * y + e[9] * z + e[13]) / ww, (e[2] * x + e[6] * y + e[10] * z + e[14]) / ww]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Ericson's closest point on a triangle.
  const near = (p, a, b, c) => {
    const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a); const d1 = dot(ab, ap), d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(p, b); const d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const q = d1 / (d1 - d3); return [a[0] + q * ab[0], a[1] + q * ab[1], a[2] + q * ab[2]]; }
    const cp = sub(p, c); const d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const q = d2 / (d2 - d6); return [a[0] + q * ac[0], a[1] + q * ac[1], a[2] + q * ac[2]]; }
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const q = (d4 - d3) / (d4 - d3 + (d5 - d6)); return [b[0] + q * (c[0] - b[0]), b[1] + q * (c[1] - b[1]), b[2] + q * (c[2] - b[2])]; }
    const den = 1 / (va + vb + vc), vv = vb * den, ww = vc * den; return [a[0] + ab[0] * vv + ac[0] * ww, a[1] + ab[1] * vv + ac[1] * ww, a[2] + ab[2] * vv + ac[2] * ww];
  };
  const tris = (geo, world) => { const p = geo.attributes.position, ix = geo.index, n = ix ? ix.count : p.count, pts = []; for (let i = 0; i < p.count; i++) pts.push(mul(world, [p.getX(i), p.getY(i), p.getZ(i)])); const tr = []; for (let i = 0; i + 2 < n; i += 3) tr.push([ix ? ix.getX(i) : i, ix ? ix.getX(i + 1) : i + 1, ix ? ix.getX(i + 2) : i + 2]); return { pts, tr }; };
  const least = (A, B) => { let best = [1e9, null, null]; for (const p of A.pts) for (const t of B.tr) { const q = near(p, B.pts[t[0]], B.pts[t[1]], B.pts[t[2]]); const dd = Math.hypot(...sub(p, q)); if (dd < best[0]) best = [dd, p, q]; } return best; };
  const box = (pts) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of pts) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], p[c]); hi[c] = Math.max(hi[c], p[c]); } return { lo, hi }; };
  const res = [];
  for (const tick of ticks) {
    await v.still("eyes", tick / 2);
    scene.updateMatrixWorld(true);
    const flares = [], glasses = [];
    scene.traverse((o) => {
      if (!o.isMesh) return;
      let p = o, shown = true, path = [], fx = false, prop = false;
      while (p) { if (!p.visible) shown = false; if (typeof p.name === "string") { if (p.name.startsWith("shop.flare")) fx = true; if (/flare/.test(p.name)) prop = true; } if (path.length < 5) path.push(p.name || p.type); p = p.parent; }
      if (prop && !fx) flares.push({ path: path.join(" < "), shown, layers: o.layers.mask, g: shown && o.layers.mask ? tris(o.geometry, o.matrixWorld) : null });
      if (o.isInstancedMesh && o.name === "every glass" && shown) {
        const M = o.matrixWorld.clone(), I = o.matrixWorld.clone();
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I); const W = M.clone().multiply(I); const g = tris(o.geometry, W); const b = box(g.pts); if (b.hi[0] - b.lo[0] < 1e-6) continue; glasses.push({ i, g, b }); }
      }
    });
    const rows = [];
    for (const f of flares) {
      if (!f.g) { rows.push({ flare: f.path, shown: f.shown, layers: f.layers }); continue; }
      const fb = box(f.g.pts);
      const each = glasses.map((gl) => { const a = least(f.g, gl.g), b = least(gl.g, f.g); const m = a[0] <= b[0] ? { d: a[0], onFlare: a[1], onGlass: a[2] } : { d: b[0], onFlare: b[2], onGlass: b[1] };
        // flare's points inside the glass's upright round: within its box's height and within its radius of its axis
        const cx = (gl.b.lo[0] + gl.b.hi[0]) / 2, cz = (gl.b.lo[2] + gl.b.hi[2]) / 2, rad = (gl.b.hi[0] - gl.b.lo[0]) / 2;
        const inside = f.g.pts.filter((p) => p[1] >= gl.b.lo[1] && p[1] <= gl.b.hi[1] && Math.hypot(p[0] - cx, p[2] - cz) <= rad).length;
        return { glass: gl.i, box: gl.b, ...m, inside, of: f.g.pts.length }; }).sort((x, y) => x.d - y.d);
      rows.push({ flare: f.path, shown: true, box: fb, verts: f.g.pts.length, glasses: each.slice(0, 3) });
    }
    res.push({ tick, glasses: glasses.length, rows });
  }
  return res;
}, { ticks });
await close();
const f = (p) => p ? p.map((q) => q.toFixed(4)).join(" ") : "-";
for (const r of out) { console.log(`${tier} tick ${r.tick}: glasses shown ${r.glasses}`);
  for (const row of r.rows) { if (!row.box) { console.log(`  ${row.flare}: shown ${row.shown} layers ${row.layers}`); continue; }
    console.log(`  ${row.flare}: ${row.verts} points, box ${f(row.box.lo)} to ${f(row.box.hi)}`);
    for (const g of row.glasses) console.log(`    glass ${g.glass}: box ${f(g.box.lo)} to ${f(g.box.hi)}; least distance ${(g.d * 1000).toFixed(2)} mm, on the flare at ${f(g.onFlare)}, on the glass at ${f(g.onGlass)}; flare's points inside the glass's upright round ${g.inside} of ${g.of}`); } }
