# ring_skew.py: by file, no draw. Are the twin stitch rows parallel to the hem in the MODEL? The page's own corners of each tier's right
# and left cuff (hemr's dump_TIER.json: the mesh as the page holds it, unposed), the rings found by the sheet's v. For each corner of the
# hem's seam ring (the script's v 0.192) the way along the surface, ring to ring at the nearest u, to the script's v of each twin row
# (0.1708 and 0.1451; between two rings by a straight share): its least, median and greatest round the cuff, in mm. Then a plane laid
# through the seam ring and through each row's line (least squares): the angle between them, and each line's run along the plane's normal.
import json, numpy as np
ROWS = (0.1708, 0.1451); SEAM = 0.192
def run(tier, key):
    m = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))[key]; P = np.array(m['position']['v']).reshape(-1, 3) * 1000; U = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    if tier == 'film': vs = 1 - U[:, 1]
    else: vs = (0.9798 - U[:, 1]) / 0.67          # the rough sheet: y = (0.9798 - 0.67 v) * 768, the page's uv y = y / 768
    vr = vs.round(4); rings = []
    for v in np.unique(vr[s]):
        q = np.where(s & (vr == v))[0]
        if len(q) >= 20 and 0.10 < v < 0.21: rings.append((v, q))
    rings.sort(key=lambda r: -r[0]); k0 = int(np.argmin([abs(v - SEAM) for v, q in rings])); v0, q0 = rings[k0]
    print('%s %s: %d rings between v 0.10 and 0.21; the seam ring at v %.4f, %d corners; rings\' v from it toward the hand: %s' % (tier, key, len(rings), v0, len(q0), ' '.join('%.4f' % v for v, q in rings[k0:k0 + 9])))
    out = {r: [] for r in ROWS}; pts = {r: [] for r in ROWS}
    for i in q0:
        cur, way, vcur = i, 0.0, v0
        for v1, q1 in rings[k0 + 1:]:
            j = q1[np.argmin(np.abs(U[q1][:, 0] - U[i, 0]))]; seg = np.linalg.norm(P[j] - P[cur])
            for r in ROWS:
                if vcur >= r > v1 and len(out[r]) < len(q0) and (not out[r] or True):
                    f = (vcur - r) / (vcur - v1); out[r].append(way + f * seg); pts[r].append(P[cur] + f * (P[j] - P[cur]))
            way += seg; cur, vcur = j, v1
            if vcur < min(ROWS): break
    def plane(X):
        c = X.mean(0); u, sv, vt = np.linalg.svd(X - c); n = vt[2]; return c, n, (X - c) @ n
    c0, n0, d0 = plane(P[q0])
    print('   the seam ring: off its own plane by %.2f mm at the most' % np.abs(d0).max())
    for r in ROWS:
        w = np.array(out[r]); X = np.array(pts[r]); c, n, dd = plane(X); ang = np.degrees(np.arccos(min(1.0, abs(n @ n0)))); along = (X - c0) @ n0
        print('   row at v %.4f: the way from the seam ring %.2f, %.2f, %.2f mm (least, median, greatest; %d corners; spread %.0f in 100 of the median) | its plane against the seam ring\'s %.2f degrees | its run along the seam plane\'s normal %.2f to %.2f mm' % (r, w.min(), np.median(w), w.max(), len(w), 100 * (w.max() - w.min()) / np.median(w), ang, np.abs(along).min(), np.abs(along).max()))
for tier, keys in (('film', ('right_denim_cuff', 'left_denim_cuff')), ('rough', None)):
    d = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier))
    for key in (keys or [k for k in d if 'hand' in k]): run(tier, key)
