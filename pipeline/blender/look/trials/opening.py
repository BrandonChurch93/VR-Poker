"""The mouth's opening as the player's eye meets it: height to width. A work file.
   python3 pipeline/blender/look/trials/opening.py <head.glb> name:mix [name:mix ...]
   Rays every 0.5 mm over a box of 140 x 80 mm round the mouth, from 8 degrees above the front, on the head's mesh alone (the cigar is not in it).
   The opening = the rays that do not meet the skin's front first (they meet teeth, gums, tongue, the mouth's inside or the skin's back), joined to the
   largest piece. Width = its widest row's span... given as the span across; height = its tallest column; also its area."""
import sys, math, numpy as np
sys.path.insert(0, 'pipeline/blender/look'); import cigar_hold as CH
from scipy import ndimage
g = sys.argv[1]; hx, hy, step = 0.07, 0.04, 0.0005
j, bn = CH.load(g)
hn = next(n for n in j['nodes'] if n.get('name') == 'head'); hm = j['meshes'][hn['mesh']]; pr = hm['primitives'][0]
V = CH.acc(j, bn, pr['attributes']['POSITION']).astype(np.float64); P = CH.acc(j, bn, pr['attributes']['_PART'])[:, 0]
I = CH.acc(j, bn, pr['indices']).ravel().reshape(-1, 3)
tn = hm['extras']['targetNames']; D = {k: CH.acc(j, bn, t['POSITION']).astype(np.float64) for k, t in zip(tn, pr['targets'])}
a = math.radians(8); eye = np.array([0, math.sin(a), math.cos(a)]); ux = np.array([1.0, 0, 0]); uy = np.cross(eye, ux)
xs = np.arange(-hx, hx + 1e-9, step); ys = np.arange(-hy, hy + 1e-9, step)
print('| picture | opening: width mm | tallest mm | height to width | area mm2 | first met in it mm2: upper teeth, lower teeth, gums, tongue, inside, skin\'s back |'); print('|---|---|---|---|---|---|')
for arg in sys.argv[2:]:
    name, mix = arg.split(':', 1); W = V.copy()
    for q in mix.split(','):
        k, w = q.split('='); W = W + float(w) * D[k]
    up = np.where(P == 1)[0]; fr = up[np.abs(W[up][:, 0]) < 0.006]; c = np.array([0.0, W[fr][:, 1].min(), W[fr][:, 2].max()])
    T = W[I]; rel = T.mean(1) - c; near = (np.abs(rel @ ux) < hx + 0.004) & (np.abs(rel @ uy) < hy + 0.004)
    T = T[near]; part = P[I[near, 0]].astype(int); fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); facing = (fn @ eye) > 0
    A = T - c; ax = A @ ux; ay = A @ uy; az = A @ eye
    x0, y0, x1, y1, x2, y2 = ax[:, 0:1], ay[:, 0:1], ax[:, 1:2], ay[:, 1:2], ax[:, 2:3], ay[:, 2:3]
    den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); den = np.where(np.abs(den) < 1e-18, 1e-18, den); px = xs[None, :]
    code = np.zeros((len(ys), len(xs)), int)        # 0 skin front, -1 nothing, 1..5 parts, 6 skin back
    for iy, y in enumerate(ys):
        l0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (y - y2)) / den; l1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (y - y2)) / den; l2 = 1 - l0 - l1
        hit = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); depth = np.where(hit, l0 * az[:, 0:1] + l1 * az[:, 1:2] + l2 * az[:, 2:3], -1e9)
        f = depth.argmax(0); any_ = hit.any(0)
        code[iy] = np.where(~any_, -1, np.where(part[f] == 0, np.where(facing[f], 0, 6), part[f]))
    op = code > 0; lab, n = ndimage.label(op)
    if n == 0: print('| %s | none |' % name); continue
    sizes = ndimage.sum(op, lab, range(1, n + 1)); big = lab == (1 + int(np.argmax(sizes)))
    cols = np.where(big.any(0))[0]; width = (cols.max() - cols.min() + 1) * step * 1000; tall = big.sum(0).max() * step * 1000
    ar = big.sum() * (step * 1000) ** 2; m2 = lambda k: (big & (code == k)).sum() * (step * 1000) ** 2
    import os; os.makedirs('out/work/h10/opening', exist_ok=True); np.save('out/work/h10/opening/opening.%s.npy' % name, code)
    print('| %s | %.1f | %.1f | 1 to %.2f | %.0f | %.0f, %.0f, %.0f, %.0f, %.0f, %.0f |' % (name, width, tall, width / tall, ar, m2(1), m2(2), m2(4), m2(3), m2(5), m2(6)))
