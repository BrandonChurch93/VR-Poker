// B4329 (4) / B4367 (2): Sal rough upper-lip flap hanging over viewer-left upper tooth.
// On rough (_PART == 0), inner upper-lip vertices (rest y in [-74, -64] mm, z >= 45 mm, x in [-26, +22] mm)
// inherited excessive negative jawOpen deltas (-5.0 to -10.9 mm vs film's -0.5 to -7.1 mm) and zero
// sal_laughUpperLip lift on vertices where film lifts +2.88..+2.99 mm, pulling a vertical red flap
// down across the viewer-left upper teeth at F1.03 f124 and D2.10 f9.
// Matched strictly by rest-place geometry (no hardcoded vertex indices) so both bare and mouth-fitted pairs work.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface FlapMetrics {
  jawOpenDropCount: number;
  worstJawOpenDiffMm: number;
  f103MaxSpanYMm: number;
  f103FilmMaxSpanYMm: number;
  d210WorstDiffMm: number;
  d210DropCount: number;
  orphanLaughDropCount: number;
  worstOrphanLaughMm: number;
}

function measureRoughUpperLipFlap(): FlapMetrics {
  const filmPath = resolve("public/assets/men/sal-head.film.glb");
  const roughPath = resolve("public/assets/men/sal-head.rough.glb");
  const script = `
import json, struct, sys
import numpy as np

W_F103 = {
    'jawOpen': 0.2957,
    'mouthSmileLeft': 0.78, 'mouthSmileRight': 0.78,
    'mouthFrownLeft': 0.4, 'mouthFrownRight': 0.4,
    'mouthShrugLower': 0.6,
    'mouthLowerDownLeft': 0.0788, 'mouthLowerDownRight': 0.0788,
    'mouthUpperUpLeft': 0.1183, 'mouthUpperUpRight': 0.1183,
    'cheekSquintLeft': 0.6, 'cheekSquintRight': 0.6,
    'sal_cigarClench': 1.0, 'sal_laughUpperLip': 0.9949,
}
W_D210 = {
    'jawOpen': 0.3963,
    'mouthSmileLeft': 0.6275, 'mouthSmileRight': 0.5647,
    'mouthUpperUpLeft': 0.2314, 'mouthUpperUpRight': 0.1647,
    'mouthLowerDownLeft': 0.0314, 'mouthLowerDownRight': 0.0314,
    'mouthShrugLower': 0.05, 'sal_cigarClench': 1.0,
    'cheekSquintLeft': 0.7882, 'cheekSquintRight': 0.7882,
}

def load(path):
    raw = open(path, 'rb').read()
    jlen = struct.unpack_from('<I', raw, 12)[0]
    gltf = json.loads(raw[20:20+jlen].decode('utf-8'))
    blen = struct.unpack_from('<I', raw, 20+jlen)[0]
    blob = raw[28+jlen : 28+jlen+blen]
    def read_acc(idx):
        acc = gltf['accessors'][idx]; cnt = acc['count']
        c = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[acc['type']]
        dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[acc['componentType']]
        out = np.zeros((cnt, c) if c > 1 else cnt, dtype=dt)
        if 'bufferView' in acc:
            bv = gltf['bufferViews'][acc['bufferView']]
            arr = np.frombuffer(blob, dtype=dt, count=cnt*c, offset=bv.get('byteOffset',0)+acc.get('byteOffset',0))
            out[:] = arr.reshape(cnt, c) if c > 1 else arr
        if 'sparse' in acc:
            sp = acc['sparse']
            ibv = gltf['bufferViews'][sp['indices']['bufferView']]
            idt = {5121:np.uint8,5123:np.uint16,5125:np.uint32}[sp['indices']['componentType']]
            idx_arr = np.frombuffer(blob, dtype=idt, count=sp['count'], offset=ibv.get('byteOffset',0)+sp['indices'].get('byteOffset',0))
            vbv = gltf['bufferViews'][sp['values']['bufferView']]
            val_arr = np.frombuffer(blob, dtype=dt, count=sp['count']*c, offset=vbv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(sp['count'], c)
            out[idx_arr] = val_arr
        return out
    hm = next(m for m in gltf['meshes'] if m.get('extras', {}).get('targetNames'))
    prim = max(hm['primitives'], key=lambda pr: gltf['accessors'][pr['attributes']['POSITION']]['count'])
    names = hm['extras']['targetNames']
    return (
        read_acc(prim['attributes']['POSITION']),
        read_acc(prim['attributes']['_PART']).reshape(-1),
        read_acc(prim['indices']).reshape(-1, 3),
        {n: read_acc(prim['targets'][i]['POSITION']) for i, n in enumerate(names)},
    )

def pose(pos, targs, W):
    out = pos.copy()
    for k, w in W.items():
        if k in targs:
            out += w * targs[k]
    return out

def max_left_span(pos_rest, part, inds, posed):
    ht = inds[(part[inds[:,0]]==0)&(part[inds[:,1]]==0)&(part[inds[:,2]]==0)]
    P = posed[ht] * 1000.0
    R = pos_rest[ht] * 1000.0
    e1 = P[:,1]-P[:,0]; e2 = P[:,2]-P[:,0]
    n = np.cross(e1, e2); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    cx = P[:,:,0].mean(axis=1); cz = P[:,:,2].mean(axis=1)
    ymax = P[:,:,1].max(axis=1); ymin = P[:,:,1].min(axis=1)
    sel = (cx >= -25.0) & (cx <= -10.0) & (cz > 46.0) & (R[:,:,1].max(axis=1) > -72.0) & (R[:,:,1].min(axis=1) >= -73.5) & (n[:,2] > 0.2) & (ymin < -63.5)
    if not sel.any():
        return 0.0
    return float((ymax[sel] - ymin[sel]).max())

f_pos, f_part, f_inds, f_targs = load(sys.argv[1])
r_pos, r_part, r_inds, r_targs = load(sys.argv[2])

f0 = np.where(f_part == 0)[0]
r_cand = np.where(
    (r_part == 0)
    & (r_pos[:,0]*1000.0 >= -26.0) & (r_pos[:,0]*1000.0 <= 22.0)
    & (r_pos[:,1]*1000.0 >= -74.0) & (r_pos[:,1]*1000.0 <= -64.0)
    & (r_pos[:,2]*1000.0 >= 45.0)
)[0]

f_d210 = pose(f_pos, f_targs, W_D210) * 1000.0
r_d210 = pose(r_pos, r_targs, W_D210) * 1000.0
f_f103 = pose(f_pos, f_targs, W_F103)
r_f103 = pose(r_pos, r_targs, W_F103)

jo_diffs = []
d210_diffs = []
for rv in r_cand:
    d = np.linalg.norm(f_pos[f0] - r_pos[rv], axis=1)
    fv = f0[int(np.argmin(d))]
    jo_diffs.append(float((r_targs['jawOpen'][rv, 1] - f_targs['jawOpen'][fv, 1]) * 1000.0))
    r_d210_dy = float(r_d210[rv, 1] - r_pos[rv, 1] * 1000.0)
    f_d210_dy = float(f_d210[fv, 1] - f_pos[fv, 1] * 1000.0)
    d210_diffs.append(r_d210_dy - f_d210_dy)

adj = {i: set() for i in range(len(r_pos))}
for a, b, c in r_inds:
    if r_part[a] == 0 and r_part[b] == 0 and r_part[c] == 0:
        adj[int(a)].update([int(b), int(c)])
        adj[int(b)].update([int(a), int(c)])
        adj[int(c)].update([int(a), int(b)])

r_ul_mm = r_targs['sal_laughUpperLip'][:, 1] * 1000.0
r_mouth = np.where(
    (r_part == 0)
    & (np.abs(r_pos[:, 0] * 1000.0) <= 28.0)
    & (r_pos[:, 1] * 1000.0 >= -82.0) & (r_pos[:, 1] * 1000.0 <= -64.0)
    & (r_pos[:, 2] * 1000.0 >= 44.0)
)[0]
orphan_diffs = []
for rv in r_mouth:
    nbs = list(adj[int(rv)])
    if not nbs:
        continue
    nb_mean = float(np.mean([r_ul_mm[n] for n in nbs]))
    orphan_diffs.append(float(r_ul_mm[rv] - nb_mean))

print(json.dumps({
    "jawOpenDropCount": sum(1 for x in jo_diffs if x < -2.0),
    "worstJawOpenDiffMm": round(min(jo_diffs), 3),
    "f103MaxSpanYMm": round(max_left_span(r_pos, r_part, r_inds, r_f103), 3),
    "f103FilmMaxSpanYMm": round(max_left_span(f_pos, f_part, f_inds, f_f103), 3),
    "d210WorstDiffMm": round(min(d210_diffs), 3),
    "d210DropCount": sum(1 for x in d210_diffs if x < -1.5),
    "orphanLaughDropCount": sum(1 for x in orphan_diffs if x < -1.0),
    "worstOrphanLaughMm": round(min(orphan_diffs), 3),
}))
`;
  const out = execFileSync("python3", ["-c", script, filmPath, roughPath], {
    encoding: "utf-8",
  });
  return JSON.parse(out.trim()) as FlapMetrics;
}

