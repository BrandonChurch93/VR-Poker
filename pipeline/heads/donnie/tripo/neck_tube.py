#!/usr/bin/env python3
"""neck_tube.py: B1440 (5)(a): the tier's own neck under the ragged end of Brandon's file is laid again as a straight tube
(numpy, scipy). His file's surface does not move: only points of the head's own skin with none of his paint within --keep mm
of them at rest move. No point is added, no triangle, no place in the picture.

  python3 neck_tube.py --glb IN.glb --out OUT.glb --own N [--keep 2.5] [--under -118] [--slope 0.6] [--full 110] [--none 140]
                       [--report r.json]

WHAT IS THERE (measured on the head of 900b8e93): under his file's end the tier's own neck runs from the file's end at each
place round the neck to one ring of radius 62 mm at 220 mm under the eyes' line. So it tapers (78 mm at -158 to 62 at -198 at
his sides), it waves where his file's two lobes hang lower than its front (59.4 at -166, 65 at -182, 59 at -190 at 50 to 70
degrees), and a lobe's end stands as a ridge beside the neck (point row 311 on rough: two triangles under 1 px wide from the
seat, a pale pixel on them).

THE TUBE  about the neck's axis (x 0, z -92 mm), by the angle round it (0 = his front, +90 = his left):
  R(angle)      the tube's radius: where his file hangs low (its paint reaches under --low mm) the radius of his paint's lowest
                8 mm there, so the tube leaves each lobe flush and goes STRAIGHT DOWN from it; at his front and at his back,
                where his file has no neck, the ring's own radius as it is; between them a curve without overshoot (PCHIP);
                nowhere wider across than his file's two lobes are at their lowest ring.
  yEnd(angle)   where his paint ends, rEnd(angle) its radius there (both evened over 15 degrees).
  yRim(angle)   where the tube begins: yEnd less --slope times what his file's end stands outside the tube (the under-jaw goes
                on at that slope to the tube); never above yEnd.
  the profile   at each angle: his file's end -> (R, yRim) -> (R, the ring's height). A free point at the share t of the way
                from his file's end down to the ring (by its height before) goes to the same share of that profile's length;
                one that lands within 6 mm of the corner goes onto the corner. The ring's points go to R at the ring's height:
                no taper.
  --full/--none the change is whole within --full degrees of the front and fades to none at --none (the back of the neck,
                which the seat does not see, stays as it is).
  free points   welded points of the own skin under --under mm with no paint texel within --keep mm at rest, in the piece
                that hangs together with the lowest ring.
The moved points take the new surface's area-weighted normal; a point of his file keeps its own. In the normal picture every
PAINT texel on a triangle with a moved corner keeps the direction it shaded in before (written again for the triangle's new
frame); a fill texel stays flat. Shapes: the moved points keep their own shape rows (differences; none is touched).
No number here says how it looks.
"""
import sys, os, io, json, hashlib, argparse
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, neck_read as nr
from neck_normal import unit, frame, texel_tris
from PIL import Image

CX, CZ = 0.0, -92.0

