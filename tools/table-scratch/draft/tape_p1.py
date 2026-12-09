p='src/scenes/table/draw.ts'
s=open(p).read()
a='''/** Whether a solid shape of the table is drawn into the lamp's shadow picture on a tier. */'''
assert s.count(a)==1
s=s.replace(a,'''/**
 * THE TAPE STANDS CLEAR OF THE RAIL (the lead's B1538, Dec 6, 2026: "the brown rail shows through the grey tape
 * on the front-left rail as a seam 1 px wide"; "the tape stands clear of the rail so that no sample flips: lift
 * it by the least height that ends the flip and say it in mm, or give its material a polygon offset").
 *
 * MEASURED on the two files (tests/table.audit.test.ts reads them the same way): in table.rough.glb the rail's
 * faces stand over the tape's by up to 0.725 mm (2.5 % of the rail's face under the tape): a crossing of the
 * two shapes, drawn the same in every one of 20 draws, not a tie in the depth. In table.film.glb the tape is
 * 0.236 mm or more over the rail everywhere. So the tape is lifted, each corner along its own normal, when
 * the file is loaded: by 1.0 mm on the rough file (0.5 mm leaves the rail over it by 0.217 mm, 0.8 mm leaves
 * it 0.086 mm clear, 1.0 mm leaves it 0.285 mm clear, as much as the film file has) and by nothing on the film
 * file. Not a polygon offset: an offset that hides 0.725 mm from the seat would draw the tape over what stands
 * some 18 mm over it from 3 m, since a step of the depth is that much longer there.
 */
export const TAPE_LIFT_M: Readonly<Record<"rough" | "film", number>> = { rough: 0.001, film: 0 };
/** The corners `positions` (x, y, z in turn), each moved `m` along its own normal: a new array. */
export const liftedAlongNormals = (positions: ArrayLike<number>, normals: ArrayLike<number>, m: number): Float32Array => {
  const out = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i++) out[i] = positions[i]! + normals[i]! * m;
  return out;
};
const liftTape = (g: THREE.BufferGeometry, m: number): void => {
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  if (m === 0 || !p || !n) return;
  const at = new Float32Array(p.count * 3);
  const up = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    at[i * 3] = p.getX(i); at[i * 3 + 1] = p.getY(i); at[i * 3 + 2] = p.getZ(i);
    up[i * 3] = n.getX(i); up[i * 3 + 1] = n.getY(i); up[i * 3 + 2] = n.getZ(i);
  }
  const lifted = liftedAlongNormals(at, up, m);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, lifted[i * 3]!, lifted[i * 3 + 1]!, lifted[i * 3 + 2]!);
  p.needsUpdate = true;
  g.computeBoundingBox();
  g.computeBoundingSphere();
};

'''+a)
a='''      if (obj instanceof THREE.Mesh) {
        ensureBounds(obj.geometry);
        obj.castShadow = tableShapeCasts(obj.name, obj.userData, tier);'''
assert s.count(a)==1
s=s.replace(a,'''      if (obj instanceof THREE.Mesh) {
        if (obj.name === "tablerailtape") liftTape(obj.geometry, TAPE_LIFT_M[set]);
        ensureBounds(obj.geometry);
        obj.castShadow = tableShapeCasts(obj.name, obj.userData, tier);''')
open(p,'w').write(s)

