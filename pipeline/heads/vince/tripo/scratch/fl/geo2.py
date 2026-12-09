import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo
H = geo.load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P0 = H['P']; P = P0.copy()
for n, w in K.items(): P += w * H['T'][n]
part, I = H['part'], H['I']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True; sb &= part == 0
lo = P[part == 2]; cx = lo[:, 0].mean(); zf = lo[abs(lo[:, 0] - cx) < 0.008][:, 2].max()
for nm, Z in (('rest', P0), ('laugh', P)):
    m = sb & (abs(Z[:, 0] - cx) < 0.006) & (Z[:, 1] < np.median(Z[part == 1][:, 1]))
    l2 = Z[(part == 2) & (abs(Z[:, 0] - cx) < 0.006)]; g4 = Z[(part == 4) & (abs(Z[:, 0] - cx) < 0.006) & (Z[:, 1] < l2[:, 1].max())]
    print(nm, 'lower row at the middle: y %.1f..%.1f mm, z %.1f..%.1f | gum under it y %.1f..%.1f z %.1f..%.1f' % (l2[:, 1].min() * 1e3, l2[:, 1].max() * 1e3, l2[:, 2].min() * 1e3, l2[:, 2].max() * 1e3, g4[:, 1].min() * 1e3, g4[:, 1].max() * 1e3, g4[:, 2].min() * 1e3, g4[:, 2].max() * 1e3))
    o = np.argsort(-Z[m][:, 2]); pts = Z[m][o]; print('  skin behind the lower lip within 6 mm of the middle,', int(m.sum()), 'points, (y, z) mm from the front back:', ' '.join('(%.1f,%.1f)' % (p[1] * 1e3, p[2] * 1e3) for p in pts[:40]))
    fr = (part == 0) & ~sb & (abs(Z[:, 0] - cx) < 0.006) & (Z[:, 1] < l2[:, 1].max() + 0.004) & (Z[:, 1] > l2[:, 1].max() - 0.012) & (Z[:, 2] > l2[:, 2].max()); q = Z[fr]; o = np.argsort(-q[:, 1]); print('  the lip\'s front skin there, top down (y, z):', ' '.join('(%.1f,%.1f)' % (p[1] * 1e3, p[2] * 1e3) for p in q[o][:14]))
# which shapes move the skin behind the lower lip's middle, and by how much at the laugh's weights
m = sb & (abs(P0[:, 0] - cx) < 0.006) & (P0[:, 1] < np.median(P0[part == 1][:, 1]))
for n, w in K.items():
    d = H['T'][n][m] * w
    if np.abs(d).max() > 1e-5: print('  %-22s w %.2f: mean move of those points (x,y,z) mm (%.2f, %.2f, %.2f)' % (n, w, *(d.mean(0) * 1e3)))
