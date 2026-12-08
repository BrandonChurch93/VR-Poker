"""rims_read.py: the texels a head file's skin triangles read, by whether a triangle seen at rest owns them.

  python3 rims_read.py --heads name=a.glb,name2=b.glb --own name=N+M,name2=N2+M2 [--border 4] [--out x.json] [--show dir]

The skin's draw ('head') holds first the triangles the bake drew into the pictures (N of them, the fit's
linings.trianglesThatOwnTexels) and after them the M triangles with a point not seen from outside at rest (lids' backs,
lips' insides, the nostrils' and mouth's linings). A texel no first triangle covers holds the bake's fill (or the border
grown out of a drawn texel, --border texels wide). This lays every later triangle's uv into the picture's grid and counts
the texels it covers that no first triangle covers, and of those the ones further than the border from a drawn texel:
those are the texels of the fill's colour a view could show when a shape brings that triangle into sight, whatever the
view. For each of them it also reads how far its colour stands from the nearest texel inside the first triangles (the skin
beside it): a texel that skin_beside.py painted stands on it, a texel of the bake's fill does not, save where the skin
beside is the fill's own colour. With no --own the count is read from the point colour: a triangle with a corner under 1 is a later one.
"""
import argparse, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--own', default=''); ap.add_argument('--border', type=int, default=4); ap.add_argument('--out', default=''); ap.add_argument('--show', default='')
a = ap.parse_args(); own = dict((k, [int(x) for x in v.split('+')]) for k, v in (s.split('=') for s in a.own.split(',') if s))
def lay(uv, T, px):
    im = Image.new('L', (px, px), 0); d = ImageDraw.Draw(im)
    for t in T: d.polygon([(float(uv[i, 0]) * px - 0.5, float(uv[i, 1]) * px - 0.5) for i in t], fill=255, outline=255)
    return np.asarray(im) > 0
out = dict(tool='rims_read.py', borderTexels=a.border, heads={})
for spec in a.heads.split(','):
    name, path = spec.split('='); J, B = glbio.load(path); m = glbio.read_mesh(J, B, 'head'); mat = next(x for x in J['materials'] if x['name'] == m['material'])
    bv = J['bufferViews'][J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]
    col = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')); px = col.shape[0]
    T = m['T']; uv = m['UV']
    if name in own:
        n0 = own[name][0]; n1 = own[name][1] if len(own[name]) > 1 else len(T) - n0; T = T[:n0 + n1]     # triangles after these (the rough tier's hair, in the same draw) are not read
        first = np.arange(len(T)) < n0; how = 'the %d triangles of the draw after its first %d' % (n1, n0)
    else: first = (m['C'][:, :3].min(1)[T] >= 0.999).all(1) if 'C' in m else np.ones(len(T), bool); how = 'triangles whose corners all carry point colour 1'
    M0 = lay(uv, T[first], px); M1 = lay(uv, T[~first], px); near = ndimage.binary_dilation(M0, iterations=a.border) if a.border else M0
    out_own = M1 & ~M0; out_far = M1 & ~near
    # the later triangles that cover a far texel, and their span in the picture
    e = uv[T[~first]]; span = np.linalg.norm(e - np.roll(e, 1, axis=1), axis=2).max(1) * px
    bad = 0
    if out_far.any():
        ys, xs = np.nonzero(out_far); bad_px = set(zip(ys.tolist(), xs.tolist()))
        for t in T[~first]:
            q = uv[t] * px; x0, y0 = np.floor(q.min(0)).astype(int) - 1; x1, y1 = np.ceil(q.max(0)).astype(int) + 1
            if out_far[max(y0, 0):y1 + 1, max(x0, 0):x1 + 1].any(): bad += 1
    fc = col[out_far]
    in0 = ndimage.binary_erosion(M0, iterations=1); ix = ndimage.distance_transform_edt(~in0, return_distances=False, return_indices=True)
    off = np.abs(col[out_far].astype(int) - col[ix[0][out_far], ix[1][out_far]].astype(int)).max(1) if out_far.any() else np.zeros(0, int)
    out['heads'][name] = dict(file=os.path.basename(path), bytes=os.path.getsize(path), picturePx=px, laterTrianglesAre=how, firstTriangles=int(first.sum()), laterTriangles=int((~first).sum()),
        texelsTheFirstCover=int(M0.sum()), texelsTheLaterCover=int(M1.sum()), ofThemNoFirstCovers=int(out_own.sum()), ofThemFurtherThanTheBorder=int(out_far.sum()),
        laterTrianglesNearAFarTexel=int(bad), laterTrianglesLongestUvEdgeTexels=dict(middle=round(float(np.median(span)), 2), most=round(float(span.max()), 1), over64=int((span > 64).sum())) if len(span) else None,
        farTexelsMeanColour255=[round(float(x), 1) for x in fc.mean(0)] if len(fc) else None,
        farTexelsOver16Of255FromTheNearestTexelInsideTheFirst=int((off > 16).sum()), farTexelsMostOf255FromIt=int(off.max()) if len(off) else 0)
    if a.show:
        os.makedirs(a.show, exist_ok=True); v = (col * 0.35).astype(np.uint8); v[M1 & M0] = [0, 200, 0]; v[out_own] = [255, 200, 0]; v[out_far] = [255, 0, 255]; Image.fromarray(v).save(os.path.join(a.show, name + '.rims_read.png'))
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
