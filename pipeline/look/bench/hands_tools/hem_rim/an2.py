import json, sys, numpy as np
d = json.load(open(sys.argv[1])); m = d[sys.argv[2]]; lo, hi = float(sys.argv[3]), float(sys.argv[4])
P = np.array(m['position']['v']).reshape(-1, 3); N = np.array(m['normal']['v']).reshape(-1, 3); U = np.array(m['uv']['v']).reshape(-1, 2)
s = np.ones(len(P), bool) if not m['part'] else np.array(m['part']['v']).round() == 1
ax = int(np.argmax(P[s].max(0) - P[s].min(0))); print(len(P), 'axis', ax, 'pos', P[s].min(0).round(3), P[s].max(0).round(3), 'uv', U[s].min(0).round(3), U[s].max(0).round(3))
for v in np.unique(U[s][:, 1].round(4)):
    if not lo <= v <= hi: continue
    q = s & (np.abs(U[:, 1] - v) < 0.00006); print(' v %.4f n %3d  along the arm %.4f..%.4f  normal along the arm %.2f..%.2f (mean %.2f)' % (v, q.sum(), P[q][:, ax].min(), P[q][:, ax].max(), N[q][:, ax].min(), N[q][:, ax].max(), N[q][:, ax].mean()))
