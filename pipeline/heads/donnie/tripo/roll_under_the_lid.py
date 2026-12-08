#!/usr/bin/env python3
"""roll_under_the_lid.py: a reader (B3037: the pale roll under the eye and its hard lower edge). No bar of its own.

In a picture, or a cell cut from it (--cell x0,y0,x1,y1, ends counted), for each px column of each named run of columns
(--columns "a,b;c,d", one run an eye) it takes
  - the edge: the lowest px under Lum 120 between the rows --rows y0,y1 (the ball's dark at the lower lid, as lid_level_runs.py);
    a column whose lowest such px is the last row with the px under it dark too is not read and is counted (its dark runs on
    under the rows: a fold under Lum 120 was taken for the ball's edge there before this line was written);
  - the roll: the lightest px in the first third of the --reach px under the edge (its Lum);
  - the fold under the roll: the darkest px after that, inside the reach (its Lum, its px under the edge = the roll's height);
  - the roll's lower edge: after the fold, the greatest rise in Lum over 2 px and over 4 px, and the px the Lum takes to climb
    from the fold's Lum to 0.8 of the way to the lightest px after it.
Lum = 0.299 r + 0.587 g + 0.114 b. It says the mean and the middle value over the columns of each run, and the mean Lum by px
under the edge. It writes no picture. Pictures of another px size are read at their own px (say so with --px-of-the-page:
how many px of this picture one px of the page's still is). What it cannot say: how the eye looks.

  python3 -B roll_under_the_lid.py --picture P.png [--cell x0,y0,x1,y1] --columns "90,134;319,362" --rows 30,52 [--reach 60] [--px-of-the-page 1.0] [--out r.json]
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("--picture", required=True); ap.add_argument("--cell"); ap.add_argument("--columns", required=True)
ap.add_argument("--rows", required=True); ap.add_argument("--lum", type=float, default=120.0)
ap.add_argument("--reach", type=int, default=60); ap.add_argument("--px-of-the-page", type=float, default=1.0); ap.add_argument("--out")
a = ap.parse_args()
assert "/references/" not in os.path.abspath(a.picture), "give a copy outside references/"
im = Image.open(a.picture).convert("RGB")
if a.cell:
    x0, y0, x1, y1 = [int(v) for v in a.cell.split(",")]; im = im.crop((x0, y0, x1 + 1, y1 + 1))
A = np.asarray(im).astype(float); L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]
H = L.shape[0]; r0, r1 = [int(v) for v in a.rows.split(",")]

def both(v):
    return {"mean": round(float(np.mean(v)), 1), "middle": round(float(np.median(v)), 1)} if len(v) else None

eyes = []
for c in a.columns.split(";"):
    c0, c1 = [int(v) for v in c.split(",")]; cols = []; profs = []; out_of_rows = 0
    for x in range(c0, c1 + 1):
        ys = np.nonzero(L[r0:r1 + 1, x] < a.lum)[0]
        if not len(ys):
            continue
        e = int(ys.max()) + r0
        if e == r1 and e + 1 < H and L[e + 1, x] < a.lum:
            out_of_rows += 1; continue                           # the dark runs on under the rows: not the ball's edge (a fold under Lum 120 was taken for it before)
        if e + a.reach >= H:
            continue
        p = L[e:e + a.reach + 1, x]; profs.append(p)           # p[0] is the edge's px
        third = max(3, a.reach // 3)
        ri = int(np.argmax(p[1:third + 1])) + 1
        fi = int(np.argmin(p[ri:])) + ri
        if fi + 4 > a.reach:
            continue
        aft = p[fi:]; top = float(aft.max()); want = p[fi] + 0.8 * (top - p[fi])
        climb = int(np.nonzero(aft >= want)[0][0])
        cols.append({"x": x, "edgeY": e, "rollLum": round(float(p[ri]), 1), "foldLum": round(float(p[fi]), 1), "rollsHeightPx": fi,
                     "riseOver2Px": round(float(max(aft[i + 2] - aft[i] for i in range(len(aft) - 2))), 1),
                     "riseOver4Px": round(float(max(aft[i + 4] - aft[i] for i in range(len(aft) - 4))), 1),
                     "lightestAfterTheFold": round(top, 1), "pxOfTheClimbTo0.8": climb})
    eyes.append({"columns": [c0, c1], "columnsWithAnEdge": len(profs), "columnsRead": len(cols), "columnsWhoseDarkRunsOutOfTheRows": out_of_rows,
                 **{k: both([q[k] for q in cols]) for k in ("rollLum", "foldLum", "rollsHeightPx", "riseOver2Px", "riseOver4Px", "lightestAfterTheFold", "pxOfTheClimbTo0.8")},
                 "meanLumByPxUnderTheEdge": [round(float(v), 1) for v in np.mean(profs, axis=0)] if profs else [],
                 "byColumn": cols})
out = {"tool": "pipeline/heads/donnie/tripo/roll_under_the_lid.py", "bar": None,
       "picture": {"file": os.path.basename(a.picture), "sha256": hashlib.sha256(open(a.picture, "rb").read()).hexdigest(), "cell": a.cell},
       "pxOfThisPictureToOnePxOfThePagesStill": a.px_of_the_page, "rows": [r0, r1], "lumUnder": a.lum, "reachPx": a.reach, "eyes": eyes}
if a.out:
    json.dump(out, open(a.out, "w"), indent=1)
for e in eyes:
    g = lambda k: (e[k] or {}).get("middle")
    print(os.path.basename(a.picture)[:28], e["columns"], "read", e["columnsRead"], "of", e["columnsWithAnEdge"], "| roll Lum", g("rollLum"), "| fold Lum", g("foldLum"),
          "| roll's height px", g("rollsHeightPx"), "| rise over 2 px", g("riseOver2Px"), "over 4 px", g("riseOver4Px"),
          "| climb px", g("pxOfTheClimbTo0.8"), "| lightest after", g("lightestAfterTheFold"))