def circ_smooth(deg, val, at, span):
    """the mean of val over the samples within span degrees of each `at` (round the circle), weights by a cosine bell"""
    d = (at[:, None] - deg[None, :] + 180.0) % 360.0 - 180.0; w = np.where(np.abs(d) < span, 0.5 + 0.5 * np.cos(np.pi * d / span), 0.0)
    s = w.sum(1); return np.where(s > 0, (w * val[None, :]).sum(1) / np.maximum(s, 1e-12), np.nan)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--own', type=int, required=True)
    ap.add_argument('--keep', type=float, default=2.5); ap.add_argument('--under', type=float, default=-118.0); ap.add_argument('--slope', type=float, default=0.6); ap.add_argument('--ease', type=float, default=0.0)
    ap.add_argument('--low', type=float, default=-182.0); ap.add_argument('--full', type=float, default=110.0); ap.add_argument('--none', type=float, default=140.0); ap.add_argument('--report'); o = ap.parse_args()
    J, B = glbedit.load(o.glb); sha0 = hashlib.sha256(open(o.glb, 'rb').read()).hexdigest(); m = glbedit.read(J, B, 'head')
    P = m['P'].astype(np.float64) * 1000.0; N0 = unit(m['N'].astype(np.float64)); UV = m['UV'].astype(np.float64); Tall = m['T']; T = Tall[:o.own]
    L = nr.the_line(o.glb, o.own); W = L['W']; pp = L['pos'][L['paint']]; tp = cKDTree(pp)
    _, w = np.unique(np.round(P / 0.01).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); nw = w.max() + 1
    rep = np.zeros((nw, 3)); rep[w] = P; Tw = w[T]; ok = (Tw[:, 0] != Tw[:, 1]) & (Tw[:, 1] != Tw[:, 2]) & (Tw[:, 0] != Tw[:, 2]); Tw = Tw[ok]
    Tw = Tw[np.unique(np.sort(Tw, 1), axis=0, return_index=True)[1]]; used = np.zeros(nw, bool); used[np.unique(Tw)] = True
    E = np.sort(np.concatenate([Tw[:, [0, 1]], Tw[:, [1, 2]], Tw[:, [2, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True)
    op = np.zeros(nw, bool); op[u[c == 1].ravel()] = True; ring = op & (rep[:, 1] < -210.0); Y0 = float(np.median(rep[ring, 1])); r_ring = float(np.median(np.hypot(rep[ring, 0] - CX, rep[ring, 2] - CZ)))
    ang = np.degrees(np.arctan2(rep[:, 0] - CX, rep[:, 2] - CZ)); rad = np.hypot(rep[:, 0] - CX, rep[:, 2] - CZ)
    dpaint = tp.query(rep)[0]; free = used & (rep[:, 1] < o.under) & (dpaint > o.keep) & (~op | ring)
    # only the piece of free skin that hangs on the ring is the neck (the skin inside the mouth has no paint near it either)
    ee = u[free[u[:, 0]] & free[u[:, 1]]]; lab = np.arange(nw)
    for _ in range(nw):
        l2 = lab.copy(); np.minimum.at(l2, ee[:, 0], lab[ee[:, 1]]); np.minimum.at(l2, ee[:, 1], lab[ee[:, 0]])
        if np.array_equal(l2, lab): break
        lab = l2
    left_out = int((free & ~np.isin(lab, np.unique(lab[ring]))).sum()); free &= np.isin(lab, np.unique(lab[ring]))
    # his file's end round the neck, in bins of 5 degrees
    pa = np.degrees(np.arctan2(pp[:, 0] - CX, pp[:, 2] - CZ)); pr = np.hypot(pp[:, 0] - CX, pp[:, 2] - CZ); under = pp[:, 1] < -100.0
    bins = np.arange(-180.0, 180.0, 5.0) + 2.5; yb = np.full(len(bins), np.nan); rb = np.full(len(bins), np.nan)
    for i, a in enumerate(bins):
        k = under & (np.abs(pa - a) <= 2.5)
        if k.sum() >= 20:
            yl = np.quantile(pp[k, 1], 0.02); kk = k & (pp[:, 1] < yl + 8.0); yb[i] = yl; rb[i] = pr[kk].mean()
    has = np.isfinite(yb); lobe = has & (yb < o.low)
    y_end = lambda a: circ_smooth(bins[has], yb[has], a, 15.0); r_end = lambda a: circ_smooth(bins[has], rb[has], a, 15.0)
    kn = [(-180.0, r_ring), (180.0, r_ring)] + [(float(a), float(r)) for a, r in zip(bins[lobe], rb[lobe])]
    la = bins[lobe]
    if not ((la > -20) & (la < 20)).any(): kn.append((0.0, r_ring))
    kn = sorted(kn); ka = np.array([k[0] for k in kn]); kr = np.array([k[1] for k in kn]); ks = circ_smooth(ka[1:-1], kr[1:-1], ka[1:-1], 7.5); kr[1:-1] = np.where(np.isfinite(ks), ks, kr[1:-1])
    Rp = PchipInterpolator(ka, kr); lx = rb[lobe] * np.sin(np.radians(bins[lobe])); x_left = float(lx.max()); x_right = float(-lx.min())      # his file's width at its lowest ring: the tube is no wider
    def Rf(a_):
        a_ = np.asarray(a_, float); sn = np.sin(np.radians(a_)); lim = np.where(sn > 1e-6, x_left / np.maximum(sn, 1e-6), np.where(sn < -1e-6, x_right / np.maximum(-sn, 1e-6), np.inf)); return np.minimum(Rp(a_), lim)
    def profile(a):
        R = Rf(a); ye = y_end(a); re = r_end(a); ye = np.where(np.isfinite(ye), ye, o.under); re = np.where(np.isfinite(re), re, R)
        out = np.maximum(re - R, 0.0); yr = np.maximum(ye - o.slope * out - 1.0, Y0 + 4.0); return R, ye, np.maximum(re, R), yr
    fi = np.nonzero(free)[0]; a = ang[fi]; R, ye, re, yr = profile(a)
    t = np.clip((ye - rep[fi, 1]) / np.maximum(ye - Y0, 1e-6), 0.0, 1.0)
    l1 = np.hypot(re - R, ye - yr); l2 = yr - Y0; s = t * (l1 + l2)
    on1 = s < l1; f1 = np.where(l1 > 1e-6, s / np.maximum(l1, 1e-6), 1.0); nr_ = np.where(on1, re + (R - re) * f1, R); ny = np.where(on1, ye + (yr - ye) * f1, yr - (s - l1))
    if o.ease > 0:                                                # the corner where the slope meets the tube is eased: a curve from --ease mm up the slope to --ease mm down the tube (never past half of either)
        f = np.minimum(o.ease, np.minimum(0.5 * l1, 0.5 * l2)); inc = (np.abs(s - l1) < f) & (f > 1e-6) & ~ring[fi]; uu = np.clip((s - (l1 - f)) / np.maximum(2 * f, 1e-6), 0, 1)
        g = np.where(l1 > 1e-6, f / np.maximum(l1, 1e-6), 0.0); ar, ay = R + (re - R) * g, yr + (ye - yr) * g; br, by = R, yr - f
        cr = (1 - uu) ** 2 * ar + 2 * uu * (1 - uu) * R + uu ** 2 * br; cy = (1 - uu) ** 2 * ay + 2 * uu * (1 - uu) * yr + uu ** 2 * by; nr_ = np.where(inc, cr, nr_); ny = np.where(inc, cy, ny)
    else:
        snap = (np.abs(s - l1) < 6.0) & ~ring[fi]; nr_[snap] = R[snap]; ny[snap] = yr[snap]
    nr_[ring[fi]] = R[ring[fi]]; ny[ring[fi]] = Y0
    blend = 1.0 - np.clip((np.abs(a) - o.full) / max(o.none - o.full, 1e-6), 0.0, 1.0); blend = blend * blend * (3 - 2 * blend)
    X = rep.copy(); tgt = np.stack([CX + nr_ * np.sin(np.radians(a)), ny, CZ + nr_ * np.cos(np.radians(a))], 1); X[fi] = rep[fi] + (tgt - rep[fi]) * blend[:, None]
    move = np.linalg.norm(X - rep, axis=1); moved_w = move > 1e-6
    ownpt = np.zeros(len(P), bool); ownpt[np.unique(T)] = True; mv = moved_w[w] & ownpt
    P2 = P.copy(); P2[mv] = X[w[mv]]
    # a point of another part of the draw that stood on a moved point goes with it (none is expected)
    other = moved_w[w] & ~ownpt; P2[other] = X[w[other]]
    fn = np.cross(X[Tw[:, 1]] - X[Tw[:, 0]], X[Tw[:, 2]] - X[Tw[:, 0]]); acc = np.zeros((nw, 3))
    for k in range(3): np.add.at(acc, Tw[:, k], fn)
    Nn = unit(acc); N2 = N0.copy(); turn = np.degrees(np.arccos(np.clip((N2[mv] * Nn[w[mv]]).sum(1), -1, 1))); N2[mv] = Nn[w[mv]]
    # the normal picture: paint texels on triangles with a moved corner keep the direction they shaded in
    mat = next(x for x in J['materials'] if x['name'] == 'donnie_clay_face'); ntx = mat['normalTexture']; scale = float(ntx.get('scale', 1.0)); ii = J['textures'][ntx['index']]['source']
    bv = J['bufferViews'][J['images'][ii]['bufferView']]; o0 = bv.get('byteOffset', 0); im = Image.open(io.BytesIO(B[o0:o0 + bv['byteLength']])); fmt = im.format
    pic = np.array(im.convert('RGB')).astype(np.float64) / 255.0; assert pic.shape[0] == W
    rows = np.nonzero(mv[T].any(1))[0]; tid, bc = texel_tris(UV, Tall, rows, W); sel = (tid >= 0) & L['paint']; ys, xs = np.nonzero(sel); tt = tid[ys, xs]; b = bc[ys, xs]
    d1 = UV[Tall[:, 1]] - UV[Tall[:, 0]]; d2 = UV[Tall[:, 2]] - UV[Tall[:, 0]]
    def fr(Pp, Nn_):
        e1 = Pp[Tall[tt, 1]] - Pp[Tall[tt, 0]]; e2 = Pp[Tall[tt, 2]] - Pp[Tall[tt, 0]]; No = unit((Nn_[Tall[tt]] * b[:, :, None]).sum(1)); Tr, Br = frame(e1, e2, d1[tt], d2[tt], No); return No, Tr, Br
    new = pic.copy(); n_tex = int(len(ys)); err = np.zeros(0); swing = np.zeros(0); border = np.zeros((W, W), bool); changed = np.zeros((W, W), bool); pshift = np.zeros(0)
    if n_tex:
        No, Tr, Br = fr(P, N0); mm_ = pic[ys, xs] * 2 - 1; S = unit(Tr * (mm_[:, :1] * scale) + Br * (mm_[:, 1:2] * scale * -1.0) + No * mm_[:, 2:3])
        No2, Tr2, Br2 = fr(P2, N2); M = np.stack([Tr2, Br2, No2], axis=2); good = np.abs(np.linalg.det(M)) > 1e-6; abc = np.zeros((n_tex, 3)); abc[:, 2] = 1.0
        abc[good] = np.linalg.solve(M[good], S[good][:, :, None])[:, :, 0]; abc[:, 1] *= -1.0; over = abc[:, 2] < 0.1; abc[over] = (0.0, 0.0, 1.0); abc[:, :2] /= scale; abc = unit(abc)
        new[ys, xs] = abc * 0.5 + 0.5; changed[ys, xs] = True
        back_ = np.round(new[ys, xs] * 255) / 255 * 2 - 1; got = unit(Tr2 * (back_[:, :1] * scale) + Br2 * (back_[:, 1:2] * scale * -1.0) + No2 * back_[:, 2:3])
        err = np.degrees(np.arccos(np.clip((got * S).sum(1), -1, 1)))[good & ~over]; swing = np.degrees(np.arccos(np.clip((No * No2).sum(1), -1, 1)))
        pshift = np.linalg.norm(((P2 - P)[Tall[tt]] * b[:, :, None]).sum(1), axis=1)
        allt, _ = texel_tris(UV, Tall, np.arange(len(Tall)), W); dd, (iy, ix) = ndi.distance_transform_edt(~changed, return_indices=True); border = (allt < 0) & (dd <= 2); new[border] = new[iy[border], ix[border]]
    out8 = np.clip(np.rint(new * 255), 0, 255).astype(np.uint8); buf = io.BytesIO()
    if fmt == 'PNG': Image.fromarray(out8).save(buf, 'PNG', optimize=True)
    else: Image.fromarray(out8).save(buf, 'JPEG', qtables=im.quantization, subsampling=0, optimize=True)
    back = np.array(Image.open(io.BytesIO(buf.getvalue())).convert('RGB')).astype(int); untouched = ~(changed | border); diff = np.abs(back - np.rint(pic * 255).astype(int)).max(2)
    m2 = dict(m); m2['P'] = (P2 / 1000.0).astype(np.float32); m2['N'] = N2.astype(np.float32)
    J2, B2 = glbedit.replace(J, B, 'head', m2); blobs = glbedit._views(J2, B2); bvi = J2['images'][ii]['bufferView']; was = len(blobs[bvi])
    if n_tex: blobs[bvi] = buf.getvalue(); B2 = glbedit._pack(J2, blobs)
    glbedit.save(o.out, J2, B2)
    q = lambda v: [round(float(x), 2) for x in np.quantile(v, [0.5, 0.9, 1.0])] if len(v) else None
    xr = X[ring]; xs_all = X[fi]
    def width(y0, y1, Q): k = (Q[:, 1] >= y0) & (Q[:, 1] < y1); return round(float(Q[k, 0].max() - Q[k, 0].min()), 1) if k.any() else None
    samp = np.arange(-120.0, 121.0, 20.0); Rs, yes, res, yrs = profile(samp)
    out = dict(tool='pipeline/heads/donnie/tripo/neck_tube.py', glb=os.path.basename(o.glb), sha256Before=sha0, sha256After=hashlib.sha256(open(o.out, 'rb').read()).hexdigest(), bytesAfter=os.path.getsize(o.out),
               own=o.own, keepMm=o.keep, underMm=o.under, slope=o.slope, easeMm=o.ease, lowMm=o.low, fullDeg=o.full, noneDeg=o.none, ringHeightMm=round(Y0, 2), ringRadiusBeforeMm=round(r_ring, 2),
               freeWeldedPoints=int(free.sum()), freePointsNotOfTheNeckLeftAlone=left_out, pointRowsMoved=int(mv.sum()), pointRowsOfOtherPartsMoved=int(other.sum()), moveMm_50_90_100=q(move[fi]), normalsTurnDeg_50_90_100=q(turn),
               nearestPaintOfAMovedPointMm=round(float(dpaint[fi][move[fi] > 1e-6].min()), 2) if (move[fi] > 1e-6).any() else None,
               lobeBinsDeg=[float(v) for v in bins[lobe]], byAngle=[dict(deg=float(a_), tubeRadius=round(float(r_), 1), hisPaintEndsAt=round(float(y_), 1), hisPaintsRadiusThere=round(float(e_), 1), tubeBeginsAt=round(float(b_), 1)) for a_, r_, y_, e_, b_ in zip(samp, Rs, yes, res, yrs)],
               hisFilesWidthAtItsLowestRingMm=round(x_left + x_right, 1), ringWidthAcrossMm=dict(before=round(float(rep[ring, 0].max() - rep[ring, 0].min()), 1), after=round(float(xr[:, 0].max() - xr[:, 0].min()), 1)),
               ringDepthMm=dict(before=round(float(rep[ring, 2].max() - rep[ring, 2].min()), 1), after=round(float(xr[:, 2].max() - xr[:, 2].min()), 1)),
               normalPicture=dict(image=int(ii), format=fmt, bytesBefore=was, bytesAfter=len(buf.getvalue()) if n_tex else was, paintTexelsWrittenAgain=n_tex, border=int(border.sum()),
                                  theirPlacesMovedMm_50_90_100=q(pshift), theirFramesSwungDeg_50_90_100=q(swing), writtenBackErrorDeg_50_90_100=q(err),
                                  texelsOutsideTheChangeThatDifferAfterEncoding=dict(count=int((diff[untouched] > 0).sum()), most=int(diff[untouched].max()), over2=int((diff[untouched] > 2).sum()))))
    if o.report: json.dump(out, open(o.report, 'w'), indent=1)
    print(json.dumps(out))

if __name__ == '__main__':
    main()
