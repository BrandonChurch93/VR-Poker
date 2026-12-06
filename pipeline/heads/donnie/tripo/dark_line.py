#!/usr/bin/env python3
"""dark_line.py: what stands at the dark pixels of a still, read from the neck_probe.mjs dump of the same pose (reads only). No score.

  python3 dark_line.py DUMP_DIR POSE STILL.png X0,Y0,X1,Y1 [--dark 30] [--report r.json] [--mask m.png]

The still and the dump come from one run of neck_probe.mjs (same camera, same size). Inside the box of the still (px), the DARK pixels are
those whose greatest of red, green, blue is under --dark (0..255). For them, by neck_count.py's raster (pixel middles):
  firstDrawn        which draw's triangle is met first when a one-sided draw's away-facing triangles are left out (as the page draws);
  turnedInFront     of them, the pixels where an away-facing triangle of a one-sided draw of the head file lies IN FRONT of what is drawn
                    (skin seen from its back: the page draws nothing of it), with how far in front (median mm), and how many of those
                    triangles had their normal turned by more than 90 degrees from the pose 'rest' of the same dump (if it is there and
                    shares the look; else null);
  nothing           the pixels where no triangle at all is met.
--mask writes the box with the dark pixels white where turnedInFront, grey otherwise (for the builder's own eyes; not a proof).
"""
import sys, json, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster
a = sys.argv[1:]
def opt(k, d):
    if k in a:
        i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
    return d
dark = float(opt('--dark', 30)); rep = opt('--report', None); maskp = opt('--mask', None)
dump, pose, still, bx = a; x0, y0, x1, y1 = [int(v) for v in bx.split(',')]
meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); project, W, H = camera(meta); off = 0; tri = []; td = []; tr = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr); side = np.array([s['side'] for s in meta['sel']])[td]; ishead = np.array([s['head'] for s in meta['sel']])[td]
load = lambda n: np.fromfile(os.path.join(dump, n + '.f32'), np.float32).reshape(-1, 3).astype(np.float64)
P = load(pose); px, z = project(P); A = px[tri]; front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0
drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front); back = ishead & ~drawn; ids = np.arange(len(tri)); roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0)
zd = np.full(shp, np.inf); idd = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], roi, zd, idd); zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[back], ids[back], roi, zb, ib)
im = np.asarray(Image.open(still).convert('RGB')); assert im.shape[1] == W and im.shape[0] == H, 'the still and the dump differ in size'
dk = im[y0:y1, x0:x1].max(2) < dark; first = {}
for k in idd[dk]:
    n = meta['sel'][td[k]]['name'] if k >= 0 else 'nothing'; first[n] = first.get(n, 0) + 1
tin = dk & (zb < zd); base = pose.split('+')[0] if '+' in pose else 'rest'; turned = None
if os.path.exists(os.path.join(dump, base + '.f32')) and tin.any():
    P0 = load(base); t = np.unique(ib[tin]); n0 = np.cross(P0[tri[t, 1]] - P0[tri[t, 0]], P0[tri[t, 2]] - P0[tri[t, 0]]); n1 = np.cross(P[tri[t, 1]] - P[tri[t, 0]], P[tri[t, 2]] - P[tri[t, 0]])
    turned = dict(base=base, backTrianglesMet=int(len(t)), ofThemTurnedOver90=int(((n0 * n1).sum(1) < 0).sum()), byDraw={meta['sel'][d]['name']: int((td[t] == d).sum()) for d in np.unique(td[t])})
R = dict(tool='pipeline/heads/donnie/tripo/dark_line.py', dump=dump, pose=pose, still=still, boxPx=[x0, y0, x1, y1], darkUnder=dark, darkPx=int(dk.sum()), firstDrawn=first,
         turnedInFront=int(tin.sum()), turnedInFrontMedianMm=round(float(np.median((zd - zb)[tin & np.isfinite(zd)])), 1) if (tin & np.isfinite(zd)).any() else None, backTriangles=turned,
         nothing=int((dk & (idd < 0)).sum()), head=meta.get('head'), body=meta.get('body'), checkout=meta.get('checkout'))
print(R)
if rep: json.dump(R, open(rep, 'w'), indent=1)
if maskp:
    m = np.zeros(shp + (3,), np.uint8); m[:] = im[y0:y1, x0:x1] // 3; m[dk] = (120, 120, 120); m[tin] = (255, 255, 255); Image.fromarray(m).resize((shp[1] * 3, shp[0] * 3), Image.NEAREST).save(maskp)
