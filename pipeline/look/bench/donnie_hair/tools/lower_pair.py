"""The mullet's lower locks and ends (B905 (b)): the 3x pairs' box stops at 40 mm under the eye line, so this cuts a
second pair of the same renders lower down, and measures the ends on the sheet's copy and on the render alike.

    python3 pipeline/look/bench/donnie_hair/tools/lower_pair.py --renders <folder of render3x.sh> --out <folder> --tag <name>

Left the sheet's panel (a copy in /tmp/ref, cut by the head's own compose_proofs.panel), right the render, the same
millimetres to the pixel, eye lines level. Nothing is written into the pictures. The numbers go to <tag>.mullet.json:

  side (P3)   frontEdgeMm   at each height, how far behind the forehead's front the mullet's front edge lies (the first
                            run of hair at least 8 mm wide, looked for from 125 mm behind the forehead's front on)
              backEdgeMm    at each height, how far behind the forehead's front the hair's rear edge lies (from hair found
                            215 to 275 mm behind the forehead's front, backward to where it stops)
  front (F3)  outerEdgeMm   at each height down to -140 (under that the sheet's shoulders begin), the outermost hair between
                            60 and 150 mm from the picture's middle column, the mean of the two sides
              endsZ         in the columns 112 to 128 mm from the middle on each side, the height at which the hair that
                            is there at -125 stops on the way down: lowest, and the middle value

The hair is told by measure.hair_mask (dark and not red), which also takes the sheet's black collar for hair: a row or
column where the collar lies behind the hair reads too low or too far on the sheet, and is given as it reads.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import measure as M  # noqa: E402

cp = M.cp
# x0, z0 (low), x1, z1 (high) in mm from the picture's middle column and the eye line
BOX = {"front": ("F3_rest", (-180, -200, 180, -20)), "side": ("P3_profile", (60, -200, 300, -20))}


def ground(a):
    return np.median(a[:20, :20].reshape(-1, 3), 0)


def side_numbers(im, px, eye, cx):
    a = np.asarray(im.convert("RGB")).astype(float)
    solid = np.abs(a - ground(a)).max(2) > 30
    fh = float(np.median([(np.nonzero(solid[r])[0][0] - cx) / px for r in range(int(eye - 56 * px), int(eye - 44 * px))]))
    m = M.hair_mask(im)[0]
    front, back = {}, {}
    for z in range(-70, -171, -10):
        r = int(eye - z * px); band = m[r - 2:r + 3].all(0)
        c0 = int(cx + (fh + 125) * px); s = None; run = 0
        for i in range(c0, len(band)):
            if band[i]:
                run += 1
                if run >= 8 * px:
                    s = i - run + 1; break
            else:
                run = 0
        front[str(z)] = None if s is None else round((s - cx) / px - fh, 1)
        c = None
        for i in range(int(cx + (fh + 215) * px), int(cx + (fh + 275) * px)):      # hair somewhere 215 to 275 mm behind the forehead's front,
            if band[i]:
                c = i; break
        while c is not None and c + 1 < len(band) and band[c + 1]:                # then on backward to where it stops
            c += 1
        back[str(z)] = None if c is None else round((c - cx) / px - fh, 1)
    return dict(foreheadFrontAtMm=round(fh, 1), frontEdgeMm=front, backEdgeMm=back)


def front_numbers(im, px, eye, mid):
    m = M.hair_mask(im)[0]
    outer = {}
    for z in range(-60, -141, -10):
        r = int(eye - z * px); band = m[r - 2:r + 3].all(0)
        ends = []
        right = np.nonzero(band[int(mid + 60 * px):int(mid + 150 * px)])[0]
        left = np.nonzero(band[int(mid - 150 * px):int(mid - 60 * px)])[0]
        if len(right):
            ends.append(60 + right[-1] / px)
        if len(left):
            ends.append(150 - left[0] / px)
        outer[str(z)] = None if not ends else round(float(np.mean(ends)), 1)
    stops = []
    r0 = int(eye + 125 * px)
    for sgn in (-1, 1):
        for x in np.arange(112, 128.5, 1.0):
            c = int(mid + sgn * x * px)
            if not m[r0, c]:
                continue
            r = r0
            while r + 1 < m.shape[0] and m[r + 1, c]:
                r += 1
            stops.append((eye - r) / px)
    ends = dict(columns=len(stops), lowest=None if not stops else round(float(min(stops)), 1),
                middle=None if not stops else round(float(np.median(stops)), 1))
    return dict(outerEdgeMm=outer, endsZ=ends)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--renders", required=True); ap.add_argument("--out", required=True); ap.add_argument("--tag", required=True)
    ap.add_argument("--sheets", default="/tmp/ref")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    shots = json.load(open(os.path.join(a.renders, "shots3x.json")))
    px = shots["pxPerMm"]
    res = dict(of=a.renders, pxPerMm=px, unit="mm; heights from the eye line, minus is down")
    for view, (pn, (x0, z0, x1, z1)) in BOX.items():
        if not os.path.exists(os.path.join(a.renders, view + ".png")):
            continue
        v = shots["views"][view]
        rec = json.load(open(os.path.join(a.renders, view + ".json")))
        right = Image.open(os.path.join(a.renders, view + ".png")).convert("RGB")
        left = cp.panel(a.sheets, pn, px, v["frameMm"], v["centreMm"][1]).convert("RGB")
        mid = right.width / 2.0
        cx = mid - (v["centreMm"][0] * px if view == "side" else 0)
        box = [int(round(t)) for t in (cx + x0 * px, rec["eyeRow"] - z1 * px, cx + x1 * px, rec["eyeRow"] - z0 * px)]
        box = [max(box[0], 0), max(box[1], 0), min(box[2], right.width), min(box[3], right.height)]
        out = cp.beside([left.crop(box), right.crop(box)])
        name = f"{a.tag}.{view}.lower.3x"
        out.save(os.path.join(a.out, name + ".jpg"), quality=90)
        f = side_numbers if view == "side" else front_numbers
        res[view] = dict(picture=name + ".jpg", layout="left: the sheet's panel " + pn + " (a copy); right: the render",
                         boxMm=dict(x0=x0, z0=z0, x1=x1, z1=z1, of=("the forehead's column of the frame" if view == "side" else "the picture's middle column") + " and the eye line"),
                         sheet=f(left, px, rec["eyeRow"], cx), mine=f(right, px, rec["eyeRow"], cx))
        print("WROTE", name, out.size)
    json.dump(res, open(os.path.join(a.out, a.tag + ".mullet.json"), "w"), indent=1)
    print(json.dumps({k: {w: res[k][w] for w in ("sheet", "mine")} for k in ("front", "side") if k in res}))


if __name__ == "__main__":
    main()
