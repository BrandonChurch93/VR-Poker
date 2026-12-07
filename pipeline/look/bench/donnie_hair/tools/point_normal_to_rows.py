"""A trial on a COPY of a head (B2102 (5), Donnie's row C: the cause by parts): the stored normal of named SKIN points is set to the mean of their own skin rows'
normals. No place of a point, no row, unwrapping or texel changes; only NORMAL of the named points and of every skin point at the same place.

  python3 -B point_normal_to_rows.py --head head.glb [--points 1457,...] [--near 1457 --withinMm 30 --over 40] [--out trial.glb] --json out.json

A row's own normal: the cross of its sides. For a point: the area-weighted mean of the own normals of the rows that hold it (or a point at its place) and have
no hair point (_PART 6). TOLD for every named point: the angle (deg) of its stored normal from that mean before the change, and from each of its rows' own normals.
--near p --withinMm m --over d: a list only, nothing changed by it: the skin points within m mm of point p whose stored normal stands over d degrees from that mean.
Without --out nothing is written but the json.
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--points', default=''); ap.add_argument('--near', type=int); ap.add_argument('--withinMm', type=float, default=30); ap.add_argument('--over', type=float, default=40)
    ap.add_argument('--out'); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P'].astype(float); N = M['N'].astype(float).copy(); part = M['part'].ravel(); N0 = N.copy()
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); skinrow = (part[T] != a.hair).all(1)
    from scipy.spatial import cKDTree
    tr = cKDTree(P); same = lambda i: [int(q) for q in tr.query_ball_point(P[i], 1e-6) if part[q] != a.hair]
    rowsOf = {}
    for r in np.nonzero(skinrow)[0]:
        for p in T[r]: rowsOf.setdefault(int(p), []).append(int(r))
    def mean(i):
        rs = sorted({r for q in same(i) for r in rowsOf.get(q, [])})
        if not rs: return None, rs
        m = fn[rs].sum(0); return m / np.linalg.norm(m), rs
    ang = lambda u, v: float(np.degrees(np.arccos(np.clip(u @ v / (np.linalg.norm(u) * np.linalg.norm(v)), -1, 1))))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/point_normal_to_rows.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'points': []}
    if a.near is not None:
        lst = []
        for q in tr.query_ball_point(P[a.near], a.withinMm / 1000):
            if part[q] == a.hair: continue
            m, rs = mean(q)
            if m is not None and ang(N0[q], m) > a.over: lst.append({'point': int(q), 'mmFromThePoint': round(float(np.linalg.norm(P[q] - P[a.near]) * 1000), 1), 'degFromItsSkinRowsMean': round(ang(N0[q], m), 1), 'skinRows': len(rs), 'atThePlaceOfAHairPoint': bool(any(part[x] == a.hair for x in tr.query_ball_point(P[q], 1e-6)))})
        out['near'] = {'point': a.near, 'withinMm': a.withinMm, 'overDeg': a.over, 'skinPointsOver': sorted(lst, key=lambda x: -x['degFromItsSkinRowsMean'])}
    moved = set()
    for i in [int(x) for x in a.points.split(',') if x]:
        m, rs = mean(i)
        for q in same(i):
            out['points'].append({'point': q, 'namedPoint': i, 'degFromItsSkinRowsMeanBefore': round(ang(N0[q], m), 1), 'degFromEachSkinRowBefore': {str(r): round(ang(N0[q], fn[r]), 1) for r in rs if q in T[r]}, 'normalBefore': [round(float(x), 4) for x in N0[q]], 'normalAfter': [round(float(x), 4) for x in m]})
            N[q] = m; moved.add(q)
    out['pointsChanged'] = len(moved)
    if a.out and moved:
        mi, pr = g.mesh(J, B, a.mesh); g.put(J, B, pr['attributes']['NORMAL'], N.astype(np.float32)); g.save(a.out, J, B); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
        J2, B2 = g.load(a.out); M2 = g.read_mesh(J2, B2, a.mesh); ch = np.nonzero(np.abs(M2['N'] - M['N']).max(1) > 1e-6)[0]; out['check'] = {'placesRowsUnwrappingAsBefore': bool(np.array_equal(M2['P'], M['P']) and np.array_equal(M2['T'], M['T']) and np.array_equal(M2['UV'], M['UV'])), 'pointsWhoseNormalDiffers': [int(x) for x in ch]}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out)[:3000])

if __name__ == '__main__': main()
