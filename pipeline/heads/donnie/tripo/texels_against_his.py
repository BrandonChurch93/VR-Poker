#!/usr/bin/env python3
"""texels_against_his.py: a READER (B2711 (2)). For texels of a head file's normal picture under skin rows in a box of the head's frame:
what each draws against its own row and against what Brandon's file draws at the same place (numpy, scipy, PIL). It changes nothing and
judges nothing.

    python3 texels_against_his.py --his /tmp/his.inframe.glb --glb HEAD.rough.glb --box-mm x0,x1,y0,y1,z0,z1 [--texels "x,y;x,y"] [--off-flat-over 80] [--out r.json]

--his: his Tripo file laid into the head's frame by from_the_hairs_builder/his_arrays_glb.py (read from /tmp, never in git).
The texels read: those named with --texels, and every SKIN-painted texel (red over 110, red less blue over 30, green over 90) under a skin
row of the box (rows of _PART 6, the hair's, left out) whose drawn normal stands over --off-flat-over degrees from its row's flat normal.
Per texel: its place in the head's frame; the paint; the mm to our nearest hair-painted texel; the normal it draws in the head's frame
(the stored normals mixed, bake_normal.py's frame from the row's edges and unwrapping, the texel), the stored normals mixed, the row's flat
normal, the angles between them; and of HIS file's samples (every triangle's middle) within half a texel of ours of that place, and apart
within --wide-mm (1.0): how many are skin-painted and how many hair-painted (lum under 60), the mean normal his file draws on each kind,
and the angle of ours from each.
What it cannot say: what a px shows, which lamp lights it, or how it looks."""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
import bake_normal as bn, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box-mm', required=True); ap.add_argument('--texels', default=''); ap.add_argument('--off-flat-over', type=float, default=80.0)
ap.add_argument('--wide-mm', type=float, default=1.0); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); box = [float(v) / 1000 for v in a.box_mm.split(',')]; LUM = np.array([0.2126, 0.7152, 0.0722])
deg = lambda u, v: np.degrees(np.arccos(np.clip((bn.unit(u) * bn.unit(v)).sum(-1), -1, 1)))
inbox = lambda P, g=0.0: (P[:, 0] >= box[0] - g) & (P[:, 0] <= box[1] + g) & (P[:, 1] >= box[2] - g) & (P[:, 1] <= box[3] + g) & (P[:, 2] >= box[4] - g) & (P[:, 2] <= box[5] + g)
def pics(J, B, mat):
    def pic(ti):
        im = J['images'][J['textures'][ti]['source']]; bv = J['bufferViews'][im['bufferView']]; return np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB'))
    return pic(mat['pbrMetallicRoughness']['baseColorTexture']['index']), pic(mat['normalTexture']['index']), float(mat['normalTexture'].get('scale', 1.0))
