#!/usr/bin/env python3
"""dark_px_first_drawn.py: which draw and which triangles the page draws first at the dark px of a box of a still (reads only; numpy, Pillow).

    python3 dark_px_first_drawn.py --dump DIR/dump.film --pose you+widestSpeech --still STILL.png --glb HEAD.glb --box 590,566,602,575 [--dark 60] [--report r.json]

WHY (the lead, B2103 (7)): a line of 12 px stands near-black on the face-on still at the widest speech on the named file and on the trials
alike. This says what is drawn there. The dump is neck_probe.mjs's of the same still; the px of --box whose three channels sum under --dark
are read; the camera and the raster are neck_count.py's. For each triangle drawn first at a dark px it says the draw, the triangle's row in
the draw, its points at rest in the head's frame (mm) when it is the head's, the colour of the head's own picture at its three points
(so the paint can be told from the light), how the triangle faces the eye, and what lies next behind it and how far (mm).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--dump', required=True); ap.add_argument('--pose', required=True); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True)
ap.add_argument('--box', required=True); ap.add_argument('--dark', type=int, default=60); ap.add_argument('--report', default=''); a = ap.parse_args()
for p in (a.dump, a.still, a.glb): assert '/references/' not in os.path.abspath(p)
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; meta = json.load(open(os.path.join(a.dump, 'dump.meta.json'))); project, W, H = camera(meta); off = 0; tri = []; td = []; tr = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr); side = np.array([s['side'] for s in meta['sel']])[td]; name = [s['name'] for s in meta['sel']]
P = np.fromfile(os.path.join(a.dump, a.pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(P); A = px[tri]
front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front); ids = np.arange(len(tri))
roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0); zd = np.full(shp, np.inf); idd = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], roi, zd, idd)
im = np.asarray(Image.open(a.still).convert('RGB')).astype(int); assert im.shape[1] == W and im.shape[0] == H; dk = im[y0:y1, x0:x1].sum(2) < a.dark; ks = np.unique(idd[dk]); ks = ks[ks >= 0]
rest2 = drawn.copy(); rest2[ks] = False; z2 = np.full(shp, np.inf); i2 = np.full(shp, -1); raster(px, z, tri[rest2], ids[rest2], roi, z2, i2)
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); T = np.asarray(m['T']); Pr = np.asarray(m['P'], float) * 1000; UV = np.asarray(m['UV'], float)
hm = next(p for me in J['meshes'] if me['name'] == 'head' for p in me['primitives'])['material']; bv = J['bufferViews'][J['images'][J['textures'][J['materials'][hm]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]
pic = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')); place = np.array(meta['camera']['placeM']) * 1000; out = []
for k in ks:
    t = tri[k]; n = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); n /= np.linalg.norm(n); v = place - P[t].mean(0); v /= np.linalg.norm(v); here = dk & (idd == k); beh = i2[here]; beh = beh[beh >= 0]
    row = dict(draw=name[td[k]], triangleRow=int(tr[k]), darkPx=int(here.sum()), normalTowardTheEye=round(float(n @ v), 3), nextBehindByDraw={name[d]: int((td[beh] == d).sum()) for d in np.unique(td[beh])}, mmToTheNextBehind=[round(float(x), 1) for x in np.percentile((z2 - zd)[here & np.isfinite(z2)], [0, 50, 100])] if (here & np.isfinite(z2)).any() else None)
    if name[td[k]] == 'head':
        r = T[tr[k]]; row.update(pointsAtRestMm=Pr[r].round(1).tolist(), coloursOfTheHeadsOwnPictureAtItsPoints=[[int(c) for c in pic[min(pic.shape[0] - 1, int(v_ * pic.shape[0])), min(pic.shape[1] - 1, int(u_ * pic.shape[1]))]] for u_, v_ in UV[r]])
    out.append(row)
ys, xs = np.nonzero(dk)
rep = dict(tool='pipeline/heads/donnie/tripo/dark_px_first_drawn.py', still=dict(file=os.path.basename(a.still), sha256=hashlib.sha256(open(a.still, 'rb').read()).hexdigest()), head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()),
           pose=a.pose, camera=meta['camera'], box=[x0, y0, x1, y1], darkUnderSum=a.dark, darkPx=int(dk.sum()), darkPxAre=sorted([[int(x) + x0, int(y) + y0] for x, y in zip(xs, ys)]), darkPxWithNothingOfTheDumpDrawn=int((dk & (idd < 0)).sum()), drawnFirst=out)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
