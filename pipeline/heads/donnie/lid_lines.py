"""The two lid lines of each eye, followed column by column, in pack pairs: one rule for the sheet's half and the render's.

  python3 pipeline/heads/donnie/lid_lines.py --rest <rest_front pair.png> --laugh <laugh pair.png> [--out file.json] [--draw file.png]

Nothing is marked by hand. For each eye of each half eye_profile.py finds the iris (its middle column, its widest row)
and, at that column, the upper lid's line (the steepest fall of brightness into the eye's dark) and the lower lid's
(the steepest rise out of it). From there each line is followed one column at a time to each side: in the next
column (the mean of 3 columns) the line is the steepest fall (upper) or rise (lower) within 2 rows of where it was,
placed between rows where the brightness passes half way: that is the upper line. The lower line is followed by
`eyeness` (see follow_lower), since brightness alone follows the iris's rim beside the iris. A line found by itself at one
column can jump to the iris's gleam or to a fold; a line followed from the middle cannot.

  upperAtIrisPx / lowerAtIrisPx   each line's row at the iris's middle column (mean of 5 columns) less the iris's
                                  widest row (minus: above it)
  archPx                          over the columns SPAN to each side of the iris's middle: how far the line's middle
                                  (mean of 5 columns) stands ABOVE the mean of its two ends (means of 5 columns).
                                  Plus: the line bows up. Minus: it sags.
  openingPx                       lower less upper at the middle, and at the two ends of the span
  widthPx                         the columns, joined to the middle, where the two lines stand 2 rows or more apart
                                  (followed to 44 columns at most); archOverWidth is archPx over it

NOT PROVEN for the lower line: beside the iris the white's lower part is as warm as skin on both halves, and the
followed line can leave the lid for the iris's rim (it does at rest, on one side of an eye or both). --draw writes each
eye enlarged 4 times with the two lines in green: a lower-line number counts only where the green lies on the lid
across the span. The upper line and every number at the iris's middle column do not depend on this.

`byTheIrisCircle` is THE RULE both builders report by (see iris_circle below): each line at the iris's middle column
from the centre of a circle fitted to the iris's side edges, as a share of that circle's diameter; the opening in the
same unit is the bar.

`laughOverRest`: lowerLidRiseMm and upperLidDropMm at the iris's middle (the pairs are 2 pixels a millimetre), and
the laugh's width, opening and opening at the span's ends over the rest's. Left and right are the picture's.
"""
import argparse
import json

import numpy as np
from PIL import Image

import eye_profile

SPAN, REACH = 20, 44


def follow(L, cx, row0, falling, cols):
    """rows of the upper line at the columns `cols` (in order away from cx), starting from row0 at cx"""
    out, r = {}, row0
    for x in cols:
        p = L[:, x - 1:x + 2].mean(axis=1)
        a, b = int(round(r)) - 3, int(round(r)) + 3
        dif = np.diff(p[a:b + 1])
        k = (int(np.argmin(dif)) if falling else int(np.argmax(dif))) + a
        lo_, hi_ = (p[k + 1:k + 4].min(), p[k - 2:k + 1].max()) if falling else (p[k - 2:k + 1].min(), p[k + 1:k + 4].max())
        got = eye_profile.cross(p, k - 2, k + 3, 0.5 * (lo_ + hi_), falling)
        r = float(np.clip(got if got is not None else k + 0.5, r - 2, r + 2))
        out[x] = r
    return out


def eyeness(p):
    """0 to 1 for each row of a column of colours: 1 where it is white of the eye (red's share of red + green + blue
    at most 0.355; 0 from 0.385 up, which the lids' skin is) or dark (mean of the three under 100; 0 from 150 up)"""
    rc = p[:, 0] / np.maximum(p.sum(axis=1), 1.0)
    return np.maximum(np.clip((0.385 - rc) / 0.03, 0, 1), np.clip((150.0 - p.mean(axis=1)) / 50.0, 0, 1))


