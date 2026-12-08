#!/usr/bin/env python3
"""fitskin2.py <unfitted head.glb> <fitted head.glb> [eyesY mm, default -35.6]: beside fitskin.py: for the skin points over the eyes' line, matched as there
(the same place at rest; of several, the one whose shape steps are nearest), are NORMAL, COLOR_0 and TEXCOORD_0 the unfitted file's, and does the fitted
file carry a normal's step in any shape there. No draw."""
import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
def read(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5120: 'i1', 5122: '<i2'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        bv = g['bufferViews'][ac['bufferView']] if 'bufferView' in ac else None
        if bv is None: out = np.zeros((ac['count'], w))
        else:
            sz = np.dtype(dt).itemsize * w; st = bv.get('byteStride') or sz; o = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
            a = np.frombuffer(raw, 'u1', st * (ac['count'] - 1) + sz, o); idx = (np.arange(ac['count'])[:, None] * st + np.arange(sz)[None, :]); out = np.frombuffer(a[idx].tobytes(), dt).reshape(-1, w).astype(float)
            if ac.get('normalized'): out = out / {'u1': 255.0, '<u2': 65535.0, 'i1': 127.0, '<i2': 32767.0}[dt]
        if 'sparse' in ac:
            sp = ac['sparse']; ix = np.frombuffer(raw, DT[sp['indices']['componentType']], sp['count'], b0 + g['bufferViews'][sp['indices']['bufferView']].get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
            out[ix] = np.frombuffer(raw, dt, sp['count'] * w, b0 + g['bufferViews'][sp['values']['bufferView']].get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, w)
        return out
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        for p in m['primitives']:
            if 'targets' in p and '_PART' in p['attributes']:
                at = {k: acc(v) for k, v in p['attributes'].items()}; return at, tn, [{k: acc(v) for k, v in t.items()} for t in p['targets']]
A, tna, TA = read(sys.argv[1]); B, tnb, TB = read(sys.argv[2]); ey = float(sys.argv[3]) if len(sys.argv) > 3 else -35.6
skin = np.nonzero((B['_PART'].ravel().round() == 0) & (B['POSITION'][:, 1] * 1000 > ey))[0]; tree = cKDTree(A['POSITION']); d, j = tree.query(B['POSITION'][skin])
SA = np.stack([t['POSITION'] for t in TA], 1); SB = np.stack([TB[tnb.index(s)]['POSITION'] for s in tna], 1)
for n, c in enumerate(tree.query_ball_point(B['POSITION'][skin], 1e-6)):
    if len(c) > 1: j[n] = c[int(np.argmin([np.abs(SA[k] - SB[skin[n]]).sum() + np.abs(A['NORMAL'][k] - B['NORMAL'][skin[n]]).sum() + np.abs(A['TEXCOORD_0'][k] - B['TEXCOORD_0'][skin[n]]).sum() for k in c]))]
print(f"{sys.argv[2]} against {sys.argv[1]}: {len(skin)} skin points over y {ey} mm; not at an unfitted point's place: {(d >= 1e-6).sum()}")
for k in ('NORMAL', 'COLOR_0', 'TEXCOORD_0'):
    df = np.abs(B[k][skin] - A[k][j]).max(axis=1); print(f"  {k}: points differing by more than 1e-5: {(df > 1e-5).sum()}, greatest {df.max():.6f}")
print(f"  shapes that carry a normal's step: unfitted {sum('NORMAL' in t for t in TA)} of {len(TA)} ({', '.join(s for s, t in zip(tna, TA) if 'NORMAL' in t) or 'none'}), fitted {sum('NORMAL' in t for t in TB)} of {len(TB)}")
for s, t in zip(tna, TA):
    if 'NORMAL' in t and 'NORMAL' in TB[tnb.index(s)]:
        df = np.abs(TB[tnb.index(s)]['NORMAL'][skin] - t['NORMAL'][j]).max(axis=1); print(f"    {s}: the normal's step over the eyes' line differs by more than 1e-5 at {(df > 1e-5).sum()} points, greatest {df.max():.6f}")
if any('NORMAL' in t for t in TB):
    alln = np.nonzero(B['_PART'].ravel().round() == 0)[0]; tot = np.zeros(len(B['POSITION']), bool); eyes = np.zeros(len(B['POSITION']), bool); eyes[skin] = True; hit = []
    for s, t in zip(tnb, TB):
        if 'NORMAL' not in t: continue
        m = np.abs(t['NORMAL']).max(axis=1) > 1e-6; tot |= m
        if (m & eyes).any(): hit.append(f"{s} {int((m & eyes).sum())}")
    q = B['POSITION'][tot] * 1000
    print(f"  the fitted file's points with a normal's step in any shape: {tot.sum()} (skin {int((tot & (B['_PART'].ravel().round() == 0)).sum())}); over the eyes' line: {int((tot & eyes).sum())}" + (f" ({', '.join(hit)})" if hit else "") + f"; they stand in y {q[:, 1].min():.1f} to {q[:, 1].max():.1f} mm")
