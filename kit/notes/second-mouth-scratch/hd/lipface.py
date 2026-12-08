#!/usr/bin/env python3
"""lipface.py <tip head.glb> [<out.glb> <k>]: the head's own skin round the mouth's cut edge, by steps of points from the edge (0 = on the edge the
hollow's first ring is sewn to), upper lip, |x| < 14 mm: points, height, depth, which way it faces, and its paint as the page draws it before
any lamp. With <out> <k>: writes a copy in which the upper lip's skin triangles that hold a point within k steps of the edge are not drawn
(their three corners made one point). A tool of the proof, never shipped."""
import sys, io, json, struct, numpy as np
from PIL import Image
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); import glbio
src = sys.argv[1]; g, b = glbio.load(src); D = glbio.read_draw(g, b, 'head'); A = D['attrs']
P = np.asarray(A['POSITION'], float); part = np.round(np.asarray(A['_PART'], float).reshape(len(P), -1)[:, 0]).astype(int); I = D['idx']
N = np.asarray(A['NORMAL'], float); n = len(P)
key = np.round(P * 1e6).astype(np.int64); kv = key.view([('', key.dtype)] * 3).ravel()
h5 = set(kv[part == 5].tolist()); mixed = I[((part[I] == 0).any(1)) & ((part[I] != 0).any(1))]
edge = np.zeros(n, bool); edge[[i for i in np.nonzero(part == 0)[0] if kv[i].item() in h5]] = True; edge[mixed[part[mixed] == 0]] = True
box = (np.abs(P[:, 0]) < 0.048) & (P[:, 1] > -0.116) & (P[:, 1] < -0.066)
edge &= box; cy = float(np.median(P[edge, 1]))
# welded neighbours: points at one place are one point
_, inv = np.unique(kv, return_inverse=True); T = inv[I]
dist = np.full(inv.max() + 1, 99); dist[inv[edge]] = 0
skinT = T[(part[I] == 0).all(1) & box[I].all(1)]
for d in range(1, 9):
    near = (dist[skinT] == d - 1).any(1); cand = np.unique(skinT[near]); cand = cand[dist[cand] == 99]; dist[cand] = d
dv = dist[inv]; dv[part != 0] = 99
mat = g['materials'][D['prim']['material']]; pbr = mat['pbrMetallicRoughness']
al = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, g['textures'][pbr['baseColorTexture']['index']]['source']))).convert('RGB')).astype(float) / 255
lin = np.where(al <= 0.04045, al / 12.92, ((al + 0.055) / 1.055) ** 2.4); uv = np.asarray(A['TEXCOORD_0'], float); H, Wd = lin.shape[:2]
paint = lin[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1)] * np.asarray(A['COLOR_0'], float)[:, :3]
W = np.array([0.2126, 0.7152, 0.0722])
def ss(a, c, x): t = np.clip((x - a) / (c - a), 0, 1); return t * t * (3 - 2 * t)
def pic(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
grade = np.array([1.92, 2.48, 2.28]); bx = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018])
keep = 1 - ss(0.75, 1.15, np.linalg.norm((P - bx[:3]) / bx[3:], axis=1)); mask = ss(0.14, 0.26, paint @ W) * ss(0.03, 0.09, paint[:, 0] - paint[:, 2]) * (1 - keep)
drawn = paint * (1 + (grade - 1) * mask[:, None])
up = (P[:, 1] > cy) & (np.abs(P[:, 0]) < 0.014)
print(f"{src}: edge points {int(edge.sum())}, mixed triangles {len(mixed)}, edge's middle height {cy*1000:.1f} mm")
for d in range(0, 9):
    s = up & (dv == d)
    if not s.any(): continue
    print(f"  step {d}: points {int(s.sum())} y {P[s,1].mean()*1000:.1f} z {P[s,2].mean()*1000:.1f} mm | faces ny {N[s,1].mean():+.2f} nz {N[s,2].mean():+.2f} | paint picture lum {np.median(pic(paint[s]) @ W)*255:.1f} as drawn {np.median(pic(drawn[s]) @ W)*255:.1f} grade share {np.median(mask[s]):.2f} in the box {np.median(keep[s]):.2f}")
if len(sys.argv) > 3:
    out, k = sys.argv[2], int(sys.argv[3]); upl = (P[:, 1] > cy)
    kill = (part[I] == 0).all(1) & (dv[I] <= k).any(1) & upl[I].all(1) & box[I].all(1)
    import os
    if os.environ.get('LIPFACE_LIST'):
        json.dump({'head': src, 'sha256': __import__('hashlib').sha256(open(src,'rb').read()).hexdigest(), 'draw': 'head', 'stepsFromTheCutEdge': k, 'triangles': int(kill.sum()), 'triangleRows': [int(x) for x in np.nonzero(kill)[0]], 'corners': I[kill].tolist(), 'restMm': np.round(P[I[kill]].mean(1) * 1000, 2).tolist(), 'note': 'rows of the head draw\'s index list (three corners a row) as the file holds them; restMm is each triangle\'s middle in the head file\'s own frame at rest; the upper lip\'s own skin within k steps of points from the edge the hollow is sewn to'}, open(os.environ['LIPFACE_LIST'], 'w'))
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; b0 = 20 + jl + 8; binb = bytearray(raw[b0:])
    ac = g['accessors'][D['prim']['indices']]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5123: '<u2', 5125: '<u4'}[ac['componentType']]; J = I.copy(); J[kill] = J[kill][:, [0, 0, 0]]
    binb[off:off + J.size * np.dtype(dt).itemsize] = J.astype(dt).tobytes()
    open(out, 'wb').write(raw[:b0] + bytes(binb)); print(f"  wrote {out}: {int(kill.sum())} skin triangles of the upper lip within {k} steps of the edge not drawn")
