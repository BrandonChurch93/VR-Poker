# lip_mm.py: by file, no draw. The pale lip's place and width in mm on each tier's right cuff, at the cuff's seen edge (its end by the seam,
# where it steps out from the sleeve): the colour picture (as held in the .glb, copied to /tmp/wp/hemr/glb) read row by row, each row placed
# on the mesh through the mesh's own map (the page's corners, dump_TIER.json).
# s = mm along the cuff's surface from the edge ring, measured ring to ring in 3D (median over the ring's corners, each to the corner of the
# next ring nearest in u). The edge ring = the first ring of the step out (the ring after which the width across grows the most, among the
# rings 45 to 58 mm along the arm). Minus is in the cuff (toward the hand), plus is toward the sleeve, as in the px tables.
# Body = the median luma of the rows 6 to 18 mm in (the bar tool's band for the cuff, 0.06 to 0.18 W, at 0.45 mm a px; thread rows left in).
# Read twice: each row by its median (luma of 255) and by its linear mean turned back to luma (what a page's filter does).
# The lip's ends are read at 1.10 of the body by medians and at 1.04 by linear means (the pale weave lifts the mean of the body).
# Prints the rings, each row near the edge, then where the lip first reads 1.10 of the body coming from inside, its most, its width.
import json, sys, numpy as np
from PIL import Image
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(l): return 255 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
ST = np.arange(-9.0, 2.01, 0.5)
def run(tier, key, pic, stat):
    d = json.load(open('/tmp/wp/hemr/dump_%s.json' % tier)); m = d[key]
    P = np.array(m['position']['v']).reshape(-1, 3) * 1000; U = np.array(m['uv']['v']).reshape(-1, 2)
    s = np.ones(len(P), bool) if not m.get('part') else np.array(m['part']['v']).round() == 1
    im = np.asarray(Image.open(pic).convert('RGB')).astype(float); H, W = im.shape[:2]
    lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]; LL = 0.2126 * lin(im[..., 0]) + 0.7152 * lin(im[..., 1]) + 0.0722 * lin(im[..., 2])
    ax = int(np.argmax(P[s].max(0) - P[s].min(0))); o = [i for i in range(3) if i != ax]
    vs = [v for v in np.unique(U[s][:, 1].round(4)) if (s & (np.abs(U[:, 1] - v) < 0.00006)).sum() >= 20]
    rings = [(v, np.where(s & (np.abs(U[:, 1] - v) < 0.00006))[0]) for v in vs]
    rings = [(v, q) for v, q in rings if 20 < P[q][:, ax].mean() < 80]; rings.sort(key=lambda r: r[0])
    wid = [max(P[q][:, i].max() - P[q][:, i].min() for i in o) for v, q in rings]; mid = [P[q][:, ax].mean() for v, q in rings]
    cand = [k for k in range(len(rings) - 1) if 45 < mid[k] < 58]; e = max(cand, key=lambda k: wid[k + 1] - wid[k])
    step = []
    for (v0, q0), (v1, q1) in zip(rings[:-1], rings[1:]):
        dd = [np.linalg.norm(P[i] - P[q1[np.argmin(np.abs(U[q1][:, 0] - U[i, 0]))]]) for i in q0]; step.append(float(np.median(dd)))
    cum = np.concatenate([[0], np.cumsum(step)]); cum = -(cum - cum[e])
    u0, u1 = U[s][:, 0].min(), U[s][:, 0].max(); x0, x1 = int(round(u0 * W)), int(round(u1 * W))
    print('%s, rows read by their %s: picture %d x %d, the cuff in columns %d to %d; the edge ring (the foot of the step out) at v %.4f, row %.1f' % (tier, stat, W, H, x0, x1, rings[e][0], rings[e][0] * H))
    for k, (v, q) in enumerate(rings):
        if -16 < cum[k] < 12: print('   ring v %.4f row %6.1f at %+6.2f mm (along the arm %.1f to %.1f mm); across %.1f mm' % (v, v * H, cum[k], P[q][:, ax].min(), P[q][:, ax].max(), wid[k]))
    rv = np.array([v for v, q in rings]); rows = np.arange(int(rings[0][0] * H), min(H, int(np.ceil(rings[-1][0] * H)) + 1))
    sm = np.interp((rows + 0.5) / H, rv, cum); L = np.array([np.median(lum[r, x0:x1]) for r in rows]) if stat == 'median' else np.array([float(srgb(np.array(LL[r, x0:x1].mean()))) for r in rows])
    body = float(np.median(L[(sm <= -6) & (sm >= -18)])) if stat == 'median' else float(srgb(np.array(np.mean(lin(L[(sm <= -6) & (sm >= -18)]))))); R = L / body
    print('   body (6 to 18 mm in) luma %.1f; rows a mm on the lip (edge ring to 3 rings in): %.2f' % (body, (rv[e + 3] - rv[e]) * H / (cum[e] - cum[e + 3])))
    near = (sm >= -9) & (sm <= 5)
    print('   row | mm | luma | over body')
    for r, a, b, c in zip(rows[near], sm[near], L[near], R[near]): print('   %4d | %+6.2f | %5.1f | %.3f' % (r, a, b, c))
    th = 1.10 if stat == 'median' else 1.04; lip = [j for j in range(len(R)) if -8.5 < sm[j] <= 1.0 and R[j] >= th]
    k = max(lip, key=lambda j: R[j]); i = min(lip, key=lambda j: sm[j]); x = max(lip, key=lambda j: sm[j])
    half = 1 + (R[k] - 1) / 2; hh = [j for j in lip if R[j] >= half]
    print('   %s: the lip over %.2f of the body from %+.2f mm to %+.2f mm (%d rows, %.2f mm); its most %.3f at %+.2f mm (row %d); over half its rise (%.3f) from %+.2f to %+.2f mm (%d rows)' % (tier, th, sm[i], sm[x], len(lip), sm[x] - sm[i], R[k], sm[k], rows[k], half, min(sm[j] for j in hh), max(sm[j] for j in hh), len(hh)))
    o2 = np.argsort(sm); return sm[i], sm[x], R[k], sm[k], float(np.mean([R[j] for j in lip])), wid[e + 1] - wid[e], np.interp(ST, sm[o2], R[o2]), body
for stat in ('median', 'linear mean'):
    r = run('rough', 'right_hand', '/tmp/wp/hemr/glb/rough/01_rough_sheet_colour.png', stat); print()
    f = run('film', 'right_denim_cuff', '/tmp/wp/hemr/glb/film/01_denim_color.png', stat); print()
    print('by the %s: film less rough: the lip\'s inner end %+.2f mm, its outer end %+.2f mm, its most %+.3f at %+.2f mm; mean over the lip rows %.3f film, %.3f rough; body %.1f film, %.1f rough; the step out across %.1f mm film, %.1f mm rough' % (stat, f[0] - r[0], f[1] - r[1], f[2] - r[2], f[3] - r[3], f[4], r[4], f[7], r[7], f[5], r[5]))
    print('mm from the edge ring | ' + ' | '.join('%+.1f' % v for v in ST))
    print('rough, over its body, by the %s | ' % stat + ' | '.join('%.3f' % v for v in r[6]))
    print('film, over its body, by the %s | ' % stat + ' | '.join('%.3f' % v for v in f[6]))
    print('film less rough | ' + ' | '.join('%+.3f' % v for v in f[6] - r[6])); print()
