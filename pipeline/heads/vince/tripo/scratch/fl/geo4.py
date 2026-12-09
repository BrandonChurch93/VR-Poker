import sys, json, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, '/tmp/vh/fl'); import geo
H = geo.load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P0 = H['P']; P = P0.copy()
for n, w in K.items(): P += w * H['T'][n]
part = H['part']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True; sb &= part == 0; low = H['T']['jawOpen'][:, 1] < -0.008
loop = (cKDTree(P0[part != 0]).query(P0, distance_upper_bound=1e-5)[0] < 1e-5) & (part == 0)
print('loop points', int(loop.sum()), 'of them behind-the-lips', int((loop & sb).sum()), 'lower', int((loop & low).sum()), '| their places at the laugh (x,y,z mm):', ' '.join('(%.0f,%.0f,%.0f)' % tuple(p * 1e3) for p in P[loop]))
cx = P[part == 2][:, 0].mean(); fr = (part == 0) & ~sb & low & (abs(P[:, 0] - cx) < 0.010); k = np.argmax(np.where(fr, P[:, 1], -9)); yc, zc = P[k, 1], P[k, 2]
m = sb & low & (abs(P[:, 0] - cx) < 0.010); q = P[m]; o = np.argsort(-(q[:, 2])); print('crest y %.1f z %.1f; skin behind the lower lip within 10 mm of the middle: %d points; (behind the crest mm, under the crest mm):' % (yc * 1e3, zc * 1e3, m.sum()))
print(' '.join('(%.1f,%.1f)' % ((zc - p[2]) * 1e3, (yc - p[1]) * 1e3) for p in q[o]))
g4 = P[(part == 4) & (abs(P[:, 0] - cx) < 0.010)]; g4 = g4[g4[:, 1] < yc + 0.004]; o = np.argsort(-g4[:, 2])[:30]; print('gum there, the foremost 30 (behind, under):', ' '.join('(%.1f,%.1f)' % ((zc - p[2]) * 1e3, (yc - p[1]) * 1e3) for p in g4[o]))
l2 = P[(part == 2) & (abs(P[:, 0] - cx) < 0.010)]; o = np.argsort(-l2[:, 2])[:16]; print('lower row there, the foremost 16 (behind, under):', ' '.join('(%.1f,%.1f)' % ((zc - p[2]) * 1e3, (yc - p[1]) * 1e3) for p in l2[o]))
