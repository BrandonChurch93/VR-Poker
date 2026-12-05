"""paste_in.py: a picture drawn straight into this file's atlas, pasted over one of its pictures where its alpha is 255 (system python: numpy, PIL).

    python3 paste_in.py --glb donnie-head.rough.glb --out donnie-head.rough.glb --material donnie_clay_face --picture normal
            --paste donnie_hair_normal_in_his_atlas.rough.png [--report x.json]

No resize, no renormalising: the pasted picture must be RGBA and the size of the one it goes into. Every texel whose alpha is 255
takes its red, green and blue; every other texel stays as it was. The picture is written back as PNG. Nothing else of the file changes.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_normal as bn

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--material', required=True)
ap.add_argument('--picture', default='normal'); ap.add_argument('--paste', required=True); ap.add_argument('--report', default='')
a = ap.parse_args()
J, B = bn.glb_open(a.glb); B = bytes(B)
m = next(m for m in J['materials'] if m['name'] == a.material)
ti = m['pbrMetallicRoughness']['baseColorTexture']['index'] if a.picture == 'colour' else m['normalTexture']['index']
ii = J['textures'][ti]['source']; bv = J['bufferViews'][J['images'][ii]['bufferView']]
raw = B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
im = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).copy()
p = Image.open(a.paste); assert p.mode == 'RGBA' and p.size == (im.shape[1], im.shape[0]), (p.mode, p.size, im.shape)
p = np.asarray(p); on = p[..., 3] == 255; changed = int((im[on] != p[on][:, :3]).any(1).sum()); im[on] = p[on][:, :3]
buf = io.BytesIO(); Image.fromarray(im).save(buf, 'PNG', optimize=True)
bn.glb_with_image(J, B, ii, buf.getvalue(), 'image/png', a.out)
ys, xs = np.nonzero(on)
out = dict(tool='paste_in.py', file=os.path.basename(a.out), bytes=os.path.getsize(a.out), material=a.material, picture=a.picture, px=[int(im.shape[1]), int(im.shape[0])],
           pasted=os.path.basename(a.paste), sha256=hashlib.sha256(open(a.paste, 'rb').read()).hexdigest(), texelsPasted=int(on.sum()), ofThemChanged=changed,
           box=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], pictureWasBytes=len(raw), pictureBytes=len(buf.getvalue()))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out))
