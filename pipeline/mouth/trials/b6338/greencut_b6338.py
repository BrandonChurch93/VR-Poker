#!/usr/bin/env python3
"""greencut_b6338.py <plain seat still> <out.png> (B6338 (4); WORDS_b6338.md pushed first). By file, no draw: a cut of the still, x 440 to 640,
y 140 to 250 (200 x 110 px), at 4 times, nearest; beside it the same cut with the px that pass the green rule (G over R and over B by 40 or more)
in magenta. The name and the scale are written in the picture."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
A = Image.open(sys.argv[1]).convert('RGB'); x0, y0, x1, y1, z = 440, 140, 640, 250, 4
c = A.crop((x0, y0, x1, y1)); M = np.asarray(c).astype(int); g = (M[..., 1] - M[..., 0] >= 40) & (M[..., 1] - M[..., 2] >= 40)
m = np.asarray(c).copy(); m[g] = (255, 0, 255); up = lambda im: im.resize((im.width * z, im.height * z), Image.NEAREST)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); b = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception: f = b = ImageFont.load_default()
S = Image.new('RGB', (10 + 2 * (800 + 10), 70 + 440 + 10), (24, 24, 24)); D = ImageDraw.Draw(S)
D.text((10, 8), "B6338 (4) cut: the green box of the plain seat still (B6320, rough, the tip's own head, weight 0, 70 degrees)", fill=(255, 255, 255), font=b)
D.text((10, 34), f"crop x {x0} to {x1}, y {y0} to {y1} at {z} times, nearest. left: as drawn. right: the {int(g.sum())} px that pass the green rule, in magenta.", fill=(215, 215, 215), font=f)
S.paste(up(c), (10, 70)); S.paste(up(Image.fromarray(m.astype('uint8'))), (820, 70)); S.save(sys.argv[2])
print(f"the cut: {sys.argv[2]}, {S.width} x {S.height}; px that pass the green rule in the cut {int(g.sum())}; in the whole still {int(((np.asarray(A).astype(int)[..., 1] - np.asarray(A).astype(int)[..., 0] >= 40) & (np.asarray(A).astype(int)[..., 1] - np.asarray(A).astype(int)[..., 2] >= 40)).sum())}")
