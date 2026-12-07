"""The pair for the lead's B1256 (5): a press on a thing on the far felt, from the seat.

  python3 reach_pair.py <a.png> <b.png> <out folder>

Writes a.jpg and b.jpg (JPEG quality 90, the stills' own 1360 x 765) and pair.jpg (a left, b right, a 16 px
gap, no label), then reads, from the two JPEGs it wrote, where the right sleeve's blue lies: the pixels in
the sleeve's colour band in columns 680 to 1079 and rows 380 down (the left sleeve is left of that box and
Vince's jeans right of it), their box, their lowest row, and how many lie on the bottom 40 rows of the
frame (the place an arm that comes from the player's shoulder crosses). The band is loose: it takes the
sleeve's lit and shaded blue and may take a few pixels of glass; mask_a.png and mask_b.png (written to
/tmp, not kept) show what it took.
"""
import json
import sys

import numpy as np
from PIL import Image

a_png, b_png, out = sys.argv[1], sys.argv[2], sys.argv[3]
ims = {}
for n, p in (("a", a_png), ("b", b_png)):
    im = Image.open(p).convert("RGB")
    im.save(f"{out}/{n}.jpg", quality=90)
    ims[n] = Image.open(f"{out}/{n}.jpg").convert("RGB")
w, h = ims["a"].size
pair = Image.new("RGB", (2 * w + 16, h), (18, 18, 18))
pair.paste(ims["a"], (0, 0))
pair.paste(ims["b"], (w + 16, 0))
pair.save(f"{out}/pair.jpg", quality=90)

res = {"size": [w, h], "band": "B - R >= 18, B - G >= 8, G - R >= 5, columns 680 to 1079, rows 380 down", "stills": {}}
for n, im in ims.items():
    c = np.asarray(im).astype(int)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    m = (b - r >= 18) & (b - g >= 8) & (g - r >= 5)
    m[:, :680] = False
    m[:, 1080:] = False
    m[:380] = False
    Image.fromarray((m * 255).astype("uint8")).save(f"/tmp/mask_{n}.png")
    ys, xs = np.nonzero(m)
    res["stills"][n] = {
        "pixels": int(m.sum()),
        "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
        "lowestRow": int(ys.max()) if len(ys) else None,
        "onTheBottom40Rows": int(m[h - 40 :].sum()),
        "rowsWithAny": int((m.sum(axis=1) > 0).sum()),
    }
json.dump(res, open(f"{out}/sleeve_read.json", "w"), indent=1)
print(json.dumps(res))