def follow_lower(L3, row0, cols):
    """rows of the lower line: in each column, within 4 rows of where the line was, where `eyeness` going down falls
    through one half (the crossing nearest to where the line was; it moves 2 rows a column at most; with no crossing
    it keeps its row). Brightness alone follows the iris's rim beside the iris, not the lid."""
    out, r = {}, row0
    for x in cols:
        E = eyeness(L3[:, x - 1:x + 2].mean(axis=1))
        k = int(round(r))
        best = None
        for i in range(k - 4, k + 4):
            if E[i] >= 0.5 > E[i + 1]:
                c = i + (E[i] - 0.5) / (E[i] - E[i + 1])
                if best is None or abs(c - r) < abs(best - r):
                    best = c
        if best is not None:
            r = float(np.clip(best, r - 2, r + 2))
        out[x] = r
    return out


def read_eye(L3, xg):
    e = eye_profile.read_eye(L3, xg)
    L = L3.mean(axis=2)
    cx, cy = e["irisMiddleColumn"], e["irisWidestRow"]
    c0 = e["columns"]["0"]
    lines = {}
    for name, start, falling in (("upper", c0["lidLine"], True), ("lower", c0["lowerLid"], False)):
        rows = {cx: start}
        for cols in (range(cx + 1, cx + REACH + 1), range(cx - 1, cx - REACH - 1, -1)):
            rows.update(follow(L, cx, start, True, cols) if falling else follow_lower(L3, start, cols))
        lines[name] = rows
    m5 = lambda rows, x: float(np.mean([rows[x + i] for i in range(-2, 3)]))
    out = dict(irisMiddleColumn=cx, irisWidestRow=cy)
    for name, rows in lines.items():
        mid, ends = m5(rows, cx), 0.5 * (m5(rows, cx - SPAN) + m5(rows, cx + SPAN))
        out[name] = dict(atIrisPx=round(mid - cy, 2), archPx=round(ends - mid, 2), rows={str(o): round(rows[cx + o], 1) for o in range(-REACH, REACH + 1, 4)})
    gap = lambda x: lines["lower"][x] - lines["upper"][x]
    a = b = cx
    while a - 1 >= cx - REACH and gap(a - 1) >= 2:
        a -= 1
    while b + 1 <= cx + REACH and gap(b + 1) >= 2:
        b += 1
    out["widthPx"] = b - a + 1
    out["widthReachedTheLimit"] = bool(a == cx - REACH or b == cx + REACH)
    out["openingPx"] = dict(middle=round(m5(lines["lower"], cx) - m5(lines["upper"], cx), 2),
                            leftEnd=round(m5(lines["lower"], cx - SPAN) - m5(lines["upper"], cx - SPAN), 2),
                            rightEnd=round(m5(lines["lower"], cx + SPAN) - m5(lines["upper"], cx + SPAN), 2))
    for name in lines:
        out[name]["archOverWidth"] = round(out[name]["archPx"] / out["widthPx"], 3)
    out["byTheIrisCircle"] = iris_circle(L3, cx, m5(lines["upper"], cx), m5(lines["lower"], cx))
    return out, lines


