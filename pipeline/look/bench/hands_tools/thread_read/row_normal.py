# row_normal.py: the NORMAL sheets alone beside the colour sheets (both made in /tmp by tex.py from the standing build_hands.py; no draw,
# no still, no approved picture). Along each twin row's middle line, laid as sheet_row.py and tests/hands.cuff-stitch.test.ts lay the
# cuff's band: where the colour sheet reads thread and where gap (red less blue over the half way between the line's 10th and 90th), and
# on those texels the normal's tilt from straight up, split along the row (x) and across it (y), in degrees. The cloth's own tilt is the
# band's lines from 0.20 to 0.60 of the cuff's length, where no row lies. Then across the row: the tilt line by line through a stitch.
import numpy as np
from PIL import Image
T = '/tmp/wp/thr2/tc'
for tier, fc, fn, x0, top, size in (('film', 'film_hnull/denim_color.png', 'film_hnull/denim_normal.png', 0, None, None),
                                    ('rough', 'rough_hnull/rough_sheet_colour.png', 'rough_hnull/rough_sheet_normal.png', 736, 528, 512)):
    im = np.asarray(Image.open(T + '/' + fc).convert('RGB'), dtype=float); nm = np.asarray(Image.open(T + '/' + fn).convert('RGB'), dtype=float)
    H, Wd = im.shape[:2]; same = nm.shape[:2] == im.shape[:2]; size = size or Wd; y_top = 0 if top is None else H - top
    n = nm / 127.5 - 1.0; n /= np.linalg.norm(n, axis=2, keepdims=True)
    tx = np.degrees(np.arctan2(n[:, :, 0], n[:, :, 2])); ty = np.degrees(np.arctan2(n[:, :, 1], n[:, :, 2])); tt = np.degrees(np.arccos(np.clip(n[:, :, 2], -1, 1)))
    rb = im[:, :, 0] - im[:, :, 2]; xa, xb = x0 + round(0.60 * size), x0 + round(0.95 * size)
    yl, ys = y_top + (1 - 0.008) * size, y_top + (1 - 0.192) * size; nl = round(yl - ys); line = lambda at: min(H - 1, round(yl - 0.5 - (at * nl - 0.5)))
    c = (slice(line(0.60), line(0.20)), slice(xa, xb))
    print('%s: colour sheet %d x %d, normal sheet %s; the tile %d texels; the cloth\'s own tilt (weave), lines %d to %d: whole median %.1f, 90th %.1f deg; along the row |x| median %.1f, 90th %.1f; across |y| median %.1f, 90th %.1f' % (
        tier, Wd, H, 'the same size' if same else 'NOT the same size %s' % (nm.shape[:2],), size, line(0.60), line(0.20), np.median(tt[c]), np.percentile(tt[c], 90),
        np.median(np.abs(tx[c])), np.percentile(np.abs(tx[c]), 90), np.median(np.abs(ty[c])), np.percentile(np.abs(ty[c]), 90)))
    for at in (0.745, 0.885):
        y = line(at); a = rb[y, xa:xb]; mid = np.percentile(a, [10, 90]).mean(); on = a > mid
        ends = [i for i in range(1, len(on)) if on[i] != on[i - 1]]           # the first texel after each change
        x_row = tx[y, xa:xb]; y_row = ty[y, xa:xb]; w = tt[y, xa:xb]
        at_end = np.zeros(len(on), bool)
        for i in ends: at_end[max(0, i - 1):i + 1] = True
        fall = [x_row[max(0, i - 1):i + 1][np.argmax(np.abs(x_row[max(0, i - 1):i + 1]))] for i in ends if not on[i]]   # thread to gap
        rise = [x_row[max(0, i - 1):i + 1][np.argmax(np.abs(x_row[max(0, i - 1):i + 1]))] for i in ends if on[i]]       # gap to thread
        print('   row at %.3f (line %d): thread %.2f of the length, %d stitch ends | tilt along the row: on the thread away from its ends |x| median %.1f deg; in the gaps |x| median %.1f, most %.1f; at the two texels of an end: thread to gap median %+.1f (%.1f to %.1f), gap to thread median %+.1f (%.1f to %.1f)' % (
            at, y, on.mean(), len(ends), np.median(np.abs(x_row[on & ~at_end])) if (on & ~at_end).any() else float('nan'),
            np.median(np.abs(x_row[~on])), np.abs(x_row[~on]).max(), np.median(fall), min(fall), max(fall), np.median(rise), min(rise), max(rise)))
        print('      texels of the line with a tilt along the row of 10 deg or more: %.2f of the length; of 20 or more: %.2f; of 30 or more: %.2f' % ((np.abs(x_row) >= 10).mean(), (np.abs(x_row) >= 20).mean(), (np.abs(x_row) >= 30).mean()))
        cols = np.where(on & ~at_end)[0] + xa
        print('      across the row, on the thread\'s columns, the median tilt across (y) line by line from 6 below the middle to 6 above: ' + ' '.join('%+.0f' % np.median(ty[y + d, cols]) for d in range(-6, 7)))
        print('      the same in the gaps\' columns: ' + ' '.join('%+.0f' % np.median(ty[y + d, np.where(~on)[0] + xa]) for d in range(-6, 7)))
# a sum, not a measure: a matte face tilted by t toward or away from a lamp that stands i off the cloth's own normal reads cos(i -/+ t) / cos(i)
print('sum (matte face, no measure): tilt t away from a lamp i off the normal reads cos(i + t) / cos(i) of the flat cloth:')
for i in (20, 40, 60):
    print('   lamp %d deg off: ' % i + '; '.join('t %d: %.2f away, %.2f toward' % (t, max(0, np.cos(np.radians(i + t))) / np.cos(np.radians(i)), np.cos(np.radians(i - t)) / np.cos(np.radians(i))) for t in (10, 20, 30, 40)))
