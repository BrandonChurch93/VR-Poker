#!/usr/bin/env python3
"""head_points_behind_brandons_front_by_part.py (B5750, a read of WHY): do a head file's seen points at the front of the face stand
BEHIND the frontmost surface of Brandon's file at the same x and y, and is his surface there a shell of its own?

    python3 -B head_points_behind_brandons_front_by_part.py --his HIS.glb --head NAME=HEAD.glb [--head ...] [--says TEXT] [--out r.json]

brandons_file_against_a_head_by_part.py found his surface standing off our triangles in the brows. This tool reads two things more.
(1) BY Z: his triangles that lie in |x| <= 80, -155 <= y <= 40 are laid on a grid of 0.5 mm in x and y (their corners and places every
0.25 mm or closer on each triangle with a side over 0.25 mm) keeping the frontmost z of each cell. For each point of the head file's
draw "head" that is seen from the front (the rule of head_against_brandons_file_by_part.py: within 0.75 mm of the frontmost z of the
head file's own triangles in its cell) and lies in a part's box: gap = his frontmost z in the point's cell (the greatest of the cell
and its 8 neighbours' is NOT taken; the point's own cell alone) minus the point's z, in mm; over 0 the point stands behind his front.
Per part: points read, the median gap, the 95th percentile, the greatest, the points with a gap over 1 mm and over 3 mm.
(2) SHELLS OF HIS: his points are joined where they share a place (to 0.001 mm) and his triangles' sides join them into shells (bodies
of triangles that hang together). For his seen points in each part's box: how many shells hold them, and the points in the largest
shell of the whole file against the points in other shells (with each other shell's size in triangles' points, the five largest).
The parts are boxes of my own (mm; x to his left, y up, z to the front): browHisLeft 12 <= x <= 70, 12 <= y <= 34; browHisRight the
same at -x; lids |x - eyeball x| <= 26, -16 <= y <= 12; nose |x| <= 26, -62 <= y <= -12; lips |x| <= 42, -102 <= y <= -76, z >= 5;
chin |x| <= 40, -150 <= y <= -106. The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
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
c = H[HI].mean(axis=1); inb = (c[:, 0] >= X0 - 2) & (c[:, 0] <= X1 + 2) & (c[:, 1] >= Y0 - 2) & (c[:, 1] <= Y1 + 2); topHis = grid(places(H[HI[inb]])); seenHis = H[:, 2] >= at(topHis, H) - 0.75
_, weld = np.unique(np.round(H * 1000).astype(np.int64), axis=0, return_inverse=True); weld = weld.ravel(); nW = int(weld.max()) + 1; E = weld[HI]
g = coo_matrix((np.ones(len(E) * 2, np.int8), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 2]])), shape=(nW, nW)); nShell, lab = connected_components(g, directed=False); labH = lab[weld]; size = np.bincount(labH, minlength=nShell); big = int(size.argmax())
print('his: points', len(H), 'places apart', nW, 'shells', nShell, 'the largest holds', int(size[big]), 'points; shells of over 1000 points:', int((size > 1000).sum()))
def boxes(P, eyes):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    return dict(browHisLeft=(x >= 12) & (x <= 70) & (y >= 12) & (y <= 34), browHisRight=(x <= -12) & (x >= -70) & (y >= 12) & (y <= 34), lids=np.any([np.abs(x - e) <= 26 for e in eyes], axis=0) & (y >= -16) & (y <= 12),
                nose=(ax <= 26) & (y >= -62) & (y <= -12), lips=(ax <= 42) & (y >= -102) & (y <= -76) & (z >= 5), chin=(ax <= 40) & (y >= -150) & (y <= -106))
res = []; hisShells = None
for h in a.head:
    name, path = h.split('=', 1); G = Glb(path); T = []; eyes = []; head = None
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        if n.get('name', '').startswith('eyeball'): eyes.append(float(off[0]))
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; T.append(pp[G.acc(q['indices']).astype(np.int64).reshape(-1, 3)])
            if G.g['meshes'][n['mesh']]['name'] == 'head': head = pp
    topOurs = grid(places(np.vstack(T))); seen = head[:, 2] >= at(topOurs, head) - 0.75; th = at(topHis, head); B = boxes(head, eyes); parts = {}
    if hisShells is None:
        hisShells = {}
        for k, sel in boxes(H, eyes).items():
            s = sel & seenHis; l = labH[s]; u, cnt = np.unique(l, return_counts=True); o = np.argsort(-cnt)
            hisShells[k] = dict(hisSeenPoints=int(s.sum()), shells=int(len(u)), inTheLargestShellOfTheFile=int((l == big).sum()), inOtherShells=int((l != big).sum()),
                                otherShellsLargestFirst=[dict(pointsInTheBox=int(cnt[i]), pointsInTheWholeShell=int(size[u[i]])) for i in o if u[i] != big][:5])
    for k, sel in B.items():
        s = sel & seen & (th > -1e8); gap = th[s] - head[s, 2]
        parts[k] = dict(points=int(s.sum()), medianGapMm=round(float(np.median(gap)), 2), p95GapMm=round(float(np.percentile(gap, 95)), 2), greatestGapMm=round(float(gap.max()), 2), greatestAtMm=[round(float(v), 1) for v in head[s][int(gap.argmax())]],
                        gapOver1mm=int((gap > 1).sum()), gapOver3mm=int((gap > 3).sum()), gapUnderMinus1mm=int((gap < -1).sum()))
    res.append(dict(name=name, file=dict(path=path, sha256=sha(path)), parts=parts))
    print(name, '(points; median, 95th, greatest gap mm; over 1 mm, over 3 mm, under -1 mm):', '; '.join('%s %d; %.2f, %.2f, %.2f; %d, %d, %d' % (k, p['points'], p['medianGapMm'], p['p95GapMm'], p['greatestGapMm'], p['gapOver1mm'], p['gapOver3mm'], p['gapUnderMinus1mm']) for k, p in parts.items()))
for k, v in hisShells.items(): print('his', k, 'seen points', v['hisSeenPoints'], 'shells', v['shells'], 'in the largest shell', v['inTheLargestShellOfTheFile'], 'in others', v['inOtherShells'], v['otherShellsLargestFirst'][:3])
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/head_points_behind_brandons_front_by_part.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his), points=int(len(H)), placesApart=nW, shells=int(nShell), theLargestShellsPoints=int(size[big]), shellsOfOver1000Points=int((size > 1000).sum()), byPart=hisShells),
                   rule='gap = his frontmost z in the point\'s cell minus the point\'s z (mm); over 0 the point stands behind his front', heads=res), open(a.out, 'w'), indent=1)
