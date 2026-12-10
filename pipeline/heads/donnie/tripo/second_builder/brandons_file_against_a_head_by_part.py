#!/usr/bin/env python3
"""brandons_file_against_a_head_by_part.py (B5750, the other way round): how far Brandon's file's surface stands from a head file's
TRIANGLES at rest, by part.

    python3 -B brandons_file_against_a_head_by_part.py --his HIS.glb --head NAME=HEAD.glb [--head ...] [--mm-a-px 0.5863] [--says TEXT] [--out r.json] [--map DIR]

head_against_brandons_file_by_part.py reads from our points to his points; a head file with few points can have every point on his
surface and still cut across his folds between its points. This tool reads the other way: for every point of HIS (Brandon's file in
the head's frame; never in git) that lies in a part's box and is SEEN, the distance in mm to the nearest place on the head file's
triangles at rest (every draw of the file, each at its node's place: head, hair, eyeballs, teeth, gums, mouth). The nearest place
is sought on the triangles that touch the 6 points of the head file nearest to his point (exact point-to-triangle distance on
those; a nearer triangle touching none of the 6 would be missed, so the number is an upper reading, never an under one).
SEEN: his triangles are laid on a grid of 0.5 mm in x and y (their corners, and places every 0.25 mm or closer on every triangle
with a side over 0.25 mm) keeping the frontmost z of each cell; a point of his is seen if it stands within 0.75 mm of it. The ears are read seen from their side on a grid in z and y keeping the outermost |x| of each side.
THE PARTS are the same boxes of my own as in head_against_brandons_file_by_part.py (mm; x to his left, y up, z to the front), laid
on HIS points:
  brows 12 <= |x| <= 70, 12 <= y <= 34;  lids |x - eyeball x| <= 26 (the head file's nodes), -16 <= y <= 12;  nose |x| <= 26,
  -62 <= y <= -12;  lips |x| <= 42, -102 <= y <= -76, z >= 5;  chin |x| <= 40, -150 <= y <= -106;  ears |x| >= 95, -75 <= y <= 25,
  -172 <= z <= -78 (and each ear apart);  hairline |x| <= 100, 70 <= y <= 130, z >= -60.
Per part: his points read, the median, 95th percentile and greatest distance in mm and px (mm / --mm-a-px), the place of the
greatest, the points over 1 mm and over 3 mm, and how many of his points have their nearest place on which draw of the head file.
--map DIR: for each head a picture DIR/NAME.front.png and DIR/NAME.sideHisLeft.png, DIR/NAME.sideHisRight.png: every seen point of his
(front: |x| <= 135, -175 <= y <= 180; sides: |x| >= 60, -130 <= y <= 120) at 4 px a mm, coloured by its distance to the head file's triangles:
under 0.5 mm light grey, 0.5 to 1 blue, 1 to 2 green, 2 to 3 orange, over 3 red; the part boxes' outlines in black (front) and the ears' box
(sides). A map to read where the numbers stand; it carries no word.
The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--head', action='append', required=True)
ap.add_argument('--mm-a-px', type=float, default=0.5863); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--map'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
        if st and st != sz * n: return np.frombuffer(s.f, dtype='u1', count=st * A['count'], offset=o).reshape(A['count'], st)[:, :sz * n].copy().view(dt).reshape(A['count'], n).astype(np.float64)
        return np.frombuffer(s.f, dtype=dt, count=A['count'] * n, offset=o).reshape(A['count'], n).astype(np.float64)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0
HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); CELL = 0.5
def more_places(T):
    """places on his triangles besides their corners, so that no triangle steps over a cell of the grid: a triangle whose longest
    side is over 0.25 mm gets places every (longest side / k) with k = ceil(longest side / 0.25)."""
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / 0.25), 1, 200).astype(int); out = []
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; out.append(np.einsum('sc,tcx->tsx', w, T[k == kk]).reshape(-1, 3))
    return np.vstack(out) if out else np.zeros((0, 3))
SURF = np.vstack([H, more_places(H[HI])])
def seen_by_grid(ax, sg, sel):
    """ax = (u, v, d): the grid's two axes and the depth's axis; sg the depth's sign; sel the points of his that are asked."""
    S = SURF if sel is None else SURF[sel(SURF)]; u0, v0 = S[:, ax[0]].min(), S[:, ax[1]].min(); cu = np.floor((S[:, ax[0]] - u0) / CELL).astype(np.int64); cv = np.floor((S[:, ax[1]] - v0) / CELL).astype(np.int64); W = cv.max() + 1
    top = np.full((cu.max() + 1) * W, -1e9); np.maximum.at(top, cu * W + cv, sg * S[:, ax[2]])
    hu = np.floor((H[:, ax[0]] - u0) / CELL).astype(np.int64); hv = np.floor((H[:, ax[1]] - v0) / CELL).astype(np.int64); ok = (hu >= 0) & (hu <= cu.max()) & (hv >= 0) & (hv < W); out = np.zeros(len(H), bool)
    out[ok] = sg * H[ok, ax[2]] >= top[hu[ok] * W + hv[ok]] - 0.75; return out
