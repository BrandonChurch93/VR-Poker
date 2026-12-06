"""Where the strands of Brandon's file live in its hair (B1713 (4)): in the mesh, in the normal picture or in the colour picture; and how fine its rows and texels are there.

  python3 -B his_hair_where.py [--his /tmp/tripo/donnie] [--sample 20000] [--radii 1.5,3] [--json out.json]

His kept hair rows (tripo/donnie.hair.kept.npz) in mm (the head file's frame, tripo/hair.on_head.frames.json). For a lot of --sample hair points (seed 1), and each radius r of --radii:
- MESH: the angle between the point's own normal and the mean of his point normals within r mm (a smooth cap reads 0; ridges r mm apart or closer read high).
- NORMAL PICTURE: the angle by which his normal picture turns the point's normal (hair_normal_bake.his_normals), and the angle between the turned normal and the mean of the turned normals within r mm.
- COLOUR PICTURE: the texel's luma (0.2126 r + 0.7152 g + 0.0722 b) at the point less the mean luma of the points within r mm: its spread, beside the hair's mean luma.
Also: his hair rows' side length, his texels a mm in the hair (from each row's area on the head and in the picture), his points and rows in the hair."""
import sys, os, json, argparse
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import hair_normal_bake as hb
ap = argparse.ArgumentParser(); ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--hisNormal', default='/tmp/tripo/donnie/image2.png'); ap.add_argument('--hisColour', default='/tmp/tripo/donnie/image0.jpg')
ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz'))
ap.add_argument('--sample', type=int, default=20000); ap.add_argument('--radii', default='1.5,3'); ap.add_argument('--json')
a = ap.parse_args(); Image.MAX_IMAGE_PIXELS = None
HP, HS, HN, info = hb.his_normals(a); HP = HP * 1000                                   # his hair points (mm), the normals as his picture turns them, his own point normals
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); T = I[kept].astype(np.int64); ids = np.unique(T)
P = np.load(a.his + '/P.npy').astype(np.float64) * F['s'] * 1000; UV = np.load(a.his + '/UV.npy').astype(np.float64); col = np.asarray(Image.open(a.hisColour).convert('RGB')).astype(float); S = col.shape[0]; SN = Image.open(a.hisNormal).size[0]
e = np.concatenate([np.linalg.norm(P[T[:, i]] - P[T[:, (i + 1) % 3]], axis=1) for i in range(3)]); ar = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
u = UV[T] * S; au = np.abs((u[:, 1, 0] - u[:, 0, 0]) * (u[:, 2, 1] - u[:, 0, 1]) - (u[:, 2, 0] - u[:, 0, 0]) * (u[:, 1, 1] - u[:, 0, 1])) / 2; ok = ar > 1e-9; tm = np.sqrt(au[ok] / ar[ok])
uvp = UV[ids]; luma = col[np.clip((uvp[:, 1] * S).astype(int), 0, S - 1), np.clip((uvp[:, 0] * S).astype(int), 0, S - 1)] @ np.array([0.2126, 0.7152, 0.0722])
q = lambda v: [round(float(x), 3) for x in np.percentile(v, [10, 50, 90])]; ang = lambda x, y: np.degrees(np.arccos(np.clip((x * y).sum(1), -1, 1)))
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/his_hair_where.py', 'hisHair': {'points': int(len(ids)), 'rows': int(len(T)), 'areaMm2': round(float(ar.sum()), 0), 'rowsSideMm_10th_middle_90th': q(e), 'pictures': [S, SN], 'texelsAMm_10th_middle_90th': q(tm), 'mmATexel_middle': round(float(1 / np.median(tm)), 4), 'texelsInAllHisHairRows': int(au.sum())},
       'hisNormalPictureTurnsHisPointNormalDeg_10th_middle_90th': q(ang(HS, HN)), 'hairsMeanLuma': round(float(luma.mean()), 2), 'hairsLuma_10th_middle_90th': q(luma), 'sample': a.sample, 'withinMm': {}}
rng = np.random.default_rng(1); pick = rng.choice(len(HP), size=min(a.sample, len(HP)), replace=False); tree = cKDTree(HP)
for r in [float(x) for x in a.radii.split(',')]:
    nb = tree.query_ball_point(HP[pick], r, workers=-1); mN = np.zeros((len(pick), 3)); mS = np.zeros((len(pick), 3)); mL = np.zeros(len(pick)); cnt = np.zeros(len(pick))
    for k, n_ in enumerate(nb): mN[k] = HN[n_].sum(0); mS[k] = HS[n_].sum(0); mL[k] = luma[n_].mean(); cnt[k] = len(n_)
    out['withinMm'][str(r)] = {'hisPointsWithin_middle': int(np.median(cnt)), 'MESH_pointNormalAgainstTheMeanDeg_10th_middle_90th': q(ang(HN[pick], hb.unit(mN))), 'MESH_AND_NORMAL_PICTURE_turnedNormalAgainstTheMeanDeg_10th_middle_90th': q(ang(HS[pick], hb.unit(mS))),
                               'COLOUR_lumaLessTheMean_spread_sd': round(float((luma[pick] - mL).std()), 2), 'COLOUR_lumaLessTheMean_10th_90th': [q(luma[pick] - mL)[0], q(luma[pick] - mL)[2]]}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps(out, indent=1))
