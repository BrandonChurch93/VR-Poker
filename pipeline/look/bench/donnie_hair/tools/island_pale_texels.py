"""In a hairline_island.py patch: how many texels of the rows whose three points are all hair (_PART 6) took a pale colour (mean of r, g, b over --pale), and where
those rows stand on the head; the same for the all-skin rows that took a dark one. For the pale wedge under Vince's hair's edge (B1584 (1)).

  python3 -B island_pale_texels.py --head head.glb --patches name=patch.npz,name=patch.npz [--pale 110] [--json out.json]"""
import sys, os, json, argparse
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--patches', required=True); ap.add_argument('--pale', type=float, default=110.0); ap.add_argument('--json'); a = ap.parse_args()
J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); part = M['part'].ravel(); T = M['T']; P = M['P'] * 1000; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/island_pale_texels.py', 'head': os.path.basename(a.head), 'paleOver': a.pale, 'patches': {}}
for item in a.patches.split(','):
    name, f = item.split('=', 1); p = np.load(f); S = int(p['picture']); pic = np.zeros((S, S, 3)); pic[p['colour_row'], p['colour_col']] = p['colour_rgb']; rows = p['rows']; o = {}
    for kind, val, test in (('allHairRows', 6, lambda l: l > a.pale), ('allSkinRows', 0, lambda l: l <= a.pale)):
        n = 0; bad = 0; badrows = []
        for i, r in enumerate(rows):
            if not (part[T[r]] == val).all(): continue
            xs, ys, w = raster(p['row_uv'][i] * S)
            if not len(xs): continue
            l = pic[ys, xs].mean(1); n += len(xs); b = int(test(l).sum()); bad += b
            if b > 0.5 * len(xs): badrows.append(int(r))
        mid = P[T[badrows]].mean(1) if badrows else np.zeros((0, 3))
        o[kind] = {'texels': n, ('pale' if val == 6 else 'dark'): bad, 'rowsMoreThanHalfSo': len(badrows), 'thoseRowsMiddlesMm_x_y_z_least_most': [[round(float(v), 1) for v in mid.min(0)], [round(float(v), 1) for v in mid.max(0)]] if len(mid) else None,
                   'thoseRowsAreaMm2': round(float(0.5 * np.linalg.norm(np.cross(P[T[badrows, 1]] - P[T[badrows, 0]], P[T[badrows, 2]] - P[T[badrows, 0]]), axis=1).sum()), 1) if badrows else 0.0}
    out['patches'][name] = o
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
