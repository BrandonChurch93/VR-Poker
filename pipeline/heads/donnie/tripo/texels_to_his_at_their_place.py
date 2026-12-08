#!/usr/bin/env python3
"""texels_to_his_at_their_place.py: a READER, and with --write a TRIAL's writer under /tmp (B2711 (2), B1442). The skin texels of a head
file's normal picture in a box of the head's frame against the normal Brandon's file draws AT THE SAME PLACE (numpy, scipy, PIL).

    python3 texels_to_his_at_their_place.py --his /tmp/his.inframe.glb --glb HEAD.rough.glb --box-mm x0,x1,y0,y1,z0,z1
            [--min-mm-out 2.4] [--over-deg 8] [--wide-mm 1.0] [--base BASE.glb] [--write /tmp/TRIAL.glb] [--out r.json]

--his: his Tripo file laid into the head's frame by from_the_hairs_builder/his_arrays_glb.py (read from /tmp, never in git).
HIS AT THE SAME PLACE of a texel of ours: the mean of the normals his file draws on its nearest SKIN-painted samples (every triangle's
middle; at most 4, at least 2) within --wide-mm of the texel's place in the head's frame; a texel with a HAIR-painted sample of his (lum
under 60) within one texel of ours, or with fewer than 2 skin samples that near, has none and is counted apart. (his_rim_normals.py reads
within half a texel; his samples stand wider apart than that at most places, so most texels have none there: said in the report.)
READS: every SKIN-painted texel (red over 110, red less blue over 30, green over 90) under a skin row of the box (rows of _PART 6, the
hair's, left out) at --min-mm-out or more from our nearest hair-painted texel: the angle between the normal it draws (stored normals mixed,
bake_normal.py's frame, the texel) and his at the same place; the count over --over-deg, by band of mm out, their box, and the mean
up-part (y) of ours and of his on them.
--base: a second file of ours with the same rows; every texel whose 8 bits differ between the two is read apart: how many stand NEARER his
at their own place in --glb than in --base, how many FARTHER (bent away, B1442), how many have none of his.
--write (a path under /tmp; a trial copy, named to no one): each texel over --over-deg is given his normal at its own place, as far as
the picture holds it in that row's frame (the texel's own z no less than 0.15; else the turn is lessened a twentieth at a time along the
arc from what it drew toward his), and is written only if what it then draws (read back from the 8 bits) stands nearer his than before.
No point, row, stored normal, unwrapping or other picture is touched; the copy is read back and the texels that differ are counted.
What it cannot say: what a px shows, which lamp lights it, or how it looks."""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
import bake_normal as bn, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box-mm', required=True); ap.add_argument('--min-mm-out', type=float, default=2.4); ap.add_argument('--over-deg', type=float, default=8.0)
ap.add_argument('--wide-mm', type=float, default=1.0); ap.add_argument('--base'); ap.add_argument('--write'); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--out'); a = ap.parse_args()
assert not a.write or os.path.abspath(a.write).startswith('/tmp/'), 'a trial copy is written under /tmp'; assert '/references/' not in a.glb
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); box = [float(v) / 1000 for v in a.box_mm.split(',')]; LUM = np.array([0.2126, 0.7152, 0.0722])
deg = lambda u, v: np.degrees(np.arccos(np.clip((bn.unit(u) * bn.unit(v)).sum(-1), -1, 1)))
inbox = lambda P, g=0.0: (P[:, 0] >= box[0] - g) & (P[:, 0] <= box[1] + g) & (P[:, 1] >= box[2] - g) & (P[:, 1] <= box[3] + g) & (P[:, 2] >= box[4] - g) & (P[:, 2] <= box[5] + g)
isskin = lambda p: (p[:, 0] > 110) & (p[:, 0] - p[:, 2] > 30) & (p[:, 1] > 90)
def pic_of(J, B, image):
    bv = J['bufferViews'][J['images'][image]['bufferView']]; raw = bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]); return raw, np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).copy()
