#!/usr/bin/env python3
"""gap_at_one_rest_place.py: vertices of the head draw that stand on one place at rest and are carried apart by a shape (reads only).

    python3 -B gap_at_one_rest_place.py HEAD.glb [HEAD2.glb ..] [--shape jawOpen] [--over 0.01] [--out r.json]

A set is two or more vertices within 0.0001 mm of one another in x, y and z at rest (split_points.py's rule). For the shape named, at
weight 1, a set's gap is the length between the corners of the box round its vertices' moves (split_points.py's measure), in mm.
Said: every set whose gap is over --over mm, largest first: its vertices, its rest place (mm, the file's frame), its gap, each vertex's
move and the number of triangles each vertex belongs to, and of those how many own texels (the skin; HEAD.json's
fit.linings.trianglesThatOwnTexels, or all when the json does not say).
WHY (B3357, B3388): a set of which one vertex is the skin's and one a lining row's, carried apart at jawOpen, opens a gap through
which the eye sees past the mouth's inside (vertex 3167 over vertex 486 let the body show on the join's two neck rows).
What it does not say: whether a gap shows on the page (that hangs on the view), or how anything looks. It builds nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('glb', nargs='+'); ap.add_argument('--shape', default='jawOpen'); ap.add_argument('--over', type=float, default=0.01); ap.add_argument('--out'); a = ap.parse_args()
files = {}
for glb in a.glb:
    J, B = glbio.load(glb); nd = next(n for n in J['nodes'] if n.get('name') == 'head'); m = J['meshes'][nd['mesh']]; pr = m['primitives'][0]
    names = (m.get('extras') or {}).get('targetNames') or (pr.get('extras') or {}).get('targetNames')
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); s = 1000.0 if np.abs(P).max() < 1 else 1.0; P = P * s
    D = np.asarray(glbio.acc(J, B, pr['targets'][names.index(a.shape)]['POSITION']), float) * s
    T = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3)
    own = np.ones(len(T), bool); js = glb[:-4] + '.json'
    if os.path.exists(js):
        o = (json.load(open(js)).get('fit') or {}).get('linings', {}).get('trianglesThatOwnTexels')
        if isinstance(o, int): own = np.arange(len(T)) < o
    tri = np.bincount(T.ravel(), minlength=len(P)); skin = np.bincount(T[own].ravel(), minlength=len(P))
    k = np.round(P / 1e-4).astype(np.int64); order = np.lexsort((k[:, 2], k[:, 1], k[:, 0])); sets = []; cur = [int(order[0])]
    for x, y in zip(order[:-1], order[1:]):
        if np.abs(P[x] - P[y]).max() <= 1e-4: cur.append(int(y)); continue
        if len(cur) > 1: sets.append(sorted(cur))
        cur = [int(y)]
    if len(cur) > 1: sets.append(sorted(cur))
    rows = []
    for g in sets:
        d = D[g]; gap = float(np.linalg.norm(d.max(0) - d.min(0)))
        if gap > a.over: rows.append(dict(vertices=g, restMm=[round(float(v), 2) for v in P[g[0]]], gapMm=round(gap, 3), movesMm=[[round(float(v), 2) for v in D[q]] for q in g], triangles=[int(tri[q]) for q in g], trianglesThatOwnTexels=[int(skin[q]) for q in g]))
    rows.sort(key=lambda r: -r['gapMm'])
    files[os.path.basename(glb)] = dict(headSha256=hashlib.sha256(open(glb, 'rb').read()).hexdigest(), draw='head', setsThatShareAPlaceAtRest=len(sets), setsOver=len(rows), largestGapMm=rows[0]['gapMm'] if rows else 0.0, sets=rows)
    print(os.path.basename(glb), files[os.path.basename(glb)]['headSha256'][:8], a.shape, 'sets', len(sets), 'over', a.over, 'mm:', len(rows), '| largest', files[os.path.basename(glb)]['largestGapMm'], 'mm |', '; '.join('%s %.2f mm' % (r['vertices'] if len(r['vertices']) < 4 else '%d vertices' % len(r['vertices']), r['gapMm']) for r in rows[:4]))
if a.out: json.dump(dict(tool='pipeline/heads/donnie/tripo/gap_at_one_rest_place.py', shape=a.shape, overMm=a.over, files=files), open(a.out, 'w'), indent=1)
