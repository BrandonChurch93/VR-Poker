#!/usr/bin/env python3
# c179.py <c160's own eight words, the print limit sixth>  -- B6856 (4) as B6866 words it: by file alone. No draw, no make.
# Writes nothing. Meets nothing. Names no value for the game.
# c172's read (the normal's dot with the way to the felt's point, against hfFelt's low edge 0.20; base stored, trial stored,
# trial own by its NORMAL steps; each of the nine steps taken out, and alone) over EVERY px of row 1's block:
# screen x 774..905, y 518..558 (132 x 41 = 5,412 px; box x = screen x - 642).
# c172 took each px' point G from the page's own ray list (26 px). Here G is MADE: the hit triangle's three world points
# (the base film's points moved by the still's weights, as c123 sets them) summed by the hit's weights.
# Controls at the 26 listed px: the same triangle as c160's front(); G made against the page's G; the dots against c172's.
# NOT READ: whether the page draws another thing in front of the head at a px (hair, a hand, a card); which px the page
# counts as skin. Only the head and the two teeth pieces are sorted by depth here, as in c123's front().
import sys, json, time
import numpy as np
T_START = time.time()
SRC0 = open('/tmp/l99/c160.py').read().split('\n')
a0 = [k for k, s in enumerate(SRC0) if s.startswith('import sys')][0]; b0 = [k for k, s in enumerate(SRC0) if s.startswith('# (c) the px')][0]
exec('\n'.join(SRC0[a0:b0]))
np.seterr(all='ignore')
keep = [s for s in lines if s.startswith('CONTROL: ')]; lines.clear(); lines.extend(keep)
EDGE = 0.20; X0, X1, Y0, Y1 = 774, 905, 518, 558
keepJ2, keepBIN2 = J, BIN
J = json.loads(raw_[20:20 + jl_]); BIN = raw_[20 + jl_ + 8:]
steps = []
for k_, t_ in enumerate(pp_.get('targets', [])):
    if k_ < len(names_) and names_[k_] in wts and wts[names_[k_]] != 0 and 'NORMAL' in t_:
        d_ = acc(t_['NORMAL']).copy()
        if float(np.abs(d_).max()) > 0: steps.append((names_[k_], float(wts[names_[k_]]), d_))
J, BIN = keepJ2, keepBIN2
alone = [unit(tN + w_ * d_) for nm_, w_, d_ in steps]; without = [unit(tNs - w_ * d_) for nm_, w_, d_ in steps]
PARTS = ('head', 'teeth_upper', 'teeth_lower'); cull = {}
for nm in PARTS:
    d = D[nm]; T = d['px'][d['tri']]; lo = T.min(axis=1); hi = T.max(axis=1)
    ok = np.isfinite(T).all(axis=(1, 2)) & (hi[:, 0] >= X0) & (lo[:, 0] <= X1 + 1) & (hi[:, 1] >= Y0) & (lo[:, 1] <= Y1 + 1)
    idx = np.where(ok)[0]; cull[nm] = (idx, T[idx])
