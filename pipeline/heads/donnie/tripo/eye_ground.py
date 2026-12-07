"""The ground under the eyes' turn (the lead, B1988 (3)): straight from the front, flat, where each iris's middle lies across its eye's
opening (0 at the nose corner, 1 at the outer corner) in Brandon's file and in a head file at rest, and where the two eyes' axes meet.

His file (only read, never in git) carries no ball: his eye is paint on his skin's surface (kind 5 of donnie.kinds.tri.npz). So for him:
  opening      the reach of his painted eye from side to side, per eye (the nose corner is the point nearest the face's middle)
  iris         the middle of his dark disc by its edge, as eyes_from_his.py read it from his picture and wrote into the tier's json
               (eyesFromHis.eyes.<ball>.hisDiscsMiddleByItsEdgeMm); the dark px's own middle is printed beside it
  facing       his painted surface's own facing at the disc: the normal of the plane that lies nearest his eye's points within --disc-mm
               of the disc's middle. This is NOT a ball's axis; it is printed because nothing else in his file says where the eye faces.
A head file:
  opening      where the ball shows from the front at rest, from side to side, per eye (the readers' own rule: the ball is seen where
               the skin does not stand 0.1 mm or more in front of it)
  iris         the ball's forward (the middle of the pupil's points, pupil_mark.py's rule) seen from the front
  axis         the line from the ball's middle through that forward
Where two axes meet: the place on the two lines, seen from above (x and z), where they cross; + mm is in front of the balls' middles,
- mm is behind them (the lines part going forward). The angle between them is printed too.
White on each side of the iris (the lead, B2009 (2)): on the rows within --band-mm of the disc's middle, the width of the eye's white
from the nose end of the opening to the disc, and from the disc to the outer end (the middle over those rows). His file: his painted eye's
reach on the row and his disc by its edge (a circle of eyes_from_his.py's radius). A head file: where the ball is seen, and its disc (the
ball's places more than 0.3 mm proud of a plain ball of the white's radius) where it is seen.
What it does not say: how the eye looks, or where the page's look puts the balls.

  python3 eye_ground.py --his HIS.glb --place cut.json --kinds donnie.kinds.tri.npz --heads NAME=a.glb,NAME2=b.glb --json donnie-head.rough.json --out eye_ground.json
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import his_surface, glbedit, eye_rows as er
from lid_clear import raster
ap = argparse.ArgumentParser()
for k in ('his', 'place', 'kinds', 'heads', 'json', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--disc-mm', type=float, default=5.0); ap.add_argument('--band-mm', type=float, default=1.0); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722])
def meet(c1, f1, c2, f2):
    """two lines seen from above (x, z): where they cross, as mm in front of the middles' mean z; and the angle between them"""
    A = np.array([[f1[0], -f2[0]], [f1[2], -f2[2]]]); ang = float(np.degrees(np.arccos(np.clip((f1[[0, 2]] @ f2[[0, 2]]) / np.linalg.norm(f1[[0, 2]]) / np.linalg.norm(f2[[0, 2]]), -1, 1))))
    if abs(np.linalg.det(A)) < 1e-9: return dict(theyMeet=False, angleBetweenDeg=round(ang, 2), says='the axes run side by side and meet nowhere')
    t, s = np.linalg.solve(A, np.array([c2[0] - c1[0], c2[2] - c1[2]])); p = c1 + t * f1; d = float(p[2] - 0.5 * (c1[2] + c2[2]))
    return dict(theyMeet=True, mmInFrontOfTheBallsMiddles=round(d, 1), xMmFromTheFacesMiddle=round(float(p[0]), 1), angleBetweenDeg=round(ang, 2), says='in front: the eyes are set on that place' if d > 0 else 'behind the head: the axes part going forward')
