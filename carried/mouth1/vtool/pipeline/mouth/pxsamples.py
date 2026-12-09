#!/usr/bin/env python3
"""pxsamples.py <trace json of trace.mjs> <baked glb> "x,y;x,y": for each px named, at a fine grid of places inside the px (8 by 8),
the nearest DRAWN triangle (facing the eye; the head's material is one-sided) of the head's draw; says how many of the 64 places
each row takes and its part. A row of the piece that takes a few places of a px whose middle is skin is a thin triangle standing
in front of the skin there (it is drawn in the samples it covers). Run in pipeline/mouth."""
import sys, json
import numpy as np
sys.path.insert(0, ".")
import glbio  # noqa: E402
from collections import Counter

tj, glb, what = sys.argv[1:4]
T = json.load(open(tj)); xy = np.array(T["xy"]).reshape(-1, 6); F = np.array(T["index"]).reshape(-1, 3)
g, b = glbio.load(glb); d = glbio.read_draw(g, b, "head"); part = np.round(d["attrs"]["_PART"][:, 0]).astype(int)
S = xy[:, :2]; Z = xy[:, 2]
A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
front = area < 0; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
for p in what.split(";"):
    x, y = [int(v) for v in p.split(",")]
    near = np.nonzero(front & (lo[:, 0] <= x + 1) & (hi[:, 0] >= x) & (lo[:, 1] <= y + 1) & (hi[:, 1] >= y))[0]
    got = Counter(); second = {}
    for i in range(8):
        for j in range(8):
            q = np.array([x + (i + 0.5) / 8, y + (j + 0.5) / 8]); a_, b_, c_ = A[near], B[near], C[near]; ar = area[near]
            w0 = ((b_[:, 0] - q[0]) * (c_[:, 1] - q[1]) - (b_[:, 1] - q[1]) * (c_[:, 0] - q[0])) / ar
            w1 = ((c_[:, 0] - q[0]) * (a_[:, 1] - q[1]) - (c_[:, 1] - q[1]) * (a_[:, 0] - q[0])) / ar
            w2 = 1 - w0 - w1; ok = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); t = near[ok]
            if not len(t): got[None] += 1; continue
            z = w0[ok] * Z[F[t, 0]] + w1[ok] * Z[F[t, 1]] + w2[ok] * Z[F[t, 2]]; o = np.argsort(z); r = int(t[o[0]]); got[r] += 1
            if len(o) > 1: second[r] = (int(t[o[1]]), round(float(z[o[1]] - z[o[0]]), 6))
    print("px", (x, y), [(r, "nothing drawn" if r is None else f"part {part[F[r]].max()} {F[r].tolist()}", n, "" if r is None or r not in second else f"next row {second[r][0]} part {part[F[second[r][0]]].max()} ndc +{second[r][1]}") for r, n in got.most_common()])
