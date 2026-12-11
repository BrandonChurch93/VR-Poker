# ring_width.py: by file, no draw. The hem's widest ring (script v 0.1880): its two widths across the arm in mm, and the wave's run
# (ring_wave.py) as a share of each. Which width the seat sees is the view's and is not read here.
import json, numpy as np
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', ('right_hand', 'left_hand'))):
    for key in keys:
        m = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; U = np.array(m['uv']['v']).reshape(-1, 2)
        s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
        vs = (1 - U[:, 1]) if tier == 'film' else (0.9798 - U[:, 1]) / 0.67; ax = int(np.argmax(P[s].max(0) - P[s].min(0)))
        q = np.where(s & (np.abs(vs - 0.1880) < 0.00015))[0]; o = [a for a in range(3) if a != ax]; w = [P[q][:, a].max() - P[q][:, a].min() for a in o]
        d = P[q][:, ax]; print('%s %s: widths %.1f and %.1f mm; the ring runs %.2f mm along the arm = %.3f and %.3f of them' % (tier, key, w[0], w[1], d.max() - d.min(), (d.max() - d.min()) / w[0], (d.max() - d.min()) / w[1]))
