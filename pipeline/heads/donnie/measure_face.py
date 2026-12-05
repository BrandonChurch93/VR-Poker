"""The face's widths and heights read off a picture, as shares of the distance between the pupils.

    python3 pipeline/heads/donnie/measure_face.py --pair pipeline/look/bench/donnie_head_pass5/pack/rest_front.png

One rule reads both halves of a pack pair (the sheet's tile on the left, the render on the right; each
600 x 680 at 2 px a millimetre, eye line on row 250, middle on column 300):
 - width at a row: from 60 mm out from the middle (clear of nose and mustache) walk outward; the face ends
   at the first pixel whose brightness is under `drop` of the median brightness of the 12 pixels of skin
   before it (hair, or the shadow where the cheek turns away) or which is the grey ground; or, past 75 mm
   from the middle, at the bottom of a dip in brightness with skin 8 % brighter 3 mm further out (the crease
   where the ear begins). Rows: cheekbones 30 mm under the eye line, the mouth's line 91 mm, the jaw's corners 125 mm.
 - chin: down the middle (a band 20 mm wide) below the lower lip, the row where the brightness falls
   fastest (the chin's under edge), between 130 and 196 mm under the eye line.
 - fringe: the lowest row, 56 mm or more above the eye line (clear of the brows), where hair (dark) is found
   within 60 mm of the middle.
Shares are of 92.16 mm (184.3 px): both halves of a pack pair are drawn to that distance between the pupils.
"""
import argparse
import json

import numpy as np
from PIL import Image

PX = 2.0
ROWS = dict(cheekbones=-30, mouth=-91, jawCorners=-125)


def read_half(rgb, ipd_px, drop=0.8):
    L = rgb.astype(float).mean(axis=2)
    mx = rgb.max(axis=2).astype(float); mn = rgb.min(axis=2).astype(float)
    ground = ((mx - mn) / np.maximum(mx, 1) < 0.06) & (mx > 170)
    out = {}
    for nm, z in ROWS.items():
        y = int(round(250 - z * PX))
        prof = np.median(L[y - 2:y + 3], axis=0)
        gr = ground[y - 2:y + 3].sum(axis=0) >= 3
        edge = []
        for sg in (-1, 1):
            x = int(300 + sg * 60 * PX)
            while 2 < x < 597:
                ref = np.median(prof[x - sg * 12:x:sg] if sg > 0 else prof[x + 1:x + 13])
                if gr[x] or prof[x] < drop * ref:
                    break
                far = prof[x + sg * 6] if 0 <= x + sg * 6 < 600 else prof[x]
                if abs(x - 300) > 75 * PX and prof[x] == prof[max(x - 6, 0):x + 7].min() and far >= 1.08 * prof[x] and not gr[x + sg * 6]:
                    break                                        # the bottom of a dip: the crease where the ear begins
                x += sg
            edge.append(x)
        out[nm] = dict(leftPx=edge[0], rightPx=edge[1], widthShare=round((edge[1] - edge[0]) / ipd_px, 4))
    band = L[:, 280:321].mean(axis=1)
    sm = np.convolve(band, np.ones(7) / 7, mode="same")
    y0, y1 = int(250 + 130 * PX), int(250 + 196 * PX)
    g = sm[y0 + 4:y1 + 4] - sm[y0 - 4:y1 - 4]
    yc = y0 + int(np.argmin(g))
    out["chin"] = dict(rowPx=yc, belowEyeLineShare=round((yc - 250) / ipd_px, 4), brightnessFallOf255=round(float(-g.min()), 1))
    dark = (mx < 110)
    rows = np.nonzero(dark[:int(250 - 56 * PX), int(300 - 60 * PX):int(300 + 60 * PX)].any(axis=1))[0]
    out["fringe"] = dict(rowPx=int(rows.max()), aboveEyeLineShare=round((250 - rows.max()) / ipd_px, 4))
    return out


def pupils(rgb):
    """the two dark discs on the eye line: their middles"""
    v = rgb.max(axis=2).astype(float) / 255
    xs = []
    for cx in (208, 392):
        box = v[250 - 16:250 + 16, cx - 40:cx + 40] < 0.42
        ys, xx = np.nonzero(box)
        xs.append(cx - 40 + xx.mean())
    return xs[1] - xs[0]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pair", required=True); ap.add_argument("--drop", type=float, default=0.8)
    a = ap.parse_args()
    im = np.asarray(Image.open(a.pair).convert("RGB"))
    res = {}
    for nm, x0 in (("F3", 0), ("render", im.shape[1] - 600)):
        half = im[:, x0:x0 + 600]
        res[nm] = dict(darkDiscsApartPx=round(float(pupils(half)), 1), **read_half(half, 92.16 * PX, a.drop))
    res["renderOverF3"] = {k: round(res["render"][k][s] / res["F3"][k][s], 4) for k, s in
                           (("cheekbones", "widthShare"), ("mouth", "widthShare"), ("jawCorners", "widthShare"), ("chin", "belowEyeLineShare"), ("fringe", "aboveEyeLineShare"))}
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
