#!/usr/bin/env python3
"""fitskin.py <unfitted head.glb> <fitted head.glb>: which of the head's own skin points the mouth's fit moves, at rest and in every shape. No draw.
Each file's draw is read whole (the unfitted head's first primitive with POSITION and targets; the fitted one's primitive with _PART, skin = _PART 0).
A fitted skin point is matched to the unfitted point at the same place at rest (within 1e-6 m; where the unfitted file holds several points at that
place, a seam or another part's point laid on the skin's, the one whose steps over all shapes are nearest is taken; a point with none within 1e-6 m is
matched to the nearest and counted as moved at rest). Printed: points
matched at 0; points whose rest place differs; for every shape the points whose step differs by more than 1e-6 m, their count, the greatest difference,
and the box (x, y, z in mm at rest) they stand in; and the same counts for the points over the eyes' line (rest y over --eyesY mm, default the upper
lip's highest moved point plus 20 mm)."""
import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
def read(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5120: 'i1', 5122: '<i2'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        def view(bvi, o, d, n):
            bv = g['bufferViews'][bvi]; st = bv.get('byteStride'); sz = np.dtype(d).itemsize * w
            if st and st != sz: a = np.frombuffer(raw, 'u1', st * (n // w), b0 + bv.get('byteOffset', 0) + o).reshape(-1, st)[:, :sz].copy(); return np.frombuffer(a.tobytes(), d)
            return np.frombuffer(raw, d, n, b0 + bv.get('byteOffset', 0) + o)
        out = view(ac['bufferView'], ac.get('byteOffset', 0), dt, ac['count'] * w).reshape(-1, w).astype(float) if 'bufferView' in ac else np.zeros((ac['count'], w))
        if 'sparse' in ac:
            sp = ac['sparse']; ix = np.frombuffer(raw, DT[sp['indices']['componentType']], sp['count'], b0 + g['bufferViews'][sp['indices']['bufferView']].get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
            out[ix] = np.frombuffer(raw, dt, sp['count'] * w, b0 + g['bufferViews'][sp['values']['bufferView']].get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, w)
        return out
    best = None
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        for p in m['primitives']:
            if 'targets' not in p: continue
            n = g['accessors'][p['attributes']['POSITION']]['count']
            if best is None or ('_PART' in p['attributes']) or n > best[0]: best = (n, p, tn)
            if '_PART' in p['attributes']: break
    n, p, tn = best; P = acc(p['attributes']['POSITION']); part = acc(p['attributes']['_PART']).ravel().round().astype(int) if '_PART' in p['attributes'] else np.zeros(n, int)
    return P, part, {s: acc(p['targets'][k]['POSITION']) for k, s in enumerate(tn)}, 'KHR_mesh_quantization' in g.get('extensionsUsed', [])
A, pa, TA, qa = read(sys.argv[1]); B, pb, TB, qb = read(sys.argv[2]); skin = np.nonzero(pb == 0)[0]
print(f"unfitted {sys.argv[1]}: {len(A)} points, {len(TA)} shapes, quantized {qa}\nfitted   {sys.argv[2]}: {len(B)} points ({len(skin)} skin, _PART 0), {len(TB)} shapes, quantized {qb}")
tree = cKDTree(A); d, j = tree.query(B[skin]); names = [s for s in TB if s in TA]; SA = np.stack([TA[s] for s in names], 1); SB = np.stack([TB[s] for s in names], 1); many = 0
for n, c in enumerate(tree.query_ball_point(B[skin], 1e-6)):
    if len(c) > 1: many += 1; j[n] = c[int(np.argmin([np.abs(SA[k] - SB[skin[n]]).sum() for k in c]))]
print(f"  skin points with more than one unfitted point at their place: {many}"); print(f"  skin points at an unfitted point's place within 1e-6 m: {(d < 1e-6).sum()} of {len(skin)}; farther: {(d >= 1e-6).sum()} (greatest {d.max() * 1000:.3f} mm)")
far = d >= 1e-6
if far.any():
    q = B[skin][far] * 1000; print(f"    those stand in x {q[:, 0].min():.1f} to {q[:, 0].max():.1f}, y {q[:, 1].min():.1f} to {q[:, 1].max():.1f}, z {q[:, 2].min():.1f} to {q[:, 2].max():.1f} mm")
ey = float(sys.argv[sys.argv.index('--eyesY') + 1]) if '--eyesY' in sys.argv else None
if ey is None:
    jo = TB['jawOpen'][skin]; lipy = B[skin][np.linalg.norm(TB['mouthUpperUpLeft'][skin], axis=1) > 0.5 * np.linalg.norm(TB['mouthUpperUpLeft'][skin], axis=1).max(), 1].max() * 1000; ey = lipy + 20
over = B[skin][:, 1] * 1000 > ey; print(f"  the eyes' line: rest y over {ey:.1f} mm: {over.sum()} skin points; of them moved at rest {int((far & over).sum())}")
tot = 0; totover = 0; lines = []
for s in TB:
    if s not in TA: lines.append(f"    {s}: not in the unfitted file"); continue
    df = np.linalg.norm(TB[s][skin] - TA[s][j], axis=1); m = df > 1e-6
    if m.any():
        q = B[skin][m] * 1000; tot += 1; totover += int((m & over).any())
        lines.append(f"    {s}: {m.sum()} points, greatest {df.max() * 1000:.3f} mm; x {q[:, 0].min():.1f} to {q[:, 0].max():.1f}, y {q[:, 1].min():.1f} to {q[:, 1].max():.1f}, z {q[:, 2].min():.1f} to {q[:, 2].max():.1f}; over the eyes' line {int((m & over).sum())}")
print(f"  shapes with a skin point's step changed by more than 1e-6 m: {tot} of {len(TB)}; of them with a point over the eyes' line: {totover}"); print("\n".join(lines[:80]))