p='tests/table.audit.test.ts'
s=open(p).read()
a='''} from "../src/scenes/table";
'''
assert s.count(a)==1
s=s.replace(a,a+'''import { TAPE_LIFT_M, liftedAlongNormals } from "../src/scenes/table/draw";
''')
s+='''
/**
 * THE TAPE STANDS CLEAR OF THE RAIL (the lead's B1538, Dec 6, 2026). Read from the two files as the page loads
 * them: the tape's corners lifted along their normals by TAPE_LIFT_M (draw.ts), the rail as it is in the file.
 * Every face of the rail is sampled (17 points a side); from each sample a line along the face's own normal
 * meets the tape, or not, within 20 mm: where it meets it, how far the tape is over the rail there. The bar:
 * 0 samples with the rail over the tape, and the tape 0.2 mm or more over the rail everywhere, on both files.
 */
describe("the tape on the rail stands clear of the rail (B1538)", () => {
  const overRail = (file: string, lift: number): { samples: number; least: number; under: number } => {
    const { json, bin } = parseGlb(file);
    const prims = (name: string) => json.meshes!.filter((m) => m.name === name).flatMap((m) => m.primitives);
    const tapeP = prims("table.rail.tape");
    expect(tapeP.length, `${file}: the tape's draws`).toBe(1);
    const tp = liftedAlongNormals(readFloatAccessor(json, bin, tapeP[0]!.attributes.POSITION!), readFloatAccessor(json, bin, tapeP[0]!.attributes.NORMAL!), lift);
    const ti = readIndexAccessor(json, bin, tapeP[0]!.indices!);
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < tp.length; i++) { lo[i % 3] = Math.min(lo[i % 3]!, tp[i]! - 0.01); hi[i % 3] = Math.max(hi[i % 3]!, tp[i]! + 0.01); }
    const ts: number[][] = [];
    for (let f = 0; f < ti.length; f += 3) {
      const a = ti[f]! * 3, b = ti[f + 1]! * 3, c = ti[f + 2]! * 3;
      ts.push([tp[a]!, tp[a + 1]!, tp[a + 2]!, tp[b]! - tp[a]!, tp[b + 1]! - tp[a + 1]!, tp[b + 2]! - tp[a + 2]!, tp[c]! - tp[a]!, tp[c + 1]! - tp[a + 1]!, tp[c + 2]! - tp[a + 2]!]);
    }
    const found: number[] = [];
    for (const prim of prims("table.rail")) {
      const rp = readFloatAccessor(json, bin, prim.attributes.POSITION!);
      const ri = readIndexAccessor(json, bin, prim.indices!);
      for (let f = 0; f < ri.length; f += 3) {
        const A = [0, 1, 2].map((k) => rp[ri[f]! * 3 + k]!);
        const B = [0, 1, 2].map((k) => rp[ri[f + 1]! * 3 + k]!);
        const C = [0, 1, 2].map((k) => rp[ri[f + 2]! * 3 + k]!);
        if ([0, 1, 2].some((k) => Math.max(A[k]!, B[k]!, C[k]!) < lo[k]! || Math.min(A[k]!, B[k]!, C[k]!) > hi[k]!)) continue;
        const e1 = [B[0]! - A[0]!, B[1]! - A[1]!, B[2]! - A[2]!];
        const e2 = [C[0]! - A[0]!, C[1]! - A[1]!, C[2]! - A[2]!];
        let n = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
        const len = Math.hypot(n[0]!, n[1]!, n[2]!);
        if (len < 1e-12) continue;
        n = n.map((v) => v / len);
        const K = 16;
        for (let i = 0; i <= K; i++) for (let k = 0; k <= K - i; k++) {
          const u = i / K, v = k / K;
          const P = [0, 1, 2].map((d) => A[d]! + e1[d]! * u + e2[d]! * v);
          let best = NaN;
          for (const t of ts) {
            // The line P + s n against the tape's face (t[0..2]; sides t[3..5], t[6..8]).
            const hx = n[1]! * t[8]! - n[2]! * t[7]!, hy = n[2]! * t[6]! - n[0]! * t[8]!, hz = n[0]! * t[7]! - n[1]! * t[6]!;
            const det = t[3]! * hx + t[4]! * hy + t[5]! * hz;
            if (Math.abs(det) < 1e-12) continue;
            const sx = P[0]! - t[0]!, sy = P[1]! - t[1]!, sz = P[2]! - t[2]!;
            const uu = (sx * hx + sy * hy + sz * hz) / det;
            if (uu < -1e-9 || uu > 1 + 1e-9) continue;
            const qx = sy * t[5]! - sz * t[4]!, qy = sz * t[3]! - sx * t[5]!, qz = sx * t[4]! - sy * t[3]!;
            const vv = (n[0]! * qx + n[1]! * qy + n[2]! * qz) / det;
            if (vv < -1e-9 || uu + vv > 1 + 1e-9) continue;
            const s = (t[6]! * qx + t[7]! * qy + t[8]! * qz) / det;
            if (Math.abs(s) < 0.02 && (Number.isNaN(best) || Math.abs(s) < Math.abs(best))) best = s;
          }
          if (!Number.isNaN(best)) found.push(best);
        }
      }
    }
    // The rail's faces are wound so that their normals point out of the rail: most samples have the tape on that side.
    const sorted = [...found].sort((a, b) => a - b);
    const sign = sorted[Math.floor(sorted.length / 2)]! < 0 ? -1 : 1;
    const over = found.map((s) => s * sign);
    return { samples: over.length, least: Math.min(...over), under: over.filter((s) => s < 0).length };
  };
  for (const set of ["rough", "film"] as const) {
    it(`table.${set}.glb, the tape lifted ${(TAPE_LIFT_M[set] * 1000).toFixed(1)} mm as the page lifts it: 0 samples of the rail over the tape, the tape 0.2 mm or more over the rail`, () => {
      const file = `public/models/table/table.${set}.glb`;
      const asFiled = overRail(file, 0);
      const r = overRail(file, TAPE_LIFT_M[set]);
      console.log(`MEASURED ${file}: as the file has it, ${asFiled.samples} samples of the rail under the tape, the rail over the tape in ${asFiled.under}, the tape over the rail by ${(asFiled.least * 1000).toFixed(3)} mm at the least; lifted ${(TAPE_LIFT_M[set] * 1000).toFixed(1)} mm: ${r.samples} samples, the rail over the tape in ${r.under}, the tape over the rail by ${(r.least * 1000).toFixed(3)} mm at the least`);
      expect(r.samples, "samples of the rail under the tape").toBeGreaterThan(5000);
      expect(r.under, "samples with the rail over the tape").toBe(0);
      expect(r.least * 1000, "the tape over the rail at the least, mm").toBeGreaterThanOrEqual(0.2);
    });
  }
});
'''
open(p,'w').write(s)
