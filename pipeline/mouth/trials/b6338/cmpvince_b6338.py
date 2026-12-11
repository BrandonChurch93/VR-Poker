#!/usr/bin/env python3
"""cmpvince_b6338.py <head A.glb> <head B.glb> (B6338 (5), read V; WORDS_b6338_5.md pushed first). By files, no draw, nothing written.
For the node "head" of each: sha256, bytes, rows, triangles, rows a part (_PART), whether the triangles are the same, the greatest distance
between the two files' POSITION over the mouth's rows (parts 1 to 5) and over the others, the shapes' names, the greatest distance of each
shape's step over the mouth's rows, and triangle 43156's three rows in each. Units: the file's own, and mm at the game's head scale 1.55 if
the file's unit is a metre (STATED; the scale is not read here)."""
import hashlib, sys
import numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
R = []
for p in sys.argv[1:3]:
    raw = open(p, 'rb').read(); g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head'); part = np.round(d['attrs']['_PART'][:, 0]).astype(int)
    P = d['attrs']['POSITION']; print(f"{p}: sha256 {hashlib.sha256(raw).hexdigest()[:16]}, {len(raw)} B; rows {len(P)}, triangles {len(d['idx'])}, rows a part {dict(zip(*[x.tolist() for x in np.unique(part, return_counts=True)]))}, shapes {len(d['names'])}, box {P.min(0).round(4).tolist()} to {P.max(0).round(4).tolist()}")
    R.append((d, part, P))
(a, pa, A), (c, pc, C) = R
same_rows = len(A) == len(C); same_tri = a['idx'].shape == c['idx'].shape and bool(np.array_equal(a['idx'], c['idx'])); same_part = same_rows and bool(np.array_equal(pa, pc))
print(f"rows the same count: {same_rows}; _PART the same on every row: {same_part}; the triangles the same: {same_tri}; the shapes' names the same: {a['names'] == c['names']} ({len(set(a['names']) ^ set(c['names']))} names in one alone: {sorted(set(a['names']) ^ set(c['names']))[:8]})")
if same_rows and same_part:
    m = pa > 0; dist = np.linalg.norm(A - C, axis=1)
    print(f"POSITION at rest, the greatest distance: the mouth's rows (parts 1 to 5, {int(m.sum())}) {dist[m].max():.7f}; the other rows ({int((~m).sum())}) {dist[~m].max():.7f}; rows over 1e-6 apart: mouth {int((dist[m] > 1e-6).sum())}, others {int((dist[~m] > 1e-6).sum())}")
    for k in range(1, 6): print(f"   part {k}: rows {int((pa == k).sum())}, greatest {dist[pa == k].max():.7f}, rows over 1e-6 apart {int((dist[pa == k] > 1e-6).sum())}")
    worst = []
    for n in a['names']:
        if n not in c['names']: continue
        da = a['targets'][a['names'].index(n)]; dc = c['targets'][c['names'].index(n)]; e = np.linalg.norm(da - dc, axis=1)
        worst.append((float(e[m].max()), float(e[~m].max()), n))
    worst.sort(reverse=True); print(f"the shapes' steps, greatest distance on the mouth's rows, the 6 greatest of {len(worst)}: {[(n, round(x, 7), 'others ' + str(round(o, 7))) for x, o, n in worst[:6]]}; shapes over 1e-6 on the mouth's rows: {sum(1 for x, o, n in worst if x > 1e-6)}")
else:
    for k in range(0, 6):
        ba = A[pa == k]; bc = C[pc == k]
        print(f"   part {k}: rows {len(ba)} and {len(bc)}; box A {ba.min(0).round(4).tolist() if len(ba) else None} to {ba.max(0).round(4).tolist() if len(ba) else None}; box B {bc.min(0).round(4).tolist() if len(bc) else None} to {bc.max(0).round(4).tolist() if len(bc) else None}")
for tag, d, part, P in (('A', a, pa, A), ('B', c, pc, C)):
    if len(d['idx']) > 43156: t = d['idx'][43156]; print(f"triangle 43156 of {tag}: rows {t.tolist()}, parts {part[t].tolist()}, places {P[t].round(5).tolist()}")
    else: print(f"triangle 43156 of {tag}: no such triangle ({len(d['idx'])})")
