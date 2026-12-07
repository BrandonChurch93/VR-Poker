#!/usr/bin/env python3
"""rimline.py <trace json of the probe's own draw> <its png> <first piece row> <first piece point>: B2364 (4). The px drawn green in the probe's still: how many
are whole green and how many a mix (the probe's green alone reads g 221 at the median where the piece is left out, pieceout.py; a px with one, two or three of
four samples green reads less), and where they lie: each px's distance in px to the nearest edge of (a) the shell's rim (edges of the probe held by one
triangle), (b) the piece's open edges (held by one triangle among the piece's rows: the lip's loop), (c) the lip's edge of the skin (edges of the skin's rows
held by one skin triangle), (d) any edge of the piece's rows. Depth is not used: the distances are in the picture."""
import sys, json, numpy as np, collections
from PIL import Image
T = json.load(open(sys.argv[1])); first = int(sys.argv[3]); fp = int(sys.argv[4])
a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
H = np.array(T['xy']).reshape(-1, 6)[:, :2]; F = np.array(T['index']).reshape(-1, 3)
pr = T['other']['probe']; w = len(pr['xy']) // (max(pr['index']) + 1); Q = np.array(pr['xy']).reshape(-1, w)[:, :2]; Fq = np.array(pr['index']).reshape(-1, 3)
def weld(V):
    key = {}; ids = np.zeros(len(V), int)
    for i, p in enumerate(np.round(V, 4)): ids[i] = key.setdefault(tuple(p), i)
    return ids
def edges(Fx, ids, one=True):
    c = collections.Counter(); keep = {}
    for t in Fx:
        for i in range(3):
            u, v = int(t[i]), int(t[(i + 1) % 3]); k = tuple(sorted((int(ids[u]), int(ids[v]))))
            if k[0] != k[1]: c[k] += 1; keep[k] = (u, v)
    return [keep[k] for k, n in c.items() if (n == 1 if one else True)]
def dist(P, V, E):
    if not E: return np.full(len(P), np.nan)
    A = V[[e[0] for e in E]]; B = V[[e[1] for e in E]]; out = []
    for p in P:
        ab = B - A; t = np.clip(((p - A) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-12), 0, 1); out.append(float(np.linalg.norm(A + ab * t[:, None] - p, axis=1).min()))
    return np.array(out)
ys, xs = np.nonzero(g); P = np.stack([xs + 0.5, ys + 0.5], 1); gv = a[ys, xs, 1]
whole = int((gv >= 215).sum()); print(f"RIMLINE green px {len(P)}: whole green (g 215 or more) {whole}, a mix {len(P) - whole}; g least {gv.min()}, median {int(np.median(gv))}, greatest {gv.max()}; by g: {dict(sorted(collections.Counter((gv // 16 * 16).tolist()).items()))}")
idH = weld(np.array(T['xy']).reshape(-1, 6)[:, 3:6]); idQ = np.arange(len(Q)) if w < 6 else weld(np.array(pr['xy']).reshape(-1, w)[:, 3:6])
if w < 6: idQ = weld(np.array(pr['xy']).reshape(-1, w)[:, :3])
E_rim = edges(Fq, idQ); E_open = edges(F[first:], idH); E_skin = edges(F[:first], idH); E_all = edges(F[first:], idH, one=False)
print(f"edges: the shell's rim {len(E_rim)}, the piece's open edges {len(E_open)}, the skin's open edges {len(E_skin)}, all edges of the piece {len(E_all)}")
for nm, V, E in (("the shell's rim", Q, E_rim), ("the piece's open edges (the lip's loop)", H, E_open), ("the skin's open edges", H, E_skin), ("any edge of the piece's rows", H, E_all)):
    d = dist(P, V, E)
    if np.isnan(d).all(): print(f"  to {nm}: no such edge"); continue
    print(f"  to {nm}: least {d.min():.1f} px, median {np.median(d):.1f}, greatest {d.max():.1f}; within 1 px {int((d <= 1).sum())}, within 2 px {int((d <= 2).sum())}, within 5 px {int((d <= 5).sum())} of {len(P)}")
