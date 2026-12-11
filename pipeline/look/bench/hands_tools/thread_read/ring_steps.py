# ring_steps.py: by file, no draw. Ring to ring along the cuff from the hem's seam ring toward the hand (hemr's dump_TIER.json, the page's
# own corners, unposed): the step in mm at each corner (to the corner of the next ring nearest in u), its least, median and greatest round
# the cuff and the u where the least and the greatest lie; and each ring's run along the arm (the mesh's longest axis), least to greatest.
import json, numpy as np
def run(tier, key):
    m = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; U = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    vs = (1 - U[:, 1]) if tier == 'film' else (0.9798 - U[:, 1]) / 0.67; vr = vs.round(4); rings = []
    for v in np.unique(vr[s]):
        q = np.where(s & (vr == v))[0]
        if len(q) >= 20 and 0.10 < v < 0.21: rings.append((v, q))
    rings.sort(key=lambda r: -r[0]); k0 = int(np.argmin([abs(v - 0.192) for v, q in rings])); ax = int(np.argmax(P[s].max(0) - P[s].min(0)))
    uof = (lambda i: U[i, 0]) if tier == 'film' else (lambda i: (U[i, 0] * 1280 - 768) / 512)
    print('%s %s (the arm runs along axis %d)' % (tier, key, ax))
    for (va, qa), (vb, qb) in zip(rings[k0:k0 + 5], rings[k0 + 1:k0 + 6]):
        st = np.array([np.linalg.norm(P[i] - P[qb[np.argmin(np.abs(U[qb][:, 0] - U[i, 0]))]]) for i in qa]); ua = np.array([uof(i) for i in qa])
        print('   v %.4f to %.4f: step %.2f, %.2f, %.2f mm (least at u %.2f, greatest at u %.2f) | per 0.01 of v: %.2f to %.2f mm | ring at v %.4f runs %.1f to %.1f mm along the arm' % (va, vb, st.min(), np.median(st), st.max(), ua[st.argmin()], ua[st.argmax()], st.min() / (va - vb) * 0.01, st.max() / (va - vb) * 0.01, va, P[qa][:, ax].min(), P[qa][:, ax].max()))
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', ('right_hand', 'left_hand'))):
    for key in keys: run(tier, key)
