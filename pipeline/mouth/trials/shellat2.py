#!/usr/bin/env python3
"""shellat.py <trace json of the plain bake> <probe glb (bake.py --probe, same face)> "x,y;..." <first piece row>: what of the
probe's shell stands at a px and how deep, beside the head's own triangles there. The trace gives each head point's
picture place, ndc depth and world place; the picture's map is fitted to them (a 3x4 map from the world place, least
squares) and the head's own frame to the world's (affine), and the shell's points are carried through both."""
import sys, json, struct, numpy as np
tj, pg, what, first = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
T = json.load(open(tj)); xy = np.array(T['xy']).reshape(-1, 6); F = np.array(T['index']).reshape(-1, 3); S, Z, Wd = xy[:, :2], xy[:, 2], xy[:, 3:]
raw = open(pg, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w)
def prim(name):
    n = [n for n in g['nodes'] if n.get('name') == name][0]; pr = g['meshes'][n['mesh']]['primitives'][0]
    return acc(pr['attributes']['POSITION']).astype(float), acc(pr['indices']).reshape(-1, 3).astype(int), n
P, Fh, _ = prim('head'); Q, Fq, nq = prim('mouth_probe')
n = min(len(P), len(Wd)); H = np.c_[P[:n], np.ones(n)]
A, *_ = np.linalg.lstsq(H, Wd[:n], rcond=None); print('head frame to world: worst miss mm %.4f over %d points' % (np.abs(H @ A - Wd[:n]).max() * 1000, n), '; probe node', {k: v for k, v in nq.items() if k != 'mesh'})
# projective map world -> (x w, y w, z w, w): DLT
Xh = np.c_[Wd[:n], np.ones(n)]; rows = []
for k, tgt in enumerate((S[:n, 0], S[:n, 1], Z[:n])):
    for i in range(0, n, max(1, n // 1500)):
        r = np.zeros(16); r[4 * k:4 * k + 4] = Xh[i]; r[12:16] = -tgt[i] * Xh[i]; rows.append(r)
M = np.linalg.svd(np.array(rows))[2][-1].reshape(4, 4)
def proj(Wp):
    h = np.c_[Wp, np.ones(len(Wp))] @ M.T; return h[:, :3] / h[:, 3:4]
chk = proj(Wd[:n]); print('picture map: worst miss px %.3f, depth %.6f' % (np.abs(chk[:, :2] - S[:n]).max(), np.abs(chk[:, 2] - Z[:n]).max()))
Qs = proj(np.c_[Q, np.ones(len(Q))] @ A)
def at(p, V, Fx):
    a, b, c = V[Fx[:, 0]], V[Fx[:, 1]], V[Fx[:, 2]]
    d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    with np.errstate(divide='ignore', invalid='ignore'):
        w1 = ((p[0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (p[1] - a[:, 1]) * (c[:, 0] - a[:, 0])) / d; w2 = ((b[:, 0] - a[:, 0]) * (p[1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (p[0] - a[:, 0])) / d
    w0 = 1 - w1 - w2; ins = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (np.abs(d) > 1e-12)
    return [(int(i), float(w0[i] * a[i, 2] + w1[i] * b[i, 2] + w2[i] * c[i, 2]), float(d[i] / 2)) for i in np.nonzero(ins)[0]]
Sx = np.c_[S, Z]
for q in what.split(';'):
    x, y = [int(t) for t in q.split(',')]; print('px', (x, y))
    nfront = 0; nn = 0; worst = None; nohead = 0
    for iy in range(12):
        for ix in range(12):
            p = (x + (ix + 0.5) / 12, y + (iy + 0.5) / 12); nn += 1
            hh = sorted(at(p, Sx, F), key=lambda t: t[1]); ss = sorted(at(p, Qs, Fq), key=lambda t: t[1])
            hf = [h for h in hh if h[2] < 0]   # front faces alone, as a one-sided draw keeps them
            if not ss: continue
            if not hf: nohead += 1; continue
            gap = hf[0][1] - ss[0][1]
            if gap > 0:
                nfront += 1
                if worst is None or gap > worst[0]: worst = (gap, p, hf[0][0], ss[0][0], hh[0][0], hh[0][2] < 0)
    print('  of %d places in the px: the shell stands before the nearest front face of the head at %d; no front face at %d;' % (nn, nfront, nohead), 'worst (depth gap, place, head row, shell small, nearest row of any side, is it front)', worst)
