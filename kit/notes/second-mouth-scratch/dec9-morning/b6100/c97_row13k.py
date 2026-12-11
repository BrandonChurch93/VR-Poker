# c97: t2_row13k.py with the facing found from the upper teeth's own nearest triangles (words c97.words.txt). B6011 (5c), NOT MET line 7, film rows 13, 5, 9, 12: a read by files, no light, no build, no draw. Words: l7.words.txt, pushed before this run.
# usage: python3 -B t2_row13k.py <dir of glbio.py> <film.glb> x <still's record.json> x x film
# Lays the head's draws at the still's face from the page's eye (the seat's eye turned about the aim onto the head's forward line) and counts, a column at a
# time, the px where teeth_upper is the nearest draw. Then the same with the knob upperRowWideIn.film at lower numbers, by fit_mouth.py's own rule
# (in mouthSmileLeft / mouthSmileRight the row stands k times as far from x 0 on that side; today 1.19).
import sys, math, numpy as np
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('class File:'); ns = {'__name__': 'row13k'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
eyeof, nearest, Wm, R, glbio = (ns[k] for k in ('eyeof', 'nearest', 'Wm', 'R', 'glbio'))
g, b = glbio.load(sys.argv[2]); W = R['face']['shapes']; K0 = 1.19
def posed(D):
    P = D['attrs']['POSITION'].astype(float).copy()
    for n, t in zip(D['names'], D['targets']):
        if W.get(n): P = P + W[n] * t.reshape(-1, 3)
    return P
U = glbio.read_draw(g, b, 'teeth_upper'); X = U['attrs']['POSITION'].astype(float); TU = U['idx'].reshape(-1, 3).astype(int); PU = posed(U)
print('1. THE RULE in the file. teeth_upper: %d points, shapes %s; the still\'s face: %s' % (len(X), U['names'], {k: v for k, v in W.items() if v}))
for nm, sd in (('mouthSmileLeft', X[:, 0] > 0), ('mouthSmileRight', X[:, 0] < 0)):
    t = U['targets'][U['names'].index(nm)].reshape(-1, 3); nat = t.copy(); nat[sd, 0] -= (K0 - 1) * X[sd, 0]
    print('   %s: %d points on its side; the step less (1.19 - 1) times x: at most %.4f mm in x on its side, %.4f mm in y and z; off its side the step is at most %.4f mm' % (
        nm, sd.sum(), np.abs(nat[sd, 0]).max() * 1e3, np.abs(nat[sd, 1:]).max() * 1e3, np.abs(t[~sd]).max() * 1e3 if (~sd).any() else 0))
def stepped(kl, kr):
    P = PU.copy(); L = X[:, 0] > 0; Rr = X[:, 0] < 0
    P[L, 0] += W.get('mouthSmileLeft', 0) * (kl - K0) * X[L, 0]; P[Rr, 0] += W.get('mouthSmileRight', 0) * (kr - K0) * X[Rr, 0]; return P
cam = R['camera']; eye = np.array(cam['placeM'], float); aim = np.array(cam['aimM'], float); dist = np.linalg.norm(eye - aim); fz = Wm[:3, 2] / np.linalg.norm(Wm[:3, 2])
fl = fz.copy(); fl[1] = 0; fl /= np.linalg.norm(fl); ang = lambda v: math.degrees(math.acos(np.clip((eye - aim) @ v / dist, -1, 1)))
print('2. THE PAGE\'S EYE. The seat\'s eye stands %.2f degrees off his head\'s forward line as it lies and %.2f degrees off that line laid level; the page\'s words say 2.8.' % (ang(fz), ang(fl)))
fwd = fz if abs(ang(fz) - 2.8) <= abs(ang(fl) - 2.8) else fl; print('   taken: %s; the eye %.0f mm from the aim' % ('the line as it lies' if fwd is fz else 'the line laid level', dist * 1e3))
pw, ph = R['px']; px = eyeof(aim + dist * fwd, aim, cam['fovDeg'], pw, ph); world = lambda P: (np.c_[P, np.ones(len(P))] @ Wm.T)[:, :3]
def facing(S, T):
    A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; return (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
SU = px(world(PU)); sgn = 1.0 if np.median(facing(SU, TU)[np.argsort(-SU[TU].mean(1)[:, 2])[: len(TU) // 3]]) > 0 else -1.0
_d = np.linalg.norm(world(PU)[TU].mean(1) - (aim + dist * fwd), axis=1); _f = facing(SU, TU); _i = np.argsort(_d)[: max(len(TU) // 20, 50)]; sgn_far = sgn; sgn = 1.0 if np.median(_f[_i]) > 0 else -1.0
print('0. THE FACING KEPT (c97, the one thing changed): %+d by the upper teeth\'s own nearest triangles; the first tool kept %+d' % (sgn, sgn_far))
e0, e1 = SU[:, 0].min(), SU[:, 0].max(); box = (int(e0) - 6, int(SU[:, 1].min()) - 6, int(e1) + 6, int(SU[:, 1].max()) + 6)
side = 'the picture\'s right' if SU[X[:, 0] > 0, 0].mean() > SU[X[:, 0] < 0, 0].mean() else 'the picture\'s left'
print('   his left stands at %s; px a mm across the row %.3f; the box read x %d to %d, y %d to %d' % (side, (e1 - e0) / (np.ptp(PU[:, 0]) * 1e3), box[0], box[2], box[1], box[3]))
Ss, Ts = [], []; off = 0
for nm in ('head', 'teeth_lower'):
    D = glbio.read_draw(g, b, nm); S = px(world(posed(D))); T = D['idx'].reshape(-1, 3).astype(int); Ss.append(S); Ts.append(T + off); off += len(S)
S0 = np.vstack(Ss); T0 = np.vstack(Ts); z0 = nearest(S0, T0, np.zeros(len(T0), int), box, sgn)[0][0]
def read(kl, kr):
    S = px(world(stepped(kl, kr))); z1, t1 = nearest(S, TU, np.zeros(len(TU), int), box, sgn)[0]; vis = (t1 >= 0) & (z1 < z0); h = vis.sum(0); c = np.flatnonzero(h)
    return h[c[0]: c[-1] + 1], c[0] + box[0], c[-1] + box[0], int(vis.sum()), int(((t1 >= 0) & ~vis).sum())
def counts(h):
    n = len(h); bd = round(n / 6); o8 = round(0.08 * n); t10 = round((n - 2) / 10); m = h[round(n / 3): n - round(n / 3)].mean(); li = h[1:-1]; mid = li[(len(li) - t10) // 2: (len(li) - t10) // 2 + t10].mean()
    return dict(n=n, bd=bd, bl=h[:bd].mean(), br=h[-bd:].mean(), m=m, o8=o8, ol=h[:o8].mean(), orr=h[-o8:].mean(), t10=t10, tl=li[:t10].mean(), tr=li[-t10:].mean(), tm=mid)
h, xa, xb, npx, hid = read(K0, K0); c = counts(h)
print('3. THE CHECK at 1.19 and 1.19. The page\'s own: outline 2379 px in 132 columns; end bands 15.5 and 16.5 px over a middle of 20.5 px (22 columns a band); the outermost 11 columns 14.6 and 16.5 px.')
print('   the tool: outline %d px in %d columns (x %d to %d; %d px of the draw hidden); end bands %.1f and %.1f px over a middle of %.1f px (%d columns a band): %.3f and %.3f; the outermost %d columns %.1f and %.1f px: %.3f and %.3f' % (
    npx, c['n'], xa, xb, hid, c['bl'], c['br'], c['m'], c['bd'], c['bl'] / c['m'], c['br'] / c['m'], c['o8'], c['ol'], c['orr'], c['ol'] / c['m'], c['orr'] / c['m']))
print('   beside, no bar: by the outline the end tenths %.1f and %.1f px over the middle tenth\'s %.1f (%d columns a tenth): %.3f and %.3f; the page\'s row as lit reads 13.8 and 13.7 over 20.5: 0.673 and 0.668' % (c['tl'], c['tr'], c['tm'], c['t10'], c['tl'] / c['tm'], c['tr'] / c['tm']))
okc = abs(c['n'] - 132) <= 1 and all(abs(a - b_) <= 0.5 for a, b_ in ((c['bl'], 15.5), (c['br'], 16.5), (c['m'], 20.5), (c['ol'], 14.6), (c['orr'], 16.5)))
print('   THE CHECK %s' % ('PASSES: every count within 0.5 px, the columns within 1' if okc else 'FAILS: the tool rules nothing on rows 5 and 9; the steps below are printed as its own numbers alone'))
print('   the end columns\' heights, the outermost 14 at each end, picture\'s left then right: %s | %s' % (' '.join(str(int(v)) for v in h[:14]), ' '.join(str(int(v)) for v in h[-14:])))
left_is_his = 'left' if side.endswith('right') else 'right'
def line(kl, kr):
    hh, a, b_, n_, _ = read(kl, kr); d = counts(hh); dl, dr = a - xa, xb - b_; lit = 130 - dl - dr; sl, sr, sw = (12 + dl) / 157, (15 + dr) / 157, lit / 157
    m13 = (abs(sl - 0.097) <= 0.04, abs(sr - 0.168) <= 0.04, abs(sw - 0.735) <= 0.04)
    r5 = (d['bl'] / d['m'], d['br'] / d['m']); r9 = (d['ol'] / d['m'], d['orr'] / d['m']); r12 = (d['tl'] / d['tm'], d['tr'] / d['tm'])
    print('   his left %.2f, his right %.2f: outline %d px in %d columns; its ends in by %d px (picture\'s left) and %d px (right). Row 13 reckoned: dark %d and %d px of 157: %.3f %s, %.3f %s; the row %d px: %.3f %s. By the outline: end bands %.3f and %.3f (row 5; today the tool %.3f and %.3f); outer 8 in 100 %.3f and %.3f (row 9); end tenths %.3f and %.3f (no bar reads the outline here)%s' % (
        kl, kr, n_, d['n'], dl, dr, 12 + dl, 15 + dr, sl, 'met' if m13[0] else 'MISSED', sr, 'met' if m13[1] else 'MISSED', lit, sw, 'met' if m13[2] else 'MISSED', r5[0], r5[1], c['bl'] / c['m'], c['br'] / c['m'], r9[0], r9[1], r12[0], r12[1],
        '   ROW 13 RECKONED MET AT ALL THREE' if all(m13) else '')); return all(m13)
print('4. THE STEPS, his left alone (his right at 1.19). His right is at the picture\'s %s.' % left_is_his)
for kl in (1.17, 1.15, 1.13, 1.11, 1.09, 1.07, 1.05): line(kl, K0)
print('5. THE STEPS, his right alone (his left at 1.19).')
for kr in (1.17, 1.15, 1.13, 1.11, 1.09, 1.07, 1.05): line(K0, kr)
print('6. BOTH SIDES.'); met = []
for kl in (1.15, 1.13, 1.11, 1.09, 1.07):
    for kr in (1.17, 1.15, 1.13, 1.11, 1.09, 1.07):
        if line(kl, kr): met.append('his left %.2f his right %.2f' % (kl, kr))
print('   STEPS THAT RECKON ROW 13 MET AT ALL THREE (takings named in the words; UNKNOWN on a draw): %s' % (', '.join(met) or 'none'))
