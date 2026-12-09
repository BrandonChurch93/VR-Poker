#!/usr/bin/env python3
"""rest_normals_and_normal_map_eased_at_a_corner.py: a TRIAL tool (B4698: one trial, rough alone, the picture-right mouth corner
alone); it lands nothing and writes no named file. At one place of a head file it writes (b) the skin points' REST NORMALS anew
and eased, and (c) the skin's NORMAL MAP eased toward flat on the texels of the place's triangles. No place is moved, no
triangle, no shape's row and no other row is written by this tool (the strips' places are moved before it by
rest_places_of_narrow_strips_into_the_skin.py).

    python3 -B second_builder/rest_normals_and_normal_map_eased_at_a_corner.py --glb ROUGH.glb --json ROUGH.json
            --out /dev/shm/t/K.rough.glb [--at 38.0,-90.6,16.2] [--within 10] [--ease-to 13] [--apart-deg 30]
            [--normals 1] [--map-strength 1.0] [--report r.json]

THE SKIN: the first fit.linings.trianglesThatOwnTexels triangles of the head draw; points at one PLACE (within 0.001 mm) are
one. THE SHARE w of a place: 1 within --within mm of --at, falling smoothly to 0 at --ease-to mm.
(b) THE NORMALS (--normals 1): a place's new normal starts as glbedit.normals over the skin on the file's places (the
area-weighted mean over the skin triangles round the place) where it lies within --ease-to, and as its old normal elsewhere.
Then, at most 40 times: every skin triangle wholly within --ease-to whose three places' normals stand over --apart-deg apart
has its places' normals set half way to the mean of their neighbours' (places joined by a skin edge); it stops when no such
triangle is left. Every skin point row with w over 0 is then written: (1 - w) of its old normal and w of its place's new one,
made 1 long. A row that a triangle that is not skin also holds is written too and counted.
(c) THE NORMAL MAP (--map-strength s over 0): the skin material's normalTexture image; every skin triangle whose middle lies
within --ease-to is drawn into a mask over the map by its TEXCOORD_0 with the mean w of its places (the greater wins, grown
by 1 texel); each texel goes s times its mask's share of the way to flat (128, 128, 255). The image is written again as PNG
and the buffer packed anew; no other image changes. Counted: the texels changed, and those of them that a skin triangle whose
middle lies beyond --ease-to also draws.
THE REPORT: skin triangles within --within whose normals stand over 30 and 45 deg apart, before and after; --triangle rows'
spread before and after; the turn of the written normals; rows written beyond --ease-to; what else in the file differs.
numpy, PIL, glbio.py, glbedit.py (one folder up).
"""
import argparse, copy, hashlib, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit
ap = argparse.ArgumentParser()
for k in ('glb', 'json', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--ease-to', type=float, default=13.0); ap.add_argument('--apart-deg', type=float, default=30.0); ap.add_argument('--normals', type=int, default=1); ap.add_argument('--map-strength', type=float, default=1.0); ap.add_argument('--triangle', default='1107'); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); assert '/dev/shm/' in os.path.abspath(a.out) or os.path.abspath(a.out).startswith('/tmp/'), 'a trial file is written outside the tree'
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; n = tj['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); J0 = copy.deepcopy(J); B0 = bytes(B); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head'); A = pr['attributes']; inn = A['NORMAL']
P = np.asarray(glbio.acc(J, B, A['POSITION'])).astype(np.float64); N = np.asarray(glbio.acc(J, B, inn)).astype(np.float64); UV = np.asarray(glbio.acc(J, B, A['TEXCOORD_0'])).astype(np.float64); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); T = I[:n]; Pm = P * 1000
_, pl = np.unique(np.round(P / 1e-6).astype(np.int64), axis=0, return_inverse=True); pl = pl.reshape(-1); npl = pl.max() + 1; skinRows = np.unique(T); TP = pl[T]; unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
Q = np.zeros((npl, 3)); Q[pl] = Pm; d = np.linalg.norm(Q - at, axis=1); x = np.clip((a.ease_to - d) / max(a.ease_to - a.within, 1e-9), 0, 1); w = x * x * (3 - 2 * x); old = np.zeros((npl, 3)); np.add.at(old, pl[skinRows], unit(N[skinRows])); old = unit(old)
mid = Pm[T].mean(1); dm = np.linalg.norm(mid - at, axis=1); inT = (d[TP] <= a.ease_to).all(1); nearT = dm <= a.within
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(-1), -1, 1))); spread = lambda M: np.maximum(np.maximum(ang(M[TP[:, 0]], M[TP[:, 1]]), ang(M[TP[:, 1]], M[TP[:, 2]])), ang(M[TP[:, 0]], M[TP[:, 2]]))
steps = 0; new = old.copy()
if a.normals:
    Ns = glbedit.normals(P, T); fresh = np.zeros((npl, 3)); fresh[pl[skinRows]] = Ns[skinRows]; new[d <= a.ease_to] = unit(fresh)[d <= a.ease_to]
    E = np.unique(np.sort(np.concatenate([TP[:, [0, 1]], TP[:, [1, 2]], TP[:, [0, 2]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]
    for steps in range(41):
        bad = inT & (spread(new) > a.apart_deg)
        if not bad.any() or steps == 40: break
        pts = np.unique(TP[bad]); s = np.zeros((npl, 3)); c = np.zeros(npl); np.add.at(s, E[:, 0], new[E[:, 1]]); np.add.at(s, E[:, 1], new[E[:, 0]]); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1)
        new[pts] = unit(0.5 * new[pts] + 0.5 * unit(s[pts]))
    rows = skinRows[w[pl[skinRows]] > 0]; wr = w[pl[rows]][:, None]; N2 = N.copy(); N2[rows] = unit((1 - wr) * unit(N[rows]) + wr * new[pl[rows]]); glbio.put(J, B, inn, N2.astype(np.float32))
else: rows = np.array([], int); N2 = N.copy()
fin = np.zeros((npl, 3)); np.add.at(fin, pl[skinRows], unit(N2[skinRows])); fin = unit(fin); sp0 = spread(old); sp1 = spread(fin); turn = ang(unit(N[rows]), unit(N2[rows])) if len(rows) else np.array([])
mapRep = None; B = bytes(B)
if a.map_strength > 0:
    m = J['materials'][pr['material']]; ti = m['normalTexture']['index']; ii = J['textures'][ti]['source']; im = J['images'][ii]; blobs = glbedit._views(J, B); img = Image.open(io.BytesIO(blobs[im['bufferView']])); assert img.mode == 'RGB' and im.get('mimeType') == 'image/png', 'the normal map is not an RGB PNG'
    Wd, Hd = img.size; mask = Image.new('L', (Wd, Hd), 0); dr = ImageDraw.Draw(mask); oth = Image.new('L', (Wd, Hd), 0); do = ImageDraw.Draw(oth); tw = w[TP].mean(1); px = lambda t: [(float(UV[r, 0] * Wd - 0.5), float(UV[r, 1] * Hd - 0.5)) for r in T[t]]
    for t in np.argsort(tw):
        if dm[t] <= a.ease_to and tw[t] > 0: v = int(round(255 * tw[t])); dr.polygon(px(t), fill=v, outline=v)
        elif dm[t] > a.ease_to: do.polygon(px(t), fill=255, outline=255)
    mask = mask.filter(ImageFilter.MaxFilter(3)); mk = np.asarray(mask, np.float64)[:, :, None] / 255 * a.map_strength; src = np.asarray(img, np.float64); out = np.clip(np.round(src + mk * (np.array([128.0, 128.0, 255.0]) - src)), 0, 255).astype(np.uint8); ch = (out != np.asarray(img)).any(2)
    bio = io.BytesIO(); Image.fromarray(out, 'RGB').save(bio, 'PNG', optimize=True); blobs[im['bufferView']] = bio.getvalue(); B = glbedit._pack(J, blobs)
    mapRep = dict(image=im.get('name'), size=[Wd, Hd], strength=a.map_strength, trianglesDrawnIntoTheMask=int(((dm <= a.ease_to) & (tw > 0)).sum()), texelsOfTheMask=int((np.asarray(mask) > 0).sum()), texelsChanged=int(ch.sum()), ofThemAlsoDrawnByASkinTriangleBeyondEaseTo=int((ch & (np.asarray(oth) > 0)).sum()), bytesBefore=len(blobs[im['bufferView']]) if False else J0['bufferViews'][im['bufferView']]['byteLength'], bytesAfter=len(bio.getvalue()),
                  materialsThatUseTheImage=[x.get('name') for x in J['materials'] if any(J['textures'][v['index']]['source'] == ii for k, v in list(x.items()) + list(x.get('pbrMetallicRoughness', {}).items()) if isinstance(v, dict) and 'index' in v)])
glbio.save(a.out, J, B); J2, B2 = glbio.load(a.out); mi2, pr2 = glbio.mesh(J2, B2, 'head'); differ = []
for i in range(len(J0['accessors'])):
    if not np.array_equal(np.asarray(glbio.acc(J0, B0, i)), np.asarray(glbio.acc(J2, B2, i))): differ.append(i)
v0 = glbedit._views(J0, B0); v2 = glbedit._views(J2, bytes(B2)); imgs = [x.get('name') for x in J0['images'] if v0[x['bufferView']] != v2[x['bufferView']]]; tris = [int(t) for t in a.triangle.split(',') if t]
cnt = lambda sp: dict(over30=int((nearT & (sp > 30)).sum()), over45=int((nearT & (sp > 45)).sum()), greatestDeg=round(float(sp[nearT].max()), 1)); far = Pm[rows] - at if len(rows) else np.zeros((0, 3))
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/rest_normals_and_normal_map_eased_at_a_corner.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, of=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           atMm=at.tolist(), withinMm=a.within, easeToMm=a.ease_to, apartDeg=a.apart_deg, normals=bool(a.normals), easingSteps=int(steps), skinTrianglesWithin=int(nearT.sum()), skinTrianglesWithinWhoseNormalsStandApart=dict(before=cnt(sp0), after=cnt(sp1)), triangleRowsSpreadDeg={str(t): dict(before=round(float(sp0[t]), 1), after=round(float(sp1[t]), 1)) for t in tris},
           normalRowsWritten=int(len(rows)), ofThemAlsoHeldByATriangleThatIsNotSkin=int(np.isin(rows, np.unique(I[n:])).sum()), rowsWrittenBeyondEaseTo=int((np.linalg.norm(far, axis=1) > a.ease_to + 1e-6).sum()), writtenNormalsTurnDeg=dict(median=round(float(np.median(turn)), 1), greatest=round(float(turn.max()), 1), over30=int((turn > 30).sum())) if len(turn) else None,
           pointsMovedByThisTool=int((np.asarray(glbio.acc(J0, B0, A['POSITION'])) != np.asarray(glbio.acc(J2, B2, pr2['attributes']['POSITION']))).any(1).sum()), normalMap=mapRep, whatElseDiffers=dict(accessorsThatDiffer=differ, theNormalAccessor=inn, indicesEqual=bool(np.array_equal(np.asarray(glbio.acc(J0, B0, pr['indices'])), np.asarray(glbio.acc(J2, B2, pr2['indices'])))), imagesThatDiffer=imgs, trianglesAdded=0, trianglesTakenOut=0, shapeRowsWritten=0))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print({k: rep[k] for k in ('easingSteps', 'skinTrianglesWithin', 'skinTrianglesWithinWhoseNormalsStandApart', 'triangleRowsSpreadDeg', 'normalRowsWritten', 'ofThemAlsoHeldByATriangleThatIsNotSkin', 'rowsWrittenBeyondEaseTo', 'writtenNormalsTurnDeg', 'pointsMovedByThisTool')}); print(mapRep); print(rep['whatElseDiffers'], rep['out']['sha256'][:8], rep['out']['bytes'])
