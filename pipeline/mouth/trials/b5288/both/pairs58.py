#!/usr/bin/env python3
"""pairs58.py: B5481 (2), ONE read, no build: why 57 film pairs' stored colour and one pair's jawOpen differ between the placed film file (blob ce2108cb)
and the carried one (e681627e) in headsame.py's pairing by rest place. For each placed skin row: the placed rows at its own rest place (0.01 mm), the
triangles each stands in and the parts of those triangles' rows; the carried rows at that place. The fit's rule (pipeline/mouth/fit_mouth.py line 449:
used = the rows of the KEPT triangles; lines 908 on: only used rows go into the new file, each with its colour and shapes as they are) is then tried on
the placed file itself: a row whose every triangle has a row of the placed mouth's inside (parts 1 to 5), or that stands in no triangle, is not kept.
READING, written before the read: if every pair that differs is a placed row the rule does not keep, standing at the place of another placed row that IS
kept and that holds the carried row's colour (or shape), then no step of the fit writes those rows: the fit leaves out the placed row and headsame.py's
pairing by place joined it to its kept neighbour. Otherwise the pairs are named as they are and the cause stays UNKNOWN."""
import sys, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
def prim(g): return g["json"]["meshes"][g["head"]["node"]["mesh"]]["primitives"][0]
def col(g):
    c = g["acc"](prim(g)["attributes"]["COLOR_0"])[:, :3].astype(float); return c * (255 if c.max() <= 1.0 else 255 / 65535 if c.max() > 255 else 1)
def shape(g, nm):
    names = g["json"]["meshes"][g["head"]["node"]["mesh"]]["extras"]["targetNames"]; return g["acc"](prim(g)["targets"][names.index(nm)]["POSITION"]).astype(float) * 1000
