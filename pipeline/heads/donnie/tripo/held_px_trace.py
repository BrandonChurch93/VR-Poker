#!/usr/bin/env python3
"""held_px_trace.py: a READER. Which triangle a px of one of ring_still.mjs's stills shows: the head file's triangles put where the still's
record says they stood, and a ray through the px's middle (numpy, PIL). The lead's B2150 (5). It changes nothing and judges nothing.

    python3 held_px_trace.py --still S.png --glb HEAD.glb --px "x,y;x,y" [--out r.json]

A still of seat_pair.mjs is read the same way once its record carries eyeballsInTheRoom and pxOfTheStill (seat_pair.mjs writes them from the
second builder's commit on): the eye shapes are then the ones the record says the still was drawn with (eyeballs.eyeShapesTheStillWasDrawnWith).

How the triangles are placed: the record beside the still gives where the node donnie_head stood in the room (the head and the mouth hang
on it with no turn of their own), each ball's own place and turn in the room, the eye shapes the page had set (the head's points are
moved by those shapes at those weights, and by the face's shapes the record names under face.shapes when the still was drawn with --shapes, on every draw that has them), the camera's place, aim and the number handed to
setCamera (taken as the picture's upright angle), and the still's size. CHECK said in the output: each ball's pupil's middle is put
through the same camera and the still's colour there is read (it must be the pupil's near-black), so a wrong camera or place shows.
Where a ball holds no point under luminance 0.006 (a disc painted with no black middle), the ball's darkest point stands for the pupil's middle.
Per px: every triangle its ray meets, nearest first: the draw, the triangle's row, the head's _PART of its three points, whether its
front or its back faces the camera, how far from the camera (mm), and how far behind the nearest; the px's colour in the still. For a
triangle of the head: its points' places at rest (mm, the head's frame), how squarely it faces the camera (1 = square on, 0 = edge on),
how far the side of it that faces the camera leans up from level in the room (leansUpDeg; under 0 it faces down),
and the colour of the head's own colour picture at the place the ray meets it (the paint under the px before any light).
Whether the nearest triangle is the one the page drew is not proved by this reader: the page keeps the nearest front-facing triangle of
a one-sided draw (the head's skin) and the nearest of either side of a two-sided draw (the balls, the mouth); that rule is applied and
the result said as `drawnByThatRule`.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--px', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = json.load(open(a.still + '.record.json')); assert rec['head']['sha256'] == sha(a.glb), 'the still was drawn with another head file'
J, B = glbio.load(a.glb); M4 = lambda e: np.array(e, float).reshape(4, 4).T; put = lambda M, P: P @ M[:3, :3].T + M[:3, 3]
balls = rec['eyeballsInTheRoom']; W = M4(balls['eyeball_L']['hangsOnWorld']); shapes = dict(((rec.get('face') or {}).get('shapes') or {}), **(rec.get('eyeShapesThePageHadSetAtTheStill') or (rec.get('eyeballs') or {}).get('eyeShapesTheStillWasDrawnWith') or {})); LUM = np.array([0.2126, 0.7152, 0.0722])
draws = {}; two_sided = {}; check = {}; extra = {}; import io
for m in J['meshes']:
    pr = m['primitives'][0]; P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int); names = (m.get('extras') or {}).get('targetNames') or []
    for k, w in shapes.items():
        if k in names: P = P + w * glbio.acc(J, B, pr['targets'][names.index(k)]['POSITION']).astype(float)
    part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int) if '_PART' in pr['attributes'] else None
    if m['name'] in balls:
        Mb = M4(balls[m['name']]['world']); C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float) / 65535.0; lum_ = C[:, :3] @ LUM; pup = lum_ < 0.006; pup = pup if pup.any() else (lum_ <= lum_.min() + 1e-9); check[m['name']] = put(Mb, P[pup].mean(0)[None])[0]; P = put(Mb, P)
    else: P = put(W, P)
    if m['name'] == 'head':
        mat = J['materials'][pr['material']]; tex = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; bv = J['bufferViews'][J['images'][tex['source']]['bufferView']]
        extra = dict(rest=glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000, UV=glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(float), pic=np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')))
    draws[m['name']] = (P, T, part); two_sided[m['name']] = bool(J['materials'][pr['material']].get('doubleSided'))
cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px'] if isinstance(rec['px'], list) else rec['pxOfTheStill']
f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def ray(x, y): return f + r * ((x / Wp) * 2 - 1) * t * Wp / Hp + u * (1 - (y / Hp) * 2) * t
def project(p): d = p - cam; z = d @ f; return ((d @ r) / z / (t * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ u) / z / t) / 2 * Hp
im = np.asarray(Image.open(a.still).convert('RGB')).astype(int)
rep = dict(tool='pipeline/heads/donnie/tripo/held_px_trace.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), tier=rec['tier']), camera=rec['camera'], lookHeldOnM=rec.get('lookHeldOnM'), shapesLaid=shapes,
           check={k: dict(pupilsMiddlePutThroughTheCameraPx=[round(float(v), 1) for v in project(p)], stillsColourThere=[int(v) for v in im[int(project(p)[1]), int(project(p)[0])]]) for k, p in check.items()}, px=[])
for item in a.px.split(';'):
    x, y = [int(v) for v in item.split(',')]; d = ray(x + 0.5, y + 0.5); d /= np.linalg.norm(d); hits = []
    for name, (P, T, part) in draws.items():
        p0, p1, p2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-14; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0); s = cam - p0; uu = (s * h).sum(1) * inv; q = np.cross(s, e1); vv = (q @ d) * inv; tt = (e2 * q).sum(1) * inv
        for i in np.where(ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0))[0]:
            n = np.cross(e1[i], e2[i]); more = {}
            if name == 'head':
                uv = extra['UV'][T[i]].T @ np.array([1 - uu[i] - vv[i], uu[i], vv[i]]); ph, pw = extra['pic'].shape[:2]; more = dict(pointsAtRestMm=[[round(float(v), 1) for v in p] for p in extra['rest'][T[i]]], facesTheCamera=round(float(abs(n @ d) / np.linalg.norm(n)), 3), leansUpDeg=round(float(np.degrees(np.arcsin((n * (-1 if n @ d > 0 else 1))[1] / np.linalg.norm(n)))), 1), coloursOfTheHeadsOwnPictureThere=[int(v) for v in extra['pic'][min(int(uv[1] % 1 * ph), ph - 1), min(int(uv[0] % 1 * pw), pw - 1)]])
            hits.append(dict(**more, draw=name, triangleRow=int(i), points=[int(v) for v in T[i]], parts=None if part is None else [int(v) for v in part[T[i]]], faces='front' if n @ d < 0 else 'back', mmFromTheCamera=round(float(tt[i]) * 1000, 2), drawnOneSided=not two_sided[name]))
    hits.sort(key=lambda h_: h_['mmFromTheCamera'])
    for h_ in hits: h_['mmBehindTheNearest'] = round(h_['mmFromTheCamera'] - hits[0]['mmFromTheCamera'], 2)
    drawn = next((h_ for h_ in hits if h_['faces'] == 'front' or not h_['drawnOneSided']), None)
    rep['px'].append(dict(at=[x, y], colour=[int(v) for v in im[y, x]], drawnByThatRule=None if drawn is None else {k: drawn[k] for k in ('draw', 'triangleRow', 'points', 'parts', 'faces', 'mmFromTheCamera', 'pointsAtRestMm', 'facesTheCamera', 'leansUpDeg', 'coloursOfTheHeadsOwnPictureThere') if k in drawn}, behindIt=[{k: h_[k] for k in ('draw', 'triangleRow', 'parts', 'faces', 'mmBehindTheNearest')} for h_ in hits if h_ is not drawn][:6], trianglesOnTheRay=len(hits)))
    print([x, y], 'colour', [int(v) for v in im[y, x]], '| drawn by that rule:', None if drawn is None else (drawn['draw'], drawn['triangleRow'], 'parts', drawn['parts'], drawn['faces'], 'faces the camera', drawn.get('facesTheCamera'), 'leans up deg', drawn.get('leansUpDeg'), 'paint', drawn.get('coloursOfTheHeadsOwnPictureThere')), '| others on the ray:', [(h_['draw'], h_['triangleRow'], h_['faces'], h_['mmBehindTheNearest']) for h_ in hits if h_ is not drawn][:5])
print('check', json.dumps(rep['check']))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
