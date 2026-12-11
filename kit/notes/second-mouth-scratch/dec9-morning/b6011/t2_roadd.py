#!/usr/bin/env python3
"""SCRATCH t2_roadd.py <glbio dir> <wr2 rough glb> <695d329a rough glb> <hold record.json> <wr2 hold still> <695d329a hold still> rough <piece npz> <step> [<step> ...]
B6011 (5b): road D reckoned as far as files reach. No build, no make, no draw, no bar. Nothing is written. The laying is t2_pit.py's as it lies.
ROAD D: the wall's place. wr2 moved one point (6714) from 695d329a's place; step 0 is wr2, step 1 is 695d329a's place, step 2 and more carry the
point on along the same line past 695d329a's place (the way that brings the band into the opening). For each step: point 6714 at rest is set to
wr2's place + step x (695d329a's less wr2's), laid at the hold's eye; for the px of the row's box (pictureLeft) and of a reach of 60 px:
which px change their nearest triangle (at the px's middle) and to what part. A px that turns from the wall to the band is given the band's own
Lum as the kept still draws the band (the middle Lum of the px whose nearest triangle is the band on wr2's still, printed); files cannot say how a
moved band is lit, and that is this reckoning's weak side. PRINTED: P (the box's wall px left under Lum 40), R2's count (px that then differ from
695d329a's still by more than Lum 8, outside the box and in all), R9 (ii) (wall px of 695d329a's still, under Lum 40 there, over 49.9), and beside:
the px in reach that newly show the band among the skin (line 4's kind)."""
import sys, numpy as np
from PIL import Image
argv = sys.argv[:]; steps = [float(v) for v in argv[9:]]; sys.argv = argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'roadd'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest, px, Wm = ns['File'], ns['nearest'], ns['px'], ns['Wm']; f = File(argv[2]); fb = File(argv[3]); LW = np.array([0.2126, 0.7152, 0.0722])
V0 = np.asarray(Image.open(argv[5]).convert('RGB')).astype(float) @ LW; VB = np.asarray(Image.open(argv[6]).convert('RGB')).astype(float) @ LW
d = fb.P0[6714] - f.P0[6714]; unit = 1000.0 if np.abs(f.P0).max() < 2.0 else 1.0; print('point 6714: wr2 to 695d329a at rest %.2f %.2f %.2f mm (head-file mm)' % tuple(d * unit))
cx, cy = f.S[f.ib, :2]; rx, ry = int(round(cx)), int(round(cy)); box = (rx - 3, ry - 1, rx + 6, ry + 4); win = (rx - 60, ry - 60, rx + 60, ry + 60)
def kinds(S):
    tb = nearest(S, f.T, f.allk, win, f.sign, 1)[0][1]; out = np.zeros(tb.shape, int)  # 0 none, 1 skin, 2 band, 3 the piece's own
    for t in np.unique(tb[tb >= 0]):
        w = f.what(int(t)); out[tb == t] = 1 if w == 'skin' else 2 if 'the band' in w else 3
    return out
k0 = kinds(f.S); Y, X = np.mgrid[win[1]:win[3] + 1, win[0]:win[2] + 1]; L0 = V0[Y, X]; LB = VB[Y, X]; inb = (X >= box[0]) & (X <= box[2]) & (Y >= box[1]) & (Y <= box[3])
band = float(np.median(L0[k0 == 2])) if (k0 == 2).any() else float('nan'); print('on wr2\'s still in the reach: band px %d, their middle Lum %.1f (least %.1f, most %.1f); wall px in the box under Lum 40: %d' % ((k0 == 2).sum(), band, L0[k0 == 2].min(), L0[k0 == 2].max(), int((inb & (k0 == 3) & (L0 < 40)).sum())))
p_hold = None
for st in steps:
    # the point's place in the room moves by the same rest step (the shapes' steps of the point are the same in both files)
    S = f.S.copy(); P = np.c_[f.P0[6714] + st * d, 1.0]; P0h = np.c_[f.P0[6714], 1.0]
    import json; R = ns['R']; D = ns['glbio'].read_draw(*ns['glbio'].load(argv[2]), 'head') if p_hold is None else None
    if p_hold is None:
        p_hold = f.P0[6714].copy()
        for n, v in R['face']['shapes'].items():
            if n in D['names'] and v: p_hold = p_hold + v * D['targets'][D['names'].index(n)].reshape(-1, 3)[6714]
    S[6714] = px((np.r_[p_hold + st * d, 1.0][None] @ Wm.T)[:, :3])[0]; k1 = kinds(S)
    L1 = np.where((k1 == 2) & (k0 != 2), band, L0); P_left = int((inb & (k1 == 3) & (L1 < 40)).sum()); diff = np.abs(L1 - LB) > 8
    rest_out = int((np.abs(V0 - VB) > 8).sum()) - int((np.abs(L0 - LB) > 8).sum())
    wall = (k0 == 3) & (LB < 40); newband_skin = int(((k1 == 2) & (k0 == 1)).sum())
    print('step %.2f (6714 at px %.1f, %.1f): px that change their part %d; wall to band %d (in the box %d); skin to band %d; P left %d; R2 outside %d (30), in all %d (60); R9 (ii) wall px over 49.9: %d' % (st, S[6714, 0], S[6714, 1], int((k1 != k0).sum()), int(((k1 == 2) & (k0 == 3)).sum()), int((inb & (k1 == 2) & (k0 == 3)).sum()), newband_skin, P_left, int((diff & ~inb).sum()) + rest_out, int(diff.sum()) + rest_out, int((wall & (L1 > 49.9)).sum())))
