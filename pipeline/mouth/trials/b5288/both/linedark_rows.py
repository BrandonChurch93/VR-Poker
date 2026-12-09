#!/usr/bin/env python3
"""linedark_rows.py: for Vince's head's builder (his mail of 4:48 PM MT, Dec 9): by rest place (mm), the rows of the skin triangles under the left
corner's bright orange-red px (linedark.py (3)) that his line dark set does not touch (no row of the triangle darkened). linedark.py is run as it is
(its print dropped) and its own px, triangles and darkened rows are used. Row numbers: the carried film file's (e681627e) and, by rest place within
0.01 mm, the placed film file's (blob ce2108cb). A read by files; no fit, no draw."""
import sys, io, contextlib, numpy as np
from scipy.spatial import cKDTree
ns = {"__file__": __file__.replace("linedark_rows.py", "linedark.py")}
with contextlib.redirect_stdout(io.StringIO()): exec(open(ns["__file__"]).read(), ns)
M = ns["M"]; tri, nd, grp, ys, xs = ns["tri"], ns["nd"], ns["grp"], ns["ys"], ns["xs"]; cd_any = ns["keep"]["film"][0]
gp, gc = M.load("/dev/shm/mi/v79/in/vince-head.film.glb"), M.load("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); Pp, Pc = gp["head"]["P"] * 1000, gc["head"]["P"] * 1000; Cc = ns["keep"]["film"][3]; isk_p = np.where(gp["head"]["part"] == 0)[0]; tree = cKDTree(Pp[isk_p])
for name, m in (("the left corner (cell x under 320), px none of whose triangle's rows is darkened", (grp == 0) & (nd == 0)), ("the left corner, px with ONE darkened row: their rows that are NOT darkened", (grp == 0) & (nd == 1)), ("the left corner, px with TWO darkened rows: their row that is NOT darkened", (grp == 0) & (nd == 2))):
    t = tri[m]; rows = np.unique(t); rows = rows[~cd_any[rows]]; print(f"== {name}: {int(m.sum())} px (cell x {xs[m].min()}..{xs[m].max()}, y {ys[m].min()}..{ys[m].max()}; still px = cell + (235, 195)), {len(np.unique(t, axis=0))} triangles, {len(rows)} rows not darkened; rest x {Pc[rows, 0].min():+.1f}..{Pc[rows, 0].max():+.1f}, y {Pc[rows, 1].min():+.1f}..{Pc[rows, 1].max():+.1f}, z {Pc[rows, 2].min():+.1f}..{Pc[rows, 2].max():+.1f} mm")
    print("   carried row | rest x, y, z mm | placed row(s) at that place | stored colour | px on its triangles")
    for r in rows:
        q = isk_p[tree.query_ball_point(Pc[r], 0.01)]; print(f"   {r:6d} | {Pc[r, 0]:+7.2f} {Pc[r, 1]:+8.2f} {Pc[r, 2]:+7.2f} | {' '.join(str(int(v)) for v in q):12s} | ({', '.join(str(int(v)) for v in Cc[r])}) | {int((t == r).any(1).sum())}")
