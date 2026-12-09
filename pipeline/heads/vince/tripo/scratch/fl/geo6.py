import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo
H = geo.load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P0 = H['P']; P = P0.copy()
for n, w in K.items(): P += w * H['T'][n]
part, I = H['part'], H['I']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True; sb &= part == 0; low = H['T']['jawOpen'][:, 1] < -0.008
T = I[(part[I] == 0).all(1)]; mixed = T[sb[T].any(1) & ~sb[T].all(1)]; ring = np.zeros(len(P), bool); ring[mixed.ravel()] = True; ring &= ~sb & low
lo = P[part == 2]; cx = lo[:, 0].mean(); idx = np.nonzero(ring & (abs(P[:, 0] - cx) < 0.022))[0]; idx = idx[np.argsort(P[idx, 0])]
print('cx %.4f; lower row at laugh: feet y %.1f tips y %.1f front z %.1f' % (cx, lo[:,1].min()*1e3, lo[:,1].max()*1e3, lo[:,2].max()*1e3))
sh = [n for n in K if np.abs(H['T'][n][idx]).max() > 2e-4]
print('idx   x     rest y  rest z | laugh y  laugh z |', ' | '.join('%s dy dz' % n[:12] for n in sh))
for i in idx:
    print('%5d %5.1f %7.1f %6.1f | %7.1f %6.1f | %s' % (i, (P[i,0]-cx)*1e3, P0[i,1]*1e3, P0[i,2]*1e3, P[i,1]*1e3, P[i,2]*1e3, ' | '.join('%5.1f %5.1f' % (K[n]*H['T'][n][i,1]*1e3, K[n]*H['T'][n][i,2]*1e3) for n in sh)))
