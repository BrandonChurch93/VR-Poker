"""stills_lum_differ.tool.py (second builder, Dec 12, B7157 (3)): a SUM over two stills of the same size.
    python3 stills_lum_differ.tool.py STANDING.png SCRATCH.png OUT.json [MAP.png] [x0,y0,x1,y1 the face's box]
Lum of a px = 0.2126 R + 0.7152 G + 0.0722 B of its 8-bit values as the png holds them (no curve undone).
It says: px that differ at all (any channel); px whose Lum differs by over 1, 8, 24; the greatest Lum difference and its
px; the box of the px over 8; how many of them lie outside the face's box widened by 20 px; and, inside the box of the
px over 8, their count in five equal bands from its top to its foot and in three from its left to its right.
MAP (where named): the standing still in grey at half strength, px over 8 yellow, over 24 red, whole frame.
It judges nothing and calls nothing MET."""
import sys, json, hashlib, numpy as np
from PIL import Image
a, b, out = sys.argv[1:4]; mp = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != '-' else None
fb = [int(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
A = np.asarray(Image.open(a).convert('RGB')).astype(np.int32); B = np.asarray(Image.open(b).convert('RGB')).astype(np.int32); assert A.shape == B.shape
W = np.array([0.2126, 0.7152, 0.0722]); LA = A @ W; LB = B @ W; d = np.abs(LA - LB); anyd = (A != B).any(2)
r = dict(tool='stills_lum_differ.tool.py', standing=a.split('/')[-1], scratch=b.split('/')[-1], sha256=[hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8] for p in (a, b)], size=[int(A.shape[1]), int(A.shape[0])],
         pxThatDifferAtAll=int(anyd.sum()), lumOver1=int((d > 1).sum()), lumOver8=int((d > 8).sum()), lumOver24=int((d > 24).sum()), greatestLum=round(float(d.max()), 1))
y, x = np.unravel_index(int(d.argmax()), d.shape); r['greatestAt'] = [int(x), int(y)]; r['greatestIsScratchBrighter'] = bool(LB[y, x] > LA[y, x])
m = d > 8
if anyd.any(): ys, xs = np.nonzero(anyd); r['boxOfAllThatDiffer'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
if m.any():
    ys, xs = np.nonzero(m); x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()); r['boxOver8'] = [x0, y0, x1, y1]
    r['over8ScratchBrighter'] = int((m & (LB > LA)).sum()); r['over8ScratchDarker'] = int((m & (LB < LA)).sum())
    r['over8ByFiveBandsTopToFoot'] = np.bincount(np.minimum((ys - y0) * 5 // max(1, y1 - y0 + 1), 4), minlength=5).tolist()
    r['over8ByThreeBandsLeftToRight'] = np.bincount(np.minimum((xs - x0) * 3 // max(1, x1 - x0 + 1), 2), minlength=3).tolist()
    if fb:
        ins = (xs >= fb[0] - 20) & (xs <= fb[2] + 20) & (ys >= fb[1] - 20) & (ys <= fb[3] + 20); r['faceBox'] = fb; r['over8OutsideTheFaceBoxWidenedBy20'] = int((~ins).sum())
        r['over8ByFiveBandsOfTheFaceBoxTopToFoot'] = np.bincount(np.clip((ys - fb[1]) * 5 // max(1, fb[3] - fb[1] + 1), 0, 4), minlength=5).tolist()
json.dump(r, open(out, 'w'), indent=1); print(json.dumps(r))
if mp:
    g = (LA * 0.5).astype(np.uint8); M = np.stack([g, g, g], 2); M[m] = [255, 230, 0]; M[d > 24] = [255, 0, 0]; Image.fromarray(M).save(mp)
