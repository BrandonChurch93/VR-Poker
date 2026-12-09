#!/usr/bin/env python3
"""hairline.py <label=head glb> ...: hairline cracks in the SKIN (part 0) above the upper lip's edge (|x| under 12 mm, y -112 to -92 mm, z over 50 mm), read
from the files, no draw: places held by more than one skin point (twins); twins whose rest bytes differ; twins holding other bytes in some shape's delta
(they would part by a hair when the shape is on); skin points lying on a skin edge they are no end of (within 0.002 mm: a T joint)."""
import sys, json, struct, numpy as np
from collections import defaultdict
exec(open(__file__.replace('samples/hairline.py', 'vre/fitmove.py')).read().split("a, b = head(")[0].split('"""', 2)[2])
for arg in sys.argv[1:]:
    nm, p = arg.split('=', 1); g, raw = load(p); m = next(m for m in g['meshes'] if 'jawOpen' in (m.get('extras') or {}).get('targetNames', [])); pr = m['primitives'][0]; A = pr['attributes']
    P32 = acc(g, raw, A['POSITION']); P = P32.astype(float) * 1000; part = acc(g, raw, A['_PART']).ravel().round().astype(int)
    F = acc(g, raw, pr['indices']).ravel().astype(int).reshape(-1, 3); names = m['extras']['targetNames']; T32 = [acc(g, raw, t['POSITION']) for t in pr['targets']]
    skinF = F[(part[F] == 0).all(axis=1)]; used = np.zeros(len(P), bool); used[skinF.ravel()] = True
    band = (np.abs(P[:, 0]) < 12) & (P[:, 1] > -112) & (P[:, 1] < -92) & (P[:, 2] > 50) & (part == 0) & used; idx = np.nonzero(band)[0]
    tw = defaultdict(list); [tw[tuple(np.round(P[i] * 1000).astype(int))].append(i) for i in idx]
    nb = bit = restbit = 0; worst = (0, '', None)
    for k, v in tw.items():
        if len(v) < 2: continue
        nb += 1; restbit += any(P32[v[0]].tobytes() != P32[j].tobytes() for j in v[1:])
        dif = [(float(np.abs(T32[s][v[0]].astype(float) - T32[s][j]).max()) * 1000, names[s]) for s in range(len(T32)) for j in v[1:] if T32[s][v[0]].tobytes() != T32[s][j].tobytes()]
        if dif: bit += 1; w = max(dif); worst = max(worst, (w[0], w[1], [round(float(x), 2) for x in P[v[0]]]))
    E = set()
    for t in skinF:
        if band[t].any():
            for a_, b_ in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E.add((min(a_, b_), max(a_, b_)))
    E = np.array(sorted(E)); tj = []
    for i in idx:
        a = P[E[:, 0]]; ab = P[E[:, 1]] - a; t = ((P[i] - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-12); d = np.linalg.norm(P[i] - (a + t[:, None] * ab), axis=1)
        ok = (t > 0.01) & (t < 0.99) & (d < 0.002) & (np.linalg.norm(P[i] - a, axis=1) > 0.01) & (np.linalg.norm(P[i] - P[E[:, 1]], axis=1) > 0.01)
        tj += [(int(i), [int(e[0]), int(e[1])]) for e in E[ok]]
    print(f"{nm}: skin points {len(idx)} at {len(tw)} places; places with twins {nb}; twins whose rest bytes differ {restbit}; places whose twins hold other bytes in some shape's delta {bit}" + (f", greatest {worst[0]:.5f} mm in {worst[1]} at {worst[2]}" if bit else '') + f"; T joints: {len(tj)} {tj[:6]}")