# ---- his file: every triangle's middle (the box widened by --wide-mm)
J, B = glbio.load(a.his); pr = J['meshes'][0]['primitives'][0]; P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
T = T[inbox(P, a.wide_mm / 1000)[T].all(1)]; N = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(np.float64); UV = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(np.float64); hm = J['materials'][pr['material']]
_, col = pic_of(J, B, J['textures'][hm['pbrMetallicRoughness']['baseColorTexture']['index']]['source']); _, nor = pic_of(J, B, J['textures'][hm['normalTexture']['index']]['source']); scale = float(hm['normalTexture'].get('scale', 1.0)); h, w = nor.shape[:2]; hc, wc = col.shape[:2]
e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]; No = bn.unit(N[T].sum(1)); uv = UV[T].mean(1); ok = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) > 1e-14
T, e1, e2, d1, d2, No, uv = T[ok], e1[ok], e2[ok], d1[ok], d2[ok], No[ok], uv[ok]; Tr, Br = bn.frame(e1, e2, d1, d2, No)
tx = lambda uv, w, h: (np.clip((uv[:, 1] % 1.0 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1.0 * w).astype(int), 0, w - 1))
yy, xx = tx(uv, w, h); hisDrawn = bn.shaded(Tr, Br, No, nor[yy, xx] / 255.0, scale, False); yc, xc = tx(uv, wc, hc); hisPlace = P[T].mean(1); hp = col[yc, xc].astype(float); hs = isskin(hp); hh = hp @ LUM < 60; hisSha = sha(a.his); nHis = int(len(T))
skinTree = cKDTree(hisPlace[hs]); skinDrawn = hisDrawn[hs]; hairTree = cKDTree(hisPlace[hh]) if hh.any() else None; del P, T, N, UV, col, nor
# ---- ours: every texel's middle under a skin row
def ours(glb):
    R = bn.skin_of(glb, a.material); J, B = R['J'], R['B']; P, N, UV, T = R['P'], R['N'], R['UV'], R['T']; part = R.get('part', np.zeros(len(P), int)); assert not R['tangents']
    mat = next(m for m in J['materials'] if m['name'] == a.material); raw, nor = pic_of(J, B, R['image']); _, col = pic_of(J, B, J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']); h, w = nor.shape[:2]
    rows = np.where(inbox(P)[T].any(1) & (part[T] != 6).all(1))[0]; px = UV * np.array([w, h]); seen = {}
    for t in rows:
        A, Bq, C = px[T[t]]; x0 = max(int(np.floor(min(A[0], Bq[0], C[0]) - 0.5)), 0); x1 = min(int(np.ceil(max(A[0], Bq[0], C[0]) + 0.5)), w); y0 = max(int(np.floor(min(A[1], Bq[1], C[1]) - 0.5)), 0); y1 = min(int(np.ceil(max(A[1], Bq[1], C[1]) + 0.5)), h)
        den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1])
        if abs(den) < 1e-9 or x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); w1 = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / den; w2 = ((Bq[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (Bq[1] - A[1])) / den; w0 = 1 - w1 - w2
        for j, i in zip(*np.nonzero((w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6))): seen.setdefault((y0 + int(j), x0 + int(i)), (int(t), float(w0[j, i]), float(w1[j, i]), float(w2[j, i])))
    keys = sorted(seen); tt = np.array([seen[k][0] for k in keys]); wt = np.array([seen[k][1:] for k in keys]); yy = np.array([k[0] for k in keys]); xx = np.array([k[1] for k in keys]); place = (P[T[tt]] * wt[:, :, None]).sum(1); m = inbox(place)
    tt, wt, yy, xx, place = tt[m], wt[m], yy[m], xx[m], place[m]; e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]
    No = bn.unit((N[T[tt]] * wt[:, :, None]).sum(1)); Tr, Br = bn.frame(e1[tt], e2[tt], d1[tt], d2[tt], No); drawn = bn.shaded(Tr, Br, No, nor[yy, xx] / 255.0, R['scale'], False)
    mmT = float(np.median(np.linalg.norm(e1[rows], axis=1) / np.maximum(np.linalg.norm(d1[rows] * np.array([w, h]), axis=1), 1e-9)) * 1000)
    return dict(R=R, J=J, B=B, raw=raw, nor=nor, col=col, tt=tt, yy=yy, xx=xx, place=place, No=No, Tr=Tr, Br=Br, drawn=drawn, mmT=mmT, P=P, N=N, UV=UV, T=T)
O = ours(a.glb); place, drawn, yy, xx = O['place'], O['drawn'], O['yy'], O['xx']; pa = O['col'][yy, xx].astype(float); oh = pa @ LUM < 60; osk = isskin(pa); mmT = O['mmT']
dHair = cKDTree(place[oh]).query(place)[0] * 1000 if oh.any() else np.full(len(place), 99.0)
dd, ii = skinTree.query(place, k=4, distance_upper_bound=a.wide_mm / 1000.0); got = np.isfinite(dd); n = got.sum(1); ii = np.where(got, ii, 0); his = bn.unit((skinDrawn[ii] * got[:, :, None]).sum(1) + 1e-12)
hairNear = hairTree.query(place)[0] * 1000 <= mmT if hairTree is not None else np.zeros(len(place), bool); has = (n >= 2) & ~hairNear; ang = np.where(has, deg(drawn, his), np.nan)
r3 = lambda v: [round(float(q), 3) for q in v]; q3 = lambda v: dict(mean=round(float(v.mean()), 1), middle=round(float(np.median(v)), 1), most=round(float(v.max()), 1)) if len(v) else None
read = osk & (dHair >= a.min_mm_out); over = read & has & (ang > a.over_deg); bands = [(a.min_mm_out, 4.0), (4.0, 6.0), (6.0, 8.0), (8.0, 99.0)]
def tally(m_over, m_read, D, A):
    return dict(texelsRead=int(m_read.sum()), withHisAtTheSamePlace=int((m_read & has).sum()), withHisHairWithinOneTexel=int((m_read & hairNear).sum()), withFewerThanTwoOfHisSkinSamplesThatNear=int((m_read & ~hairNear & (n < 2)).sum()),
                degFromHis=q3(A[m_read & has]), overTheBar=int(m_over.sum()), ofThemDegFromHis=q3(A[m_over]), box_x0_y0_x1_y1=[int(xx[m_over].min()), int(yy[m_over].min()), int(xx[m_over].max()) + 1, int(yy[m_over].max()) + 1] if m_over.any() else None,
                upPart_y_onThem=dict(ours=round(float(D[m_over][:, 1].mean()), 3), his=round(float(his[m_over][:, 1].mean()), 3)) if m_over.any() else None,
                byMmOut=[dict(mmOut=[b0, b1], read=int((m_read & has & (dHair >= b0) & (dHair < b1)).sum()), overTheBar=int((m_over & (dHair >= b0) & (dHair < b1)).sum())) for b0, b1 in bands])
rep = dict(tool='pipeline/heads/donnie/tripo/texels_to_his_at_their_place.py', boxMm=a.box_mm, his=dict(file=os.path.basename(a.his), sha256=hisSha, trianglesRead=nHis, skinSamples=int(hs.sum()), hairSamples=int(hh.sum())),
           head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), normalPicture=[int(O['nor'].shape[1]), int(O['nor'].shape[0])], mmATexelOnTheseRowsMiddle=round(mmT, 3), minMmOut=a.min_mm_out, overDeg=a.over_deg, wideMm=a.wide_mm,
           hisAtTheSamePlace='the mean of the normals his file draws on its nearest skin-painted samples (at most 4, at least 2) within wideMm of the texel\'s place; none where a hair-painted sample of his stands within one texel of ours',
           texelsUnderSkinRowsInTheBox=int(len(place)), skinPainted=int(osk.sum()), hairPainted=int(oh.sum()), skinTexelsAtMinMmOutOrMore=tally(over, read, drawn, ang))
