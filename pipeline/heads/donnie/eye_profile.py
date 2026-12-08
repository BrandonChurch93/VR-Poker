"""The eye's rows read from a pack pair by one rule for both halves (the sheet's tile left, the render right).

  python3 pipeline/heads/donnie/eye_profile.py --pair <pair.png> [--half-width 600]

Nothing is marked by hand. For each eye of each half the iris is found as the dark disc on the eye line; then, in
bands 5 pixels wide at the iris's middle column and at columns to each side of it, brightness (mean of red, green,
blue) is read down the picture and these rows are taken, each where the brightness crosses half way between the
two levels it runs between (a row with a fraction: straight line between the two rows it falls between):

  creaseRow     the darkest row of the fold above the upper lid (looked for 4 to 20 rows above the lid's line)
  bandTop       under it, where the lid's own skin begins: half way from the crease's darkest to the band's lightest
  lidLine       where the lid's skin ends and the dark edge of the upper lid begins: half way from the band's
                lightest to the darkest of the 6 rows under it
  lowerLid      where the eye ends and the lower lid begins: half way from the last row of the eye to the lightest of
                the 5 rows under it
  bagRow        the darkest row of the crease under the bag (looked for 12 to 34 rows under the lower lid)

and from them opening = lowerLid - lidLine, lidBand = lidLine - bandTop, creaseToLid = lidLine - creaseRow,
bag = bagRow - lowerLid. The iris's width is the longest run, reached on three rows of the open eye, of pixels
darker than half way between that row's white and its darkest (so a lighter outer ring counts as iris). All in the pair's own pixels (2 a millimetre); nothing here says which half is nearer the other.
"""
import argparse
import json

import numpy as np
from PIL import Image

EYES = dict(pictureLeft=208, pictureRight=392)     # where the pack puts the two eyes in a half, about
OFFSETS = (-24, -16, -8, 0, 8, 16, 24)


def cross(L, r0, r1, level, falling):
    """the first row from r0 toward r1 where L crosses `level` (falling: from over it to under it)"""
    for r in range(r0, r1):
        a, b = L[r], L[r + 1]
        if (falling and a >= level > b) or (not falling and a <= level < b):
            return r + (a - level) / (a - b)
    return None


def read_eye(L3, x_guess):
    L = L3.mean(axis=2)
    # the iris: the dark disc near the guess on the eye line
    box = L[232:268, x_guess - 40:x_guess + 40]
    dark = box < 0.5 * (np.percentile(box, 5) + np.percentile(box, 60))
    cols = np.where(dark.sum(axis=0) >= 0.6 * dark.sum(axis=0).max())[0]
    cx = int(round(cols.mean())) + x_guess - 40
    rows = dark.sum(axis=1)
    widest = int(np.argmax(np.convolve(rows, np.ones(3) / 3, mode="same"))) + 232
    # the iris's width: on each row of the open eye (7 rows under the lid's place to 4 over the lower lid's), the run
    # of pixels through the middle column darker than half way between that row's white and its darkest; the width
    # is the longest run that three rows reach, and the widest row is the middle one of the rows that reach it. (Read
    # on one row picked by its count of dark pixels, an iris with a lighter outer ring came out narrow and low.)
    runs = {}
    for r in range(242, 263):
        line = L[r, cx - 40:cx + 40]
        lvl = 0.5 * (line.min() + np.percentile(line, 90))
        runs[r] = cross_right(line, 40, lvl) - cross_left(line, 40, lvl) + 1
    width = sorted(runs.values())[-3]
    at = [r for r in runs if runs[r] >= width]
    widest = at[len(at) // 2]
    out = dict(irisMiddleColumn=cx, irisWidestRow=widest, irisWidthPx=int(width), columns={})
    for off in OFFSETS:
        p = L[:, cx + off - 2:cx + off + 3].mean(axis=1)
        c = {}
        # the lid's line: going down from row 224, the steepest fall into the eye's dark
        seg = p[224:246]
        k = int(np.argmin(np.diff(seg))) + 224                    # the fall is between rows k and k + 1
        top_light = p[k - 7:k + 1].max()
        low = p[k + 1:k + 7].min()
        c["lidLine"] = cross(p, k - 3, k + 6, 0.5 * (top_light + low), True)
        ll = c["lidLine"] if c["lidLine"] is not None else float(k)
        cr = int(np.argmin(p[int(ll) - 20:int(ll) - 3])) + int(ll) - 20
        c["creaseRow"] = cr
        band_max = p[cr:int(ll) + 1].max()
        c["bandTop"] = cross(p, cr, int(ll), 0.5 * (p[cr] + band_max), False)
        # the lower lid: going down from the widest row, the steepest rise out of the eye
        seg = p[widest:widest + 26]
        k2 = int(np.argmax(np.diff(seg))) + widest
        c["lowerLid"] = cross(p, k2 - 2, k2 + 5, 0.5 * (p[k2 - 1:k2 + 1].min() + p[k2 + 1:k2 + 6].max()), False)
        lo = c["lowerLid"] if c["lowerLid"] is not None else float(k2)
        c["bagRow"] = int(np.argmin(p[int(lo) + 12:int(lo) + 35])) + int(lo) + 12
        c["bagDipOf255"] = round(float(p[int(lo) + 3:c["bagRow"]].max() - p[c["bagRow"]]), 1)
        c["creaseDipOf255"] = round(float(band_max - p[cr]), 1)
        if c["lidLine"] is not None and c["lowerLid"] is not None:
            c["opening"] = round(c["lowerLid"] - c["lidLine"], 2)
            c["bag"] = round(c["bagRow"] - c["lowerLid"], 2)
            c["creaseToLid"] = round(c["lidLine"] - cr, 2)
            if c["bandTop"] is not None:
                c["lidBand"] = round(c["lidLine"] - c["bandTop"], 2)
        out["columns"][str(off)] = {k_: (round(v, 2) if isinstance(v, float) else v) for k_, v in c.items()}
    return out


def cross_left(line, mid, lvl):
    x = mid
    while x > 0 and line[x - 1] < lvl:
        x -= 1
    return x


def cross_right(line, mid, lvl):
    x = mid
    while x < len(line) - 1 and line[x + 1] < lvl:
        x += 1
    return x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", required=True)
    ap.add_argument("--half-width", type=int, default=600)
    a = ap.parse_args()
    im = np.asarray(Image.open(a.pair).convert("RGB")).astype(float)
    res = dict(pair=a.pair.split("/")[-1])
    for nm, x0 in (("sheet", 0), ("render", im.shape[1] - a.half_width)):
        half = im[:, x0:x0 + a.half_width]
        res[nm] = {e: read_eye(half, x) for e, x in EYES.items()}
    mid = {}
    for key in ("opening", "lidBand", "creaseToLid", "bag"):
        v = {nm: [res[nm][e]["columns"]["0"].get(key) for e in EYES] for nm in ("sheet", "render")}
        if all(x is not None for nm in v for x in v[nm]):
            mid[key] = dict(sheet=v["sheet"], render=v["render"], renderOverSheet=round(float(np.mean(v["render"]) / np.mean(v["sheet"])), 3))
    mid["irisWidthPx"] = dict(sheet=[res["sheet"][e]["irisWidthPx"] for e in EYES], render=[res["render"][e]["irisWidthPx"] for e in EYES])
    mid["irisWidthPx"]["renderOverSheet"] = round(float(np.mean(mid["irisWidthPx"]["render"]) / np.mean(mid["irisWidthPx"]["sheet"])), 3)
    res["atTheIrisMiddleColumn"] = mid
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
