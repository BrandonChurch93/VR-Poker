#!/usr/bin/env python3
"""his_front_before_a_heads_front_by_cells.py (B5763, a read beside trial b3): WHERE, seen from the front, Brandon's file's
frontmost surface stands before a head file's frontmost surface, cell by cell, in the brows' boxes; and how many of the head
file's points lie there.

    python3 -B his_front_before_a_heads_front_by_cells.py --his HIS.glb --head NAME=HEAD.glb [--head ...] [--says TEXT] [--out r.json]

The grids are those of head_points_behind_brandons_front_by_part.py (that reader is not changed): cells of 0.5 mm in x and y over
|x| <= 80, -155 <= y <= 40; his triangles and the head file's triangles (all draws) are laid as places every 0.25 mm or closer,
the frontmost z of each cell kept. gap of a cell = his frontmost z minus the head file's frontmost z, in mm (over 0: his front
stands before ours). Per brow box (browHisLeft 12 <= x <= 70, 12 <= y <= 34; browHisRight the same at -x): cells both cover; cells
with a gap over 1 mm and over 3 mm and under -1 mm and under -3 mm (a cell is 0.25 mm2); the cells over 3 mm joined by side or
corner into places, the 3 largest: cells, the box in the head's frame (x0, y0, x1, y1 mm), the mean and greatest gap, and the
points of the head file's draw "head" that lie inside that box and are seen from the front, with the mean spacing of those points
(the square root of the box's area over the points; no points: none).
The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--head', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
        if st and st != sz * n: return np.frombuffer(s.f, dtype='u1', count=st * A['count'], offset=o).reshape(A['count'], st)[:, :sz * n].copy().view(dt).reshape(A['count'], n).astype(np.float64)
        return np.frombuffer(s.f, dtype=dt, count=A['count'] * n, offset=o).reshape(A['count'], n).astype(np.float64)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); CELL = 0.5; X0, X1, Y0, Y1 = -80.0, 80.0, -155.0, 40.0; GW = int((X1 - X0) / CELL); GH = int((Y1 - Y0) / CELL)
def places(T):
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / 0.25), 1, 200).astype(int); out = [T.reshape(-1, 3)]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; out.append(np.einsum('sc,tcx->tsx', w, T[k == kk]).reshape(-1, 3))
    return np.vstack(out)
def grid(S):
    cx = np.floor((S[:, 0] - X0) / CELL).astype(np.int64); cy = np.floor((S[:, 1] - Y0) / CELL).astype(np.int64); ok = (cx >= 0) & (cx < GW) & (cy >= 0) & (cy < GH); top = np.full(GW * GH, -1e9); np.maximum.at(top, cx[ok] * GH + cy[ok], S[ok, 2]); return top
def at(top, P):
    cx = np.floor((P[:, 0] - X0) / CELL).astype(np.int64); cy = np.floor((P[:, 1] - Y0) / CELL).astype(np.int64); ok = (cx >= 0) & (cx < GW) & (cy >= 0) & (cy < GH); out = np.full(len(P), -1e9); out[ok] = top[cx[ok] * GH + cy[ok]]; return out
c = H[HI].mean(axis=1); inb = (c[:, 0] >= X0 - 2) & (c[:, 0] <= X1 + 2) & (c[:, 1] >= Y0 - 2) & (c[:, 1] <= Y1 + 2); topHis = grid(places(H[HI[inb]]))
from scipy import ndimage
res = []
for h in a.head:
    name, path = h.split('=', 1); G = Glb(path); T = []; eyes = []; head = None
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        if n.get('name', '').startswith('eyeball'): eyes.append(float(off[0]))
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; T.append(pp[G.acc(q['indices']).astype(np.int64).reshape(-1, 3)])
            if G.g['meshes'][n['mesh']]['name'] == 'head': head = pp
    topOurs = grid(places(np.vstack(T))); seen = head[:, 2] >= at(topOurs, head) - 0.75; gh = topHis.reshape(GW, GH); go = topOurs.reshape(GW, GH); both = (gh > -1e8) & (go > -1e8); gap = np.where(both, gh - go, 0.0)
    xs = X0 + (np.arange(GW) + 0.5) * CELL; ys = Y0 + (np.arange(GH) + 0.5) * CELL; XX, YY = np.meshgrid(xs, ys, indexing='ij'); parts = {}
    for k, sel in dict(browHisLeft=(XX >= 12) & (XX <= 70) & (YY >= 12) & (YY <= 34), browHisRight=(XX <= -12) & (XX >= -70) & (YY >= 12) & (YY <= 34)).items():
        s = sel & both; m = s & (gap > 3); lab, nl = ndimage.label(m, structure=np.ones((3, 3))); pl = []
        if nl:
            cnt = np.bincount(lab.ravel())[1:]
            for l in np.argsort(-cnt)[:3] + 1:
                ix, iy = np.where(lab == l); bx = [float(xs[ix.min()] - CELL / 2), float(ys[iy.min()] - CELL / 2), float(xs[ix.max()] + CELL / 2), float(ys[iy.max()] + CELL / 2)]
                inb = seen & (head[:, 0] >= bx[0]) & (head[:, 0] <= bx[2]) & (head[:, 1] >= bx[1]) & (head[:, 1] <= bx[3]); n = int(inb.sum())
                pl.append(dict(cells=int(len(ix)), areaMm2=round(len(ix) * CELL * CELL, 2), boxMm=[round(v, 2) for v in bx], meanGapMm=round(float(gap[ix, iy].mean()), 2), greatestGapMm=round(float(gap[ix, iy].max()), 2), headsSeenPointsInTheBox=n, meanSpacingOfThemMm=round(float(((bx[2] - bx[0]) * (bx[3] - bx[1]) / n) ** 0.5), 2) if n else None))
        parts[k] = dict(cellsBothCover=int(s.sum()), gapOver1mm=int((s & (gap > 1)).sum()), gapOver3mm=int(m.sum()), gapUnderMinus1mm=int((s & (gap < -1)).sum()), gapUnderMinus3mm=int((s & (gap < -3)).sum()), placesOver3mm=int(nl), largest=pl, headsSeenPointsInTheBrowsBox=int((seen & (head[:, 0] * (1 if k == 'browHisLeft' else -1) >= 12) & (head[:, 0] * (1 if k == 'browHisLeft' else -1) <= 70) & (head[:, 1] >= 12) & (head[:, 1] <= 34)).sum()))
        print(name, k, 'cells', parts[k]['cellsBothCover'], 'over 1 mm', parts[k]['gapOver1mm'], 'over 3 mm', parts[k]['gapOver3mm'], 'under -1', parts[k]['gapUnderMinus1mm'], 'under -3', parts[k]['gapUnderMinus3mm'], 'places', nl, '|', ' | '.join('%d cells, box %s, mean %.2f, greatest %.2f, points %d, spacing %s' % (q['cells'], q['boxMm'], q['meanGapMm'], q['greatestGapMm'], q['headsSeenPointsInTheBox'], q['meanSpacingOfThemMm']) for q in pl))
    res.append(dict(name=name, file=dict(path=path, sha256=sha(path)), parts=parts))
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/his_front_before_a_heads_front_by_cells.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), rule='gap of a cell = his frontmost z minus the head file\'s frontmost z (mm); a cell is 0.5 mm by 0.5 mm', heads=res), open(a.out, 'w'), indent=1)
