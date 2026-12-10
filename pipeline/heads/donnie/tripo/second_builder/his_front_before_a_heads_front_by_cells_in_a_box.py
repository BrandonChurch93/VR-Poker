#!/usr/bin/env python3
"""his_front_before_a_heads_front_by_cells_in_a_box.py (B5770 (3), a read): his_front_before_a_heads_front_by_cells.py with the box
given on the line (that reader is not changed): WHERE, seen from the front, Brandon's file's frontmost surface stands before a
head file's frontmost surface, cell by cell, in boxes of the head's frame; and how many of the head file's points lie there.

    python3 -B his_front_before_a_heads_front_by_cells_in_a_box.py --his HIS.glb --head NAME=HEAD.glb [--head ...] --box NAME=x0,y0,x1,y1[,zMin] [--box ...]
        [--over 3.0] [--says TEXT] [--out r.json]

Cells of 0.5 mm in x and y over the least rectangle that holds every --box, grown by 2 mm; his triangles and the head file's
triangles (all draws) are laid as places every 0.25 mm or closer, the frontmost z of each cell kept; zMin (if given) leaves out
cells whose frontmost z of his stands under it. gap of a cell = his frontmost z minus the head file's frontmost z, in mm (over 0:
his front stands before ours). Per box: cells both cover; cells his covers alone and ours covers alone; cells with a gap over 1 mm,
over --over mm, under -1 mm, under minus --over mm (a cell is 0.25 mm2); the cells over --over joined by side or corner into
places, the 3 largest: cells, the box (x0, y0, x1, y1 mm), the mean and greatest gap, his mean frontmost z there and ours, the
points of each of the head file's draws that lie inside that box within 0.75 mm of the head file's own front, and the draw whose
triangles make the head file's front in the most of the place's cells.
The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--head', action='append', required=True); ap.add_argument('--box', action='append', required=True); ap.add_argument('--over', type=float, default=3.0); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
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
HI = np.vstack(HI); CELL = 0.5; BOX = {}
for b in a.box:
    nm, v = b.split('=', 1); v = [float(q) for q in v.split(',')]; BOX[nm] = v + [-1e9] * (5 - len(v))
X0 = min(v[0] for v in BOX.values()) - 2; X1 = max(v[2] for v in BOX.values()) + 2; Y0 = min(v[1] for v in BOX.values()) - 2; Y1 = max(v[3] for v in BOX.values()) + 2; GW = int(round((X1 - X0) / CELL)); GH = int(round((Y1 - Y0) / CELL))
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
    name, path = h.split('=', 1); G = Glb(path); tops = {}; pts = {}
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; dn = G.g['meshes'][n['mesh']]['name']
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; T = pp[G.acc(q['indices']).astype(np.int64).reshape(-1, 3)]; c_ = T.mean(axis=1); near = (c_[:, 0] >= X0 - 30) & (c_[:, 0] <= X1 + 30) & (c_[:, 1] >= Y0 - 30) & (c_[:, 1] <= Y1 + 30)
            t = grid(places(T[near])) if near.any() else np.full(GW * GH, -1e9); tops[dn] = np.maximum(tops[dn], t) if dn in tops else t; pts[dn] = np.vstack([pts[dn], pp]) if dn in pts else pp
    dnames = sorted(tops); stack = np.stack([tops[d] for d in dnames]); topOurs = stack.max(axis=0); who = stack.argmax(axis=0).reshape(GW, GH); gh = topHis.reshape(GW, GH); go = topOurs.reshape(GW, GH)
    xs = X0 + (np.arange(GW) + 0.5) * CELL; ys = Y0 + (np.arange(GH) + 0.5) * CELL; XX, YY = np.meshgrid(xs, ys, indexing='ij'); parts = {}
    for k, (bx0, by0, bx1, by1, zmin) in BOX.items():
        sel = (XX >= bx0) & (XX <= bx1) & (YY >= by0) & (YY <= by1); hc = sel & (gh > -1e8) & (gh >= zmin); oc = sel & (go > -1e8); s = hc & oc; gap = np.where(s, gh - go, 0.0); m = s & (gap > a.over); lab, nl = ndimage.label(m, structure=np.ones((3, 3))); pl = []
        if nl:
            cnt = np.bincount(lab.ravel())[1:]
            for l in np.argsort(-cnt)[:3] + 1:
                ix, iy = np.where(lab == l); bx = [float(xs[ix.min()] - CELL / 2), float(ys[iy.min()] - CELL / 2), float(xs[ix.max()] + CELL / 2), float(ys[iy.max()] + CELL / 2)]; inbox = {}
                for d in dnames:
                    P = pts[d]; sn = P[:, 2] >= at(topOurs, P) - 0.75; inbox[d] = int((sn & (P[:, 0] >= bx[0]) & (P[:, 0] <= bx[2]) & (P[:, 1] >= bx[1]) & (P[:, 1] <= bx[3])).sum())
                w = np.bincount(who[ix, iy], minlength=len(dnames))
                pl.append(dict(cells=int(len(ix)), areaMm2=round(len(ix) * CELL * CELL, 2), boxMm=[round(v, 2) for v in bx], meanGapMm=round(float(gap[ix, iy].mean()), 2), greatestGapMm=round(float(gap[ix, iy].max()), 2), hisMeanFrontZMm=round(float(gh[ix, iy].mean()), 1), oursMeanFrontZMm=round(float(go[ix, iy].mean()), 1),
                               headFilesSeenPointsInTheBoxByDraw=inbox, theDrawThatMakesOurFrontInMostCells=dnames[int(w.argmax())], cellsOfThatDraw=int(w.max())))
        parts[k] = dict(box=[bx0, by0, bx1, by1], zMin=None if zmin < -1e8 else zmin, cellsBothCover=int(s.sum()), cellsHisAlone=int((hc & ~oc).sum()), cellsOursAlone=int((oc & sel & ~(gh > -1e8)).sum()), gapOver1mm=int((s & (gap > 1)).sum()), gapOverTheOver=int(m.sum()), gapUnderMinus1mm=int((s & (gap < -1)).sum()), gapUnderMinusTheOver=int((s & (gap < -a.over)).sum()), placesOver=int(nl), largest=pl)
        print(name, k, 'cells', parts[k]['cellsBothCover'], 'his alone', parts[k]['cellsHisAlone'], 'ours alone', parts[k]['cellsOursAlone'], 'over 1 mm', parts[k]['gapOver1mm'], 'over', a.over, parts[k]['gapOverTheOver'], 'under -1', parts[k]['gapUnderMinus1mm'], 'under minus', parts[k]['gapUnderMinusTheOver'], 'places', nl, '|', ' | '.join('%d cells, box %s, mean %.2f, greatest %.2f, z his %.1f ours %.1f, points %s, front %s' % (q['cells'], q['boxMm'], q['meanGapMm'], q['greatestGapMm'], q['hisMeanFrontZMm'], q['oursMeanFrontZMm'], q['headFilesSeenPointsInTheBoxByDraw'], q['theDrawThatMakesOurFrontInMostCells']) for q in pl))
    res.append(dict(name=name, file=dict(path=path, sha256=sha(path)), parts=parts))
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/his_front_before_a_heads_front_by_cells_in_a_box.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), rule='gap of a cell = his frontmost z minus the head file\'s frontmost z (mm); a cell is 0.5 mm by 0.5 mm', overMm=a.over, heads=res), open(a.out, 'w'), indent=1)
