# rings_axial.py TIER: no picture opened, no draw. From the dump of the meshes at rest: each cuff's long line (first line through the cloth's points
# beyond v 0.30), then at each u of the hem's ring, for the rings of the band: the place along that line, the distance off it, and each gap split
# into its part along the line and its part across. Control: along^2 + across^2 = the corner-to-corner gap of twins_mm.py.
import json, sys, numpy as np
tier = sys.argv[1]; D = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
for key in sorted(D):
    m = D[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; UV = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    U = UV[:, 0]; vs = (1 - UV[:, 1]) if tier == 'film' else (0.9798 - UV[:, 1]) / 0.67; vr = vs.round(4)
    far = s & (vs > 0.30) & (vs < 0.98); c0 = P[far].mean(0); w, V = np.linalg.eigh(np.cov((P[far] - c0).T)); ax = V[:, -1]
    hem = s & (np.abs(vr - 0.192) < 0.0006)
    if np.dot(P[hem].mean(0) - c0, ax) < 0: ax = -ax          # the line points from the far sleeve to the hand
    def ring(v):
        q = np.where(s & (np.abs(vr - v) < 0.00015))[0]; q = q[np.argsort(U[q])]; return q[np.concatenate(([True], np.diff(U[q]) > 1e-4))]
    vv = sorted(v for v in np.unique(vr[s]) if len(ring(v)) >= 20 and 0.03 < v < 0.21)
    def at(v, i):
        q = ring(v); return P[q[np.argmin(np.abs(U[q] - U[i]))]]
    q = ring(min(vv, key=lambda x: abs(x - 0.1920))); us = U[q] if tier == 'film' else (U[q] * 1280 - 768) / 512
    band = [v for v in vv if v <= 0.1861]; pick = band[-4:] if tier == 'rough' else band[-7::2]
    print('%s %s: the long line %s (its share of the far cloth\'s spread %.3f); rings read at v %s' % (tier, key, ' '.join('%+.3f' % a for a in ax), w[-1] / w.sum(), ' '.join('%.4f' % v for v in pick)))
    print('   u of the script | hem\'s ring along the line less its least, mm | each ring read along the line, less the same ring\'s least round the arm, mm | gaps between them: along, across; ... | off the line at the ring next the hem, mm')
    A = np.array([[np.dot(at(v, i) - c0, ax) for v in pick] for i in q]); H = np.array([np.dot(P[i] - c0, ax) for i in q])
    R = np.array([[np.linalg.norm((at(v, i) - c0) - np.dot(at(v, i) - c0, ax) * ax) for v in pick] for i in q])
    out = []
    for j, i in enumerate(q):
        pts = [at(v, i) for v in pick]; g = []
        for a, b in zip(pts[:-1], pts[1:]):
            d = b - a; al = abs(np.dot(d, ax)); ac = np.linalg.norm(d - np.dot(d, ax) * ax); g.append((al, ac, np.linalg.norm(d)))
        out.append(g)
        print('   %.3f | %.1f | %s | %s | %.1f' % (us[j], H[j] - H.min(), ' '.join('%.1f' % x for x in (A[j] - A.min(0))), '; '.join('%.2f, %.2f' % (a, c) for a, c, _ in g), R[j, -1]))
    G = np.array(out)
    print('   gaps along the line: least %.2f, median %.2f, greatest %.2f mm; across: least %.2f, median %.2f, greatest %.2f mm; corner to corner: least %.2f, greatest %.2f mm' % (G[:, :, 0].min(), np.median(G[:, :, 0]), G[:, :, 0].max(), G[:, :, 1].min(), np.median(G[:, :, 1]), G[:, :, 1].max(), G[:, :, 2].min(), G[:, :, 2].max()))
    print('   the hem\'s ring along the line: spread round the arm %.1f mm; the ring next the hem: %.1f mm; the last ring read: %.1f mm' % (H.max() - H.min(), A[:, -1].max() - A[:, -1].min(), A[:, 0].max() - A[:, 0].min()))
