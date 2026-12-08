#!/usr/bin/env python3
"""hair_normals_in.py: lays the hair's builder's two patches on the rough head (B1517 (2), B1525 (1)): the rest normals of a few hair points and a few
texels of the head's normal picture set flat (numpy, scipy, PIL).

    python3 hair_normals_in.py --glb IN.glb --normals N.npz --texels T.npz --marks own:0,..,hair:9163 --out OUT.glb [--report r.json]

N.npz: point_index (points of the draw `head`), new_no (unit normals). Only those points' NORMAL floats are written, in place in the file's bytes;
no other normal is touched or made unit. Refused if one of the points is a corner of a row that is not hair.
T.npz: texel_row, texel_col (row from the picture's top), was (the rgb that must stand there now), to, size. Refused if `was` does not stand there,
or if a texel lies under a triangle of the head's draw that is not hair (triangles drawn with their outlines in uv).
No place, row, shape, colour picture or other draw changes; the report counts what differs.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser()
for k in ('glb', 'normals', 'texels', 'marks', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--report'); a = ap.parse_args()
marks = dict((k, int(v)) for k, v in (m.split(':') for m in a.marks.split(','))); hair0 = marks['hair']
J, B = glbedit.load(a.glb); sha0 = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(); m = glbedit.read(J, B, 'head'); T = np.array(m['T']).reshape(-1, 3); UV = np.array(m['UV']); N0 = np.array(m['N'])
n = np.load(a.normals); pi = n['point_index'].astype(int); nn = n['new_no'].astype(np.float32); t = np.load(a.texels)
rows = np.nonzero(np.isin(T, pi).any(1))[0]
if (rows < hair0).any(): sys.exit(f'hair_normals_in: a point is a corner of row {int(rows.min())}, which is not hair')
blobs = glbedit._views(J, B); prim = [x for x in J['meshes'] if x['name'] == 'head'][0]['primitives'][0]; acc = J['accessors'][prim['attributes']['NORMAL']]
if acc['componentType'] != 5126 or acc.get('byteOffset', 0) != 0 or J['bufferViews'][acc['bufferView']].get('byteStride', 12) != 12: sys.exit('hair_normals_in: the normals are not plain floats in a view of their own')
raw = bytearray(blobs[acc['bufferView']])
for i, v in zip(pi, nn): raw[12 * i:12 * i + 12] = v.tobytes()
blobs[acc['bufferView']] = bytes(raw)
mat = J['materials'][prim['material']]; ii = J['textures'][mat['normalTexture']['index']]['source']; bvi = J['images'][ii]['bufferView']; im = Image.open(io.BytesIO(blobs[bvi])); fmt = im.format
if fmt != 'PNG': sys.exit('hair_normals_in: the normal picture is not a PNG')
pic = np.array(im.convert('RGB')); W = pic.shape[0]; tr, tc = t['texel_row'].astype(int), t['texel_col'].astype(int)
if int(t['size']) != W: sys.exit('hair_normals_in: the patch is for a picture of another size')
if not np.array_equal(pic[tr, tc], t['was']): sys.exit(f"hair_normals_in: {int((pic[tr, tc] != t['was']).any(1).sum())} texels do not hold the patch's `was`")
mask = Image.new('L', (W, W), 0); dr = ImageDraw.Draw(mask)
for tri in T[:hair0]: dr.polygon([(float(UV[i, 0] * W), float(UV[i, 1] * W)) for i in tri], fill=255, outline=255)
under = int((np.asarray(mask)[tr, tc] > 0).sum())
if under: sys.exit(f'hair_normals_in: {under} texels lie under a triangle that is not hair')
new = pic.copy(); new[tr, tc] = t['to']; buf = io.BytesIO(); Image.fromarray(new).save(buf, 'PNG', optimize=True); was = len(blobs[bvi]); blobs[bvi] = buf.getvalue()
glbedit.save(a.out, J, glbedit._pack(J, blobs))
J2, B2 = glbedit.load(a.out); m2 = glbedit.read(J2, B2, 'head'); N2 = np.array(m2['N']); back = np.array(Image.open(io.BytesIO(glbedit._views(J2, B2)[J2['images'][ii]['bufferView']])).convert('RGB'))
same = {k: bool(np.array_equal(np.array(m[k]), np.array(m2[k]))) for k in ('P', 'T', 'UV', 'C', 'S', 'SN') if k in m}
rep = dict(tool='pipeline/heads/donnie/tripo/hair_normals_in.py', glb=os.path.basename(a.glb), sha256Before=sha0, sha256After=hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), bytesAfter=os.path.getsize(a.out),
           normalsPatch=dict(file=os.path.basename(a.normals), sha256=hashlib.sha256(open(a.normals, 'rb').read()).hexdigest(), points=[int(i) for i in pi], was=[[round(float(x), 4) for x in v] for v in N0[pi]], to=[[round(float(x), 4) for x in v] for v in nn],
                             rowsThatUseThem=[int(r) for r in rows], normalsThatDiffer=int((np.abs(N2 - N0).max(1) > 0).sum())),
           texelsPatch=dict(file=os.path.basename(a.texels), sha256=hashlib.sha256(open(a.texels, 'rb').read()).hexdigest(), texels=int(len(tr)), box=[int(tc.min()), int(tr.min()), int(tc.max()), int(tr.max())],
                            normalPictureTexelsThatDiffer=int((back != pic).any(2).sum()), underATriangleThatIsNotHair=under, pictureBytes=[was, len(buf.getvalue())]),
           theSameAsBefore=same, marks=a.marks)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