rep['withinHalfATexelInstead'] = dict(says='how many of the texels read have ANY skin sample of his within half a texel (his_rim_normals.py\'s reach)', texels=int((skinTree.query(place[read])[0] * 1000 <= mmT / 2).sum()), of=int(read.sum()))
if a.base:
    Bo = ours(a.base); assert np.array_equal(Bo['yy'], yy) and np.array_equal(Bo['xx'], xx) and np.array_equal(Bo['tt'], O['tt']), 'the two files do not share their rows and unwrapping in the box'
    ch = (Bo['nor'][yy, xx] != O['nor'][yy, xx]).any(1); a0 = deg(Bo['drawn'], his); a1 = deg(drawn, his); m = ch & has
    rep['againstTheBase'] = dict(base=dict(file=os.path.basename(a.base), sha256=sha(a.base)), texelsThatDifferInTheBox=int(ch.sum()), ofThemWithHisAtTheSamePlace=int(m.sum()), nearerHisThanInTheBase=int((m & (a1 < a0 - 0.05)).sum()), fartherFromHis_bentAway=int((m & (a1 > a0 + 0.05)).sum()),
                                 theSameWithin0_05Deg=int((m & (np.abs(a1 - a0) <= 0.05)).sum()), withNoneOfHis=int((ch & ~has).sum()), degFromHis=dict(base=q3(a0[m]), this=q3(a1[m])), bentAwayByDeg=q3((a1 - a0)[m & (a1 > a0 + 0.05)]),
                                 bentAwayByMmOut=[dict(mmOut=[b0, b1], texels=int((m & (a1 > a0 + 0.05) & (dHair >= b0) & (dHair < b1)).sum()), of=int((m & (dHair >= b0) & (dHair < b1)).sum())) for b0, b1 in ((0, 0.5), (0.5, 1.0), (1.0, 1.5), (1.5, 2.4), (2.4, 99.0))])
