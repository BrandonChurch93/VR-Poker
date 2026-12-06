"""Where a shape's stretch sits on a built head file: the build's own rule (stretch_table), read from the glb.
   python3 pipeline/blender/look/trials/stretch_where.py <head.glb> <shape> [<shape> ...]   A work file."""
import sys
import numpy as np
sys.path.insert(0, 'pipeline/blender/look')
import cigar_hold as CH

def rd(p):
    j, bn = CH.load(p)
    hn = next(n for n in j['nodes'] if n.get('name') == 'head')
    hm = j['meshes'][hn['mesh']]; pr = hm['primitives'][0]
    V = CH.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64)
    C = CH.acc(j, bn, pr['attributes']['COLOR_0']).astype(np.float64)
    P = CH.acc(j, bn, pr['attributes']['_PART'])[:, 0]
    I = CH.acc(j, bn, pr['indices']).ravel().reshape(-1, 3)
    tn = hm['extras']['targetNames']
    D = {k: CH.acc(j, bn, t['POSITION']).astype(np.float64) for k, t in zip(tn, pr['targets'])}
    return V, C, P, I, D

def stretch(V, I, P, d):
    tris = I[P[I[:, 0]] == 0]
    def metric(Q):
        a, b = Q[tris[:, 1]] - Q[tris[:, 0]], Q[tris[:, 2]] - Q[tris[:, 0]]
        return (a * a).sum(1), (a * b).sum(1), (b * b).sum(1)
    e0, f0, g0 = metric(V)
    area = 0.5 * np.sqrt(np.maximum(e0 * g0 - f0 * f0, 1e-30))
    mv = (d[tris] != 0).any(2).any(1) & (area > 1e-12)
    e1, f1, g1 = metric(V + d)
    A = e0 * g0 - f0 * f0; B = -(e0 * g1 + g0 * e1 - 2 * f0 * f1); Cc = e1 * g1 - f1 * f1
    disc = np.sqrt(np.maximum(B * B - 4 * A * Cc, 0))
    smax = np.sqrt(np.maximum((-B + disc) / (2 * A), 0))
    return tris, mv, smax, area

if __name__ == '__main__':
    V, C, P, I, D = rd(sys.argv[1])
    for k in sys.argv[2:]:
        tris, mv, smax, area = stretch(V, I, P, D[k])
        s = smax[mv]; p99 = np.percentile(s, 99)
        top = np.where(mv & (smax >= p99))[0]
        cen = V[tris[top]].mean(1) * 1000
        # glb axes: x his left, y up, z front
        print('%s: triangles moved %d, p99 %.3f, max %.3f; the %d triangles at or over p99: x %.1f..%.1f (|x| median %.1f), y %.1f..%.1f (median %.1f), z %.1f..%.1f mm; dark (hair clay) share %.2f'
              % (k, mv.sum(), p99, s.max(), len(top), cen[:, 0].min(), cen[:, 0].max(), np.median(np.abs(cen[:, 0])), cen[:, 1].min(), cen[:, 1].max(), np.median(cen[:, 1]), cen[:, 2].min(), cen[:, 2].max(),
                 float((C[tris[top]][:, :, :3].mean(1).sum(1) < 0.45 * C[P == 0][:, :3].sum(1).max()).mean())))
