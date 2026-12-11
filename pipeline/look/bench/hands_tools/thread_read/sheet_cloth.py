# sheet_cloth.py: the two tiers' colour sheets alone (made in /tmp by tex.py from the standing build_hands.py; the sheets sheet_row.py
# read; no draw, no still, no approved picture). The CLOTH's luma line by line across the cuff's band near the twin rows and the hem,
# laid as sheet_row.py lays the band (v from the foot; u 0.60 to 0.95). On each line the cloth is the texels whose red less blue lies
# under the half way between the band's cloth and its thread (so the thread is left out); the line's number is their mean luma.
# Then the two bands of THREAD_BAND_READ.md, turned from W into v by 69 mm a W and 291 mm a whole v (recorded sizes; a sum):
#   box:   from 0.031 W on the hem's side of the first row to 0.070 W past the second
#   tight: within 0.020 W of either row
# and the cloth by the rows over the box's cloth, to set beside the stills' recorded 1.025 to 1.045 (ours) and 0.921 to 0.961 (copies).
# By file, beside each line: the fade the script mixes in there (cuff_edge_fade's seam term, 0.36 * exp(-((v - 0.186) / 0.011)^2)),
# the hem's even rim (0.44 * 0.20 * exp(-((v - 0.189) / 0.0036)^2)) and the trough (0.35 * 0.55 * exp(-(d / 0.0044)^2) * (1 - band)).
import numpy as np
from PIL import Image
T = '/tmp/wp/thr2/tc'; MM_W, MM_V = 69.0, 291.0; LIP, SEAM = 0.008, 0.192
ROWS = [LIP + s * (SEAM - LIP) for s in (0.885, 0.745)]            # the first row (nearer the hem) and the second
w2v = lambda w: w * MM_W / MM_V
box = (ROWS[1] - w2v(0.070), ROWS[0] + w2v(0.031)); tight = [(r - w2v(0.020), r + w2v(0.020)) for r in ROWS]
print('by sum: 0.020 W is %.4f of v (%.1f mm), 0.031 W %.4f, 0.070 W %.4f; the rows at v %.4f and %.4f; the box v %.4f to %.4f; tight v %.4f to %.4f and %.4f to %.4f' % (w2v(0.020), 0.020 * MM_W, w2v(0.031), w2v(0.070), ROWS[0], ROWS[1], box[0], box[1], tight[0][0], tight[0][1], tight[1][0], tight[1][1]))
fade = lambda v: 0.36 * np.exp(-((v - 0.186) / 0.011) ** 2); rim = lambda v: 0.44 * 0.20 * np.exp(-((v - 0.189) / 0.0036) ** 2)
def trough(v):
    t = 0.0
    for r in ROWS:
        d = v - r; band = np.exp(-(d / 0.00232) ** 4); t = max(t, np.exp(-(d / 0.0044) ** 2) * (1 - band) * 0.55)
    return 0.35 * t
for tier, f, x0, top, size in (('film', T + '/film_hnull/denim_color.png', 0, None, None), ('rough', T + '/rough_hnull/rough_sheet_colour.png', 736, 528, 512)):
    im = np.asarray(Image.open(f).convert('RGB'), dtype=float); H, Wd = im.shape[:2]; size = size or Wd; y_top = 0 if top is None else H - top
    lum = im @ [0.2126, 0.7152, 0.0722]; rb = im[:, :, 0] - im[:, :, 2]; xa, xb = x0 + round(0.60 * size), x0 + round(0.95 * size)
    y_of = lambda v: int(round(y_top + (1 - v) * size - 0.5)); v_of = lambda y: 1 - (y + 0.5 - y_top) / size
    ys = list(range(y_of(0.200), y_of(0.110) + 1))
    cloth_rb = np.median(rb[y_of(0.13):y_of(0.10), xa:xb]); thread_rb = np.percentile(rb[y_of(ROWS[0]), xa:xb], 90); cut = (cloth_rb + thread_rb) / 2
    line = {}
    for y in ys:
        m = rb[y, xa:xb] < cut; line[y] = (lum[y, xa:xb][m].mean() if m.sum() >= 0.05 * (xb - xa) else float('nan'), m.mean())
    inb = lambda y, b: b[0] <= v_of(y) <= b[1]
    mean_of = lambda sel: np.nanmean([line[y][0] for y in ys if sel(y)])
    box_l = mean_of(lambda y: inb(y, box)); tight_l = mean_of(lambda y: inb(y, tight[0]) or inb(y, tight[1])); t0 = mean_of(lambda y: inb(y, tight[0])); t1 = mean_of(lambda y: inb(y, tight[1]))
    far = mean_of(lambda y: 0.110 <= v_of(y) <= 0.125)
    wmean = lambda sel: sum(line[y][0] * line[y][1] for y in ys if sel(y) and line[y][1] > 0) / sum(line[y][1] for y in ys if sel(y) and line[y][1] > 0)   # texel by texel
    wb, wt = wmean(lambda y: inb(y, box)), wmean(lambda y: inb(y, tight[0]) or inb(y, tight[1]))
    off = wmean(lambda y: inb(y, box) and not (inb(y, tight[0]) or inb(y, tight[1])))
    print('%s: one texel is %.5f of v; the cloth\'s luma in the box %.1f; within 0.020 W of the rows %.1f = %.3f of the box\'s (by the first row %.3f, by the second %.3f); the cloth past the box, v 0.110 to 0.125: %.3f of the box\'s' % (tier, 1 / size, box_l, tight_l, tight_l / box_l, t0 / box_l, t1 / box_l, far / box_l))
    print('   texel by texel (each cloth texel once): within 0.020 W of the rows %.3f of the box\'s cloth; of the box\'s cloth outside that: %.3f' % (wt / wb, wt / off))
    print('   line by line from the seam toward the wrist: v, the cloth\'s luma over the box\'s, share of the line that is cloth | by file there: fade, even rim, trough')
    for y in ys:
        v = v_of(y); tag = ('  <- the first row' if abs(v - ROWS[0]) <= 0.5 / size else '  <- the second row' if abs(v - ROWS[1]) <= 0.5 / size else '') + ('  [tight]' if inb(y, tight[0]) or inb(y, tight[1]) else '') + ('  [box]' if inb(y, box) else '')
        if tier == 'film' and (y % 2) and not tag.startswith('  <-'): continue
        print('   v %.4f: %.3f, %.2f | %.3f, %.3f, %.3f%s' % (v, line[y][0] / box_l, line[y][1], fade(v), rim(v), trough(v), tag))
