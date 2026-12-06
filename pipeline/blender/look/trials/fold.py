"""Folds and stretch of the skin under a mix of weights, read from a built head file. A work file.
   python3 pipeline/blender/look/trials/fold.py <head.glb> name:mix [name:mix ...] [--box=x0,x1,y0,y1]   (mm; |x| from the middle, y over the eyes' line)
   Fold: the angle between two skin triangles that share an edge (0 = flat), posed; the rise over the same edge at rest is given too.
   Stretch: the build's own rule (stretch_table) on the whole mix's move."""
import sys, numpy as np
sys.path.insert(0, 'pipeline/blender/look/trials'); sys.path.insert(0, 'pipeline/blender/look')
from stretch_where import rd, stretch
import cigar_hold as CH
g = sys.argv[1]
V, C, P, I, D = rd(g)
j, bn = CH.load(g)
ey = [n['translation'] for n in j['nodes'] if n.get('name', '').startswith('eyeball')]
E = abs(ey[0][0] - ey[1][0]); y0 = ey[0][1]
box = [10, 80, -50, 12]
for a in sys.argv[2:]:
    if a.startswith('--box='): box = [float(v) for v in a[6:].split(',')]
tris = I[P[I[:, 0]] == 0]
# weld by place (the file splits points at seams): one id per place
_, wid = np.unique(np.round(V * 1e6).astype(np.int64), axis=0, return_inverse=True); wid = wid.ravel()
ed = {}
for t in range(len(tris)):
    for a_, b_ in ((0, 1), (1, 2), (2, 0)):
        k = (min(wid[tris[t, a_]], wid[tris[t, b_]]), max(wid[tris[t, a_]], wid[tris[t, b_]]))
        ed.setdefault(k, []).append(t)
pairs = np.array([v for v in ed.values() if len(v) == 2])
def normals(Q):
    n = np.cross(Q[tris[:, 1]] - Q[tris[:, 0]], Q[tris[:, 2]] - Q[tris[:, 0]]); l = np.linalg.norm(n, axis=1)
    return n / np.maximum(l, 1e-20)[:, None], l / 2
def angles(Q):
    n, ar = normals(Q)
    c = np.clip((n[pairs[:, 0]] * n[pairs[:, 1]]).sum(1), -1, 1)
    return np.degrees(np.arccos(c)), ar
a0, ar0 = angles(V)
cen0 = (V[tris[pairs[:, 0]]].mean(1) + V[tris[pairs[:, 1]]].mean(1)) / 2 * 1000
inbox = (np.abs(cen0[:, 0]) > box[0]) & (np.abs(cen0[:, 0]) < box[1]) & (cen0[:, 1] - y0 * 1000 > box[2]) & (cen0[:, 1] - y0 * 1000 < box[3]) & (cen0[:, 2] > 0)
print('%s | eyes\' line y %.1f mm, E %.1f mm | box |x| %g..%g, y %g..%g mm over the eyes\' line, front half | edges in the box %d' % (g, y0 * 1000, E * 1000, box[0], box[1], box[2], box[3], inbox.sum()))
print('  rest: sharpest fold in the box %.1f deg; edges over 40 deg: %d, over 60: %d, over 90: %d' % (a0[inbox].max(), (a0[inbox] > 40).sum(), (a0[inbox] > 60).sum(), (a0[inbox] > 90).sum()))
for a in sys.argv[2:]:
    if a.startswith('--'): continue
    nm, mix = a.split(':', 1)
    d = np.zeros_like(V)
    for q in [q for q in mix.split(',') if q]:
        k, w = q.split('='); d = d + float(w) * D[k]
    a1, ar1 = angles(V + d)
    tr, mv, s, area = stretch(V, I, P, d)
    cenT = V[tr].mean(1) * 1000
    tb = mv & (np.abs(cenT[:, 0]) > box[0]) & (np.abs(cenT[:, 0]) < box[1]) & (cenT[:, 1] - y0 * 1000 > box[2]) & (cenT[:, 1] - y0 * 1000 < box[3]) & (cenT[:, 2] > 0)
    print('  %s: stretch of the whole mix: all moved skin p99 %.3f (max %.3f, %d triangles); in the box p99 %.3f, max %.3f, median %.3f (%d triangles); triangles in the box squeezed to under half their rest area %d, turned over %d'
          % (nm, np.percentile(s[mv], 99), s[mv].max(), mv.sum(), np.percentile(s[tb], 99), s[tb].max(), np.median(s[tb]), tb.sum(), ((ar1 / np.maximum(ar0, 1e-20))[np.where(P[I[:, 0]] == 0)[0]][tb] < 0.5).sum() if False else int(((ar1 < 0.5 * ar0) & tb).sum()), 0))
    print('     folds in the box: sharpest %.1f deg; over 40 deg: %d, over 60: %d, over 90: %d; edges that sharpened by over 25 deg from rest: %d' % (a1[inbox].max(), (a1[inbox] > 40).sum(), (a1[inbox] > 60).sum(), (a1[inbox] > 90).sum(), ((a1 - a0)[inbox] > 25).sum()))
    top = np.where(inbox)[0][np.argsort(-a1[inbox])[:8]]
    for e in top:
        print('       %.1f deg (rest %.1f) at x %+.1f, y %+.1f over the eyes\' line, z %.1f mm' % (a1[e], a0[e], cen0[e, 0], cen0[e, 1] - y0 * 1000, cen0[e, 2]))
    sh = np.where(inbox & ((a1 - a0) > 25))[0]
    if len(sh):
        for sx, nmx in ((1, 'his left'), (-1, 'his right')):
            q = sh[cen0[sh, 0] * sx > 0]
            if len(q): print('     the %d edges on %s that sharpened by over 25 deg: |x| %.1f..%.1f (median %.1f), y %.1f..%.1f (median %.1f) over the eyes\' line' % (len(q), nmx, np.abs(cen0[q, 0]).min(), np.abs(cen0[q, 0]).max(), np.median(np.abs(cen0[q, 0])), (cen0[q, 1] - y0 * 1000).min(), (cen0[q, 1] - y0 * 1000).max(), np.median(cen0[q, 1] - y0 * 1000)))
