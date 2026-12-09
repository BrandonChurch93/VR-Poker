#!/usr/bin/env python3
"""boxparts.py <lit still> <parts picture> <cell crop x0,y0,x1,y1> <label> <name=x0..x1,y0..y1[:dark|red|all]> ...: B4603 (A), B4553 (3):
a reader's place on a sheet (in the cell's own px, both ends counted) printed by part. For each named box: the px the reader's mask picks
(dark: Lum under 40; red: G/R under 0.42, S at least 0.66, Lum at least 40, as rq3 on m353; all: every px), and of those the count by part
with each part's mean Lum, read off the parts picture drawn through the same camera. No file is written; the print is the record."""
import sys, numpy as np
from PIL import Image
lit = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float); par = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(int)
x0, y0, x1, y1 = [int(v) for v in sys.argv[3].split(",")]; label = sys.argv[4]; lit = lit[y0:y1, x0:x1]; par = par[y0:y1, x0:x1]
NAMES = {"skin": (208, 191, 191), "upper row": (252, 13, 16), "lower row": (156, 221, 86), "tongue": (242, 219, 102), "gum": (252, 13, 252), "lining": (239, 219, 219)}
dist = np.stack([np.abs(par - np.array(c)).sum(2) for c in NAMES.values()], 0); best = dist.argmin(0); ok = dist.min(0) <= 45
masks = {k: ok & (best == i) for i, k in enumerate(NAMES)}; masks["other (the pick, lit meshes without parts, mixed edge px)"] = ~ok
Lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]; mx = lit.max(2); mn = lit.min(2); S = (mx - mn) / np.maximum(mx, 1)
pick = {"dark": Lum < 40, "red": (lit[..., 1] / np.maximum(lit[..., 0], 1) < 0.42) & (S >= 0.66) & (Lum >= 40), "all": np.ones(Lum.shape, bool)}
for spec in sys.argv[5:]:
    name, rest = spec.split("="); box, _, kind = rest.partition(":"); kind = kind or "all"
    xs, ys = box.split(","); xa, xb = [int(v) for v in xs.split("..")]; ya, yb = [int(v) for v in ys.split("..")]
    sel = np.zeros(Lum.shape, bool); sel[ya:yb + 1, xa:xb + 1] = True; sel &= pick[kind]; n = int(sel.sum())
    s = "; ".join(f"{k} {int((m & sel).sum())} px mean Lum {Lum[m & sel].mean():.0f}" for k, m in masks.items() if (m & sel).any())
    print(f"{label}, {name}, box x {xa}..{xb}, y {ya}..{yb}, {kind} px {n} of {(xb - xa + 1) * (yb - ya + 1)}: {s}")
