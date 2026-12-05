"""hair_in.py: the hair builder's rough pictures laid into the rough head's one colour and one normal picture.

    python3 hair_in.py --glb donnie-head.rough.glb --out donnie-head.rough.glb --fit rough.fit.json
            --colour donnie_hair.rough.colour.jpg --normal donnie_hair.rough.normal.png [--report x.json]

The hair is the part of the head's primitive whose _PART is 6. fit.py laid the piece's own unwrapping into the head's
picture unturned, so its unit square is a square of this picture (side and corner in the fit's report,
unwrapping.given). Each texel the hair's triangles cover, and a few rings round them that no other triangle covers,
takes the builder's picture at the same place of his square: his picture first brought to the square's size here
(a box-like filter; a normal picture's vectors brought back to length one), then read between its texels. Nothing is
drawn again from the surface and no colour is changed. System python: numpy, PIL.
"""
import argparse, io, json, os, sys, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, map_coordinates
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbio
import bake_normal as bn
ap = argparse.ArgumentParser()
for k in ('glb', 'out', 'fit', 'colour', 'normal'): ap.add_argument('--' + k, required=True)
ap.add_argument('--report', default=''); ap.add_argument('--rings', type=int, default=4); ap.add_argument('--material', default='donnie_clay_face')
a = ap.parse_args()
g = json.load(open(a.fit))['unwrapping']['given'][0]; side = g['squareSide']; cx, cy = g['squareCorner']
J, B = glbio.load(a.glb); m = glbio.read_mesh(J, B, 'head'); uv = m['UV']; T = m['T']; part = m['part'].ravel()
J, B = bn.glb_open(a.glb); B = bytes(B); done = []
mat = next(x for x in J['materials'] if x['name'] == a.material)
for which, src in (('colour', a.colour), ('normal', a.normal)):
    ti = mat['pbrMetallicRoughness']['baseColorTexture']['index'] if which == 'colour' else mat['normalTexture']['index']
    ii = J['textures'][ti]['source']; bv = J['bufferViews'][J['images'][ii]['bufferView']]
    raw = B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]; fmt = J['images'][ii]['mimeType']
    pic = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float64); h, w = pic.shape[:2]
    def mask(tris):
        im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
        for t in tris: d.polygon([(float(uv[v, 0] * w), float(uv[v, 1] * h)) for v in t], fill=1, outline=1)
        return np.asarray(im) > 0
    is_h = part[T[:, 0]] > 5; mh = mask(T[is_h]); mo = mask(T[~is_h])
    grow = binary_dilation(mh, iterations=a.rings) & ~mo; ys, xs = np.nonzero(grow | mh)
    n_px = max(8, int(round(side * w)))
    his = Image.open(src).convert('RGB'); was = his.size
    if which == 'normal':
        v = np.asarray(his).astype(np.float64) / 255 * 2 - 1
        v = np.stack([np.asarray(Image.fromarray(v[:, :, k].astype(np.float32), 'F').resize((n_px, n_px), Image.BOX if n_px < was[0] else Image.BILINEAR)) for k in range(3)], 2)
        v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-9); hs = (v * 0.5 + 0.5) * 255
    else:
        hs = np.asarray(his.resize((n_px, n_px), Image.BOX if n_px < was[0] else Image.BILINEAR)).astype(np.float64)
    u_ = ((xs + 0.5) / w - cx) / side * n_px - 0.5; v_ = ((ys + 0.5) / h - cy) / side * n_px - 0.5
    val = np.stack([map_coordinates(hs[:, :, k], [v_, u_], order=1, mode='nearest') for k in range(3)], 1)
    if which == 'normal':
        q = val / 255 * 2 - 1; q /= np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9); val = (q * 0.5 + 0.5) * 255
    pic[ys, xs] = val
    buf = io.BytesIO(); Image.fromarray(np.clip(np.round(pic), 0, 255).astype(np.uint8)).save(buf, 'PNG', optimize=True)
    bn.glb_with_image(J, B, ii, buf.getvalue(), 'image/png', a.out); J, B = bn.glb_open(a.out); B = bytes(B)
    done.append(dict(picture=which, from_=os.path.basename(src), sha256=hashlib.sha256(open(src, 'rb').read()).hexdigest(), hisPx=list(was), squareHerePx=n_px, texelsLaidIn=int(len(ys)), ofThemUnderHairTriangles=int(mh.sum()), bytes=len(buf.getvalue())))
out = dict(tool='hair_in.py', file=os.path.basename(a.out), bytes=os.path.getsize(a.out), squareSide=side, squareCorner=[cx, cy], pictures=done)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
