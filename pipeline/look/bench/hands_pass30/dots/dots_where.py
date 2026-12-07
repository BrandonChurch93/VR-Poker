#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/dots/dots_where.py [name=still.png:x0,y0,x1,y1 ...]
Where the dots that dots_measure.json still counts on film lie: on the sleeve's cloth or on the room's own edges.
A dot: a picture point whose r+g+b stands over 40 from the mean of its four neighbours (dots_measure.py's).
Cloth: blue more than 4 over red and r+g+b under 200. Reads the stills' own pixels (this folder's two film stills, and
any more named on the line); writes dots_where.json and, for each still with dots in its box, the box at 3x with the
dots marked (JPEG, looked at, not measured)."""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
ROWS = [("tube_film", os.path.join(HERE, "tube_film.png"), (1030, 455, 1330, 755)), ("reach_film", os.path.join(HERE, "reach_film.png"), (1060, 465, 1360, 765))]
for arg in sys.argv[1:]:
    name, rest = arg.split("=", 1); path, box = rest.rsplit(":", 1)
    ROWS.append((name, path, tuple(int(v) for v in box.split(","))))
def dots(a):
    s = a.sum(axis=2).astype(float)
    n = (s[:-2, 1:-1] + s[2:, 1:-1] + s[1:-1, :-2] + s[1:-1, 2:]) / 4
    d = np.zeros(s.shape, bool); d[1:-1, 1:-1] = np.abs(s[1:-1, 1:-1] - n) > 40
    return d
out = {"what": "the dots counted in each still's box, split by where they lie", "dot": "a picture point whose r+g+b stands over 40 from the mean of its four neighbours, neighbours taken from the whole still",
       "cloth": "blue more than 4 over red, and r+g+b under 200", "rows": {}}
for name, path, b in ROWS:
    a = np.asarray(Image.open(path).convert("RGB")).astype(int)
    bx = (slice(b[1], b[3]), slice(b[0], b[2]))
    d = dots(a); cloth = (a[..., 2] > a[..., 0] + 4) & (a.sum(axis=2) < 200)
    near = ndimage.binary_dilation(cloth, iterations=2); inside = ndimage.binary_erosion(cloth, iterations=2)
    row = {"still": os.path.relpath(path, HERE) if path.startswith(HERE) else os.path.basename(path), "still_sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(),
           "size": [int(a.shape[1]), int(a.shape[0])], "box": list(b), "cloth_px_in_the_box": int(cloth[bx].sum()),
           "dots_in_the_box": int(d[bx].sum()), "dots_in_the_box_as_dots_measure_counts_them": int(dots(a[bx]).sum()),
           "dots_inside_the_cloth_2_px_or_more_from_its_edge": int((d & inside)[bx].sum()),
           "dots_on_the_cloth_or_within_2_px_of_it": int((d & near)[bx].sum()),
           "dots_more_than_2_px_from_any_cloth": int((d & ~near)[bx].sum())}
    if row["dots_in_the_box"]:
        k = 3
        im = Image.fromarray(np.where(d[bx][..., None], [255, 0, 255], a[bx]).astype("uint8")).resize(((b[2] - b[0]) * k, (b[3] - b[1]) * k), Image.NEAREST)
        im.save(os.path.join(HERE, f"where_{name}_x{k}.jpg"), quality=90); row["marked"] = f"where_{name}_x{k}.jpg"
    out["rows"][name] = row
    print(name, {k: v for k, v in row.items() if k.startswith("dots") or k.startswith("cloth")})
json.dump(out, open(os.path.join(HERE, "dots_where.json"), "w"), indent=1)
