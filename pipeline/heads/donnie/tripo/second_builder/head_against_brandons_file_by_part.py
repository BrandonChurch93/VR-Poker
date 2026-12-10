#!/usr/bin/env python3
"""head_against_brandons_file_by_part.py (B5750): how far a head file's skin stands from Brandon's file, by part, at rest and at a face.

    python3 -B head_against_brandons_file_by_part.py --his HIS.glb --head NAME=HEAD.glb[:LINING.json] [--head ...]
        [--face NAME --shapes JSON] [--mm-a-px 0.5863] [--says TEXT] [--out r.json]

HIS is Brandon's file brought into the head's frame (one mesh, no shapes; never in git). For every point of the head file's draw
"head" (and of its draw "hair", if it has one) the distance in mm to the NEAREST POINT of HIS (a k-d tree on his points; his
points' own spacing is printed: a distance cannot read under about half of it, so this is a little over the distance to his
surface). At rest: the file's points as they stand. At the face: each point moved by the file's own shapes at the weights given
(HIS has no shapes and stays at rest, so at a face the number says how far the face carries a part off his resting file).
Points that lie only in the mouth's lining (triangles of the rows and box that LINING.json's liningByRows names) are left out.

THE PARTS are boxes of my own in the head's frame (mm; x to his left, y up, z to the front; the eyes' middles stand near y 0, the
mouth's slit near y -90), read on points SEEN FROM THE FRONT unless said: every triangle of every draw of the file at rest
(head, hair, eyeballs, teeth, gums, mouth; each at its node's place) is laid on a grid of 0.5 mm in x and y keeping the frontmost z;
a point is seen if it stands within 0.75 mm of the frontmost z of its cell (so the mouth's lining, the nostrils' insides, the skin
behind an eyeball or under the hair are not read). The ears are read SEEN FROM THEIR SIDE by the same rule on a grid in z and y
keeping the outermost |x| of each side:
  brows     12 <= |x| <= 70,  12 <= y <= 34
  lids      |x| within 26 of an eyeball's x (the file's own nodes), -16 <= y <= 12
  nose      |x| <= 26, -62 <= y <= -12
  lips      |x| <= 42, -102 <= y <= -76, z >= 5 (behind z 5 stands the mouth's inside, seen through the slit)
  chin      |x| <= 40, -150 <= y <= -106
  ears      |x| >= 95, -75 <= y <= 25, -172 <= z <= -78, seen from its side; and each ear apart: earHisLeft (x > 0), earHisRight (x < 0)
  hairline  |x| <= 100, 70 <= y <= 130, z >= -60: the points of the draw "hair" where the file has one, else of "head"
Per part: the points read, the median, the 95th percentile and the greatest distance (with the place at rest of the point that has
it, and the count of points over 1 mm and over 3 mm), in mm and in px at --mm-a-px (the seat at
setCamera 26.3: 0.5863 mm a px at the mouth's middle). The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, os, struct, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--head', action='append', required=True); ap.add_argument('--face', default=''); ap.add_argument('--shapes', default='')
ap.add_argument('--mm-a-px', type=float, default=0.5863); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('i2', 2)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def view(s, bvi, off, dt, sz, n, count):
        bv = s.g['bufferViews'][bvi]; o = s.b0 + bv.get('byteOffset', 0) + off; st = bv.get('byteStride', 0)
        if st and st != sz * n: return np.frombuffer(s.f, dtype='u1', count=st * count, offset=o).reshape(count, st)[:, :sz * n].copy().view(dt).reshape(count, n)
        return np.frombuffer(s.f, dtype=dt, count=count * n, offset=o).reshape(count, n)
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]
        v = s.view(A['bufferView'], A.get('byteOffset', 0), dt, sz, n, A['count']).astype(np.float64) if 'bufferView' in A else np.zeros((A['count'], n))
        if 'sparse' in A:
            sp = A['sparse']; idt, isz = CT[sp['indices']['componentType']]; ix = s.view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), idt, isz, 1, sp['count']).ravel().astype(int)
            v = v.copy(); v[ix] = s.view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, sz, n, sp['count'])
        return v
    def mesh(s, name):
        for m in s.g['meshes']:
            if m['name'] == name: return m
        return None
his = Glb(a.his); hp = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; tree = cKDTree(hp)
rs = np.random.RandomState(1); smp = hp[rs.choice(len(hp), 20000, replace=False)]; spacing = float(np.median(tree.query(smp, k=2)[0][:, 1]))
SH = json.loads(a.shapes) if a.shapes else None
CELL = 0.5; GX0, GY0, GW, GH = -240.0, -230.0, 780, 840
def zbuffer(tris):
    zb = np.full((GH, GW), -1e9)
    for t in tris:
        x = (t[:, 0] - GX0) / CELL; y = (t[:, 1] - GY0) / CELL; x0 = max(int(np.floor(x.min())), 0); x1 = min(int(np.ceil(x.max())), GW - 1); y0 = max(int(np.floor(y.min())), 0); y1 = min(int(np.ceil(y.max())), GH - 1)
        if x1 < x0 or y1 < y0: continue
        den = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); w0 = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / den; w1 = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9); z = w0 * t[0, 2] + w1 * t[1, 2] + w2 * t[2, 2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; np.maximum(sub, np.where(ins, z, -1e9), out=sub)
    return zb
def seen(P, zb):
    cx = np.clip(np.rint((P[:, 0] - GX0) / CELL).astype(int), 0, GW - 1); cy = np.clip(np.rint((P[:, 1] - GY0) / CELL).astype(int), 0, GH - 1); return P[:, 2] >= zb[cy, cx] - 0.75
def stats(dw):
    d, where = dw
    if not len(d): return dict(points=0)
    q = lambda v: dict(mm=round(float(v), 2), px=round(float(v) / a.mm_a_px, 2))
    return dict(points=int(len(d)), median=q(np.median(d)), p95=q(np.percentile(d, 95)), greatest=q(d.max()), greatestAtRestMm=[round(float(v), 1) for v in where[int(np.argmax(d))]], over1mm=int((d > 1).sum()), over3mm=int((d > 3).sum()))
res = []
for h in a.head:
    name, rest = h.split('=', 1); path, _, lin = rest.partition(':'); G = Glb(path); eyes = [n['translation'][0] * 1000 for n in G.g['nodes'] if n.get('name', '').startswith('eyeball')]
    out = dict(name=name, file=dict(path=path, sha256=sha(path)), eyeballsXmm=[round(e, 1) for e in eyes], liningFrom=lin or None, states={}); draws = {}
    for dn in ('head', 'hair'):
        m = G.mesh(dn)
        if m is None: continue
        pr = m['primitives'][0]; P = G.acc(pr['attributes']['POSITION']) * 1000.0; I = G.acc(pr['indices']).astype(int).reshape(-1, 3); keep = np.ones(len(P), bool); nlin = 0
        if dn == 'head' and lin:
            L = json.load(open(lin))['liningByRows']; x0, y0, z0, x1, y1, z1 = L['boxMm']; c = P[I].mean(axis=1); isl = np.zeros(len(I), bool)
            for r0, r1 in L['rows']: isl[r0:r1] = True
            isl &= (c[:, 0] >= x0) & (c[:, 0] <= x1) & (c[:, 1] >= y0) & (c[:, 1] <= y1) & (c[:, 2] >= z0) & (c[:, 2] <= z1); nlin = int(isl.sum())
            used = np.zeros(len(P), bool); used[I[~isl].ravel()] = True; keep = used
        names = (m.get('extras') or {}).get('targetNames', []); F = None; setN = []
        if SH and pr.get('targets'):
            F = P.copy()
            for k, w in SH.items():
                if k in names and w: F = F + w * G.acc(pr['targets'][names.index(k)]['POSITION']) * 1000.0; setN.append(k)
        draws[dn] = dict(P=P, I=I, keep=keep, F=F, liningTriangles=nlin, shapesSet=setN)
    allT = []
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        for q in G.g['meshes'][n['mesh']]['primitives']: allT.append((G.acc(q['attributes']['POSITION']) * 1000.0 + off)[G.acc(q['indices']).astype(int).reshape(-1, 3)])
    allT = np.vstack(allT); zb = zbuffer(allT); side = {sg: zbuffer(allT[:, :, [2, 1, 0]] * np.array([1, 1, sg])) for sg in (1, -1)}
    for d in draws.values():
        d['seen'] = seen(d['P'], zb); Q = d['P'][:, [2, 1, 0]]; d['seenSide'] = np.where(d['P'][:, 0] >= 0, seen(Q, side[1]), seen(Q * np.array([1, 1, -1]), side[-1]))
    out['liningTrianglesLeftOut'] = draws['head']['liningTriangles']; out['pointsSeenFromTheFront'] = {k: int(d['seen'].sum()) for k, d in draws.items()}; out['shapesSetOnTheHeadDraw'] = draws['head']['shapesSet']
    for st in (['rest', 'face'] if SH else ['rest']):
        parts = {}
        def read(dn, sel_fn, front=True):
            d = draws[dn]; P0 = d['P']; Pn = d['F'] if (st == 'face' and d['F'] is not None) else P0
            sel = sel_fn(P0) & d['keep'] & (d['seen'] if front else d['seenSide'])
            return (tree.query(Pn[sel])[0], P0[sel]) if sel.any() else (np.zeros(0), P0[sel])
        X = lambda P: np.abs(P[:, 0]); Y = lambda P: P[:, 1]
        parts['brows'] = stats(read('head', lambda P: (X(P) >= 12) & (X(P) <= 70) & (Y(P) >= 12) & (Y(P) <= 34)))
        parts['lids'] = stats(read('head', lambda P: np.any([np.abs(P[:, 0] - e) <= 26 for e in eyes], axis=0) & (Y(P) >= -16) & (Y(P) <= 12)))
        parts['nose'] = stats(read('head', lambda P: (X(P) <= 26) & (Y(P) >= -62) & (Y(P) <= -12)))
        parts['lips'] = stats(read('head', lambda P: (X(P) <= 42) & (Y(P) >= -102) & (Y(P) <= -76) & (P[:, 2] >= 5)))
        parts['chin'] = stats(read('head', lambda P: (X(P) <= 40) & (Y(P) >= -150) & (Y(P) <= -106)))
        parts['ears'] = stats(read('head', lambda P: (X(P) >= 95) & (Y(P) >= -75) & (Y(P) <= 25) & (P[:, 2] >= -172) & (P[:, 2] <= -78), front=False))
        EAR = lambda P: (X(P) >= 95) & (Y(P) >= -75) & (Y(P) <= 25) & (P[:, 2] >= -172) & (P[:, 2] <= -78)
        parts['earHisLeft'] = stats(read('head', lambda P: EAR(P) & (P[:, 0] > 0), front=False)); parts['earHisRight'] = stats(read('head', lambda P: EAR(P) & (P[:, 0] < 0), front=False))
        hd = 'hair' if 'hair' in draws else 'head'
        parts['hairline'] = dict(stats(read(hd, lambda P: (X(P) <= 100) & (Y(P) >= 70) & (Y(P) <= 130) & (P[:, 2] >= -60))), draw=hd)
        order = sorted(parts, key=lambda k: -(parts[k].get('greatest', {}).get('mm', -1))); out['states'][st] = dict(partsByGreatestFirst=order, parts=parts)
        print(name, st, '(mm: median / 95th / greatest; points):', '; '.join('%s %.2f / %.2f / %.2f (%d, >1mm %d, at %s)' % (k, parts[k]['median']['mm'], parts[k]['p95']['mm'], parts[k]['greatest']['mm'], parts[k]['points'], parts[k]['over1mm'], parts[k]['greatestAtRestMm']) for k in order if parts[k]['points']))
    res.append(out)
print('his points', len(hp), 'median spacing mm', round(spacing, 3))
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/head_against_brandons_file_by_part.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his), points=int(len(hp)), medianSpacingMm=round(spacing, 3)), face=a.face or None, shapes=SH, mmAPx=a.mm_a_px,
                   rule='the distance of each point to the nearest point of his file; parts are the boxes in the tool\'s head; px = mm / mmAPx', heads=res), open(a.out, 'w'), indent=1)
