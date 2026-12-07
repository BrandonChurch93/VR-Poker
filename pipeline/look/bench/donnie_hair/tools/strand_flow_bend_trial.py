"""Kind tl12, road (1) (Donnie, B1937 (3)): a point row `_FLOWG` beside `_FLOW`, so that the strand lines bend INSIDE a three-point row instead of at its edge.
A TRIAL: the output is a trial copy; no picture is changed, nothing is bound. The row is read only by tools/game_three_views.mjs --strandTile.

  python3 -B strand_flow_bend_trial.py --head trial_with_FLOW.glb --out trial.glb --json out.json [--hair 6]

WHY: `_FLOW` is one number c a point (tools/strand_flow_trial.py); a px takes c mixed straight between its row's three points, so c's level lines (the strand
lines) run straight inside a row and bend at its edge: the pleats.
`_FLOWG`, three numbers on every hair point (0 elsewhere): c's own direction and rate on the surface AT THAT POINT, in the file's frame: the mean, by area, of
c's straight slopes on the all-hair rows that meet at the point's place (points standing at one place are one place and take one value), laid into the plane
square to the place's normal.
AT DRAW TIME each point forecasts c at the px straight from its own c and its own `_FLOWG`; the px takes the three forecasts mixed by its place in the row:
  c(px) = sum over the row's points of w_i (c_i + G_i . (p - p_i)), which the drawing tool reckons as [mix of (c_i - G_i . p_i)] + [mix of G_i] . [mix of p_i].
At a point c and its slope are the point's own from every row round it; along an edge c is the same from both rows; so the lines turn inside the rows.
`_FLOW` itself is not changed, and neither are the tile, the pictures or any other row of the file.
TOLD: for every corner of every all-hair row the angle between that row's own straight slope of c and the corner's `_FLOWG` (the bend the old kind makes at that
corner and this one spreads over the row): mean, middle, 95th hundredth; how far the points' forecasts miss c at their neighbours along the edges (mm of c:
the bulge the mixing can put into a row); the bytes of the row as written and RECKONED as two numbers on the hair points alone.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json', required=True); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; N = unit(M['N']); part = M['part'].ravel(); n = len(P)
    if '_FLOW' not in pr['attributes']: print('STOP: the head carries no point row _FLOW'); sys.exit(2)
    if '_FLOWG' in pr['attributes']: print('STOP: the head carries a point row _FLOWG already'); sys.exit(2)
    c = g.acc(J, B, pr['attributes']['_FLOW']).astype(np.float64).ravel(); hair = (part[T] == a.hair).all(1); th = T[hair]; hp = np.unique(th)
    key = np.round(P[hp] * 1e6).astype(np.int64); _, first, place = np.unique(key, axis=0, return_index=True, return_inverse=True); place = place.ravel(); m = len(first); pl = np.full(n, -1); pl[hp] = place
    NN = np.zeros((m, 3)); np.add.at(NN, place, N[hp]); NN = unit(NN); cp = np.zeros(m); cp[place] = c[hp]; twice = float(np.abs(c[hp] - cp[place]).max())      # one c for a place?
    e1 = P[th[:, 1]] - P[th[:, 0]]; e2 = P[th[:, 2]] - P[th[:, 0]]; nt = np.cross(e1, e2); n2 = np.maximum((nt * nt).sum(1), 1e-30); area = 0.5 * np.sqrt(n2)
    gt = ((c[th[:, 1]] - c[th[:, 0]])[:, None] * np.cross(e2, nt) + (c[th[:, 2]] - c[th[:, 0]])[:, None] * np.cross(nt, e1)) / n2[:, None]     # c's straight slope on each all-hair row
    G = np.zeros((m, 3)); W = np.zeros(m)
    for k in range(3): np.add.at(G, pl[th[:, k]], gt * area[:, None]); np.add.at(W, pl[th[:, k]], area)
    G /= np.maximum(W, 1e-30)[:, None]; G -= (G * NN).sum(1, keepdims=True) * NN
    ang = []
    for k in range(3):
        gi = G[pl[th[:, k]]]; cs = (unit(gi) * unit(gt)).sum(1); ang.append(np.degrees(np.arccos(np.clip(cs, -1, 1))))
    ang = np.concatenate(ang); miss = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        for p, q in ((i, j), (j, i)): miss.append(np.abs(c[th[:, p]] + (G[pl[th[:, p]]] * (P[th[:, q]] - P[th[:, p]])).sum(1) - c[th[:, q]]))
    miss = np.concatenate(miss) * 1000; gl = np.linalg.norm(G, axis=1)
    row = np.zeros((n, 3), np.float32); row[hp] = G[place].astype(np.float32)
    B2 = bytearray(B); B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': row.nbytes, 'target': 34962}); B2.extend(row.tobytes())
    J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': n, 'type': 'VEC3', 'min': [float(v) for v in row.min(0)], 'max': [float(v) for v in row.max(0)]}); pr['attributes']['_FLOWG'] = len(J['accessors']) - 1
    g.save(a.out, J, B2); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); pc = lambda v, q: [round(float(x), 3) for x in np.percentile(v, q)]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_flow_bend_trial.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'points': n, 'hairPoints': int(len(hp)), 'hairPlaces': int(m), 'allHairRows': int(hair.sum()),
           'cDiffersBetweenPointsOfOnePlace_most_m': twice, 'rateOfC_atThePlaces_p5_middle_p95': pc(gl, [5, 50, 95]),
           'angleBetweenARowsOwnSlopeAndItsCornersRow_deg': {'mean': round(float(ang.mean()), 2), 'middle_p95': pc(ang, [50, 95]), 'cornersOver20Deg_share': round(float((ang > 20).mean()), 4)},
           'aPointsForecastMissesItsNeighboursC_mm': {'mean': round(float(miss.mean()), 3), 'middle_p95_most': pc(miss, [50, 95, 100])},
           'rowBytes_asWritten_float32x3OnAllPoints': int(row.nbytes), 'rowBytes_reckoned_twoFloat32OnTheHairPointsAlone_withUint16Index': int(len(hp) * 10),
           'out': os.path.basename(a.out), 'outSha256': sha(a.out), 'outBytes': os.path.getsize(a.out), 'bytesMore': os.path.getsize(a.out) - os.path.getsize(a.head)}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
