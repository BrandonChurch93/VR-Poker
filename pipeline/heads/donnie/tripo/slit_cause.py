#!/usr/bin/env python3
"""slit_cause.py: what stands at the dark px of a box of a page still, read from neck_probe.mjs's dump of the same still (reads only; numpy, Pillow).

    python3 slit_cause.py --dump DIR/dump.film --pose you+widestSpeech --still STILL.png --glb HEAD.glb [--box 584,492,664,556] [--dark 30] [--report r.json]

WHY (B2072 (b)): the black slit under the lower lip on film at the page's widest speech. The dump holds every drawn draw's points as the page
laid them at the pose, in mm. This rasters them with the still's own camera (neck_count.py's camera and raster) and says, for the px of the box whose
greatest channel is under --dark:
  * how many have a triangle of the head's draws in front of what is drawn that the page does not draw there (it is seen from its back), and how far in front in mm;
  * which triangles those are, which are drawn first at the dark px and which lie second under them, by draw, with the box of their middles at rest in the head's frame (mm);
  * how those triangles have turned from the base pose (pose's name before the +) and how many face the camera there;
  * how far their points go down and back at the face by the head file's own jawOpen and viseme_aa.
It reads no look. The shares 0.749 of jawOpen and 1 of viseme_aa are the page's widest speech.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--dump', required=True); ap.add_argument('--pose', required=True); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True)
ap.add_argument('--box', default='584,492,664,556'); ap.add_argument('--dark', type=int, default=30); ap.add_argument('--report', default=''); a = ap.parse_args()
for p in (a.dump, a.still, a.glb): assert '/references/' not in os.path.abspath(p)
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
meta = json.load(open(os.path.join(a.dump, 'dump.meta.json'))); project, W, H = camera(meta); off = 0; tri = []; td = []; tr = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr); side = np.array([s['side'] for s in meta['sel']])[td]; ishead = np.array([s['head'] for s in meta['sel']])[td]
load = lambda n: np.fromfile(os.path.join(a.dump, n + '.f32'), np.float32).reshape(-1, 3).astype(np.float64)
facing = lambda px, k: ((px[tri[k, 1], 0] - px[tri[k, 0], 0]) * (px[tri[k, 2], 1] - px[tri[k, 0], 1]) - (px[tri[k, 1], 1] - px[tri[k, 0], 1]) * (px[tri[k, 2], 0] - px[tri[k, 0], 0])) < 0
P = load(a.pose); P0 = load(a.pose.split('+')[0]); px, z = project(P); px0 = project(P0)[0]; ids = np.arange(len(tri)); front = facing(px, ids)
drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front); back = ishead & ~drawn; roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0)
zd = np.full(shp, np.inf); idd = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], roi, zd, idd); zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[back], ids[back], roi, zb, ib)
im = np.asarray(Image.open(a.still).convert('RGB')); assert im.shape[1] == W and im.shape[0] == H; dk = im[y0:y1, x0:x1].max(2) < a.dark; tin = dk & (zb < zd)
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); Pr = np.asarray(m['P'], float) * 1000; T = np.asarray(m['T'])
trn = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * 1000
S = np.asarray(m['S'], float) * 1000; names = list(m['names']); mv = 0.749 * S[names.index('jawOpen')] + S[names.index('viseme_aa')]
q5 = lambda v: [round(float(x), 1) for x in np.percentile(v, [0, 25, 50, 75, 100])] if len(v) else None


def tell(k):
    nm = [meta['sel'][d]['name'] for d in td[k]]; hd = np.array([n == 'head' for n in nm], bool); rr = tr[k][hd]; out = dict(triangles=int(len(k)), byDraw={n: nm.count(n) for n in sorted(set(nm))})
    if len(rr):
        mid = Pr[T[rr]].mean(1) + trn; pts = np.unique(T[rr]); out.update(restMiddlesMm=dict(x=[round(float(mid[:, 0].min()), 1), round(float(mid[:, 0].max()), 1)], y=[round(float(mid[:, 1].min()), 1), round(float(mid[:, 1].max()), 1)], z=[round(float(mid[:, 2].min()), 1), round(float(mid[:, 2].max()), 1)]),
                                                                  headPoints=int(len(pts)), downAtTheFaceMmMean=round(float(-mv[pts, 1].mean()), 1), backAtTheFaceMmMean=round(float(-mv[pts, 2].mean()), 1), backAtTheFaceMm=[round(float(-mv[pts, 2].max()), 1), round(float(-mv[pts, 2].min()), 1)])
    n0 = np.cross(P0[tri[k, 1]] - P0[tri[k, 0]], P0[tri[k, 2]] - P0[tri[k, 0]]); n1 = np.cross(P[tri[k, 1]] - P[tri[k, 0]], P[tri[k, 2]] - P[tri[k, 0]]); cs = (n0 * n1).sum(1) / (np.linalg.norm(n0, axis=1) * np.linalg.norm(n1, axis=1) + 1e-30)
    out.update(turnedFromTheBasePoseDegQuartiles=q5(np.degrees(np.arccos(np.clip(cs, -1, 1)))), facingTheCameraInTheBasePose=int(facing(px0, k).sum())); return out


kb = np.unique(ib[tin]); kf = np.unique(idd[dk]); kf = kf[kf >= 0]; rest2 = drawn.copy(); rest2[kf] = False; z2 = np.full(shp, np.inf); i2 = np.full(shp, -1); raster(px, z, tri[rest2], ids[rest2], roi, z2, i2); k2 = np.unique(i2[dk]); k2 = k2[k2 >= 0]
rep = dict(tool='pipeline/heads/donnie/tripo/slit_cause.py', still=dict(file=os.path.basename(a.still), sha256=hashlib.sha256(open(a.still, 'rb').read()).hexdigest()), head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()),
           pose=a.pose, box=[x0, y0, x1, y1], darkUnder=a.dark, darkPx=int(dk.sum()), darkPxWithAHeadTriangleSeenFromItsBackInFront=int(tin.sum()), mmInFrontOfWhatIsDrawnQuartiles=q5((zd - zb)[tin]),
           seenFromTheirBackInFront=tell(kb), drawnFirstAtTheDarkPx=tell(kf), secondUnderTheDarkPx=tell(k2), mmFromFirstToSecondQuartiles=q5((z2 - zd)[dk & np.isfinite(z2)]))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep, indent=1))