def front2(x, y):
    best = None
    for nm in PARTS:
        idx, T = cull[nm]
        if len(idx) == 0: continue
        a, b, c = T[:, 0], T[:, 1], T[:, 2]
        den = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1]); den = np.where(np.abs(den) < 1e-12, np.nan, den)
        w0 = ((b[:, 1] - c[:, 1]) * (x - c[:, 0]) + (c[:, 0] - b[:, 0]) * (y - c[:, 1])) / den; w1 = ((c[:, 1] - a[:, 1]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (y - c[:, 1])) / den; w2 = 1 - w0 - w1
        for k in np.where((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]:
            t = int(idx[k]); i = D[nm]['tri'][t]; z = w0[k] * D[nm]['z'][i[0]] + w1[k] * D[nm]['z'][i[1]] + w2[k] * D[nm]['z'][i[2]]
            if best is None or z < best[0]: best = (z, nm, t, (float(w0[k]), float(w1[k]), float(w2[k])))
    return best
HT = D['head']['tri']; HW = D['head']['W']
def read(t, w, G):
    i = HT[t]; rest = w[0] * P0[i[0]] + w[1] * P0[i[1]] + w[2] * P0[i[2]]; tf = FELT - G; tf = tf / np.linalg.norm(tf)
    def nv(N):
        v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; v = v / np.linalg.norm(v); n = NM @ v; return v, n / np.linalg.norm(n)
    def at(N):
        v, n = nv(N); f = felt(G, n, v, rest); return float(n @ tf), f['fe']
    def dot(N): return float(nv(N)[1] @ tf)
    return dict(base=at(N0), st=at(NS0), own=at(NS), alone=[dot(N) for N in alone], wo=[dot(N) for N in without])
def made(t, w): i = HT[t]; return w[0] * HW[i[0]] + w[1] * HW[i[1]] + w[2] * HW[i[2]]
# controls at the listed px
same = 0; gap = []; c7 = []; c19 = []
for x, y, r in rows:
    f1 = front(x + 642 + 0.5, y + 0.5); f2 = front2(x + 642 + 0.5, y + 0.5)
    same += 1 if (f2 is not None and f1[1] == f2[1] and f1[2] == f2[2]) else 0
    if f2 is None or f2[1] != 'head': continue
    G2 = made(f2[2], f2[3]); gap.append(float(np.linalg.norm(G2 - r['G'])) * 1000.0); q = read(f2[2], f2[3], G2)
    if x >= 256: c7.append(q)
    if x <= 142: c19.append(q)
mm = lambda v: float(np.mean(v)) if len(v) else float('nan')
out('CONTROLS at the %d listed px: the same triangle as c160\'s front() at %d; G made stands from the page\'s G by at most %.3f (mean %.3f) in thousandths of the world\'s unit' % (len(rows), same, max(gap) if gap else float('nan'), mm(gap)))
out('CONTROLS, the dots with G made: +x end (%d px) base %.3f, trial stored %.3f, trial own %.3f, under the edge %d, %d, %d (c172: 0.582, 0.582, 0.118; 0, 0, 6); low end (%d px) base %.3f, trial own %.3f (c172: 0.862, 0.856)' % (
    len(c7), mm([q['base'][0] for q in c7]), mm([q['st'][0] for q in c7]), mm([q['own'][0] for q in c7]), sum(1 for q in c7 if q['base'][0] < EDGE), sum(1 for q in c7 if q['st'][0] < EDGE), sum(1 for q in c7 if q['own'][0] < EDGE),
    len(c19), mm([q['base'][0] for q in c19]), mm([q['own'][0] for q in c19])))
# the whole block
cnt = dict(head=0, teeth_upper=0, teeth_lower=0, none=0); res = []
for sy in range(Y0, Y1 + 1):
    for sx in range(X0, X1 + 1):
        f = front2(sx + 0.5, sy + 0.5)
        if f is None: cnt['none'] += 1; continue
        cnt[f[1]] += 1
        if f[1] != 'head': continue
        q = read(f[2], f[3], made(f[2], f[3])); q['x'] = sx - 642; q['y'] = sy; res.append(q)
n = len(res); ub = [q for q in res if q['base'][0] < EDGE]; us = [q for q in res if q['st'][0] < EDGE]; uo = [q for q in res if q['own'][0] < EDGE]
new = [q for q in res if q['own'][0] < EDGE and q['base'][0] >= EDGE]; gone = [q for q in res if q['own'][0] >= EDGE and q['base'][0] < EDGE]
out('BLOCK, %d px (screen x %d..%d, y %d..%d): in front by depth: head %d, teeth_upper %d, teeth_lower %d, none of the three %d' % ((X1 - X0 + 1) * (Y1 - Y0 + 1), X0, X1, Y0, Y1, cnt['head'], cnt['teeth_upper'], cnt['teeth_lower'], cnt['none']))
out('HEAD PX %d: the dot under the low edge %.2f: base %d, trial stored %d, trial own %d. Mean dot: base %.3f, trial stored %.3f, trial own %.3f. Mean hfFelt: base %.3f, trial own %.3f' % (
    n, EDGE, len(ub), len(us), len(uo), mm([q['base'][0] for q in res]), mm([q['st'][0] for q in res]), mm([q['own'][0] for q in res]), mm([q['base'][1] for q in res]), mm([q['own'][1] for q in res])))
out('UNDER THE EDGE by the trial\'s own and not by the base: %d px (mean dot base %.3f, own %.3f). Under by the base and not by the trial\'s own: %d. Under by both: %d' % (
    len(new), mm([q['base'][0] for q in new]), mm([q['own'][0] for q in new]), len(gone), len(uo) - len(new)))
for k, (nm_, w_, d_) in enumerate(steps):
    back = sum(1 for q in new if q['wo'][k] >= EDGE); al = sum(1 for q in res if q['alone'][k] < EDGE and q['base'][0] >= EDGE)
    out('SHAPE %s (weight %.3f): its step taken out, %d of the %d px stand over the edge again (mean dot %.3f); its step alone takes %d px under that the base has over (mean dot over the head px %.3f)' % (
        nm_, w_, back, len(new), mm([q['wo'][k] for q in new]), al, mm([q['alone'][k] for q in res])))
BAND = 22
for b0_ in range(132, 264, BAND):
    sel = [q for q in res if b0_ <= q['x'] < b0_ + BAND]
    out('BAND box x %d..%d: head px %d; under the edge base %d, trial stored %d, trial own %d; mean dot base %.3f, own %.3f; mean hfFelt base %.3f, own %.3f' % (
        b0_, b0_ + BAND - 1, len(sel), sum(1 for q in sel if q['base'][0] < EDGE), sum(1 for q in sel if q['st'][0] < EDGE), sum(1 for q in sel if q['own'][0] < EDGE),
        mm([q['base'][0] for q in sel]), mm([q['own'][0] for q in sel]), mm([q['base'][1] for q in sel]), mm([q['own'][1] for q in sel])))
for y0_ in range(Y0, Y1 + 1, 7):
    sel = [q for q in res if y0_ <= q['y'] < y0_ + 7]
    out('ROWS screen y %d..%d: head px %d; under the edge base %d, trial own %d; mean dot base %.3f, own %.3f' % (
        y0_, min(y0_ + 6, Y1), len(sel), sum(1 for q in sel if q['base'][0] < EDGE), sum(1 for q in sel if q['own'][0] < EDGE), mm([q['base'][0] for q in sel]), mm([q['own'][0] for q in sel])))
out('NOT READ: whether the page draws another thing in front of the head at a px; which px the page counts as skin. A sum on files, not a draw. It meets nothing.')
out('SECONDS by the tool\'s own count: %.1f' % (time.time() - T_START))
out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
done()
