# cell_frames.py: no picture opened, nothing drawn. As cell_seen.py, with no outline: at frames 400, 833 and 1500 (rough, seed 1987, the kept
# corners), each sleeve's triangles past the hem (v over 0.196) that face the eye, by the px of them that lie inside the still (2720 x 1530):
# how much is body and how much far piece, how one cell of the standing field (18 by 10) is seen, and how the body lies to the eye.
# What hides the sleeve in the still (the hand, the cards, the other arm) is not known to this tool: these are the sleeve's own px.
# Control: at frame 833 with cell_seen.py's outline laid on, the shares and cell sizes of cell_seen.py's print must come back.
import json, sys, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/tmp/wp/thr2'); import glb_tris
D = json.load(open('/tmp/wp/hemr/dump_rough.json')); GL = '/home/user/workspace/VR-Poker/public/models/hands/'; Wd, Ht = 2720, 1530
POLY = {'right_hand': '1500,1192;1678,1138;1716,1192;1756,1294;1850,1372;1915,1525;1588,1525;1585,1440;1545,1330', 'left_hand': '1168,808;1258,854;1186,1000;1045,1250;945,1250;945,1160;825,1145;1000,960'}
G = {k: glb_tris.read(GL + f)[0][k][0] for k, f in (('right_hand', 'right-hand.rough.glb'), ('left_hand', 'left-hand.rough.glb'))}
def read(frame, key, poly=None):
    J = json.load(open('/tmp/wp/thr2/op_rough%s/corners.json' % ('' if frame == 400 else '_%d' % frame)))['meshes']; g = G[key]; n = g['n']; R = np.array(J[key]['rows'])[:n]; s = (np.array(D[key]['part']['v']).round() == 1)[:n]; tri = g['idx'][s[g['idx']].all(1)]
    us = (R[:, 1] - 0.575) / 0.4; vs = (0.9791667 - R[:, 2]) / 0.6666667; xy = R[:, 3:5]; fac = R[:, 6]; P3 = R[:, 7:10]; eye = np.array(J[key]['eye'])
    pm = np.ones((Ht, Wd), bool)
    if poly: im = Image.new('L', (Wd, Ht), 0); ImageDraw.Draw(im).polygon([tuple(float(v) for v in q.split(',')) for q in poly.split(';')], fill=1); pm = np.asarray(im).astype(bool)
    Js, w, far, vlo, vhi = [], [], [], [], []
    for t in tri:
        if vs[t].min() < 0.1955 or fac[t].mean() <= 0: continue
        du = us[t[1:]] - us[t[0]]; dv = vs[t[1:]] - vs[t[0]]; M = np.stack([du, dv], 1)
        if abs(np.linalg.det(M)) < 1e-12 or np.abs(du).max() > 0.5: continue
        Jm = np.linalg.solve(M, xy[t[1:]] - xy[t[0]]).T; x0, y0 = np.floor(xy[t].min(0)).astype(int) - 1; x1, y1 = np.ceil(xy[t].max(0)).astype(int) + 1; x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, Wd), min(y1, Ht)
        if x1 <= x0 or y1 <= y0: continue
        tm = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(tm).polygon([(float(a - x0), float(b - y0)) for a, b in xy[t]], fill=1); px = int((np.asarray(tm).astype(bool) & pm[y0:y1, x0:x1]).sum())
        if px == 0: continue
        Js.append(Jm); w.append(px); far.append(np.ptp(vs[t]) > 0.2); vlo.append(vs[t].min()); vhi.append(vs[t].max())
    Js = np.array(Js); w = np.array(w, float); far = np.array(far); vlo = np.array(vlo); vhi = np.array(vhi); out = {}
    for nm, m in (('all', np.ones(len(w), bool)), ('body', ~far), ('far', far)):
        if not m.any(): out[nm] = None; continue
        wm = lambda x: float(np.sum(w[m] * x[m]) / np.sum(w[m])); lu = np.linalg.norm(Js[:, :, 0], axis=1); lv = np.linalg.norm(Js[:, :, 1], axis=1)
        out[nm] = dict(px=float(w[m].sum()), share=float(w[m].sum() / w.sum()), v0=float(vlo[m].min()), v1=float(vhi[m].max()), cu=wm(lu) / 18, cv=wm(lv) / 10, tri=int(m.sum()))
    vr = vs.round(3); hem0 = P3[s & (vr == 0.196)].mean(0); dist = np.linalg.norm(P3 - hem0, axis=1); b = s & (dist < 0.222) & (vr >= 0.196); r0 = P3[b & (vr == 0.196)].mean(0); r1 = P3[b & (vr == 0.943)].mean(0); ax = (r1 - r0) / np.linalg.norm(r1 - r0); cc = (r0 + r1) / 2; wy = (cc - eye) / np.linalg.norm(cc - eye)
    out['ang'] = float(np.degrees(np.arccos(abs(ax @ wy)))); out['dist'] = float(1000 * np.linalg.norm(cc - eye)); return out
fmt = lambda o: 'none' if o is None else '%.2f of the px (%d px, %d triangles), v %.3f to %.3f, one cell %.0f px round by %.0f along (%.1f)' % (o['share'], o['px'], o['tri'], o['v0'], o['v1'], o['cu'], o['cv'], o['cv'] / o['cu'])
print('control, frame 833 with the fold tool\'s outline laid on (cell_seen.py: right all body, one cell 36 by 88; left body 0.27, 28 by 37, far piece 0.73, 39 by 62):')
for key in ('right_hand', 'left_hand'):
    o = read(833, key, POLY[key]); print('   %-10s body: %s | far piece: %s' % (key, fmt(o['body']), fmt(o['far'])))
print('\nno outline: the sleeve\'s own px inside the still, by frame:')
for frame in (400, 833, 1500):
    for key in ('right_hand', 'left_hand'):
        o = read(frame, key); print('   frame %4d %-10s the body\'s axis meets the eye\'s way at %.1f degrees, %.0f mm off | body: %s | far piece: %s | all: one cell %.0f by %.0f (%.1f)' % (frame, key, o['ang'], o['dist'], fmt(o['body']), fmt(o['far']), o['all']['cu'], o['all']['cv'], o['all']['cv'] / o['all']['cu']))
