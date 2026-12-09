#!/usr/bin/env python3
"""linedark.py: B5481 (3), ONE read, no fit, no carry, no draw: Vince's head's builder's line dark trial pair (branch agent/head-vince-line-dark, commit
acab055b; film blob 30fa0047, rough blob 22bf4dea; the two blobs written out of a bare scratch repo in /dev/shm, nothing fetched into the repo on root)
against the placed pair (film ce2108cb, rough b8de1b3f) and the carried pair (film e681627e, rough ad91a0d7; the same head in another order, headsame.py).
(1) what differs between the trial and the placed file; (2) the rows the first mouth's fit reads: which skin rows the fit's code reads COLOR_0 on, and how
many of the darkened points are on the opening's loop (placed files) and stand at a carried loop row's place; (3) the 461 bright orange-red px of both.py
on the close laugh still of the carried film file: the skin triangle under each px (both.py's own drawing by part), its three rows carried to the placed
file by rest place (0.01 mm), and how many of the three the trial darkens; a px none of whose rows is darkened has the same colour inputs as before.
The forecast of (3) is a sum, not a draw: the px's R as drawn, made linear (power 2.2), times the triangle's darkening at the px's middle, made sRGB again;
the page's tone curve is left out. It is STATED, not MEASURED: a measured answer needs one refit, one carry and one close draw, and none is run here."""
import sys, subprocess, numpy as np
from scipy.spatial import cKDTree
src = open(__file__.replace("linedark.py", "both.py")).read().split("\n"); cut = next(i for i, l in enumerate(src) if l.startswith("px_part = pp[0::S")); ns = {}; exec("\n".join(src[:cut + 1]), ns)
M = ns["M"]; front, px_tid, px_part, Xs, Ys, S, A = ns["front"], ns["px_tid"], ns["px_part"], ns["X"], ns["Y"], ns["S"], ns["A"]
def prim(g): return g["json"]["meshes"][g["head"]["node"]["mesh"]]["primitives"][0]
def col(g):
    c = g["acc"](prim(g)["attributes"]["COLOR_0"])[:, :3].astype(float); return c * (255 if c.max() <= 1.0 else 255 / 65535 if c.max() > 255 else 1)
def loop_of(h):
    T, p = h["T"], h["part"]; mx = T[(p[T] == 0).any(1) & (p[T] == 5).any(1)]; return np.unique(mx[p[mx] == 0])
keep = {}
for tier in ("film", "rough"):
    fp, ft, fc = f"/dev/shm/mi/v79/in/vince-head.{tier}.glb", f"/dev/shm/mi/ld/vince-head.{tier}.glb", f"/dev/shm/mi/v79/VT90Rp/vince-head.{tier}.glb"
    blob = lambda f: subprocess.run(["git", "hash-object", f], capture_output=True, text=True).stdout.strip()[:8]
    gp, gt, gc = M.load(fp), M.load(ft), M.load(fc); hp, ht, hc = gp["head"], gt["head"], gc["head"]; Cp, Ct, Cc = col(gp), col(gt), col(gc); Pp, Pt, Pc = hp["P"] * 1000, ht["P"] * 1000, hc["P"] * 1000
    print(f"== {tier}: placed blob {blob(fp)}, trial blob {blob(ft)}, carried blob {blob(fc)}")
    same_shape = Pp.shape == Pt.shape and hp["T"].shape == ht["T"].shape; dark = np.abs(Cp - Ct).max(1) >= 1 if same_shape else None
    print(f"  (1) trial against placed: rows {len(Pt)} / {len(Pp)}; rest places differ by at most {np.abs(Pp - Pt).max():.6f} mm; triangles the same {bool((hp['T'] == ht['T']).all())}; parts the same {bool((hp['part'] == ht['part']).all())}; rows whose stored colour differs {int(dark.sum())} (parts {sorted(set(hp['part'][dark].tolist()))}); new over old, middle {np.median((Ct[dark] / np.maximum(Cp[dark], 1))):.2f}")
    for o in np.unique(Cp[dark], axis=0): m = dark & (Cp == o).all(1); print(f"      stored ({', '.join(str(int(v)) for v in o)}) -> ({', '.join(str(int(v)) for v in np.median(Ct[m], 0))}) on {int(m.sum())} rows")
    lp = loop_of(hp); print(f"  (2) the placed file's loop (skin rows in a triangle with the lining): {len(lp)} rows; darkened among them {int(dark[lp].sum())}" + (f" (rows {' '.join(str(int(v)) for v in lp[dark[lp]])}; rest x {Pp[lp[dark[lp]], 0].min():+.1f}..{Pp[lp[dark[lp]], 0].max():+.1f}, y {Pp[lp[dark[lp]], 1].min():+.1f}..{Pp[lp[dark[lp]], 1].max():+.1f}, z {Pp[lp[dark[lp]], 2].min():+.1f}..{Pp[lp[dark[lp]], 2].max():+.1f} mm)" if dark[lp].any() else ""))
    # the carried file's skin rows carried to the placed file by rest place: a carried row is darkened if a placed skin row within 0.01 mm of it is
    isk_p = np.where(hp["part"] == 0)[0]; isk_c = np.where(hc["part"] == 0)[0]; tree = cKDTree(Pp[isk_p]); nb = tree.query_ball_point(Pc[isk_c], 0.01)
    cd_any = np.zeros(len(Pc), bool); cd_all = np.zeros(len(Pc), bool); paired = np.zeros(len(Pc), bool)
    for r, l in zip(isk_c, nb):
        if l: q = isk_p[l]; paired[r] = True; cd_any[r] = dark[q].any(); cd_all[r] = dark[q].all()
    lc = loop_of(hc); iln = np.where(hc["part"] == 5)[0]; dbl = isk_c[cKDTree(Pc[iln]).query(Pc[isk_c])[0] < 1e-3]; lc2 = np.unique(np.concatenate([lc, dbl]))
    print(f"      the carried file: {len(isk_c)} skin rows, {int(paired[isk_c].sum())} with a placed skin row within 0.01 mm; darkened by the trial (any placed row at its place) {int(cd_any.sum())}, (every placed row at its place) {int(cd_all.sum())}; carried stored colour of those now: " + "; ".join(f"({', '.join(str(int(v)) for v in o)}) on {int((cd_any & (Cc == o).all(1)).sum())}" for o in np.unique(Cc[cd_any], axis=0)))
    print(f"      the carried file's loop: {len(lc)} skin rows in a triangle with its lining, {len(dbl)} skin rows at a lining row's own place; darkened among the {len(lc2)}: {int(cd_any[lc2].sum())}")
    keep[tier] = (cd_any, cd_all, paired, Cc)
