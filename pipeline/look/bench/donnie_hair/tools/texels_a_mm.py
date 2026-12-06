"""How large one texel of a head's pictures lies on the head, by kind of row (_PART of all three points), and how many px that is in a still of the game.

  python3 -B texels_a_mm.py --head head.glb [--sizes 1024,2048] [--record still.png.record.json] [--json out.json]

For each kind: the rows, their area in mm2, and the middle (by area) over the rows of sqrt(unwrapped area / area on the head) times each picture size = texels a mm;
its inverse = mm a texel. With --record (game_three_views.mjs): px a mm at the head's centre = format height / (2 x distance x tan(fov / 2)), and px a texel."""
import sys, os, json, argparse, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--head'); ap.add_argument('--sizes', default='1024,2048'); ap.add_argument('--record'); ap.add_argument('--json'); a = ap.parse_args()
J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel(); sizes = [int(s) for s in a.sizes.split(',')]
e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; A = 0.5 * np.linalg.norm(np.cross(e1, e2), axis=1); u1 = UV[T[:, 1]] - UV[T[:, 0]]; u2 = UV[T[:, 2]] - UV[T[:, 0]]; Au = 0.5 * np.abs(u1[:, 0] * u2[:, 1] - u1[:, 1] * u2[:, 0])
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/texels_a_mm.py', 'head': os.path.basename(a.head), 'headSha256': __import__('hashlib').sha256(open(a.head, 'rb').read()).hexdigest(), 'kinds': {}}
pxmm = None
if a.record:
    r = json.load(open(a.record)); c = np.array(r['camera']['placeM']); h = np.array(r['asDrawn']['centreInTheRoomM']); d = float(np.linalg.norm(c - h)); fov = float(r['cameraOfThisStill']['fov']); pxmm = r['format'][1] / (2 * d * 1000 * math.tan(math.radians(fov) / 2))
    out['still'] = {'record': os.path.basename(a.record), 'cameraToTheHeadsCentreM': round(d, 4), 'fovDeg': fov, 'formatHeightPx': r['format'][1], 'pxAMm': round(pxmm, 3)}
for k in np.unique(part):
    m = (part[T] == k).all(1) & (A > 1e-6)
    if m.sum() < 5: continue
    d = np.sqrt(Au[m] / A[m]); w = A[m]; o = np.argsort(d); cw = np.cumsum(w[o]) / w.sum(); med = float(d[o][np.searchsorted(cw, 0.5)]); e = {'rows': int(m.sum()), 'areaMm2': round(float(w.sum()))}
    for S in sizes:
        e['picture%d' % S] = {'texelsAMm_middleByArea': round(med * S, 3), 'mmATexel': round(1 / (med * S), 3)}
        if pxmm: e['picture%d' % S]['pxATexelInTheStill'] = round(pxmm / (med * S), 2)
    out['kinds']['_PART %d' % int(k)] = e
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
