#!/usr/bin/env python3
"""SCRATCH t2_holes.py <base rough glb> <trial rough glb>: B5965 (4), bar (c)'s read by files: does the change open a hole at the corner
in any of the head's shapes. Nothing is written. The head's material is one-sided: a triangle with its back to the eye is not drawn.
Eyes: 55 level lines of sight in the head's own frame (turn -75 to 75 degrees by 15 about the up line, tilt -30 to 30 by 15; 0, 0 is
straight at his face), each a sheet of straight lines 0.25 mm apart, 30 mm by 30 mm about the moved row. Poses: rest, each shape alone
at 1, the poses of ticks 71 and 100. Only a line that meets one of the triangles on the moved row (front to the eye, in either file) can
read differently; on each such line the nearest triangle that fronts the eye is found among ALL triangles of the head and the teeth, in
both files. Printed per pose: lines that meet a front in the base and none in the trial (a HOLE: the eye sees out through the head);
lines where the nearest front passes between skin, piece and teeth; lines where the nearest front is the piece's in both and lies over
5 mm deeper in the trial."""
import sys, json, numpy as np
sys.path.insert(0, '/tmp/l11'); import t2_wallsim as S
A, B = sys.argv[1], sys.argv[2]
PA, T, N, I, part = S.draw(A, 'head'); PB = S.draw(B, 'head')[0]; pi = part.reshape(-1).round().astype(int); mv = np.nonzero((PA != PB).any(1))[0]
tus = [S.draw(A, n) for n in ('teeth_upper', 'teeth_lower')]
tri_on = np.nonzero(np.isin(I, mv).any(1))[0]; skin_t = (pi[I] == 0).all(1); cls_h = np.where(skin_t, 1, 2)  # 1 skin, 2 piece, 3 teeth
w71 = S.solve(71)[4]; w100 = S.solve(100)[4]
poses = [('at rest', {})] + [(n, {n: 1.0}) for n in N] + [('tick 71\'s pose', w71), ('tick 100\'s pose', w100)]
eyes = [(yw, tl) for yw in range(-75, 76, 15) for tl in range(-30, 31, 15)]; STEP = 0.25e-3; HALF = 15e-3
c0 = (PA[mv].mean(0) + PB[mv].mean(0)) / 2
# which winding is the front: the skin's own, straight on, within 30 mm of the moved row
v = PA[I[skin_t]]; nz = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])[:, 2]; nearm = np.linalg.norm(v.mean(1) - c0, axis=1) < 0.03; SIGN = 1.0 if (nz[nearm] > 0).sum() >= (nz[nearm] < 0).sum() else -1.0
def basis(yw, tl):
    a, b = np.radians(yw), np.radians(tl); d = np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)]); u = np.cross([0, 1, 0], d); u /= np.linalg.norm(u); return d, u, np.cross(d, u)
def hits(X2, Z, tri, pts):
    """nearest (greatest depth) hit per point among triangles tri (k,3 rows) that front the eye; returns depth (or -inf) and triangle's place in tri"""
    a, b, c = X2[tri[:, 0]], X2[tri[:, 1]], X2[tri[:, 2]]; area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    ok = area * SIGN > 1e-14; best = np.full(len(pts), -np.inf); who = np.full(len(pts), -1)
    for k in np.nonzero(ok)[0]:
        lo = np.minimum(np.minimum(a[k], b[k]), c[k]); hi = np.maximum(np.maximum(a[k], b[k]), c[k]); m = (pts[:, 0] >= lo[0]) & (pts[:, 0] <= hi[0]) & (pts[:, 1] >= lo[1]) & (pts[:, 1] <= hi[1])
        if not m.any(): continue
        q = pts[m]; w0 = ((b[k, 0] - q[:, 0]) * (c[k, 1] - q[:, 1]) - (b[k, 1] - q[:, 1]) * (c[k, 0] - q[:, 0])) / area[k]; w1 = ((c[k, 0] - q[:, 0]) * (a[k, 1] - q[:, 1]) - (c[k, 1] - q[:, 1]) * (a[k, 0] - q[:, 0])) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0 * Z[tri[k, 0]] + w1 * Z[tri[k, 1]] + w2 * Z[tri[k, 2]]; idx = np.nonzero(m)[0][ins]; z = z[ins]; up = z > best[idx]; best[idx[up]] = z[up]; who[idx[up]] = k
    return best, who
