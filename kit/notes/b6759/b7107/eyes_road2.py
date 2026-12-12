# /dev/shm/b7107/eyes_road2.py: second road for B7107 (2). Another way to the same count: a line eye -> point meets a face when the two ends
# lie on opposite sides of the face's plane (signed volumes) and the line passes inside its three edges (three more signed volumes of one sign).
# No shared code with eyes.py's cut (no division, no u/v/t). Both kept table files.
import re, numpy as np
l = [x for x in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s1987.Donnie.txt') if x.startswith('ZZV 38876')][0]
P = np.unique(np.array([[float(a) for a in m] for m in re.findall(r'[a-z]+ (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l.split('|', 1)[1])]) / 1000, axis=0)
def vol(a, b, c, d): return np.einsum('...i,...i', np.cross(b - a, c - a), d - a)
EYES = [(0, 1.2, 0.898), (0.68, 1.2, 0.9), (0.67, 1.1, 0.86), (0.66, 1.1, 0.86), (0, 0.74, 0.58), (0, 0.70, 0.56), (0.4, 0.9, 0.4), (-0.4, 0.9, 0.4), (0.4, 0.9, 1.1), (0.4, 1.4, 0.4)]
for tier in ('rough', 'film'):
    D = np.load('/dev/shm/b6950/table.%s.glb.npz' % tier); nm = D['names']; k = np.isin(nm, ['table.felt', 'table.rail', 'table.rail.tape', 'table.table']); T = D['T'][k]; N = nm[k]
    a, b, c = T[:, 0][None], T[:, 1][None], T[:, 2][None]
    for e in EYES:
        e = np.array(e, float); p = e[None, None, :]; q = (e + (P - e) * (1 - 1e-4 / np.linalg.norm(P - e, axis=1))[:, None])[:, None, :]
        s1 = vol(a, b, c, p); s2 = vol(a, b, c, q)
        w1 = vol(p, q, a, b); w2 = vol(p, q, b, c); w3 = vol(p, q, c, a)
        hit = (s1 * s2 < 0) & (((w1 >= 0) & (w2 >= 0) & (w3 >= 0)) | ((w1 <= 0) & (w2 <= 0) & (w3 <= 0)))
        seen = ~hit.any(1)
        print('%s eye (%.0f, %.0f, %.0f) mm: sees %d of %d' % (tier, e[0] * 1000, e[1] * 1000, e[2] * 1000, seen.sum(), len(P)), end='')
        if seen.any():
            i = np.where(seen)[0][0]; pt = P[i]; print(' | first seen point (%.1f, %.1f, %.1f) r %.1f' % (*(pt * 1000), np.hypot(pt[0], pt[2]) * 1000), end='')
            # heights of the skins on plumb lines at 5 places along that line
            for fr in (0.0, 0.1, 0.25, 0.5, 0.9):
                x = e + (pt - e) * fr; o = np.array([x[0], 2.0, x[2]])[None, None]; g = np.array([x[0], -0.1, x[2]])[None, None]
                s1 = vol(a, b, c, o)[0]; s2 = vol(a, b, c, g)[0]; w1 = vol(o, g, a, b)[0]; w2 = vol(o, g, b, c)[0]; w3 = vol(o, g, c, a)[0]
                h = (s1 * s2 < 0) & (((w1 >= 0) & (w2 >= 0) & (w3 >= 0)) | ((w1 <= 0) & (w2 <= 0) & (w3 <= 0)))
                ys = sorted(set(round(float(2.0 + (-2.1) * s1[j] / (s1[j] - s2[j])) * 1000, 1) for j in np.where(h)[0]), reverse=True)
                print('\n      at %.2f of the line: r %.0f, line at y %.1f, skins at %s' % (fr, np.hypot(x[0], x[2]) * 1000, x[1] * 1000, ys[:8]), end='')
        print()
