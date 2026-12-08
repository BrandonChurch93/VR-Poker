"""skin_beside.py: the texels that only triangles not seen at rest read take the skin beside them (system python: numpy, PIL, scipy).

    python3 skin_beside.py --glb donnie-head.film.glb --out donnie-head.film.glb --own 18477+8295 [--reach 3] [--report x.json]

The skin's draw ('head') holds first the N triangles the bake drew into the pictures and after them the M triangles with a
point not seen from outside at rest (lids' backs, lips' insides, the linings); their corners carry the uv of skin points
beside them, so most of what they read is drawn skin. Where such a triangle's uv spans a hole of the unwrapping (the lids'
and the lips' openings) it covers texels no first triangle covers: the bake left its fill there. This tool lays the later
triangles' uv into the picture's grid, takes every texel within --reach texels of them that lies outside the first
triangles (one texel in from their edges), and gives it the colour, and the normal picture's value, of the nearest texel
inside the first triangles. No other texel changes; both pictures are written back as PNG; nothing else of the file changes.
"""
import argparse, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_normal as bn, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--own', required=True)
ap.add_argument('--reach', type=int, default=3); ap.add_argument('--report', default='')
a = ap.parse_args(); n0, n1 = [int(x) for x in a.own.split('+')]
J, B = glbio.load(a.glb); m = glbio.read_mesh(J, B, 'head'); T = m['T'][:n0 + n1]; uv = m['UV']; first = np.arange(len(T)) < n0
mat = next(x for x in J['materials'] if x['name'] == m['material'])
def lay(uv, T, px):
    im = Image.new('L', (px, px), 0); d = ImageDraw.Draw(im)
    for t in T: d.polygon([(float(uv[i, 0]) * px - 0.5, float(uv[i, 1]) * px - 0.5) for i in t], fill=255, outline=255)
    return np.asarray(im) > 0
out = dict(tool='skin_beside.py', firstTriangles=n0, laterTriangles=n1, reachTexels=a.reach, pictures=[])
for kind, ti in (('colour', mat['pbrMetallicRoughness']['baseColorTexture']['index']), ('normal', mat['normalTexture']['index'])):
    J, B = bn.glb_open(a.glb if not out['pictures'] else a.out); B = bytes(B)
    ii = J['textures'][ti]['source']; bv = J['bufferViews'][J['images'][ii]['bufferView']]; raw = B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    im = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).copy(); px = im.shape[0]; assert im.shape[0] == im.shape[1]
    M0 = ndimage.binary_erosion(lay(uv, T[first], px), iterations=1); M1 = lay(uv, T[~first], px)
    R = ndimage.binary_dilation(M1, iterations=a.reach) & ~M0
    idx = ndimage.distance_transform_edt(~M0, return_distances=False, return_indices=True)
    was = im[R].copy(); im[R] = im[idx[0][R], idx[1][R]]
    far = ndimage.distance_transform_edt(~M0)[R]
    buf = io.BytesIO(); Image.fromarray(im).save(buf, 'PNG', optimize=True)
    bn.glb_with_image(J, B, ii, buf.getvalue(), 'image/png', a.out)
    out['pictures'].append(dict(picture=kind, px=px, texelsTheFirstCoverOneIn=int(M0.sum()), texelsTheLaterCover=int(M1.sum()), texelsGivenTheSkinBeside=int(R.sum()), ofThemChanged=int((was != im[R]).any(1).sum()),
                                theirMeanWas255=[round(float(x), 1) for x in was.mean(0)], theirMeanIs255=[round(float(x), 1) for x in im[R].mean(0)], furthestFromItsSourceTexels=round(float(far.max()), 1) if len(far) else 0,
                                over8TexelsFromItsSource=int((far > 8).sum()), pictureWasBytes=len(raw), pictureBytes=len(buf.getvalue())))
out['file'] = os.path.basename(a.out); out['bytes'] = os.path.getsize(a.out)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
