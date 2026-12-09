#!/usr/bin/env python3
"""scratch print: for given triangles of a pair's film at the page's laugh: each point's rest facing (the file's NORMAL) and the
facing of the triangle as laid, in the world; the light the page would give by each (N.L with a light from over, shown as the
facings' up part and toward-eye part); the still's px place; the still's Lum there."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
from PIL import Image
import at_still as A, lip_teeth_row as LT
pair, tier, work, specf = sys.argv[1:5]; tris = [int(v) for v in sys.argv[5].split(',')]
spec = json.load(open(specf)); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); P, tri, T = g["P"], g["tri"], g["T"]
N = g.get("N"); Q = A.lay(g, spec["shapes"]); px = A.proj(Q, spec["world"], spec["cam"])
Mw = np.array(spec["world"], float).reshape(4, 4).T[:3, :3]; Tw = np.array(spec["world"], float).reshape(4, 4).T[:3, 3]; c_ = [float(v) for v in spec["cam"].split(',')]; eye = np.array(c_[:3])
lit = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float); lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
print("keys of the load:", sorted(g.keys()))
for t in tris:
    ix = tri[t]; qw = Q[ix] @ Mw.T + Tw; n = np.cross(qw[1] - qw[0], qw[2] - qw[0]); n /= np.linalg.norm(n); te = eye - qw.mean(0); te /= np.linalg.norm(te)
    rw = P[ix] @ Mw.T + Tw; nr = np.cross(rw[1] - rw[0], rw[2] - rw[0]); ar = np.linalg.norm(nr) / 2; nr /= np.linalg.norm(nr); ter = eye - rw.mean(0); ter /= np.linalg.norm(ter)
    c = px[ix].mean(0); L = lum[int(round(c[1])), int(round(c[0]))]
    s = "tri %6d px (%6.1f, %6.1f) Lum %5.1f | as laid: up %+.2f to eye %+.2f area %.1f mm2 | at rest: up %+.2f to eye %+.2f area %.1f mm2" % (t, c[0], c[1], L, n[1], n @ te, np.linalg.norm(np.cross(qw[1] - qw[0], qw[2] - qw[0])) / 2 * 1e6, nr[1], nr @ ter, ar * 1e6)
    if N is not None:
        nn = N[ix] @ Mw.T; s += " | points' own rest facing: " + "; ".join("%d up %+.2f eye %+.2f" % (i, v[1], v @ te) for i, v in zip(ix, nn))
    print(s)
