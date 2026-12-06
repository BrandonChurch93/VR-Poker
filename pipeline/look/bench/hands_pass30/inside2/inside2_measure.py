#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/inside2/inside2_measure.py
The tube's second trial (B935, 3): each still before the trial beside the still at the trial's commit.
Reads the stills' own pixels and writes inside2_measure.json and a 3x pair of each box (JPEG, looked at, not measured)."""
import json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OLD = os.path.join(HERE, "..", "inside")
ROWS = [
    # name, before, after, box cut for the pair
    ("reach_rough", os.path.join(OLD, "reach_a_rough.png"), "reach_rough.png", (1060, 465, 1360, 765)),
    ("reach_film", os.path.join(OLD, "reach_a_film.png"), "reach_film.png", (1060, 465, 1360, 765)),
    ("tube_rough", os.path.join(OLD, "tube_a_rough.png"), "tube_rough.png", (1030, 455, 1330, 755)),
    ("tube_film", os.path.join(OLD, "tube_a_film.png"), "tube_film.png", (1030, 455, 1330, 755)),
    ("s2_rough", os.path.join(HERE, "s2_before_rough.png"), "s2_rough.png", None),
    ("s5_rough", os.path.join(HERE, "s5_before_rough.png"), "s5_rough.png", None),
]
def cloth(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (b > r + 4) & (r + g + b < 200)
out = {"what": "each still before the trial against the still at the trial's commit, the stills' own pixels",
       "cloth": "the sleeve's dark blue: blue more than 4 over red, and r+g+b under 200",
       "rows": {}}
for name, before, after, box in ROWS:
    after = os.path.join(HERE, after)
    if not (os.path.exists(before) and os.path.exists(after)):
        continue
    A = np.asarray(Image.open(before).convert("RGB")).astype(int)
    B = np.asarray(Image.open(after).convert("RGB")).astype(int)
    d = np.abs(A - B).max(axis=2)
    ys, xs = np.nonzero(d > 24)
    dbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    if box is None:
        # the pair's box: the differing pixels' box, grown to at least 300 a side inside the picture
        h, w = d.shape
        x0, y0, x1, y1 = dbox if dbox else (0, 0, 300, 300)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        s = max(300, x1 - x0, y1 - y0); s = min(s, h)
        x0 = max(0, min(w - s, cx - s // 2)); y0 = max(0, min(h - s, cy - s // 2))
        box = (x0, y0, x0 + s, y0 + s)
    ca, cb = cloth(A), cloth(B)
    bx = (slice(box[1], box[3]), slice(box[0], box[2]))
    # a hard dark shape: cloth pixels whose brightness is under 30 (the tube's inside was the darkest cloth)
    dark = lambda a: int((cloth(a) & (a.sum(axis=2) < 30)).sum())
    out["rows"][name] = {
        "before": os.path.relpath(before, HERE), "after": os.path.relpath(after, HERE),
        "size": [int(A.shape[1]), int(A.shape[0])],
        "px_differing_over_24": int((d > 24).sum()), "px_differing_at_all": int((d > 0).sum()),
        "px_differing_outside_the_box_of_the_differing": 0 if dbox is None else int((d > 0).sum() - (d[dbox[1]:dbox[3], dbox[0]:dbox[2]] > 0).sum()),
        "box_of_the_differing": dbox,
        "cloth_px": {"before": int(ca.sum()), "after": int(cb.sum())},
        "pair_box": list(box),
        "cloth_px_in_the_pair_box": {"before": int(ca[bx].sum()), "after": int(cb[bx].sum()), "of": int((box[2] - box[0]) * (box[3] - box[1]))},
        "cloth_px_darker_than_30_in_r_plus_g_plus_b": {"before": dark(A), "after": dark(B)},
    }
    # the room seen where the cloth's inside was: pixels brighter after by over 60 in r+g+b, and their box; and the
    # mean r+g+b of the 5-pixel-wide strips on each side of the strongest upright step in that box's rows, each
    # row smoothed over 9 pixels first so a single dot of the thinning is not counted as a step
    up = (B.sum(axis=2) - A.sum(axis=2)) > 60
    uy, ux = np.nonzero(up)
    row = out["rows"][name]
    row["px_brighter_after_by_over_60"] = int(up.sum())
    row["box_of_the_brighter"] = [int(ux.min()), int(uy.min()), int(ux.max()) + 1, int(uy.max()) + 1] if len(ux) else None
    if len(ux):
        x0, y0, x1, y1 = row["box_of_the_brighter"]
        x0 = max(0, x0 - 20); x1 = min(B.shape[1], x1 + 20)
        lum = B[y0:y1, x0:x1].sum(axis=2).astype(float)
        ker = np.ones(9) / 9
        sm = np.array([np.convolve(r, ker, mode="same") for r in lum])
        # smooth down the rows too
        sm = np.array([np.convolve(c, ker, mode="same") for c in sm.T]).T
        step = np.abs(sm[:, 10:] - sm[:, :-10])
        if step.size:
            j = np.unravel_index(np.argmax(step), step.shape)
            row["strongest_step_over_10_px_after_smoothing"] = {"at": [int(x0 + j[1] + 5), int(y0 + j[0])], "r_plus_g_plus_b_left": round(float(sm[j[0], j[1]]), 1), "right": round(float(sm[j[0], j[1] + 10]), 1)}
            lumA = A[y0:y1, x0:x1].sum(axis=2).astype(float)
            smA = np.array([np.convolve(r, ker, mode="same") for r in lumA]); smA = np.array([np.convolve(c, ker, mode="same") for c in smA.T]).T
            row["the_same_place_before"] = {"r_plus_g_plus_b_left": round(float(smA[j[0], j[1]]), 1), "right": round(float(smA[j[0], j[1] + 10]), 1)}
    k = 3 if (box[2] - box[0]) <= 400 else 2
    pa = Image.fromarray(A[bx].astype("uint8")).resize(((box[2] - box[0]) * k, (box[3] - box[1]) * k), Image.NEAREST)
    pb = Image.fromarray(B[bx].astype("uint8")).resize(pa.size, Image.NEAREST)
    sheet = Image.new("RGB", (pa.size[0] * 2 + 12, pa.size[1]), (128, 128, 128))
    sheet.paste(pa, (0, 0)); sheet.paste(pb, (pa.size[0] + 12, 0))
    sheet.save(os.path.join(HERE, f"pair_{name}_x{k}.jpg"), quality=90)
    out["rows"][name]["pair"] = f"pair_{name}_x{k}.jpg"
json.dump(out, open(os.path.join(HERE, "inside2_measure.json"), "w"), indent=1)
for k, v in out["rows"].items():
    print(k, v["px_differing_over_24"], v["cloth_px"], v["cloth_px_in_the_pair_box"], v["cloth_px_darker_than_30_in_r_plus_g_plus_b"], v["px_differing_outside_the_box_of_the_differing"], v["px_brighter_after_by_over_60"], v["box_of_the_brighter"], v.get("strongest_step_over_10_px_after_smoothing"), v.get("the_same_place_before"))
