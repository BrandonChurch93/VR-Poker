"""Row SS (Donnie): a TRIAL copy of a head whose strand tile is stilled on named points. Nothing of the build is touched; the copy is bound nowhere.

  python3 -B flow_still_points_trial.py --head in.glb --out trial.glb --points 4855,4860,4879 --scale 0 --json out.json

The game's strand tile (src/faces/strand-tile.ts, read only) tilts the lit normal by slope * tile(c) * grad c, where c is each point's straight forecast
c_i + G_i . (P - P_i) carried to the px (c_i = `_FLOW`, G_i = `_FLOWG`). This tool multiplies `_FLOWG` of the named points by --scale and leaves `_FLOW`,
the places, the normals, the pictures and every other point as they are. At a named point the count c is unchanged (it is c_i there); with --scale 0 the
count no longer changes around that point, so the tile's tilt goes to nothing at it and grows back toward the row's other points.
Told: for every all-hair row holding a named point, its points, its area, the angle of each point's normal off the row's own face normal, and grad c's
length (the rate) at each point before and after. The points must be hair points on all-hair rows or the tool stops.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--points', required=True); ap.add_argument('--scale', type=float, default=0.0)
    ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P']; N = unit(M['N']); part = M['part'].ravel()
    if '_FLOWG' not in pr['attributes']: print('STOP: the head carries no point row _FLOWG'); sys.exit(2)
    G = g.acc(J, B, pr['attributes']['_FLOWG']).astype(np.float64); pts = [int(v) for v in a.points.split(',')]
    for p in pts:
        if part[p] != a.hair: print('STOP: point %d is no hair point' % p); sys.exit(2)
    allhair = (part[T] == a.hair).all(1); rows = {}
    G2 = G.copy(); G2[pts] *= a.scale
    for r in np.nonzero(np.isin(T, pts).any(1))[0]:
        t = T[r]; fn = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); area = float(np.linalg.norm(fn)) / 2; fn = unit(fn)
        inplane = lambda v: v - (v @ fn) * fn
        rows[str(int(r))] = {'points': [int(v) for v in t], 'allHair': bool(allhair[r]), 'areaMm2': round(area * 1e6, 2),
                             'normalsOffTheFaceDeg': [round(float(np.degrees(np.arccos(np.clip(abs(N[v] @ fn), 0, 1)))), 1) for v in t],
                             'rateBefore': [round(float(np.linalg.norm(inplane(G[v]))), 3) for v in t], 'rateAfter': [round(float(np.linalg.norm(inplane(G2[v]))), 3) for v in t]}
    g.put(J, B, pr['attributes']['_FLOWG'], G2.astype(np.float32)); g.save(a.out, J, B)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/flow_still_points_trial.py', 'head': a.head, 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'points': pts, 'scale': a.scale,
           'trial': a.out, 'trialSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'rowsHoldingANamedPoint': len(rows), 'ofThemNotAllHair': int(sum(1 for v in rows.values() if not v['allHair'])), 'rows': rows}
    json.dump(out, open(a.json, 'w'), indent=1); print({k: out[k] for k in ('trialSha256', 'points', 'scale', 'rowsHoldingANamedPoint', 'ofThemNotAllHair')})
    for k, v in rows.items(): print(k, v)

if __name__ == '__main__': main()
