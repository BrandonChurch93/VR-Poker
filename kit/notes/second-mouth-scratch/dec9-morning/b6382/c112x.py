#!/usr/bin/env python3
# c112x.py <film glb> <the page's test file> <c112 log> <lights file copy> <c112g.py> <c112w.py> <fit json>: a second
# read at rest for B6382 (4), no draw. c112w.py is run as it stands, its print kept back, and three things are read
# from what it laid:
#  (1) the lower lip's rows again by a ray to his top lamp with the two teeth draws left out of the file: does the
#      head alone stand in the way (c112w named only the first draw a ray met).
#  (2) the upper teeth's stored normals against their flat ones in the head's frame: the mean angle; the best single
#      turn that lays the stored on the flat (angle, axis); and the same after the stored normals are turned back by
#      the fit file's own key normalsUp.film."1" (read from the fit json, not typed here), with the seen teeth's sky
#      share and cosine to his top lamp as stored and with the turn taken off.
#  (3) a straight line of the lip's share lit over paint on its smoothed sky share (c112w's rows), and what that
#      line reads at the teeth's two sky shares: an ESTIMATE of the way only (the lip stands in the fill's cone, the
#      teeth do not; the teeth's paint and the game's shadow are not read).
# Draws nothing, makes nothing, moves no bar, writes no file.
import io, contextlib, json, math, sys
import numpy as np
glb, test, logp, lightp, gpy, wpy, fitp = sys.argv[1:8]
G = {'__name__': 'c112w_kept_back'}; old = sys.argv; sys.argv = [wpy, glb, test, logp, lightp, gpy]
try:
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(open(wpy).read(), wpy, 'exec'), G)
finally: sys.argv = old
np.seterr(all='ignore')
lab, lip, skin, qmid, fn, top, unit, R, teeth, seen, pxa, tn, tf, rows, by0, by1, qy0, qy1, dy = (G[k] for k in ('lab', 'lip', 'skin', 'qmid', 'fn', 'top', 'unit', 'R', 'teeth', 'seen', 'pxa', 'tn', 'tf', 'rows', 'by0', 'by1', 'qy0', 'qy1', 'dy'))
print('c112w.py run as it stands, its print kept back: %d lip rows, %d seen teeth triangles' % (len(lip), len(seen)))
# (1) the lip's rays with the teeth draws left out
keep = ~np.isin(lab, ['teeth_upper', 'teeth_lower']); n0 = len(lab)
for k in ('V0', 'E1', 'E2', 'lab'): G[k] = G[k][keep]
kOf = {int(t): i for i, t in enumerate(skin)}; again = {}
for y in lip:
    for e in lip[y]:
        t = e['tri']
        if t not in again:
            k = kOf[t]; p = qmid[k]; h = G['first_hit'](p + 0.3 * fn[k], unit(top['at'] - p), float(np.linalg.norm(top['at'] - p))); again[t] = G['what'](h)
def grp(label, a, b):
    es = [e for y in lip if a <= y <= b for e in lip[y]]; by = {}
    for e in es: by[again[e['tri']]] = by.get(again[e['tri']], 0) + 1
    print('%s, %d px, with the teeth draws left out (%d of %d triangles kept): in shade from his top lamp by a ray %.2f; first in the way: %s' % (
        label, len(es), int(keep.sum()), n0, 1 - by.get('open', 0) / len(es), ', '.join('%s %.2f' % (k, v / len(es)) for k, v in sorted(by.items(), key=lambda kv: -kv[1]))))
grp('the lip\'s top band (box y %d to %d)' % (by0, by1), by0 + dy, by1 + dy); grp('the lip\'s box (box y %d to %d)' % (qy0, qy1), qy0 + dy, qy1 + dy); grp('the box under the band (box y %d to %d)' % (by1 + 1, qy1), by1 + 1 + dy, qy1 + dy)
# (2) the upper teeth's stored normals against the flat ones, in the head's frame (x across, y up, z to the front)
fit = json.load(open(fitp)); nu = fit.get('normalsUp', {}); nu = nu.get('film', nu) if isinstance(nu.get('film'), dict) else nu; deg = float(nu.get('1', 0.0))
print('the fit file\'s key normalsUp for film: %s; part 1 (the upper row): %.1f degrees' % (json.dumps(nu), deg))
ar = np.linalg.norm(np.cross(teeth['pts'][tf][:, 1] - teeth['pts'][tf][:, 0], teeth['pts'][tf][:, 2] - teeth['pts'][tf][:, 0]), axis=1) / 2
ok = np.where(ar > 1e-9)[0]; S = np.array([unit(teeth['nr'][tf[k]].sum(0)) for k in ok]) @ R; Fl = tn[ok] @ R
def back(N, d):
    t = math.radians(-d); c, s = math.cos(t), math.sin(t); M = N.copy(); M[:, 1] = N[:, 1] * c + N[:, 2] * s; M[:, 2] = -N[:, 1] * s + N[:, 2] * c; return M
