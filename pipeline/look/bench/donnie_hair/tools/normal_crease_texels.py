#!/usr/bin/env python3
"""Row SS (Donnie): the texels of the head's NORMAL picture that stand on the WRONG SIDE of a fold between two hair rows. A reading; with --out a TRIAL copy.

  python3 -B normal_crease_texels.py --head head.glb --json out.json [--fold 40] [--reach 1.0] [--edges 4855-4860,...] [--out trial.glb] [--mesh head] [--hair 6]

A texel BELONGS to the all-hair row whose triangle in the picture holds the texel's centre. Each row's OWN lean is the mean of the picture's normals over
its texels that lie at least 1 texel inside every edge (or, in a row too thin for that, at least half its deepest texel's depth). A FOLD is an edge shared by
two all-hair rows whose own leans stand over --fold degrees apart: the picture carries a crease there. A texel within --reach texels of a fold, on its own
row's side, is on the WRONG SIDE when its normal stands nearer the other row's lean than its own row's by over a third of the fold. Such a texel shows as
a px-sharp piece of the other row's light inside its own row, along the fold (the specks of B2318 (6)).
TOLD: the hair rows with a texel, the folds, the texels within reach of a fold, the wrong-side texels; the 20 folds with the most; for each edge named by
--edges its rows, the leans' angle, and along the texels of each side one letter a texel in the order of the picture's x (o own, X wrong side).
WITH --out (a trial copy, bound nowhere): each wrong-side texel (of the --edges named, or of every fold) takes the value of the nearest texel of its OWN row
that is not on the wrong side; nothing else of the file is touched. The normal picture is written back as PNG.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def ang(a, b): return float(np.degrees(np.arccos(np.clip(a @ b, -1, 1))))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--fold', type=float, default=40.0); ap.add_argument('--reach', type=float, default=1.0)
    ap.add_argument('--edges', default=''); ap.add_argument('--out'); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); UV = M['UV'].astype(float); T = M['T']; part = M['part'].ravel()
    mat = J['materials'][pr['material']]; Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]; tx = mat['normalTexture']; ni = J['images'][J['textures'][tx['index']]['source']]
    assert tx.get('texCoord', 0) == 0, 'the picture is not on coordinate set 0'
    Nn = np.asarray(Image.open(io.BytesIO(raws[ni['bufferView']])).convert('RGB')); h, w = Nn.shape[:2]; V = Nn.astype(float) / 255.0 * 2.0 - 1.0; V /= np.maximum(np.linalg.norm(V, axis=2, keepdims=True), 1e-9)
    Q = UV * [w, h]; hairRows = np.nonzero((part[T] == a.hair).all(1))[0]; own = -np.ones((h, w), int); depth = np.zeros((h, w)); nearE = -np.ones((h, w), int)   # nearE: which of the row's 3 edges is nearest (0: p0p1, 1: p1p2, 2: p2p0)
    for t in hairRows:
        p = Q[T[t]]; d = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
        if abs(d) < 1e-12: continue
        mn = np.floor(p.min(0) - 0.5).astype(int); mx = np.ceil(p.max(0) + 0.5).astype(int); xs = np.arange(max(mn[0], 0), min(mx[0] + 1, w)); ys = np.arange(max(mn[1], 0), min(mx[1] + 1, h))
        if not len(xs) or not len(ys): continue
        X, Y = np.meshgrid(xs + 0.5, ys + 0.5); w1 = ((X - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (Y - p[0, 1])) / d; w2 = ((p[1, 0] - p[0, 0]) * (Y - p[0, 1]) - (X - p[0, 0]) * (p[1, 1] - p[0, 1])) / d; w0 = 1 - w1 - w2
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        L = [np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[1]), np.linalg.norm(p[0] - p[2])]; ar2 = abs(d)   # the distance to edge p0p1 is w2 * (2 area / |p0p1|), to p1p2 is w0 * ..., to p2p0 is w1 * ...
        D = np.stack([w2 * ar2 / L[0], w0 * ar2 / L[1], w1 * ar2 / L[2]], 0); dm = D.min(0); de = D.argmin(0); yy = ys[:, None] + 0 * xs[None, :]; xx = xs[None, :] + 0 * ys[:, None]
        own[yy[ins], xx[ins]] = t; depth[yy[ins], xx[ins]] = dm[ins]; nearE[yy[ins], xx[ins]] = de[ins]
    lean = {}; rowsWith = [int(t) for t in np.unique(own[own >= 0])]
    for t in rowsWith:
        m = own == t; dd = depth[m]; k = dd >= min(1.0, 0.5 * dd.max()); v = V[m][k].mean(0); lean[t] = v / max(np.linalg.norm(v), 1e-9)
    edgeRows = {}
    for t in rowsWith:
        tr = T[t]
        for q in range(3): edgeRows.setdefault(tuple(sorted((int(tr[q]), int(tr[(q + 1) % 3])))), []).append(t)
    folds = {e: (r[0], r[1], ang(lean[r[0]], lean[r[1]])) for e, r in edgeRows.items() if len(r) == 2}; folds = {e: v for e, v in folds.items() if v[2] > a.fold}
    named = [tuple(sorted(int(x) for x in s.split('-'))) for s in a.edges.split(',') if s]; wrong = np.zeros((h, w), bool); perFold = {e: [0, 0] for e in folds}; inReach = 0
    ys_, xs_ = np.nonzero((own >= 0) & (depth < a.reach))
    for y, x in zip(ys_, xs_):
        t = own[y, x]; tr = T[t]; q = nearE[y, x]; e = tuple(sorted((int(tr[q]), int(tr[(q + 1) % 3]))))
        if e not in folds: continue
        r0, r1, f = folds[e]; o = r1 if r0 == t else r0; inReach += 1; perFold[e][1] += 1
        if ang(V[y, x], lean[o]) + f / 3 < ang(V[y, x], lean[t]): wrong[y, x] = True; perFold[e][0] += 1
    top = sorted(perFold.items(), key=lambda kv: -kv[1][0])[:20]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normal_crease_texels.py', 'head': a.head, 'headSha256': sha(a.head), 'theNormalPicture': ni.get('name'), 'pictureSha256': hashlib.sha256(raws[ni['bufferView']]).hexdigest(), 'size': [w, h],
           'foldOverDeg': a.fold, 'reachTexels': a.reach, 'allHairRows': int(len(hairRows)), 'ofThemWithATexel': len(rowsWith), 'hairTexels': int((own >= 0).sum()), 'edgesBetweenTwoHairRowsWithTexels': int(sum(1 for r in edgeRows.values() if len(r) == 2)),
           'folds': len(folds), 'texelsWithinReachOfAFold': inReach, 'wrongSideTexels': int(wrong.sum()), 'foldsWithAWrongSideTexel': int(sum(1 for v in perFold.values() if v[0])),
           'the20FoldsWithTheMost': [{'points': list(e), 'rows': [int(folds[e][0]), int(folds[e][1])], 'foldDeg': round(folds[e][2], 1), 'wrongSideTexels': v[0], 'texelsWithinReach': v[1]} for e, v in top], 'named': {}}
    for e in named:
        if e not in edgeRows: out['named']['%d-%d' % e] = 'no such edge between hair rows with texels'; continue
        rr = edgeRows[e]; told = {'rows': [int(r) for r in rr], 'isAFold': e in folds, 'leansApartDeg': round(ang(lean[rr[0]], lean[rr[1]]), 1) if len(rr) == 2 else None, 'sides': {}}
        for t in rr:
            tr = T[t]; qs = [q for q in range(3) if tuple(sorted((int(tr[q]), int(tr[(q + 1) % 3])))) == e]; m = (own == t) & (depth < a.reach) & (nearE == qs[0]); yy, xx = np.nonzero(m); o = np.argsort(xx)
            told['sides'][str(int(t))] = {'texelsWithinReach': int(m.sum()), 'wrongSide': int(wrong[m].sum()), 'alongX': ''.join('X' if wrong[yy[i], xx[i]] else 'o' for i in o), 'leanOfTheRow_xyz': [round(float(v), 3) for v in lean[t]],
                                          'texels_x_y_rgb': [[int(xx[i]), int(yy[i])] + [int(v) for v in Nn[yy[i], xx[i]]] for i in o]}
        out['named']['%d-%d' % e] = told
    if a.out:
        N2 = Nn.copy(); sel = wrong.copy()
        if named:
            keep = np.zeros_like(sel)
            for e in named:
                for t in edgeRows.get(e, []):
                    tr = T[t]; qs = [q for q in range(3) if tuple(sorted((int(tr[q]), int(tr[(q + 1) % 3])))) == e]; keep |= (own == t) & (nearE == qs[0])
            sel &= keep
        moved = []
        for y, x in zip(*np.nonzero(sel)):
            m = (own == own[y, x]) & ~wrong; yy, xx = np.nonzero(m)
            if len(yy):
                i = int(np.argmin((yy - y) ** 2 + (xx - x) ** 2)); N2[y, x] = Nn[yy[i], xx[i]]; moved.append(float(np.hypot(yy[i] - y, xx[i] - x)))
            else:
                N2[y, x] = np.clip(np.round((lean[own[y, x]] + 1) / 2 * 255), 0, 255).astype(np.uint8); moved.append(-1.0)
        bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG'); raws[ni['bufferView']] = bio.getvalue(); ni['mimeType'] = 'image/png'; B2 = bytearray()
        for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2)
        out['trial'] = {'out': a.out, 'outSha256': sha(a.out), 'outBytes': os.path.getsize(a.out), 'texelsChanged': int((N2 != Nn).any(2).sum()), 'texelsSetFromTheirOwnRow': int(sum(1 for v in moved if v >= 0)), 'texelsSetToTheRowsLean': int(sum(1 for v in moved if v < 0)),
                        'farthestTakenFromTexels': round(max(moved), 2) if moved else None, 'onlyTheEdgesNamed': bool(named), 'theNormalPictureIsNowPng': True, 'aTrialCopy_boundNowhere': True}
    json.dump(out, open(a.json, 'w'), indent=1)
    print({k: v for k, v in out.items() if k not in ('named', 'the20FoldsWithTheMost')}); [print(v) for v in out['the20FoldsWithTheMost'][:8]]
    for k, v in out['named'].items(): print(k, {q: v[q] for q in v if q != 'sides'} if isinstance(v, dict) else v); [print('  ', t, {q: s[q] for q in s if q != 'texels_x_y_rgb'}) for t, s in (v['sides'].items() if isinstance(v, dict) else [])]

if __name__ == '__main__': main()
