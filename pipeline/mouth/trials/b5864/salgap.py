#!/usr/bin/env python3
"""salgap.py (B5864 (4), after salfit.out): salfit.py found 0 triangles of the piece holding a head row (the piece's loop rows are its own), so "which of my
rows read them" is read here by place: for the head rows that differ between the carried file and the tip's, the nearest piece row at rest; and for each pair
standing under 0.001 mm apart at rest (a loop row of the piece on its head row), how far the two stand apart at weight 1 of each differing shape, in the
carried file and in the tip's. A read by files alone, the same six copies; writes nothing."""
import numpy as np
from scipy.spatial import cKDTree
src = open(__file__.replace("salgap.py", "salfit.py")).read(); n = {}; exec(src[:src.index('for tier in ("film", "rough"):')], n); load = n["load"]; EPS = 1e-3
for tier in ("film", "rough"):
    print(f"==== {tier}"); C, T = load(f"car.{tier}.glb"), load(f"tip.sal-head.{tier}.glb"); first = C["first"]; names = C["names"]
    dS = np.stack([np.linalg.norm(C["S"][i] - T["S"][i], axis=1) for i in range(len(names))]); rows = np.where((dS.max(0) > EPS) & (np.arange(len(C["P"])) < first))[0]
    d, j = cKDTree(C["P"][first:]).query(C["P"][rows]); pr = first + j
    print(f"   differing head rows {len(rows)} (rows {rows.min()}..{rows.max()}): the nearest piece row at rest {d.min():.2f} to {d.max():.2f} mm, middle {np.median(d):.2f}; under 0.001 mm {int((d < EPS).sum())}, under 1 mm {int((d < 1).sum())}, under 2 mm {int((d < 2).sum())}, under 5 mm {int((d < 5).sum())}, under 10 mm {int((d < 10).sum())}")
    on = d < EPS
    for i, s in enumerate(names):
        m = dS[i][rows] > EPS
        if not m.any(): continue
        gc = np.linalg.norm(C["S"][i][rows] - C["S"][i][pr], axis=1); gt = np.linalg.norm(T["S"][i][rows] - T["S"][i][pr], axis=1); k = m & on
        print(f"   {s}: differing head rows {int(m.sum())}; the head's step there: carried {np.linalg.norm(C['S'][i][rows[m]], axis=1).max():.3f} mm greatest, the tip's {np.linalg.norm(T['S'][i][rows[m]], axis=1).max():.3f}; nearest piece row at rest {d[m].min():.2f} to {d[m].max():.2f} mm")
        if k.any(): print(f"      of them with a piece row on them at rest {int(k.sum())} (piece rows {sorted(int(x) for x in pr[k])[:12]}{' ...' if k.sum() > 12 else ''}): apart at weight 1: carried {gc[k].min():.3f} to {gc[k].max():.3f} mm, the tip's {gt[k].min():.3f} to {gt[k].max():.3f} mm; pairs over 0.001 mm apart: carried {int((gc[k] > EPS).sum())}, the tip's {int((gt[k] > EPS).sum())}")
        else: print("      none of them has a piece row on it at rest")
        g = int(np.argmax(np.where(m, dS[i][rows], -1))); print(f"      the greatest: head row {int(rows[g])} ({dS[i][rows[g]]:.3f} mm between the files): its step carried {np.round(C['S'][i][rows[g]], 2).tolist()}, the tip's {np.round(T['S'][i][rows[g]], 2).tolist()} mm; nearest piece row {int(pr[g])} at {d[g]:.2f} mm, whose step is {np.round(T['S'][i][pr[g]], 2).tolist()} mm in both files: {bool(np.abs(C['S'][i][pr[g]] - T['S'][i][pr[g]]).max() < EPS)}")
print("salgap.py: a read alone; nothing built, fitted, drawn or changed")
