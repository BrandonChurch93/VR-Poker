#!/usr/bin/env python3
"""own_peak_fold_eased.py <tier> <jaw050_rows_faces.py> <line10_seat_faces.py> <line10_rim_more.py> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> <the game tree's src/faces/names.ts>
Run in the head's tree. Lead's B5898 (5)(b): SUMS, NO MAKE, no draw, no file written, NO BAR. Way two of Report 179 (each point of
the fold behind the lower lip that stands over 0.5 mm over the rim at THE PAGE'S OWN PEAK, C6.21 as the page read it back, is
lowered until it stands 0.45 mm over) EASED so that it is no dent: each drop is spread over the point's neighbours within one or
two rings of the skin's own triangles (points at one place counted as one point).
THE FORMS (the drop of a neighbour is the greatest of: the drops of the over-points near it x the weight of its ring):
  dent      : no spread (Report 179's sum, to lay beside it)
  all 1     : every neighbour within 1 ring, weights 1, 1/2
  all 2     : every neighbour within 2 rings, weights 1, 2/3, 1/3
  fold 1    : as all 1, but only neighbours that are fold points move (what shows of the lip and the rim stay)
  fold 2    : as all 2, fold points only
  all 2 f   : all 2, then three times: every point within the 2 rings takes the mean of its ring if that is the greater (filled)
  fold 2 f  : fold 2, filled the same way over fold points only
If points still stand over after a form (a lowered rim raises its neighbours' standing), the points still over are asked to go
that much lower and the form is laid again, up to 6 rounds; the rounds are printed.
PRINTED for each form: the row at 405 by its own code (jaw050_rows_faces.py row405): the fold's count over; line 10's four numbers
(line10_seat_faces.py read: front 0.04 and 0.076, seat 0.04 and 0.076) with band and cap; the toothpick by my measure of 66
places (not the row's own); how many points move and how many of them are not fold points; the greatest drop; THE GREATEST STEP:
over the lowered points, the greatest |a point's drop less the mean drop of its ring|. All at the page's own peak."""
import sys, io, json, re, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; a = sys.argv
def carry(path, argv):
    ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(path).read(), path, 'exec'), ns)
    sys.argv = old; return ns, o.getvalue()
A, oa = carry(a[2], ['x', tier, a[4], a[5], a[6], a[7], a[8]]); B, ob = carry(a[3], ['x', tier, a[5], a[6], a[7]])
print(oa.splitlines()[0])
for ns in (A, B): ns['D'] = dict(ns['D']); ns['names'] = list(ns['names']) + ['_fix']; ns['D']['_fix'] = np.zeros_like(ns['P0'], dtype=np.float32)
row405, row585, poseA, page, fold, ra, rb, P0, skinT = (A[k] for k in 'row405 row585 pose page fold ra rb P0 skinT'.split()); read = B['read']
MOUTH = ('jaw', 'mouth', 'cheek', 'nose', '_fix'); cap = {'film': (0.155, 0.205), 'rough': (0.158, 0.21)}[tier]
def line(face):
    r = row405(face); m = re.search(r'^(\d+) points.*; (\d+) stand over 0.5 mm over the rim, the highest ([-0-9.]+) mm', r); pts, over, high = int(m.group(1)), int(m.group(2)), float(m.group(3))
    t = re.search(r'stands ([-0-9.]+) mm clear .* at ([0-9.]+) mm along', row585(face)); fb = {k: v for k, v in face.items() if k.startswith(MOUTH)}
    f = [float(v) for v in re.search(r': ([0-9.]+) at 0.04, ([0-9.]+) at 0.076', read(fb, 'front')).groups()]; s = [float(v) for v in re.search(r': ([0-9.]+) at 0.04, ([0-9.]+) at 0.076', read(fb, 'seat')).groups()]
    inb = abs(f[0] - 0.065) <= 0.02 and abs(f[1] - 0.112) <= 0.02; und = s[0] <= cap[0] and s[1] <= cap[1]
    return over, 'fold %3d of %3d over, highest %5.2f mm | line 10 front %.3f %.3f %s | seat %.3f %.3f %s | toothpick %+.2f mm' % (over, pts, high, f[0], f[1], 'IN BAND    ' if inb else 'OUT OF BAND', s[0], s[1], 'AT OR UNDER' if und else 'OVER CAP   ', float(t.group(1)))
