#!/usr/bin/env python3
"""picture_by_mm_under_the_ball.py: READS A HEAD FILE's own picture (colour or normal) through the skin rows' TEXCOORD_0, by height.
For each eye it takes the skin rows whose three points lie within --half-width mm of the ball's middle in x, 2 to 36 mm under it and
before it, and gathers every texel inside them by whole mm under the ball's middle (at rest):
  --picture colour : the texels' Lum (0.299 r + 0.587 g + 0.114 b), mean / lowest tenth;
  --picture normal : the texels' green (the lean up or down; 128 is no lean), mean / least / most.
It draws nothing and has no bar. What it cannot say: what a px of a still shows.

    python3 -B picture_by_mm_under_the_ball.py --glb donnie-head.film.glb --json donnie-head.film.json --picture normal [--half-width 12]"""
import argparse, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--picture', default='colour', choices=['colour', 'normal']); ap.add_argument('--half-width', type=float, default=12.0); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P']) * 1000; T = np.asarray(m['T']).reshape(-1, 3); UV = np.asarray(m['UV']).astype(float)
j = json.load(open(a.json))['fit']; own = j['linings']['trianglesThatOwnTexels']
mat = [M for M in J['materials'] if 'face' in M['name']][0]; ii = J['textures'][(mat['pbrMetallicRoughness']['baseColorTexture'] if a.picture == 'colour' else mat['normalTexture'])['index']]['source']
pic = np.asarray(Image.open(io.BytesIO(glbedit._views(J, B)[J['images'][ii]['bufferView']])).convert('RGB')).astype(float); H, W = pic.shape[:2]
L = 0.299 * pic[..., 0] + 0.587 * pic[..., 1] + 0.114 * pic[..., 2] if a.picture == 'colour' else pic[..., 1]
print(J['images'][ii].get('name'), [W, H])
for eye, e in j['lids']['theRimOnHisLidLine'].items():
    c = np.array(e['ballsMiddleMm']); bins = {}
    for t in T[:own]:
        p = P[t]
        if not ((np.abs(p[:, 0] - c[0]) < a.half_width).all() and (p[:, 1] < c[1] - 2).all() and (p[:, 1] > c[1] - 36).all() and (p[:, 2] > c[2]).all()): continue
        q = UV[t] * [W, H] - 0.5; x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
        if abs(d) < 1e-12: continue
        l0 = ((q[1, 1] - q[2, 1]) * (X - q[2, 0]) + (q[2, 0] - q[1, 0]) * (Y - q[2, 1])) / d; l1 = ((q[2, 1] - q[0, 1]) * (X - q[2, 0]) + (q[0, 0] - q[2, 0]) * (Y - q[2, 1])) / d; l2 = 1 - l0 - l1; ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0)
        dy = c[1] - (l0 * p[0, 1] + l1 * p[1, 1] + l2 * p[2, 1])
        for yy, xx, dd in zip(Y[ins], X[ins], dy[ins]): bins.setdefault(int(dd), []).append(L[yy, xx])
    if a.picture == 'colour': print(eye, 'colour picture Lum by mm under the middle (mean/lowest tenth):', ' '.join(f'{k}:{np.mean(v):.0f}/{np.percentile(v, 10):.0f}' for k, v in sorted(bins.items())))
    else: print(eye, 'normal picture green by mm under the middle (mean/least/most):', ' '.join(f'{k}:{np.mean(v):.0f}/{np.min(v):.0f}/{np.max(v):.0f}' for k, v in sorted(bins.items())))
