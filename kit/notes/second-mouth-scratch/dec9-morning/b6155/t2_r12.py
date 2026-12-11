# B6155 (6), lines18 page line B: film row 12, a read by files at rest. No make, no draw, no build. Words: r12.words.txt, pushed before this run.
# usage: python3 -B t2_r12.py <piece.film.npz of bcbbbe7c> <base film glb> <the laugh still's record.json>
import sys, io, contextlib, numpy as np
piece, glb, rec = sys.argv[1:4]
src = open('/tmp/l26/t2_row13k.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('h, xa, xb, npx, hid = read(K0, K0)'))
G = {}; sys.argv = ['t2_row13k.py', '/tmp/t2d/gl', glb, 'x', rec, 'x', 'x', 'film']
with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 't2_row13k.py', 'exec'), G)
X, PU, TU, px, world, nearest, sgn, box, z0, side = (G[k] for k in ('X', 'PU', 'TU', 'px', 'world', 'nearest', 'sgn', 'box', 'z0', 'side'))
S_MM = 1.654; FINE = 4
def tenths(h):
    n = len(h); t = round((n - 2) / 10); li = h[1:-1]; a = (len(li) - t) // 2
    return n, t, li[:t].mean(), li[a: a + t].mean(), li[-t:].mean()
def flat(Pmm, T):
    S = np.c_[Pmm[:, 0] * S_MM, -Pmm[:, 1] * S_MM, 1000.0 - Pmm[:, 2]]
    bx = (int(S[:, 0].min()) - 2, int(S[:, 1].min()) - 2, int(S[:, 0].max()) + 2, int(S[:, 1].max()) + 2); cov = None
    for sg in (1.0, -1.0):
        t1 = nearest(S, T, np.zeros(len(T), int), bx, sg, FINE)[0][1]; cov = (t1 >= 0) if cov is None else cov | (t1 >= 0)
    h = cov.sum(0) / FINE; c = np.flatnonzero(h); return h[c[0]: c[-1] + 1]
def say(tag, h, unit_px_per_col):
    n, t, l, m, r = tenths(h)
    print('%s: %.1f px wide (%.1f mm); a tenth %.1f px; picture\'s left %.2f px (%.2f mm), middle %.2f px (%.2f mm), right %.2f px (%.2f mm): %.3f and %.3f' % (
        tag, n * unit_px_per_col, n * unit_px_per_col / S_MM, t * unit_px_per_col, l, l / S_MM, m, m / S_MM, r, r / S_MM, l / m, r / m)); return l / m, r / m
print('THE EYE: my reader\'s laying (t2_row13k.py), the page\'s eye, his face\'s FRONT. His left stands at %s. Flat stages: %.3f px a mm, %d places a px each way.' % (side, S_MM, FINE))
z = np.load(piece, allow_pickle=True); v = z['v'].astype(float); f = z['f'].astype(int); part = z['part']; fp = part[f[:, 0]]
cand = [p for p in np.unique(part) if (fp == p).sum() == 1452]; up = max(cand, key=lambda p: v[part == p, 1].mean())
print('THE MODEL\'S PIECE: %d points, %d triangles; parts of 1452 triangles: %s; the upper teeth taken as part %d (mean y %.1f mm against %s)' % (
    len(v), len(f), cand, up, v[part == up, 1].mean(), ', '.join('%.1f' % v[part == p, 1].mean() for p in cand if p != up)))
r = {}
r[1] = say('1 the model\'s piece, flat from the front', flat(v, f[fp == up]), 1 / FINE)
r[2] = say('2 the base film\'s teeth_upper at rest, flat ', flat(X * 1e3, TU), 1 / FINE)
r[3] = say('3 the same in the laugh\'s face, flat          ', flat(PU * 1e3, TU), 1 / FINE)
S = px(world(PU)); z1, t1 = nearest(S, TU, np.zeros(len(TU), int), box, sgn)[0]; full = t1 >= 0; vis = full & (z1 < z0)
hf = full.sum(0); cf = np.flatnonzero(hf); hv = vis.sum(0); cv = np.flatnonzero(hv)
r[4] = say('4 the whole draw from the page\'s eye          ', hf[cf[0]: cf[-1] + 1].astype(float), 1)
print('  the whole draw on x %d to %d; what is seen on x %d to %d' % (cf[0] + box[0], cf[-1] + box[0], cv[0] + box[0], cv[-1] + box[0]))
r['4s'] = say('4 the whole draw, on the seen columns alone    ', hf[cv[0]: cv[-1] + 1].astype(float), 1)
r[5] = say('5 what is left seen (skin and lower teeth before)', hv[cv[0]: cv[-1] + 1].astype(float), 1)
print('6 the page\'s row as lit: 13.8, 20.5 and 13.7 px: 0.673 and 0.668 (STATED by the page\'s log; not read here). The copy: 0.443 and 0.697 (the test\'s lines 261, 262).')
cols = np.arange(cv[0], cv[-1] + 1); li = cols[1:-1]; t = round((len(cols) - 2) / 10); a = (len(li) - t) // 2
def hid(cc):
    top, bot, ins = [], [], []
    for c in cc:
        fr = np.flatnonzero(full[:, c]); vr = np.flatnonzero(vis[:, c]); h_ = full[:, c] & ~vis[:, c]
        tp = int(h_[: vr[0]].sum()); bt = int(h_[vr[-1] + 1:].sum()); top.append(tp); bot.append(bt); ins.append(int(h_.sum()) - tp - bt)
    return np.mean(top), np.mean(bot), np.mean(ins)
print('THE HIDING, 4 to 5, mean px a column (above the seen run | under it | inside it):')
for nm, cc in (('picture\'s left tenth', li[:t]), ('middle tenth', li[a: a + t]), ('picture\'s right tenth', li[-t:])):
    print('  %-22s %.2f | %.2f | %.2f' % ((nm,) + hid(cc)))
print('THE SUM, end tenth over middle tenth, picture\'s left and right:')
for k, nm in ((1, 'the model\'s piece'), (2, 'after my fit, at rest'), (3, 'in the laugh'), (4, 'from the page\'s eye, whole'), ('4s', 'whole, on the seen columns'), (5, 'seen')):
    print('  %-28s %.3f  %.3f' % (nm, r[k][0], r[k][1]))
print('  %-28s 0.673  0.668   (the page\'s; the bars 0.383 to 0.503 and 0.637 to 0.757)' % 'as lit')
print('ARITHMETIC: at the page\'s middle of 20.5 px the copy\'s 0.443 asks a left end of %.1f px and its bar\'s top %.1f px; the seen end stands %.1f px by this tool.' % (
    0.443 * 20.5, 0.503 * 20.5, tenths(hv[cv[0]: cv[-1] + 1].astype(float))[2]))
print('MY READER\'S CHECK FAILS by its own print (2316 px against the page\'s 2379): these numbers are the tool\'s own and rule nothing on a row.')
