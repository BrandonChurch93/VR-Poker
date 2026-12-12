# /dev/shm/b7107/first.py: B7115 (1), forecast by sum. From the still's own eye (the camera file of today's stills), which face each line of
# sight to the 68 listed places of tick 38,876 meets first: the part's name and where that meeting falls in a 1,280 x 720 picture.
import re, json, numpy as np, collections
C = json.load(open('/dev/shm/b7059/pay.tick28632.8e8ca908.film.png.camera.json'))
Pm = np.array(C['proj'], float).reshape(4, 4).T; V = np.array(C['inv'], float).reshape(4, 4).T; eye = np.linalg.inv(V)[:3, 3]
def px(p):
    c = Pm @ V @ np.append(p, 1.0); return ((c[0] / c[3] + 1) / 2 * 1280, (1 - c[1] / c[3]) / 2 * 720)
l = [x for x in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s1987.Donnie.txt') if x.startswith('ZZV 38876')][0]
P = np.unique(np.array([[float(a) for a in m] for m in re.findall(r'[a-z]+ (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l.split('|', 1)[1])]) / 1000, axis=0)
print('eye (%.1f, %.1f, %.1f) mm; hand_R px (%.0f, %.0f)' % (*(eye * 1000), *px(np.array([0.6296, 0.7510, -0.1687]))))
for tier in ('rough', 'film'):
    D = np.load('/dev/shm/b6950/table.%s.glb.npz' % tier); nm = D['names']; k = np.isin(nm, ['table.felt', 'table.rail', 'table.rail.tape', 'table.table']); T = D['T'][k]; N = nm[k]
    A = T[:, 0]; E1 = T[:, 1] - A; E2 = T[:, 2] - A; s = eye - A; q = np.cross(s, E1)
    cnt = collections.Counter(); H = []; gap = []
    for p in P:
        d = p - eye; h = np.cross(d[None], E2); a = (E1 * h).sum(-1); ok = np.abs(a) > 1e-12; f = np.where(ok, 1 / np.where(ok, a, 1), 0)
        u = f * (s * h).sum(-1); v = f * (q @ d); t = f * (E2 * q).sum(-1); hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9) & (t < 1)
        if not hit.any(): cnt['seen'] += 1; continue
        i = np.where(hit)[0][np.argmin(t[hit])]; cnt[str(N[i])] += 1; x = eye + d * t[i]; H.append((*px(x), x[1] * 1000, np.hypot(x[0], x[2]) * 1000)); gap.append((1 - t[i]) * np.linalg.norm(d) * 1000)
    H = np.array(H)
    print('%s: first met %s | the meetings at px x %.0f to %.0f, y %.0f to %.0f; height %.1f to %.1f mm, r %.1f to %.1f mm; the place lies %.1f to %.1f mm behind the meeting' % (tier, dict(cnt), H[:, 0].min(), H[:, 0].max(), H[:, 1].min(), H[:, 1].max(), H[:, 2].min(), H[:, 2].max(), H[:, 3].min(), H[:, 3].max(), min(gap), max(gap)))
pp = np.array([px(p) for p in P]); print('the 68 places themselves at px x %.0f to %.0f, y %.0f to %.0f' % (pp[:, 0].min(), pp[:, 0].max(), pp[:, 1].min(), pp[:, 1].max()))
