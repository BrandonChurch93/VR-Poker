# /dev/shm/b7107/seatV.py: B7133 (1) part (d). Tick 28,632 of seed 3 on 0743e0b4, the listed places of Vince's pad points; from the seat's own eye
# (0, 1,200, 898) mm: which places are seen (first road, the cut of eyes.py), and for each the height of the topmost skin on its plumb line.
import re, numpy as np
l = [x for x in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s3.Vince.txt') if x.startswith('ZZV 28632')][0]
m = re.findall(r'([a-z]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l.split('|', 1)[1]); A0 = np.array([[float(b) for b in a[1:]] for a in m]) / 1000
P, idx, cnt = np.unique(A0, axis=0, return_index=True, return_counts=True); F = [m[i][0] for i in idx]
eye = np.array([0, 1.2, 0.898])
for tier in ('rough', 'film'):
    D = np.load('/dev/shm/b6950/table.%s.glb.npz' % tier); nm = D['names']; k = np.isin(nm, ['table.felt', 'table.rail', 'table.rail.tape', 'table.table']); T = D['T'][k]
    A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A
    def cut(o, d, tmax):
        h = np.cross(d[None], E2); a = (E1 * h).sum(-1); ok = np.abs(a) > 1e-12; f = np.where(ok, 1 / np.where(ok, a, 1), 0); s = o - A
        u = f * (s * h).sum(-1); q = np.cross(s, E1); v = f * (q @ d); t = f * (E2 * q).sum(-1)
        return t[ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9) & (t < tmax)]
    n = 0; listed = 0
    for p, f, c in zip(P, F, cnt):
        d = p - eye; L = np.linalg.norm(d); hits = cut(eye, d, 1 - 1e-4 / L)
        up = cut(np.array([p[0], 2.0, p[2]]), np.array([0, -1.0, 0]), 2.1); top = 2.0 - up.min() if len(up) else float('nan')
        if len(hits) == 0:
            n += 1; listed += c
            print('  %s SEEN: %s (%.1f, %.1f, %.1f) mm, r %.1f, listed %d times; topmost skin on its plumb line %.1f mm: the place is %.1f mm %s it; %.1f mm under 752' % (tier, f, *(p * 1000), np.hypot(p[0], p[2]) * 1000, c, top * 1000, abs(p[1] - top) * 1000, 'over' if p[1] > top else 'under', (0.752 - p[1]) * 1000))
    print('%s: the seat\'s eye sees %d of %d places (%d of %d listed points)' % (tier, n, len(P), listed, len(A0)))
