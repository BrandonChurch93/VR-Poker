"""The lead's B1286 (4), read from stills of reach_own.mjs: does a sleeve end in the air inside the picture?

  python3 pipeline/look/bench/hands_tools/reach_read.py <out folder> <folder of <name>.png and <name>.png.record.json> [key=value ...]

For each still writes <out>/<name>.jpg (JPEG quality 90, the still's own size) and its record beside it (the
still's record, with `kept_as`, the PNG's sha256 and any key=value given, as `drawn_from`), then reads from the
JPEG it wrote. The sleeve's colour band is the one of hands_pass30/farpress2/press_read.py (B - R >= 18,
B - G >= 8, G - R >= 5), in rows 380 down. The band's pixels are joined into pieces (8 neighbours); for every
piece of 300 pixels or more: its pixels, its box, how many of its pixels lie on the bottom 40 rows and on the
left and right 40 columns, and `reachesAnEdge` (any of the three is more than 0). A piece that reaches no edge
is a sleeve, or another thing in that band, that ends inside the picture: `endInTheAir` counts them.
Writes <out>/sleeve_read.json and prints one line a still.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

out, src = sys.argv[1], sys.argv[2]
extra = dict(a.split("=", 1) for a in sys.argv[3:])
os.makedirs(out, exist_ok=True)
res = {"band": "B - R >= 18, B - G >= 8, G - R >= 5, rows 380 down; pieces of 300 px or more, 8 neighbours", "stills": {}}
for f in sorted(os.listdir(src)):
    if not f.endswith(".png"):
        continue
    name = f[:-4]
    Image.open(f"{src}/{f}").convert("RGB").save(f"{out}/{name}.jpg", quality=90)
    rec = json.load(open(f"{src}/{f}.record.json"))
    rec["kept_as"] = "JPEG quality 90 of the PNG the page drew"
    rec["png_sha256"] = hashlib.sha256(open(f"{src}/{f}", "rb").read()).hexdigest()
    if extra:
        rec["drawn_from"] = extra
    im = Image.open(f"{out}/{name}.jpg").convert("RGB")
    w, h = im.size
    c = np.asarray(im).astype(int)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    m = (b - r >= 18) & (b - g >= 8) & (g - r >= 5)
    m[:380] = False
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    pieces = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        k = lab[sl] == i
        px = int(k.sum())
        if px < 300:
            continue
        y0, x0 = sl[0].start, sl[1].start
        ys, xs = np.nonzero(k)
        ys, xs = ys + y0, xs + x0
        row = {
            "pixels": px,
            "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
            "onTheBottom40Rows": int((ys >= h - 40).sum()),
            "onTheLeft40Columns": int((xs < 40).sum()),
            "onTheRight40Columns": int((xs >= w - 40).sum()),
        }
        row["reachesAnEdge"] = row["onTheBottom40Rows"] + row["onTheLeft40Columns"] + row["onTheRight40Columns"] > 0
        pieces.append(row)
    pieces.sort(key=lambda p: -p["pixels"])
    air = [p for p in pieces if not p["reachesAnEdge"]]
    read = {"size": [w, h], "pieces": pieces, "endInTheAir": len(air)}
    res["stills"][name] = read
    rec["sleeveRead"] = read
    json.dump(rec, open(f"{out}/{name}.jpg.record.json", "w"), indent=1)
    rd = rec.get("reading", {})
    most = rd.get("mostOverAllTicks", {})
    print(f"{name}: taken by {rd.get('takenBy')}, farthest left {most.get('leftM', 0):.4f} right {most.get('rightM', 0):.4f} m; pieces {len(pieces)}, end in the air {len(air)}" + "".join(f"; [{p['pixels']} px box {p['box']}]" for p in air))
json.dump(res, open(f"{out}/sleeve_read.json", "w"), indent=1)
