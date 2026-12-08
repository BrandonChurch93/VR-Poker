#!/usr/bin/env python3
"""free_texels.py: which texels of the head's pictures lie under no triangle, and the largest free square (reads only; numpy, PIL, scipy).

    python3 free_texels.py HEAD.glb [--mesh head] [--size 1024] [--off 2] [--square col0,col1,row0,row1] [--out R.json]

The mesh's triangles are drawn into a size x size mask by their TEXCOORD_0 (column = u * size, row = v * size, row 0 at the picture's top
as glTF has it), filled and outlined. It says how many texels lie under a triangle; the side and the lower right corner of the largest
square whose every texel is --off texels or more away from every triangle; and, for a square named with --square (both ends counted),
how many of its texels lie under a triangle and in which columns and rows. It also says which materials of the file use a picture, so it
can be told whether the eyeballs (the iris's ring, the whites) draw from the pictures at all.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--mesh', default='head'); ap.add_argument('--size', type=int, default=1024); ap.add_argument('--off', type=int, default=2)
ap.add_argument('--square'); ap.add_argument('--out'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, a.mesh); n = a.size; uv = np.asarray(m['UV']) * n; T = np.asarray(m['T'])
im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im)
for t in T: d.polygon([tuple(uv[i]) for i in t], fill=255, outline=255)
under = np.asarray(im) > 0; b = binary_dilation(under, iterations=a.off) if a.off > 0 else under; free = ~b
s = np.zeros((n + 1, n + 1), np.int32); best = (0, 0, 0)
for i in range(1, n + 1):
    for j in np.nonzero(free[i - 1])[0] + 1:
        s[i, j] = min(s[i - 1, j], s[i, j - 1], s[i - 1, j - 1]) + 1
        if s[i, j] > best[0]: best = (int(s[i, j]), i - 1, int(j) - 1)
out = dict(tool='pipeline/heads/donnie/tripo/free_texels.py', file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), mesh=a.mesh, size=n,
           materialsAndTheirPictures={mt['name']: dict(colour=mt.get('pbrMetallicRoughness', {}).get('baseColorTexture') is not None, normal=mt.get('normalTexture') is not None) for mt in J['materials']},
           texelsUnderATriangle=int(under.sum()), texelsOffEveryTriangleBy=dict(texels=a.off, count=int(free.sum())),
           largestFreeSquare=dict(side=best[0], lowerRightCorner=dict(row=best[1], column=best[2]), columns=[best[2] - best[0] + 1, best[2]], rows=[best[1] - best[0] + 1, best[1]]))
if a.square:
    c0, c1, r0, r1 = [int(v) for v in a.square.split(',')]; q = under[r0:r1 + 1, c0:c1 + 1]
    out['square'] = dict(columns=[c0, c1], rows=[r0, r1], texelsUnderATriangle=int(q.sum()), texelsNotOffEveryTriangle=int(b[r0:r1 + 1, c0:c1 + 1].sum()),
                         theirColumns=(np.nonzero(q.any(0))[0][[0, -1]] + c0).tolist() if q.any() else None, theirRows=(np.nonzero(q.any(1))[0][[0, -1]] + r0).tolist() if q.any() else None)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out))
