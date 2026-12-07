#!/usr/bin/env python3
"""first_drawn_by_draw.py: which draw stands first at each px of a box of a page still, read from neck_probe.mjs's dump (reads only; numpy).

    python3 first_drawn_by_draw.py --dump DIR/dump.film --pose you+widestSpeech --box 540,480,700,640 [--reach 40] [--report r.json]

WHY (B2072 (b)): with the pocket behind the lower lip kept behind the skin, the place where the black slit stood shows another colour. This
says whose: for each px of the box, the draw whose triangle the page draws nearest (the dump's points in mm, the still's own camera, the
material's side honoured), and for the px where that is not a draw of the head, whether a drawn triangle of the head's draw `head` lies
behind it within --reach mm (the body standing over the head's skin) and how far behind. It also counts the px where a triangle of draw
`head` that is not drawn (seen from its back) lies in front of what is drawn: skin that has turned its back and lets what is behind it show.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster

ap = argparse.ArgumentParser(); ap.add_argument('--dump', required=True); ap.add_argument('--pose', required=True); ap.add_argument('--box', required=True); ap.add_argument('--reach', type=float, default=40.0); ap.add_argument('--report', default=''); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.dump); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
meta = json.load(open(os.path.join(a.dump, 'dump.meta.json'))); project, W, H = camera(meta); off = 0; tri = []; td = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); off += len(s['pointRows'])
tri = np.concatenate(tri); td = np.concatenate(td); side = np.array([s['side'] for s in meta['sel']])[td]; name = np.array([s['name'] for s in meta['sel']]); ishead = np.array([s['head'] for s in meta['sel']])
P = np.fromfile(os.path.join(a.dump, a.pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(P); A = px[tri]
front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
ids = np.arange(len(tri)); roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0); skin = name[td] == 'head'
def nearest(mask):
    zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[mask], ids[mask], roi, zb, ib); return zb, ib
zd, idd = nearest(drawn); zs, _ = nearest(drawn & skin); zt, _ = nearest(skin & ~drawn); got = idd >= 0; first = np.where(got, td[np.maximum(idd, 0)], -1)
by = {str(name[d]): int((first == d).sum()) for d in np.unique(first[got])}; body = got & ~ishead[np.maximum(first, 0)]; over = body & np.isfinite(zs) & (zs - zd <= a.reach); turned = got & (zt < zd)
q5 = lambda v: [round(float(x), 1) for x in np.percentile(v, [0, 25, 50, 75, 100])] if len(v) else None
rep = dict(tool='pipeline/heads/donnie/tripo/first_drawn_by_draw.py', pose=a.pose, box=[x0, y0, x1, y1], pxOfTheBox=int(shp[0] * shp[1]), pxWithNothingOfTheDumpDrawn=int((~got).sum()), firstDrawnPxByDraw=by,
           pxWhereADrawThatIsNotTheHeadsStandsFirst=int(body.sum()), ofThosePxWithTheHeadsDrawnSkinBehindWithinReach=int(over.sum()), reachMm=a.reach, mmTheHeadsSkinLiesBehindQuartiles=q5((zs - zd)[over]),
           ofThoseByDraw={str(name[d]): int((over & (first == d)).sum()) for d in np.unique(first[over])}, pxWhereSkinSeenFromItsBackLiesInFrontOfWhatIsDrawn=int(turned.sum()),
           ofThosePxWhereADrawThatIsNotTheHeadsStandsFirst=int((turned & body).sum()))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep, indent=1))
