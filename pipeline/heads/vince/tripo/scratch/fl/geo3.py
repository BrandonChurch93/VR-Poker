import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo
H = geo.load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P0 = H['P']; P = P0.copy()
for n, w in K.items(): P += w * H['T'][n]
part, I = H['part'], H['I']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True; sb &= part == 0
low = H['T']['jawOpen'][:, 1] < -0.008
T = I[(part[I] == 0).all(1)]; T = T[sb[T].any(1) & low[T].all(1)]
fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ar = np.linalg.norm(fn, axis=1) / 2 * 1e6; fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-20; c = P[T].mean(1); allb = sb[T].all(1)
print('lower lip triangles with skin behind the lips:', len(T), 'all behind:', int(allb.sum()), 'area mm2 %.0f / %.0f' % (ar.sum(), ar[allb].sum()), '| x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f mm' % (c[:, 0].min() * 1e3, c[:, 0].max() * 1e3, c[:, 1].min() * 1e3, c[:, 1].max() * 1e3, c[:, 2].min() * 1e3, c[:, 2].max() * 1e3))
for phi in (15, 25, 35, 45):
    e = np.array([0, np.sin(np.radians(phi)), np.cos(np.radians(phi))]); f = fn @ e > 0.05
    print(' eye %d deg above: facing it %d triangles, %.0f mm2 (seen flat-on %.0f mm2); all-behind %.0f mm2; within 15 mm of the middle %.0f mm2' % (phi, f.sum(), ar[f].sum(), (ar * np.clip(fn @ e, 0, 1))[f].sum(), ar[f & allb].sum(), ar[f & (abs(c[:, 0]) < 0.015)].sum()))
e = np.array([0, np.sin(np.radians(35)), np.cos(np.radians(35))]); f = (fn @ e > 0.05) & (abs(c[:, 0] - P[part == 2][:, 0].mean()) < 0.012)
o = np.argsort(-ar[f])[:25]; print(' the largest of them near the middle: x, y, z mm | facing | area | all behind')
for k in np.nonzero(f)[0][o]: print('   %6.1f %7.1f %6.1f | %5.2f %5.2f %5.2f | %5.2f | %s' % (c[k, 0] * 1e3, c[k, 1] * 1e3, c[k, 2] * 1e3, fn[k, 0], fn[k, 1], fn[k, 2], ar[k], 'B' if allb[k] else 'b'))
fr = (part == 0) & ~sb & low & (abs(P[:, 0] - P[part == 2][:, 0].mean()) < 0.012); print(' front skin of the lower lip near the middle: highest y %.1f mm at z %.1f' % (P[fr][:, 1].max() * 1e3, P[fr][np.argmax(P[fr][:, 1]), 2] * 1e3))
l2 = P[(part == 2) & (abs(P[:, 0] - P[part == 2][:, 0].mean()) < 0.012)]; print(' lower row near the middle: y %.1f..%.1f, front z %.1f' % (l2[:, 1].min() * 1e3, l2[:, 1].max() * 1e3, l2[:, 2].max() * 1e3))
