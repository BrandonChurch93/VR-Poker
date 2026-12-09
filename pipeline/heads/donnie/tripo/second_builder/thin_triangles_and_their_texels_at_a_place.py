#!/usr/bin/env python3
"""thin_triangles_and_their_texels_at_a_place.py: a READER on head files' own points and paint coordinates (a print after trial
d1, B4698: three of its line px carry the paint's own rise on one long narrow triangle). It draws nothing, changes no file and
judges nothing.

    python3 -B second_builder/thin_triangles_and_their_texels_at_a_place.py --head NAME=HEAD.glb,TIER.json [--head ...]
            [--at 38.0,-90.6,16.2] [--within 10] [--triangle NAME:3959,3970 ...] --out r.json

THE SKIN: the first fit.linings.trianglesThatOwnTexels triangles of the head draw (TIER.json must carry HEAD.glb's sha256).
NEAR: skin triangles whose middle lies within --within mm of --at, at rest. A triangle's LENGTH is its longest edge in mm, its
WIDTH its area's double over that edge. In the paint: TEXCOORD_0 times the base colour picture's size in px; TEXELS LONG is the
same edge there, TEXELS WIDE the paint triangle's area's double over it. MM A TEXEL ALONG = length over texels long, ACROSS =
width over texels wide: where across is many times along, one texel of the paint is drawn out across the triangle's width.
THIN: length over 5 times width. numpy, PIL, glbio.py, glbedit.py (one folder up).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--triangle', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); r2 = lambda v: round(float(v), 2); heads = {}; rowsOf = {t.split(':')[0]: [int(x) for x in t.split(':')[1].split(',') if x] for t in a.triangle}
for h in a.head:
    name, rest = h.split('=', 1); glb, js = rest.split(','); tj = json.load(open(js)); assert tj['sha256'] == sha(glb), js + ' is not of ' + glb; n = tj['fit']['linings']['trianglesThatOwnTexels']
    J, B = glbio.load(glb); mi, pr = glbio.mesh(J, B, 'head'); A = pr['attributes']; P = np.asarray(glbio.acc(J, B, A['POSITION'])).astype(float) * 1000; UV = np.asarray(glbio.acc(J, B, A['TEXCOORD_0'])).astype(float); T = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)[:n]
    im = J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; W, H = Image.open(io.BytesIO(glbedit._views(J, bytes(B))[im['bufferView']])).size
    near = np.linalg.norm(P[T].mean(1) - at, axis=1) <= a.within; e = np.stack([np.linalg.norm(P[T[:, k]] - P[T[:, (k + 1) % 3]], axis=1) for k in range(3)], 1); L = e.max(1); w = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / np.maximum(L, 1e-12)
    u = UV[T] * np.array([W, H]); eu = np.stack([np.linalg.norm(u[:, k] - u[:, (k + 1) % 3], axis=1) for k in range(3)], 1); Lu = np.maximum(eu[np.arange(len(T)), e.argmax(1)], 1e-9); d1 = u[:, 1] - u[:, 0]; d2 = u[:, 2] - u[:, 0]; wu = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) / Lu; thin = near & (L > 5 * w); along = L / Lu; across = w / np.maximum(wu, 1e-9)
    one = lambda t: dict(triangleRow=int(t), lengthMm=r2(L[t]), widthMm=r2(w[t]), texelsLong=r2(Lu[t]), texelsWide=r2(wu[t]), mmATexelAlong=r2(along[t]), mmATexelAcross=r2(across[t]))
    heads[name] = dict(file=os.path.basename(glb), sha256=sha(glb), paintPx=[W, H], skinTrianglesNear=int(near.sum()), thin=int(thin.sum()), thinUnderOneTexelWide=int((thin & (wu < 1)).sum()), thinUnderTwoTexelsWide=int((thin & (wu < 2)).sum()), longestThinMm=r2(L[thin].max()) if thin.any() else 0.0, nearUnderOneTexelWide=int((near & (wu < 1)).sum()), medianTexelsWideNear=r2(np.median(wu[near])), nearWithATexelDrawnOutOver4TimesAcross=int((near & (across > 4 * along)).sum()),
                       triangles=[one(t) for t in rowsOf.get(name, []) if t < n], theFiveMostDrawnOutNear=[one(t) for t in np.nonzero(near)[0][np.argsort(-(across / along)[near])[:5]]])
    print(name, {k: v for k, v in heads[name].items() if k not in ('triangles', 'theFiveMostDrawnOutNear', 'sha256')}); [print('  ', x) for x in heads[name]['triangles']]
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/thin_triangles_and_their_texels_at_a_place.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2].strip(), atMm=at.tolist(), withinMm=a.within, heads=heads), open(a.out, 'w'), indent=1, allow_nan=False)
