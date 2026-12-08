#!/usr/bin/env python3
"""tool_px_trace.py: a READER. Which triangle and which texels a px of one of the hair's builder's stills shows (his tool
game_three_views.mjs), on a rough head file; and what stands there (numpy, PIL). For rows C and SP at point 1457 (B2129 (4)). It changes
nothing and judges nothing.

    python3 tool_px_trace.py --still NAME.rough.x1.rest.toPlayer.png --glb HEAD.glb --px "x,y;x,y" [--points 1457] [--out r.json]

How the head is placed: his record gives the head's forward in the room, the head's centre in the room and in the head file, the
camera's place, aim and upright angle and the still's size. The head's up is taken as the room's up laid square to that forward (no
roll); that is this reader's own and is CHECKED: each ball's pupil's middle is put through the camera, and the darkest px of the still
within 6 px of it is said with how far off it stands (the eyes' turn and shapes are not laid, so the pupil may stand a few px off; the px
read here are skin by the ear). A placing that is off by more than that shows as no near-black px near either pupil.
Per px: its colour; the head's triangle its ray meets first from the front (row, points, _PART of each, each point's weight there, and
whether a point named with --points is one of them and with what weight); the place on the picture (texel x, y); the paint there; the
normal the page draws there (the stored normals mixed by weight, the frame of bake_normal.py and the normal picture's texel, as
normal_rebase.py reads it) in the head's frame; the row's own flat normal; the angle between the two; how squarely the drawn normal and
the flat normal face the camera; and each of them against the room's up (1 = facing up, -1 = facing down).
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbio, bake_normal as bn
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--px', required=True); ap.add_argument('--points', default=''); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = json.load(open(a.still + '.record.json')); assert rec['head']['sha256'] == sha(a.glb), 'the still was drawn with another head file'
J, B = glbio.load(a.glb); root = next(n for n in J['nodes'] if n.get('children')); step = np.array(root.get('translation', [0, 0, 0]), float)
f = bn.unit(np.array(rec['asDrawn']['headsForwardInTheRoom'], float)); x = bn.unit(np.cross([0, 1.0, 0], f)); y = np.cross(f, x); Rm = np.stack([x, y, f], axis=1); c_room = np.array(rec['asDrawn']['centreInTheRoomM'], float); c_file = np.array(rec['centreInTheHeadFileM'], float)
room = lambda P: (P - c_file) @ Rm.T + c_room   # his record's centre in the head file is in the draws' own frame (the root's step is not in it: his headStepM + pivotInTheParentM say so)
cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['format']
cf = bn.unit(aim - cam); cr = bn.unit(np.cross(cf, [0, 1.0, 0])); cu = np.cross(cr, cf); t = np.tan(np.radians(fov) / 2)
def project(p): d = p - cam; z = d @ cf; return ((d @ cr) / z / (t * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ cu) / z / t) / 2 * Hp
im = np.asarray(Image.open(a.still).convert('RGB')).astype(int); LUM = np.array([0.2126, 0.7152, 0.0722]); check = {}
for n in J['nodes']:
    if n.get('name') in ('eyeball_L', 'eyeball_R'):
        pr = J['meshes'][n['mesh']]['primitives'][0]; P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float) / 65535.0; pup = (C[:, :3] @ LUM) < 0.006
        q = project(room(P[pup].mean(0)[None] + np.array(n.get('translation', [0, 0, 0]), float))[0]); check[n['name']] = dict(pupilsMiddlePutThroughTheCameraPx=[round(float(v), 1) for v in q], darkestWithin6Px=(lambda sub, qx, qy: (lambda j: dict(lum=round(float((sub @ LUM).min()), 1), pxOff=[int(j[1]) - 6, int(j[0]) - 6]))(np.unravel_index((sub @ LUM).argmin(), sub.shape[:2])))(im[int(q[1]) - 6:int(q[1]) + 7, int(q[0]) - 6:int(q[0]) + 7], q[0], q[1]))
R = bn.skin_of(a.glb, a.material); P, N, UV, T = R['P'], R['N'], R['UV'], R['T']; part = R.get('part', np.zeros(len(P), int)); Pw = room(P); named = [int(v) for v in a.points.split(',') if v]
ji = J['images'][R['image']]; bv = J['bufferViews'][ji['bufferView']]; pic8 = np.asarray(Image.open(io.BytesIO(bytes(R['B'][bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')); h, w = pic8.shape[:2]
mat = next(m for m in J['materials'] if m['name'] == a.material); ci = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; cb = J['bufferViews'][ci['bufferView']]; col = np.asarray(Image.open(io.BytesIO(bytes(R['B'][cb.get('byteOffset', 0):cb.get('byteOffset', 0) + cb['byteLength']]))).convert('RGB')); ch, cw = col.shape[:2]
p0, p1, p2 = Pw[T[:, 0]], Pw[T[:, 1]], Pw[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; fn = np.cross(e1, e2)
rep = dict(tool='pipeline/heads/donnie/tripo/tool_px_trace.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), camera=rec['camera'], headsForwardInTheRoom=rec['asDrawn']['headsForwardInTheRoom'], check=check, namedPoints=named, px=[])
for item in a.px.split(';'):
    X, Y = [int(v) for v in item.split(',')]; d = bn.unit(cf + cr * (((X + 0.5) / Wp) * 2 - 1) * t * Wp / Hp + cu * (1 - ((Y + 0.5) / Hp) * 2) * t)
    hh = np.cross(d, e2); det = (e1 * hh).sum(1); ok = np.abs(det) > 1e-14; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0); s = cam - p0; uu = (s * hh).sum(1) * inv; q = np.cross(s, e1); vv = (q @ d) * inv; tt = (e2 * q).sum(1) * inv
    hit = np.where(ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0) & ((fn @ d) < 0))[0]; o = dict(at=[X, Y], colour=[int(v) for v in im[Y, X]], lum=round(float(im[Y, X] @ LUM), 1))
    if len(hit):
        i = hit[np.argmin(tt[hit])]; wts = np.array([1 - uu[i] - vv[i], uu[i], vv[i]]); uv = UV[T[i]].T @ wts; tx, ty = min(int(uv[0] % 1 * w), w - 1), min(int(uv[1] % 1 * h), h - 1)
        No = bn.unit((N[T[i]] * wts[:, None]).sum(0)); el1 = P[T[i, 1]] - P[T[i, 0]]; el2 = P[T[i, 2]] - P[T[i, 0]]; d1 = UV[T[i, 1]] - UV[T[i, 0]]; d2 = UV[T[i, 2]] - UV[T[i, 0]]
        Tr, Br = bn.frame(el1[None], el2[None], d1[None], d2[None], No[None]); drawn = bn.shaded(Tr, Br, No[None], pic8[ty, tx][None] / 255.0, R['scale'], False)[0]; flat = bn.unit(np.cross(el1, el2)); dw = Rm @ drawn; fw = Rm @ flat; sw = Rm @ No
        o.update(triangleRow=int(i), points=[int(v) for v in T[i]], parts=[int(v) for v in part[T[i]]], weights=[round(float(v), 3) for v in wts], namedPointsWeight={str(p): round(float(wts[list(T[i]).index(p)]), 3) for p in named if p in T[i]}, othersNearerOnTheRay=int((tt[hit] < tt[i]).sum()), texel=[tx, ty], paint=[int(v) for v in col[min(int(uv[1] % 1 * ch), ch - 1), min(int(uv[0] % 1 * cw), cw - 1)]], normalPicturesTexel=[int(v) for v in pic8[ty, tx]],
                 drawnNormalInTheHeadsFrame=[round(float(v), 3) for v in drawn], storedMixedInTheHeadsFrame=[round(float(v), 3) for v in No], rowsFlatNormalInTheHeadsFrame=[round(float(v), 3) for v in flat], drawnAgainstFlatDeg=round(float(np.degrees(np.arccos(np.clip(drawn @ flat, -1, 1)))), 1), drawnAgainstStoredDeg=round(float(np.degrees(np.arccos(np.clip(drawn @ No, -1, 1)))), 1),
                 facesTheCamera=dict(drawn=round(float(-(dw @ d)), 3), flat=round(float(-(fw @ d)), 3), stored=round(float(-(sw @ d)), 3)), againstTheRoomsUp=dict(drawn=round(float(dw[1]), 3), flat=round(float(fw[1]), 3), stored=round(float(sw[1]), 3)))
    rep['px'].append(o); print(json.dumps(o))
print('check', json.dumps(check))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
