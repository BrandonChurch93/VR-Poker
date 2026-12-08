#!/usr/bin/env python3
"""skinloop.py <head.glb> ... : B3961 (3), a reckoning before the row: the lips' line read from the skin's own lip loop. The skin's open edges (an edge one skin
triangle alone holds, points that share a rest place taken as one), joined into loops; the loop(s) that hold an edge whose two ends are also rest places of points
of the mouth's piece. Prints the loop's edge count beside the sewn rim's (the piece's edges whose two ends lie at rest on skin points)."""
import sys, numpy as np, collections
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); sys.dont_write_bytecode = True
import glbio
for f in sys.argv[1:]:
    g, b = glbio.load(f); D = glbio.read_draw(g, b, 'head'); R = D['attrs']['POSITION']; I = D['idx'].reshape(-1, 3); part = D['attrs']['_PART'].reshape(-1).round().astype(int)
    key = [R[i].tobytes() for i in range(len(R))]; ids = {}; w = np.array([ids.setdefault(k, len(ids)) for k in key])
    skinpl = {w[i] for i in np.where(part == 0)[0]}; piecepl = {w[i] for i in np.where(part != 0)[0]}
    cnt = collections.Counter()
    for t in I[(part[I] == 0).all(1)]:
        for a, c in ((0, 1), (1, 2), (2, 0)): cnt[(min(w[t[a]], w[t[c]]), max(w[t[a]], w[t[c]]))] += 1
    openE = [e for e, n in cnt.items() if n == 1]; adj = collections.defaultdict(list)
    for a, c in openE: adj[a].append(c); adj[c].append(a)
    comp = {}; 
    for s in adj:
        if s in comp: continue
        st = [s]; comp[s] = s
        while st:
            v = st.pop()
            for u in adj[v]:
                if u not in comp: comp[u] = s; st.append(u)
    sewn = [e for e in openE if e[0] in piecepl and e[1] in piecepl]; keep = {comp[e[0]] for e in sewn}; loop = [e for e in openE if comp[e[0]] in keep]
    rim = set()
    for t in I[(part[I] != 0).all(1)]:
        for a, c in ((0, 1), (1, 2), (2, 0)):
            if w[t[a]] in skinpl and w[t[c]] in skinpl: rim.add((min(w[t[a]], w[t[c]]), max(w[t[a]], w[t[c]])))
    sizes = collections.Counter(comp[e[0]] for e in openE)
    print(f"{f}: skin open edges {len(openE)} in {len(sizes)} loops of {sorted(sizes.values(), reverse=True)[:8]}; sewn among them {len(sewn)}; the lip loop(s) {len(keep)} with {len(loop)} edges; the sewn rim {len(rim)} edges, of them in the loop {len(rim & set(loop))}, not open skin edges {len(rim - set(openE))}")
