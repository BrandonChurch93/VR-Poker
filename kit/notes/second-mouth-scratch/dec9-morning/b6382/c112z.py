#!/usr/bin/env python3
# c112z.py <film glb> <the page's test file> <c112 log> <lights file copy> <c112g.py> <c112w.py>: a third read at
# rest for B6382 (4), no draw. c112w.py is run as it stands, its print kept back. Then the same ray to his top lamp
# from the lower lip's px and from the seen upper teeth, with every triangle of my own piece left out of the file:
# kept are the head's triangles whose three points are all skin (part 0), the hair and the two eyeballs; left out are
# the head's tongue, gums and hollow triangles (and any triangle that joins them to the skin) and the two teeth draws.
# It says whether the others' draws alone stand between the lamp and the lip, and the lamp and the teeth. A ray takes
# a triangle from either face; the game's own shadow map and its side rule are not read here.
# Draws nothing, makes nothing, moves no bar, writes no file.
import io, contextlib, sys
import numpy as np
glb, test, logp, lightp, gpy, wpy = sys.argv[1:7]
G = {'__name__': 'c112w_kept_back'}; old = sys.argv; sys.argv = [wpy, glb, test, logp, lightp, gpy]
try:
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(open(wpy).read(), wpy, 'exec'), G)
finally: sys.argv = old
np.seterr(all='ignore')
lab, lip, skin, qmid, fn, top, unit, F, part, seen, pxa, tn, tmid, by0, by1, qy0, qy1, dy = (G[k] for k in ('lab', 'lip', 'skin', 'qmid', 'fn', 'top', 'unit', 'F', 'part', 'seen', 'pxa', 'tn', 'tmid', 'by0', 'by1', 'qy0', 'qy1', 'dy'))
hn = len(F); assert (lab[:hn] == 'head').all() and not (lab[hn:] == 'head').any()
keep = np.concatenate([(part[F] == 0).all(axis=1), np.isin(lab[hn:], ['eyeball_L', 'eyeball_R', 'hair'])])
names = np.where(lab == 'head', 'head skin', lab)[keep]; n0 = len(lab)
for k in ('V0', 'E1', 'E2'): G[k] = G[k][keep]
print('kept %d of %d triangles: %s; left out: %d of the head (tongue, gums, hollow and their joins), %d of the two teeth draws' % (
    int(keep.sum()), n0, ', '.join('%s %d' % (n, int((names == n).sum())) for n in sorted(set(names))), int((~keep[:hn]).sum()), int((~keep[hn:]).sum())))
def ray(p, n):
    h = G['first_hit'](p + 0.3 * n, unit(top['at'] - p), float(np.linalg.norm(top['at'] - p))); return 'open' if h < 0 else str(names[h])
kOf = {int(t): i for i, t in enumerate(skin)}; again = {}
for y in lip:
    for e in lip[y]:
        if e['tri'] not in again: k = kOf[e['tri']]; again[e['tri']] = ray(qmid[k], fn[k])
def say(label, items):
    tot = sum(w for _, w in items); by = {}
    for v, w in items: by[v] = by.get(v, 0) + w
    print('%s: in shade from his top lamp by a ray, my piece left out: %.2f; first in the way: %s' % (label, 1 - by.get('open', 0) / tot, ', '.join('%s %.2f' % (k, v / tot) for k, v in sorted(by.items(), key=lambda kv: -kv[1]))))
def rowsOf(a, b): return [(again[e['tri']], 1.0) for y in lip if a <= y <= b for e in lip[y]]
say('the lip\'s top band (box y %d to %d), %d px' % (by0, by1, len(rowsOf(by0 + dy, by1 + dy))), rowsOf(by0 + dy, by1 + dy))
say('the lip\'s box (box y %d to %d), %d px' % (qy0, qy1, len(rowsOf(qy0 + dy, qy1 + dy))), rowsOf(qy0 + dy, qy1 + dy))
say('the box under the band (box y %d to %d), %d px' % (by1 + 1, qy1, len(rowsOf(by1 + 1 + dy, qy1 + dy))), rowsOf(by1 + 1 + dy, qy1 + dy))
say('the seen upper teeth, %d triangles weighed by their px (a selection that covers 0.71 of the outline)' % len(seen), [(ray(tmid[k], tn[k]), pxa[k]) for k in seen])
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