print("  (2) what the fit's code reads (pipeline/mouth/fit_mouth.py, the names COLOR_0 stands at): line 432 (the colour of `oldInsideRows`, printed only), lines 1122 to 1123 (the loop rows' colour, inside `if leo:`, that is only when the fit's recipe names lipEdgeOwn), lines 1323 to 1325 (every kept row's stored colour copied to the new file as it is).")
import json, glob
for f in ("vince.VT90L.json", "vince.VT90R.json", "vince.VT94f.json", "vince.VT94fR.json"):
    try: d = json.load(open(__file__.replace("b5288/both/linedark.py", f))); print(f"      {f}: lipEdgeOwn {'NAMED' if 'lipEdgeOwn' in json.dumps(d) else 'not named'}; oldInsideRows {'NAMED' if 'oldInsideRows' in json.dumps(d) else 'not named'}; lipEdgeColour {d.get('lipEdgeColour', 'not named (the code gives 0.22, 0.045, 0.04)')}")
    except Exception as e: print(f"      {f}: not read ({e})")
# (3) the 461 px
cd_any, cd_all, paired, Cc = keep["film"]; orange = np.load("/dev/shm/mi/gap/both.orange.npy"); ys, xs = np.nonzero(orange); print(f"  (3) the bright orange-red px of both.py on the close laugh still of the carried film file: {len(ys)}")
tri = front[px_tid[ys, xs]]; ok = px_tid[ys, xs] >= 0; nd = cd_any[tri].sum(1); k = np.where(cd_any[tri], 0.2, 1.0)
xa, xb, xc = Xs[tri[:, 0]], Xs[tri[:, 1]], Xs[tri[:, 2]]; ya, yb, yc = Ys[tri[:, 0]], Ys[tri[:, 1]], Ys[tri[:, 2]]; gx, gy = (xs + 0.5) * S, (ys + 0.5) * S; den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc)
l1 = ((yb - yc) * (gx - xc) + (xc - xb) * (gy - yc)) / den; l2 = ((yc - ya) * (gx - xc) + (xa - xc) * (gy - yc)) / den; l = np.clip(np.stack([l1, l2, 1 - l1 - l2], 1), 0, 1); l /= l.sum(1, keepdims=True); f = (l * k).sum(1)
R0 = A[ys, xs, 0]; R1 = 255 * ((R0 / 255) ** 2.2 * f) ** (1 / 2.2); line = (ys >= 268) & (ys <= 278) & (xs >= 336) & (xs <= 399); grp = np.where(line, 2, np.where(xs < 320, 0, np.where(xs >= 440, 1, 3)))
for gi, gn in enumerate(("the left corner (cell x under 320)", "the right corner (cell x 440 and over)", "the line under the middle lower teeth (cell x 336..399, y 268..278)", "elsewhere")):
    m = grp == gi
    if not m.any(): print(f"      {gn}: 0 px"); continue
    rows = np.unique(tri[m]); print(f"      {gn}: {int(m.sum())} px, skin under {int((px_part[ys[m], xs[m]] == 0).sum())}; rows under them {len(rows)}, with a placed row at their place {int(paired[rows].sum())}, darkened by the trial {int(cd_any[rows].sum())}; px by the count of darkened rows in their triangle: none {int((nd[m] == 0).sum())}, one {int((nd[m] == 1).sum())}, two {int((nd[m] == 2).sum())}, three {int((nd[m] == 3).sum())}; the triangle's darkening at the px's middle: least {f[m].min():.2f}, middle {np.median(f[m]):.2f}, greatest {f[m].max():.2f}; R as drawn middle {np.median(R0[m]):.0f}; FORECAST (STATED): R middle {np.median(R1[m]):.0f}, px still over R 180: {int((R1[m] > 180).sum())}")
print(f"      all: px none of whose rows is darkened {int((nd == 0).sum())} of {len(nd)}; px with a darkened row {int((nd > 0).sum())}; FORECAST (STATED): px still bright orange-red by the rule (R over 180; R over G is not changed by a darkening of all three colours alike) {int((R1 > 180).sum())} of {len(nd)}")
