#!/usr/bin/env python3
"""pictures_texels_under_the_pxs_triangles.py: a PRINT, read-only (trial f1, after its bars' reads): for the px of a print of
px_by_the_state_of_their_points.py, whether the texels of the head's pictures under their triangles differ between two head
files. It changes nothing and judges nothing.

    python3 -B second_builder/pictures_texels_under_the_pxs_triangles.py --a STANDING.glb --b KIND.glb --px PRINT.json [--over 8] [--says ".."] --out r.json

The two files' head draws must have the same count of points. PER PICTURE of the head's material (by its place in the
material: base colour, normal, metallic-roughness): the bytes' sha256 in both files, the texels that differ at all and by more
than --over on a channel, their box in texels and in paint coordinates, and the greatest difference. PER READ of PRINT.json and
per triangle its px lie on: the triangle's points, whether their paint coordinates are equal in both files, the texels whose
middle lies inside the triangle in paint coordinates (v counted from the picture's top, as glTF does), how many of them differ
by more than --over in each picture, and both files' mean colour of those texels. COUNTED per read: the px on a triangle of
which at least half the texels differ by more than --over, per picture. numpy, PIL; glbio.py.
"""
import argparse, hashlib, io, json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--px', required=True); ap.add_argument('--over', type=int, default=8); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def load(f):
    J, B = glbio.load(f); p = J['meshes'][[n for n in J['nodes'] if n.get('name') == 'head'][0]['mesh']]['primitives'][0]; m = J['materials'][p['material']]; pics = {}
    slots = dict(baseColour=(m.get('pbrMetallicRoughness') or {}).get('baseColorTexture'), normal=m.get('normalTexture'), metallicRoughness=(m.get('pbrMetallicRoughness') or {}).get('metallicRoughnessTexture'))
    for k, t in slots.items():
        if t is None: continue
        v = J['bufferViews'][J['images'][J['textures'][t['index']]['source']]['bufferView']]; o = v.get('byteOffset', 0); by = bytes(B[o:o + v['byteLength']]); pics[k] = (hashlib.sha256(by).hexdigest(), len(by), np.asarray(Image.open(io.BytesIO(by)).convert('RGB')).astype(int))
    return glbio.acc(J, B, p['attributes']['TEXCOORD_0']).astype(float), pics
ua, pa = load(a.a); ub, pb = load(a.b)
if len(ua) != len(ub) or set(pa) != set(pb): sys.exit('the two files differ in their count of points or in their pictures')
pictures = {}; D = {}
for k in pa:
    if pa[k][2].shape != pb[k][2].shape: pictures[k] = dict(sizesDiffer=True, a=list(pa[k][2].shape), b=list(pb[k][2].shape)); continue
    d = np.abs(pa[k][2] - pb[k][2]).max(2); D[k] = d; ys, xs = np.nonzero(d > 0); H, W = d.shape
    pictures[k] = dict(a=dict(sha256=pa[k][0], bytes=pa[k][1]), b=dict(sha256=pb[k][0], bytes=pb[k][1]), size=[W, H], texelsThatDiffer=int(len(ys)), texelsThatDifferByMoreThanOver=int((d > a.over).sum()), greatest=int(d.max()),
                       boxInTexels=None if not len(ys) else [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], boxInPaintCoordinates=None if not len(ys) else [round(float(xs.min()) / W, 4), round(float(ys.min()) / H, 4), round(float(xs.max() + 1) / W, 4), round(float(ys.max() + 1) / H, 4)])
def inside(u, W, H):
    x0, x1 = int(np.floor(u[:, 0].min() * W)), int(np.ceil(u[:, 0].max() * W)); y0, y1 = int(np.floor(u[:, 1].min() * H)), int(np.ceil(u[:, 1].max() * H)); gx, gy = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); px = (gx + 0.5) / W; py = (gy + 0.5) / H
    e = lambda p, q: (px - u[p, 0]) * (u[q, 1] - u[p, 1]) - (py - u[p, 1]) * (u[q, 0] - u[p, 0]); s = [e(0, 1), e(1, 2), e(2, 0)]; m = ((s[0] >= 0) & (s[1] >= 0) & (s[2] >= 0)) | ((s[0] <= 0) & (s[1] <= 0) & (s[2] <= 0)); return gx[m], gy[m]
P = json.load(open(a.px)); reads = []
for r in P['reads']:
    tri = {}
    for w in r['rows']:
        if 'points' in w: t = tri.setdefault(w['triangleRow'], dict(triangleRow=w['triangleRow'], points=w['points'], states=w['states'], px=0)); t['px'] += 1
    half = dict((k, 0) for k in D)
    for t in tri.values():
        u = ub[t['points']]; t['paintCoordinates'] = [[round(float(z), 4) for z in q] for q in u]; t['paintCoordinatesEqualInBoth'] = bool((ua[t['points']] == u).all()); t['pictures'] = {}
        for k, d in D.items():
            H, W = d.shape; xs, ys = inside(u, W, H); xs, ys = xs % W, ys % H; n = int(len(xs)); o = int((d[ys, xs] > a.over).sum()) if n else 0
            t['pictures'][k] = dict(texelsInside=n, differingByMoreThanOver=o, meanA=[round(float(z), 1) for z in pa[k][2][ys, xs].mean(0)] if n else None, meanB=[round(float(z), 1) for z in pb[k][2][ys, xs].mean(0)] if n else None)
            if n and 2 * o >= n: half[k] += t['px']
    reads.append(dict(name=r['name'], kind=r['kind'], px=r['px'], pxOnTriangles=sum(t['px'] for t in tri.values()), pxOnATriangleWithHalfItsTexelsOrMoreDiffering=half, triangles=sorted(tri.values(), key=lambda t: -t['px'])))
    print(r['name'], 'px', r['px'], 'on triangles', reads[-1]['pxOnTriangles'], '| px on a triangle with half its texels or more differing:', half)
for k, v in pictures.items(): print(k, 'texels that differ', v.get('texelsThatDiffer'), 'by more than', a.over, ':', v.get('texelsThatDifferByMoreThanOver'), 'box', v.get('boxInPaintCoordinates'), 'greatest', v.get('greatest'))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/pictures_texels_under_the_pxs_triangles.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, over=a.over,
               a=dict(file=os.path.basename(a.a), sha256=sha(a.a)), b=dict(file=os.path.basename(a.b), sha256=sha(a.b)), pxPrint=dict(file=os.path.basename(a.px), sha256=sha(a.px)), pictures=pictures, reads=reads,
               checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