def stands(face):
    Q = poseA(face); xa, xb, ya, yb = Q[ra, 0], Q[rb, 0], Q[ra, 1], Q[rb, 1]; out = {}
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        x = Q[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5)
        if not ok.any(): continue
        u = np.where(np.abs(xb - xa) < 1e-12, 0, np.clip((x - xa) / np.where(np.abs(xb - xa) < 1e-12, 1, xb - xa), 0, 1)); out[int(i)] = Q[i, 1] - (ya + u * (yb - ya))[ok].max()
    return out
# the skin's own rings, points at one place as one point
uq, inv = np.unique(np.round(P0.astype(np.float64) * 1e6).astype(np.int64), axis=0, return_inverse=True); inv = inv.reshape(-1); W = len(uq); nb = [set() for _ in range(W)]
for t in inv[skinT]:
    x, y, z = int(t[0]), int(t[1]), int(t[2])
    if x != y: nb[x].add(y); nb[y].add(x)
    if y != z: nb[y].add(z); nb[z].add(y)
    if x != z: nb[x].add(z); nb[z].add(x)
foldW = np.zeros(W, bool); foldW[inv[fold]] = True
print('  %d points, %d places; skin triangles %d; fold points %d at %d places' % (len(P0), W, len(skinT), int(fold.sum()), int(foldW.sum())))
def rings(w, n):
    seen = {w: 0}; edge = [w]
    for r in range(1, n + 1):
        nxt = []
        for p in edge:
            for q in nb[p]:
                if q not in seen: seen[q] = r; nxt.append(q)
        edge = nxt
    return seen
def field(req, n, wts, foldonly, filled):
    drop = np.zeros(W); reach = set()
    for w in np.nonzero(req > 0)[0]:
        for q, r in rings(int(w), n).items():
            if foldonly and not foldW[q]: continue
            reach.add(q); drop[q] = max(drop[q], req[w] * wts[r])
    if filled:
        for _ in range(3):
            new = drop.copy()
            for q in reach: new[q] = max(drop[q], np.mean([drop[p] for p in nb[q]]) if nb[q] else 0)
            drop = new
    return drop
def lay(drop):
    fix = np.zeros_like(P0, dtype=np.float32); fix[:, 1] = -drop[inv].astype(np.float32)
    for ns in (A, B): ns['D']['_fix'] = fix
base = dict(page); st0 = stands(base); ov0 = [i for i, s in st0.items() if s > 0.0005]
print('  as placed, the page\'s own peak: %s' % line(base)[1]); print('  this tool\'s own count over 0.5 mm: %d (to lay beside the row\'s)' % len(ov0))
f = dict(page); f['_fix'] = 1.0; best = None
print('  form     | rounds | the row at 405, line 10 and the toothpick at the page\'s own peak | points that move (not fold points) | greatest drop | GREATEST STEP')
for name, n, wts, foldonly, filled in (('dent', 0, (1,), False, False), ('all 1', 1, (1, 1 / 2), False, False), ('all 2', 2, (1, 2 / 3, 1 / 3), False, False), ('fold 1', 1, (1, 1 / 2), True, False), ('fold 2', 2, (1, 2 / 3, 1 / 3), True, False), ('all 2 f', 2, (1, 2 / 3, 1 / 3), False, True), ('fold 2 f', 2, (1, 2 / 3, 1 / 3), True, True)):
    req = np.zeros(W)
    for i in ov0: req[inv[i]] = max(req[inv[i]], st0[i] - 0.00045)
    for rnd in range(1, 7):
        drop = field(req, n, wts, foldonly, filled); lay(drop); st = stands(f); still = {i: s for i, s in st.items() if s > 0.0005}
        if not still: break
        for i, s in still.items(): req[inv[i]] += s - 0.00045
    low = np.nonzero(drop > 1e-7)[0]; step = max(abs(drop[w] - np.mean([drop[p] for p in nb[w]])) for w in low); over, txt = line(f)
    print('  %-8s | %d | %s | %4d (%3d) | %.2f mm | %.2f mm' % (name, rnd, txt, len(low), int((~foldW[low]).sum()), drop.max() * 1000, step * 1000))
    if over == 0 and (best is None or step < best[1]): best = (name, step)
lay(np.zeros(W))
print('  OF THE FORMS THAT HOLD THE FOLD (0 over by the row\'s own code), THE LEAST GREATEST STEP: %s' % ('none holds it' if best is None else '%s, %.2f mm' % (best[0], best[1] * 1000)))
