#!/usr/bin/env python3
"""up3count.py <paint.png> <name=dir of stills> ...: B3571 (2), the lower row's row on the game's own take (saltake.sh's stills, F1.03 frame 124, 1,080 px
square; crops as up3sheet.py: front 225,452,825,722 and seat 386,511,686,646). Bar (B2434 (4), lowrow.py's): the lower teeth's strip's height over the
upper teeth's, 0.25 within 0.10, from both views. There the rows came from a part mask's still; here from the plain still's colours:
  dark  = Lum under 45; the opening's dark = its largest joined piece;
  tooth = saturation under 0.40 and Lum over 60 and hue over 22 degrees (60 (G - B) / (R - B); the rough's lower lip's pale rim stands at hue 17,
          the teeth of both rows at 26 to 30, MEASURED on base and UL; the skin stands at 0.5 to 0.7; the rough's dim upper teeth at 0.3 to 0.4 with Lum 60 to 160, so the
          rule takes them too), in a joined piece of 12 px or more that touches the opening's dark grown by 3 px, in the columns the dark stands in
          (the cigar's ring and its shine lie right of them and touch no dark);
  in a column, tooth px above the middle of the column's dark are the upper row's, those below the lower row's.
A strip's height is the median of its px a column over the columns where both rows show (lowrow.py's way); with fewer than 5 such columns the ratio is
written as none. Also printed: lower px over upper px, and the columns. The copy (a /tmp copy of F1, crop 1630,470,1900,600) is read by the same
steps with its own colours (tooth = saturation under 0.30 and Lum over 110; dark = Lum under 60), as the readers did; its dim upper teeth at the left
are not taken, which the columns where both show do not need. The masks are painted to <paint.png> (upper white, lower yellow, the opening's dark
blue, the rest dimmed) to be looked at. B3589 (2), the place of the lower strip: the middle (the median column) of the columns where the lower row shows less the
middle of the upper row's columns, over the upper row's width (first column to last); + is toward the picture's right, the cigar's side in the copy and
in the cells; beside it the same from each row's first and last column. B3607 (3), bar 3's number by this mask (sheet_teeth.py's meaning: down the middle of the mouth, the seen upper teeth's
height over the opening's height): over the columns within a tenth of the upper row's width of its middle, the upper row's px in the column over the
run from its top to the lowest px of the dark or of the lower row; the median. Printed for every cell and the copy; a kind is held to it by hand
(within 20 percent of the copy's). Its bar (B3607 (2)): within -0.167 to +0.167 (the lower strip's middle under the middle third of the upper row), from both views
on both tiers; a cell with no lower row is outside. Exit 1 if a kind named with a leading + is outside either bar in any cell."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
paint = sys.argv[1]; kinds = sys.argv[2:]
CROPS = {'front': (225, 452, 825, 722), 'seat': (386, 511, 686, 646)}
TAKE = __import__('os').environ.get('UP3TAKE', 'F1.03_f124')  # B3630 (2): another take's stills (saltake2.sh), e.g. D2.10_f9; the crops hold the mouth there too (looked at)
def count(im, sat_t, lum_t, dark_t, hue_t=None):
    a = np.asarray(im.convert('RGB')).astype(float); mx = a.max(2); mn = a.min(2); sat = (mx - mn) / np.maximum(mx, 1); lum = a @ [0.299, 0.587, 0.114]
    dark = lum < dark_t; l, n = ndi.label(dark); s = ndi.sum(dark, l, range(1, n + 1)); o = l == (int(np.argmax(s)) + 1)
    tooth = (sat < sat_t) & (lum > lum_t)
    if hue_t is not None: tooth &= 60 * (a[..., 1] - a[..., 2]) / np.maximum(a[..., 0] - a[..., 2], 1) > hue_t
    lab, n = ndi.label(tooth); near = ndi.binary_dilation(o, iterations=3); keep = np.zeros_like(tooth)
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() >= 12 and (m & near).any(): keep |= m
    cols = o.any(0); keep &= cols[None, :]; up = np.zeros_like(keep); lo = np.zeros_like(keep)
    for x in np.nonzero(cols)[0]:
        mid = np.median(np.nonzero(o[:, x])[0]); ys = np.nonzero(keep[:, x])[0]; up[ys[ys < mid], x] = True; lo[ys[ys > mid], x] = True
    cu, cl = up.sum(0), lo.sum(0); both = (cu > 0) & (cl > 0); nb = int(both.sum())
    hu = float(np.median(cu[both])) if nb else 0.0; hl = float(np.median(cl[both])) if nb else 0.0
    xu = np.nonzero(cu > 0)[0]; xl = np.nonzero(cl > 0)[0]; wu = int(xu[-1] - xu[0] + 1) if len(xu) else 0
    place = (float(np.median(xl)) - float(np.median(xu))) / wu if len(xl) and wu else None; place2 = ((xl[0] + xl[-1]) / 2 - (xu[0] + xu[-1]) / 2) / wu if len(xl) and wu else None
    b3 = None
    if wu:
        mid = (xu[0] + xu[-1]) / 2; half = max(2, int(round(0.10 * wu))); rr = []; allm = up | lo | o
        for x in range(int(round(mid)) - half, int(round(mid)) + half + 1):
            if 0 <= x < up.shape[1] and up[:, x].any(): ys = np.nonzero(up[:, x])[0]; rr.append(len(ys) / (np.nonzero(allm[:, x])[0].max() - ys.min() + 1))
        b3 = float(np.median(rr)) if rr else None
    p = (a * 0.45).astype(np.uint8); p[o] = (30, 40, 110); p[up] = (255, 255, 255); p[lo] = (255, 220, 40)
    return dict(up=int(up.sum()), lo=int(lo.sum()), nb=nb, hu=hu, hl=hl, r=(hl / hu if nb >= 5 and hu else None), cl=int((cl > 0).sum()), cu=int((cu > 0).sum()), wu=wu, place=place, place2=place2, b3=b3, ends=(((xl[0] - xu[0]) / wu, (xl[-1] - xu[0] + 1) / wu) if len(xl) and wu else None)), Image.fromarray(p)
def line(name, c):
    r = 'none (under 5 columns where both show)' if c['r'] is None else f"{c['r']:.3f}"
    return f"{name}: upper {c['up']} px in {c['cu']} columns, lower {c['lo']} px in {c['cl']} columns; where both show ({c['nb']} columns): upper strip {c['hu']:.1f} px, lower strip {c['hl']:.1f} px; LOWER OVER UPPER {r}; px over px {c['lo'] / max(c['up'], 1):.3f}; PLACE " + ('none' if c['place'] is None else f"{c['place']:+.3f} (by first and last column {c['place2']:+.3f}; the upper row {c['wu']} px wide)") + ('' if c['b3'] is None else f"; UPPER TEETH OVER THE OPENING at the middle {c['b3']:.3f}") + ('' if c['ends'] is None else f"; LOWER ROW'S ENDS along the upper row's width (0 its left end, 1 its right) {c['ends'][0]:.2f} and {c['ends'][1]:.2f}")
c, refp = count(Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600)), 0.30, 110, 60); print(line('copy of F1', c)); cells = []; bad = 0
for t in ('rough', 'film'):
    for v in ('front', 'seat'):
        row = []
        for k in kinds:
            name, d = k.split('='); c, p = count(Image.open(f"{d}/sal_{t}_{v}_{TAKE}.png").crop(CROPS[v]), 0.40, 60, 45, 22.0); row.append(p.resize((300, 135), Image.LANCZOS))
            ok = c['r'] is not None and 0.15 <= c['r'] <= 0.35; okp = c['place'] is not None and -0.167 <= c['place'] <= 0.167
            print(line(f"{t} {v} {name.lstrip('+')}", c) + ('' if not name.startswith('+') else ('  RATIO in the bar' if ok else '  RATIO OUTSIDE 0.15 to 0.35') + ('; PLACE in the bar' if okp else '; PLACE OUTSIDE -0.167 to +0.167')))
            if name.startswith('+') and not (ok and okp): bad += 1
        cells.append(row)
W = Image.new('RGB', (300 * (len(kinds) + 1), 135 * len(cells)), (0, 0, 0))
for r, row in enumerate(cells):
    W.paste(refp.resize((280, 135), Image.LANCZOS), (10, r * 135))
    for i, cc in enumerate(row): W.paste(cc, (300 * (i + 1), r * 135))
W.save(paint); print(paint, W.size); sys.exit(1 if bad else 0)
