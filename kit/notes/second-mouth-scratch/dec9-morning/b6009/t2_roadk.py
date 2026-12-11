#!/usr/bin/env python3
"""SCRATCH t2_roadk.py <glbio dir> <rough glb> <rough glb> <hold record.json> <hold still> <hold still> rough <piece npz> <point> <k> [<k> ...]
B6009 (5), the read before the ONE make, second part: ONE road reckoned finer, no draw, no build, no bar. The road: the colour of one wall point
(named on the line) times k, no cut, no point moved. The laying is t2_pit.py's as it lies (run from its file, nothing changed); teeth not laid.
THE RECKONING, px by px, in a reach of 60 px round the picture's left corner (pr1's R3 and R9 reach): a px whose nearest triangle (at its middle)
is the piece's takes, in each channel, light = (the kept still's px, sRGB made linear) over (the file's colours at the triangle's three points,
weighed at the px's middle). The trial's px = light times the changed colours, made sRGB again, cut at 255; Lum = 0.2126 R + 0.7152 G + 0.0722 B.
A px on a triangle's rim, on a tooth, or under the room's own shade is read as if its light held; that is the reckoning's weak side.
PRINTED for each k: the pit's px left under Lum 40 in the row's box (the base's count by this laying beside it); px of the reach that rise by more
than Lum 8, in all, in the box, outside (pr1's R2: outside no more than 30, in all no more than 60); px farther than 60 px that hold the point (R3: 0);
R9 (ii): px of the wall (under Lum 40 on the base) over the ceiling 49.9; the greatest Lum reckoned on the wall; R9 (i) cannot fall by a lift."""
import sys, numpy as np
from PIL import Image
POINT = int(sys.argv[9]); KS = [float(v) for v in sys.argv[10:]]; sys.argv = sys.argv[:9]
src = open('/tmp/l19/t2_pit.py').read(); cut = src.index('F = [File(sys.argv[2])'); ns = {'__name__': 'roadk'}; exec(compile(src[:cut], 't2_pit.py', 'exec'), ns)
File, nearest, glbio = ns['File'], ns['nearest'], ns['glbio']; f = File(sys.argv[2]); im = np.asarray(Image.open(sys.argv[5]).convert('RGB')).astype(float)
g, b = glbio.load(sys.argv[2]); A = glbio.read_draw(g, b, 'head')['attrs']; col = A['COLOR_0'].reshape(len(f.P0), -1).astype(float)[:, :3]; col = col / (65535.0 if col.max() > 1.5 else 1.0)
lin = lambda v: np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4); srgb = lambda v: np.where(v <= 0.0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)
LW = np.array([0.2126, 0.7152, 0.0722]); cx, cy = f.S[f.ib, :2]; rx, ry = int(round(cx)), int(round(cy)); box = (rx - 3, ry - 1, rx + 6, ry + 4); RCH = 60
win = (rx - RCH - 12, ry - RCH - 12, rx + RCH + 12, ry + RCH + 12); tb = nearest(f.S, f.T, f.allk, win, f.sign, 1)[0][1]; H, W = tb.shape
SA, SB, SC = f.S[f.T[:, 0]], f.S[f.T[:, 1]], f.S[f.T[:, 2]]; area = (SB[:, 0] - SA[:, 0]) * (SC[:, 1] - SA[:, 1]) - (SB[:, 1] - SA[:, 1]) * (SC[:, 0] - SA[:, 0])
rows = []
for j in range(H):
    for i in range(W):
        t = int(tb[j, i])
        if t < 0 or (f.part[f.T[t]] == 0).all(): continue
        X, Y = win[0] + i + .5, win[1] + j + .5; a, bb, c = SA[t], SB[t], SC[t]
        w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[t]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[t]; w = np.array([w0, w1, 1 - w0 - w1])
        x, y = win[0] + i, win[1] + j; wp = float(sum(w[q] for q in range(3) if int(f.T[t, q]) == POINT)); rows.append((x, y, t, wp, w @ col[f.T[t]], im[y, x]))
print('the point %d: colour in the file %.4f %.4f %.4f; px of the piece laid in the window %d; of them holding the point %d; the box x %d to %d, y %d to %d' % (POINT, *col[POINT], len(rows), sum(1 for r in rows if r[3] > 0), box[0], box[2], box[1], box[3]))
inbox = lambda x, y: box[0] <= x <= box[2] and box[1] <= y <= box[3]; far = lambda x, y: max(abs(x + .5 - cx), abs(y + .5 - cy)) > RCH and np.hypot(x + .5 - cx, y + .5 - cy) > RCH
base = np.array([r[5] @ LW for r in rows]); pit0 = [n for n, r in enumerate(rows) if inbox(r[0], r[1]) and base[n] < 40]; wall = base < 40
print('on the kept still: pit px (the piece, under Lum 40, in the box) %d, their weight on the point %.2f to %.2f; wall px in the window %d' % (len(pit0), min(rows[n][3] for n in pit0), max(rows[n][3] for n in pit0), int(wall.sum())))
for k in KS:
    new = np.empty(len(rows))
    for n, (x, y, t, wp, c0, p) in enumerate(rows):
        c1 = c0 + wp * (k - 1) * col[POINT]; light = lin(p / 255.0) / np.maximum(c0, 1e-9); new[n] = float((np.minimum(np.round(srgb(light * c1) * 255.0), 255.0)) @ LW)
    rise = new - base; ib = np.array([inbox(r[0], r[1]) for r in rows]); fr = np.array([far(r[0], r[1]) for r in rows]); left = [n for n in pit0 if new[n] < 40]
    print('k %.2f (the point\'s colour %.4f %.4f %.4f): pit px left %d of %d (their Lum %s); the pit px reckoned %.1f to %.1f; px that rise by more than Lum 8: in all %d, in the box %d, outside %d; farther than %d px and changed: %d; wall px over 49.9: %d; the wall\'s greatest reckoned Lum %.1f; the greatest rise %.1f' % (k, *(col[POINT] * k), len(left), len(pit0), ('%.1f to %.1f' % (min(new[n] for n in left), max(new[n] for n in left))) if left else 'none', min(new[n] for n in pit0), max(new[n] for n in pit0), int((rise > 8).sum()), int(((rise > 8) & ib).sum()), int(((rise > 8) & ~ib).sum()), RCH, int((fr & (np.abs(rise) > 0)).sum()), int((wall & (new > 49.9)).sum()), float(new[wall].max()), float(rise.max())))
