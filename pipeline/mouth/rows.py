#!/usr/bin/env python3
"""The two rows of teeth read in one game still, by paint (B1738 (3), (4)).

  rows.py <plain still> <still with the upper teeth painted magenta> <still with the lower teeth painted magenta>
  rows.py --picture <copy of an approved sheet> --upper x0,y0,x1,y1 --lower x0,y0,x1,y1 [--to-width PX]

A row is the px that turn magenta when its part alone is painted (paint_parts.py, part 1 or 2); its colours are read in
the plain still. In a picture (a COPY of an approved sheet, never the file itself) a row is the pale, unsaturated px
inside the box given; --to-width scales the picture so that its upper row is as wide as the still's before the
notches are counted, since a notch is counted in px.
Printed: each row's mean lightness (0.2126 R + 0.7152 G + 0.0722 B of the still's levels) with its 10th and 90th
hundredths, the lower row's less the upper row's, the dark notches of 3 px or more along the upper row's lower edge,
and the px of either row that stand apart from their row by more than 6 px.
"""
import sys, json, argparse
import numpy as np
from PIL import Image
from scipy import ndimage


def luma(c):
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def painted(plain, paint):
    r, g, b = paint[..., 0], paint[..., 1], paint[..., 2]
    return (np.abs(paint - plain).sum(2) > 40) & (r > 1.3 * g) & (b > 1.3 * g)


def notches(m, deep=3, span=14):
    """Along the row's lower edge: the edge is the lowest px of the row in each column; the line it is read against is
    the lowest edge within `span` columns to either side (a tooth's own lower edge); a notch is a run of columns where
    the edge stands `deep` px or more above that line."""
    cols = np.nonzero(m.any(0))[0]
    if not len(cols):
        return {"count": 0}
    x0, x1 = cols.min(), cols.max()
    edge = np.array([np.nonzero(m[:, x])[0].max() if m[:, x].any() else -1 for x in range(x0, x1 + 1)], float)
    gap = edge < 0
    edge[gap] = np.nan
    line = np.array([np.nanmax(edge[max(0, i - span):i + span + 1]) for i in range(len(edge))])
    depth = np.where(gap, 99, line - edge)
    is_notch = depth >= deep
    lab, n = ndimage.label(is_notch)
    runs = [(int(x0 + np.nonzero(lab == i)[0].min()), int((lab == i).sum()), int(min(depth[lab == i].max(), 99))) for i in range(1, n + 1)]
    steps = np.abs(np.diff(edge[~gap]))
    return {"count": n, "notches (x, width, depth; 99 is a gap to the dark)": runs, "rowWidthPx": int(x1 - x0 + 1),
            "stepsOf6pxOrMoreAlongTheEdge": int((steps >= 6).sum())}


def apart(m, far=6):
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    if n < 2:
        return {"pieces": 0, "px": 0}
    sz = ndimage.sum(m, lab, range(1, n + 1)); main = lab == (int(np.argmax(sz)) + 1)
    d = ndimage.distance_transform_edt(~main)
    out = []
    for i in range(1, n + 1):
        c = lab == i
        if not (c & main).any() and d[c].min() > far:
            ys, xs = np.nonzero(c); out.append({"px": int(c.sum()), "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], "darkBetweenPx": round(float(d[c].min()), 1)})
    return {"pieces": len(out), "px": sum(o["px"] for o in out), "which": out}


def row(c, m):
    L = luma(c)[m]
    return {"px": int(m.sum()), "meanColour": [int(round(v)) for v in c[m].mean(0)], "lightness": round(float(L.mean()), 1),
            "tenthAndNinetieth": [round(float(v)) for v in np.percentile(L, [10, 90])]} if m.any() else {"px": 0}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("stills", nargs="*"); ap.add_argument("--picture"); ap.add_argument("--upper"); ap.add_argument("--lower")
    ap.add_argument("--to-width", type=float, default=None)
    ap.add_argument("--sat", type=float, default=0.22, help="a picture's row: px less saturated than this"); ap.add_argument("--light", type=float, default=120.0, help="and lighter than this")
    a = ap.parse_args()
    load = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(float)
    if a.picture:
        im = Image.open(a.picture).convert("RGB")
        def pale(box):
            x0, y0, x1, y1 = box; c = np.asarray(im).astype(float)[y0:y1, x0:x1]
            mx, mn = c.max(2), c.min(2); m = ((mx - mn) / np.maximum(mx, 1) < a.sat) & (luma(c) > a.light)
            lab, n = ndimage.label(m); sz = ndimage.sum(m, lab, range(1, n + 1)); m = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 20])
            return c, m
        bu = [int(v) for v in a.upper.split(",")]; bl = [int(v) for v in a.lower.split(",")]
        cu, mu = pale(bu); cl, ml = pale(bl)
        out = {"kind": "an approved picture's copy", "upper": row(cu, mu), "lower": row(cl, ml)}
        if a.to_width:
            w = np.nonzero(mu.any(0))[0]; k = a.to_width / (w.max() - w.min() + 1)
            big = np.asarray(Image.fromarray((mu * 255).astype(np.uint8)).resize((int(round(mu.shape[1] * k)), int(round(mu.shape[0] * k))), Image.BILINEAR)) > 127
            out["scaledBy"] = round(k, 3); mu = big
        out["upperRowsLowerEdge"] = notches(mu)
    else:
        plain, p1, p2 = (load(p) for p in a.stills)
        mu, ml = painted(plain, p1), painted(plain, p2)
        out = {"kind": "the game's still", "upper": row(plain, mu), "lower": row(plain, ml), "upperRowsLowerEdge": notches(mu),
               "upperApart": apart(mu), "lowerApart": apart(ml)}
    if out["upper"]["px"] and out["lower"]["px"]:
        out["lowerLessUpper"] = round(out["lower"]["lightness"] - out["upper"]["lightness"], 1)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
