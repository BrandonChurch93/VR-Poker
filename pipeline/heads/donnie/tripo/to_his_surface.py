"""to_his_surface.py: from every point of a built tier at rest to the surface of his file (every triangle of it, clothes and all), in mm.
    python3 to_his_surface.py --his donnie_head_tripo_5b6fceb5.glb --place cut.json --tiers film=a.glb,rough=b.glb
His file is read as it came and placed in the head's frame by the scale, turn and move of cut.json (as tripo_cut.py reads them off the irises). For each point the 12 nearest
points of his file are found and the distance is the least to any triangle that has one of them as a corner.
"""
import argparse, json, struct, sys, os
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--his'); ap.add_argument('--place'); ap.add_argument('--tiers'); ap.add_argument('--k', type=int, default=12); a = ap.parse_args()
f = open(a.his, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; J = json.loads(f[20:20 + jl]); B = memoryview(f)[20 + jl + 8:]
def acc(i, dt, n):
    q = J['accessors'][i]; bv = J['bufferViews'][q['bufferView']]; o = bv.get('byteOffset', 0) + q.get('byteOffset', 0)
    return np.frombuffer(B, dt, q['count'] * n, o).reshape(-1, n)
p = J['meshes'][0]['primitives'][0]; P = acc(p['attributes']['POSITION'], '<f4', 3).astype(np.float64); T = acc(p['indices'], {5125: '<u4', 5123: '<u2'}[J['accessors'][p['indices']]['componentType']], 1).reshape(-1, 3).astype(np.int64)
c = json.load(open(a.place)); roll = np.radians(c['rollDeg']); yaw = np.radians(c['yawDeg']); cr_, sr_ = np.cos(-roll), np.sin(-roll); cy_, sy_ = np.cos(yaw), np.sin(yaw)
Rm = np.array([[cy_, 0, sy_], [0, 1, 0], [-sy_, 0, cy_]]) @ np.array([[cr_, -sr_, 0], [sr_, cr_, 0], [0, 0, 1]])
Pm = ((P - np.array(c['originInTheFilesUnits'])) @ Rm.T) * c['mmAUnit']; Pm[:, 2] += c['irisFrontMm']
tree = cKDTree(Pm); order = np.argsort(T.ravel(), kind='stable'); start = np.searchsorted(T.ravel()[order], np.arange(len(P) + 1)); tri_of = order // 3
def tri_dist(q, A, Bq, C):
    """distance from points q [n,3] to triangles A,B,C [n,3] (Ericson's closest point)"""
    ab = Bq - A; ac = C - A; ap_ = q - A; d1 = (ab * ap_).sum(1); d2 = (ac * ap_).sum(1); bp = q - Bq; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = q - C; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; den = np.where(np.abs(va + vb + vc) > 1e-30, va + vb + vc, 1.0); v = vb / den; w = vc / den
    out = A + ab * v[:, None] + ac * w[:, None]
    def put(m, val): out[m] = val[m]
    e = lambda x, y: np.clip(x / np.where(np.abs(y) > 1e-30, y, 1.0), 0, 1)
    put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), Bq + (C - Bq) * e(d4 - d3, (d4 - d3) + (d5 - d6))[:, None])
    put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + ac * e(d2, d2 - d6)[:, None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + ab * e(d1, d1 - d3)[:, None])
    put((d6 >= 0) & (d5 <= d6), C); put((d3 >= 0) & (d4 <= d3), Bq); put((d1 <= 0) & (d2 <= 0), A)
    return np.linalg.norm(q - out, axis=1)
res = dict(tool='to_his_surface.py', his=dict(file=os.path.basename(a.his), points=int(len(P)), triangles=int(len(T)), placedBy={k: c[k] for k in ('mmAUnit', 'rollDeg', 'yawDeg', 'originInTheFilesUnits', 'irisFrontMm')},
           boxMm=dict(min=[round(float(v), 1) for v in Pm.min(0)], max=[round(float(v), 1) for v in Pm.max(0)])), tiers={})
for spec in a.tiers.split(','):
    name, path = spec.split('='); Jt, Bt = glbio.load(path); step = None; rows = {}; allq = []; alld = []
    head_i = next(i for i, m in enumerate(Jt['meshes']) if m['name'] == 'head'); h0 = np.array(next(q for q in Jt['nodes'] if q.get('mesh') == head_i).get('translation', [0, 0, 0]))
    pts = 0; tris = 0
    for mi, m in enumerate(Jt['meshes']):
        nd = next(q for q in Jt['nodes'] if q.get('mesh') == mi); M = glbio.read_mesh(Jt, Bt, m['name']); Q = (M['P'] + np.array(nd.get('translation', [0, 0, 0])) - h0) * 1000.0; pts += len(Q); tris += len(M['T'])
        _, nn = tree.query(Q, k=a.k); d = np.full(len(Q), np.inf)
        for col in range(a.k):
            v = nn[:, col]; cnt = start[v + 1] - start[v]
            for s in range(int(cnt.max())):
                ok = s < cnt; ti = tri_of[np.minimum(start[v] + s, len(order) - 1)]; dd = tri_dist(Q, Pm[T[ti, 0]], Pm[T[ti, 1]], Pm[T[ti, 2]]); d = np.where(ok, np.minimum(d, dd), d)
        i = int(d.argmax()); rows[m['name']] = dict(points=int(len(Q)), triangles=int(len(M['T'])), meanMm=round(float(d.mean()), 3), p95Mm=round(float(np.percentile(d, 95)), 3), mostMm=round(float(d.max()), 3), theMostLiesAtMm=[round(float(x), 1) for x in Q[i]],
                                 pointsFartherThan1Mm=int((d > 1).sum()), pointsFartherThan0_1Mm=int((d > 0.1).sum()))
        allq.append(Q); alld.append(d)
    Q = np.concatenate(allq); d = np.concatenate(alld); i = int(d.argmax())
    res['tiers'][name] = dict(file=path, points=pts, triangles=tris, everyPoint=dict(meanMm=round(float(d.mean()), 3), p95Mm=round(float(np.percentile(d, 95)), 3), mostMm=round(float(d.max()), 3), theMostLiesAtMm=[round(float(x), 1) for x in Q[i]]), byDraw=rows)
print(json.dumps(res, indent=1))
