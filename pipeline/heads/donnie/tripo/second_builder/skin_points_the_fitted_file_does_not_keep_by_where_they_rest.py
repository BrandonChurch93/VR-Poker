#!/usr/bin/env python3
"""skin_points_the_fitted_file_does_not_keep_by_where_they_rest.py: a READER of two files and a fit's report, by file, no make.
Run from the folder above with PYTHONPATH=. :

    python3 -B second_builder/skin_points_the_fitted_file_does_not_keep_by_where_they_rest.py \
        --glb HEAD.glb --tier-json HEAD.json --fitted FITTED.glb --fit-report FIT.json --out r.json

A READ THAT TAKES IN A FITTED FILE: it calls nothing MET and is not laid beside a read of a head file not fitted alone.
"Skin point" and "kept" are those of shape_normal_rows_in_boxes_whose_points_the_fitted_file_keeps.py (cc841aa67), its lines word
for word: a point of HEAD.glb's head draw that one of its first trianglesThatOwnTexels triangles uses and whose NORMAL is not
zero; kept if FITTED.glb's head draw holds a point of the same TEXCOORD_0 (both parts within 1e-6) that a triangle uses.
NEW HERE, of the skin points NOT kept, by where they rest (mm): how many in the lips' box (x, y); how many inside the fit's own
mouth box (x, y, z; the report's liningByRows.boxMm); their bounding box; counts by bands of 20 mm in y and in z; how far each
stands in z from the foremost KEPT skin point within 3 mm of it in x and y (under 0: behind it); and how many skin triangles have
all three, or any, of their points not kept. It also prints the report's own list shellsOfSkinThatHungOnTheOldInside, summed.
It does not run the fit and does not say which line of the fit took a point out. It changes nothing, makes no head file,
judges nothing."""
import argparse, hashlib, json, os, numpy as np, glbio
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--tier-json', required=True); ap.add_argument('--fitted', required=True)
ap.add_argument('--fit-report', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
J, B = glbio.load(a.glb)
mi, pr = glbio.mesh(J, B, 'head')
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
U0 = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(float)
T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(a.tier_json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
J2, B2 = glbio.load(a.fitted); mi2, pr2 = glbio.mesh(J2, B2, 'head')
P2 = glbio.acc(J2, B2, pr2['attributes']['POSITION']).astype(float); U2 = glbio.acc(J2, B2, pr2['attributes']['TEXCOORD_0']).astype(float)
T2 = glbio.acc(J2, B2, pr2['indices']).reshape(-1, 3).astype(int); used = np.bincount(T2.ravel(), minlength=len(P2)) > 0
tree = cKDTree(U2[used])
kept = np.zeros(len(P0), bool)
for i, hits in enumerate(tree.query_ball_point(U0, 1e-6, p=np.inf)):
    if hits: kept[i] = True
mm = P0 * 1000; gone = skin & ~kept; g = mm[gone]; rep = json.load(open(a.fit_report))
lips = [-45, -110, 45, -70]; mb = rep['liningByRows']['boxMm']
in_lips = (g[:, 0] >= lips[0]) & (g[:, 0] <= lips[2]) & (g[:, 1] >= lips[1]) & (g[:, 1] <= lips[3])
in_mb = np.all((g >= np.array(mb[:3])) & (g <= np.array(mb[3:])), axis=1)
band = lambda v: {f'{int(lo)} to {int(lo) + 20}': int(c) for lo, c in zip(*np.unique(np.floor(v / 20) * 20, return_counts=True))}
kxy = cKDTree(mm[skin & kept][:, :2]); kz = mm[skin & kept][:, 2]; dz = np.full(len(g), np.nan)
for i, hits in enumerate(kxy.query_ball_point(g[:, :2], 3.0)):
    if hits: dz[i] = g[i, 2] - kz[hits].max()
has = ~np.isnan(dz); gt = gone[TS]; shells = rep.get('lipLoop', {}).get('shellsOfSkinThatHungOnTheOldInside')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), 'firstLine': 'A READ THAT TAKES IN A FITTED FILE: it calls nothing MET.',
       'head': {'file': os.path.basename(a.glb), 'sha256': sha(a.glb), 'points': int(len(P0)), 'skinPoints': int(skin.sum()), 'skinTriangles': int(own)},
       'fitted': {'file': a.fitted, 'sha256': sha(a.fitted)}, 'fitReport': {'file': a.fit_report, 'sha256': sha(a.fit_report), 'mouthBoxMm': mb,
                  'trianglesTakenOut': rep['before']['trianglesTakenOut'], 'liningByRowsTriangles': rep['liningByRows']['triangles'],
                  'shellsOfSkinThatHungOnTheOldInside': {'shells': len(shells), 'largest': max(shells), 'trianglesInAll': int(sum(shells))} if shells else None},
       'lipsBoxMm': lips, 'skinPointsNotKept': int(gone.sum()), 'inTheLipsBoxXY': int(in_lips.sum()), 'outsideTheLipsBoxXY': int((~in_lips).sum()),
       'insideTheFitsMouthBoxXYZ': int(in_mb.sum()), 'outsideTheFitsMouthBoxXYZ': int((~in_mb).sum()),
       'outsideTheLipsBoxXY_insideTheFitsMouthBoxXYZ': int((~in_lips & in_mb).sum()), 'outsideBoth': int((~in_lips & ~in_mb).sum()),
       'boundingBoxMm': [[round(float(v), 1) for v in g.min(0)], [round(float(v), 1) for v in g.max(0)]],
       'byYBand20Mm': band(g[:, 1]), 'byZBand20Mm': band(g[:, 2]),
       'ofThoseOutsideTheLipsBoxXY': {'byYBand20Mm': band(g[~in_lips][:, 1]), 'byZBand20Mm': band(g[~in_lips][:, 2]), 'byXBand20Mm': band(g[~in_lips][:, 0])},
       'zFromTheForemostKeptSkinPointWithin3MmInXY': {'withSuchAPoint': int(has.sum()), 'withNone': int((~has).sum()),
            'behindItByOver5Mm': int((dz[has] < -5).sum()), 'behindItByOver1Mm': int((dz[has] < -1).sum()), 'within1Mm': int((np.abs(dz[has]) <= 1).sum()),
            'beforeItByOver1Mm': int((dz[has] > 1).sum()), 'medianMm': round(float(np.median(dz[has])), 2) if has.any() else None},
       'skinTriangles': {'allThreePointsNotKept': int(gt.all(1).sum()), 'anyPointNotKept': int(gt.any(1).sum())}}
json.dump(out, open(a.out, 'w'), indent=1)
print(out['firstLine'])
for k in ['skinPointsNotKept', 'inTheLipsBoxXY', 'outsideTheLipsBoxXY', 'insideTheFitsMouthBoxXYZ', 'outsideTheLipsBoxXY_insideTheFitsMouthBoxXYZ', 'outsideBoth', 'boundingBoxMm', 'byYBand20Mm', 'byZBand20Mm', 'ofThoseOutsideTheLipsBoxXY', 'zFromTheForemostKeptSkinPointWithin3MmInXY', 'skinTriangles']:
    print(' ', k, json.dumps(out[k]))
print('  fit report', json.dumps(out['fitReport'])[:400])