g = np.arange(-HALF, HALF + 1e-9, STEP); GX, GY = np.meshgrid(g, g); G0 = np.stack([GX.reshape(-1), GY.reshape(-1)], 1)
tot = dict(holes=0, lines=0, pass_=0, deeper=0, holes_back=0); names = {0: 'nothing', 1: 'skin', 2: 'piece', 3: 'teeth'}; worst = []
for name, w in poses:
    dl = sum(w.get(n, 0.0) * tk for n, tk in zip(N, T)); XA = PA + dl; XB = PB + dl
    TX = [d[0] + sum(w.get(n, 0.0) * tk for n, tk in zip(d[2], d[1])) for d in tus]
    allA = np.concatenate([XA] + TX); allB = np.concatenate([XB] + TX); off = [len(XA), len(XA) + len(TX[0])]
    tris = np.concatenate([I, tus[0][3] + off[0], tus[1][3] + off[1]]); cls = np.concatenate([cls_h, np.full(len(tus[0][3]) + len(tus[1][3]), 3)])
    ph = dict(holes=0, lines=0, deeper=0, holes_back=0); moves = {}; eyes_h = []
    for yw, tl in eyes:
        d, u, vv = basis(yw, tl); cen = np.array([c0 @ u, c0 @ vv]); pts = G0 + cen
        A2 = np.stack([allA @ u, allA @ vv], 1); ZA = allA @ d; B2 = np.stack([allB @ u, allB @ vv], 1); ZB = allB @ d
        ha, _ = hits(A2, ZA, I[tri_on], pts); hb, _ = hits(B2, ZB, I[tri_on], pts); sel = np.nonzero(np.isfinite(ha) | np.isfinite(hb))[0]
        if not len(sel): continue
        q = pts[sel]; lo = q.min(0); hi = q.max(0); out = []
        for X2, Z in ((A2, ZA), (B2, ZB)):
            t2 = X2[tris]; m = (t2[:, :, 0].max(1) >= lo[0]) & (t2[:, :, 0].min(1) <= hi[0]) & (t2[:, :, 1].max(1) >= lo[1]) & (t2[:, :, 1].min(1) <= hi[1]); km = np.nonzero(m)[0]
            z, who = hits(X2, Z, tris[km], q); out.append((z, np.where(who >= 0, cls[km[np.maximum(who, 0)]], 0)))
        (za, ca), (zb, cb) = out; ph['lines'] += len(sel); h = int(((ca > 0) & (cb == 0)).sum()); hb_ = int(((ca == 0) & (cb > 0)).sum()); ph['holes'] += h; ph['holes_back'] += hb_
        if h: eyes_h.append('%d,%d: %d' % (yw, tl, h))
        ch = (ca != cb) & (ca > 0) & (cb > 0)
        for x, y in zip(ca[ch], cb[ch]): moves['%s to %s' % (names[int(x)], names[int(y)])] = moves.get('%s to %s' % (names[int(x)], names[int(y)]), 0) + 1
        ph['deeper'] += int(((ca == 2) & (cb == 2) & (za - zb > 5e-3)).sum())
    tot['holes'] += ph['holes']; tot['lines'] += ph['lines']; tot['deeper'] += ph['deeper']; tot['holes_back'] += ph['holes_back']; tot['pass_'] += sum(moves.values())
    if ph['holes']: worst.append((ph['holes'], name))
    print('%s: lines that meet a triangle on the moved row %d; HOLES (a front in the base, none in the trial) %d%s; none in the base and a front in the trial %d; nearest front passes %s; piece in both and over 5 mm deeper in the trial %d' % (name, ph['lines'], ph['holes'], (' at eyes (turn,tilt: lines) ' + '; '.join(eyes_h[:8])) if eyes_h else '', ph['holes_back'], json.dumps(moves, sort_keys=True), ph['deeper']))
print('in all, %d poses by %d eyes, lines 0.25 mm apart; moved rows %s; triangles on them %s; front winding sign %+d: lines read %d; HOLES %d in %d poses (most: %s); none in the base and a front in the trial %d; passes between skin, piece and teeth %d; piece deeper by over 5 mm %d' % (len(poses), len(eyes), mv.tolist(), tri_on.tolist(), SIGN, tot['lines'], tot['holes'], len(worst), ', '.join('%s %d' % (n, h) for h, n in sorted(worst, reverse=True)[:5]) or 'none', tot['holes_back'], tot['pass_'], tot['deeper']))