gp, gc = M.load("/dev/shm/mi/v79/in/vince-head.film.glb"), M.load("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); hp, hc = gp["head"], gc["head"]; Pp, Pc = hp["P"] * 1000, hc["P"] * 1000; pp, pc = hp["part"], hc["part"]; Cp, Cc = col(gp), col(gc); Jp, Jc = shape(gp, "jawOpen"), shape(gc, "jawOpen"); T = hp["T"]
inside_tri = np.isin(pp[T], (1, 2, 3, 4, 5)).any(1); n_all = np.bincount(T.reshape(-1), minlength=len(pp)); n_kept = np.bincount(T[~inside_tri].reshape(-1), minlength=len(pp)); kept = n_kept > 0
isk_p, isk_c = np.where(pp == 0)[0], np.where(pc == 0)[0]
print(f"the placed film file: {len(isk_p)} skin rows; by the fit's rule kept {int(kept[isk_p].sum())}, not kept {int((~kept[isk_p]).sum())} (in no triangle {int((n_all[isk_p] == 0).sum())}; only in triangles with a row of the placed mouth's inside {int(((n_all[isk_p] > 0) & ~kept[isk_p]).sum())}); the carried file's skin rows: {len(isk_c)}")
tc = cKDTree(Pc[isk_c]); tp = cKDTree(Pp[isk_p]); nb_c = tc.query_ball_point(Pp[isk_p], 0.01); nb_p = tp.query_ball_point(Pp[isk_p], 0.01)
# every placed skin row against the carried rows at its place: does a carried row there hold its colour and its jawOpen
has_c = np.array([len(l) > 0 for l in nb_c]); col_ok = np.zeros(len(isk_p), bool); jaw_ok = np.zeros(len(isk_p), bool); cdiff = np.zeros(len(isk_p)); jdiff = np.zeros(len(isk_p))
for i, (r, l) in enumerate(zip(isk_p, nb_c)):
    if not l: continue
    q = isk_c[l]; dc = np.abs(Cc[q] - Cp[r]).max(1); dj = np.abs(Jc[q] - Jp[r]).max(1); cdiff[i], jdiff[i] = dc.min(), dj.min(); col_ok[i] = dc.min() < 1; jaw_ok[i] = dj.min() < 1e-3
badc = has_c & ~col_ok; badj = has_c & ~jaw_ok
print(f"placed skin rows with a carried skin row at their place: {int(has_c.sum())}; of them NO carried row at that place holds the placed row's stored colour: {int(badc.sum())}; NO carried row there holds its jawOpen step (0.001 mm): {int(badj.sum())}")
def tell(name, bad, what):
    rows = isk_p[bad]; print(f"== {name}: {len(rows)} placed rows")
    if not len(rows): return
    print(f"   rest x {Pp[rows, 0].min():+.1f}..{Pp[rows, 0].max():+.1f}, y {Pp[rows, 1].min():+.1f}..{Pp[rows, 1].max():+.1f}, z {Pp[rows, 2].min():+.1f}..{Pp[rows, 2].max():+.1f} mm; row numbers {rows.min()}..{rows.max()}; placed stored colours: " + "; ".join(f"({', '.join(str(int(v)) for v in o)}) on {int((Cp[rows] == o).all(1).sum())}" for o in np.unique(Cp[rows], axis=0)))
    print(f"   by the fit's rule: kept {int(kept[rows].sum())}, NOT KEPT {int((~kept[rows]).sum())} (in no triangle {int((n_all[rows] == 0).sum())}; only in triangles with a row of the placed inside {int(((n_all[rows] > 0) & ~kept[rows]).sum())}); the parts of the other rows of their triangles: {sorted(set(pp[T[np.isin(T, rows).any(1)]].reshape(-1).tolist()))}")
    twin = 0; twin_match = 0; lines = []
    for i in np.nonzero(bad)[0]:
        r = isk_p[i]; others = isk_p[nb_p[i]]; others = others[others != r]; ko = others[kept[others]]; q = isk_c[nb_c[i]]; twin += len(ko) > 0
        m = any((np.abs(Cp[o] - Cc[q]).max(1) < 1).any() for o in ko) if what == "colour" else any((np.abs(Jp[o] - Jc[q]).max(1) < 1e-3).any() for o in ko); twin_match += bool(m)
        lines.append(f"      placed row {r} ({'kept' if kept[r] else 'not kept'}, {n_all[r]} triangles, {n_kept[r]} kept), colour ({', '.join(str(int(v)) for v in Cp[r])}), jawOpen step {np.linalg.norm(Jp[r]):.4f} mm; other placed skin rows at its place: " + (", ".join(f"{o} ({'kept' if kept[o] else 'not kept'}; ({', '.join(str(int(v)) for v in Cp[o])}); jawOpen {np.linalg.norm(Jp[o]):.4f})" for o in others) or "none") + "; carried rows there: " + ", ".join(f"{c} (({', '.join(str(int(v)) for v in Cc[c])}); jawOpen {np.linalg.norm(Jc[c]):.4f})" for c in q))
    print(f"   with another placed skin row at the same place that IS kept: {twin}; and that kept row holds the carried row's {what}: {twin_match} of {len(rows)}")
    for l in lines[:4]: print(l)
    if len(lines) > 4: print(f"      ... and {len(lines) - 4} more of the same form in the full list (not printed)")
tell("stored colour", badc, "colour"); tell("jawOpen", badj, "jawOpen")
# the other way: every carried skin row against the placed KEPT rows at its place
nb = cKDTree(Pp[isk_p[kept[isk_p]]]).query_ball_point(Pc[isk_c], 0.01); kp = isk_p[kept[isk_p]]; nc = 0; nj = 0; no = 0
for r, l in zip(isk_c, nb):
    if not l: no += 1; continue
    q = kp[l]; nc += np.abs(Cp[q] - Cc[r]).max(1).min() >= 1; nj += np.abs(Jp[q] - Jc[r]).max(1).min() >= 1e-3
print(f"== the other way: of the carried file's {len(isk_c)} skin rows, {no} have no KEPT placed skin row at their place; {int(nc)} have none there with their stored colour; {int(nj)} have none there with their jawOpen step. Kept placed skin rows {len(kp)} against carried skin rows {len(isk_c)}.")
