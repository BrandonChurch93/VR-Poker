# /dev/shm/b7107/eyes2.py <tier> <step x,y,z m> <x0> <x1> <y0> <y1> <z0> <z1>: B7107 (2), by sum, no start. Tick 38,876 of seed 1987 on 0743e0b4:
# the 192 listed pad points of Donnie's (ZZV line of n.0743e0b4.s1987.Donnie.txt; all under 740 mm and inside 600 mm). For each eye place of a
# grid, each straight line eye -> point is cut against every face of the table's drawn skins (table.felt, table.rail, table.rail.tape,
# table.table of the kept arrays of table.<tier>.glb). A point is SEEN from an eye when no face is met before the point (0.1 mm short of it).
# NOT in the sum: his own hand and arm, the other men, the things on the table, the chairs. Prints the eyes that see a point, nearest the seat first.
import sys, re, numpy as np
tier = sys.argv[1]; sx, sy, sz = map(float, sys.argv[2].split(',')); st = sx; x0, x1, y0, y1, z0, z1 = map(float, sys.argv[3:9])
D = np.load('/dev/shm/b6950/table.%s.glb.npz' % tier); k = np.isin(D['names'], ['table.felt', 'table.rail', 'table.rail.tape', 'table.table']); T = D['T'][k]
l = [x for x in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s3.Vince.txt') if x.startswith('ZZV 28632')][0]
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
UP = np.array([0.0137, 1.0, 0.0071])
def within(eye):                                 # is the eye itself between the table's skins? a line up from it meets an odd count of faces
    h = np.cross(UP[None], E2); a = (E1 * h).sum(-1); ok = np.abs(a) > 1e-12; f = np.where(ok, 1.0 / np.where(ok, a, 1), 0)
    s = eye - A; u = f * (s * h).sum(-1); q = np.cross(s, E1); v = f * (q @ UP); t = f * (E2 * q).sum(-1)
    return int((ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9)).sum()) % 2 == 1
out = []
xs = np.arange(x0, x1 + 1e-9, sx); ys = np.arange(y0, y1 + 1e-9, sy); zs = np.arange(z0, z1 + 1e-9, sz)
for x in xs:
    for y in ys:
        for z in zs:
            e = np.array([x, y, z]); s = seen(e)
            if s.any(): out.append((np.linalg.norm(e - SEAT), x, y, z, int(s.sum())))
out.sort()
print('%s: faces %d, points %d (unique places of the listed), eyes %d (x %.3f..%.3f, y %.3f..%.3f, z %.3f..%.3f, step %.3f); eyes that see a point: %d' % (tier, len(T), len(P), len(xs) * len(ys) * len(zs), x0, x1, y0, y1, z0, z1, st, len(out)))
print('the seat itself sees', int(seen(SEAT).sum()))
air = [o for o in out if not within(np.array(o[1:4]))]; sol = [o for o in out if within(np.array(o[1:4]))]
print('of them in the open: %d; between the table\'s own skins: %d' % (len(air), len(sol)))
for nm, li in (('open', air), ('between skins', sol)):
    for o in li[:6]: print('  %s: eye (%.0f, %.0f, %.0f) mm, %.1f mm from the seat\'s eye, sees %d points' % (nm, o[1] * 1000, o[2] * 1000, o[3] * 1000, o[0] * 1000, o[4]))
