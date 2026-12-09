#!/usr/bin/env python3
"""cheekread.py <tool dir> <fitted glb> <mix json> [<mix json> ...]: B4829 (4), before any fit. From the fitted file alone, with the fit's own readers
(flesh.py's in_head and wall_out, as keep_in_head uses them): in each mix, the hollow's points (part 5, the loop's copies left out) that stand outside
the head's skin, and the hollow's wall's triangles with a place outside it (12 places a triangle), with where they are (head mm) and which side.
No draw, no fit. A mix is a json of shape weights, or name=<json text>."""
import sys, json, struct, numpy as np
tool = sys.argv[1]; sys.path.insert(0, tool + '/pipeline/mouth')
from flesh import in_head, wall_out
exec(open(__file__.replace('b4829/cheekread.py', 'b4787/vre/fitmove.py')).read().split("a, b = head(")[0].split('"""', 2)[2])
g, raw = load(sys.argv[2]); m = next(m for m in g['meshes'] if 'jawOpen' in (m.get('extras') or {}).get('targetNames', [])); pr = m['primitives'][0]; A = pr['attributes']
P0 = acc(g, raw, A['POSITION']).astype(float); part = acc(g, raw, A['_PART']).ravel().round().astype(int); F = acc(g, raw, pr['indices']).ravel().astype(int).reshape(-1, 3)
names = m['extras']['targetNames']; T = [acc(g, raw, t['POSITION']).astype(float) for t in pr['targets']]; L = m['extras']['mouthInside']['loopPoints']; n = len(P0)
loop = np.arange(n - L, n); bag = np.nonzero(part == 5)[0]; bag = bag[bag < n - L]
skin = F[~np.isin(part[F], (1, 2, 3, 4, 5)).any(1)]; fan = np.stack([loop, np.roll(loop, -1), np.full(L, n)], 1); skinf = np.concatenate([skin, fan])
print(f"{sys.argv[2]}: points {n}, the hollow's points {len(bag)}, the loop's copies {L}")
for arg in sys.argv[3:]:
    nm, mix = (arg.split('=', 1)[0], json.loads(arg.split('=', 1)[1])) if '=' in arg and not arg.endswith('.json') else (arg.split('/')[-1], json.load(open(arg)))
    P = P0.copy()
    for k, w in mix.items():
        if k in names: P = P + w * T[names.index(k)]
    Pm = np.concatenate([P, P[loop].mean(0)[None]])
    off = bag[~in_head(Pm, skinf, P[bag])]
    wall, out = wall_out(P, F, part, L)
    rows = np.unique(wall[out > 0]) if (out > 0).any() else np.array([], int)
    side = lambda idx: f"his left (x over 0) {int((P0[idx, 0] > 0).sum())}, his right {int((P0[idx, 0] <= 0).sum())}" if len(idx) else ''
    box = lambda Q: ('x %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f mm' % tuple(v * 1000 for j in range(3) for v in (Q[:, j].min(), Q[:, j].max()))) if len(Q) else 'none'
    print(f"   {nm}: the hollow's points outside the skin {len(off)} ({side(off)}; in the mix {box(P[off])}); the wall's triangles with a place outside {int((out > 0).sum())} of {len(wall)}, places outside {int(out.sum())}, their points {len(rows)} ({side(rows)}; in the mix {box(P[rows])})")
    if len(off): print(f"      points outside: {[int(i) for i in off][:40]}")
    if len(rows): print(f"      the wall's points: {[int(i) for i in rows][:60]}")
