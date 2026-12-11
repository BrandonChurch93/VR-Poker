#!/usr/bin/env python3
"""SCRATCH a7.py: see a7.words.txt; a4.py's head down to its three reads, then a window over the whole mouth. SCRATCH a4.py: see a4.words.txt (B6127 (5)(a)). By files alone. The head's draw on three films: bcbbbe7c's, the tip's, and the head's own film at 708fd2123
(bcbbbe7c's parent, before the mouth), each posed and put to page px by the one eye c98.py's reader builds from bcbbbe7c's film. For the skin points within 40 px
of each end of the upper row: which differ between bcbbbe7c's and the tip's, where they stand, at rest or in the shapes, and whether the head's own film holds
them where bcbbbe7c's film does. Reads three film files; writes nothing. No light, no draw, no bar."""
import sys, io, contextlib, numpy as np
BASE, TIP, HEAD = '/tmp/s113/base.film.glb', '/tmp/s113/tip/donnie-head.film.glb', '/tmp/l99/head708.film.glb'
HLAB = "the head's film at 708fd2123"
if len(sys.argv) > 2: HEAD, HLAB = sys.argv[1], sys.argv[2]   # a4b: another head's own film, named
src = open('/tmp/l98/c98.py').read(); cut = src.index('R = [(lab, read(glb), pg, pc)')
b = 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'; assert src.count(b) == 1
src = src[:cut].replace(b, 'return dict(nU=nU, skin=skin, bx=bx, sg=sg, posed=posed, world=world, px=px, glbio=glbio)')
G = {}
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G)
D = G['read'](BASE); C = G['cols'](D, 2); posed, world, px, glbio = D['posed'], D['world'], D['px'], D['glbio']
def head(path):
    g, bn = glbio.load(path); H = glbio.read_draw(g, bn, 'head'); X = H['attrs']['POSITION'].astype(float).reshape(-1, 3); Wd = world(posed(H)); S = np.asarray(px(Wd))[:, :2]
    part = np.round(H['attrs']['_PART'].reshape(len(X), -1)[:, 0]).astype(int) if '_PART' in H['attrs'] else None
    used = np.zeros(len(X), bool); used[np.unique(H['idx'])] = True
    return dict(X=X, Wd=Wd, S=S, part=part, used=used, names=H['names'], T=[t.reshape(-1, 3) for t in H['targets']])
def near(P, Q):
    out = np.empty(len(P))
    for i in range(0, len(P), 256): out[i:i + 256] = np.sqrt(((P[i:i + 256, None, :] - Q[None, :, :]) ** 2).sum(2)).min(1)
    return out
A, T, H0 = head(BASE), head(TIP), head(HEAD); HT = head('/tmp/l99/headdbb.film.glb')
for lab, h in (("bcbbbe7c's film", A), ("the tip's film", T), (HLAB, H0)):
    print('%s: %d points in the head\'s draw; _PART %s; skin and used %s; %d shapes.' % (lab, len(h['X']), 'held' if h['part'] is not None else 'NOT HELD', int(((h['part'] == 0) & h['used']).sum()) if h['part'] is not None else 'n/a', len(h['T'])))
same = len(A['X']) == len(T['X']) and (A['part'] == T['part']).all()
print('bcbbbe7c\'s and the tip\'s draw hold the same count and the same part at every point, in order: %s.' % ('yes' if same else 'NO'))
kh = H0['used'] if H0['part'] is None else (H0['used'] & (H0['part'] == 0))

X0, X1, Y0, Y1, MX, MY = 730, 950, 490, 590, 839.5, 540.0
print('THE WINDOW: page x %d to %d, y %d to %d, the laugh at the page\'s seat. Quarters by x %.1f and y %.0f: upper or lower, the picture\'s left or right.' % (X0, X1, Y0, Y1, MX, MY))
def quarters(S):
    return ', '.join('%s %s %d' % (a, b, int((uy & lx).sum())) for a, uy in (('upper', S[:, 1] < MY), ('lower', S[:, 1] >= MY)) for b, lx in (('left', S[:, 0] < MX), ('right', S[:, 0] >= MX)))
for lab, F, hl, Hh in (("bcbbbe7c's film", A, "the head's own film at 708fd2123", H0), ("the tip's film", T, "the head's own film at dbbcddf7", HT)):
    inw = lambda h: (h['S'][:, 0] >= X0) & (h['S'][:, 0] <= X1) & (h['S'][:, 1] >= Y0) & (h['S'][:, 1] <= Y1)
    k = (F['part'] == 0) & F['used'] & inw(F); d = near(F['Wd'][k], Hh['Wd'][Hh['used']]) * 1e3; far = d >= 0.05; S = F['S'][k]
    print('%s against %s: %d skin points in the window; %d under 0.01 mm from a point of the head\'s; %d at 0.05 mm or more, the most %.2f mm.' % (lab, hl, int(k.sum()), int((d < 0.01).sum()), int(far.sum()), d.max()))
    if far.any(): print('   those at 0.05 mm or more stand on page x %.0f to %.0f, y %.0f to %.0f; by quarter: %s; their middle distance %.2f mm.' % (S[far, 0].min(), S[far, 0].max(), S[far, 1].min(), S[far, 1].max(), quarters(S[far]), float(np.median(d[far]))))
    kh2 = Hh['used'] & inw(Hh); allF = F['Wd'][F['used']]; d2 = near(Hh['Wd'][kh2], allF) * 1e3; gone = d2 >= 0.25; Sh = Hh['S'][kh2]
    print('   %s holds %d used points in the window; %d of them stand 0.25 mm or more from every point of the film\'s head draw (cut away or moved), the most %.2f mm; by quarter: %s.' % (hl, int(kh2.sum()), int(gone.sum()), d2.max(), quarters(Sh[gone]) if gone.any() else 'none'))
