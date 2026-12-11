# ring_thirds.py: by file, no draw. What the model's wave alone would give the stills' read "the first row's place moves between
# stretches of one cuff". The way along the arm from the hem's widest ring (script v 0.1880) to the first row (v 0.1708, between the two
# rings beside it, by v) at each corner of the ring; then for every half of the ring (a window 0.5 wide in u, begun at each 0.02 of u,
# wrapped), cut in three equal stretches of u: the median way in each stretch and the spread of the three, as a share of the ring's two
# widths. Which half the seat sees, and how the view squeezes the stretches, is not read: the answer is a range over all halves.
import json, numpy as np
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', ('right_hand', 'left_hand'))):
    for key in keys:
        m = json.load(open('' + __import__('os').environ['DUMP_DIR'] + '/dump_%s.json' % tier))[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; U = np.array(m['uv']['v']).reshape(-1, 2)
        s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
        vs = (1 - U[:, 1]) if tier == 'film' else (0.9798 - U[:, 1]) / 0.67; vr = vs.round(4); ax = int(np.argmax(P[s].max(0) - P[s].min(0)))
        ring = lambda v: np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = ring(float(__import__("sys").argv[1]) if len(__import__("sys").argv) > 1 else 0.1880)
        vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.10 < v < 0.19); va = min(v for v in vv if v >= 0.1708); vb = max(v for v in vv if v < 0.1708)
        qa, qb = ring(va), ring(vb); t = (va - 0.1708) / (va - vb)
        near = lambda qq, i: P[qq[np.argmin(np.abs(U[qq][:, 0] - U[i, 0]))], ax]
        d = np.array([P[i, ax] - ((1 - t) * near(qa, i) + t * near(qb, i)) for i in q]); u = U[q][:, 0]; u = (u - u.min()) / (u.max() - u.min() + 1e-9); o = [a for a in range(3) if a != ax]
        w = [P[q][:, a].max() - P[q][:, a].min() for a in o]; sp = []
        for u0 in np.arange(0, 1, 0.02):
            r = (u - u0) % 1.0; md = [np.median(d[(r >= k / 6.0) & (r < (k + 1) / 6.0)]) for k in range(3)]; sp.append(max(md) - min(md))
        sp = np.array(sp)
        print('%s %s: the way hem to first row %.2f to %.2f mm (rings v %.4f, %.4f) | spread of three stretches over all halves: %.2f, %.2f, %.2f mm (least, median, greatest) = %.3f to %.3f of the wide width, %.3f to %.3f of the narrow' % (tier, key, d.min(), d.max(), va, vb, sp.min(), np.median(sp), sp.max(), sp.min() / max(w), sp.max() / max(w), sp.min() / min(w), sp.max() / min(w)))
