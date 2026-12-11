# B6011 (5c), NOT MET line 7, rough row 10, read (b): t2_row10k.py with each px read at the four usual sample places. Words: l7r2.words.txt, pushed before this run.
# usage: python3 -B t2_row10s.py <dir of glbio.py> <rough.glb> <the page's kept log> <the laugh still's record.json> x x rough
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
e0, e1 = SU[:, 0].min(), SU[:, 0].max(); box = (int(e0) - 12, int(SU[:, 1].min()) - 6, int(e1) + 12, int(SU[:, 1].max()) + 6)
side = 'right' if SU[X[:, 0] > 0, 0].mean() > SU[X[:, 0] < 0, 0].mean() else 'left'
print('   his left stands at the picture\'s %s; px a mm across the row %.3f; his left\'s smile weight at this face %.3f' % (side, (e1 - e0) / (np.ptp(PU[:, 0]) * 1e3), W.get('mouthSmileLeft', 0)))
Ss, Ts = [], []; off = 0
for nm in ('head', 'teeth_lower'):
    D = glbio.read_draw(g, b, nm); S = px(world(posed(D))); T = D['idx'].reshape(-1, 3).astype(int); Ss.append(S); Ts.append(T + off); off += len(S)
S0 = np.vstack(Ss); T0 = np.vstack(Ts)
import re
pl = [l for l in re.sub(r'\x1b\[[0-9;]*m', '', open(sys.argv[3]).read()).split('\n') if 'rough lower edge by column' in l][0]
PAGE = np.array([int(v) for v in pl.split('in each column:')[1].split()]); Z = lambda n: np.zeros(n, int)
PLACES = [(1, 0), (3, 1), (0, 2), (2, 3)]   # of a 4 x 4 grid of a px: x .375 y .125, .875 .375, .125 .625, .625 .875
RULES = [(1, False), (2, False), (1, True), (2, True)]; name = lambda r: '%d of 4, the places %s' % (r[0], 'turned over' if r[1] else 'as written')
Z0 = {}
def cover(kl, d):
    # how many of the four places of each px stand on the tooth (his upper teeth nearest, nothing of his head or lower teeth before); the picture moved d px across
    sh = np.array([d, 0, 0])
    if d not in Z0: Z0[d] = nearest(S0 + sh, T0, Z(len(T0)), box, sgn, 4)[0][0]
    z1, t1 = nearest(px(world(stepped(kl))) + sh, TU, Z(len(TU)), box, sgn, 4)[0]; v = (t1 >= 0) & (z1 < Z0[d])
    return [sum(v[(3 - gy if fl else gy)::4, gx::4].astype(int) for gx, gy in PLACES) for fl in (False, True)]
def piece(m):
    # the page's rule: the px that hang together by their sides; the piece with the most px is the row
    lab = np.zeros(m.shape, int); best = (0, 0); n = 0
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x]: continue
        n += 1; lab[y, x] = n; st = [(y, x)]; c = 0
        while st:
            a, b_ = st.pop(); c += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                p, q = a + dy, b_ + dx
                if 0 <= p < m.shape[0] and 0 <= q < m.shape[1] and m[p, q] and not lab[p, q]: lab[p, q] = n; st.append((p, q))
        if c > best[0]: best = (c, n)
    return lab == best[1], n
def edge(cv, rule):
    m, n = piece(cv[1 if rule[1] else 0] >= rule[0]); c = np.flatnonzero(m.any(0)); ends = np.array([np.flatnonzero(m[:, i]).max() for i in range(c[0], c[-1] + 1)]) if len(c) == c[-1] - c[0] + 1 else np.array([0])
    return ends, int(c[0]), int(c[-1]), int(m.sum())
def runs(e):
    out = []; i = 0
    while i < len(e):
        j = i
        while j + 1 < len(e) and e[j + 1] == e[i]: j += 1
        out.append((i, j, int(e[i]))); i = j + 1
    return out
def lows(e):
    r = runs(e); return [(a, c) for k, (a, c, y) in enumerate(r) if 0 < k < len(r) - 1 and r[k - 1][2] < y and r[k + 1][2] < y], max(c - a + 1 for a, c, y in r)
