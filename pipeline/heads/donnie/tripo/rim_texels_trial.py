#!/usr/bin/env python3
"""rim_texels_trial.py: a TRIAL on a COPY (B2571 (6), the hair's builder's recipe, his Report 155). The skin texels of the normal picture
beside the hair's edge are written anew so that the normal each draws leans OUT from the hair as his file's does at the same mm out from
HIS hair's edge (numpy, scipy, Pillow). A trial copy is written under /tmp, is never a head file and is named to no one.

    python3 rim_texels_trial.py --glb IN.glb --out /tmp/OUT.glb --his-reading hrn.json --box-mm x0,x1,y0,y1,z0,z1
            [--ways front,foot] [--reach-mm 2.0] [--part 1.0] [--report r.json]

--his-reading: his_rim_normals.py's reading of his file and of IN.glb over the same box: per band of mm out, for the front edge and
for the foot, his mean drawn normal AGAINST HIS FAR SKIN OF THAT WAY (its parts along the far skin's normal, the way out, and the cross
of the two). The normal wanted at d mm out is those three parts, taken at the bands' middles and drawn straight between them (the two
leaning parts times --part), laid on OUR texel's own three: its ground, its way out, and the cross of the two. Under 5 degrees of tilt
nothing is written. A texel's mm out is the mm from its middle to the nearest hair-painted texel's middle LESS HALF A TEXEL (the edge
lies between the two; his samples are his triangles, under 0.3 mm wide).
WHICH TEXELS: every texel whose middle lies under a skin row of the head's draw (no row of _PART 6) in the box, whose paint (the colour
picture's texel) is not hair (lum 60 or more), that stands within --reach-mm of a hair-painted texel (lum under 60) of the skin rows in
the box, and whose way out from it (from the nearest hair-painted texel's place to its own, laid square to the skin's normal) lies over
0.7 along the head's forward (front) or over 0.7 downward (foot), as --ways names; with --texel-box x0,y0,x1,y1 only texels in that box of
the picture (the box in mm also holds rows of other parts of the unwrapping).
WHAT IS WRITTEN: the texel that draws that normal in its row's own frame (bake_normal.py's frame and shaded, as normal_rebase.py).
The GROUND of a texel is the mean drawn normal of the skin texels 2 to 4 mm out of the same way (front or foot) within 4 mm of it (the
far skin beside it), or of all of that way when none is that near.
A lean the picture cannot hold in the row's frame (the texel's own z under 0.15, about 81 degrees from the stored normal) is lessened
a twentieth at a time until it can; how many texels and to what part is said.
It moves no point, no row, no stored normal, no shape, no unwrapping, no colour texel and no texel outside those named.
IT SAYS: the texels written by way and band with the lean before and after; how far each written texel's drawn normal moved (middle,
most), which is how far it now stands from what was baked from Brandon's surface at that place (B1442: said, not hidden); how far the
8-bit texel's drawn normal stands from the one wanted; texels the picture cannot hold (written flat); what differs in the file written.
What it cannot say: what a px shows, or how the rim looks.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import bake_normal as bn
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--his-reading', required=True); ap.add_argument('--box-mm', required=True); ap.add_argument('--ways', default='front,foot')
ap.add_argument('--texel-box', default=''); ap.add_argument('--reach-mm', type=float, default=2.0); ap.add_argument('--part', type=float, default=1.0); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in a.glb and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); deg = lambda u, v: np.degrees(np.arccos(np.clip((bn.unit(u) * bn.unit(v)).sum(-1), -1, 1))); LUM = np.array([0.2126, 0.7152, 0.0722])
box = [float(v) / 1000 for v in a.box_mm.split(',')]; inbox = lambda P: (P[:, 0] >= box[0]) & (P[:, 0] <= box[1]) & (P[:, 1] >= box[2]) & (P[:, 1] <= box[3]) & (P[:, 2] >= box[4]) & (P[:, 2] <= box[5])
H = json.load(open(a.his_reading)); assert H['ours']['sha256'] == sha(a.glb), 'the reading of his file was made beside another head file'; ways = a.ways.split(',')
prof = {}
for wn in ways:
    b = [q for q in H['his']['bands'][wn] if q['samples']]; prof[wn] = (np.array([(q['mmOut'][0] + q['mmOut'][1]) / 2 for q in b]), np.array([q['againstTheFarSkinOfThisWay']['meanDrawnNormalAlong_farNormal_wayOut_farNormalCrossWayOut'] for q in b]))
R = bn.skin_of(a.glb, a.material); J, B = R['J'], bytearray(R['B']); P, N, UV, T = R['P'], R['N'], R['UV'], R['T']; part = R.get('part', np.zeros(len(P), int)); assert not R['tangents']
def pic(image):
    bv = J['bufferViews'][J['images'][image]['bufferView']]; raw = bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]); return raw, np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).copy()
mat = next(m for m in J['materials'] if m['name'] == a.material); raw, pic8 = pic(R['image']); _, col = pic(J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']); h, w = pic8.shape[:2]; assert col.shape[:2] == (h, w)
rows = np.where(inbox(P)[T].any(1) & (part[T] != 6).all(1))[0]; px = UV * np.array([w, h]); seen = {}
for t in rows:
    A, Bq, C = px[T[t]]; x0 = max(int(np.floor(min(A[0], Bq[0], C[0]) - 0.5)), 0); x1 = min(int(np.ceil(max(A[0], Bq[0], C[0]) + 0.5)), w); y0 = max(int(np.floor(min(A[1], Bq[1], C[1]) - 0.5)), 0); y1 = min(int(np.ceil(max(A[1], Bq[1], C[1]) + 0.5)), h)
    den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1])
    if abs(den) < 1e-9 or x1 <= x0 or y1 <= y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); w1 = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / den; w2 = ((Bq[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (Bq[1] - A[1])) / den; w0 = 1 - w1 - w2
    for j, i in zip(*np.nonzero((w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6))): seen.setdefault((y0 + int(j), x0 + int(i)), (int(t), float(w0[j, i]), float(w1[j, i]), float(w2[j, i])))
keys = sorted(seen); tt = np.array([seen[k][0] for k in keys]); wt = np.array([seen[k][1:] for k in keys]); yy = np.array([k[0] for k in keys]); xx = np.array([k[1] for k in keys]); place = (P[T[tt]] * wt[:, :, None]).sum(1); m = inbox(place)
tt, wt, yy, xx, place = tt[m], wt[m], yy[m], xx[m], place[m]; e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]
No = bn.unit((N[T[tt]] * wt[:, :, None]).sum(1)); Tr, Br = bn.frame(e1[tt], e2[tt], d1[tt], d2[tt], No); drawn = bn.shaded(Tr, Br, No, pic8[yy, xx] / 255.0, R['scale'], False)
paint = col[yy, xx].astype(float); L = paint @ LUM; hair = L < 60; skin = (paint[:, 0] > 110) & (paint[:, 0] - paint[:, 2] > 30) & (paint[:, 1] > 90); assert hair.any()
mmATexel = float(np.median(np.linalg.norm(e1[rows], axis=1) / np.maximum(np.linalg.norm(d1[rows] * np.array([w, h]), axis=1), 1e-9)) * 1000)
dist, near = cKDTree(place[hair]).query(place); dist = dist * 1000; fromEdge = np.maximum(dist - mmATexel / 2, 0.0); farm = skin & (dist >= 2.0) & (dist <= 4.0); assert farm.any(); ftree = cKDTree(place[farm]); gall = bn.unit(drawn[farm].sum(0))
tb = [int(v) for v in a.texel_box.split(',')] if a.texel_box else [0, 0, w, h]; intb = (xx >= tb[0]) & (xx < tb[2]) & (yy >= tb[1]) & (yy < tb[3])
wayOf = lambda o: np.where(o[:, 2] > 0.7, 'front', np.where(o[:, 1] < -0.7, 'foot', 'other'))
o0 = place - place[hair][near]; o0 = bn.unit(o0 - (o0 @ gall)[:, None] * gall); way0 = wayOf(o0)   # every texel's way out against the far skin of the whole box: which far skin is a texel's own
cand = np.where(~hair & (fromEdge <= a.reach_mm) & intb)[0]; ground = np.zeros((len(cand), 3)); groundFrom = np.zeros(len(cand), int)
for n, i in enumerate(cand):
    fm = farm & (way0 == way0[i]); idx = np.where(fm)[0]
    if len(idx):
        near_i = idx[np.linalg.norm(place[idx] - place[i], axis=1) < 0.004]; use = near_i if len(near_i) else idx; groundFrom[n] = len(use); ground[n] = bn.unit(drawn[use].sum(0))
    else: ground[n] = gall
out = place[cand] - place[hair][near[cand]]; out = bn.unit(out - (out * ground).sum(1)[:, None] * ground); way = wayOf(out); along = np.cross(ground, out); loc = np.zeros((len(cand), 3)); loc[:, 0] = 1.0
for wn in ways:
    mw = way == wn
    for c in range(3): loc[mw, c] = np.interp(fromEdge[cand][mw], prof[wn][0], prof[wn][1][:, c], left=prof[wn][1][0, c], right=(1.0, 0.0, 0.0)[c])
loc[:, 1:] *= a.part; loc = bn.unit(loc); tilt = np.degrees(np.arccos(np.clip(loc[:, 0], -1, 1)))
do = np.isin(way, ways) & (tilt >= 5.0); cand, ground, out, along, way, loc, groundFrom = cand[do], ground[do], out[do], along[do], way[do], loc[do], groundFrom[do]; want_lean = np.degrees(np.arctan2(loc[:, 1], loc[:, 0]))
M = np.stack([Tr[cand], Br[cand], No[cand]], axis=2); good = np.abs(np.linalg.det(M)) > 1e-6; f = np.ones(len(cand)); held = np.zeros(len(cand), bool)
def solve(f):
    l2 = loc.copy(); l2[:, 1:] *= f[:, None]; l2[:, 0] = np.sqrt(np.maximum(1.0 - (l2[:, 1:] ** 2).sum(1), 0.0)) * np.sign(loc[:, 0]); wv = bn.unit(l2[:, :1] * ground + l2[:, 1:2] * out + l2[:, 2:3] * along)
    q = np.zeros((len(cand), 3)); q[:, 2] = 1.0; q[good] = np.linalg.solve(M[good], wv[good][:, :, None])[:, :, 0]; q = bn.unit(q); return wv, q
for _ in range(40):   # a lean the picture cannot hold in that row's frame (the texel's own z under 0.15) is lessened by a twentieth at a time until it can
    want, abc = solve(f); low = (abc[:, 2] < 0.15) & (f > 0)
    if not low.any(): break
    f[low] = np.maximum(f[low] - 0.05, 0.0); held |= low
abc[:, 1] *= -1.0; over = abc[:, 2] < 0.1; abc[over] = (0.0, 0.0, 1.0); abc[:, :2] /= R['scale']; abc = bn.unit(abc); new8 = np.clip(np.round((abc * 0.5 + 0.5) * 255), 0, 255).astype(np.uint8)
back = bn.shaded(Tr[cand], Br[cand], No[cand], new8 / 255.0, R['scale'], False); old8 = pic8[yy[cand], xx[cand]].copy(); before = drawn[cand]; pic8[yy[cand], xx[cand]] = new8
lean = lambda V: np.degrees(np.arctan2((V * out).sum(1), (V * ground).sum(1))); q = lambda v: dict(middle=round(float(np.median(v)), 1), most=round(float(v.max()), 1)) if len(v) else None
rep = dict(tool='pipeline/heads/donnie/tripo/rim_texels_trial.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), picture=dict(name=J['images'][R['image']].get('name'), size=[w, h], sha256=hashlib.sha256(raw).hexdigest()),
           boxMm=a.box_mm, texelBox=tb, mmATexelOnTheseRowsMiddle=round(mmATexel, 3), ways=ways, reachMm=a.reach_mm, part=a.part, hisDrawnNormalAgainstHisFarSkinByMmOut={wn: dict(mm=[round(float(v), 3) for v in prof[wn][0]], along_farNormal_wayOut_cross=[[round(float(x), 4) for x in v] for v in prof[wn][1]]) for wn in ways},
           texels=dict(underSkinRowsInTheBox=int(len(tt)), hairPainted=int(hair.sum()), written=int(len(cand)), ofThemChanged=int((new8 != old8).any(1).sum()), thePictureCannotHoldWrittenFlat=int(over.sum()), leanLessenedToWhatThePictureHolds=dict(texels=int(held.sum()), partOfTheLeanWritten=dict(middle=round(float(np.median(f[held])), 2), least=round(float(f[held].min()), 2)) if held.any() else None), box_x0_y0_x1_y1=[int(xx[cand].min()), int(yy[cand].min()), int(xx[cand].max()) + 1, int(yy[cand].max()) + 1] if len(cand) else None,
                       drawnNormalMovedDeg=q(deg(before, back)), drawnNormalFromTheOneWantedDeg=q(deg(back, want)),
                       byWay={wn: [dict(mmOut=[b0, b1], texels=int(mm.sum()), leanOutBeforeDeg=round(float(lean(before)[mm].mean()), 1), leanOutAfterDeg=round(float(lean(back)[mm].mean()), 1), leanOutWantedDeg=round(float(want_lean[mm].mean()), 1), upAfter_y=round(float(back[mm][:, 1].mean()), 3), upBefore_y=round(float(before[mm][:, 1].mean()), 3), meanDrawnAfter=[round(float(v), 3) for v in bn.unit(back[mm].sum(0))])
                                   for b0, b1 in zip((0, 0.5, 1.0, 1.5), (0.5, 1.0, 1.5, 2.5)) for mm in [(way == wn) & (fromEdge[cand] >= b0) & (fromEdge[cand] < b1)] if mm.any()] for wn in ways}))
png = bn.png_bytes(pic8); total = bn.glb_with_image(J, bytes(B), R['image'], png, 'image/png', a.out)
R2 = bn.skin_of(a.out, a.material); J2 = R2['J']; bv2 = J2['bufferViews'][J2['images'][R2['image']]['bufferView']]; pic2 = np.asarray(Image.open(io.BytesIO(bytes(R2['B'][bv2.get('byteOffset', 0):bv2.get('byteOffset', 0) + bv2['byteLength']]))).convert('RGB'))
orig = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')); dif = (pic2 != orig).any(2); named = np.zeros_like(dif); named[yy[cand], xx[cand]] = True
rep.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=total), check=dict(placesTheSame=bool(np.array_equal(R2['P'], R['P'])), storedNormalsTheSame=bool(np.array_equal(R2['N'], R['N'])), rowsTheSame=bool(np.array_equal(R2['T'], R['T'])), unwrappingTheSame=bool(np.array_equal(R2['UV'], R['UV'])),
           texelsThatDiffer=int(dif.sum()), texelsThatDifferOutsideTheOnesNamed=int((dif & ~named).sum()), everyOtherDrawAndPicture='not read here: glb_rows_diff.py and pictures_px_differ.py read them'))
print(json.dumps({k: rep[k] for k in ('texels', 'wrote', 'check')}))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
