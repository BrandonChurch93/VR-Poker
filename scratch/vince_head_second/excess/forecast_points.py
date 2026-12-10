#!/usr/bin/env python3
"""forecast_points.py <tier> <line8_by_shape.py> <line10_rims.py> -- run in the head's tree. A READ BY FILES ALONE, so that a
forecast for line 10 or line 8 can name its points. No make, no draw, no file written, NO BAR. The two tools named are carried by
running them (their ports are printed again).
 (1) LINE 10: every column of the opening's picture from his left corner to 0.10 of the width: the showing-skin triangle in the
     cell under the opening's bottom (the lower rim) and over its top (the upper rim); the points of those triangles: how many,
     how many named behind the lips, how many in line 8's band, how many among the make's four, which lists of the head's extras
     name them, and the mm of y that jawOpen and mouthLowerDownLeft carry at them at the laugh's weights; the two columns' points.
 (2) LINE 8: the head's NORMAL row as stored (type, whether packed); then, as counts only, the band's stored normals TURNED IN
     THE SUM (not in any file) toward the still's own surface: half-way at every point; and by the least turn that leaves each of
     the points over 20 at 20: how many stand over 20 at the still then, and how far the turned normal stands from the REST's own
     surface (over 10, over 20, greatest).
"""
import sys, io, contextlib, json
sys.dont_write_bytecode = True
import numpy as np
def carry(path, argv):
    ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(path).read(), path, 'exec'), ns)
    sys.argv = old; return ns, o.getvalue().splitlines()
tier = sys.argv[1]
a, la = carry(sys.argv[2], ['x', tier]); b, lb = carry(sys.argv[3], ['x', tier])
print('%s' % lb[0]); print(' ' + la[1]); print(lb[1])
T, part, num, name, behind, tri, patch, right, wide, D, LAUGH, P, P0, ex = (b[k] for k in 'T part num name behind tri patch right wide D LAUGH P P0 ex'.split())
band = set(int(i) for i in a['band']); four = {5886, 5887, 5888, 27816} if tier == 'film' else set()
lists = {k: set(v) for k, v in ex.items() if isinstance(v, list) and v and all(isinstance(x, int) for x in v)}
print('  (1) LINE 10, the columns from his left corner to 0.10 of the width (%d columns of 0.2 mm); the head\'s extras hold %d lists of points: %s' % (int(0.10 * wide), len(lists), ', '.join('%s %d' % (k, len(v)) for k, v in lists.items())))
def rims(g0, g1):
    lo, up, odd = set(), set(), 0
    for gx in range(g0, g1):
        ys = np.nonzero(patch[:, gx])[0]
        if not len(ys): continue
        for cell, into in ((int(ys.max()) + 1, lo), (int(ys.min()) - 1, up)):
            t = int(tri[cell, gx])
            if t < 0 or not (part[T[t]] == num['skin']).all(): odd += 1; continue
            into.add(t)
    return lo, up, odd
def tell(label, ts):
    pts = sorted({int(i) for t in ts for i in T[t]}); ja = [float(D['jawOpen'][i, 1]) * LAUGH['jawOpen'] * 1000 for i in pts]; ld = [float(D['mouthLowerDownLeft'][i, 1]) * LAUGH['mouthLowerDownLeft'] * 1000 for i in pts]
    print('     %s: %d triangles, %d points; named behind the lips %d; in line 8\'s band %d; among the make\'s four %d; in the lists: %s' % (label, len(ts), len(pts), sum(bool(behind[i]) for i in pts), len(band & set(pts)), len(four & set(pts)), ', '.join('%s %d' % (k, len(v & set(pts))) for k, v in lists.items() if v & set(pts)) or 'none'))
    print('        y carried at the laugh: jawOpen %+.1f to %+.1f mm (median %+.1f), mouthLowerDownLeft %+.1f to %+.1f mm; x in the laugh %.1f to %.1f mm; points: %s' % (min(ja), max(ja), float(np.median(ja)), min(ld), max(ld), min(P[pts, 0]) * 1000, max(P[pts, 0]) * 1000, pts))
    return set(pts)
lo, up, odd = rims(int(right - 0.10 * wide), right)
L = tell('THE LOWER RIM, corner to 0.10', lo); U = tell('THE UPPER RIM, corner to 0.10', up); print('     cells beside the opening that show no skin triangle: %d; points on both rims: %d' % (odd, len(L & U)))
lo2, up2, _ = rims(int(right - 0.076 * wide) - 1, int(right - 0.04 * wide)); tell('the lower rim between the two columns alone (0.04 to 0.076)', lo2); tell('the upper rim between the two columns alone', up2)
j, node, N, grp, own, posed, still, between, full, bnd = (a[k] for k in 'j node N grp own posed still between full band'.split())
acc = j['accessors'][j['meshes'][node['mesh']]['primitives'][0]['attributes']['NORMAL']]; bv = j['bufferViews'][acc['bufferView']]
print('  (2) LINE 8. The head\'s NORMAL row as stored: componentType %d, type %s, count %d, normalized %s; its view: byteStride %s, extensions %s; the file\'s extensionsUsed %s' % (acc['componentType'], acc['type'], acc['count'], acc.get('normalized', False), bv.get('byteStride'), list(bv.get('extensions', {})), j.get('extensionsUsed')))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
s = unit(N[bnd]); l = unit(own(posed(still))[grp[bnd]]); r = unit(own(posed({}))[grp[bnd]]); ang = np.radians(full)
def turned(share):
    sh = np.asarray(share)[:, None]; an = np.maximum(ang, 1e-9)[:, None]; return (np.sin((1 - sh) * an) * s + np.sin(sh * an) * l) / np.sin(an)
for label, share in (('half-way at every one of the %d points' % len(bnd), np.full(len(bnd), 0.5)), ('the least turn: each point over 20 turned to 20, the others as stored', np.where(full > 20, 1 - 20 / np.maximum(full, 1e-9), 0.0))):
    t = turned(share); atStill = between(t, l); fromRest = between(t, r)
    print('     %s: normals turned %d (at %d places); at the still over 20: %d (greatest %.1f), over 10: %d; from the REST\'s own surface over 10: %d, over 20: %d, greatest %.1f (median of the turned %.1f)' % (label, int((share > 0).sum()), len({int(grp[i]) for i in bnd[share > 0]}), int((atStill > 20.0001).sum()), atStill.max(), int((atStill > 10).sum()), int((fromRest > 10).sum()), int((fromRest > 20).sum()), fromRest.max(), float(np.median(fromRest[share > 0]))))
