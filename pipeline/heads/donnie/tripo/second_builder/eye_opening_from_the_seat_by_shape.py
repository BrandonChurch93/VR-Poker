#!/usr/bin/env python3
"""eye_opening_from_the_seat_by_shape.py: a PRINT (a reader, it writes no head file): how much of each ball shows through the lids
along the seat's own line of sight, on one or more head files, at the face and the eye shapes a still's record holds, and how that
changes when ONE shape of the mix is left out (which shape narrows which eye on which file).

    python3 -B eye_opening_from_the_seat_by_shape.py --record STILL.png.record.json --glb NAME=a.glb --glb NAME2=b.glb --out P.json [--step-mm 0.2]

From the record: the camera's place, the head's place in the room (hangsOn's world), each ball's turn, the face's shapes and the eye
shapes the page had set. For each ball: the view is flat (no perspective) along the line from the ball's middle to the camera, u to the
picture's right, v up; the ball (turned by the record's turn about its own node) is seen at a place of the grid when the skin (the
draw 'head', posed) does not stand 0.1 mm or more in front of it (eye_rows.py's own rule and its own z-buffer).
It prints for each eye and file: the seen area (mm2), how wide (columns with 3 or more seen places), the tallest column, the height on
the middle column with its top and bottom (mm from the ball's middle), the area above and under the middle row and on the picture's
left and right of the middle column, and every 2 mm a column's top, bottom and seen height; then the same area with each shape of the mix left out in turn, and with the eye shapes left out.
What it does not say: px of any still, the light, the paint, how the eye looks. A flat view of a file is not the page's picture.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbedit, eye_rows as er

ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--glb', action='append', required=True); ap.add_argument('--out', required=True); ap.add_argument('--step-mm', type=float, default=0.2); a = ap.parse_args()
R = json.load(open(a.record)); step = a.step_mm / 1000.0
cam = np.array(R['camera']['placeM'], float); face = dict(R['face']['shapes']); eyes = dict(R['eyeShapesThePageHadSetAtTheStill'])


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def load(path):
    J, B = glbedit.load(path); out = {}
    for n in J['nodes']:
        if 'mesh' not in n: continue
        name = J['meshes'][n['mesh']]['name']
        if name not in ('head', 'eyeball_L', 'eyeball_R'): continue
        m = glbedit.read(J, B, name)
        out[name] = dict(P=np.asarray(m['P'], np.float64), I=np.asarray(m['T']).reshape(-1, 3).astype(int), S=np.asarray(m['S'], np.float64) if name == 'head' else None, names=list(m.get('names') or []), at=np.array(n.get('translation') or [0, 0, 0], float))
    return out


def seen(M, ball, w):
    e = M[ball]; rec = R['eyeballsInTheRoom'][ball]; H = np.array(rec['hangsOnWorld'], float).reshape(4, 4).T; Rh = H[:3, :3]; Th = H[:3, 3]
    c = Rh.T @ (cam - Th); mid = e['at']; d = c - mid; d /= np.linalg.norm(d); u = np.cross([0, 1, 0], d); u /= np.linalg.norm(u); v = np.cross(d, u); Bm = np.stack([u, v, d])
    Pe = (e['P'] @ quat(rec['turn']).T) @ Bm.T; rad = np.linalg.norm(e['P'], axis=1).max(); x0, x1, y0, y1 = -rad * 1.4, rad * 1.4, -rad * 1.1, rad * 1.1
    ze = er.zbuffer(Pe, e['I'], x0, x1, y0, y1, step); Q = (er.posed(M['head'], w) - mid) @ Bm.T; zh = er.zbuffer(Q, M['head']['I'], x0, x1, y0, y1, step)
    vis = (ze > -1e8) & (ze >= zh - 1e-4); ny, nx = vis.shape; xs = x0 + (np.arange(nx) + 0.5) * step; ys = y0 + (np.arange(ny) + 0.5) * step; ci = int(np.argmin(np.abs(xs))); ri = int(np.argmin(np.abs(ys)))
    col = vis.sum(0); cm = vis[:, ci]; mm2 = (step * 1000) ** 2; cols = {}
    for mm in range(-16, 17, 2):
        k = int(np.argmin(np.abs(xs - mm / 1000.0))); c = vis[:, k]; cols['%+d' % mm] = [round(float(ys[c].max()) * 1000, 1), round(float(ys[c].min()) * 1000, 1), round(float(c.sum()) * step * 1000, 1)] if c.any() else None
    return dict(columnsEvery2MmRightOfTheMiddleTopBottomSeenMm=cols, areaMm2=round(float(vis.sum()) * mm2, 2), wideMm=round(float((col >= 3).sum()) * step * 1000, 1), tallestColumnMm=round(float(col.max()) * step * 1000, 1),
                tallestColumnAtMmRightOfTheMiddle=round(float(xs[int(col.argmax())]) * 1000, 1), middleColumnMm=round(float(cm.sum()) * step * 1000, 1),
                middleColumnTopMm=round(float(ys[cm].max()) * 1000, 1) if cm.any() else None, middleColumnBottomMm=round(float(ys[cm].min()) * 1000, 1) if cm.any() else None,
                areaAboveTheMiddleRowMm2=round(float(vis[ri:].sum()) * mm2, 2), areaUnderTheMiddleRowMm2=round(float(vis[:ri].sum()) * mm2, 2),
                areaPicturesLeftOfTheMiddleColumnMm2=round(float(vis[:, :ci].sum()) * mm2, 2), areaPicturesRightOfTheMiddleColumnMm2=round(float(vis[:, ci:].sum()) * mm2, 2))


out = dict(tool='pipeline/heads/donnie/tripo/second_builder/eye_opening_from_the_seat_by_shape.py', toolSha256=hashlib.sha256(open(os.path.abspath(__file__), 'rb').read()).hexdigest(),
           record=dict(file=os.path.basename(a.record), sha256=hashlib.sha256(open(a.record, 'rb').read()).hexdigest(), face=R['face'].get('name'), cameraPlaceM=R['camera']['placeM']),
           view='flat, along the line from each ball\'s middle to the camera; u to the picture\'s right, v up; grid step %.2f mm; the ball seen where the skin does not stand 0.1 mm or more in front' % a.step_mm,
           whichEye='eyeball_R is the eye at the picture\'s left from this seat, eyeball_L the one at its right (by the record\'s places in the room)', faceShapes=face, eyeShapes=eyes, files={})
for g in a.glb:
    name, path = g.split('=', 1); M = load(path); full = dict(face); full.update(eyes); F = dict(file=os.path.basename(path), sha256=hashlib.sha256(open(path, 'rb').read()).hexdigest(), headPoints=int(len(M['head']['P'])), shapesOfTheMixTheFileDoesNotHold=sorted(k for k in full if k not in M['head']['names']), eyes={})
    for ball in ('eyeball_R', 'eyeball_L'):
        E = dict(atRestNoShape=seen(M, ball, {}), eyeShapesAlone=seen(M, ball, eyes), theWholeMix=seen(M, ball, full)); base = E['theWholeMix']['areaMm2']; lo = {}
        for k in sorted(full):
            if not full[k]: continue
            w = dict(full); w[k] = 0; s = seen(M, ball, w); lo[k] = dict(areaMm2=s['areaMm2'], changeMm2=round(s['areaMm2'] - base, 2), middleColumnTopMm=s['middleColumnTopMm'], middleColumnBottomMm=s['middleColumnBottomMm'])
        w = dict(face); s = seen(M, ball, w); lo['allEyeShapes'] = dict(areaMm2=s['areaMm2'], changeMm2=round(s['areaMm2'] - base, 2), middleColumnTopMm=s['middleColumnTopMm'], middleColumnBottomMm=s['middleColumnBottomMm'])
        E['withOneShapeLeftOut'] = lo; F['eyes'][ball] = E
        m = E['theWholeMix']; print(name, ball, 'rest %.1f mm2, whole mix %.1f mm2, wide %.1f, tallest %.1f, middle column %.1f (top %s, bottom %s); left out, change over 1 mm2:' % (E['atRestNoShape']['areaMm2'], m['areaMm2'], m['wideMm'], m['tallestColumnMm'], m['middleColumnMm'], m['middleColumnTopMm'], m['middleColumnBottomMm']), ', '.join('%s %+.1f' % (k, v['changeMm2']) for k, v in lo.items() if abs(v['changeMm2']) > 1))
    out['files'][name] = F
json.dump(out, open(a.out, 'w'), indent=1); print(a.out)
