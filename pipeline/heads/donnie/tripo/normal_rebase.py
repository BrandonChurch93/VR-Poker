#!/usr/bin/env python3
"""normal_rebase.py: a TRIAL on a COPY. A named skin point's stored normal is turned, and the normal picture's texels under that point's
rows are written anew so that every one of them draws the same normal on the page as it drew before (numpy, Pillow).

    python3 normal_rebase.py --glb IN.glb --out /tmp/OUT.glb --points 1457 [--to share|rows|x,y,z] [--part 1.0] [--leave-the-picture] [--report r.json]

--draw-the-ground [--gutter 1]: a THIRD trial (B2796 (2), B2807, the dash under the hair's foot): the stored normal is turned and every
texel of those rows is written 128, 128, 255, so the rows draw the new ground (the stored normals mixed) alone; with --gutter n the
texels within n of them whose middle lies under no row of the draw are written flat too (the page mixes them in at the rows' edges).
What the rows then draw stands away from what they drew before by `drawnNormalFromTheOneWantedDeg`; texels_to_his_at_their_place.py
--base says how many stand nearer his at their own place and how many farther.
--leave-the-picture: the OTHER trial, for reading against this one: the stored normal is turned and NO texel is written, so the normals
drawn in those rows move away from the ones drawn before (and so from Brandon's); how far is said as the texels' `drawnAgainstWanted`.

WHY (the lead, B2129 (4); the hair's builder's rows C and SP): point 1457's stored normal is Brandon's own at that place (2.6 degrees from
his file's normal 0.05 mm away), but there his surface has a small fold facing down while the rough's wide rows through the point face
sideways (58.0 degrees apart). The normal picture carries the difference: its texels in those rows are tilted up to 74 degrees. A picture
tilted that far holds only where the page reads it texel by texel; where the page reads it shrunk (the seat's far view) the tilts average
out and the stored normal's shade shows. Turning the stored normal ALONE (the hair's builder's nC1, nC2) leaves the picture's old tilts
on a new ground, so the drawn normals go wrong the other way.
WHAT IT DOES: (1) reads, for every texel whose middle lies in a row that holds a named point, the normal the page draws there now (the
page's own frame: pipeline/heads/donnie/bake_normal.py frame() and shaded(), three's frame without tangents, green flipped);
(2) sets the point's stored normal: --to share (default) = the mean of those drawn normals weighted by the point's own weight in each
texel, so it is still what Brandon's surface draws, taken over the ground the rough point stands for; --to rows = the mean of its skin
rows' own normals; --to x,y,z; --part t = only t of the way from the stored normal (on the arc); (3) solves each of those texels again
so that it draws the normal of (1) on the new ground, and writes them 8-bit. Nothing else changes: no place of a point, no row, no
unwrapping, no colour texel, no shape, no other normal, no texel outside those rows.
IT SAYS: the point's normal before and after and the angles; texels written; each texel's tilt (drawn normal against the ground's) before
and after (middle, most); how far the 8-bit texel's drawn normal stands from the one wanted (middle, most); texels the picture cannot
hold (tilt over about 84 degrees: written flat, as bake_normal.py does). It judges nothing; a trial copy is never a head file.
"""
import argparse, hashlib, io, json, os, struct, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import bake_normal as bn
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--points', required=True); ap.add_argument('--to', default='share'); ap.add_argument('--part', type=float, default=1.0); ap.add_argument('--leave-the-picture', action='store_true'); ap.add_argument('--draw-the-ground', action='store_true'); ap.add_argument('--gutter', type=int, default=0)
ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--report'); a = ap.parse_args(); assert '/references/' not in a.glb and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); deg = lambda u, v: np.degrees(np.arccos(np.clip((bn.unit(u) * bn.unit(v)).sum(-1), -1, 1))); r3 = lambda v: [round(float(x), 4) for x in v]
R = bn.skin_of(a.glb, a.material); J, B = R['J'], bytearray(R['B']); P, N, UV, T = R['P'], R['N'].copy(), R['UV'], R['T']; part = R.get('part', np.zeros(len(P), int)); assert not R['tangents']
im = J['images'][R['image']]; bv = J['bufferViews'][im['bufferView']]; raw = bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]); pic8 = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).copy(); h, w = pic8.shape[:2]
pts = [int(p) for p in a.points.split(',')]; rep = dict(tool='pipeline/heads/donnie/tripo/normal_rebase.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), picture=dict(name=im.get('name'), size=[w, h], sha256=hashlib.sha256(raw).hexdigest()), to=a.to, part=a.part, points={})
rows = np.where(np.isin(T, pts).any(1))[0]; e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]; px = UV * np.array([w, h])
tx = {}   # (y, x) -> (row, weights): every texel whose middle lies in one of the rows
for t in rows:
    A, Bq, C = px[T[t]]; x0 = max(int(np.floor(min(A[0], Bq[0], C[0]) - 0.5)), 0); x1 = min(int(np.ceil(max(A[0], Bq[0], C[0]) + 0.5)), w); y0 = max(int(np.floor(min(A[1], Bq[1], C[1]) - 0.5)), 0); y1 = min(int(np.ceil(max(A[1], Bq[1], C[1]) + 0.5)), h)
    den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1]); assert abs(den) > 1e-9, 'row %d has no area on the picture' % t
    X, Y = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); w1 = ((X - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Y - A[1])) / den; w2 = ((Bq[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (Bq[1] - A[1])) / den; w0 = 1 - w1 - w2
    for j, i in zip(*np.nonzero((w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6))): tx.setdefault((y0 + int(j), x0 + int(i)), (int(t), (float(w0[j, i]), float(w1[j, i]), float(w2[j, i]))))
keys = sorted(tx); tt = np.array([tx[k][0] for k in keys]); wt = np.array([tx[k][1] for k in keys]); yy = np.array([k[0] for k in keys]); xx = np.array([k[1] for k in keys])
# is any of those texels also under a row that holds no named point? then it is shared and both would draw from it: said, not hidden
others = np.where(~np.isin(T, pts).any(1))[0]; shared = 0
for t in others:
    A, Bq, C = px[T[t]]
    if max(A[0], Bq[0], C[0]) < xx.min() or min(A[0], Bq[0], C[0]) > xx.max() + 1 or max(A[1], Bq[1], C[1]) < yy.min() or min(A[1], Bq[1], C[1]) > yy.max() + 1: continue
    den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1])
    if abs(den) < 1e-9: continue
    w1 = ((xx + 0.5 - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (yy + 0.5 - A[1])) / den; w2 = ((Bq[0] - A[0]) * (yy + 0.5 - A[1]) - (xx + 0.5 - A[0]) * (Bq[1] - A[1])) / den; shared += int(((1 - w1 - w2 > 1e-4) & (w1 > 1e-4) & (w2 > 1e-4)).sum())
N0 = N.copy(); No = bn.unit((N0[T[tt]] * wt[:, :, None]).sum(1)); Tr, Br = bn.frame(e1[tt], e2[tt], d1[tt], d2[tt], No); want = bn.shaded(Tr, Br, No, pic8[yy, xx] / 255.0, R['scale'], False)
fnorm = np.cross(e1, e2); skinrow = (part[T] != 6).all(1)
for p in pts:
    assert part[p] != 6, 'point %d is a hair point' % p; mine = np.isin(T[tt], [p]).any(1); wp = np.where(T[tt] == p, wt, 0).sum(1)
    if a.to == 'share': goal = bn.unit((want * wp[:, None]).sum(0))
    elif a.to == 'rows': goal = bn.unit(fnorm[np.where((T == p).any(1) & skinrow)[0]].sum(0))
    else: goal = bn.unit(np.array([float(v) for v in a.to.split(',')]))
    s0 = bn.unit(N0[p]); th = np.radians(float(deg(s0, goal))); new = goal if a.part >= 1 or th < 1e-9 else bn.unit(np.sin((1 - a.part) * th) / np.sin(th) * s0 + np.sin(a.part * th) / np.sin(th) * goal); N[p] = new
    rm = bn.unit(fnorm[np.where((T == p).any(1) & skinrow)[0]].sum(0))
    rep['points'][str(p)] = dict(placeMm=[round(float(v) * 1000, 2) for v in P[p]], rows=[int(t) for t in np.where((T == p).any(1))[0]], texelsOfItsRows=int(mine.sum()), normalBefore=r3(N0[p]), goal=r3(goal), normalAfter=r3(new), degBeforeToAfter=round(float(deg(N0[p], new)), 1),
                              degFromItsSkinRowsMeanBefore=round(float(deg(N0[p], rm)), 1), degFromItsSkinRowsMeanAfter=round(float(deg(new, rm)), 1), degFromTheMeanOfWhatItsTexelsDrawBefore=round(float(deg(N0[p], bn.unit((want * wp[:, None]).sum(0)))), 1), degFromTheMeanOfWhatItsTexelsDrawAfter=round(float(deg(new, bn.unit((want * wp[:, None]).sum(0)))), 1))
Nn = bn.unit((N[T[tt]] * wt[:, :, None]).sum(1)); Tn, Bn = bn.frame(e1[tt], e2[tt], d1[tt], d2[tt], Nn); M = np.stack([Tn, Bn, Nn], axis=2); good = np.abs(np.linalg.det(M)) > 1e-6
abc = np.zeros((len(tt), 3)); abc[:, 2] = 1.0; abc[good] = np.linalg.solve(M[good], want[good][:, :, None])[:, :, 0]; abc[:, 1] *= -1.0; over = abc[:, 2] < 0.1; abc[over] = (0.0, 0.0, 1.0); abc[:, :2] /= R['scale']; abc = bn.unit(abc)
new8 = np.clip(np.round((abc * 0.5 + 0.5) * 255), 0, 255).astype(np.uint8); back = bn.shaded(Tn, Bn, Nn, new8 / 255.0, R['scale'], False); err = deg(back, want); tilt0 = deg(No, want); tilt1 = deg(Nn, want); old8 = pic8[yy, xx].copy()
if a.leave_the_picture: new8 = old8.copy(); back = bn.shaded(Tn, Bn, Nn, new8 / 255.0, R['scale'], False); err = deg(back, want)   # the stored normal alone is turned: the picture's texels stay, so what they draw moves; err says by how much
gut = 0
if a.draw_the_ground:   # B2796 (2), B2807: every texel of those rows is written 128, 128, 255, so it draws the NEW ground (the stored normals mixed) and no longer the normal of (1); err says how far that stands from what was drawn before
    assert not a.leave_the_picture; new8 = np.zeros_like(old8); new8[:] = (128, 128, 255); back = bn.shaded(Tn, Bn, Nn, new8 / 255.0, R['scale'], False); err = deg(back, want)
    if a.gutter > 0:   # texels within --gutter of those, whose middle lies under NO row of the draw (the page mixes them in at the rows' edges), are written flat too
        have = set(zip(yy.tolist(), xx.tolist())); cand = sorted(set((y + dy, x + dx) for y, x in have for dy in range(-a.gutter, a.gutter + 1) for dx in range(-a.gutter, a.gutter + 1) if 0 <= y + dy < h and 0 <= x + dx < w) - have)
        cy = np.array([c[0] for c in cand]) + 0.5; cx = np.array([c[1] for c in cand]) + 0.5; under = np.zeros(len(cand), bool); A_, B_, C_ = px[T[:, 0]], px[T[:, 1]], px[T[:, 2]]
        near = np.where((np.maximum(np.maximum(A_[:, 0], B_[:, 0]), C_[:, 0]) >= cx.min()) & (np.minimum(np.minimum(A_[:, 0], B_[:, 0]), C_[:, 0]) <= cx.max()) & (np.maximum(np.maximum(A_[:, 1], B_[:, 1]), C_[:, 1]) >= cy.min()) & (np.minimum(np.minimum(A_[:, 1], B_[:, 1]), C_[:, 1]) <= cy.max()))[0]
        for t in near:
            A, Bq, C = px[T[t]]; den = (Bq[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (Bq[1] - A[1])
            if abs(den) < 1e-9: continue
            w1 = ((cx - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (cy - A[1])) / den; w2 = ((Bq[0] - A[0]) * (cy - A[1]) - (cx - A[0]) * (Bq[1] - A[1])) / den; under |= (1 - w1 - w2 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6)
        for (y, x), u in zip(cand, under):
            if not u and tuple(pic8[y, x]) != (128, 128, 255): pic8[y, x] = (128, 128, 255); gut += 1
pic8[yy, xx] = new8
q = lambda v: dict(middle=round(float(np.median(v)), 2), most=round(float(v.max()), 2))
rep.update(texels=dict(kind='the ground drawn: every texel of the rows 128, 128, 255' if a.draw_the_ground else 'the stored normal alone' if a.leave_the_picture else 'solved again to draw what they drew', gutterTexelsUnderNoRowWrittenFlat=gut, written=int(len(tt)), ofThemChanged=int((new8 != old8).any(1).sum()), alsoUnderARowThatHoldsNoNamedPoint=shared, thePictureCannotHoldWrittenFlat=int(over.sum()), flatBefore=int((old8 == (128, 128, 255)).all(1).sum()), tiltBeforeDeg=q(tilt0), tiltAfterDeg=q(tilt1), tiltOver45Before=int((tilt0 > 45).sum()), tiltOver45After=int((tilt1 > 45).sum()), drawnNormalFromTheOneWantedDeg=q(err), box_x0_y0_x1_y1=[int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())]))
# write: the points' NORMAL in place, then the picture
acc = J['accessors'][next(p for m in J['meshes'] for p in m['primitives'] if J['materials'][p['material']]['name'] == a.material)['attributes']['NORMAL']]; nbv = J['bufferViews'][acc['bufferView']]; assert acc['componentType'] == 5126; st = nbv.get('byteStride') or 12; off = nbv.get('byteOffset', 0) + acc.get('byteOffset', 0)
for p in pts: B[off + st * p:off + st * p + 12] = struct.pack('<3f', *[float(v) for v in N[p]])
png = bn.png_bytes(pic8); total = bn.glb_with_image(J, bytes(B), R['image'], png, 'image/png', a.out)
# read the written file again: what differs from the one read
R2 = bn.skin_of(a.out, a.material); J2 = R2['J']; im2 = J2['images'][R2['image']]; bv2 = J2['bufferViews'][im2['bufferView']]; pic2 = np.asarray(Image.open(io.BytesIO(bytes(R2['B'][bv2.get('byteOffset', 0):bv2.get('byteOffset', 0) + bv2['byteLength']]))).convert('RGB'))
orig = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')); dn = np.where(np.abs(R2['N'] - R['N']).max(1) > 1e-7)[0]
rep.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=total), check=dict(pointsWhoseNormalDiffers=[int(i) for i in dn], placesTheSame=bool(np.array_equal(R2['P'], R['P'])), rowsTheSame=bool(np.array_equal(R2['T'], R['T'])), unwrappingTheSame=bool(np.array_equal(R2['UV'], R['UV'])), texelsThatDiffer=int((pic2 != orig).any(2).sum()), texelsThatDifferOutsideTheRows=int((pic2 != orig).any(2).sum() - (pic2[yy, xx] != orig[yy, xx]).any(1).sum())), is_='a trial copy, never a head file')
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