out = dict(tool='pipeline/heads/donnie/tripo/eye_ground.py', view='straight from the front, flat (no camera of the page, no look laid)', acrossTheOpening='0 at the nose corner, 1 at the outer corner', hisFile={}, heads={})
Pm, T, how = his_surface.placed(a.his, a.place); kind = np.load(a.kinds)['kind']; Te = T[kind == 5]; tj = json.load(open(a.json))['eyesFromHis']['eyes']; hc = {}; hf = {}
out['hisFile'] = dict(file=os.path.basename(a.his), sha256=sha(a.his), kindsSha256=sha(a.kinds), discFrom=os.path.basename(a.json) + ' eyesFromHis (eyes_from_his.py)', eyes={})
for ball, sg in (('eyeball_R', -1.0), ('eyeball_L', 1.0)):
    tri = Te[(Pm[Te[:, 0], 0] * sg > 0)]; X = Pm[np.unique(tri)]; nose = float(np.abs(X[:, 0]).min()); outer = float(np.abs(X[:, 0]).max()); e = tj[ball]; mx = abs(e['hisDiscsMiddleByItsEdgeMm'][0]); dx = abs(e['hisDarkDiscsMiddleMm'][0])
    near = X[np.hypot(X[:, 0] - e['hisDiscsMiddleByItsEdgeMm'][0], X[:, 1] - e['hisDiscsMiddleByItsEdgeMm'][1]) < a.disc_mm]; c = near.mean(0); n = np.linalg.svd(near - c)[2][2]; n = n if n[2] > 0 else -n; hc[ball] = c; hf[ball] = n
    my = e['hisDiscsMiddleByItsEdgeMm'][1]; rd = e['hisIrisEdgeMmFromThatMiddle']; lo = []; hi = []
    for yy in np.arange(my - a.band_mm, my + a.band_mm + 1e-9, 0.1):   # his painted eye's reach on each row of the band, by its triangles' edges
        xs = []
        for t3 in Pm[tri]:
            for i in range(3):
                p0, p1 = t3[i], t3[(i + 1) % 3]
                if (p0[1] - yy) * (p1[1] - yy) < 0: xs.append(abs(p0[0] + (p1[0] - p0[0]) * (yy - p0[1]) / (p1[1] - p0[1])))
        if xs: h = np.sqrt(max(rd * rd - (yy - my) ** 2, 0.0)); lo.append((mx - h) - min(xs)); hi.append(max(xs) - (mx + h))
    hw = dict(rowsWithinMmOfTheDiscsMiddle=a.band_mm, noseSideMm=round(float(np.median(lo)), 2), outerSideMm=round(float(np.median(hi)), 2), discWideMm=round(2 * rd, 2), noseSideOfTheTwo=round(float(np.median(lo) / (np.median(lo) + np.median(hi))), 3))
    out['hisFile']['eyes'][ball] = dict(whiteOnEachSideOfTheIris=hw, openingMmFromTheFacesMiddle=[round(nose, 2), round(outer, 2)], openingWideMm=round(outer - nose, 2), discsMiddleByItsEdgeMmFromTheFacesMiddle=round(mx, 2), irisAcrossTheOpening=round((mx - nose) / (outer - nose), 3),
                                        byTheDarkPxOwnMiddle=round((dx - nose) / (outer - nose), 3), paintedSurfacesFacingAtTheDisc=dict(pointsRead=int(len(near)), towardTheOuterSideDeg=round(float(np.degrees(np.arctan2(n[0] * sg, n[2]))), 2), upDeg=round(float(np.degrees(np.arcsin(n[1]))), 2)))
