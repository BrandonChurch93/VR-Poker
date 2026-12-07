#!/usr/bin/env python3
"""chin_before_neck.py: does the body stand before the chin's skin, or nearer than 2 mm behind it, on the page? (reads only; numpy)

    python3 chin_before_neck.py --dump DIR/dump.film --glb HEAD.glb --poses widestSpeech,laughPeak,you+widestSpeech,you+laughPeak
        [--fovs 26.3,70] [--box -60,60,-145,-96] [--least 2.0] [--report r.json] [--into ROWFILE.json [--add]] [--map DIR]

WHY (the lead, B2103 (4)): at the page's widest speech and the laugh's widest face a sharp-edged patch of the neck's colour lies over the chin
under the lower lip. The row: 0 px in the chin's box where the body is drawn before the head's skin, and the head's outer skin there at
least 2 mm in front of the neck's front along the eye's line.

WHAT IT READS. neck_probe.mjs's dump of the page (every drawn draw's points as the page laid them at a pose, in the room, in mm) and the
head file. The camera is the dump's own place and aim (the seat, aimed at the head) with each angle of --fovs handed to it in turn
(26.3 and 70, the upright angle as setCamera takes it), the picture the dump's own size. Each px's middle is rastered as the page draws
(neck_count.py's raster; a one-sided draw only from its front).
THE CHIN'S BOX is in the head's frame at rest, mm: the triangles of the draw `head` whose middle at rest lies inside --box (x0,x1,y0,y1)
and that face forward at rest (normal's z over 0): the outer skin under the lower lip and on the chin, above the place where the head's
neck goes into the body's (at the look held on the player with the face at rest the body stands before no head triangle whose middle lies
above y -149.3). The pocket of the mouth lies in the box too where it faces forward; a px is the row's only when the nearest drawn
triangle of the draw `head` on it is in the box.
A PX IS COUNTED when the nearest drawn triangle of the draw `head` on it is in the chin's box, and
  (a) a draw that is not the head's is drawn first there (nearer the eye than that triangle), or
  (b) the head's skin is first and a triangle of a draw that is not the head's lies behind it by less than --least mm along the eye's line.
It says both counts by pose and angle, by which draw of the body, how far the body stands in front in mm, and the px box. Bar: 0 and 0.
On film the body's skin is its own draw (donnie_skin) and the count of it is written apart (countedOfTheBodysSkin); on rough the body is
one draw (donnie_body: skin and clothes) and no count of the skin alone can be made from the draws (None).
For each counted px it also says how far the head's skin there would have to come forward along the head's own z to stand --least mm in
front of the body along the eye's line: (least - gap) / (the eye's line . the head's forward), the head's forward in the room being the
turn that best lays the head file's points that no shape moves onto the dump's (its worst miss in mm is printed). That is a floor for a
mend that moves z only; it is not a mend.
--map DIR writes, for each pose and angle, a .npy of the counted px (1 = (a), 2 = (b)) for a mend's own reading. Nothing is drawn.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import raster
import glbedit


def camera(meta, fov):
    c = meta['camera']; W, H = meta['px']; place = np.array(c['placeM']) * 1000.0; aim = np.array(c['aimM']) * 1000.0
    f = aim - place; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
    def project(P):
        d = P - place; z = d @ f; return np.stack([((d @ r) / (z * t * W / H) * 0.5 + 0.5) * W, (0.5 - (d @ u) / (z * t) * 0.5) * H], 1), z
    def along(shape, x0, y0):                                    # mm along the eye's line for 1 mm of depth, at each px middle
        X, Y = np.meshgrid(np.arange(shape[1]) + x0 + 0.5, np.arange(shape[0]) + y0 + 0.5); xn = (X / W - 0.5) * 2 * t * W / H; yn = (0.5 - Y / H) * 2 * t; return np.sqrt(1 + xn * xn + yn * yn)
    return project, along, W, H, dict(place=place, f=f, r=r, u=u, t=t)


def read(dump, glb, poses, fovs, box, least, mapdir=''):
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); off = 0; tri = []; td = []; tr = []
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
    tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr); name = np.array([s['name'] for s in meta['sel']]); side = np.array([s['side'] for s in meta['sel']])[td]; ishead = np.array([s['head'] for s in meta['sel']])[td]
    J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); Pr = np.asarray(m['P'], float) * 1000; T = np.asarray(m['T'])
    Pr = Pr + np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * 1000
    mid = Pr[T].mean(1); nz = np.cross(Pr[T[:, 1]] - Pr[T[:, 0]], Pr[T[:, 2]] - Pr[T[:, 0]])[:, 2]
    inbox = (mid[:, 0] >= box[0]) & (mid[:, 0] <= box[1]) & (mid[:, 1] >= box[2]) & (mid[:, 1] <= box[3]) & (nz > 0)
    skin = name[td] == 'head'; chin = np.zeros(len(tri), bool); chin[skin] = inbox[tr[skin]]; ids = np.arange(len(tri)); out = []
    hd = next(i for i, x in enumerate(meta['sel']) if x['name'] == 'head'); h0 = sum(len(x['pointRows']) for x in meta['sel'][:hd]); rows = np.array(meta['sel'][hd]['pointRows']); Sh = np.asarray(m['S'], float); still = np.abs(Sh).max((0, 2))[rows] == 0   # points no shape moves
    for pose in poses:
        P = np.fromfile(os.path.join(dump, pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64)
        X = Pr[rows][still]; Y = P[h0:h0 + len(rows)][still]; Xc = X - X.mean(0); Yc = Y - Y.mean(0); U, _, Vt = np.linalg.svd(Xc.T @ Yc); D = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); R = (U @ D @ Vt).T   # the head's frame in the room at the pose
        hz = R[:, 2]; fit = float(np.abs(Xc @ R.T - Yc).max())
        for fov in fovs:
            project, along, W, H, _ = camera(meta, fov); px, z = project(P); A = px[tri]
            front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
            c = px[np.unique(tri[chin])]; x0 = max(0, int(np.floor(c[:, 0].min())) - 2); x1 = min(W, int(np.ceil(c[:, 0].max())) + 2); y0 = max(0, int(np.floor(c[:, 1].min())) - 2); y1 = min(H, int(np.ceil(c[:, 1].max())) + 2)
            row = dict(pose=pose, fovDeg=fov, headsForwardInTheRoom=[round(float(v), 4) for v in hz], headDegBelowLevel=round(float(np.degrees(np.arcsin(-hz[1]))), 2), fitOfTheHeadsFrameMm=round(fit, 3), pxOfTheChinsBoxSeen=0, bodyDrawnFirst=0, headsSkinFirstWithTheBodyLessThanLeastBehind=0, counted=0)
            if x1 > x0 and y1 > y0:
                roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0); k = along(shp, x0, y0)
                zh = np.full(shp, np.inf); ih = np.full(shp, -1); raster(px, z, tri[drawn & skin], ids[drawn & skin], roi, zh, ih)
                zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn & ~ishead], ids[drawn & ~ishead], roi, zb, ib)
                zo = np.full(shp, np.inf); io = np.full(shp, -1); raster(px, z, tri[drawn & ishead & ~skin], ids[drawn & ishead & ~skin], roi, zo, io)   # the head's other draws (teeth, gums, hair, balls)
                on = (ih >= 0) & chin[np.maximum(ih, 0)]; both = on & (ib >= 0); gap = np.where(both, (zb - zh) * k, np.inf)          # + : the head's skin in front
                C = _; X2, Y2 = np.meshgrid(np.arange(shp[1]) + x0 + 0.5, np.arange(shp[0]) + y0 + 0.5); ray = C['f'][None, None] + ((X2 / W - 0.5) * 2 * C['t'] * W / H)[..., None] * C['r'] + ((0.5 - Y2 / H) * 2 * C['t'])[..., None] * C['u']; ray /= np.linalg.norm(ray, axis=2)[..., None]
                cosz = -(ray @ hz)                                 # 1 mm forward along the head's z brings the skin this many mm nearer the eye along the eye's line
                a = both & (gap < 0) & (zb < zo); b = both & (gap >= 0) & (gap < least) & (zh < zo); cnt = a | b; seen = on & (zh < zo) & (zh < zb)
                q5 = lambda v: [round(float(x), 2) for x in np.percentile(v, [0, 25, 50, 75, 100])] if len(v) else None
                bx = lambda mk: [int(np.nonzero(mk)[1].min()) + x0, int(np.nonzero(mk)[0].min()) + y0, int(np.nonzero(mk)[1].max()) + x0 + 1, int(np.nonzero(mk)[0].max()) + y0 + 1] if mk.any() else None
                row.update(pxOfTheChinsBoxSeen=int(seen.sum()), bodyDrawnFirst=int(a.sum()), headsSkinFirstWithTheBodyLessThanLeastBehind=int(b.sum()), counted=int(cnt.sum()),
                           countedByDraw={str(name[d]): int((cnt & (td[np.maximum(ib, 0)] == d)).sum()) for d in np.unique(td[ib[cnt]])} if cnt.any() else {},
                           countedOfTheBodysSkin=int((cnt & (name[td[np.maximum(ib, 0)]] == 'donnie_skin')).sum()) if 'donnie_skin' in name else None,
                           ofTheBodysSkin=(lambda sk: dict(bodyDrawnFirst=int((a & sk).sum()), mmTheBodysSkinStandsInFrontQuartiles=q5(-gap[a & sk]), mmTheSkinWouldComeForwardAlongTheHeadsZToStandLeastInFrontQuartiles=q5(((least - gap) / np.maximum(cosz, 1e-6))[cnt & sk]), pxBox=bx(cnt & sk)))(name[td[np.maximum(ib, 0)]] == 'donnie_skin') if 'donnie_skin' in name else None,
                           mmTheBodyStandsInFrontQuartiles=q5(-gap[a]), mmTheHeadsSkinStandsInFrontWhereUnderLeastQuartiles=q5(gap[b]), pxBoxOfTheCounted=bx(cnt),
                           mmTheSkinWouldComeForwardAlongTheHeadsZToStandLeastInFrontQuartiles=q5(((least - gap) / np.maximum(cosz, 1e-6))[cnt]),
                           restMiddlesOfTheHeadsTrianglesBehindMm=(lambda mm: dict(x=[round(float(mm[:, 0].min()), 1), round(float(mm[:, 0].max()), 1)], y=[round(float(mm[:, 1].min()), 1), round(float(mm[:, 1].max()), 1)], z=[round(float(mm[:, 2].min()), 1), round(float(mm[:, 2].max()), 1)]))(mid[tr[ih[cnt]]]) if cnt.any() else None)
                if mapdir:
                    os.makedirs(mapdir, exist_ok=True); np.savez_compressed(os.path.join(mapdir, f'{pose}.{fov}.npz'), roi=np.array(roi), kind=a * 1 + b * 2, gap=gap, headTriangle=np.where(on, tr[np.maximum(ih, 0)], -1))
            out.append(row)
    return meta, out, int(inbox.sum())


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--dump', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--poses', required=True); ap.add_argument('--fovs', default='26.3,70')
    ap.add_argument('--box', default='-60,60,-145,-96'); ap.add_argument('--least', type=float, default=2.0); ap.add_argument('--report', default=''); ap.add_argument('--map', default=''); ap.add_argument('--into', default=''); ap.add_argument('--add', action='store_true'); a = ap.parse_args()
    for p in (a.dump, a.glb): assert '/references/' not in os.path.abspath(p)
    box = [float(v) for v in a.box.split(',')]; meta, rows, n = read(a.dump, a.glb, a.poses.split(','), [float(v) for v in a.fovs.split(',')], box, a.least, a.map)
    sha = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(); assert meta['head']['sha256'] == sha, 'the dump is not of this head file'
    rep = dict(tool='pipeline/heads/donnie/tripo/chin_before_neck.py', tier=meta['tier'], headSha256=sha, body=meta['body'], checkout=meta['checkout'], page=meta['page'], camera=dict(placeM=meta['camera']['placeM'], aimM=meta['camera']['aimM'], px=meta['px']),
               thePagesOwnLookAtFrame33Deg=meta['thePagesOwnLookAtFrame33Deg'], looksDeg=meta['looksDeg'], faces={p['name']: p.get('shapes') for p in meta['poses'] if isinstance(p, dict) and p.get('name') in a.poses.split(',')},
               chinsBoxAtRestMm=dict(x=box[:2], y=box[2:], facingForwardAtRest=True, trianglesOfTheDrawHead=n), leastMm=a.least, bar='0 counted px at every pose and angle', rows=rows, countedInAll=int(sum(r['counted'] for r in rows)))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
    if a.into:                                                   # the row's file: one reading a tier
        doc = json.load(open(a.into)) if os.path.exists(a.into) else {'is': "chin_before_neck.py's reading of each tier's head file on the page; shapes.test.mjs reads it (B2103 (4))", 'readings': {}}
        old = doc['readings'].get(meta['tier'])
        if a.add and old:                                        # rows of another dump of the same head file on the same checkout join the tier's reading
            assert old['headSha256'] == sha and old['checkout'] == meta['checkout'] and old['chinsBoxAtRestMm'] == rep['chinsBoxAtRestMm'] and old['leastMm'] == a.least, 'not the same head file, checkout, box or least'
            keep = [r for r in old['rows'] if (r['pose'], r['fovDeg']) not in {(x['pose'], x['fovDeg']) for x in rows}]; rep['rows'] = keep + rows; rep['looksDeg'] = {**old['looksDeg'], **meta['looksDeg']}; rep['faces'] = {**old.get('faces', {}), **rep['faces']}; rep['countedInAll'] = int(sum(r['counted'] for r in rep['rows']))
        doc['readings'][meta['tier']] = rep; json.dump(doc, open(a.into, 'w'), indent=1)
    for r in rows: print(json.dumps({k: v for k, v in r.items() if k != 'restMiddlesOfTheHeadsTrianglesBehindMm'}))
