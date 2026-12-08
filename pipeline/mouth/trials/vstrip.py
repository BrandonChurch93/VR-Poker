#!/usr/bin/env python3
"""vstrip.py <name=dir of vrow.sh's stills> ...: B3718 (4), the dark strip above Vince's upper row, parted by what the part mask's still shows at each dark
px: the lip's own skin, or a part of the piece. Cells: rough and film, front, seat13, seat26 (the laugh, 1,080 px wide stills). The strip as vwidth.py
counts it, with the upper row taken from the part mask (its red px) in place of the colour rule: in the middle 40 percent of the row's span, the px with
Lum under 60 in the lit still in the 0.05 mouth-widths straight above the row's top px. Each dark px is named by the nearest of the mask still's flat
colours: skin, upper row, lower row, tongue, gum, hollow, part 6, part 7, the skin from behind (cyan); px where the mask's still is the lit still are 'not
the head'. Printed for each cell: the median dark px a column (vwidth.py's number is by the colour rule and may differ by a px), the dark px in all, and
their share by kind, and how many of the skin-named are further than 12 from the skin's flat colour (px mixed at an edge); then the median Lum of the strip's skin px against the skin's median Lum in a band of the same height above the strip. No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'hollow': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
names = list(PAL); pal = np.array([PAL[k] for k in names], float)
for k in sys.argv[1:]:
    name, d = k.split('=')
    for tier in ('rough', 'film'):
        for v in ('front', 'seat13', 'seat26'):
            try: a = np.asarray(Image.open(f'{d}/vince_{tier}_{v}_mask.png').convert('RGB')).astype(float); pl = np.asarray(Image.open(f'{d}/vince_{tier}_{v}_plain.png').convert('RGB')).astype(float)
            except FileNotFoundError: print(f"{name} {tier} {v}: no stills"); continue
            lum = pl @ [0.299, 0.587, 0.114]; head = np.abs(a - pl).max(2) > 10; kind = np.argmin(np.linalg.norm(a[:, :, None, :] - pal[None, None], axis=3), axis=2); kind[~head] = -1
            up = (np.linalg.norm(a - pal[1], axis=2) < 40); skin = np.linalg.norm(a - pal[0], axis=2) < 12; l, n = ndi.label(head & ~skin); cnt = ndi.sum(up, l, range(1, n + 1)); op = l == (int(np.argmax(cnt)) + 1); up &= op
            xs = np.nonzero(op.any(0))[0]; W = int(xs[-1] - xs[0] + 1); ux = np.nonzero(up.any(0))[0]; x0, x1 = ux[0] + 0.3 * (ux[-1] - ux[0]), ux[0] + 0.7 * (ux[-1] - ux[0]); win = max(3, int(round(0.05 * W)))
            runs = []; tally = {}; sk = []; above = []; hs = []; mixed = 0
            for x in ux[(ux >= x0) & (ux <= x1)]:
                ys = np.nonzero(up[:, x])[0]; y0 = max(ys.min() - win, 0); dk = lum[y0:ys.min(), x] < 60; runs.append(int(dk.sum())); hs.append(len(ys))
                for q in kind[y0:ys.min(), x][dk]: tally[int(q)] = tally.get(int(q), 0) + 1
                mixed += int((dk & (kind[y0:ys.min(), x] == 0) & ~skin[y0:ys.min(), x]).sum())
                sk += lum[y0:ys.min(), x][kind[y0:ys.min(), x] == 0].tolist(); above += lum[max(y0 - win, 0):y0, x][kind[max(y0 - win, 0):y0, x] == 0].tolist()
            tot = sum(tally.values())
            print(f"{name} {tier} {v}: mouth's width {W} px, window {win} px, upper row's median height {np.median(hs):.0f} px; dark px a column, median {np.median(runs):.0f} (= {np.median(runs) / max(np.median(hs), 1):.2f} of the row's height); dark px in all {tot}: " + ', '.join(f"{'not the head' if q < 0 else names[q]} {c} ({c / max(tot, 1):.2f})" for q, c in sorted(tally.items(), key=lambda kv: -kv[1])) + f"; of the skin's, further than 12 from the skin's flat colour (mixed at an edge) {mixed}; the window's skin px: median Lum {np.median(sk) if sk else float('nan'):.0f} ({len(sk)} px), the skin in the band above it: {np.median(above) if above else float('nan'):.0f} ({len(above)} px)")
