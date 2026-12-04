"""Reads Donnie's two approved sheets (COPIES under /tmp, never the files in
references/approved/) and writes sheet_rows.json: per height, in millimetres from
the eye line, where his outline, his skin and his hair begin and end, seen from
the front (F3, top-left panel) and in left profile (P3, middle figure).

  python3 pipeline/heads/donnie/measure_sheet.py /tmp/ref/F3.png /tmp/ref/P3.png

Scale (MEASURED on the copies): P3's figure is 1614 px tall = 1.71 m
(pipeline/blender/donnie/body.json), so 1 px of P3 = 1.0595 mm. The hair is
241 px wide on P3's front figure and 430 px wide on F3's rest panel, so 1 px of
F3 = 0.594 mm. Front: middle line x = 597.5, eye line y = 362 (pupils at
x 520 and 675). Profile: the front of the eye at x = 1110, y = 258.
"""
import json, os, sys
import numpy as np
from PIL import Image

MMP = 1710.0 / 1614.0
MMF = MMP * 241.0 / 430.0
FX0, FY0 = 597.5, 362.0
PX0, PY0 = 1110.0, 258.0


def masks(I):
    r, b = I[..., 0], I[..., 2]
    mx, mn = I.max(-1), I.min(-1)
    sat = (mx - mn) / (mx + 1e-6)
    bg = (sat < 0.06) & (mx > 170)
    skin = (r > 150) & (r - b > 35) & (sat > 0.18) & (mx > 150)
    hair = (mx < 125) & (~bg)
    return bg, skin, hair


def rows(I, x0, x1, cx, cy, mm, zs):
    bg, skin, hair = masks(I)
    out = []
    for z in zs:
        y = int(round(cy - z / mm))
        if y < 0 or y >= I.shape[0]:
            continue
        def ext(m):
            i = np.where(m[y, x0:x1])[0] + x0
            return [round(float((i.min() - cx) * mm), 2), round(float((i.max() - cx) * mm), 2)] if len(i) > 4 else None
        out.append(dict(z=float(z), outline=ext(~bg), skin=ext(skin), hair=ext(hair)))
    return out


if __name__ == "__main__":
    F = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)[0:896, 0:1200]
    P = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(float)
    zs = np.arange(184.0, -200.0, -2.0)
    out = dict(note=__doc__, mmPerPxF3=MMF, mmPerPxP3=MMP,
               front=rows(F, 300, 900, FX0, FY0, MMF, zs),
               profile=rows(P, 1000, 1420, PX0, PY0, MMP, zs))
    here = os.path.dirname(os.path.abspath(__file__))
    json.dump(out, open(os.path.join(here, "sheet_rows.json"), "w"), indent=0)
    for k in ("front", "profile"):
        for r in out[k][::3]:
            print(k[0], r["z"], r["outline"], r["skin"], r["hair"])
