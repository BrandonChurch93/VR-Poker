#!/usr/bin/env python3
"""rows_by_parts.py: a reader on a head file alone (B3147 (4): the dark over the upper tooth tops at the laugh, by parts). No bar.

For the named triangle rows of the draw `head` it says: their points; where they stand at rest (mm, the head's frame); for each
shape of --mix the mean move of those points at the mix's weight and the most any of them rises (mm, y up); the paint the rows
carry (COLOR_0 of the points, and the colour picture's texel at each point's UV); the points' normals; each row's face normal and
how far it is turned toward the seat's camera (1 = faces it; the camera's place in the head's frame, mm, as doubled_rows_cover.py
has it from a still's record); and the material's name with what it carries (a lit material or not is read from that: glTF's
pbrMetallicRoughness is lit, KHR_materials_unlit is not). It writes nothing to the head file.

    python3 -B rows_by_parts.py --glb donnie-head.rough.glb --rows 7957,7955 --mix '{"jawOpen":0.6}' [--camera-mm 333.7,-46.3,1115.1] [--out r.json]

What it cannot say: what a px shows (trace_box.py and lip_inner_face_band.py read a still).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--mix', required=True); ap.add_argument('--camera-mm', default='333.7,-46.3,1115.1'); ap.add_argument('--out'); a = ap.parse_args()
rows = [int(v) for v in a.rows.split(',')]; mix = json.loads(a.mix); cam = np.array([float(v) for v in a.camera_mm.split(',')])
J, B = glbio.load(a.glb); m = glbio.read_mesh(J, B, 'head'); P = np.asarray(m['P'], float) * 1000; T = np.asarray(m['T']).reshape(-1, 3); UV = np.asarray(m['UV'], float); N = np.asarray(m['N'], float); names = list(m['names']); S = np.asarray(m['S'], float) * 1000
mi, pr = glbio.mesh(J, B, 'head'); mat = J['materials'][pr['material']]; C = np.asarray(glbio.acc(J, B, pr['attributes']['COLOR_0'])).astype(float); C /= (65535.0 if C.max() > 1.5 else 1.0)
img = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; v = J['bufferViews'][img['bufferView']]; im = Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB'); A = np.asarray(im).astype(float); W, H = im.size
pts = sorted(set(T[rows].ravel().tolist())); tex = np.array([A[min(H - 1, int(UV[p][1] * H)), min(W - 1, int(UV[p][0] * W))] for p in pts]); r3 = lambda x: [round(float(q), 2) for q in x]
out = dict(tool='pipeline/heads/donnie/tripo/rows_by_parts.py', bar=None, head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()), rows=rows, points=pts,
           atRestMm=dict(x=[round(float(P[pts, 0].min()), 1), round(float(P[pts, 0].max()), 1)], y=[round(float(P[pts, 1].min()), 1), round(float(P[pts, 1].max()), 1)], z=[round(float(P[pts, 2].min()), 1), round(float(P[pts, 2].max()), 1)]),
           material=dict(name=mat['name'], carries=sorted(k for k in mat if k != 'name'), extensions=sorted((mat.get('extensions') or {}).keys()), lit='KHR_materials_unlit' not in (mat.get('extensions') or {})),
           paint=dict(color0Mean=r3(C[pts, :3].mean(0)), color0Least=r3(C[pts, :3].min(0)), texelAtThePointsMean=r3(tex.mean(0)), texelLeast=r3(tex.min(0)), texelMost=r3(tex.max(0))),
           pointsNormals=dict(mean=r3(N[pts].mean(0)), yOfEach=r3(N[pts][:, 1])), mix=mix, movesByShapeMm={}, rowsFaces=[])
tot = np.zeros(3)
for k, w in mix.items():
    if k not in names: continue
    d = S[names.index(k)][pts] * w; tot += d.mean(0)
    if np.abs(d).max() > 0.05: out['movesByShapeMm'][k] = dict(weight=w, meanMove=r3(d.mean(0)), mostRise=round(float(d[:, 1].max()), 2))
out['allShapesOfTheMixMeanMoveMm'] = r3(tot)
for r in rows:
    p = P[T[r]]; n = np.cross(p[1] - p[0], p[2] - p[0]); ar = np.linalg.norm(n) / 2; n /= np.linalg.norm(n); c = p.mean(0)
    out['rowsFaces'].append(dict(row=r, faceNormalAtRest=r3(n), towardTheCamera=round(float(n @ ((cam - c) / np.linalg.norm(cam - c))), 2), areaMm2=round(float(ar), 1)))
print(json.dumps({k: out[k] for k in ('points', 'atRestMm', 'material', 'paint', 'pointsNormals', 'movesByShapeMm', 'allShapesOfTheMixMeanMoveMm')})[:1500])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
