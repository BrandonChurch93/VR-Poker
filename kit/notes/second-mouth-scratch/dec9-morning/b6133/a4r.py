#!/usr/bin/env python3
"""SCRATCH a4r.py: a4.py with the rough files of the three in the place of the films (see a4r.words.txt). SCRATCH a4.py: see a4.words.txt (B6127 (5)(a)). By files alone. The head's draw on three films: bcbbbe7c's, the tip's, and the head's own film at 708fd2123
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
A, T, H0 = head('/tmp/l99/base.rough.glb'), head('/tmp/s113/tip/donnie-head.rough.glb'), head(HEAD)   # a4r: the rough files; the eye, the pose and the row's ends are the film's
for lab, h in (("bcbbbe7c's rough", A), ("the tip's rough", T), (HLAB, H0)):
    print('%s: %d points in the head\'s draw; _PART %s; skin and used %s; %d shapes.' % (lab, len(h['X']), 'held' if h['part'] is not None else 'NOT HELD', int(((h['part'] == 0) & h['used']).sum()) if h['part'] is not None else 'n/a', len(h['T'])))
same = len(A['X']) == len(T['X']) and (A['part'] == T['part']).all()
print('bcbbbe7c\'s and the tip\'s draw hold the same count and the same part at every point, in order: %s.' % ('yes' if same else 'NO'))
kh = H0['used'] if H0['part'] is None else (H0['used'] & (H0['part'] == 0))
for side, c in (("the picture's left end", C[0]), ("the picture's right end", C[-1])):
    cy = (c[1] + c[2]) / 2.0; k = (A['part'] == 0) & A['used'] & (np.abs(A['S'][:, 0] - c[0]) <= 40) & (np.abs(A['S'][:, 1] - cy) <= 40); n = int(k.sum())
    print('%s (page x %d, y %.0f): %d skin points of bcbbbe7c\'s rough within 40 px of the film row\'s end.' % (side, c[0], cy, n))
    if same:
        dr = np.linalg.norm(A['X'][k] - T['X'][k], axis=1) * 1e3; dp = np.linalg.norm(A['S'][k] - T['S'][k], axis=1); mv = dp >= 0.05
        print('   point for point against the tip\'s: at rest %d differ by 0.001 mm or more (the most %.2f mm); posed %d differ by 0.05 px or more (the middle of those %.2f px, the most %.2f px).'
              % (int((dr >= 1e-3).sum()), dr.max(), int(mv.sum()), float(np.median(dp[mv])) if mv.any() else 0, dp.max()))
        if mv.any():
            P = A['S'][k][mv]; Q = T['S'][k][mv]; dx = (Q[:, 0] - P[:, 0]); dy = (Q[:, 1] - P[:, 1])
            print('   the ones that differ stand on page x %.0f to %.0f, y %.0f to %.0f on bcbbbe7c\'s; on the tip\'s they stand a mean %.2f px in x and %.2f px in y from there (x grows to the picture\'s right, y down); %d of them further from the row\'s middle on the tip\'s, %d nearer.'
                  % (P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max(), dx.mean(), dy.mean(), int((np.abs(Q[:, 0] - 839.5) > np.abs(P[:, 0] - 839.5) + 0.05).sum()), int((np.abs(Q[:, 0] - 839.5) < np.abs(P[:, 0] - 839.5) - 0.05).sum())))
            idx = np.flatnonzero(k)[mv]; tn = {}
            for nm, ta in zip(A['names'], A['T']):
                if nm in T['names']:
                    d = np.linalg.norm(ta[idx] - T['T'][T['names'].index(nm)][idx], axis=1).max() * 1e3
                    if d >= 1e-3: tn[nm] = d
            print('   shapes whose step differs at those points by 0.001 mm or more: %d of %d; the largest: %s.' % (len(tn), len(A['names']), ', '.join('%s %.2f mm' % (a, v) for a, v in sorted(tn.items(), key=lambda t: -t[1])[:5]) or 'none'))
            for lab, h in (("bcbbbe7c's", A), ("the tip's", T)):
                d = near(h['Wd'][idx], H0['Wd'][kh]) * 1e3
                print('   of those %d points as %s rough holds them, posed: %d stand under 0.01 mm from a point of the head\'s own film; the middle distance %.3f mm, the most %.2f mm.' % (len(idx), lab, int((d < 0.01).sum()), float(np.median(d)), d.max()))
    d = near(A['Wd'][k], H0['Wd'][kh]) * 1e3
    print('   all %d as bcbbbe7c\'s rough holds them, posed: %d stand under 0.01 mm from a point of the head\'s own film; the most %.2f mm.' % (n, int((d < 0.01).sum()), d.max()))
