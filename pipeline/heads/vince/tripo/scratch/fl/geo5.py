import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo
H = geo.load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P0 = H['P']; P = P0.copy()
for n, w in K.items(): P += w * H['T'][n]
part, I = H['part'], H['I']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True; sb &= part == 0; low = H['T']['jawOpen'][:, 1] < -0.008
T = I[(part[I] == 0).all(1)]; mixed = T[sb[T].any(1) & ~sb[T].all(1)]; ring = np.zeros(len(P), bool); ring[mixed.ravel()] = True; ring &= ~sb & low
cx = P[part == 2][:, 0].mean(); idx = np.nonzero(ring & (abs(P[:, 0] - cx) < 0.030))[0]; idx = idx[np.argsort(P[idx, 0])]
print('the seam ring of the lower lip (skin before the lips that touches skin behind them), %d points within 30 mm of the middle' % len(idx))
print(' x mm: rest y, laugh y, laugh z | topmost skin (any) in the column at the laugh y')
low_skin = np.nonzero((part == 0) & low)[0]
for a in np.arange(-27, 28, 3.0):
    m = idx[abs((P[idx, 0] - cx) * 1e3 - a) < 1.5]
    if not len(m): continue
    col = low_skin[abs((P[low_skin, 0] - cx) * 1e3 - a) < 1.5]; col = col[P[col, 2] > P[m, 2].mean() - 0.008]; top = col[np.argmax(P[col, 1])]
    print(' %5.0f: %7.1f %7.1f %6.1f | %7.1f %s  | ring laugh y by shape: %s' % (a, P0[m, 1].max() * 1e3, P[m, 1].max() * 1e3, P[m[np.argmax(P[m, 1])], 2] * 1e3, P[top, 1] * 1e3, 'behind-the-lips' if sb[top] else 'before', ' '.join('%s %.1f' % (n[:14], (w * H['T'][n][m[np.argmax(P[m, 1])], 1]) * 1e3) for n, w in K.items() if abs(w * H['T'][n][m[np.argmax(P[m, 1])], 1]) > 3e-4)))
