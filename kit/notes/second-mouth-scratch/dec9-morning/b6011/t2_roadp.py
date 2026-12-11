#!/usr/bin/env python3
"""SCRATCH t2_roadp.py <glbio dir> <wr2 rough glb> <695d329a rough glb> <record.json> <wr2 still> <695d329a still> rough <piece npz> <point> <x0,y0,x1,y1 mouth box> <dx,dy,dz mm> ...
B6011 (5c), NOT MET line 4, road P against the hold's bars: words b6011/l4p.words.txt, pushed first. No build, no make, no draw, no bar. Nothing is written.
The laying is t2_pit.py's as it lies (its lines down to its File class), at the record's own eye. The point's place in the room moves by the rest step
(the shapes' steps of a point do not change with its rest place). Reach: 80 px each way about the point's px. Counts are at px middles.
A: px whose nearest facing triangle changes. B: px whose nearest facing triangle, before or after, holds the point. U = A or B.
Printed per move: A by kind before > after; B; U; U outside the mouth's box; U that is skin before; and, when the record is the hold from 26.3 (the
row's box at the picture-left corner lies in the reach): R2's ceiling outside the box | in all; the box's pit px (the piece's, under Lum 40 on wr2's
still) in U and the box's other px in U; the wall px of 695d329a's still under Lum 40 in U (R9 (ii)'s ceiling)."""
import sys, numpy as np
from PIL import Image
argv = sys.argv[:]; p = int(argv[9]); mbox = [int(v) for v in argv[10].split(',')]; moves = [np.array(v.split(','), float) for v in argv[11:]]; sys.argv = argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'roadp'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest, px, Wm, R, glbio = (ns[k] for k in ('File', 'nearest', 'px', 'Wm', 'R', 'glbio')); f = File(argv[2]); LW = np.array([0.2126, 0.7152, 0.0722])
V0 = np.asarray(Image.open(argv[5]).convert('RGB')).astype(float) @ LW; VB = np.asarray(Image.open(argv[6]).convert('RGB')).astype(float) @ LW
unit = 1000.0 if np.abs(f.P0).max() < 2.0 else 1.0; D = glbio.read_draw(*glbio.load(argv[2]), 'head'); ph = f.P0[p].copy()
for n, v in R['face']['shapes'].items():
    if n in D['names'] and v: ph = ph + v * D['targets'][D['names'].index(n)].reshape(-1, 3)[p]
c = f.S[p, :2]; rx, ry = int(round(c[0])), int(round(c[1])); win = (rx - 80, ry - 80, rx + 80, ry + 80); Y, X = np.mgrid[win[1]:win[3] + 1, win[0]:win[2] + 1]
cx, cy = f.S[f.ib, :2]; bx, by = int(round(cx)), int(round(cy)); box = (bx - 3, by - 1, bx + 6, by + 4); inb = (X >= box[0]) & (X <= box[2]) & (Y >= box[1]) & (Y <= box[3]); boxin = bool(inb.sum() == 60)
inm = (X >= mbox[0]) & (X <= mbox[2]) & (Y >= mbox[1]) & (Y <= mbox[3]); L0 = V0[Y, X]; LB = VB[Y, X]; own = (f.T == p).any(1); kn = {0: 'none', 1: 'skin', 2: 'band', 3: 'own'}
def lay(S):
    tb = nearest(S, f.T, f.allk, win, f.sign, 1)[0][1]; k = np.zeros(tb.shape, int)
    for t in np.unique(tb[tb >= 0]):
        w = f.what(int(t)); k[tb == t] = 1 if w.startswith('skin') else 2 if 'the band' in w else 3
    return tb, k
t0, k0 = lay(f.S); d0 = np.abs(L0 - LB) > 8; all0 = int((np.abs(V0 - VB) > 8).sum())
print('%s at %s; point %d at px %.1f, %.1f; on wr2 as it lies: px whose nearest triangle holds the point %d (skin before the point\'s triangles elsewhere); the row\'s box %s the reach; px that differ from 695d329a\'s still by more than Lum 8: in the reach %d, in the whole still %d' % (R['face'].get('name'), R['camera']['fovDeg'], p, c[0], c[1], int((own[np.clip(t0, 0, None)] & (t0 >= 0)).sum()), 'lies in' if boxin else 'is not whole in', int(d0.sum()), all0))
for mv in moves:
    S = f.S.copy(); S[p] = px((np.r_[ph + mv / unit, 1.0][None] @ Wm.T)[:, :3])[0]; t1, k1 = lay(S); A = t1 != t0
    B = ((t0 >= 0) & own[np.clip(t0, 0, None)]) | ((t1 >= 0) & own[np.clip(t1, 0, None)]); U = A | B
    kinds = {}
    for a, b in zip(k0[A].tolist(), k1[A].tolist()): kinds[(a, b)] = kinds.get((a, b), 0) + 1
    line = 'move %s mm (to px %.1f, %.1f): A %d (%s); B %d; U %d; U outside the mouth\'s box %d; U that is skin before %d' % (','.join('%g' % v for v in mv), S[p, 0], S[p, 1], int(A.sum()), ', '.join('%s > %s %d' % (kn[a], kn[b], n) for (a, b), n in sorted(kinds.items())) or 'none', int(B.sum()), int(U.sum()), int((U & ~inm).sum()), int((U & (k0 == 1)).sum()))
    if boxin:
        new = U & ~d0; out_now = all0 - int((d0 & inb).sum()); pit = inb & (k0 != 1) & (k0 != 0) & (L0 < 40)
        line += '; R2\'s ceiling outside the box %d (30), in all %d (60); the box\'s pit px %d, of them in U %d; the box\'s other px in U %d; R9 (ii)\'s ceiling, wall px in U %d' % (out_now + int((new & ~inb).sum()), all0 + int(new.sum()), int(pit.sum()), int((pit & U).sum()), int((inb & ~pit & U).sum()), int((U & (k0 == 3) & (LB < 40)).sum()))
    print(line)
