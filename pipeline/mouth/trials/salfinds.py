#!/usr/bin/env python3
"""salfinds.py <paint.png> <name=dir of stills> ...: the readers' finds on sheet m228 (vq7's and the second reader's), each as a row read before any mend, on the
game's own take (saltake.sh's stills, F1.03 frame 124; crops as up3sheet.py: front 225,452,825,722; seat 386,511,686,646) and on the copy (a /tmp copy of F1,
crop 1630,470,1900,600), by up3count.py's masks (the opening's dark, the upper row, the lower row; its colours for the cells and for the copy).
Row 1, THE GAP THROUGH THE UPPER ROW (find 3: 'a V-shaped gap through the upper row near its left end, 25-26 px wide at mid height'): in each column between the
   upper row's first and last, how far the row's top px stands below the row's upper edge there (the median top of the columns within 0.15 of the row's width
   either side; a column with none of the row's px counts as the row's whole height), over the row's height (the median px a column). A notch = a run of
   columns where that is 0.5 or more. Printed: the widest notch, where, its width over the row's width, and the deepest column. Bar: no notch wider than 0.02
   of the row's width (the copy read by the same rule is printed beside it). Also printed, not held: the widest run of px not the row's along its middle height.
Row 3, THE LOWER STRIP'S LIGHT (find 4: 'in rows 1-2 the lower strip is no lighter than the lower lip (0.97-1.005 of it); the copy's is 1.285'): the mean Lum of
   the lower row's px over the mean Lum of the lip under it (in each of the strip's columns the px 4 to 14 px under the strip's lowest px at the front's scale,
   half that from the seat, that are not the dark, not a row's). Bar: within 20 percent of the copy's by the same rule; a cell with no lower row is outside.
Row 4, THE HUMP ON THE LOWER STRIP'S UPPER EDGE (find 5: 'a pointed bump on its upper edge at x 387-398 (3-6 px high) with a notch left of it; the copy's upper
   edge stays within 3 px over its middle 117 px'): over the middle 0.6 of the strip's columns, the top px's highest less its lowest, over the strip's width.
   Bar: at most 0.031 (the readers' 3 over 117 for the copy, and 20 percent); the copy by this rule is printed; a cell with no lower row is outside.
Row 5, THE POINTED PIECE BY THE STICK (find (h) 5: 'a pink pointed piece stands up at the right end of the lower lip ... the lit lip begins at y 198-202 at
   x 480 and at y 162-165 at x 490'): the opening's dark's lowest px a column; in the right third of its columns the greatest rise over 10 columns (5 from the
   seat), over the upper row's width. Bar: at most 0.05; the copy by this rule is printed.
(Find (h) 8, 'more teeth show in the upper row, 7-8 counted against 5': NO ROW here. A count of dark lines along the row's middle height reads the copy as 2
teeth where the readers count 5, so no rule of mine counts as they do yet.)
A name with a leading + is held to the bars (exit 1 if outside). No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
paint = sys.argv[1]; kinds = sys.argv[2:]
CROPS = {'front': (225, 452, 825, 722), 'seat': (386, 511, 686, 646)}
def masks(im, sat_t, lum_t, dark_t, hue_t=None):  # up3count.py's count(), its masks only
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
    return a, lum, o, up, lo
def gap(up):
    cu = up.sum(0); xs = np.nonzero(cu)[0]
    if not len(xs): return None
    x0, x1 = int(xs[0]), int(xs[-1]); w = x1 - x0 + 1; H = float(np.median(cu[xs])); top = np.full(up.shape[1], np.nan); top[xs] = [np.nonzero(up[:, x])[0].min() for x in xs]
    k = max(2, int(round(0.15 * w))); dep = np.zeros(up.shape[1])
    for x in range(x0, x1 + 1):
        ref = np.nanmedian(top[max(x0, x - k):min(x1, x + k) + 1]); dep[x] = H if np.isnan(top[x]) else top[x] - ref
    deep = dep >= 0.5 * H; best = (0, x0); run = 0
    for x in range(x0, x1 + 1):
        run = run + 1 if deep[x] else 0
        if run > best[0]: best = (run, x - run + 1)
    mids = [(np.nonzero(up[:, x])[0].min() + np.nonzero(up[:, x])[0].max()) / 2 for x in xs]; y = int(round(float(np.median(mids)))); r = up[y]; rx = np.nonzero(r)[0]; mw = 0; run = 0
    for x in (range(rx[0], rx[-1] + 1) if len(rx) else []):
        run = 0 if r[x] else run + 1; mw = max(mw, run)
    return dict(y=y, w=w, H=H, widest=best[0], at=best[1], deepest=float(dep[x0:x1 + 1].max() / H), deepat=int(x0 + np.argmax(dep[x0:x1 + 1])), mid=mw, top=top)
def read(im, th, sc):
    a, lum, o, up, lo = masks(im, *th); p = (a * 0.45).astype(np.uint8); p[o] = (30, 40, 110); p[up] = (255, 255, 255); p[lo] = (255, 220, 40); g = gap(up)
    if g is None: return None, Image.fromarray(p)
    if g['widest']: p[:6, g['at']:g['at'] + g['widest']] = (255, 0, 0)
    xl = np.nonzero(lo.sum(0))[0]; g.update(ratio=None, edge=None, loww=0)
    if len(xl):
        lipv = []
        for x in xl:
            b = np.nonzero(lo[:, x])[0].max(); seg = slice(b + int(round(4 * sc)), min(b + int(round(14 * sc)), lum.shape[0])); ok = ~(o[seg, x] | up[seg, x] | lo[seg, x]); lipv += list(lum[seg, x][ok])
        w = int(xl[-1] - xl[0] + 1); m0, m1 = xl[0] + int(0.2 * w), xl[-1] - int(0.2 * w); tops = np.array([np.nonzero(lo[:, x])[0].min() for x in xl if m0 <= x <= m1])
        g.update(ratio=(float(lum[lo].mean()) / float(np.mean(lipv)) if lipv else None), edge=(int(tops.max() - tops.min()) if len(tops) else None), loww=w)
    co = np.nonzero(o.any(0))[0]; bot = np.array([np.nonzero(o[:, x])[0].max() for x in co]); st = max(2, int(round(10 * sc))); best = (0, int(co[0]))
    for i in range(int(len(co) * 2 / 3), len(co) - st):
        if bot[i] - bot[i + st] > best[0]: best = (int(bot[i] - bot[i + st]), int(co[i]))
    g.update(rise=best[0], riseat=best[1])
    if best[0]: p[-6:, best[1]:best[1] + st] = (255, 0, 255)
    return g, Image.fromarray(p)
COPY = Image.open('/tmp/apcopy/F1.png').convert('RGB').crop((1630, 470, 1900, 600))
gc, refp = read(COPY, (0.30, 110, 60), 130 / 270); gc2, _ = read(COPY, (0.40, 90, 60), 130 / 270)
def say(n, g):
    if not g: return f"{n}: no upper row"
    r3 = 'no lower row' if not g['loww'] else f"{g['ratio']:.3f}"; r4 = 'no lower row' if not g['loww'] or g['edge'] is None else f"{g['edge']} px over {g['loww']} = {g['edge'] / g['loww']:.3f}"
    return (f"{n}: the upper row {g['w']} px wide, {g['H']:.0f} px high. ROW 1 widest notch {g['widest']} px at x {g['at']} = {g['widest'] / g['w']:.3f} of the width (deepest column {g['deepest']:.2f} of the height at x {g['deepat']}; along the middle height the widest run not the row's {g['mid']} px). "
            f"ROW 3 the lower strip's Lum over the lip's {r3}. ROW 4 the strip's upper edge {r4}. ROW 5 the opening's lower edge rises {g['rise']} px at x {g['riseat']} = {g['rise'] / g['w']:.3f} of the upper row's width.")
print(say('copy of F1', gc)); print(say("copy of F1 with the cells' saturation and Lum over 90", gc2))
B3 = (0.8 * gc['ratio'], 1.2 * gc['ratio']); print(f"bars: row 1 at most 0.020; row 3 within {B3[0]:.3f} to {B3[1]:.3f}; row 4 at most 0.031; row 5 at most 0.050"); cells = []; bad = 0
for t in ('rough', 'film'):
    for v in ('front', 'seat'):
        row = []
        for k in kinds:
            name, d = k.split('='); g, p = read(Image.open(f"{d}/sal_{t}_{v}_F1.03_f124.png").crop(CROPS[v]), (0.40, 60, 45, 22.0), 1.0 if v == 'front' else 0.5); row.append(p.resize((600, 270), Image.NEAREST))
            out = [] if g else ['1', '3', '4', '5']
            if g:
                if g['widest'] / g['w'] > 0.02: out.append('1')
                if not g['loww'] or g['ratio'] is None or not B3[0] <= g['ratio'] <= B3[1]: out.append('3')
                if not g['loww'] or g['edge'] is None or g['edge'] / g['loww'] > 0.031: out.append('4')
                if g['rise'] / g['w'] > 0.05: out.append('5')
            print(say(f"{t} {v} {name.lstrip('+')}", g) + (' ALL FOUR IN THE BARS' if not out else ' OUTSIDE: row ' + ', '.join(out)))
            if name.startswith('+'): bad += len(out)
        cells.append(row)
W = Image.new('RGB', (600 * (len(kinds) + 1), 270 * len(cells)), (0, 0, 0))
for r, row in enumerate(cells):
    W.paste(refp.resize((561, 270), Image.NEAREST), (20, r * 270))
    for i, cc in enumerate(row): W.paste(cc, (600 * (i + 1), r * 270))
W.save(paint); print(paint, W.size); print(f'{bad} rows outside on the kinds held'); sys.exit(1 if bad else 0)
