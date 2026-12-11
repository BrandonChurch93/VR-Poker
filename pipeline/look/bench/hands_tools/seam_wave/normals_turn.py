# normals_turn.py: arithmetic on HELD dumps of the page's corners (dump.mjs: hemr's dump = the standing tree, dp_build = be0330db), nothing run on a page. How far
# the cloth's normals turned between the standing files and the seam build, by ring (script v), and how far the points moved.
import json, numpy as np
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', ('right_hand', 'left_hand'))):
    A = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); B = json.load(open('/tmp/wp/seam/dp_build/dump_%s.json' % tier))
    for key in keys:
        a, b = A[key], B[key]; Pa = np.array(a['position']['v']).reshape(-1, 3) * 1000; Pb = np.array(b['position']['v']).reshape(-1, 3) * 1000
        Na = np.array(a['normal']['v']).reshape(-1, 3); Nb = np.array(b['normal']['v']).reshape(-1, 3); U = np.array(a['uv']['v']).reshape(-1, 2)
        s = np.ones(len(Pa), bool) if not a.get('part') else np.array(a['part']['v']).round() == 1
        vs = (1 - U[:, 1]) if tier == 'film' else (0.9798 - U[:, 1]) / 0.67; vr = vs.round(4)
        ang = np.degrees(np.arccos(np.clip((Na * Nb).sum(1) / (np.linalg.norm(Na, axis=1) * np.linalg.norm(Nb, axis=1) + 1e-12), -1, 1))); mv = np.linalg.norm(Pa - Pb, axis=1)
        print('%s %s: cloth corners %d; moved by over 0.01 mm %d (farthest %.2f mm); normals turned by over 0.5 degrees %d, over 2 degrees %d, the greatest %.1f degrees' % (tier, key, s.sum(), (mv[s] > 0.01).sum(), mv[s].max(), (ang[s] > 0.5).sum(), (ang[s] > 2).sum(), ang[s].max()))
        for v in sorted(np.unique(vr[s])):
            q = np.where(s & (np.abs(vr - v) < 0.00015))[0]
            if len(q) >= 20 and (ang[q].max() > 0.5 or mv[q].max() > 0.01):
                print('   ring v %.4f: %d corners; moved up to %.2f mm; normals turned %.1f (median) to %.1f degrees' % (v, len(q), mv[q].max(), np.median(ang[q]), ang[q].max()))
