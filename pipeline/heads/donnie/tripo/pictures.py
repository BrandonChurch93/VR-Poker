"""pictures.py: a tier file's pictures made smaller, for the byte bars (system python: numpy, PIL).

    python3 pictures.py --glb donnie-head.film.glb --out donnie-head.film.glb
            [--set donnie_clay_face:colour:1024:jpeg90] [--set donnie_clay_face:normal:1024:png] ... [--report x.json]

Each --set names a material, which of its pictures (colour or normal), the size it is brought to (each texel the mean of the
texels it stands for: a box filter; a normal picture's vectors are brought back to length one), and the format (png, or jpegNN
with NN the quality). Nothing else of the file changes.
"""
import argparse, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_normal as bn

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--set', action='append', default=[]); ap.add_argument('--report', default='')
a = ap.parse_args()
J, B = bn.glb_open(a.glb); B = bytes(B); done = []
for s in a.set:
    mname, which, size, fmt = s.split(':'); size = int(size)
    m = next(m for m in J['materials'] if m['name'] == mname)
    ti = m['pbrMetallicRoughness']['baseColorTexture']['index'] if which == 'colour' else m['normalTexture']['index']
    ii = J['textures'][ti]['source']; bv = J['bufferViews'][J['images'][ii]['bufferView']]
    raw = B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    im = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float64); h, w = im.shape[:2]
    k = max(1, int(round(w / size)))
    if k > 1:
        im = im[:h - h % k, :w - w % k].reshape(h // k, k, w // k, k, 3)
        if which == 'normal':
            v = im / 255.0 * 2 - 1; v = v.mean((1, 3)); v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-9); im = (v * 0.5 + 0.5) * 255.0
        else:
            im = im.mean((1, 3))
    im8 = np.clip(np.round(im), 0, 255).astype(np.uint8); buf = io.BytesIO()
    if fmt.startswith('jpeg'):
        Image.fromarray(im8).save(buf, 'JPEG', quality=int(fmt[4:]), subsampling=0, optimize=True); mime = 'image/jpeg'
    else:
        Image.fromarray(im8).save(buf, 'PNG', optimize=True); mime = 'image/png'
    bn.glb_with_image(J, B, ii, buf.getvalue(), mime, a.out)
    J, B = bn.glb_open(a.out); B = bytes(B)
    done.append(dict(material=mname, picture=which, wasPx=[w, h], isPx=[im8.shape[1], im8.shape[0]], format=fmt, wasBytes=len(raw), bytes=len(buf.getvalue())))
out = dict(tool='pictures.py', file=os.path.basename(a.out), bytes=os.path.getsize(a.out), pictures=done)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
