"""The colour a head's picture holds under its streaked hair rows, beside the colour Brandon's file holds at the same places on the head.

  python3 -B streak_colour.py --head head.glb --rows rows.npz (of picture_stretch.py) | --box x0,y0,z0,x1,y1,z1 --his ARRAYS --frames frames.json --key vince.film [--kind 0] [--json out.json]

For every texel of the colour picture whose middle lies under a listed row of the kind asked (0 all hair, 1 all skin, 2 hair and skin): the picture's own value there; the
texel's place on the head (mm, from the row's three points); Brandon's point nearest that place (his arrays taken into the head's frame by frames[key]: place x s + t)
and his colour picture read at that point's own unwrapping. `pale` = a texel or a point whose red stands over --pale (default 110 of 255): hair reads far under it, skin far over.
`dark` = the rest. With --box in place of --rows every row of the kind in the box is read, streaked or not.
Also, for each row, how many texels of the picture it holds across its stretched direction (its length that way on the head times its least texels a mm)."""
import sys, os, io, json, argparse
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--rows'); ap.add_argument('--box'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skin', type=int, default=0); ap.add_argument('--his', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--key', required=True)
ap.add_argument('--kind', type=int, default=0); ap.add_argument('--pale', type=int, default=110); ap.add_argument('--json')
a = ap.parse_args(); J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); P = M['P'].astype(float) * 1000; T = M['T']; UV = M['UV'].astype(float)
mesh = [m for m in J['meshes'] if m['name'] == a.mesh][0]; mat = J['materials'][mesh['primitives'][0]['material']]; img = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
bv = J['bufferViews'][img['bufferView']]; o = bv.get('byteOffset', 0); pic = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB')).astype(float); S = pic.shape[0]
if a.rows: z = np.load(a.rows); k = z['kind'] == a.kind; rows = z['rows'][k]; least = z['least'][k]; dirn = z['direction'][k]
else:      # every row of the kind in --box (mm), streaked or not; the count across the stretch is then left out
    part = M['part'].ravel(); hp = part[T] == a.hair; sk = part[T] == a.skin; kind = np.where(hp.all(1), 0, np.where(sk.all(1), 1, np.where(hp.any(1) & sk.any(1), 2, 3))); b = [float(v) for v in a.box.split(',')]; mid = P[T].mean(1)
    rows = np.where((kind == a.kind) & (mid >= b[:3]).all(1) & (mid <= b[3:]).all(1))[0]; least = np.ones(len(rows)); dirn = np.tile([0.0, 1.0, 0.0], (len(rows), 1))
F = json.load(open(a.frames))[a.key]; Ph = np.load(a.his + '/P.npy'); UVh = np.load(a.his + '/UV.npy'); H = (Ph * F['s'] + np.array(F['t'])) * 1000
lo = P[T[rows]].reshape(-1, 3).min(0) - 15; hi = P[T[rows]].reshape(-1, 3).max(0) + 15; near = np.where(((H >= lo) & (H <= hi)).all(1))[0]; tree = cKDTree(H[near])
hp = np.asarray(Image.open(a.his + '/image0.jpg').convert('RGB')).astype(float); Sh = hp.shape[0]
tx = []; place = []; across = []
for r, l, d in zip(rows, least, dirn):
    u = UV[T[r]] * S; p = P[T[r]]; across.append(float((p @ d).max() - (p @ d).min()) * float(l))
    x0, y0 = np.floor(u.min(0)).astype(int); x1, y1 = np.ceil(u.max(0)).astype(int); xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    A = np.array([[u[1, 0] - u[0, 0], u[2, 0] - u[0, 0]], [u[1, 1] - u[0, 1], u[2, 1] - u[0, 1]]])
    if abs(np.linalg.det(A)) < 1e-9: continue
    bc = np.linalg.solve(A, np.stack([xs.ravel() - u[0, 0], ys.ravel() - u[0, 1]])); w1, w2 = bc; w0 = 1 - w1 - w2; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    if not ins.any(): continue
    tx.append(np.stack([xs.ravel()[ins], ys.ravel()[ins]], 1)); place.append(w0[ins, None] * p[0] + w1[ins, None] * p[1] + w2[ins, None] * p[2])
tx = np.concatenate(tx); place = np.concatenate(place); own = pic[np.clip(tx[:, 1].astype(int), 0, S - 1), np.clip(tx[:, 0].astype(int), 0, S - 1)]
dist, i = tree.query(place); uh = UVh[near[i]]; his = hp[np.clip((uh[:, 1] * Sh).astype(int), 0, Sh - 1), np.clip((uh[:, 0] * Sh).astype(int), 0, Sh - 1)]
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/streak_colour.py', 'head': os.path.basename(a.head), 'headSha256': __import__('hashlib').sha256(open(a.head, 'rb').read()).hexdigest(), 'picture': [img.get('name'), S], 'kind': ['allHair', 'allSkin', 'hairAndSkin'][a.kind],
       'rowsFrom': os.path.basename(a.rows) if a.rows else 'every row of the kind in the box ' + a.box, 'rows': int(len(rows)), 'texelsUnderThem': int(len(tx)), 'texelsAcrossTheStretch_middle_least_most': [round(float(np.median(across)), 2), round(float(np.min(across)), 2), round(float(np.max(across)), 2)],
       'mmOnTheHeadAlongTheStretch_middle_most': [round(float(np.median(np.array(across) / least)), 1), round(float((np.array(across) / least).max()), 1)],
       'thePicturesMeanRgb': [round(float(v), 1) for v in own.mean(0)], 'hisMeanRgbAtTheSamePlaces': [round(float(v), 1) for v in his.mean(0)], 'mmToHisNearestPoint_middle_p95': [round(float(np.median(dist)), 2), round(float(np.percentile(dist, 95)), 2)],
       'pale': a.pale, 'paleTexelsOfThePicture': int((own[:, 0] > a.pale).sum()), 'paleAtHisSamePlaces': int((his[:, 0] > a.pale).sum()), 'darkTexelsOfThePicture': int((own[:, 0] <= a.pale).sum()), 'darkAtHisSamePlaces': int((his[:, 0] <= a.pale).sum())}
if not a.rows: out.pop('texelsAcrossTheStretch_middle_least_most'); out.pop('mmOnTheHeadAlongTheStretch_middle_most')
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
