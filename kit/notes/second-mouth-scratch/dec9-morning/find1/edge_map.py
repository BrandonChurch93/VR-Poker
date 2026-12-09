#!/usr/bin/env python3
"""SCRATCH edge_map.py <pose.json> x0,y0,x1,y1 [still.png]: a print, no bar. For every px of the box, at 4 x 4 points, which triangle that faces the eye
stands nearest: the head's skin (s), the piece by its part number (1..9), upper teeth (U), lower teeth (L), nothing (.). The px takes the kind of most of its points.
Then, column by column, the lowest skin px that has skin above it from the box's top (the upper lip's lower edge) and what stands in the px under it;
with a still, that px's and the next px's colours. Saves the kinds to <pose>.kinds.npz."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
x0, y0, x1, y1 = [int(v) for v in sys.argv[2].split(',')]; G = 4
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); part = dec(head['part'], np.float32).round().astype(int)
nx, ny = (x1 - x0 + 1) * G, (y1 - y0 + 1) * G
gx, gy = np.meshgrid(x0 + (np.arange(nx) + .5) / G, y0 + (np.arange(ny) + .5) / G)
zb = np.full(gx.shape, 1e9); kind = np.full(gx.shape, -1); tri = np.full(gx.shape, -1); sign = None
# kinds: 0 skin, 1..9 the piece's part, 20 seam (a triangle of skin and piece points), 30 upper teeth, 31 lower teeth
for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
    Q = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = Q - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m is head:
        pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        kd = np.where(skin, 0, np.where(piece, pt.max(1), 20))
    else: kd = np.full(len(I), 30 if m['name'] == 'teeth_upper' else 31)
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    for k in np.nonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1 + 1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1 + 1))[0]:
        a_, b_, c_ = A[k], B[k], C[k]
        i0, i1 = max(0, int((lo[k, 0] - x0) * G) - 1), min(nx, int((hi[k, 0] - x0) * G) + 2); j0, j1 = max(0, int((lo[k, 1] - y0) * G) - 1), min(ny, int((hi[k, 1] - y0) * G) + 2)
        if i0 >= i1 or j0 >= j1: continue
        X, Y = gx[j0:j1, i0:i1], gy[j0:j1, i0:i1]
        w0 = ((b_[0] - X) * (c_[1] - Y) - (b_[1] - Y) * (c_[0] - X)) / area[k]; w1 = ((c_[0] - X) * (a_[1] - Y) - (c_[1] - Y) * (a_[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); sub = zb[j0:j1, i0:i1]; bt = ins & (zz < sub)
        sub[bt] = zz[bt]; kind[j0:j1, i0:i1][bt] = kd[k]; tri[j0:j1, i0:i1][bt] = k
# per px: the kind of most points, and each kind's share
K = kind.reshape(y1 - y0 + 1, G, x1 - x0 + 1, G).transpose(0, 2, 1, 3).reshape(y1 - y0 + 1, x1 - x0 + 1, G * G)
T = tri.reshape(y1 - y0 + 1, G, x1 - x0 + 1, G).transpose(0, 2, 1, 3).reshape(y1 - y0 + 1, x1 - x0 + 1, G * G)
major = np.zeros(K.shape[:2], int); skinShare = (K == 0).mean(2); pieceShare = ((K >= 1) & (K <= 9)).mean(2); teethShare = (K >= 30).mean(2)
for j in range(K.shape[0]):
    for i in range(K.shape[1]):
        v, c = np.unique(K[j, i], return_counts=True); major[j, i] = v[c.argmax()]
np.savez(sys.argv[1] + '.kinds.npz', box=[x0, y0, x1, y1], major=major, skinShare=skinShare, pieceShare=pieceShare, teethShare=teethShare, K=K, T=T)
ch = lambda v: '.' if v < 0 else 's' if v == 0 else 'U' if v == 30 else 'L' if v == 31 else '+' if v == 20 else str(v)
print(f"box {x0},{y0} to {x1},{y1}; kinds: s skin, 1..9 the piece's part, U upper teeth, L lower teeth, + seam, . nothing")
print('      ' + ''.join(str((x // 10) % 10) if x % 10 == 0 else ' ' for x in range(x0, x1 + 1)))
for j in range(major.shape[0]): print(f"{y0 + j:5d} " + ''.join(ch(v) for v in major[j]))
if len(sys.argv) > 3:
    from PIL import Image
    im = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(int)
    print("the still's light (mean of r, g, b) in the box, one hex digit a px (0 dark .. f light):")
    for j in range(major.shape[0]): print(f"{y0 + j:5d} " + ''.join('%x' % min(15, int(im[y0 + j, x].mean() // 16)) for x in range(x0, x1 + 1)))
