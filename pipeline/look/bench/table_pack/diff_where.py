#!/usr/bin/env python3
"""Which thing each differing pixel lies on (B681 item 3: "say what is left and where").

  python3 pipeline/look/bench/table_pack/diff_where.py <where.json> <today.png> <packed.png>

where.json is where.mjs's: a box in the picture for every mesh under the table (each instance of an instanced one).
A pixel whose largest step of the three colours is over 8 (and over 32) is counted to the SMALLEST box that holds it,
or to "(no box)". A box is not an outline: a pixel of the felt seen inside a glass's box is counted to the glass.
"""
import json, sys
import numpy as np
from PIL import Image
where, a, b = sys.argv[1:4]
A = np.asarray(Image.open(a).convert("RGB")).astype(int)
B = np.asarray(Image.open(b).convert("RGB")).astype(int)
H, W = A.shape[:2]
step = np.abs(A - B).max(2)
boxes = sorted(json.load(open(where))["boxes"], key=lambda q: -(q["box"][2] - q["box"][0]) * (q["box"][3] - q["box"][1]))
owner = np.full((H, W), -1)
for i, q in enumerate(boxes):  # largest first, so the smallest is written last
    x0, y0, x1, y1 = q["box"]
    owner[max(0, int(y0 * H)):min(H, int(np.ceil(y1 * H))), max(0, int(x0 * W)):min(W, int(np.ceil(x1 * W)))] = i
out = {}
for i in np.unique(owner):
    m = owner == i
    o8, o32 = int((step[m] > 8).sum()), int((step[m] > 32).sum())
    if o8:
        out[boxes[i]["name"] if i >= 0 else "(no box)"] = {"over8": o8, "over32": o32, "largestStep": int(step[m].max())}
print(json.dumps({"today": a, "packed": b, "over8": int((step > 8).sum()), "over32": int((step > 32).sum()),
                  "byThing": dict(sorted(out.items(), key=lambda kv: -kv[1]["over8"]))}, indent=1))
