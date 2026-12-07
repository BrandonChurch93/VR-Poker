#!/usr/bin/env python3
"""pxedges.py <trace json of trace.mjs> <baked glb> "x,y;x,y" [px]: for each px named, the edges of the head's draw that pass within
[px] (default 1.0) of its middle in the picture, with how many triangles hold each edge by its two indices (1: an open edge of the
index list), which parts they are, which way they face, and for an open edge whether twin points (other indices at the same drawn
place within 0.01 mm) carry a triangle on its other side, or the edge's ends lie on another triangle's edge (a T). Run in pipeline/mouth."""
import sys, json
import numpy as np
sys.path.insert(0, ".")
import glbio  # noqa: E402
from collections import defaultdict

tj, glb, what = sys.argv[1:4]; lim = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
T = json.load(open(tj)); xy = np.array(T["xy"]).reshape(-1, 6); F = np.array(T["index"]).reshape(-1, 3)
g, b = glbio.load(glb); d = glbio.read_draw(g, b, "head"); part = np.round(d["attrs"]["_PART"][:, 0]).astype(int)
S = xy[:, :2]; Wd = xy[:, 3:6]
A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
edges = defaultdict(list)
for r, t in enumerate(F):
    for i in range(3):
        a_, b_ = int(t[i]), int(t[(i + 1) % 3]); edges[(min(a_, b_), max(a_, b_))].append(r)
from scipy.spatial import cKDTree
tree = cKDTree(Wd)
for p in what.split(";"):
    x, y = [int(v) for v in p.split(",")]; q = np.array([x + 0.5, y + 0.5]); print("px", (x, y))
    for (a_, b_), rows in edges.items():
        pa, pb = S[a_], S[b_]; ab = pb - pa; L2 = float(ab @ ab)
        if L2 == 0: continue
        t = float(np.clip((q - pa) @ ab / L2, 0, 1)); dist = float(np.linalg.norm(pa + t * ab - q))
        if dist > lim: continue
        tw = lambda i: [int(j) for j in tree.query_ball_point(Wd[i], 1e-5) if j != i]
        print(f"  edge {a_}-{b_} at {dist:.2f} px, held by {len(rows)}:", [(r, 'front' if area[r] < 0 else 'back', 'part %d' % part[F[r]].max()) for r in rows],
              (f"twins of {a_}: {tw(a_)}, of {b_}: {tw(b_)}" if len(rows) == 1 else ""))
