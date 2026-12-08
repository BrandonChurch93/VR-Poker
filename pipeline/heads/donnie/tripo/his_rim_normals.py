#!/usr/bin/env python3
"""his_rim_normals.py: a READER (B2571 (6)). How the normals his file DRAWS on the skin lean beside his hair's edge, by mm out from it,
in a box of the head's frame; and the same on a head file of ours (numpy, scipy, PIL). It changes nothing and judges nothing.

    python3 his_rim_normals.py --his /tmp/his.inframe.glb --glb HEAD.rough.glb --box-mm x0,x1,y0,y1,z0,z1 [--out r.json]

--his: Brandon's Tripo file laid into the head's frame by from_the_hairs_builder/his_arrays_glb.py (read from /tmp, never in git).
On each file, for every SAMPLE in the box (his file: every triangle's middle; ours: every texel's middle under a skin row, the rows being
wide): the place; the paint there (the colour picture's texel); the normal the page draws there (the stored normals mixed, the frame of
bake_normal.py made from the row's edges and unwrapping, the normal picture's texel), in the head's frame.
HAIR samples: paint lum under 60. SKIN samples: red over 110, red less blue over 30, green over 90 (the hair's builder's rules in
from_the_hairs_builder/stem_1x_rows.py). On ours a sample of a row of _PART 6 (the hair's rows) is left out: the edge read is the
paint's on the skin rows, as the page shows it at the stem (tool_px_trace.py: the px beside the edge lie on skin rows).
Per skin sample: the mm to the nearest hair sample and the way OUT from it (from that hair sample to the skin sample, laid square to the
far skin's normal). THE FAR SKIN's normal: the mean drawn normal of skin samples --far (2.0 to 4.0) mm out.
Per band of mm out, for every skin sample and apart for the FRONT edge (the way out lies over 0.7 along the head's forward) and
the FOOT (over 0.7 downward), it says: samples; the mean drawn normal; its angle from the far skin's; its lean OUT (the degrees it is tipped from
the far skin's normal toward the way out; negative = toward the hair); its lean along the edge; and the same of the stored normals alone.
Per band and way it says as well the band's mean drawn normal AGAINST THE FAR SKIN OF THAT WAY: its three parts along that far skin's
normal, along the band's mean way out laid square to it, and along the cross of the two (for the front edge that cross lies downward);
this is the lean a trial carries from his edge to ours.
OURS AGAINST HIS AT THE SAME PLACE (B1442): each skin texel of ours within the far band's end of our hair's edge, the angle between the
normal it draws and the mean of the normals his file draws on his skin samples within half a texel of its place; by band of mm out.
What it cannot say: what a px shows (the page reads the picture between its smaller copies), how the rim looks, or which lamp lights it.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
import bake_normal as bn, glbio
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box-mm', required=True); ap.add_argument('--far', default='2.0,4.0')
ap.add_argument('--bands', default='0,0.25,0.5,0.75,1.0,1.25,1.5,2.0,3.0,4.0'); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); box = [float(v) / 1000 for v in a.box_mm.split(',')]; f0, f1 = [float(v) for v in a.far.split(',')]; bands = [float(v) for v in a.bands.split(',')]
LUM = np.array([0.2126, 0.7152, 0.0722]); deg = lambda u, v: np.degrees(np.arccos(np.clip((bn.unit(u) * bn.unit(v)).sum(-1), -1, 1)))
inbox = lambda P: (P[:, 0] >= box[0]) & (P[:, 0] <= box[1]) & (P[:, 1] >= box[2]) & (P[:, 1] <= box[3]) & (P[:, 2] >= box[4]) & (P[:, 2] <= box[5])
def pics(J, B, mat):
    def pic(ti):
        im = J['images'][J['textures'][ti]['source']]; bv = J['bufferViews'][im['bufferView']]; return np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB'))
    return pic(mat['pbrMetallicRoughness']['baseColorTexture']['index']), pic(mat['normalTexture']['index']), float(mat['normalTexture'].get('scale', 1.0))
def read(S, hairLeftOut=None):
    """S: dict place, paint, drawn, stored (per sample)."""
    paint = S['paint'].astype(float); L = paint @ LUM; hair = L < 60; skin = (paint[:, 0] > 110) & (paint[:, 0] - paint[:, 2] > 30) & (paint[:, 1] > 90)
    if not hair.any() or not skin.any(): return dict(samples=len(L), hair=int(hair.sum()), skin=int(skin.sum()))
    tr = cKDTree(S['place'][hair]); d, i = tr.query(S['place'][skin]); d = d * 1000; P = S['place'][skin]; out = P - S['place'][hair][i]; D = S['drawn'][skin]; St = S['stored'][skin]
    far = (d >= f0) & (d <= f1); nf = bn.unit(D[far].sum(0)); out = out - (out @ nf)[:, None] * nf; out = bn.unit(out); along = bn.unit(np.cross(np.broadcast_to(nf, out.shape), out))
    lean = lambda V, ax: np.degrees(np.arctan2((V * ax).sum(1), V @ nf))
    ways = dict(all=np.ones(len(d), bool), front=out[:, 2] > 0.7, foot=out[:, 1] < -0.7); res = {}
    for wn, wm in ways.items():
      rows = []; fw = far & wm; nfw = bn.unit(D[fw].sum(0)) if fw.any() else nf
      for b0, b1 in zip(bands[:-1], bands[1:]):
        m = (d >= b0) & (d < b1) & wm
        if not m.any(): rows.append(dict(mmOut=[b0, b1], samples=0)); continue
        rows.append(dict(mmOut=[b0, b1], samples=int(m.sum()), meanDrawnNormal=[round(float(v), 3) for v in bn.unit(D[m].sum(0))], drawnFromTheFarSkinsDeg=round(float(deg(bn.unit(D[m].sum(0)), nf)), 1),
                         drawnLeanOutDeg=dict(mean=round(float(lean(D[m], out[m]).mean()), 1), middle=round(float(np.median(lean(D[m], out[m]))), 1)), drawnLeanAlongTheEdgeDeg=round(float(lean(D[m], along[m]).mean()), 1),
                         storedLeanOutDeg=round(float(lean(St[m], out[m]).mean()), 1), meanWayOut=[round(float(v), 3) for v in bn.unit(out[m].sum(0))]))
        o = bn.unit(out[m].sum(0)); o = bn.unit(o - (o @ nfw) * nfw); al = np.cross(nfw, o); nb = bn.unit(D[m].sum(0)); loc = [float(nb @ nfw), float(nb @ o), float(nb @ al)]
        rows[-1].update(againstTheFarSkinOfThisWay=dict(farSkinsMeanDrawnNormal=[round(float(v), 3) for v in nfw], farSamples=int(fw.sum()), meanDrawnNormalAlong_farNormal_wayOut_farNormalCrossWayOut=[round(v, 4) for v in loc],
                                                        leanOutDeg=round(float(np.degrees(np.arctan2(loc[1], loc[0]))), 1), leanAlongDeg=round(float(np.degrees(np.arctan2(loc[2], loc[0]))), 1)))
      res[wn] = rows
    return dict(samples=len(L), hair=int(hair.sum()), skin=int(skin.sum()), hairLeftOutAsRowsOfPart6=hairLeftOut, farSkin=dict(mmOut=[f0, f1], samples=int(far.sum()), meanDrawnNormal=[round(float(v), 3) for v in nf]),
                waysOut=dict(all='every skin sample', front='the way out lies over 0.7 along the head\'s forward (z): the hair\'s front edge', foot='the way out lies over 0.7 downward (-y): under the hair\'s foot'), bands=res)
rep = dict(tool='pipeline/heads/donnie/tripo/his_rim_normals.py', boxMm=a.box_mm, rules=dict(hair='paint lum under 60', skin='red over 110, red less blue over 30, green over 90'))
# ---- his file: every triangle's middle
J, B = glbio.load(a.his); pr = J['meshes'][0]['primitives'][0]; P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
keep = inbox(P)[T].all(1); T = T[keep]; N = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(np.float64); UV = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(np.float64)
col, nor, scale = pics(J, B, J['materials'][pr['material']]); h, w = nor.shape[:2]; hc, wc = col.shape[:2]
e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]; No = bn.unit(N[T].sum(1)); uv = UV[T].mean(1); ok = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]) > 1e-14
T, e1, e2, d1, d2, No, uv = T[ok], e1[ok], e2[ok], d1[ok], d2[ok], No[ok], uv[ok]; Tr, Br = bn.frame(e1, e2, d1, d2, No)
tx = lambda uv, w, h: (np.clip((uv[:, 1] % 1.0 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1.0 * w).astype(int), 0, w - 1))
yy, xx = tx(uv, w, h); drawn = bn.shaded(Tr, Br, No, nor[yy, xx] / 255.0, scale, False); yc, xc = tx(uv, wc, hc)
hisS = dict(place=P[T].mean(1), paint=col[yc, xc], drawn=drawn, stored=No)
rep['his'] = dict(file=os.path.basename(a.his), sha256=sha(a.his), trianglesInTheBox=int(len(T)), pictures=dict(colour=[wc, hc], normal=[w, h], normalScale=scale), **read(hisS))
del P, T, N, UV, col, nor
# ---- ours: every texel's middle under a skin row
R = bn.skin_of(a.glb, a.material); J, B = R['J'], R['B']; P, N, UV, T = R['P'], R['N'], R['UV'], R['T']; part = R.get('part', np.zeros(len(P), int)); mat = next(m for m in J['materials'] if m['name'] == a.material); col, nor, scale = pics(J, B, mat); h, w = nor.shape[:2]
rows = np.where(inbox(P)[T].any(1) & (part[T] != 6).all(1))[0]; px = UV * np.array([w, h]); S = dict(place=[], paint=[], drawn=[], stored=[]); seen = set(); texels = []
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
No = bn.unit((N[T[tt]] * wt[:, :, None]).sum(1)); Tr, Br = bn.frame(e1[tt], e2[tt], d1[tt], d2[tt], No); drawn = bn.shaded(Tr, Br, No, nor[yy, xx] / 255.0, scale, False)
mmPerTexel = float(np.median(np.linalg.norm(e1[rows], axis=1) / np.maximum(np.linalg.norm(d1[rows] * np.array([w, h]), axis=1), 1e-9)) * 1000)
rep['ours'] = dict(file=os.path.basename(a.glb), sha256=sha(a.glb), skinRowsInTheBox=int(len(rows)), pictures=dict(normal=[w, h], normalScale=scale), mmATexelOnTheseRowsMiddle=round(mmPerTexel, 3), **read(dict(place=place, paint=col[yy, xx], drawn=drawn, stored=No), hairLeftOut=True))
# ---- ours against his at the same place (B1442): each skin texel of ours within the far band's end of our hair's edge, against the mean drawn normal of his SKIN samples within half a texel of its place
pa = col[yy, xx].astype(float); oh = pa @ LUM < 60; osk = (pa[:, 0] > 110) & (pa[:, 0] - pa[:, 2] > 30) & (pa[:, 1] > 90); hp = hisS['paint'].astype(float); hsk = (hp[:, 0] > 110) & (hp[:, 0] - hp[:, 2] > 30) & (hp[:, 1] > 90)
if oh.any() and osk.any() and hsk.any():
    dO, _ = cKDTree(place[oh]).query(place[osk]); dO = dO * 1000; near = dO <= f1; Pq = place[osk][near]; Dq = drawn[osk][near]; dq = dO[near]; ht = cKDTree(hisS['place'][hsk]); nb = ht.query_ball_point(Pq, mmPerTexel / 2000.0)
    has = np.array([len(v) > 0 for v in nb]); hm = np.array([bn.unit(hisS['drawn'][hsk][v].sum(0)) if len(v) else [0, 0, 1.0] for v in nb]); ang = deg(Dq, hm); rows_ = []
    for b0, b1 in zip(bands[:-1], bands[1:]):
        mb = (dq >= b0) & (dq < b1) & has
        if mb.any(): rows_.append(dict(mmOutOfOurHairsEdge=[b0, b1], texels=int(mb.sum()), degFromHis=dict(mean=round(float(ang[mb].mean()), 1), middle=round(float(np.median(ang[mb])), 1), most=round(float(ang[mb].max()), 1))))
    rep['oursAgainstHisAtTheSamePlace'] = dict(says="each skin texel of ours within %.1f mm of our hair-painted texels: the angle between the normal it draws and the mean of the normals his file draws on his SKIN samples within half a texel of ours (%.3f mm) of its place in the head's frame. Texels with none of his skin samples that near (his hair stands there) are left out and counted" % (f1, mmPerTexel / 2),
                                               texels=int(len(dq)), withHisSkinThatNear=int(has.sum()), degFromHis=dict(mean=round(float(ang[has].mean()), 1), middle=round(float(np.median(ang[has])), 1), most=round(float(ang[has].max()), 1)), byBand=rows_)
    print('ours against his at the same place:', json.dumps(rep['oursAgainstHisAtTheSamePlace']['degFromHis']), 'texels', int(has.sum()), 'of', len(dq)); [print('  ', r_) for r_ in rows_]
for k in ('his', 'ours'):
    r = rep[k]; print(k, 'sha256', r['sha256'][:8], 'samples', r['samples'], 'hair', r['hair'], 'skin', r['skin'])
    for wn in ('front', 'foot'):
      for b in r.get('bands', {}).get(wn, []):
        if b['samples']: print('  ' + wn, b['againstTheFarSkinOfThisWay']['meanDrawnNormalAlong_farNormal_wayOut_farNormalCrossWayOut'], b['againstTheFarSkinOfThisWay']['leanOutDeg'], b['againstTheFarSkinOfThisWay']['leanAlongDeg'])
        if b['samples']: print('  ' + wn + ' %.2f to %.2f mm out: %5d samples, drawn lean out %+6.1f (middle %+6.1f), along %+5.1f, from the far skin %5.1f deg; stored lean out %+5.1f' % (b['mmOut'][0], b['mmOut'][1], b['samples'], b['drawnLeanOutDeg']['mean'], b['drawnLeanOutDeg']['middle'], b['drawnLeanAlongTheEdgeDeg'], b['drawnFromTheFarSkinsDeg'], b['storedLeanOutDeg']))
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
