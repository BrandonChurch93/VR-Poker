#!/usr/bin/env python3
"""c505parts.py <dir with plain/ and count/> [<dir> ...]: the row of B2008 (4) split by the head's part: in the corner box of frames 54..57, for each part
(told by the mask still's colour, read by its hue), its px, its px under lum 20 (Rec. 709) in the plain still, and its mean lum."""
import sys, numpy as np
from PIL import Image
pal = np.array([[128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0], [255, 0, 255], [255, 255, 255], [255, 128, 0], [128, 0, 255], [0, 0, 0]], float)
names = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gum', 'hollow', 'part 6', 'part 7', 'no part read (the toothpick, the room, edges)']
x0, y0, x1, y1 = 670, 440, 729, 489
for d in sys.argv[1:]:
    for fr in (54, 55, 56, 57):
        p = np.asarray(Image.open(f'{d}/plain/frame{fr}.png').convert('RGB'), float)[y0:y1 + 1, x0:x1 + 1]
        m = np.asarray(Image.open(f'{d}/count/frame{fr}.png').convert('RGB'), float)[y0:y1 + 1, x0:x1 + 1]
        lum = p @ np.array([0.2126, 0.7152, 0.0722]); r, g, b = m[..., 0], m[..., 1], m[..., 2]; mx = m.max(-1); mn = m.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
        # the mask is drawn through the game's tone map, so the colours are read by hue: 0 skin (pale, lum under 215), 5 hollow (pale, 215 or more), 8 the rest
        k = np.full(lum.shape, 8); pale = sat < 0.22; k[pale & (mx < 215) & (mx > 150)] = 0; k[pale & (mx >= 215)] = 5
        k[(sat >= 0.22) & (r > 180) & (g > 150) & (b < g - 40)] = 3; k[(sat >= 0.22) & (g > r + 30) & (g > b + 30)] = 2
        k[(sat >= 0.5) & (r > 150) & (g < 90) & (b < 90)] = 1; k[(sat >= 0.22) & (r > 180) & (b > 150) & (g < r - 40) & (g < b - 20)] = 4; far = k == 8
        out = [f'{names[i]} {int((k == i).sum())} px, {int(((k == i) & (lum < 20)).sum())} under 20, mean {lum[k == i].mean():.1f}' for i in range(9) if (k == i).sum()]
        print(f'{d.rstrip("/").split("/")[-1]} frame {fr}: under 20 in all {int((lum < 20).sum())}; mask px read as no part {int(far.sum())} | ' + ' | '.join(out))