out['hisFile']['thePaintedSurfacesFacingsMeet'] = meet(hc['eyeball_R'], hf['eyeball_R'], hc['eyeball_L'], hf['eyeball_L'])
for item in a.heads.split(','):
    name, glb = item.split('='); J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); M = er.load(glb); head = M['head']; I = head['I']; step = 0.0001
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(head['P']), int); skin = I[(part[I] == 0).all(1)]; row = dict(file=os.path.basename(glb), sha256=sha(glb), eyes={}); cs = {}; fs = {}
    for ball, sg in (('eyeball_R', -1.0), ('eyeball_L', 1.0)):
        nd = next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == ball); c = np.array(nd.get('translation') or [0, 0, 0], np.float64); b = M[ball]; e = er.eye(M, ball[-1], step, whole=True); x0, x1, y0, y1 = e['box']
        bm = glbedit.read(J, B, ball); col = np.asarray(bm['C'], float); col = col / (65535.0 if col.max() > 255 else 255.0 if col.max() > 1 else 1.0); pup = (col[:, :3] @ LUM) < 0.006; f = (b['P'][pup] - c).mean(0); f /= np.linalg.norm(f); r = float(np.median(np.linalg.norm(b['P'][pup] - c, axis=1)))
        ze = er.zbuffer(b['P'], b['I'], x0, x1, y0, y1, step); zh, tid = raster(head['P'], skin, x0, x1, y0, y1, step); vis = (ze > -1e8) & (ze >= zh - 1e-4); cols = np.where(vis.sum(0) >= 3)[0]; xa = x0 + (cols.min() + 0.5) * step; xb = x0 + (cols.max() + 0.5) * step
        mid_x = 0.0; nose = min(abs(xa - mid_x), abs(xb - mid_x)) * 1000; outer = max(abs(xa - mid_x), abs(xb - mid_x)) * 1000; ix = abs(c[0] + f[0] * r) * 1000; cs[ball] = c * 1000; fs[ball] = f
        ny, nx = vis.shape; X, Y = np.meshgrid(x0 + (np.arange(nx) + 0.5) * step, y0 + (np.arange(ny) + 0.5) * step); rwh = float(np.linalg.norm(b['P'] - c, axis=1).min()); r2 = rwh ** 2 - (X - c[0]) ** 2 - (Y - c[1]) ** 2
        disc = vis & (ze > c[2] + np.sqrt(np.maximum(r2, 0)) + 0.0003) & (r2 > 0); py = c[1] + f[1] * r; lo = []; hi = []; dw = []   # the disc: the ball's places more than 0.3 mm proud of a plain ball of the white's radius
        for j in np.where(np.abs(Y[:, 0] - py) <= a.band_mm / 1000.0)[0]:
            v = np.where(vis[j])[0]; dd = np.where(disc[j])[0]
            if len(v) and len(dd):
                xs = np.abs(X[j, v]) * 1000; xd = np.abs(X[j, dd]) * 1000; lo.append(xd.min() - xs.min()); hi.append(xs.max() - xd.max()); dw.append(xd.max() - xd.min() + step * 1000)
        ww = dict(rowsWithinMmOfThePupilsMiddle=a.band_mm, noseSideMm=round(float(np.median(lo)), 2), outerSideMm=round(float(np.median(hi)), 2), discWideMm=round(float(np.median(dw)), 2), noseSideOfTheTwo=round(float(np.median(lo) / (np.median(lo) + np.median(hi))), 3))
        row['eyes'][ball] = dict(whiteOnEachSideOfTheIris=ww, openingMmFromTheFacesMiddle=[round(nose, 2), round(outer, 2)], openingWideMm=round(outer - nose, 2), pupilsMiddleMmFromTheFacesMiddle=round(ix, 2), ballsMiddleMmFromTheFacesMiddle=round(abs(c[0]) * 1000, 2),
                                 irisAcrossTheOpening=round((ix - nose) / (outer - nose), 3), ballsMiddleAcrossTheOpening=round((abs(c[0]) * 1000 - nose) / (outer - nose), 3), axis=dict(towardTheOuterSideDeg=round(float(np.degrees(np.arctan2(f[0] * sg, f[2]))), 2), upDeg=round(float(np.degrees(np.arcsin(f[1]))), 2)))
    row['theAxesMeet'] = meet(cs['eyeball_R'], fs['eyeball_R'], cs['eyeball_L'], fs['eyeball_L']); out['heads'][name] = row
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps(out, indent=1))