if a.write:
    R = O['R']; J, B = O['J'], bytearray(O['B']); pic8 = O['nor'].copy(); cand = np.where(over)[0]; Tr, Br, No = O['Tr'][cand], O['Br'][cand], O['No'][cand]; M = np.stack([Tr, Br, No], axis=2); good = np.abs(np.linalg.det(M)) > 1e-6; f = np.ones(len(cand)); held = np.zeros(len(cand), bool)
    def solve(f):
        wv = bn.unit(drawn[cand] * (1 - f)[:, None] + his[cand] * f[:, None]); q = np.zeros((len(cand), 3)); q[:, 2] = 1.0; q[good] = np.linalg.solve(M[good], wv[good][:, :, None])[:, :, 0]; return wv, bn.unit(q)
    for _ in range(21):
        want, abc = solve(f); low = (abc[:, 2] < 0.15) & (f > 0)
        if not low.any(): break
        f[low] = np.maximum(f[low] - 0.05, 0.0); held |= low
    abc[:, 1] *= -1.0; abc[:, :2] /= R['scale']; abc = bn.unit(abc); new8 = np.clip(np.round((abc * 0.5 + 0.5) * 255), 0, 255).astype(np.uint8); back = bn.shaded(Tr, Br, No, new8 / 255.0, R['scale'], False)
    after = deg(back, his[cand]); before = ang[cand]; wr = good & (f > 0) & (after < before - 0.05); c = cand[wr]; old8 = pic8[yy[c], xx[c]].copy(); pic8[yy[c], xx[c]] = new8[wr]
    png = bn.png_bytes(pic8); total = bn.glb_with_image(J, bytes(B), R['image'], png, 'image/png', a.write); W = ours(a.write); dif = (W['nor'] != O['nor']).any(2); named = np.zeros_like(dif); named[yy[c], xx[c]] = True
    rep['wrote'] = dict(file=os.path.basename(a.write), sha256=sha(a.write), bytes=total, bytesBefore=os.path.getsize(a.glb), texelsOverTheBar=int(len(cand)), written=int(wr.sum()), ofThemChanged=int((new8[wr] != old8).any(1).sum()),
                        notWrittenAsTheyWouldNotStandNearerHis=int((~wr).sum()), turnLessenedToWhatThePictureHolds=dict(texels=int((held & wr).sum()), partWritten=dict(middle=round(float(np.median(f[held & wr])), 2), least=round(float(f[held & wr].min()), 2)) if (held & wr).any() else None),
                        degFromHis=dict(before=q3(before[wr]), after=q3(after[wr])), upPart_y=dict(before=round(float(drawn[c][:, 1].mean()), 3), after=round(float(back[wr][:, 1].mean()), 3), his=round(float(his[c][:, 1].mean()), 3)) if wr.any() else None,
                        box_x0_y0_x1_y1=[int(xx[c].min()), int(yy[c].min()), int(xx[c].max()) + 1, int(yy[c].max()) + 1] if wr.any() else None,
                        check=dict(placesTheSame=bool(np.array_equal(W['P'], O['P'])), storedNormalsTheSame=bool(np.array_equal(W['N'], O['N'])), rowsTheSame=bool(np.array_equal(W['T'], O['T'])), unwrappingTheSame=bool(np.array_equal(W['UV'], O['UV'])),
                                   texelsThatDiffer=int(dif.sum()), texelsThatDifferOutsideTheOnesWritten=int((dif & ~named).sum()), everyOtherDrawAndPicture='not read here: glb_rows_diff.py and pictures_px_differ.py read them'))
print(json.dumps(rep))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
