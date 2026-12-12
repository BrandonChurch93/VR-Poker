# /dev/shm/b7107/unionV.py <tier> <step>: B7133 (1) part (d): over the lean box of 45.25, the most places one eye sees and the places seen from any eye,
# each with its height against the topmost skin on its plumb line. Tick 28,632, seed 3, 0743e0b4, Vince's listed places.
import sys, re, numpy as np
tier, st = sys.argv[1], float(sys.argv[2])
l = [x for x in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s3.Vince.txt') if x.startswith('ZZV 28632')][0]
m = re.findall(r'([a-z]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l.split('|', 1)[1]); P = np.unique(np.array([[float(b) for b in a[1:]] for a in m]) / 1000, axis=0)
D = np.load('/dev/shm/b6950/table.%s.glb.npz' % tier); nm = D['names']; k = np.isin(nm, ['table.felt', 'table.rail', 'table.rail.tape', 'table.table']); T = D['T'][k]
A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A
def seen(eye):
    d = P - eye; L = np.linalg.norm(d, axis=1); h = np.cross(d[:, None, :], E2[None]); a = (E1[None] * h).sum(-1); ok = np.abs(a) > 1e-12; f = np.where(ok, 1.0 / np.where(ok, a, 1), 0)
    s = eye - A; u = f * (s[None] * h).sum(-1); q = np.cross(s, E1); v = f * (d[:, None, :] * q[None]).sum(-1); t = f * (E2 * q).sum(-1)[None]
    return ~(ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9) & (t < 1 - 1e-4 / L[:, None])).any(1)
U = np.zeros(len(P), bool); most = 0; least = 99; n = 0
for x in np.arange(-0.4, 0.4 + 1e-9, st):
    for y in np.arange(0.9, 1.4 + 1e-9, st):
        for z in np.arange(0.4, 1.1 + 1e-9, st):
            s = seen(np.array([x, y, z])); U |= s; most = max(most, int(s.sum())); least = min(least, int(s.sum())); n += 1
print('%s: %d eyes; one eye sees %d to %d of %d places; seen from any eye: %d places' % (tier, n, least, most, len(P), U.sum()))
for p in P[U]:
    o = np.array([p[0], 2.0, p[2]]); d = np.array([0, -1.0, 0]); h = np.cross(d[None], E2); a = (E1 * h).sum(-1); ok = np.abs(a) > 1e-12; f = np.where(ok, 1 / np.where(ok, a, 1), 0); s = o - A
    u = f * (s * h).sum(-1); q = np.cross(s, E1); v = f * (q @ d); t = f * (E2 * q).sum(-1); t = t[ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9)]; top = 2.0 - t.min()
    print('   (%.1f, %.1f, %.1f) mm, r %.1f: %.1f mm %s the topmost skin on its plumb line (%.1f)' % (*(p * 1000), np.hypot(p[0], p[2]) * 1000, abs(p[1] - top) * 1000, 'over' if p[1] >= top else 'under', top * 1000))
