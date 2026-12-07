#!/usr/bin/env python3
"""split_points.py: points of a draw that share a place at rest (a seam of the skin is two or more points at one place), whether a file
keeps the sets that another file has, and whether a shape carries a set's points apart (reads only; numpy, glbio). A tool that moves
one point of a set and not the others, or by another length, opens a slit there.

    python3 split_points.py HEAD.glb [HEAD2.glb ..] [--before NAMED.glb] [--report r.json]

Per draw of each file:
    setsThatShareAPlace   the sets of two or more points within 0.0001 mm of one another in x, y and z at rest: their count
    splitSinceBefore      with --before (a file with the same points in the same rows): every set of that file whose points no longer
                          share a place in this one: the rows, the place, and how far apart they now stand (mm)
    inShapes              for every set, the greatest length by which any shape at weight 1 carries two of its points apart; the sets
                          carried apart by more than 0.01 mm are counted and the worst is said with its shape. A READING ONLY: a set may
                          be a seam or points laid on one another on purpose, and this does not tell them apart.
What it does not say: whether a slit shows on the page (that hangs on the view and the light), or how anything looks. It builds nothing.
"""
import json, sys, hashlib, numpy as np, glbio
av = sys.argv[1:]
def opt(k, d):
    if k in av:
        i = av.index(k); v = av[i + 1]; del av[i:i + 2]; return v
    return d
before = opt('--before', None); rep = opt('--report', None); out = {}
def sets_of(P):
    k = np.round(P / 1e-4).astype(np.int64); order = np.lexsort((k[:, 2], k[:, 1], k[:, 0])); sets = []; cur = [int(order[0])]
    for a, b in zip(order[:-1], order[1:]):
        if np.abs(P[a] - P[b]).max() <= 1e-4: cur.append(int(b)); continue
        if len(cur) > 1: sets.append(sorted(cur))
        cur = [int(b)]
    if len(cur) > 1: sets.append(sorted(cur))
    return sets
if before:
    Jb, Bb = glbio.load(before); PB = {m.get('name'): np.asarray(glbio.acc(Jb, Bb, m['primitives'][0]['attributes']['POSITION']), float) * 1000.0 for m in Jb['meshes']}; shaB = hashlib.sha256(open(before, 'rb').read()).hexdigest()
for p in av:
    J, B = glbio.load(p); row = dict(headSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), draws={})
    for m in J['meshes']:
        pr = m['primitives'][0]; P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000.0; nm = (m.get('extras') or {}).get('targetNames') or []
        sets = sets_of(P); split = None
        if before and m.get('name') in PB and len(PB[m.get('name')]) == len(P):
            split = []
            for g in sets_of(PB[m.get('name')]):
                d = float(np.linalg.norm(P[g].max(0) - P[g].min(0)))
                if d > 1e-3: split.append(dict(points=g, atMmBefore=[round(float(v), 3) for v in PB[m.get('name')][g[0]]], nowApartMm=round(d, 3)))
        worst = dict(apartMm=0.0); over = 0
        if sets and nm:
            big = np.zeros(len(sets))
            for k, name in enumerate(nm):
                D = np.asarray(glbio.acc(J, B, pr['targets'][k]['POSITION']), float) * 1000.0
                for i, s in enumerate(sets):
                    d = D[s]; g = float(np.linalg.norm(d.max(0) - d.min(0)))
                    if g > big[i]: big[i] = g
                    if g > worst['apartMm']: worst = dict(apartMm=round(g, 4), shape=name, points=s, atMm=[round(float(v), 2) for v in P[s[0]]])
            over = int((big > 0.01).sum())
        row['draws'][m.get('name')] = dict(points=int(len(P)), setsThatShareAPlace=len(sets), splitSinceBefore=split, inShapes=dict(shapes=len(nm), setsCarriedApartOver001Mm=over, worst=worst))
        print(p.split('/')[-1], m.get('name'), 'sets', len(sets), '| split since before', None if split is None else [(q['points'], q['nowApartMm']) for q in split], '| carried apart by a shape over 0.01 mm', over, 'worst', json.dumps(worst)[:150])
    out[p.split('/')[-1]] = row
if rep: json.dump(dict(tool='pipeline/heads/donnie/tripo/split_points.py', before=dict(file=before.split('/')[-1], sha256=shaB) if before else None, files=out), open(rep, 'w'), indent=1)
