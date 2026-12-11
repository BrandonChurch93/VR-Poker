# flat_make.py: by file. For each cuff of each tier (hemr's dump_TIER.json, the page's own corners): the slide along the arm that takes
# the script's wave out of the seam's rings (script v 0.188, 0.192, 0.196): each corner's place along the arm less that of the ring at
# v 0.1860 at the nearest u, less the ring's own mean of that. Writes flat_TIER.json {mesh: {axis, idx: [...], d: [... m], z: [... m]}}
# (z is the corner's standing place along the arm, for the page to check the order of corners by) and prints the slide's size.
import json, numpy as np
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', ('right_hand', 'left_hand'))):
    out = {}
    for key in keys:
        m = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))[key]; P = np.array(m['position']['v']).reshape(-1, 3); U = np.array(m['uv']['v']).reshape(-1, 2)
        s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
        vs = (1 - U[:, 1]) if tier == 'film' else (0.9798 - U[:, 1]) / 0.67; vr = vs.round(4); ax = int(np.argmax(P[s].max(0) - P[s].min(0)))
        ring = lambda v: np.where(s & (np.abs(vr - v) < 0.00015))[0]; q0 = ring(0.1860); idx, d, said = [], [], []
        for v in (0.1880, 0.1920, 0.1960):
            q = ring(v)
            if not len(q): said.append('v %.4f: no ring' % v); continue
            off = np.array([P[i, ax] - P[q0[np.argmin(np.abs(U[q0][:, 0] - U[i, 0]))], ax] for i in q]); dd = off - off.mean(); idx += [int(i) for i in q]; d += [float(x) for x in dd]
            said.append('v %.4f: %d corners, slide %.2f to %.2f mm' % (v, len(q), dd.min() * 1000, dd.max() * 1000))
        out[key] = {'axis': ax, 'count': int(len(P)), 'idx': idx, 'd': d, 'z': [float(P[i, ax]) for i in idx]}; print('%s %s: %s' % (tier, key, ' | '.join(said)))
    json.dump(out, open('/tmp/wp/thr2/flat_%s.json' % tier, 'w'))
