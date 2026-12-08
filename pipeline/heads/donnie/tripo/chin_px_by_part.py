#!/usr/bin/env python3
"""chin_px_by_part.py: whose are the px of the row "the body is drawn before no px of the chin's skin" (chin_before_neck.py, B2103 (4))? (reads only; numpy)

    python3 chin_px_by_part.py --tier rough --dump DIR/dump.rough --glb donnie-head.rough.glb [--film-dump DIR/dump.film] [--lay TRIAL.glb]
        [--face 'NAME={"viseme_aa":1}' ...] [--line public/faces/A6.79.json --frames 171,...] [--fovs 26.3] [--out r.json]

WHY (the lead, B3485 (2)): print whose px they are by parts on both tiers before any trial.
WHAT IT READS: the same dump of the page and the same count as chin_before_neck.py (its camera, its raster, its chin's box -60,60,-145,-96 facing
forward at rest, its least 2 mm); the count of each pose of the dump is printed beside chin_before_neck.py's own as a check (they must be equal).
BY PARTS, for the counted px of each pose and angle:
  theBodys        : by the draw of the body that is first on the px. On rough the body is one draw (donnie_body); with --film-dump each px's
                    point on the rough body (the px's ray at the body's depth, in the room) is named by the film body's draw whose triangle
                    middle or corner lies nearest in the room at the same pose of the film dump (the distance's quartiles are printed).
  theHeads        : by the height at rest of the head's triangle on the px (bands of 10 mm from -145 to -95) and by side (x under 0 or not),
                    and how far those triangles go down in the head's frame at the pose's face, by shape (median mm of weight x the shape's y).
THE HEAD LAID HERE (no browser): the points of the draw `head` that no shape moves give the head's frame in the room at a pose (the turn and
the shift that lay the file's rest on the dump); the draw's points are then laid as rest + sum(weight x shape) through that frame. The most a
point laid so misses the dump's own point at the dump's own face is printed (mm) with the count of that lay beside the dump's count.
--line FACES.json --frames N,... lays a spoken line's own frames (each curve's byte at the frame over 255) as faces named `line ID frame N`.
--face NAME=JSON lays another face at each look of the dump (the look and the body as dumped, the head's other draws as dumped at the look's
widest speech) and counts it the same way; --lay TRIAL.glb lays a trial head file's draw `head` (same triangles) instead of --glb's.
--cut S,Z0,Z1,WHAT[,X0,X1] (a what-if, no file is built): the laid draw's jawOpen and viseme_aa lose a share of their move before the lay: every point
below y -100 at rest (eased in from -100 to -110) behind z Z1 keeps S of its downward move (WHAT y) or of its downward and backward moves
(WHAT yz), eased from S at z Z0 and behind to the whole move at z Z1 and in front. With X0,X1 the cut is also eased by the point's distance from the middle: none at |x| X0 and nearer, whole at |x| X1 and farther (the
middle's band, which chin_read.py's row reads, then keeps its move). It says only what count such a cut would leave.
A count from a lay is not the row's count: the row's is chin_before_neck.py's on the page's dump. Nothing is drawn, nothing is changed."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import raster
from chin_before_neck import camera
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--dump', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--film-dump', default=''); ap.add_argument('--lay', default='')
ap.add_argument('--face', action='append', default=[]); ap.add_argument('--fovs', default='26.3'); ap.add_argument('--least', type=float, default=2.0); ap.add_argument('--out', default=''); ap.add_argument('--cut', default=''); ap.add_argument('--line', default=''); ap.add_argument('--frames', default=''); a = ap.parse_args()
for p in (a.dump, a.glb, a.film_dump, a.lay): assert '/references/' not in os.path.abspath(p or '.')
BOX = [-60, 60, -145, -96]; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def sel(dump):
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); off = 0; tri = []; td = []; tr = []
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
    return meta, np.concatenate(tri), np.concatenate(td), np.concatenate(tr)


def headfile(p):
    J, B = glbedit.load(p); m = glbedit.read(J, B, 'head'); t = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * 1000
    return np.asarray(m['P'], float) * 1000 + t, np.asarray(m['T']), np.asarray(m['S'], float) * 1000, list(m['names'])


meta, tri, td, tr = sel(a.dump); name = np.array([s['name'] for s in meta['sel']]); side = np.array([s['side'] for s in meta['sel']])[td]; ishead = np.array([s['head'] for s in meta['sel']])[td]
assert meta['head']['sha256'] == sha(a.glb), 'the dump is not of this head file'
Pr, T, S, names = headfile(a.glb); Pl, Tl, Sl, namesl = headfile(a.lay) if a.lay else (Pr, T, S, names); assert Tl.shape == T.shape and (Tl == T).all(), 'the trial has other triangles'
if a.cut:
    cs, cz0, cz1 = [float(v) for v in a.cut.split(',')[:3]]; cw = a.cut.split(',')[3]; Sl = Sl.copy(); cx = [float(v) for v in a.cut.split(',')[4:6]]; keep = 1 - (1 - cs) * (1 - np.clip((Pl[:, 2] - cz0) / (cz1 - cz0), 0, 1)) * np.clip((-100 - Pl[:, 1]) / 10, 0, 1) * (np.clip((np.abs(Pl[:, 0]) - cx[0]) / (cx[1] - cx[0]), 0, 1) if cx else 1)
    for nme in ('jawOpen', 'viseme_aa'):
        for c in ([1] if cw == 'y' else [1, 2]): Sl[namesl.index(nme)][:, c] *= keep
mid = Pr[T].mean(1); nz = np.cross(Pr[T[:, 1]] - Pr[T[:, 0]], Pr[T[:, 2]] - Pr[T[:, 0]])[:, 2]; inbox = (mid[:, 0] >= BOX[0]) & (mid[:, 0] <= BOX[1]) & (mid[:, 1] >= BOX[2]) & (mid[:, 1] <= BOX[3]) & (nz > 0)
skin = name[td] == 'head'; chin = np.zeros(len(tri), bool); chin[skin] = inbox[tr[skin]]; ids = np.arange(len(tri))
hd = next(i for i, x in enumerate(meta['sel']) if x['name'] == 'head'); h0 = sum(len(x['pointRows']) for x in meta['sel'][:hd]); rows = np.array(meta['sel'][hd]['pointRows']); still = np.abs(S).max((0, 2))[rows] == 0
q5 = lambda v: [round(float(x), 2) for x in np.percentile(v, [0, 25, 50, 75, 100])] if len(v) else None
if a.film_dump:
    fm, ftri, ftd, ftr = sel(a.film_dump); fname = np.array([s['name'] for s in fm['sel']]); fbody = ~np.array([s['head'] for s in fm['sel']])[ftd]


def count(P, fov):
    project, along, W, H, C = camera(meta, fov); px, z = project(P); A = px[tri]
    front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
    c = px[np.unique(tri[chin])]; x0 = max(0, int(np.floor(c[:, 0].min())) - 2); x1 = min(W, int(np.ceil(c[:, 0].max())) + 2); y0 = max(0, int(np.floor(c[:, 1].min())) - 2); y1 = min(H, int(np.ceil(c[:, 1].max())) + 2)
    roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0); k = along(shp, x0, y0)
    zh = np.full(shp, np.inf); ih = np.full(shp, -1); raster(px, z, tri[drawn & skin], ids[drawn & skin], roi, zh, ih)
    zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn & ~ishead], ids[drawn & ~ishead], roi, zb, ib)
    zo = np.full(shp, np.inf); io = np.full(shp, -1); raster(px, z, tri[drawn & ishead & ~skin], ids[drawn & ishead & ~skin], roi, zo, io)
    on = (ih >= 0) & chin[np.maximum(ih, 0)]; both = on & (ib >= 0); gap = np.where(both, (zb - zh) * k, np.inf)
    cnt = (both & (gap < 0) & (zb < zo)) | (both & (gap >= 0) & (gap < a.least) & (zh < zo))
    X, Y = np.meshgrid(np.arange(shp[1]) + x0 + 0.5, np.arange(shp[0]) + y0 + 0.5); xn = (X / W - 0.5) * 2 * C['t'] * W / H; yn = (0.5 - Y / H) * 2 * C['t']
    room = C['place'] + (C['f'][None, None] + xn[..., None] * C['r'] + yn[..., None] * C['u']) * np.where(np.isfinite(zb), zb, 0)[..., None]
    return cnt, ib, ih, gap, room


def parts(P, fov, pose, face):
    cnt, ib, ih, gap, room = count(P, fov); n = int(cnt.sum()); out = dict(counted=n)
    if not n: return out
    out['mmTheBodyStandsInFrontQuartiles'] = q5(-gap[cnt & (gap < 0)])
    bd = td[ib[cnt]]; out['theBodys'] = dict(byDraw={str(name[d]): int((bd == d).sum()) for d in np.unique(bd)})
    if a.film_dump and os.path.exists(os.path.join(a.film_dump, pose + '.f32')):
        F = np.fromfile(os.path.join(a.film_dump, pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); tb = ftri[fbody]; pts = np.concatenate([F[tb].mean(1), F[tb[:, 0]], F[tb[:, 1]], F[tb[:, 2]]]); who = np.tile(ftd[fbody], 4)
        Q = room[cnt]; near = np.empty(len(Q), int); dist = np.empty(len(Q))
        for i in range(0, len(Q), 64): d2 = ((Q[i:i + 64, None] - pts[None]) ** 2).sum(2); near[i:i + 64] = d2.argmin(1); dist[i:i + 64] = np.sqrt(d2.min(1))
        out['theBodys']['byTheFilmBodysNearestDraw'] = {str(fname[d]): int((who[near] == d).sum()) for d in np.unique(who[near])}; out['theBodys']['mmToThatNearestQuartiles'] = q5(dist)
    ht = tr[ih[cnt]]; y = mid[ht, 1]; x = mid[ht, 0]; out['theHeads'] = dict(trianglesOfTheDrawHead=int(len(np.unique(ht))),
        byHeightAtRestMm={'%d to %d' % (lo, lo + 10): int(((y >= lo) & (y < lo + 10)).sum()) for lo in range(-145, -95, 10) if ((y >= lo) & (y < lo + 10)).any()}, bySide={'x under 0': int((x < 0).sum()), 'x 0 or over': int((x >= 0).sum())}, boxAtRestMmOfTheirMiddles=[[round(float(v), 1) for v in mid[np.unique(ht)].min(0)], [round(float(v), 1) for v in mid[np.unique(ht)].max(0)]],
        medianMmDownByShape={k: round(float(np.median(-(w * Sl[namesl.index(k)][Tl[np.unique(ht)]].mean(1))[:, 1])), 2) for k, w in face.items() if k in namesl})
    return out


doc = dict(tool='pipeline/heads/donnie/tripo/chin_px_by_part.py', tier=a.tier, headSha256=sha(a.glb), laid=(dict(file=os.path.basename(a.lay), sha256=sha(a.lay)) if a.lay else 'the head file itself'), checkout=meta['checkout'], body=meta['body'], chinsBoxAtRestMm=BOX, leastMm=a.least, filmDump=bool(a.film_dump), cut=(dict(keeps=cs, fromZMm=cz0, toZMm=cz1, of=cw, easedByDistanceFromTheMiddleMm=(cx or None), shapes=['jawOpen', 'viseme_aa'], says='a what-if laid here; no file is built') if a.cut else None), poses=[])
extra = [(s.split('=', 1)[0], json.loads(s.split('=', 1)[1])) for s in a.face]
if a.line:                                                                 # --line FACES.json --frames 171,...: a spoken line's own frames as faces (each curve's bytes over 255, the weights of 0 left out)
    import base64
    L = json.load(open(a.line)); C = {k: (base64.b64decode(v) if isinstance(v, str) else bytes([v]) * L['frames']) for k, v in L['curves'].items()}   # a number is one byte held the whole line
    for fr in [int(v) for v in a.frames.split(',')]: extra.append((f"line {L['id']} frame {fr}", {k: round(b[fr] / 255, 4) for k, b in C.items() if b[fr]}))
    doc['line'] = dict(file=os.path.basename(a.line), sha256=sha(a.line), id=L['id'], frames=L['frames'], hz=L['hz'], weights="each curve's byte at the frame over 255")
for p in meta['poses']:
    if not (isinstance(p, dict) and p.get('drawn') and os.path.exists(os.path.join(a.dump, p['name'] + '.f32'))): continue
    P = np.fromfile(os.path.join(a.dump, p['name'] + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); face = p.get('face') or {}
    X = Pr[rows][still]; Y = P[h0:h0 + len(rows)][still]; Xc = X - X.mean(0); Yc = Y - Y.mean(0); U, _, Vt = np.linalg.svd(Xc.T @ Yc); D = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); R = (U @ D @ Vt).T; t = Y.mean(0) - X.mean(0) @ R.T
    lay = lambda Pf, Sf, nf, f: (Pf[rows] + sum(w * Sf[nf.index(k)][rows] for k, w in f.items() if k in nf)) @ R.T + t
    own = lay(Pr, S, names, face); miss = np.abs(own - P[h0:h0 + len(rows)]).max(1); cb = np.unique(T[inbox]); inrows = np.isin(rows, cb)
    for fov in [float(v) for v in a.fovs.split(',')]:
        row = dict(pose=p['name'], fovDeg=fov, face=face, asDumped=parts(P, fov, p['name'], face)); P2 = P.copy(); P2[h0:h0 + len(rows)] = lay(Pl, Sl, namesl, face)
        row['laid'] = dict(mostAPointOfTheChinsBoxMissesTheDumpMm=round(float(miss[inrows].max()), 3), mostAnyPointOfTheDrawMissesMm=round(float(miss.max()), 3), counted=parts(P2, fov, p['name'], face)['counted'])
        if 'widestSpeech' in p['name']:
            row['otherFacesLaidAtThisLook'] = {}
            for fn, f in extra: P3 = P.copy(); P3[h0:h0 + len(rows)] = lay(Pl, Sl, namesl, f); row['otherFacesLaidAtThisLook'][fn] = parts(P3, fov, p['name'], f)
        doc['poses'].append(row)
        print(a.tier, p['name'], fov, '| as dumped', row['asDumped']['counted'], json.dumps(row['asDumped'].get('theBodys', {})), json.dumps(row['asDumped'].get('theHeads', {})), '| laid', json.dumps(row['laid']), '|', {k: v['counted'] for k, v in row.get('otherFacesLaidAtThisLook', {}).items()})
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
