#!/usr/bin/env python3
"""his_points_to_a_heads_triangles_laid_close_ears.py (B5770 (3), a read): how far Brandon's file's points of each EAR, seen from
its side, stand from a head file's triangles at rest, with the head file's triangles laid as places every 0.2 mm or closer.

    python3 -B his_points_to_a_heads_triangles_laid_close_ears.py --his HIS.glb --head NAME=HEAD.glb [--head ...] [--says TEXT] [--out r.json]

The same reading as his_points_to_a_heads_triangles_laid_close.py (that reader is not changed), for the ears' box of my other
readers (mm, the head's frame): |x| >= 95, -75 <= y <= 25, -172 <= z <= -78, each ear apart (his left x > 0, his right x < 0).
SEEN from the side: his triangles near the box laid on a grid of 0.5 mm in z and y (places every 0.25 mm or closer), the outermost
|x| of each cell kept, each side apart; a point of his is seen if it stands within 0.75 mm of it.
Every triangle of the head file (all draws, each at its node's place) with its middle within 20 mm of the box is laid as places
every 0.2 mm or closer; the distance from his point to the nearest place reads at most about 0.14 mm over the true distance.
Per head and ear: his seen points; median, 95th percentile, greatest in mm; points over 1, 2, 3 mm; the points over 3 mm joined
into places (two points within 1.5 mm are of one place): how many, how many of 10 points or more, the 4 largest; and per draw of
the head file the points and triangles in the box and the median length of a triangle's first side there.
The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--head', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0); c = A['count']
        if st and st != sz * n: return np.frombuffer(s.f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n).astype(np.float64)
        return np.frombuffer(s.f, dtype=dt, count=c * n, offset=o).reshape(c, n).astype(np.float64)
def places(T, step):
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / step), 1, 400).astype(int); out = [T.reshape(-1, 3)]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; out.append(np.einsum('sc,tcx->tsx', w, T[k == kk]).reshape(-1, 3))
    return np.vstack(out)
Y0, Y1, Z0, Z1 = -75.0, 25.0, -172.0, -78.0; CELL = 0.5; GZ = int((Z1 - Z0 + 10) / CELL); GY = int((Y1 - Y0 + 10) / CELL)
def inbox(P, sgn): return (P[:, 0] * sgn >= 95) & (P[:, 1] >= Y0) & (P[:, 1] <= Y1) & (P[:, 2] >= Z0) & (P[:, 2] <= Z1)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); hc = H[HI].mean(axis=1); SEEN = {}
for ear, sgn in (('earHisLeft', 1), ('earHisRight', -1)):
    tb = (hc[:, 0] * sgn >= 60) & (hc[:, 1] >= Y0 - 3) & (hc[:, 1] <= Y1 + 3) & (hc[:, 2] >= Z0 - 3) & (hc[:, 2] <= Z1 + 3); S = places(H[HI[tb]], 0.25)
    cz = np.floor((S[:, 2] - Z0 + 5) / CELL).astype(np.int64); cy = np.floor((S[:, 1] - Y0 + 5) / CELL).astype(np.int64); ok = (cz >= 0) & (cz < GZ) & (cy >= 0) & (cy < GY); top = np.full(GZ * GY, -1e9); np.maximum.at(top, cz[ok] * GY + cy[ok], S[ok, 0] * sgn)
    P = H[inbox(H, sgn)]; pz = np.floor((P[:, 2] - Z0 + 5) / CELL).astype(np.int64); py = np.floor((P[:, 1] - Y0 + 5) / CELL).astype(np.int64); SEEN[ear] = (P[P[:, 0] * sgn >= top[pz * GY + py] - 0.75], sgn)
res = []
for spec in a.head:
    nm, path = spec.split('=', 1); G = Glb(path); T = []; DR = []
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp_ = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); T.append(pp_[ii]); DR.append((G.g['meshes'][n['mesh']]['name'], pp_, ii))
    T = np.vstack(T); tc = T.mean(axis=1); parts = {}
    for ear, (P, sgn) in SEEN.items():
        near = (tc[:, 0] * sgn >= 75) & (tc[:, 1] >= Y0 - 20) & (tc[:, 1] <= Y1 + 20) & (tc[:, 2] >= Z0 - 20) & (tc[:, 2] <= Z1 + 20); d, _ = cKDTree(places(T[near], 0.2)).query(P); draws = {}
        for dn, pp_, ii in DR:
            c_ = pp_[ii].mean(axis=1); tin = inbox(c_, sgn); e = np.linalg.norm(pp_[ii[tin]][:, 0] - pp_[ii[tin]][:, 1], axis=1) if tin.any() else np.array([0.0])
            if tin.any() or inbox(pp_, sgn).any(): draws[dn] = dict(pointsInTheBox=int(inbox(pp_, sgn).sum()), trianglesInTheBox=int(tin.sum()), medianFirstSideMm=round(float(np.median(e)), 2))
        r = dict(hisSeenPoints=int(len(P)), medianMm=round(float(np.median(d)), 2), p95Mm=round(float(np.percentile(d, 95)), 2), greatestMm=round(float(d.max()), 2), over1mm=int((d > 1).sum()), over2mm=int((d > 2).sum()), over3mm=int((d > 3).sum()), draws=draws)
        W = P[d > 3]; dw = d[d > 3]; pl = []; r['placesOver3mm'] = dict(places=int(len(W)), of10PointsOrMore=0, pointsInThose=0, largest=[])
        if len(W) > 1:
            pr = cKDTree(W).query_pairs(1.5, output_type='ndarray'); ncmp, lab = connected_components(coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(W), len(W))), directed=False); cnts = np.bincount(lab)
            for o in np.argsort(-cnts)[:4]:
                w = W[lab == o]; pl.append(dict(points=int(cnts[o]), atMm=np.round(w.mean(axis=0), 1).tolist(), spanMm=np.round(w.max(axis=0) - w.min(axis=0), 1).tolist(), greatestMm=round(float(dw[lab == o].max()), 2)))
            r['placesOver3mm'] = dict(places=int(ncmp), of10PointsOrMore=int((cnts >= 10).sum()), pointsInThose=int(cnts[cnts >= 10].sum()), largest=pl)
        parts[ear] = r; p3 = r['placesOver3mm']
        print(nm, ear, 'his seen points', len(P), 'median %.2f p95 %.2f greatest %.2f' % (r['medianMm'], r['p95Mm'], r['greatestMm']), 'over 1 mm', r['over1mm'], 'over 2 mm', r['over2mm'], 'over 3 mm', r['over3mm'], '; places over 3 mm', p3['places'], 'of 10 or more', p3['of10PointsOrMore'], 'holding', p3['pointsInThose'], '; largest', [(x['points'], x['atMm'], x['greatestMm']) for x in p3['largest'][:3]])
        print('   draws in the box (points, triangles, median first side mm):', {k: (v['pointsInTheBox'], v['trianglesInTheBox'], v['medianFirstSideMm']) for k, v in draws.items()})
    res.append(dict(name=nm, path=path, sha256=sha(path), parts=parts))
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/his_points_to_a_heads_triangles_laid_close_ears.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), heads=res), open(a.out, 'w'), indent=1)
