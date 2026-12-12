# /dev/shm/b7107/eyes.py <tier> <step m> <x0> <x1> <y0> <y1> <z0> <z1>: B7107 (2), by sum, no start. Tick 38,876 of seed 1987 on 0743e0b4:
# the 192 listed pad points of Donnie's (ZZV line of n.0743e0b4.s1987.Donnie.txt; all under 740 mm and inside 600 mm). For each eye place of a
# grid, each straight line eye -> point is cut against every face of the table's drawn skins (table.felt, table.rail, table.rail.tape,
# table.table of the kept arrays of table.<tier>.glb). A point is SEEN from an eye when no face is met before the point (0.1 mm short of it).
# NOT in the sum: his own hand and arm, the other men, the things on the table, the chairs. Prints the eyes that see a point, nearest the seat first.
import sys, re, numpy as np
tier, st = sys.argv[1], float(sys.argv[2]); x0, x1, y0, y1, z0, z1 = map(float, sys.argv[3:9])
D = np.load('/dev/shm/b6950/table.%s.glb.npz' % tier); k = np.isin(D['names'], ['table.felt', 'table.rail', 'table.rail.tape', 'table.table']); T = D['T'][k]
l = [x for x in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s1987.Donnie.txt') if x.startswith('ZZV 38876')][0]
P = np.unique(np.array([[float(a) for a in m] for m in re.findall(r'[a-z]+ (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l.split('|', 1)[1])]) / 1000, axis=0)
A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A
SEAT = np.array([0, 1.2, 0.898])
def seen(eye):
    d = P - eye                                  # (p,3)
    L = np.linalg.norm(d, axis=1)
    h = np.cross(d[:, None, :], E2[None, :, :])  # (p,n,3)
    a = (E1[None] * h).sum(-1)
    ok = np.abs(a) > 1e-12
    f = np.where(ok, 1.0 / np.where(ok, a, 1), 0)
    s = eye - A                                  # (n,3)
    u = f * (s[None] * h).sum(-1)
    q = np.cross(s, E1)                          # (n,3)
    v = f * (d[:, None, :] * q[None]).sum(-1)
    t = f * (E2 * q).sum(-1)[None]
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9) & (t < 1 - 1e-4 / L[:, None])
    return ~hit.any(axis=1)
out = []
xs = np.arange(x0, x1 + 1e-9, st); ys = np.arange(y0, y1 + 1e-9, st); zs = np.arange(z0, z1 + 1e-9, st)
for x in xs:
    for y in ys:
        for z in zs:
            e = np.array([x, y, z]); s = seen(e)
            if s.any(): out.append((np.linalg.norm(e - SEAT), x, y, z, int(s.sum())))
out.sort()
print('%s: faces %d, points %d (unique of 192), eyes %d (x %.3f..%.3f, y %.3f..%.3f, z %.3f..%.3f, step %.3f); eyes that see a point: %d' % (tier, len(T), len(P), len(xs) * len(ys) * len(zs), x0, x1, y0, y1, z0, z1, st, len(out)))
print('the seat itself sees', int(seen(SEAT).sum()))
for o in out[:12]: print('  eye (%.0f, %.0f, %.0f) mm, %.0f mm from the seat\'s eye, sees %d points' % (o[1] * 1000, o[2] * 1000, o[3] * 1000, o[0] * 1000, o[4]))
