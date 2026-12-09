#!/usr/bin/env python3
"""loop_at_the_corners_beside.py: a READER on fitted head files' own points (B4467 (2): rough's rest loop beside film's at both
corners, which points, how far apart). The loop is the skin's edge the mouth's piece hangs on (the one corner_slit_by_points.py
reads), cut at its two ends in x into an upper and a lower chain. For each head, at one face (none = rest) and at each corner it
prints the corner's point and place, the chain points within --reach mm of the corner along x (number, place in mm in the head's
frame), and at each --inside distance each chain's height (a straight line between the chain's two points on either side) and the
opening (upper less lower). With --face it also prints what the face adds to the rest's opening. It draws nothing, changes no file
and judges nothing.

    python3 -B second_builder/loop_at_the_corners_beside.py --head NAME=FITTED.glb ... [--face '{"shape":w}'] [--inside 0.5 ...]
        [--reach 4] [--says "..."] --out r.json"""
import argparse, collections, hashlib, json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--face', default='{}'); ap.add_argument('--inside', type=float, action='append')
ap.add_argument('--reach', type=float, default=4.0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', here) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
face = json.loads(a.face); ins = a.inside or [0.5, 1.0, 1.5, 2.0]
def read(glb):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]; rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000; names = m['extras']['targetNames']
    part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int); F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3)
    key = lambda p: tuple(np.round(p * 100).astype(int)); ids = {}; vid = np.array([ids.setdefault(key(p), len(ids)) for p in rest]); rep = {}
    for i, v in enumerate(vid): rep.setdefault(int(v), i)
    piece = set(int(v) for v in vid[part > 0]); cnt = collections.Counter()
    for tri in F[(part[F] == 0).all(1)]:
        t = vid[tri]
        for i in range(3):
            e = tuple(sorted((int(t[i]), int(t[(i + 1) % 3]))))
            if e[0] != e[1]: cnt[e] += 1
    adj = collections.defaultdict(list)
    for (x, y), c in cnt.items():
        if c == 1 and x in piece and y in piece: adj[x].append(y); adj[y].append(x)
    assert adj and all(len(v) == 2 for v in adj.values()), 'the skin edge on the piece is not one plain loop'
    loop = sorted(adj); cR = max(loop, key=lambda v: rest[rep[v], 0]); cL = min(loop, key=lambda v: rest[rep[v], 0]); chains = []
    for start in adj[cR]:
        ch = [cR, start]
        while ch[-1] != cL: ch.append([v for v in adj[ch[-1]] if v != ch[-2]][0])
        chains.append(ch)
    up, lo = sorted(chains, key=lambda c: -np.mean([rest[rep[v], 1] for v in c])); P = rest.copy()
    for k, w in face.items(): P = P + w * glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float) * 1000
    out = dict(file=os.path.basename(glb), sha256=sha(glb), loopPoints=len(loop))
    for side, c, sg in (('pictureRight', cR, -1.0), ('pictureLeft', cL, 1.0)):
        o = dict(cornersPoint=int(rep[c]), cornerAtRestMm=rest[rep[c]].round(2).tolist(), cornerAtTheFaceMm=P[rep[c]].round(2).tolist(), atMmInside=[])
        def at(Q, x, ch):
            idx = sorted((rep[v] for v in ch), key=lambda i: Q[i, 0]); xs = np.array([Q[i, 0] for i in idx]); return float(np.interp(x, xs, [Q[i, 1] for i in idx]))
        for nm, ch in (('upperEdgePoints', up), ('lowerEdgePoints', lo)):
            o[nm] = [dict(point=int(rep[v]), mmInsideAlongX=round(float(abs(P[rep[v], 0] - P[rep[c], 0])), 2), atRestMm=rest[rep[v]].round(2).tolist(), atTheFaceMm=P[rep[v]].round(2).tolist()) for v in ch if v != c and abs(P[rep[v], 0] - P[rep[c], 0]) <= a.reach]
            o[nm].sort(key=lambda d: d['mmInsideAlongX'])
        for d_ in ins:
            x = P[rep[c], 0] + sg * d_; xr = rest[rep[c], 0] + sg * d_; u, l = at(P, x, up), at(P, x, lo); ur, lr = at(rest, xr, up), at(rest, xr, lo)
            o['atMmInside'].append(dict(mmInside=d_, upperHeightMm=round(u, 2), lowerHeightMm=round(l, 2), openMm=round(u - l, 2), openAtRestMm=round(ur - lr, 2), theFaceAddsMm=round((u - l) - (ur - lr), 2)))
        out[side] = o
    return out
rep_ = dict(tool='pipeline/heads/donnie/tripo/second_builder/loop_at_the_corners_beside.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n    python3')[0], face=face, mmInside=ins, reachMm=a.reach,
            checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])), heads={h.split('=', 1)[0]: read(h.split('=', 1)[1]) for h in a.head})
json.dump(rep_, open(a.out, 'w'), indent=1)
for n, v in rep_['heads'].items():
    for s in ('pictureRight', 'pictureLeft'):
        o = v[s]; print(n, v['sha256'][:8], s, 'corner', o['cornersPoint'], o['cornerAtTheFaceMm'], 'points within reach: upper', len(o['upperEdgePoints']), 'lower', len(o['lowerEdgePoints']), 'open', [r['openMm'] for r in o['atMmInside']], 'at rest', [r['openAtRestMm'] for r in o['atMmInside']], 'the face adds', [r['theFaceAddsMm'] for r in o['atMmInside']])