isskin = lambda p: (p[:, 0] > 110) & (p[:, 0] - p[:, 2] > 30) & (p[:, 1] > 90)
# ---- his file: every triangle's middle (the box widened by --wide-mm)
J, B = glbio.load(a.his); pr = J['meshes'][0]['primitives'][0]; P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
T = T[inbox(P, a.wide_mm / 1000)[T].all(1)]; N = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(np.float64); UV = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(np.float64)
col, nor, scale = pics(J, B, J['materials'][pr['material']]); h, w = nor.shape[:2]; hc, wc = col.shape[:2]
e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]; No = bn.unit(N[T].sum(1)); uv = UV[T].mean(1); ok = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) > 1e-14
T, e1, e2, d1, d2, No, uv = T[ok], e1[ok], e2[ok], d1[ok], d2[ok], No[ok], uv[ok]; Tr, Br = bn.frame(e1, e2, d1, d2, No)
tx = lambda uv, w, h: (np.clip((uv[:, 1] % 1.0 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1.0 * w).astype(int), 0, w - 1))
yy, xx = tx(uv, w, h); hisDrawn = bn.shaded(Tr, Br, No, nor[yy, xx] / 255.0, scale, False); yc, xc = tx(uv, wc, hc); hisPlace = P[T].mean(1); hp = col[yc, xc].astype(float); hisSkin = isskin(hp); hisHair = hp @ LUM < 60; hisSha = sha(a.his); nHis = int(len(T))
del P, T, N, UV, col, nor; htree = cKDTree(hisPlace)
# ---- ours: every texel's middle under a skin row
R = bn.skin_of(a.glb, a.material); J, B = R['J'], R['B']; P, N, UV, T = R['P'], R['N'], R['UV'], R['T']; part = R.get('part', np.zeros(len(P), int)); mat = next(m for m in J['materials'] if m['name'] == a.material); col, nor, scale = pics(J, B, mat); h, w = nor.shape[:2]
rows = np.where(inbox(P)[T].any(1) & (part[T] != 6).all(1))[0]; px = UV * np.array([w, h]); seen = set(); texels = []
for t in rows:
    A, Bq, C = px[T[t]]; x0 = max(int(np.floor(min(A[0], Bq[0], C[0]) - 0.5)), 0); x1 = min(int(np.ceil(max(A[0], Bq[0], C[0]) + 0.5)), w); y0 = max(int(np.floor(min(A[1], Bq[1], C[1]) - 0.5)), 0); y1 = min(int(np.ceil(max(A[1], Bq[1], C[1]) + 0.5)), h)
    den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1])
    if abs(den) < 1e-9 or x1 <= x0 or y1 <= y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); w1 = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / den; w2 = ((Bq[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (Bq[1] - A[1])) / den; w0 = 1 - w1 - w2
    for j, i in zip(*np.nonzero((w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6))):
        k = (y0 + int(j), x0 + int(i))
        if k in seen: continue
        seen.add(k); texels.append((k[0], k[1], int(t), float(w0[j, i]), float(w1[j, i]), float(w2[j, i])))
tt = np.array([q[2] for q in texels]); wt = np.array([q[3:] for q in texels]); yy = np.array([q[0] for q in texels]); xx = np.array([q[1] for q in texels]); place = (P[T[tt]] * wt[:, :, None]).sum(1); m = inbox(place)
tt, wt, yy, xx, place = tt[m], wt[m], yy[m], xx[m], place[m]; e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]
No = bn.unit((N[T[tt]] * wt[:, :, None]).sum(1)); Tr, Br = bn.frame(e1[tt], e2[tt], d1[tt], d2[tt], No); drawn = bn.shaded(Tr, Br, No, nor[yy, xx] / 255.0, scale, False); flat = bn.unit(np.cross(e1[tt], e2[tt]))
flat = flat * np.sign((flat * No).sum(1))[:, None]   # the row's flat normal on the stored normals' side
mmPerTexel = float(np.median(np.linalg.norm(e1[rows], axis=1) / np.maximum(np.linalg.norm(d1[rows] * np.array([w, h]), axis=1), 1e-9)) * 1000)
pa = col[yy, xx].astype(float); oh = pa @ LUM < 60; osk = isskin(pa); dHair = cKDTree(place[oh]).query(place)[0] * 1000 if oh.any() else np.full(len(place), -1.0); offFlat = deg(drawn, flat)
named = set(tuple(int(v) for v in q.split(',')) for q in a.texels.split(';') if q); pick = np.array([(int(x), int(y)) in named for x, y in zip(xx, yy)]) | (osk & (offFlat > a.off_flat_over))
r3 = lambda v: [round(float(q), 3) for q in v]
def his_at(p, r):
    idx = np.array(htree.query_ball_point(p, r), int); out = dict(withinMm=round(r * 1000, 3), samples=int(len(idx)))
    for name, mk in (('skin', hisSkin), ('hair', hisHair)):
        s = idx[mk[idx]] if len(idx) else idx; out[name] = dict(samples=int(len(s)))
        if len(s): out[name]['meanDrawnNormal'] = r3(bn.unit(hisDrawn[s].sum(0)))
    return out
out = []
for i in np.where(pick)[0]:
    q = dict(texel=[int(xx[i]), int(yy[i])], named=(int(xx[i]), int(yy[i])) in named, row=int(tt[i]), points=[int(v) for v in T[tt[i]]], placeMm=[round(float(v) * 1000, 2) for v in place[i]], paint=[int(v) for v in pa[i]], skinPainted=bool(osk[i]), mmToOurNearestHairPaintedTexel=round(float(dHair[i]), 2),
             drawn=r3(drawn[i]), storedMixed=r3(No[i]), rowsFlat=r3(flat[i]), drawnFromFlatDeg=round(float(offFlat[i]), 1), drawnFromStoredDeg=round(float(deg(drawn[i], No[i])), 1), his=[])
    for r in (mmPerTexel / 2000.0, a.wide_mm / 1000.0):
        hh = his_at(place[i], r)
        for name in ('skin', 'hair'):
            if 'meanDrawnNormal' in hh[name]: hh[name]['oursDrawnFromItDeg'] = round(float(deg(drawn[i], np.array(hh[name]['meanDrawnNormal']))), 1); hh[name]['ourRowsFlatFromItDeg'] = round(float(deg(flat[i], np.array(hh[name]['meanDrawnNormal']))), 1)
        q['his'].append(hh)
    out.append(q)
found = [q for q in out if q['skinPainted'] and q['drawnFromFlatDeg'] > a.off_flat_over]
def tally(k):
    has = [q for q in found if 'oursDrawnFromItDeg' in q['his'][k]['skin']]; v = np.array([q['his'][k]['skin']['oursDrawnFromItDeg'] for q in has]); f = np.array([q['his'][k]['skin']['ourRowsFlatFromItDeg'] for q in has])
    return dict(withinMm=found[0]['his'][k]['withinMm'] if found else None, texelsWithHisSkinThatNear=len(has), texelsWithOnlyHisHairThatNear=sum(1 for q in found if 'oursDrawnFromItDeg' not in q['his'][k]['skin'] and q['his'][k]['hair']['samples']), texelsWithNoneOfHis=sum(1 for q in found if not q['his'][k]['samples']),
                oursDrawnFromHisSkinsDeg=dict(mean=round(float(v.mean()), 1), middle=round(float(np.median(v)), 1), most=round(float(v.max()), 1)) if len(v) else None, ourRowsFlatFromHisSkinsDeg=dict(mean=round(float(f.mean()), 1), middle=round(float(np.median(f)), 1), most=round(float(f.max()), 1)) if len(f) else None)
rep = dict(tool='pipeline/heads/donnie/tripo/texels_against_his.py', boxMm=a.box_mm, his=dict(file=os.path.basename(a.his), sha256=hisSha, trianglesRead=nHis), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), normalPicture=[w, h], mmATexelOnTheseRowsMiddle=round(mmPerTexel, 3),
           texelsUnderSkinRowsInTheBox=int(len(tt)), skinPainted=int(osk.sum()), hairPainted=int(oh.sum()), offFlatOverDeg=a.off_flat_over,
           skinPaintedTexelsWhoseDrawnNormalStandsOverThatFromTheirRowsFlat=dict(texels=len(found), box_x0_y0_x1_y1=[min(q['texel'][0] for q in found), min(q['texel'][1] for q in found), max(q['texel'][0] for q in found) + 1, max(q['texel'][1] for q in found) + 1] if found else None,
               drawnFacesAwayFromItsRow_over90=sum(1 for q in found if q['drawnFromFlatDeg'] > 90), byMmToOurHair={'%s to %s' % (b0, b1): sum(1 for q in found if b0 <= q['mmToOurNearestHairPaintedTexel'] < b1) for b0, b1 in ((0, 0.5), (0.5, 1), (1, 2), (2, 4), (4, 99))}, againstHisAtTheSamePlace=[tally(0), tally(1)]), texels=out)
print(json.dumps({k: rep[k] for k in rep if k != 'texels'}))
for q in out:
    if q['named']: print(json.dumps(q)[:900])
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
