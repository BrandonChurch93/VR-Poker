# cuff_shape.py: the cuff's own shape from the page's corners (dump.mjs's file): its length along the arm and its width across at the hem, in mm.
import json, sys, numpy as np
d = json.load(open(sys.argv[1]))
for key in d:
    m = d[key]
    if not isinstance(m, dict) or 'position' not in m: continue
    P = np.array(m['position']['v']).reshape(-1, 3); U = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    ax = int(np.argmax(P[s].max(0) - P[s].min(0))); o = [i for i in range(3) if i != ax]
    print(key, 'corners', int(s.sum()), 'uv v', U[s][:, 1].min().round(4), U[s][:, 1].max().round(4))
    vs = np.unique(U[s][:, 1].round(4))
    for v in vs:
        q = s & (np.abs(U[:, 1] - v) < 0.00006)
        if q.sum() < 20: continue
        w = [P[q][:, i].max() - P[q][:, i].min() for i in o]
        print('  v %.4f n %3d along %.1f..%.1f mm; across %.1f x %.1f mm' % (v, q.sum(), 1000 * P[q][:, ax].min(), 1000 * P[q][:, ax].max(), 1000 * w[0], 1000 * w[1]))
