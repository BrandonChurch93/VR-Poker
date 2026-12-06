"""The lead's B1275 (2), read from stills: a press held on a man's glass, from the seat.

  python3 press_read.py <out folder> <name>=<folder with a.png and b.png> ...

For each name writes <name>_a.jpg (the pointer on the glass, not pressed) and <name>_b.jpg (the button held,
37 ticks after the press), JPEG quality 90 at the stills' own 1360 x 765, and sheet.jpg (the b stills side by
side, a 16 px gap, no label). Then reads, from the JPEGs it wrote, where the pressing (right) hand's sleeve
lies: the pixels in the sleeve's colour band (B - R >= 18, B - G >= 8, G - R >= 5) in rows 380 down, in two
boxes: columns 680 to 1079 (the box of farpress/reach_pair.py, for the same count as before) and columns
680 to 1359 (the whole right half: it may also take the blue-white of Donnie's trousers at the frame's
right edge). For each: the pixels, the lowest row, how many lie on the bottom 40 rows of the frame, and
how many on the right 40 columns.
"""
import json
import sys

import numpy as np
from PIL import Image

out = sys.argv[1]
res = {"band": "B - R >= 18, B - G >= 8, G - R >= 5, rows 380 down", "stills": {}}
bs = []
for arg in sys.argv[2:]:
    name, folder = arg.split("=")
    for n in ("a", "b"):
        Image.open(f"{folder}/{n}.png").convert("RGB").save(f"{out}/{name}_{n}.jpg", quality=90)
        im = Image.open(f"{out}/{name}_{n}.jpg").convert("RGB")
        if n == "b":
            bs.append(im)
        w, h = im.size
        c = np.asarray(im).astype(int)
        r, g, b = c[..., 0], c[..., 1], c[..., 2]
        m = (b - r >= 18) & (b - g >= 8) & (g - r >= 5)
        m[:380] = False
        row = {}
        for label, x0, x1 in (("columns680to1079", 680, 1080), ("columns680to1359", 680, w)):
            k = m.copy()
            k[:, :x0] = False
            k[:, x1:] = False
            ys, xs = np.nonzero(k)
            row[label] = {
                "pixels": int(k.sum()),
                "lowestRow": int(ys.max()) if len(ys) else None,
                "onTheBottom40Rows": int(k[h - 40 :].sum()),
                "onTheRight40Columns": int(k[:, w - 40 :].sum()),
            }
        res["stills"][f"{name}_{n}"] = {"size": [w, h], **row}
w, h = bs[0].size
sheet = Image.new("RGB", (len(bs) * w + 16 * (len(bs) - 1), h), (18, 18, 18))
for i, im in enumerate(bs):
    sheet.paste(im, (i * (w + 16), 0))
sheet.save(f"{out}/sheet.jpg", quality=90)
json.dump(res, open(f"{out}/sleeve_read.json", "w"), indent=1)
print(json.dumps(res))
