#!/usr/bin/env python3
"""corner_black.py: black pixels at named triangles of the head in a seat still, read with the neck_probe.mjs dump of the same pose (reads only).

  python3 corner_black.py DUMP_DIR POSE STILL.png --rows 2918,2919,2920 [--draw head] [--pad 3] [--dark 30] [--bag 8721:9163 --skin 0:7519]
                          [--report r.json] [--cut c.png]

WHY: B1838 (5): three near-black skin triangles at Donnie's left mouth corner (rows 2918 to 2920 of draw head on the rough tier) at the
widest speech shape from the seat. The row is: black px in the corner box.
The still and the dump come from one run of neck_probe.mjs (same camera, same size). THE CORNER BOX is the box round the named
triangles' corners in the still, widened by --pad px. Inside it, by neck_count.py's raster (pixel middles; a one-sided draw's away-facing
triangles left out, as the page draws):
  blackPx            pixels whose greatest of red, green, blue is under --dark (0..255);
  ofThemOnTheRows    of those, the pixels where one of the named triangles is the first thing drawn;
  ofThemElsewhere    the others, by the draw first met there (or 'nothing');
  theRowsPx          pixels where a named triangle is the first thing drawn, black or not, each row's count, area in mm2 and whether
                     it faces the camera;
  mouthBagPxInTheBox pixels of the box where a draw whose name holds 'mouth' is first met (the open mouth's own dark is not the corner's).
--bag A:B with --skin C:D (rows of the same draw: the head's own bag behind the lips, and its seen skin): bagBeforeTheSkin counts the
pixels of the box where a row of the bag is the first thing drawn AND, with the bag, the named rows and every draw whose name holds
'mouth' left out, a row of the skin is met behind it (as the page draws it): px, of them black, how far before the skin the bag stands
there in mm along the camera's line (least, middle, most), each bag row's px, and the skin rows hidden behind. A bag seen through the
lips' opening has no seen skin behind it in this box; where it has, the bag stands outside the skin.
--cut writes the box enlarged 8 times without smoothing (for the builder's own eyes; not a proof).
What it does not say: how the corner looks, or which light makes a pixel dark.
"""
import sys, json, os, hashlib
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster
a = sys.argv[1:]
def opt(k, d):
    if k in a:
        i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
    return d
rows = [int(v) for v in opt('--rows', '2918,2919,2920').split(',')]; draw = opt('--draw', 'head'); pad = int(opt('--pad', 3)); dark = float(opt('--dark', 30)); rep = opt('--report', None); cut = opt('--cut', None); bag = opt('--bag', None); skin = opt('--skin', None)
dump, pose, still = a; meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); project, W, H = camera(meta); off = 0; tri = []; td = []; tr = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr); names = [s['name'] for s in meta['sel']]; side = np.array([s['side'] for s in meta['sel']])[td]
P = np.fromfile(os.path.join(dump, pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(P); A = px[tri]
front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
di = [i for i, n in enumerate(names) if n == draw and meta['sel'][i].get('head', True)]; assert di, 'no draw %s in the dump' % draw
mine = np.nonzero((td == di[0]) & np.isin(tr, rows))[0]; assert len(mine) == len(rows), 'the dump does not hold every named row'
c = A[mine].reshape(-1, 2); x0, y0, x1, y1 = int(np.floor(c[:, 0].min())) - pad, int(np.floor(c[:, 1].min())) - pad, int(np.ceil(c[:, 0].max())) + pad + 1, int(np.ceil(c[:, 1].max())) + pad + 1
ids = np.arange(len(tri)); shp = (y1 - y0, x1 - x0); zd = np.full(shp, np.inf); idd = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], (x0, y0, x1, y1), zd, idd)
im = np.asarray(Image.open(still).convert('RGB')); assert im.shape[1] == W and im.shape[0] == H, 'the still and the dump differ in size'
box = im[y0:y1, x0:x1]; dk = box.max(2) < dark; on = np.isin(idd, mine); els = {}
for k in idd[dk & ~on]:
    n = names[td[k]] if k >= 0 else 'nothing'; els[n] = els.get(n, 0) + 1
area = lambda k: float(np.linalg.norm(np.cross(P[tri[k, 1]] - P[tri[k, 0]], P[tri[k, 2]] - P[tri[k, 0]])) / 2)
R = dict(tool='pipeline/heads/donnie/tripo/corner_black.py', pose=pose, still=dict(file=os.path.basename(still), sha256=hashlib.sha256(open(still, 'rb').read()).hexdigest()), draw=draw, rows=rows, padPx=pad, darkUnder=dark,
         cornerBoxPx=[x0, y0, x1, y1], boxPx=int(shp[0] * shp[1]), blackPx=int(dk.sum()), ofThemOnTheRows=int((dk & on).sum()), ofThemElsewhere=els,
         theRowsPx={str(int(tr[k])): dict(px=int((idd == k).sum()), blackPx=int((dk & (idd == k)).sum()), mm2=round(area(k), 2), facesTheCamera=bool(front[k])) for k in mine},
         mouthBagPxInTheBox=int(sum((idd == k).sum() for k in np.unique(idd[idd >= 0]) if 'mouth' in names[td[k]].lower())), camera=meta.get('camera'), px=meta.get('px'), head=meta.get('head'), body=meta.get('body'), checkout=meta.get('checkout'))
if bag:
    ba, bb = [int(v) for v in bag.split(':')]; sa, sb = [int(v) for v in skin.split(':')]; isbag = (td == di[0]) & (tr >= ba) & (tr < bb); isskin = (td == di[0]) & (tr >= sa) & (tr < sb)
    rest = drawn & ~isbag & ~np.isin(ids, mine) & ~np.array(['mouth' in names[d].lower() for d in td]); z2 = np.full(shp, np.inf); i2 = np.full(shp, -1); raster(px, z, tri[rest], ids[rest], (x0, y0, x1, y1), z2, i2)
    m = (idd >= 0) & isbag[np.maximum(idd, 0)] & (i2 >= 0) & isskin[np.maximum(i2, 0)]; gap = (z2 - zd)[m]
    R['bagBeforeTheSkin'] = dict(bagRows=[ba, bb], skinRows=[sa, sb], px=int(m.sum()), blackPx=int((m & dk).sum()), beforeTheSkinMm=[round(float(v), 2) for v in np.percentile(gap, [0, 50, 100])] if m.any() else None,
                                 byBagRow={str(int(tr[k])): int((m & (idd == k)).sum()) for k in np.unique(idd[m])}, skinRowsBehind=sorted(set(int(tr[k]) for k in i2[m])))
print(json.dumps(R))
if rep: json.dump(R, open(rep, 'w'), indent=1)
if cut: Image.fromarray(box).resize((shp[1] * 8, shp[0] * 8), Image.NEAREST).save(cut)
