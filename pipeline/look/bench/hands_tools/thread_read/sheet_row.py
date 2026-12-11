# sheet_row.py: the colour sheets alone (made in /tmp by tex.py from the standing build_hands.py; no draw, no still). Along each twin row on
# the sheet, as tests/hands.cuff-stitch.test.ts lays the cuff's band (v from the foot, lip 0.008 to seam 0.192; u 0.60 to 0.95): at the
# row's middle line, texel by texel: which texels read as thread (red less blue over the half way between the line's 10th and 90th), how
# many texels a stitch and its gap take, the luma on the thread and in the gaps over the cloth's (the median luma of the band's lines from
# 0.20 to 0.60 of the cuff's length, where no row lies), and the same one and two lines to each side of the middle.
import sys, numpy as np
from PIL import Image
T = '/tmp/wp/thr2/tc'
for tier, f, x0, top, size in (('film', T + '/film_hnull/denim_color.png', 0, None, None), ('rough', T + '/rough_hnull/rough_sheet_colour.png', 736, 528, 512)):
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float); H, Wd = im.shape[:2]; size = size or Wd; y_top = 0 if top is None else H - top
    lum = im @ [0.2126, 0.7152, 0.0722]; rb = im[:, :, 0] - im[:, :, 2]; xa, xb = x0 + round(0.60 * size), x0 + round(0.95 * size)
    yl, ys = y_top + (1 - 0.008) * size, y_top + (1 - 0.192) * size; n = round(yl - ys); line = lambda at: min(H - 1, round(yl - 0.5 - (at * n - 0.5)))
    cloth = np.median(lum[line(0.60):line(0.20), xa:xb]); print('%s: the sheet %d x %d, the tile %d texels; the cuff\'s band %d lines; the cloth\'s luma %.1f (lines %d to %d); one texel is %.5f of v, %.4f of the cuff\'s length' % (tier, Wd, H, size, n, cloth, line(0.60), line(0.20), 1.0 / size, 1.0 / n))
    for at in (0.745, 0.885):
        y = line(at)
        for dy in (0, -1, 1, -2, 2):
            a_rb = rb[y + dy, xa:xb]; a_lu = lum[y + dy, xa:xb] / cloth; p = np.percentile(a_rb, [10, 90]); mid = p.mean(); on = a_rb > mid
            beg = [i for i in range(1, len(on)) if on[i] and not on[i - 1]]; rep = (beg[-1] - beg[0]) / (len(beg) - 1) if len(beg) > 1 else 0
            print('   row at %.3f, line %d (%+d): reads as thread %.2f of the length; a stitch with its gap %.2f texels (%.2f on, %.2f off) | luma over the cloth: on the thread %.2f, in the gaps %.2f (least %.2f) | red less blue on %+.0f, off %+.0f' % (at, y + dy, dy, on.mean(), rep, rep * on.mean(), rep * (1 - on.mean()), np.median(a_lu[on]), np.median(a_lu[~on]) if (~on).any() else float('nan'), a_lu.min(), np.median(a_rb[on]), np.median(a_rb[~on]) if (~on).any() else float('nan')))
