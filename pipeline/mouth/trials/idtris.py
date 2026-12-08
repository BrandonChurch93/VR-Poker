#!/usr/bin/env python3
"""idtris.py <head.glb> <shape=weight,...> <lines file of lowstrip.py for that file and pose> [--yaw deg] [--elev 0.44] [--r 7]: B3978 (3), no draw. At a pose,
at each end of the open mouth (the first and last column where the lip's rim stands over the crest), the all-skin triangles (_PART 0 on all three points; the
head's mesh, its first draw) whose middle lies within --r mm of the corner (x and y; before the rows' backmost point) and which face away from the eye
(the eye's line: --yaw degrees round the upright, --elev over the level): their count, their index numbers in the draw's triangle list, their area and how
far their points lie from the nearest point of the piece (0 = on the lip loop). The id still paints these cyan; the game's lit still shows what it draws there."""
import sys, os, numpy as np
sys.argv, argv = sys.argv[:1], sys.argv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lowstrip import read
def opt(n, d): return float(argv[argv.index(n) + 1]) if n in argv else d
src, w, lines = argv[1:4]; wts = {k: float(v) for k, v in (kv.split('=') for kv in w.replace(' ', ',').split(',') if kv)}
R, P, part, F, jaw, miss = read(src, wts); P = P * 1000; yaw, el, r = np.radians(opt('--yaw', 0)), np.radians(opt('--elev', 0.44)), opt('--r', 7)
eye = np.array([np.sin(yaw) * np.cos(el), np.sin(el), np.cos(yaw) * np.cos(el)])
L = np.genfromtxt(lines, skip_header=1); op = L[:, 1] - L[:, 2] > 0.05; xs = L[op, 0]; ends = {'Sal\'s right end (the picture\'s left corner)': L[op][0], 'Sal\'s left end (by the cigar\'s band)': L[op][-1]}
skin = part == 0; allskin = skin[F].all(1); T = P[F]; mid = T.mean(1); n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); area = np.linalg.norm(n, axis=1) / 2
zback = P[(part == 1) | (part == 2)][:, 2].min(); piece = P[part > 0]
print(f"{src}: {len(F)} triangles, all-skin {int(allskin.sum())}; eye's line yaw {np.degrees(yaw):g}, {np.degrees(el):g} over the level; within {r:g} mm of each end; shapes the file lacks: {miss or 'none'}")
for name, row in ends.items():
    c = np.array([row[0], row[1]]); near = allskin & (np.hypot(mid[:, 0] - c[0], mid[:, 1] - c[1]) < r) & (mid[:, 2] > zback); away = near & (n @ eye < 0)
    ix = np.nonzero(away)[0]; d = np.array([np.sqrt(((piece - p) ** 2).sum(1)).min() for p in P[F[ix]].reshape(-1, 3)]).reshape(-1, 3) if len(ix) else np.zeros((0, 3))
    print(f"  {name}: corner x {c[0]:+.1f}, y {c[1]:+.1f} mm: all-skin triangles near {int(near.sum())}, facing away {len(ix)} (area {area[ix].sum():.1f} mm2, the largest {area[ix].max() if len(ix) else 0:.1f}); with a point on the lip loop (under 0.05 mm of the piece) {int((d.min(1) < 0.05).sum()) if len(ix) else 0}; z of their middles {mid[ix, 2].min() if len(ix) else 0:.1f} to {mid[ix, 2].max() if len(ix) else 0:.1f}")
    print(f"    triangle numbers: {', '.join(str(i) for i in ix)}")