describe("B4329 (4) / B4367 (2): Sal rough upper-lip flap vs film", () => {
  it("rough _PART == 0 upper-lip vertices do not drop > 2.0 mm below film under jawOpen=1", () => {
    const m = measureRoughUpperLipFlap();
    expect(m.jawOpenDropCount, `worstJawOpenDiffMm=${m.worstJawOpenDiffMm}`).toBe(0);
    expect(m.worstJawOpenDiffMm).toBeGreaterThanOrEqual(-2.0);
  });

  it("rough viewer-left upper-lip front-facing tris at F1.03 f124 stay <= 8.5 mm tall (film baseline ~7.9 mm)", () => {
    const m = measureRoughUpperLipFlap();
    expect(m.f103MaxSpanYMm, `film=${m.f103FilmMaxSpanYMm}`).toBeLessThanOrEqual(8.5);
  });

  it("rough upper-lip vertices at D2.10 f9 stay within 1.5 mm below nearest rest film vertex", () => {
    const m = measureRoughUpperLipFlap();
    expect(m.d210DropCount, `d210WorstDiffMm=${m.d210WorstDiffMm}`).toBe(0);
    expect(m.d210WorstDiffMm).toBeGreaterThanOrEqual(-1.5);
  });

  it("rough mouth _PART == 0 vertices have 0 orphaned sal_laughUpperLip drop-spikes (< 1-ring mean - 1.0 mm)", () => {
    const m = measureRoughUpperLipFlap();
    expect(m.orphanLaughDropCount, `worstOrphanLaughMm=${m.worstOrphanLaughMm}`).toBe(0);
    expect(m.worstOrphanLaughMm).toBeGreaterThanOrEqual(-1.0);
  });
});