print('3. THE CHECK at 1.06 and 1.15, the picture as it lies. The page on wr2: 2266 px in %d columns; its edge by column from the log.' % len(PAGE)); cv0 = cover(KL0, 0.0); passed = []; base = {}
for r in RULES:
    e, xa, xb, npx = edge(cv0, r); lw, lev = lows(e); same = len(e) == len(PAGE) and bool(((e - e.max()) == (PAGE - PAGE.max())).all())
    dif = int(((e - e.max()) != (PAGE - PAGE.max())).sum()) if len(e) == len(PAGE) else -1
    print('   rule %s: %d px in %d columns; level run %d; low points %s; columns whose height differs from the page\'s: %s. %s' % (name(r), npx, len(e), lev, ' '.join('%d-%d' % l for l in lw), dif if dif >= 0 else 'not counted, the columns differ in number', 'PASSES' if same else 'fails'))
    if same: passed.append(r); base[r] = (xa, xb)
print('   beside, no ruling: the same at 8 places of the picture across a px, columns that differ from the page\'s (x = not the page\'s number of columns):')
for r in RULES:
    row = []
    for i in range(8):
        e = edge(cover(KL0, i / 8.0) if i else cv0, r)[0]; row.append(str(int(((e - e.max()) != (PAGE - PAGE.max())).sum())) if len(e) == len(PAGE) else 'x')
    print('      rule %s: %s' % (name(r), ' '.join(row)))
if not passed: print('   THE CHECK FAILS: no rule of the four gives back the page\'s edge column for column. The tool rules nothing on row 10. No steps are read.'); sys.exit(0)
print('   THE CHECK PASSES by: %s' % '; '.join(name(r) for r in passed))
print('4. THE STEPS, his left alone (his right at 1.15), by each rule that passed. Row 13 holds while the row stands at 125 px or under and the dark at his left at 21 px or over.'); met = {r: [] for r in passed}
for kl in (1.00, 1.03, 1.05, 1.06, 1.07, 1.08, 1.09, 1.10, 1.12, 1.14, 1.16, 1.19, 1.25, 1.30):
    cvs = [cover(kl, i / 8.0) for i in range(8)]
    for r in passed:
        ok8 = []; tips = []; d = 0
        for i in range(8):
            e, a, b_, _ = edge(cvs[i], r); l, lv = lows(e); n = len(e); outer = max(1, round(n * 0.08)); ins = [(p, q) for p, q in l if p >= outer and q <= n - 1 - outer]
            st = int((np.abs(np.diff(e[outer: n - outer])) >= 3).sum()); pts = [(p, q) for p, q in ins if q - p + 1 <= 4]; ok8.append(not pts and st == 0)
            tip = [q - p + 1 for p, q in ins if (p > 0.7 * n if side == 'right' else q < 0.3 * n)]; tips.append(str(max(tip)) if tip else '-')
            if i == 0: d = (b_ - base[r][1]) if side == 'right' else (base[r][0] - a); l0 = l; lv0 = lv
        lit = 121 + d; dk = 26 - d; s13 = abs(dk / 162 - 0.168) <= 0.04 and abs(lit / 162 - 0.735) <= 0.04; k8 = sum(ok8)
        print('   his left %.2f, rule %s: row 10 reads met at %d of the 8 places (%s); the tip at his left in columns at the 8: %s; at the picture as it lies: low points %s, level run %d, the end at his left out by %d px. Row 13 reckoned: the row %d px %.3f, the dark %d px %.3f: %s.' % (
            kl, name(r), k8, 'MET AT ALL 8' if k8 == 8 else ('hangs on the px' if k8 else 'RED at all 8'), ' '.join(tips), ' '.join('%d-%d' % x for x in l0), lv0, d, lit, lit / 162, dk, dk / 162, 'holds' if s13 else 'RED'))
        if k8 == 8 and s13: met[r].append('%.2f' % kl)
both = sorted(set.intersection(*[set(v) for v in met.values()]))
print('5. STEPS THAT RECKON ROW 10 MET AT ALL 8 PLACES AND HOLD ROW 13, by every rule that passed (UNKNOWN on a draw): %s' % (', '.join(both) or 'none'))
