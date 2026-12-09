#!/usr/bin/env python3
"""narrow_strips_shape_at_a_place.py: a PRINT, read-only: the SHAPE of the narrow strips of head files' skin round named places
at rest: how many, how long, how wide, how large, and how far each is folded from the skin across its long edges. It changes
nothing, judges nothing.

    python3 -B second_builder/narrow_strips_shape_at_a_place.py --head rough=ROUGH.glb,ROUGH.json [--head film=..]
            --at right=x,y,z [--at left=..] [--within 10] [--thin-mm 1.0] [--says ".."] --out r.json

The skin: the first fit.linings.trianglesThatOwnTexels triangles of the head draw (TIER.json must name the file's sha256). A
NARROW STRIP: a skin triangle whose width at rest (twice its area over its longest edge) is under --thin-mm; one WITH A NORMAL
OFF carries a point's rest normal over 30 deg from its own flat (0-long normals not counted): line_px_triangles_shape.py's two
measures. FOR EACH HEAD AND PLACE, over the skin triangles whose middle lies within --within mm of the place: the triangles and
their area; the narrow strips, and those with a normal off: how many, their area in all in mm2, the median and greatest of
their longest edge in mm, the median width in mm; and THE FOLD of each strip with a normal off: the greatest angle in deg
between its flat and the flat of a skin triangle that is NOT narrow and shares one of its edges (points at one place being
one): the median, how many over 30, 60 and 90 deg, and how many have no such neighbour. numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--at', action='append', required=True); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--thin-mm', type=float, default=1.0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); places = {s.split('=')[0]: np.array(s.split('=')[1].split(','), float) for s in a.at}; rep = {}; med = lambda v: round(float(np.median(v)), 2) if len(v) else None
for h in a.head:
    name, rest = h.split('=', 1); g, j = rest.split(','); J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), np.float64) * 1000; N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), np.float64); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
    tj = json.load(open(j)); assert tj['sha256'] == sha(g), j + ' is not of ' + g; T = I[:tj['fit']['linings']['trianglesThatOwnTexels']]
    Fa = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(Fa, axis=1) / 2; F = Fa / np.maximum(np.linalg.norm(Fa, axis=1, keepdims=True), 1e-20)
    L = np.stack([np.linalg.norm(P[T[:, k]] - P[T[:, (k + 1) % 3]], axis=1) for k in range(3)], 1).max(1); width = 2 * area / np.maximum(L, 1e-20); narrow = width < a.thin_mm
    ln = np.linalg.norm(N[T], axis=2); off = np.degrees(np.arccos(np.clip((N[T] / np.maximum(ln, 1e-20)[:, :, None] * F[:, None, :]).sum(2), -1, 1))); off[ln < 0.5] = 0.0; strip = narrow & (off.max(1) > 30)
    mid = P[T].mean(1); out = {}
    for pn, at in places.items():
        dist = np.linalg.norm(mid - at, axis=1); near = dist <= a.within; cand = np.nonzero(dist <= a.within + 15)[0]; used = np.unique(T[cand]); _, pl = np.unique(np.round(P[used], 4), axis=0, return_inverse=True); place = dict(zip(used.tolist(), pl.reshape(-1).tolist())); by = {}
        for t in cand:
            q = [place[int(v)] for v in T[t]]
            for k in range(3):
                e = tuple(sorted((q[k], q[(k + 1) % 3])))
                if e[0] != e[1]: by.setdefault(e, []).append(int(t))
        nb = {}
        for ts in by.values():
            for x in ts:
                for y in ts:
                    if x != y: nb.setdefault(x, set()).add(y)
        st = np.nonzero(near & strip)[0]; folds = []; none = 0
        for t in st:
            w = [y for y in nb.get(int(t), ()) if not narrow[y]]
            if not w: none += 1; continue
            folds.append(float(np.degrees(np.arccos(np.clip((F[w] @ F[t]).min(), -1, 1)))))
        folds = np.array(folds); nr = near & narrow
        out[pn] = dict(atMm=at.tolist(), withinMm=a.within, skinTriangles=int(near.sum()), skinAreaMm2=round(float(area[near].sum()), 1), narrow=dict(triangles=int(nr.sum()), areaMm2=round(float(area[nr].sum()), 2)),
                       narrowWithANormalOff=dict(triangles=int(len(st)), areaMm2=round(float(area[st].sum()), 2), longestEdgeMm=dict(median=med(L[st]), greatest=round(float(L[st].max()), 2) if len(st) else None), medianWidthMm=med(width[st]),
                                                 foldFromAWiderNeighbourDeg=dict(median=med(folds), over30=int((folds > 30).sum()), over60=int((folds > 60).sum()), over90=int((folds > 90).sum()), withNoWiderNeighbour=none)))
    rep[name] = dict(file=os.path.basename(g), sha256=sha(g), places=out)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
o = dict(tool='pipeline/heads/donnie/tripo/second_builder/narrow_strips_shape_at_a_place.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, thinMm=a.thin_mm, heads=rep, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(o, open(a.out, 'w'), indent=1, allow_nan=False)
for n, h in rep.items():
    for pn, v in h['places'].items(): print(n, pn, v['skinTriangles'], v['skinAreaMm2'], 'narrow', v['narrow'], 'off', v['narrowWithANormalOff'])
