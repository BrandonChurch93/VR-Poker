# c94: t2_row10k.py with the facing found from the upper teeth's own nearest triangles (words c94.words.txt). B6011 (5c), B6015 (4), NOT MET line 7, rough row 10 (with 13, 4, 9 beside): a read by files, no light, no build, no draw. Words: l7r.words.txt, pushed before this run.
# usage: python3 -B t2_row10k.py <dir of glbio.py> <rough.glb> x <the laugh still's record.json> x x rough
# From t2_row13k.py (b6011). Lays the head's draws at the still's face from the page's eye and takes, a column at a time, the last px down where teeth_upper is
# the nearest draw. Low points by the page's rule (tests/world.donnie.mouthpage.test.ts lines 535 to 541). Then the same with upperRowWideIn.rough's
# mouthSmileLeft at other numbers, by fit_mouth.py's rule (the row stands k times as far from x 0 on his left; today 1.06, his right 1.15).
import sys, math, numpy as np
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('class File:'); ns = {'__name__': 'row10k'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
eyeof, nearest, Wm, R, glbio = (ns[k] for k in ('eyeof', 'nearest', 'Wm', 'R', 'glbio'))
g, b = glbio.load(sys.argv[2]); W = R['face']['shapes']; KL0, KR0 = 1.06, 1.15
def posed(D):
    P = D['attrs']['POSITION'].astype(float).copy()
    for n, t in zip(D['names'], D['targets']):
        if W.get(n): P = P + W[n] * t.reshape(-1, 3)
    return P
U = glbio.read_draw(g, b, 'teeth_upper'); X = U['attrs']['POSITION'].astype(float); TU = U['idx'].reshape(-1, 3).astype(int); PU = posed(U)
print('1. THE RULE in the file. teeth_upper: %d points; the still\'s face: %s' % (len(X), {k: v for k, v in W.items() if v}))
for nm, sd, k0 in (('mouthSmileLeft', X[:, 0] > 0, KL0), ('mouthSmileRight', X[:, 0] < 0, KR0)):
    t = U['targets'][U['names'].index(nm)].reshape(-1, 3); nat = t.copy(); nat[sd, 0] -= (k0 - 1) * X[sd, 0]
    print('   %s: %d points on its side; the step less (%.2f - 1) times x: at most %.4f mm in x on its side, %.4f mm in y and z' % (nm, sd.sum(), k0, np.abs(nat[sd, 0]).max() * 1e3, np.abs(nat[sd, 1:]).max() * 1e3))
def stepped(kl):
    P = PU.copy(); L = X[:, 0] > 0; P[L, 0] += W.get('mouthSmileLeft', 0) * (kl - KL0) * X[L, 0]; return P
cam = R['camera']; eye = np.array(cam['placeM'], float); aim = np.array(cam['aimM'], float); dist = np.linalg.norm(eye - aim); fz = Wm[:3, 2] / np.linalg.norm(Wm[:3, 2])
fl = fz.copy(); fl[1] = 0; fl /= np.linalg.norm(fl); ang = lambda v: math.degrees(math.acos(np.clip((eye - aim) @ v / dist, -1, 1)))
fwd = fz if abs(ang(fz) - 2.8) <= abs(ang(fl) - 2.8) else fl
print('2. THE PAGE\'S EYE. The seat\'s eye stands %.2f degrees off his head\'s forward line as it lies, %.2f laid level (the page says 2.8); taken: %s' % (ang(fz), ang(fl), 'as it lies' if fwd is fz else 'laid level'))
pw, ph = R['px']; px = eyeof(aim + dist * fwd, aim, cam['fovDeg'], pw, ph); world = lambda P: (np.c_[P, np.ones(len(P))] @ Wm.T)[:, :3]
def facing(S, T):
    A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; return (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
SU = px(world(PU)); sgn = 1.0 if np.median(facing(SU, TU)[np.argsort(-SU[TU].mean(1)[:, 2])[: len(TU) // 3]]) > 0 else -1.0
_d = np.linalg.norm(world(PU)[TU].mean(1) - (aim + dist * fwd), axis=1); _f = facing(SU, TU); _i = np.argsort(_d)[: max(len(TU) // 20, 50)]; sgn_far = sgn; sgn = 1.0 if np.median(_f[_i]) > 0 else -1.0
print('0. THE FACING KEPT (c94, the one thing changed): %+d by the upper teeth\'s own nearest triangles; the first tool kept %+d' % (sgn, sgn_far))
e0, e1 = SU[:, 0].min(), SU[:, 0].max(); box = (int(e0) - 12, int(SU[:, 1].min()) - 6, int(e1) + 12, int(SU[:, 1].max()) + 6)
side = 'right' if SU[X[:, 0] > 0, 0].mean() > SU[X[:, 0] < 0, 0].mean() else 'left'
print('   his left stands at the picture\'s %s; px a mm across the row %.3f; his left\'s smile weight at this face %.3f' % (side, (e1 - e0) / (np.ptp(PU[:, 0]) * 1e3), W.get('mouthSmileLeft', 0)))
Ss, Ts = [], []; off = 0
for nm in ('head', 'teeth_lower'):
    D = glbio.read_draw(g, b, nm); S = px(world(posed(D))); T = D['idx'].reshape(-1, 3).astype(int); Ss.append(S); Ts.append(T + off); off += len(S)
S0 = np.vstack(Ss); T0 = np.vstack(Ts)
def edge(kl, f):
    # f places a px across (1 = the px themselves); the sample stands at each place's middle
    sc = np.array([f, 1.0, 1.0]); bx = (box[0] * f, box[1], box[2] * f, box[3]); sh = np.zeros(3)   # nearest() reads each place at its middle, so no shift
    z0 = nearest(S0 * sc + sh, T0, np.zeros(len(T0), int), bx, sgn)[0][0]; S = px(world(stepped(kl))) * sc + sh
    z1, t1 = nearest(S, TU, np.zeros(len(TU), int), bx, sgn)[0]; vis = (t1 >= 0) & (z1 < z0); c = np.flatnonzero(vis.any(0))
    ends = np.array([np.flatnonzero(vis[:, i]).max() for i in range(c[0], c[-1] + 1) if vis[:, i].any()]); return ends, c[0], c[-1], int(vis.sum()), len(c) == c[-1] - c[0] + 1
def runs(e):
    out = []; i = 0
    while i < len(e):
        j = i
        while j + 1 < len(e) and e[j + 1] == e[i]: j += 1
        out.append((i, j, int(e[i]))); i = j + 1
    return out
def lows(e):
    r = runs(e); return [(a, c, y) for k, (a, c, y) in enumerate(r) if 0 < k < len(r) - 1 and r[k - 1][2] < y and r[k + 1][2] < y], max(c - a + 1 for a, c, y in r)
e, xa, xb, npx, whole = edge(KL0, 1); lw, lev = lows(e); PAGE = [(24, 28), (47, 84), (101, 104)]
print('3. THE CHECK at 1.06 and 1.15. The page on wr2: outline 2266 px in 125 columns; level run 38; low points at columns 24 to 28, 47 to 84, 101 to 104 from the row\'s first.')
print('   the tool: %d px in %d columns (x %d to %d of my box%s); level run %d; low points: %s' % (npx, len(e), xa, xb, '' if whole else '; a column with no tooth px inside', lev, '; '.join('%d to %d' % (a, c) for a, c, y in lw)))
print('   the page\'s edge by column: 86 100 100 101 101 101 101 101 101 101 101 102 102 102 102 103 103 103 103 103 103 103 103 104 105 105 105 105 105 104 104 104 104 104 105 ... (y from the box\'s top)')
print('   the tool\'s edge by column, from its own lowest row up, picture\'s left to right: ' + ' '.join(str(int(v - e.max() + 109)) for v in e))
okc = len(e) == 125 and [(a, c) for a, c, y in lw] == PAGE
print('   THE CHECK %s' % ('PASSES: 125 columns and the three low points to the column' if okc else 'FAILS: the tool rules nothing on row 10; the steps below are printed as its own numbers alone'))
def tipw(kl):
    e8, a8, b8, _, _ = edge(kl, 8); l8, _ = lows(e8); n8 = len(e8)
    hi = [(a, c) for a, c, y in l8 if a > 0.7 * n8 and c < 0.92 * n8] if side == 'right' else [(a, c) for a, c, y in l8 if c < 0.3 * n8 and a > 0.08 * n8]
    lo = [(a, c) for a, c, y in l8 if c < 0.3 * n8 and a > 0.08 * n8] if side == 'right' else [(a, c) for a, c, y in l8 if a > 0.7 * n8 and c < 0.92 * n8]
    return '; '.join('%.3f px (%.3f to %.3f px from the row\'s first column at 1.06)' % ((c - a + 1) / 8.0, (a + a8) / 8.0 - xa, (c + 1 + a8) / 8.0 - xa) for a, c in hi) or 'none found', '; '.join('%.3f px' % ((c - a + 1) / 8.0) for a, c in lo) or 'none found', [(c - a + 1) / 8.0 for a, c in hi]
def line(kl):
    ee, a, b_, n_, wh = edge(kl, 1); l, lv = lows(ee); n = len(ee); outer = max(1, round(n * 0.08)); ins = [(p, q) for p, q, y in l if p >= outer and q <= n - 1 - outer]
    pts = [(p, q) for p, q in ins if q - p + 1 <= 4]; st = int((np.abs(np.diff(ee[outer: n - outer])) >= 3).sum()); d = (b_ - xb) if side == 'right' else (xa - a)
    t_his_left, t_his_right, w = tipw(kl); tip = [(p, q) for p, q in ins if (p > 0.7 * n if side == 'right' else q < 0.3 * n)]
    lit = 121 + d; dk = 26 - d; s13 = abs(dk / 162 - 0.168) <= 0.04 and abs(lit / 162 - 0.735) <= 0.04
    cols = max((q - p + 1 for p, q in tip), default=0); room = bool(w) and min(w) >= 5.5
    verdict = 'ROW 10 RECKONED MET with room' if (not pts and st == 0 and cols >= 5 and room) else ('row 10 UNKNOWN: no point of 4 or fewer by columns, but under half a px of room' if (not pts and st == 0) else 'row 10 RED by the tool')
    print('   his left %.2f: %d columns; the end at his left out by %d px; low points %s; inside the row of 4 columns or fewer: %d, steps of 3 px: %d; the tip at his left %d columns, by eighths %s; his right\'s %s. %s. Row 13 reckoned: the row %d px %.3f, the dark at his left %d px %.3f: %s. Beside: level run %d, low points %d.' % (
        kl, n, d, ' '.join('%d-%d' % (p, q) for p, q, y in l), len(pts), st, cols, t_his_left, t_his_right, verdict, lit, lit / 162, dk, dk / 162, 'holds' if s13 else 'RED', lv, len(l)))
    return (not pts and st == 0 and cols >= 5 and room) and s13
print('4. THE STEPS, his left alone (his right at 1.15). Row 13 holds while the row stands at 125 px or under (0.775 of 162) and the dark at his left at 21 px or over (0.128).'); met = []
for kl in (1.00, 1.03, 1.05, 1.06, 1.07, 1.08, 1.09, 1.10, 1.12, 1.14, 1.16, 1.19, 1.25, 1.30):
    if line(kl): met.append('%.2f' % kl)
print('5. STEPS THAT RECKON MET ON ROW 10 WITH ROOM AND HOLD ROW 13 (takings named in the words; UNKNOWN on a draw): %s' % (', '.join(met) or 'none'))
