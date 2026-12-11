# ring_wave.py: by file, no draw. The hem's edge rings against the first flat ring inside them, round the cuff (hemr's dump_TIER.json,
# unposed): for the rings at the script's v 0.1920 and 0.1880, each corner's place along the arm less that of the ring at v 0.1860 at the
# nearest u, in mm, printed round the cuff in 19 steps of u (the mean of the corners in each step), then least, greatest and how many
# times the line crosses its own mean (a slow wave crosses few times, teeth many).
import json, numpy as np
def run(tier, key):
    m = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; U = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    vs = (1 - U[:, 1]) if tier == 'film' else (0.9798 - U[:, 1]) / 0.67; vr = vs.round(4); ax = int(np.argmax(P[s].max(0) - P[s].min(0)))
    uof = (lambda i: U[i, 0]) if tier == 'film' else (lambda i: (U[i, 0] * 1280 - 768) / 512); ring = lambda v: np.where(s & (np.abs(vr - v) < 0.00015))[0]
    q0 = ring(0.1860); print('%s %s' % (tier, key))
    for v in (0.1920, 0.1880):
        q = ring(v); u = np.array([uof(i) for i in q]); d = np.array([P[i, ax] - P[q0[np.argmin(np.abs(U[q0][:, 0] - U[i, 0]))], ax] for i in q]); o = np.argsort(u); u, d = u[o], d[o]
        b = np.linspace(u.min(), u.max() + 1e-9, 20); mid = [d[(u >= b[k]) & (u < b[k + 1])].mean() if ((u >= b[k]) & (u < b[k + 1])).any() else float('nan') for k in range(19)]
        cross = int(np.sum(np.diff(np.sign(d - d.mean())) != 0))
        print('   v %.4f, %d corners, u %.2f to %.2f: %s | least %.2f, greatest %.2f mm, run %.2f | crosses its mean %d times' % (v, len(q), u.min(), u.max(), ' '.join('%.1f' % x for x in mid), d.min(), d.max(), d.max() - d.min(), cross))
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', ('right_hand', 'left_hand'))):
    for key in keys: run(tier, key)
