"""ONE CAUSE (row C, B2213 (4)): the hair's dark paint on named ALL-SKIN rows of the colour picture taken off. In the colour picture (TEXCOORD_0) the texels inside
each named row's own three corners (filled, the outline with it) whose luma (0.299 r + 0.587 g + 0.114 b) is under --dark are set to the mean colour of the same
rows' texels at or over --dark. No point, row, unwrapping, normal or roughness texel changes. A row that is not all skin by _PART stops the tool.
Without --out nothing is written but the json: the count alone. A trial copy, bound nowhere.

  python3 -B skin_rows_dark_texels.py --head head.glb --rows 3050[,6097] --json out.json [--out trial.glb] [--dark 150] [--mesh head] [--skin 0]
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--json', required=True); ap.add_argument('--out'); ap.add_argument('--dark', type=float, default=150)
ap.add_argument('--mesh', default='head'); ap.add_argument('--skin', type=int, default=0); a = ap.parse_args(); rows = [int(v) for v in a.rows.split(',')]
J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel(); UV = M['UV'].astype(float)
for t in rows: assert (part[T[t]] == a.skin).all(), 'row %d is not all skin' % t
Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]
ci = J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; C = np.asarray(Image.open(io.BytesIO(raws[ci['bufferView']])).convert('RGB')).copy(); h, w = C.shape[:2]
mk = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mk)
for t in rows: d.polygon([(float(UV[i, 0] * w - 0.5), float(UV[i, 1] * h - 0.5)) for i in T[t]], fill=255, outline=255)
own = np.asarray(mk) > 0; Y = C.astype(float) @ [0.299, 0.587, 0.114]; dk = own & (Y < a.dark); lt = own & (Y >= a.dark); assert lt.any(), 'no texel of these rows stands at or over --dark'
mean = np.round(C[lt].astype(float).mean(0)).astype(np.uint8); ys, xs = np.where(dk)
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/skin_rows_dark_texels.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'rows': rows,
       'rowsPoints': {str(t): [int(i) for i in T[t]] for t in rows}, 'colourPicture': {'name': ci.get('name'), 'size': [w, h]}, 'darkLumaUnder': a.dark, 'texelsOfTheRows': int(own.sum()), 'texelsDark': int(dk.sum()),
       'darkTexelsBox_x0_y0_x1_y1': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, 'theirMeanRgbWas': [round(float(v), 1) for v in C[dk].astype(float).mean(0)] if len(xs) else None, 'setToRgb': [int(v) for v in mean]}
if a.out:
    C[dk] = mean; bio = io.BytesIO(); Image.fromarray(C).save(bio, 'PNG'); raws[ci['bufferView']] = bio.getvalue(); ci['mimeType'] = 'image/png'; B2 = bytearray()
    for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); out.update({'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'theColourPictureIsNowPng': True, 'aTrialCopy_boundNowhere': True})
json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({k: v for k, v in out.items() if k != 'rowsPoints'}))
