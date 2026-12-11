# sheet_span.py: the two tiers' colour sheets alone (as sheet_cloth.py; no draw, no still, no approved picture), read with
# thread_band.py's OWN bands and OWN measure, which sheet_cloth.py did not take:
#   tight : ONE span, from 0.020 W on the hem's side of the first row to 0.020 W past the second (the cloth between the rows is in it)
#   box   : from 0.031 W on the hem's side of the first row to 0.070 W past the second
#   cloth : the median colour of ALL the texels of the band, thread and all (the tool's "cloth"); its luma
# Beside it: the same two bands with the thread left out (texels whose red less blue lies under the half way between cloth and thread),
# and the share of each band's texels that are thread. W into v by 69 mm a W and 291 mm a whole v (recorded sizes; a sum).
import numpy as np
from PIL import Image
T = '/tmp/wp/thr2/tc'; MM_W, MM_V = 69.0, 291.0; LIP, SEAM = 0.008, 0.192
ROWS = [LIP + s * (SEAM - LIP) for s in (0.885, 0.745)]; w2v = lambda w: w * MM_W / MM_V
box = (ROWS[1] - w2v(0.070), ROWS[0] + w2v(0.031)); span = (ROWS[1] - w2v(0.020), ROWS[0] + w2v(0.020)); mid = (ROWS[1] + w2v(0.020), ROWS[0] - w2v(0.020))
L = np.array([0.2126, 0.7152, 0.0722])
print('by sum: the box v %.4f to %.4f (%.1f mm wide); the tight span v %.4f to %.4f (%.1f mm); the rows %.1f mm apart' % (box[0], box[1], (box[1] - box[0]) * MM_V, span[0], span[1], (span[1] - span[0]) * MM_V, (ROWS[0] - ROWS[1]) * MM_V))
for tier, f, x0, top, size in (('film', T + '/film_hnull/denim_color.png', 0, None, None), ('rough', T + '/rough_hnull/rough_sheet_colour.png', 736, 528, 512)):
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float); H, Wd = im.shape[:2]; size = size or Wd; y_top = 0 if top is None else H - top
    xa, xb = x0 + round(0.60 * size), x0 + round(0.95 * size); y_of = lambda v: int(round(y_top + (1 - v) * size - 0.5)); v_of = lambda y: 1 - (y + 0.5 - y_top) / size
    rb = im[:, :, 0] - im[:, :, 2]; cut = (np.median(rb[y_of(0.13):y_of(0.10), xa:xb]) + np.percentile(rb[y_of(ROWS[0]), xa:xb], 90)) / 2
    def band(b):
        ys = [y for y in range(y_of(0.200), y_of(0.110) + 1) if b[0] <= v_of(y) <= b[1]]; p = im[ys, xa:xb].reshape(-1, 3); q = p[:, 0] - p[:, 2]; th = q >= cut
        return len(ys), np.median(p, 0) @ L, (p[~th] @ L).mean(), np.median(p[~th], 0) @ L, th.mean(), np.median(p[q >= np.quantile(q, 0.97)], 0) @ L
    nb, mb, cb, cmb, sb, tb = band(box); nt, mt, ct, cmt, st, tt = band(span); nm, mm, cm, cmm, sm, tm = band(mid)
    print('%s: lines taken: box %d, span %d' % (tier, nb, nt))
    print('   the tool\'s own measure (median of all, thread and all): the span\'s over the box\'s %.3f   [the stills, STATED: ours 1.025 to 1.045; the copies 0.921 to 0.961]' % (mt / mb))
    print('   the thread left out: mean %.3f, median %.3f' % (ct / cb, cmt / cmb))
    print('   thread\'s share of the texels: box %.3f, span %.3f' % (sb, st))
    print('   the cloth between the rows alone (0.020 W clear of each row; %d lines): the tool\'s measure %.3f of the box\'s; the thread left out, mean %.3f' % (nm, mm / mb, cm / cb))
    print('   T1 by the tool\'s measure on the sheet: box %.3f, span %.3f' % (tb / mb, tt / mt))
    # the same, with the bands as wide ON THE CLOTH as the stills took them: there the rows stand 0.062 W apart (right cuffs) and
    # 0.076 to 0.080 W (left), recorded, where the sheet's stand 0.109 W apart by sum; so a W of the still across the rows is K W of cloth
    for side, gap in (('right', 0.062), ('left', 0.080 if tier == 'rough' else 0.076)):
        K = (ROWS[0] - ROWS[1]) * MM_V / MM_W / gap; bx = (ROWS[1] - K * w2v(0.070), ROWS[0] + K * w2v(0.031)); sp = (ROWS[1] - K * w2v(0.020), ROWS[0] + K * w2v(0.020))
        b, t = band(bx), band(sp)
        print('   bands as the %s cuff\'s still took them (K %.2f; box v %.4f to %.4f, span v %.4f to %.4f): the tool\'s measure %.3f; the thread left out, mean %.3f; thread\'s share box %.3f, span %.3f' % (side, K, bx[0], bx[1], sp[0], sp[1], t[1] / b[1], t[2] / b[2], b[4], t[4]))