seenFront = seen_by_grid((0, 1, 2), 1, None); seenSide = np.where(H[:, 0] >= 0, seen_by_grid((2, 1, 0), 1, lambda S: S[:, 0] >= 0), seen_by_grid((2, 1, 0), -1, lambda S: S[:, 0] < 0))
def tri_dist(p, A, B, C):
    """p (n,3) against triangles A,B,C (n,m,3): the distance to the nearest place of each (Ericson)."""
    p = p[:, None, :]; ab = B - A; ac = C - A; ap_ = p - A; d1 = (ab * ap_).sum(-1); d2 = (ac * ap_).sum(-1); bp = p - B; d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); cp = p - C; d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; den = va + vb + vc; den = np.where(np.abs(den) < 1e-30, 1e-30, den); v = vb / den; w = vc / den
    q = A + ab * v[..., None] + ac * w[..., None]
    def put(mask, val): np.copyto(q, val, where=mask[..., None])
    with np.errstate(divide='ignore', invalid='ignore'):  # the later a line, the higher its rank: A, B, edge AB, C, edge AC, edge BC, inside
        put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), B + (C - B) * ((d4 - d3) / np.where((d4 - d3) + (d5 - d6) == 0, 1, (d4 - d3) + (d5 - d6)))[..., None])
        put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + ac * (d2 / np.where(d2 - d6 == 0, 1, d2 - d6))[..., None])
        put((d6 >= 0) & (d5 <= d6), C)
        put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + ab * (d1 / np.where(d1 - d3 == 0, 1, d1 - d3))[..., None])
        put((d3 >= 0) & (d4 <= d3), B); put((d1 <= 0) & (d2 <= 0), A)
    return np.sqrt(((p - q) ** 2).sum(-1))
