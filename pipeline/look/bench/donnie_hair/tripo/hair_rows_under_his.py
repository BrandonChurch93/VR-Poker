"""Hair rows of a rough head that lie under Brandon's hair surface in the front view (x to his left, y up, z to the front; mm).

  python3 -B hair_rows_under_his.py <head glb> [--radius 1.0] [--area 50] [--lack 2] [--zmin -40] [--rows 10148,9961] [--json out.json]

For each hair row (three points of _PART 6): its area, and at its middle and at its three corners the lack = the highest z of Brandon's
hair points within --radius mm in x, y (points with z over --zmin only) minus the row's z there. A row is "large and sunk" when its area is
over --area mm2 and the lack at its middle is over --lack mm. Nothing is changed."""
import sys, json, argparse, hashlib, os
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough')
ap.add_argument('--kept', default=os.path.join(HERE, 'donnie.hair.kept.npz')); ap.add_argument('--radius', type=float, default=1.0); ap.add_argument('--area', type=float, default=50.0); ap.add_argument('--lack', type=float, default=2.0)
ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--rows', default=''); ap.add_argument('--json'); a = ap.parse_args()
J, B = g.load(a.glb); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; part = M['part'].ravel(); hr = np.where((part[T] == 6).all(1))[0]
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); q = np.unique(I[kept])
HP = (F['s'] * (np.load(a.his + '/P.npy')[q].astype(np.float64) @ np.array(F['R']).T) + np.array(F['t'])) * 1000; HP = HP[HP[:, 2] > a.zmin]; tree = cKDTree(HP[:, :2])
def top(p2):
    return np.array([HP[nb, 2].max() if nb else np.nan for nb in tree.query_ball_point(p2, a.radius)])
tri = P[T[hr]]; mid = tri.mean(1); area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2; front = mid[:, 2] > a.zmin
lack = top(mid[:, :2]) - mid[:, 2]; lc = np.stack([top(tri[:, k, :2]) - tri[:, k, 2] for k in range(3)], 1)
big = front & (area > a.area) & (lack > a.lack)
def row(i): return {'row': int(hr[i]), 'areaMm2': round(float(area[i]), 1), 'middleMm': [round(float(v), 1) for v in mid[i]], 'lackAtTheMiddleMm': None if np.isnan(lack[i]) else round(float(lack[i]), 2), 'lackAtItsCornersMm': [None if np.isnan(v) else round(float(v), 2) for v in lc[i]]}
out = {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'hairRows': int(len(hr)), 'inFront': int(front.sum()), 'radiusMm': a.radius, 'areaOverMm2': a.area, 'lackOverMm': a.lack,
       'rowsAreaMm2_mid_95_most': [round(float(v), 1) for v in (*np.percentile(area[front], [50, 95]), area[front].max())], 'rowsOverTheArea': int((front & (area > a.area)).sum()),
       'lackAtTheMiddleMm_mid_95_most': [round(float(v), 2) for v in (*np.nanpercentile(lack[front], [50, 95]), np.nanmax(lack[front]))], 'rowsWithLackOver': int((front & (lack > a.lack)).sum()),
       'largeAndSunk': int(big.sum()), 'largeAndSunkAreaMm2': round(float(area[big].sum()), 1), 'theLargestOfThem': [row(i) for i in sorted(np.where(big)[0], key=lambda i: -area[i])[:12]],
       'named': [row(int(np.where(hr == int(r))[0][0])) for r in a.rows.split(',') if r]}
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
