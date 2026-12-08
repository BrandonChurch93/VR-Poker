#!/usr/bin/env python3
"""vposecheck.py <vince-head.rough.glb> <far name>: B3571 (5), is vsliver.py's pose the page's? This file's own depth buffer of the whole far frame
(px middles, nearest front-facing triangle) against fardots' flat pair of /tmp/mouth-proof/fardots/<name> (the piece shows = mask against nomask by
more than 8 in a channel). Printed: px where this file sees the piece nearest, px where the page shows it, px in both, and the two boxes."""
import sys, numpy as np
from PIL import Image
src = open('/tmp/mi/vsliver.py').read().split('\ndef main():')[0]; argv = sys.argv[:]; sys.argv = argv[:2]; exec(src)
P, part, F, miss = read(argv[1]); Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]; f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
Z = np.full((H, W), 1e9); T = np.full((H, W), -1); tp = part[F].max(1)
for t in range(len(F)):
    p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1])
    if d >= -1e-12: continue  # the same sign as vsliver's "front faces the eye" (signed area negative, y down)
    x0, x1 = max(int(np.floor(min(p[0], q[0], s[0]))), 0), min(int(np.ceil(max(p[0], q[0], s[0]))), W - 1); y0, y1 = max(int(np.floor(min(p[1], q[1], s[1]))), 0), min(int(np.ceil(max(p[1], q[1], s[1]))), H - 1)
    if x1 < x0 or y1 < y0: continue
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    w0 = ((q[1] - s[1]) * (gx - s[0]) + (s[0] - q[0]) * (gy - s[1])) / d; w1 = ((s[1] - p[1]) * (gx - s[0]) + (p[0] - s[0]) * (gy - s[1])) / d; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    if not ins.any(): continue
    z = 1 / np.where(ins, w0 / depth[F[t, 0]] + w1 / depth[F[t, 1]] + w2 / depth[F[t, 2]], 1); sub = Z[y0:y1 + 1, x0:x1 + 1]; win = ins & (z < sub); sub[win] = z[win]; T[y0:y1 + 1, x0:x1 + 1][win] = t
mine = (T >= 0) & (tp[np.maximum(T, 0)] >= 1) & (tp[np.maximum(T, 0)] <= 5)
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int); n = argv[2]
page = np.abs(L(f'/tmp/mouth-proof/fardots/{n}/mask/vince_rough_cam13.3.png') - L(f'/tmp/mouth-proof/fardots/{n}/nomask/vince_rough_cam13.3.png')).max(2) > 8
box = lambda m: (int(np.nonzero(m)[1].min()), int(np.nonzero(m)[1].max()), int(np.nonzero(m)[0].min()), int(np.nonzero(m)[0].max())) if m.any() else None
print(f"{argv[1]} against {n}: this file sees the piece nearest at {int(mine.sum())} px (box x0,x1,y0,y1 {box(mine)}); the page shows it at {int(page.sum())} px (box {box(page)}); both {int((mine & page).sum())}; this file only {int((mine & ~page).sum())}; the page only {int((page & ~mine).sum())}")
np.save('/tmp/vsl/posecheck_mine.npy', mine)