res = []
for h in a.head:
    name, path = h.split('=', 1); G = Glb(path); P = []; I = []; D = []; names = []; n0 = 0; eyes = []
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        if n.get('name', '').startswith('eyeball'): eyes.append(off[0])
        for q in G.g['meshes'][n['mesh']]['primitives']:
            pp = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); P.append(pp); I.append(ii + n0); D.append(np.full(len(ii), len(names))); n0 += len(pp)
        names.append(G.g['meshes'][n['mesh']]['name'])
    P = np.vstack(P); I = np.vstack(I); D = np.concatenate(D); tree = cKDTree(P)
    val = np.bincount(I.ravel(), minlength=len(P)); M = int(val.max()); adj = np.full((len(P), M), -1, np.int64); fill = np.zeros(len(P), np.int64)
    for t in range(len(I)):
        for v in I[t]: adj[v, fill[v]] = t; fill[v] += 1
    def read(sel):
        Q = H[sel]; out = np.zeros(len(Q)); drw = np.zeros(len(Q), np.int64)
        for s in range(0, len(Q), 4000):
            q = Q[s:s + 4000]; nb = tree.query(q, k=6)[1]; T = adj[nb].reshape(len(q), -1); ok = T >= 0; Tc = np.where(ok, T, 0)
            d = tri_dist(q, P[I[Tc, 0]], P[I[Tc, 1]], P[I[Tc, 2]]); d = np.where(ok, d, 1e9); j = d.argmin(1); out[s:s + 4000] = d[np.arange(len(q)), j]; drw[s:s + 4000] = D[Tc[np.arange(len(q)), j]]
        return out, drw, Q
    def stats(sel):
        d, drw, Q = read(sel)
        if not len(d): return dict(hisPoints=0)
        q = lambda v: dict(mm=round(float(v), 2), px=round(float(v) / a.mm_a_px, 2)); k = int(d.argmax())
        return dict(hisPoints=int(len(d)), median=q(np.median(d)), p95=q(np.percentile(d, 95)), greatest=q(d.max()), greatestAtMm=[round(float(v), 1) for v in Q[k]], greatestOnDraw=names[drw[k]], over1mm=int((d > 1).sum()), over3mm=int((d > 3).sum()),
                    nearestOnDraw={names[i]: int((drw == i).sum()) for i in range(len(names)) if (drw == i).any()}, over1mmOnDraw={names[i]: int(((drw == i) & (d > 1)).sum()) for i in range(len(names)) if ((drw == i) & (d > 1)).any()})
    X = np.abs(H[:, 0]); Y = H[:, 1]; Z = H[:, 2]; EAR = (X >= 95) & (Y >= -75) & (Y <= 25) & (Z >= -172) & (Z <= -78) & seenSide; parts = {}
    parts['brows'] = stats((X >= 12) & (X <= 70) & (Y >= 12) & (Y <= 34) & seenFront)
    parts['lids'] = stats(np.any([np.abs(H[:, 0] - e) <= 26 for e in eyes], axis=0) & (Y >= -16) & (Y <= 12) & seenFront)
    parts['nose'] = stats((X <= 26) & (Y >= -62) & (Y <= -12) & seenFront)
    parts['lips'] = stats((X <= 42) & (Y >= -102) & (Y <= -76) & (Z >= 5) & seenFront)
    parts['chin'] = stats((X <= 40) & (Y >= -150) & (Y <= -106) & seenFront)
    parts['ears'] = stats(EAR); parts['earHisLeft'] = stats(EAR & (H[:, 0] > 0)); parts['earHisRight'] = stats(EAR & (H[:, 0] < 0))
    parts['hairline'] = stats((X <= 100) & (Y >= 70) & (Y <= 130) & (Z >= -60) & seenFront)
    if a.map:
        from PIL import Image, ImageDraw
        os.makedirs(a.map, exist_ok=True); COL = np.array([[205, 205, 205], [40, 90, 255], [0, 170, 60], [255, 150, 0], [230, 0, 0]], np.uint8); K = 4
        def draw(sel, U, V, u0, u1, v0, v1, boxes, fn):
            d, _, Q = read(sel); im = np.full((int((v1 - v0) * K) + 1, int((u1 - u0) * K) + 1, 3), 255, np.uint8); c = COL[np.digitize(d, [0.5, 1, 2, 3])]; o = np.argsort(d)
            px = ((U[sel] - u0) * K).astype(int)[o]; py = ((v1 - V[sel]) * K).astype(int)[o]; im[py, px] = c[o]; im = Image.fromarray(im); dr = ImageDraw.Draw(im)
            for (a0, b0, a1, b1) in boxes: dr.rectangle([(a0 - u0) * K, (v1 - b1) * K, (a1 - u0) * K, (v1 - b0) * K], outline=(0, 0, 0))
            im.save(os.path.join(a.map, fn))
        fb = [(12, 12, 70, 34), (-70, 12, -12, 34), (-26, -62, 26, -12), (-42, -102, 42, -76), (-40, -150, 40, -106), (-100, 70, 100, 130)] + [(e - 26, -16, e + 26, 12) for e in eyes]
        draw(seenFront & (X <= 135) & (Y >= -175) & (Y <= 180), H[:, 0], H[:, 1], -135, 135, -175, 180, fb, name + '.front.png')
        draw(seenSide & (H[:, 0] >= 60) & (Y >= -130) & (Y <= 120), H[:, 2], H[:, 1], -260, 60, -130, 120, [(-172, -75, -78, 25)], name + '.sideHisLeft.png')
        draw(seenSide & (H[:, 0] <= -60) & (Y >= -130) & (Y <= 120), H[:, 2], H[:, 1], -260, 60, -130, 120, [(-172, -75, -78, 25)], name + '.sideHisRight.png')
    order = sorted(parts, key=lambda k: -(parts[k].get('greatest', {}).get('mm', -1)))
    res.append(dict(name=name, file=dict(path=path, sha256=sha(path)), draws=names, points=int(len(P)), triangles=int(len(I)), partsByGreatestFirst=order, parts=parts))
    print(name, 'rest (mm: median / 95th / greatest; his points, over 1 mm, over 3 mm, greatest on draw):', '; '.join('%s %.2f / %.2f / %.2f (%d, %d, %d, %s)' % (k, parts[k]['median']['mm'], parts[k]['p95']['mm'], parts[k]['greatest']['mm'], parts[k]['hisPoints'], parts[k]['over1mm'], parts[k]['over3mm'], parts[k]['greatestOnDraw']) for k in order if parts[k]['hisPoints']))
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brandons_file_against_a_head_by_part.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his), points=int(len(H)), triangles=int(len(HI)), placesLaidOnTheGrid=int(len(SURF)), seenFromTheFront=int(seenFront.sum())), mmAPx=a.mm_a_px,
                   rule='each seen point of his file in a part box: the distance to the nearest place on the head file\'s triangles at rest (triangles touching the 6 nearest points of the head file); px = mm / mmAPx', heads=res), open(a.out, 'w'), indent=1)
