#!/usr/bin/env python3
"""SCRATCH c98.py: see c98.words.txt. Reads the trial film and the base film and the base's kept still's record; writes nothing. No light, no draw, no bar."""
import sys, numpy as np, io, contextlib
FILES = [('the base 1b847a62, his left 1.19', '/tmp/s113/base.film.glb', 2379, 132), ('the trial w13 7a0e61ff, his left 1.07', '/tmp/l11/w13.film.glb', 2252, 126)]
src = open('/tmp/l26/t2_row13k.py').read().split('\n'); cut = next(i for i, l in enumerate(src) if l.startswith('S0 = np.vstack(Ss)'))
def read(glb):
    G = {}; sys.argv = ['t2_row13k.py', '/tmp/t2d/gl', glb, 'x', '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json', 'x', 'x', 'film']
    with contextlib.redirect_stdout(io.StringIO()): exec(compile('\n'.join(src[:cut]), 't2_row13k.py', 'exec'), G)
    np_, glbio, g, b, px, world, posed, PU, SU, TU, box, nearest, facing, aim, dist, fwd = (G[k] for k in ('np', 'glbio', 'g', 'b', 'px', 'world', 'posed', 'PU', 'SU', 'TU', 'box', 'nearest', 'facing', 'aim', 'dist', 'fwd'))
    d = np.linalg.norm(world(PU)[TU].mean(1) - (aim + dist * fwd), axis=1); f = facing(SU, TU); i = np.argsort(d)[: max(len(TU) // 20, 50)]; sg = 1.0 if np.median(f[i]) > 0 else -1.0
    H = glbio.read_draw(g, b, 'head'); SH = px(world(posed(H))); TH = H['idx'].reshape(-1, 3).astype(int); part = np.round(H['attrs']['_PART'].reshape(len(SH), -1)[:, 0]).astype(int)
    tpart = np.array([np.bincount(part[t]).argmax() for t in TH]); Lw = glbio.read_draw(g, b, 'teeth_lower'); SL = px(world(posed(Lw))); TL = Lw['idx'].reshape(-1, 3).astype(int)
    bx = (box[0] - 2, box[1] - 30, box[2] + 2, box[3] + 2); z = lambda n: np.zeros(n, int)
    zh, th = nearest(SH, TH, z(len(TH)), bx, sg, 2)[0]; zl, tl = nearest(SL, TL, z(len(TL)), bx, sg, 2)[0]; zu, tu = nearest(SU, TU, z(len(TU)), bx, sg, 2)[0]
    m = np.minimum(np.minimum(zu, zh), zl); some = m < 1e8; U = some & (zu == m); Lo = some & ~U & (zl == m); Hd = some & ~U & ~Lo; hp = np.where(Hd, tpart[np.clip(th, 0, len(TH) - 1)], -1)
    q = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2).sum((1, 3))
    nU, nS, nH, nG, nT, nL = q(U), q(hp == 0), q(hp == 5), q(hp == 4), q(hp == 3), q(Lo)
    r = nS + nU + nT; gch = nS + nU + nG; bch = nS + nH; skin = (r >= 1) & (gch >= 1) & (bch >= 1)   # the parts' picture: each channel passes 127 at a quarter or more
    return dict(nU=nU, skin=skin, bx=bx, sg=sg)
def cols(D, need):
    o = D['nU'] >= need; out = []
    for c in np.flatnonzero(o.any(0)):
        ys = np.flatnonzero(o[:, c]); top, end = ys[0], ys[-1]; w = np.flatnonzero(D['nU'][top:end + 1, c] == 4); first = top + (w[0] if len(w) else end - top + 1)
        n = int(D['skin'][top:first, c].sum()); out.append((c + D['bx'][0], top + D['bx'][1], end + D['bx'][1], first + D['bx'][1], n))
    return out
R = [(lab, read(glb), pg, pc) for lab, glb, pg, pc in FILES]
base = R[0]; sums = {need: sum(e - t + 1 for _, t, e, _, _ in cols(base[1], need)) for need in (1, 2)}
take = min((1, 2), key=lambda k: abs(sums[k] - base[2])); name = {1: 'A (one place or more)', 2: 'B (two or more)'}
print('THE RULE, by the base: A gives %d px, B gives %d px, the page %d. Taken: %s. The facing kept %+d.' % (sums[1], sums[2], base[2], name[take], base[1]['sg']))
res = {}
for lab, D, pg, pc in R:
    C = cols(D, take); s = sum(e - t + 1 for _, t, e, _, _ in C); ok = abs(s - pg) <= 30 and abs(len(C) - pc) <= 1; res[lab] = (C, ok)
    print('%s: outline page x %d to %d, %d columns, the sum of the column runs %d px (the page: %d px in %d columns). CHECK %s' % (lab, C[0][0], C[-1][0], len(C), s, pg, pc, 'met' if ok else 'MISSED'))
    print('   px inside the outline over the first whole tooth px that the parts\' rule calls skin: %d in %d columns; columns with 3 or more: %d' % (sum(c[4] for c in C), sum(c[4] > 0 for c in C), sum(c[4] >= 3 for c in C)))
    print('   the 8 tallest, page x (box x): px | the outline\'s top y | the first whole tooth px y | the outline\'s end y')
    for c in sorted(C, key=lambda c: -c[4])[:8]: print('   %4d (%3d): %2d | %d | %d | %d' % (c[0], c[0] - 642, c[4], c[1], c[3], c[2]))
(Cb, okb), (Ct, okt) = res[R[0][0]], res[R[1][0]]
if okt and okb:
    t = max(Ct, key=lambda c: c[4]); same = [c for c in Cb if c[0] == t[0]]; fromend = t[0] - Ct[-1][0]; same2 = [c for c in Cb if c[0] - Cb[-1][0] == fromend]
    print('THE COLUMN, a stand-in by files (which px are dark is the light\'s): the trial\'s page x %d (box x %d), %d px, rows y %d to %d; the outline\'s end y %d.' % (t[0], t[0] - 642, t[4], t[1], t[3] - 1, t[2]))
    print('   the base at the same page x: %s' % ('%d px, rows y %d to %d' % (same[0][4], same[0][1], same[0][3] - 1) if same else 'no outline column'))
    print('   the base at the same count of columns from the row\'s end at his left (%d): %s' % (fromend, '%d px at page x %d, rows y %d to %d' % (same2[0][4], same2[0][0], same2[0][1], same2[0][3] - 1) if same2 else 'no outline column'))
else: print('THE CHECK IS MISSED: no column is named.')
