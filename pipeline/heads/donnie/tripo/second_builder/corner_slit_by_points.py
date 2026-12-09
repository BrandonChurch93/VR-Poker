#!/usr/bin/env python3
"""corner_slit_by_points.py: how far the skin's own edge stands open beside each mouth corner, by points alone.
In a fitted head file (the join's fit lays the mouth's piece in the head's draw; _PART 0 is skin) the skin's edge that the mouth's
piece hangs on is one closed loop of points. The loop is cut at its two ends in x (the corners) into an upper and a lower chain;
at each face the chains' points are moved by the face's shapes, and at each distance inside a corner (along x) the reading is
upper y less lower y, each taken by a straight line between the chain's two points on either side of that x. Above 0 the edge
stands open there, at or under 0 the lips lie on or over each other. It draws nothing, changes no file and judges nothing.
It reads the loop, not the picture: where the loop lies behind the lips' roll (the rough's, open by 7 mm and more at rest) an open
loop is not a thing seen; what is seen is the page's row (corner_pit.py).
  python3 -B corner_slit_by_points.py --head film=FITTED.glb --head rough=FITTED.glb --face NAME='{"shape":w,..}' ... --out r.json
Picture right is his left (+x), picture left his right (-x), as from the seat."""
import argparse, collections, hashlib, json, os, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
IN = (0.5, 1, 1.5, 2, 3, 4, 5, 6, 8)
def read(glb, faces):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]
    rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); names = m['extras']['targetNames']
    part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int); F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3)
    key = lambda p: tuple(np.round(p * 1e5).astype(int)); ids = {}; vid = np.array([ids.setdefault(key(p), len(ids)) for p in rest]); rep = {}
    for i, v in enumerate(vid): rep.setdefault(int(v), i)
    piece = set(int(v) for v in vid[part > 0]); cnt = collections.Counter()
    for tri in F[(part[F] == 0).all(1)]:
        a = vid[tri]
        for i in range(3):
            e = tuple(sorted((int(a[i]), int(a[(i + 1) % 3]))))
            if e[0] != e[1]: cnt[e] += 1
    adj = collections.defaultdict(list)
    for (a, b), c in cnt.items():
        if c == 1 and a in piece and b in piece: adj[a].append(b); adj[b].append(a)
    loop = sorted(adj); cR = max(loop, key=lambda v: rest[rep[v], 0]); cL = min(loop, key=lambda v: rest[rep[v], 0]); chains = []
    if any(len(v) != 2 for v in adj.values()): sys.exit('%s: the skin edge on the piece is not one plain loop' % glb)
    for start in adj[cR]:
        ch = [cR, start]
        while ch[-1] != cL and len(ch) <= len(loop): ch.append([v for v in adj[ch[-1]] if v != ch[-2]][0])
        chains.append(ch)
    if len(chains) != 2 or any(c[-1] != cL for c in chains): sys.exit('%s: the loop does not part into two chains between its ends' % glb)
    up, lo = sorted(chains, key=lambda c: -np.mean([rest[rep[v], 1] for v in c])); out = {'sha256': hashlib.sha256(open(glb, 'rb').read()).hexdigest(), 'loopPoints': len(loop), 'upperChainPoints': len(up), 'lowerChainPoints': len(lo), 'faces': {}}
    used = sorted(set(k for f in faces.values() for k in f)); T = {k: glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float) for k in used}
    for fn, sh in faces.items():
        P = rest.copy()
        for k, w in sh.items(): P = P + w * T[k]
        U = np.array([P[rep[v]] for v in up]) * 1000; L = np.array([P[rep[v]] for v in lo]) * 1000; uu = U[np.argsort(U[:, 0])]; ll = L[np.argsort(L[:, 0])]; e = {}
        for side, sgn, c in (('pictureRight', 1, U[0]), ('pictureLeft', -1, U[-1])):
            op = [round(float(np.interp(c[0] - sgn * d, uu[:, 0], uu[:, 1]) - np.interp(c[0] - sgn * d, ll[:, 0], ll[:, 1])), 2) for d in IN]
            e[side] = {'cornerPointMm': [round(float(x), 2) for x in c], 'openMmAtMmInsideTheCorner': dict(zip([str(d) for d in IN], op)), 'widestOpenMmWithin8Mm': max(op)}
        out['faces'][fn] = e
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--face', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
    faces = {f.split('=', 1)[0]: json.loads(f.split('=', 1)[1]) for f in a.face}
    r = {'tool': 'corner_slit_by_points.py', 'says': a.says, 'how': __doc__.split('\n  python3')[0], 'faces': faces, 'tiers': {h.split('=', 1)[0]: read(h.split('=', 1)[1], faces) for h in a.head}}
    json.dump(r, open(a.out, 'w'), indent=1)
    for t, v in r['tiers'].items():
        for fn, e in v['faces'].items(): print(t, v['sha256'][:8], fn, 'right widest', e['pictureRight']['widestOpenMmWithin8Mm'], 'left widest', e['pictureLeft']['widestOpenMmWithin8Mm'])
if __name__ == '__main__': main()