def apart(A, B, w): return float((np.degrees(np.arccos(np.clip((A * B).sum(1), -1, 1))) * w).sum() / w.sum())
def turn(A, B, w):
    H = (A * w[:, None]).T @ B; U, _, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(Vt.T @ U.T)); Rb = Vt.T @ np.diag([1, 1, d]) @ U.T
    an = math.degrees(math.acos(max(-1, min(1, (np.trace(Rb) - 1) / 2)))); ax = np.array([Rb[2, 1] - Rb[1, 2], Rb[0, 2] - Rb[2, 0], Rb[1, 0] - Rb[0, 1]]); ax = ax / (np.linalg.norm(ax) or 1.0)
    return an, ax, apart(A @ Rb.T, B, w)
pos = {int(k): i for i, k in enumerate(ok)}
for label, idx, w in (('all %d triangles of the upper row, weighed by their area' % len(ok), np.arange(len(ok)), ar[ok]), ('the %d seen triangles, weighed by their px' % len(seen), np.array([pos[k] for k in seen]), np.array([pxa[k] for k in seen]))):
    A, B = S[idx], Fl[idx]; an, ax, left = turn(A, B, w); Ab = back(A, deg); an2, ax2, left2 = turn(Ab, B, w)
    print('%s: the stored normal stands %.1f degrees from the flat one in the mean; the best single turn of the stored onto the flat is %.1f degrees about the axis %.2f, %.2f, %.2f (across, up, front) and leaves %.1f; with the stored turned back by %.1f about the across axis: %.1f degrees from the flat in the mean, the best single turn left %.1f degrees' % (
        label, apart(A, B, w), an, ax[0], ax[1], ax[2], left, deg, apart(Ab, B, w), an2))
idx = np.array([pos[k] for k in seen]); w = np.array([pxa[k] for k in seen]); Sr = S[idx] @ R.T; Br = back(S[idx], deg) @ R.T; mid = teeth['pts'][tf[seen]].mean(1)
way = np.array([unit(top['at'] - p) for p in mid])
def wm(v): return float((v * w).sum() / w.sum())
skyT, skyB = wm((Sr[:, 1] + 1) / 2), wm((Br[:, 1] + 1) / 2)
print('the seen teeth, weighed by their px: sky lamps\' share as stored %.2f, with the turn taken off %.2f, flat %.2f; cosine above 0 to his top lamp as stored %.2f, with the turn taken off %.2f' % (
    skyT, skyB, wm((tn[seen][:, 1] + 1) / 2), wm(np.maximum(0, (Sr * way).sum(1))), wm(np.maximum(0, (Br * way).sum(1)))))
# (3) the lip's line
ys = sorted(lip); sh = np.array([rows[y]['lit'] / rows[y]['paint'] for y in ys]); sk = np.array([sum(e['skyS'] for e in lip[y]) / len(lip[y]) for y in ys]); L = np.polyfit(sk, sh, 1)
a, b = float(np.polyval(L, skyT)), float(np.polyval(L, skyB))
print('ESTIMATE of the way only: the lip\'s share lit over paint on its smoothed sky share over %d rows: %.3f + %.3f x the share, left over %.3f in the mean; that line at the teeth\'s sky share as stored reads %.2f, with the turn taken off %.2f: %.2f of the first. The lip stands in the fill\'s cone and the teeth do not; the teeth\'s paint, their material and the game\'s shadow are not read; no forecast for row 7 is taken from this line' % (
    len(ys), L[1], L[0], float(np.abs(np.polyval(L, sk) - sh).mean()), a, b, b / a))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
