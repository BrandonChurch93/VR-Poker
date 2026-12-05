#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/dots/dots_measure.py
The thinning by the samples' coverage (B866, the dots): each still before beside the still at the commit.
Reads the stills' own pixels; writes dots_measure.json and a 3x pair of each box (JPEG, looked at, not measured).
A dot here: a picture point whose r+g+b stands over 40 from the mean of its four neighbours."""
import json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OLD = os.path.join(HERE, "..", "inside")
ROWS = [
    ("reach_film", os.path.join(OLD, "reach_a_film.png"), "reach_film.png", (1060, 465, 1360, 765)),
    ("tube_film", os.path.join(OLD, "tube_a_film.png"), "tube_film.png", (1030, 455, 1330, 755)),
    ("reach_rough", os.path.join(OLD, "reach_a_rough.png"), "reach_rough.png", (1060, 465, 1360, 765)),
    ("tube_rough", os.path.join(OLD, "tube_a_rough.png"), "tube_rough.png", (1030, 455, 1330, 755)),
]
def dots(a):
    lum = a.sum(axis=2).astype(float)
    n = (lum[:-2, 1:-1] + lum[2:, 1:-1] + lum[1:-1, :-2] + lum[1:-1, 2:]) / 4
    d = np.abs(lum[1:-1, 1:-1] - n)
    return d
out = {"what": "each still before against the still at the commit, the stills' own pixels",
       "dot": "a picture point whose r+g+b stands over 40 from the mean of its four neighbours", "rows": {}}
for name, before, after, box in ROWS:
    after = os.path.join(HERE, after)
    if not (os.path.exists(before) and os.path.exists(after)):
        continue
    A = np.asarray(Image.open(before).convert("RGB")).astype(int)
    B = np.asarray(Image.open(after).convert("RGB")).astype(int)
    d = np.abs(A - B).max(axis=2)
    ys, xs = np.nonzero(d > 0)
    dbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    bx = (slice(box[1], box[3]), slice(box[0], box[2]))
    da, db = dots(A[bx]), dots(B[bx])
    wa, wb = dots(A), dots(B)
    out["rows"][name] = {
        "before": os.path.relpath(before, HERE), "after": os.path.relpath(after, HERE), "size": [int(A.shape[1]), int(A.shape[0])],
        "px_differing_at_all": int((d > 0).sum()), "px_differing_over_24": int((d > 24).sum()), "box_of_the_differing": dbox,
        "pair_box": list(box),
        "dots_in_the_pair_box": {"before": int((da > 40).sum()), "after": int((db > 40).sum())},
        "dots_in_the_whole_still": {"before": int((wa > 40).sum()), "after": int((wb > 40).sum())},
        "mean_step_from_the_four_neighbours_in_the_pair_box": {"before": round(float(da.mean()), 2), "after": round(float(db.mean()), 2)},
    }
    k = 3
    pa = Image.fromarray(A[bx].astype("uint8")).resize(((box[2] - box[0]) * k, (box[3] - box[1]) * k), Image.NEAREST)
    pb = Image.fromarray(B[bx].astype("uint8")).resize(pa.size, Image.NEAREST)
    sheet = Image.new("RGB", (pa.size[0] * 2 + 12, pa.size[1]), (128, 128, 128))
    sheet.paste(pa, (0, 0)); sheet.paste(pb, (pa.size[0] + 12, 0))
    sheet.save(os.path.join(HERE, f"pair_{name}_x{k}.jpg"), quality=90)
    out["rows"][name]["pair"] = f"pair_{name}_x{k}.jpg"
json.dump(out, open(os.path.join(HERE, "dots_measure.json"), "w"), indent=1)
for k, v in out["rows"].items():
    print(k, "differing", v["px_differing_at_all"], v["px_differing_over_24"], v["box_of_the_differing"], "dots box", v["dots_in_the_pair_box"], "whole", v["dots_in_the_whole_still"], "mean step", v["mean_step_from_the_four_neighbours_in_the_pair_box"])
