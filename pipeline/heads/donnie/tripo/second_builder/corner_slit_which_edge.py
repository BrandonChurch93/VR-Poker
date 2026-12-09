#!/usr/bin/env python3
"""corner_slit_which_edge.py: a READER on a fitted head file's own points (B4435: for the slit, which lip's edge opens it). It
reads the same loop as corner_slit_by_points.py (the skin's edge the mouth's piece hangs on, cut at its two ends in x into an upper
and a lower chain) and says, at each face and at each distance inside a corner (along x), how far each chain's edge stands from
the corner point's own height: the upper edge's y less the corner's y, and the corner's y less the lower edge's y (each by a
straight line between the chain's two points on either side of that x). Their sum is corner_slit_by_points.py's opening. Beside
each, the change from rest: that is how much of the slit each lip's edge opens at that face. It draws nothing, changes no file
and judges nothing; it reads the loop, not the picture.

    python3 -B second_builder/corner_slit_which_edge.py --head TIER=FITTED.glb --face NAME='{"shape":w,..}' ... [--says "..."] --out r.json

Picture right is his left (+x), picture left his right (-x), as from the seat. mm, the head's frame."""
import argparse, collections, hashlib, json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
IN = (0.5, 1, 1.5, 2)
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--face', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', here) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
faces = {f.split('=', 1)[0]: json.loads(f.split('=', 1)[1]) for f in a.face}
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
    up, lo = sorted(chains, key=lambda c: -np.mean([rest[rep[v], 1] for v in c])); T = {}
    def at(face):
        P = rest.copy()
        for k, w in face.items():
            if k not in T: T[k] = glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float) * 1000
            P = P + w * T[k]
        U = np.array([P[rep[v]] for v in up]); L = np.array([P[rep[v]] for v in lo]); uu = U[np.argsort(U[:, 0])]; ll = L[np.argsort(L[:, 0])]; out = {}
        for side, c, sg in (('pictureRight', P[rep[cR]], -1.0), ('pictureLeft', P[rep[cL]], 1.0)):
            out[side] = {str(d): (float(np.interp(c[0] + sg * d, uu[:, 0], uu[:, 1]) - c[1]), float(c[1] - np.interp(c[0] + sg * d, ll[:, 0], ll[:, 1]))) for d in IN}
        return out
    r0 = at({}); res = {}
    for n, f in faces.items():
        r = at(f); res[n] = {side: {d: dict(upperEdgeOverTheCornerMm=round(r[side][d][0], 2), cornerOverTheLowerEdgeMm=round(r[side][d][1], 2), openMm=round(r[side][d][0] + r[side][d][1], 2),
                                         upperEdgesChangeFromRestMm=round(r[side][d][0] - r0[side][d][0], 2), lowerEdgesChangeFromRestMm=round(r[side][d][1] - r0[side][d][1], 2)) for d in r[side]} for side in r}
    return dict(file=os.path.basename(glb), sha256=sha(glb), loopPoints=len(loop), faces=res)
rep_ = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_slit_which_edge.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n    python3')[0], faces=faces, mmInsideTheCorner=list(IN),
            checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])), tiers={h.split('=', 1)[0]: read(h.split('=', 1)[1]) for h in a.head})
json.dump(rep_, open(a.out, 'w'), indent=1)
for t, v in rep_['tiers'].items():
    for n, f in v['faces'].items():
        for side in f: print(t, v['sha256'][:8], n, side, 'upper edge change from rest', [f[side][str(d)]['upperEdgesChangeFromRestMm'] for d in IN], 'lower', [f[side][str(d)]['lowerEdgesChangeFromRestMm'] for d in IN], 'open', [f[side][str(d)]['openMm'] for d in IN])