def iris_circle(half, cx, up, lo):
    """THE ONE RULE FOR THE LIDS (agreed with the faces' owner, B699 2). A circle is fitted to the iris's two side
    edges on every row between the lid lines where both edges are seen (the dark run through the iris's middle
    column, ended where the brightness passes half way to the white beside it). Each lid line at the iris's middle
    column is then given from the circle's CENTRE as a share of the circle's DIAMETER (minus: above the centre), and
    the bar is the opening, lower less upper, in the same unit. The widest row moves when a lid covers the iris; the
    circle's centre does not. Read to about +/- 0.05 of an iris."""
    g = half.mean(axis=2) if half.ndim == 3 else half
    pts = []
    for r in range(int(np.ceil(up)) + 2, int(np.floor(lo)) - 1):
        row = g[r, cx - 30:cx + 31]
        thr = (row[26:35].mean() + np.percentile(row, 90)) / 2
        i = j = 30
        while i > 0 and row[i] < thr:
            i -= 1
        while j < 60 and row[j] < thr:
            j += 1
        if i > 0 and j < 60:
            pts += [(cx - 30 + i + 0.5, r), (cx - 30 + j - 0.5, r)]
    if len(pts) < 6:
        return dict(found=False, rowsUsed=len(pts) // 2)
    pts = np.array(pts, float)
    sol = np.linalg.lstsq(np.c_[2 * pts[:, 0], 2 * pts[:, 1], np.ones(len(pts))], (pts ** 2).sum(1), rcond=None)[0]
    dia = 2 * float(np.sqrt(sol[2] + sol[0] ** 2 + sol[1] ** 2))
    return dict(found=True, rowsUsed=len(pts) // 2, centreColumn=round(float(sol[0]), 1), centreRow=round(float(sol[1]), 1), diameterPx=round(dia, 1),
                upperShare=round((up - sol[1]) / dia, 3), lowerShare=round((lo - sol[1]) / dia, 3), openingShare=round((lo - up) / dia, 3))


def read(path, half_width):
    im = np.asarray(Image.open(path).convert("RGB"))
    out, drawn = {}, []
    for name, x0 in (("sheet", 0), ("render", im.shape[1] - half_width)):
        half = im[:, x0:x0 + half_width].astype(float)
        out[name] = {}
        for e, xg in eye_profile.EYES.items():
            d, lines = read_eye(half, xg)
            out[name][e] = d
            drawn.append((x0, d, lines))
    return out, drawn, im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rest", required=True); ap.add_argument("--laugh", required=True)
    ap.add_argument("--half-width", type=int, default=600); ap.add_argument("--out"); ap.add_argument("--draw")
    a = ap.parse_args()
    rest, d0, im0 = read(a.rest, a.half_width)
    laugh, d1, im1 = read(a.laugh, a.half_width)
    over = {}
    for name in ("sheet", "render"):
        over[name] = {}
        for e in eye_profile.EYES:
            r, l = rest[name][e], laugh[name][e]
            over[name][e] = dict(lowerLidRiseMm=round((r["lower"]["atIrisPx"] - l["lower"]["atIrisPx"]) / 2, 2), upperLidDropMm=round((l["upper"]["atIrisPx"] - r["upper"]["atIrisPx"]) / 2, 2),
                                 width=round(l["widthPx"] / r["widthPx"], 3), openingAtMiddle=round(l["openingPx"]["middle"] / r["openingPx"]["middle"], 3),
                                 openingAtEnds=round((l["openingPx"]["leftEnd"] + l["openingPx"]["rightEnd"]) / (r["openingPx"]["leftEnd"] + r["openingPx"]["rightEnd"]), 3))
    res = dict(rule="see the top of lid_lines.py", spanPx=SPAN, rest=dict(pair=a.rest.split("/")[-1], **rest), laugh=dict(pair=a.laugh.split("/")[-1], **laugh), laughOverRest=over)
    if a.out:
        json.dump(res, open(a.out, "w"), indent=1)
    if a.draw:                                                           # each eye enlarged 4 times, the two lines in green
        tiles = []
        for im, dr in ((im0, d0), (im1, d1)):
            row = []
            for x0, d, lines in dr:
                cx, cy = d["irisMiddleColumn"] + x0, d["irisWidestRow"]
                t = np.array(Image.fromarray(im[cy - 30:cy + 34, cx - 50:cx + 50]).resize((400, 256), Image.LANCZOS))
                for rows in lines.values():
                    for x, r in rows.items():
                        px, py = (x + x0 - (cx - 50)) * 4 + 2, int(round((r - (cy - 30)) * 4))
                        if 0 <= py < 255 and 0 <= px < 399:
                            t[py:py + 2, px - 1:px + 2] = (0, 255, 0)
                row.append(t)
            tiles.append(np.concatenate(row, axis=1))
        Image.fromarray(np.concatenate(tiles, axis=0)).save(a.draw)
    for face, r in (("rest", rest), ("laugh", laugh)):
        for name in ("sheet", "render"):
            for e, d in r[name].items():
                print(face, name, e, "BY THE IRIS'S CIRCLE", json.dumps(d["byTheIrisCircle"]))
                print(face, name, e, "width", d["widthPx"], "opening", d["openingPx"], "upper", d["upper"]["atIrisPx"], d["upper"]["archPx"], "lower", d["lower"]["atIrisPx"], d["lower"]["archPx"])
    print("LAUGH OVER REST", json.dumps(over))


if __name__ == "__main__":
    main()
