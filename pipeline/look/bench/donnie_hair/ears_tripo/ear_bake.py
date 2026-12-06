"""Both ears of one tier: the reduced pieces (ear_reduce.py) given his normals, their rim turned under, their charts packed into one tile, and his own colour and
normals read onto the tile from his surface (ear_cut.py's sub-surface, with his unwrapping) (B1184 (1)).

    python3 ear_bake.py --work <folder of ear_cut / ear_low> --his <folder of his image0.jpg image1.jpg image2.png> --name donnie --tier film --tile 2048,295
        --density 4.15 [--pad 8 --over 2 --under 0.3 --ramp 2.5] --out <folder outside git>

The tile is a rectangle of texels free in the head's own picture (so the piece can ride in the head's draw), and is also the piece's own picture.
- A point's normal is his surface's own at the point's nearest place (the mean of his normals at a welded place, carried across his triangle).
- The rim turned under: a point whose nearest place lies on the margin (beyond what the head's hole uncovers) goes --under mm x smoothstep(distance to the core / --ramp)
  inward along that normal, so the head's own skin (and his hair) lies over it there and the two do not stand at one depth.
- The charts (an outer face in two halves on film, the back) are turned to stand least wide under the tile's height and laid side by side; --density texels a mm is
  lowered until they fit.
- Each texel is the mean of over x over places in it that lie on a triangle; each place is taken to its nearest place on his surface; his colour picture is read
  there (meaned in linear light) and his normal picture, turned into space by his own unwrapping the way three.js does with no TANGENT (T = s (N x Pv), B = s (N x Pu),
  s the sign of the unwrapped triangle's winding negated; glTF's green up) and written in the piece's own frame by the same rule. Texels within --pad of a chart take
  their nearest drawn texel.
A point welded by ear_reduce.py (--head) is not turned under and takes the head's own normal at its point.
Writes <out>/<name>_ears.<tier>.npz (co in the head's metres, no, uv in the tile with v down, tri, side, chart, under; rim; weld: the head's point a point stands on, -1 none), .colour.png, .normal.png (RGBA, alpha 255
where drawn or padded), .rough.png (his third picture, image1.jpg, read the same way: green his roughness, blue his metal), .glb (one mesh `ears`, one material <name>_clay_ear with the two pictures as PNG), and .json (what was measured).
"""
import argparse, json, os, sys, io, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import ear_glbio as glbio, ear_surf  # noqa: E402
Image.MAX_IMAGE_PIXELS = None


def frame(Pa, Pb, Pc, ua, ub, uc, N):
    """three.js's tangent frame with no TANGENT, for a triangle's corners and unwrapping (v down) and the normal N at each place: T, B (scaled as there)"""
    e1 = Pb - Pa; e2 = Pc - Pa; d1 = ub - ua; d2 = uc - ua; det = d1[..., 0] * d2[..., 1] - d2[..., 0] * d1[..., 1]; ok = np.abs(det) > 1e-20; di = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0)
    Pu = (e1 * d2[..., 1:2] - e2 * d1[..., 1:2]) * di[..., None]; Pv = (e2 * d1[..., 0:1] - e1 * d2[..., 0:1]) * di[..., None]
    sg = -np.sign(det)[..., None]; T = sg * np.cross(N, Pv); B = sg * np.cross(N, Pu)
    s = 1.0 / np.sqrt(np.maximum(np.maximum((T * T).sum(-1), (B * B).sum(-1)), 1e-30)); return T * s[..., None], B * s[..., None]


def bilinear(img, u, v):
    h, w = img.shape[:2]; x = np.clip(u * w - 0.5, 0, w - 1.001); y = np.clip(v * h - 0.5, 0, h - 1.001); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (img[y0, x0] * (1 - fx) + img[y0, x0 + 1] * fx) * (1 - fy) + (img[y0 + 1, x0] * (1 - fx) + img[y0 + 1, x0 + 1] * fx) * fy


def main():
    ap = argparse.ArgumentParser()
    for k in ('work', 'his', 'name', 'tier', 'tile', 'out'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--density', type=float, default=4.15); ap.add_argument('--pad', type=int, default=8); ap.add_argument('--over', type=int, default=2)
    ap.add_argument('--under', type=float, default=0.3); ap.add_argument('--weldToHis', type=float, default=0.0); ap.add_argument('--ramp', type=float, default=2.5); ap.add_argument('--roughness', type=float, default=0.72)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); TW, TH = [int(v) for v in a.tile.split(',')]
    sides = []; said = dict(tool='ear_bake.py', tier=a.tier, tilePx=[TW, TH], sides={})
    for si, nm in enumerate(('hisLeft', 'hisRight')):
        C = np.load(os.path.join(a.work, 'ear_cut.%s.%s.npz' % (a.tier, nm))); L = np.load(os.path.join(a.work, 'ear_low.%s.%s.npz' % (a.tier, nm)))
        hco = C['co'].astype(np.float64); htri = C['tri'].astype(np.int64); hno = C['no'].astype(np.float64); S = ear_surf.Surf(hco, htri)
        co = L['co'].astype(np.float64); tri = L['tri'].astype(np.int64); uvc = L['uvc'].astype(np.float64); chart = L['chart'].astype(int)
        d0, cp, tr = S.closest(co)
        # his normal at the nearest place
        A, B_, Cc = hco[htri[tr, 0]], hco[htri[tr, 1]], hco[htri[tr, 2]]; v0 = B_ - A; v1 = Cc - A; v2 = cp - A
        d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1); den = np.maximum(d00 * d11 - d01 * d01, 1e-30)
        bv = (d11 * d20 - d01 * d21) / den; bw = (d00 * d21 - d01 * d20) / den; bu = 1 - bv - bw
        no = hno[htri[tr, 0]] * bu[:, None] + hno[htri[tr, 1]] * bv[:, None] + hno[htri[tr, 2]] * bw[:, None]; no /= np.maximum(np.linalg.norm(no, axis=1, keepdims=True), 1e-12)
        core = C['core'].astype(bool); ct = cKDTree(hco[np.unique(htri[core])]); dc, _ = ct.query(co); x = np.clip(dc / a.ramp, 0, 1); depth = np.where(core[tr], 0.0, a.under * x * x * (3 - 2 * x))
        weld = L['weld'].astype(np.int64) if 'weld' in L.files else np.full(len(co), -1, np.int64)
        if (weld >= 0).any(): depth[weld >= 0] = 0.0; no[weld >= 0] = L['weldNo'][weld >= 0]    # a welded point is the head's own: its place and its normal
        wmv = np.zeros(len(co), bool)
        if a.weldToHis > 0:  # a welded pair (the piece's point and the head's edge point under it) is set ON his surface where the head's point stands within --weldToHis mm of it: its place and his normal there
            hn0 = hno[htri[tr, 0]] * bu[:, None] + hno[htri[tr, 1]] * bv[:, None] + hno[htri[tr, 2]] * bw[:, None]; hn0 /= np.maximum(np.linalg.norm(hn0, axis=1, keepdims=True), 1e-12)
            wmv = (weld >= 0) & (d0 < a.weldToHis); co = co.copy(); co[wmv] = cp[wmv]; no[wmv] = hn0[wmv]
        co1 = co - no * depth[:, None]; d1, _, _ = S.closest(co1)
        # the rim's points
        tu_ = tri[np.unique(np.sort(tri, 1), axis=0, return_index=True)[1]]; e = np.sort(np.r_[tu_[:, [0, 1]], tu_[:, [1, 2]], tu_[:, [2, 0]]], axis=1); ue, cnt = np.unique(e, axis=0, return_counts=True); rim = np.unique(ue[cnt == 1])
        ar = 0.5 * np.linalg.norm(np.cross(co1[tri[:, 1]] - co1[tri[:, 0]], co1[tri[:, 2]] - co1[tri[:, 0]]), axis=1)
        e1 = uvc[:, 1] - uvc[:, 0]; e2 = uvc[:, 2] - uvc[:, 0]; a2 = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
        sides.append(dict(nm=nm, S=S, hco=hco, htri=htri, hno=hno, huv=C['uvc'].astype(np.float64), co0=co, co=co1, no=no, tri=tri, uvc=uvc, chart=chart, depth=depth, rim=rim, area=ar, a2=a2, core=core, weld=weld, wmv=wmv, wmm=d0))
        st = lambda d: dict(meanMm=round(float(d.mean()), 3), p95Mm=round(float(np.percentile(d, 95)), 3), mostMm=round(float(d.max()), 3))
        said['sides'][nm] = dict(points=int(len(co)), triangles=int(len(tri)), areaMm2=round(float(ar.sum()), 1), pointsOnTheRim=int(len(rim)), pointsWeldedToTheHeadsEdge=int((weld >= 0).sum()), pointsTurnedUnder=int((depth > 0).sum()), mostTurnedUnderMm=round(float(depth.max()), 3),
                                 toHisSurfaceAsReduced=st(d0), toHisSurfaceWithTheRimTurnedUnder=st(d1), toHisSurfacePointsNotTurnedUnder=st(d0[depth == 0]), weldedPairsSetOnHisSurface=dict(pairs=int(wmv.sum()), theHeadsPointMovesMm_mean_most=[round(float(d0[wmv].mean()), 3), round(float(d0[wmv].max()), 3)] if wmv.any() else None, weldedPointsLeftWhereTheHeadIs=int(((weld >= 0) & ~wmv).sum())), reduce=json.loads(str(L['said'])))
    # ---- the charts in mm, turned and packed
    charts = []
    for si, s in enumerate(sides):
        for k in np.unique(s['chart']):
            m = s['chart'] == k; sc = np.sqrt(s['area'][m].sum() / s['a2'][m].sum()); charts.append(dict(side=si, k=int(k), m=m, uv=s['uvc'][m] * sc * [1, -1]))   # mm; v turned down
    H_mm = lambda den: (TH - 2 * a.pad) / den
    def lay(den):
        x = a.pad; out = []
        for c in sorted(charts, key=lambda c: -np.ptp(c['uv'].reshape(-1, 2), axis=0).prod()):
            p = c['uv'].reshape(-1, 2); best = None
            for ang in np.arange(0, 180, 1.0):
                r = np.radians(ang); R = np.array([[np.cos(r), -np.sin(r)], [np.sin(r), np.cos(r)]]); q = p @ R.T; w, h = np.ptp(q, axis=0)
                if h <= H_mm(den) and (best is None or w < best[0]): best = (w, ang, R, q.min(0), h)
            if best is None: return None
            w, ang, R, lo, h = best; out.append((c, R, lo, x, ang, w, h)); x += int(np.ceil(w * den)) + a.pad
        return out if x <= TW else None
    den = a.density
    while True:
        L_ = lay(den)
        if L_: break
        den *= 0.98
    said['texelsAMm'] = round(den, 3); said['texelsAMmAsked'] = a.density; said['charts'] = []
    for s in sides: s['uv'] = np.zeros((len(s['tri']), 3, 2))
    for c, R, lo, x, ang, w, h in L_:
        q = ((c['uv'].reshape(-1, 2) @ R.T) - lo) * den + [x, a.pad]; sides[c['side']]['uv'][c['m']] = q.reshape(-1, 3, 2)
        said['charts'].append(dict(side=sides[c['side']]['nm'], chart=['outer', 'back', 'outer, lower half'][c['k']], triangles=int(c['m'].sum()), turnedDeg=float(ang), boxMm=[round(float(w), 1), round(float(h), 1)], atPx=[int(x), a.pad], sizePx=[int(np.ceil(w * den)), int(np.ceil(h * den))]))
    # ---- the texels
    his_c = np.asarray(Image.open(os.path.join(a.his, 'image0.jpg')).convert('RGB'), np.float32) / 255.0; his_c = np.where(his_c <= 0.04045, his_c / 12.92, ((his_c + 0.055) / 1.055) ** 2.4)
    his_n = np.asarray(Image.open(os.path.join(a.his, 'image2.png')).convert('RGB'), np.float32) / 255.0 * 2 - 1; his_r = np.asarray(Image.open(os.path.join(a.his, 'image1.jpg')).convert('RGB'), np.float32) / 255.0
    O = a.over; acc_c = np.zeros((TH, TW, 3)); acc_n = np.zeros((TH, TW, 3)); acc_w = np.zeros((TH, TW)); acc_r = np.zeros((TH, TW, 3)); lean = []; behind = 0; nsamp = 0
    for si, s in enumerate(sides):
        px, py, tt, bb = [], [], [], []
        for ti in range(len(s['tri'])):
            p = s['uv'][ti] * O; lo = np.floor(p.min(0)).astype(int); hi = np.ceil(p.max(0)).astype(int); xs = np.arange(max(lo[0], 0), min(hi[0], TW * O - 1) + 1); ys = np.arange(max(lo[1], 0), min(hi[1], TH * O - 1) + 1)
            if not len(xs) or not len(ys): continue
            X, Y = np.meshgrid(xs + 0.5, ys + 0.5); X = X.ravel(); Y = Y.ravel(); v0 = p[1] - p[0]; v1 = p[2] - p[0]; dd = v0[0] * v1[1] - v1[0] * v0[1]
            if abs(dd) < 1e-12: continue
            b1 = ((X - p[0, 0]) * v1[1] - v1[0] * (Y - p[0, 1])) / dd; b2 = (v0[0] * (Y - p[0, 1]) - (X - p[0, 0]) * v0[1]) / dd; b0 = 1 - b1 - b2; ins = (b0 >= -1e-9) & (b1 >= -1e-9) & (b2 >= -1e-9)
            px.append(X[ins]); py.append(Y[ins]); tt.append(np.full(int(ins.sum()), ti)); bb.append(np.c_[b0[ins], b1[ins], b2[ins]])
        px = np.concatenate(px); py = np.concatenate(py); tt = np.concatenate(tt); bb = np.concatenate(bb); tri = s['tri'][tt]
        P0 = (s['co0'][tri] * bb[:, :, None]).sum(1); Nl = (s['no'][tri] * bb[:, :, None]).sum(1); Nl /= np.maximum(np.linalg.norm(Nl, axis=1, keepdims=True), 1e-12)
        Sq = ear_surf.Surf(s['hco'], s['htri'], k=5); dq = np.zeros(len(P0)); cq = np.zeros((len(P0), 3)); tq = np.zeros(len(P0), np.int64)
        for i in range(0, len(P0), 250000): dq[i:i + 250000], cq[i:i + 250000], tq[i:i + 250000] = Sq.closest(P0[i:i + 250000])
        ht = s['htri'][tq]; A, B_, Cc = s['hco'][ht[:, 0]], s['hco'][ht[:, 1]], s['hco'][ht[:, 2]]; v0 = B_ - A; v1 = Cc - A; v2 = cq - A
        d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1); dn = np.maximum(d00 * d11 - d01 * d01, 1e-30)
        hv = (d11 * d20 - d01 * d21) / dn; hw = (d00 * d21 - d01 * d20) / dn; hu = 1 - hv - hw; hb = np.c_[hu, hv, hw]
        huv = (s['huv'][tq] * hb[:, :, None]).sum(1); Nh = (s['hno'][ht] * hb[:, :, None]).sum(1); Nh /= np.maximum(np.linalg.norm(Nh, axis=1, keepdims=True), 1e-12)
        col = bilinear(his_c, huv[:, 0], huv[:, 1]); mh = bilinear(his_n, huv[:, 0], huv[:, 1]); mh /= np.maximum(np.linalg.norm(mh, axis=1, keepdims=True), 1e-12); rr = bilinear(his_r, huv[:, 0], huv[:, 1])
        Th, Bh = frame(A, B_, Cc, s['huv'][tq][:, 0], s['huv'][tq][:, 1], s['huv'][tq][:, 2], Nh); nw = Th * mh[:, 0:1] + Bh * mh[:, 1:2] + Nh * mh[:, 2:3]; nw /= np.maximum(np.linalg.norm(nw, axis=1, keepdims=True), 1e-12)
        Tl, Bl = frame(s['co'][tri[:, 0]], s['co'][tri[:, 1]], s['co'][tri[:, 2]], s['uv'][tt][:, 0], s['uv'][tt][:, 1], s['uv'][tt][:, 2], Nl)
        Mx = np.stack([Tl, Bl, Nl], axis=2); ml = np.linalg.solve(Mx, nw[:, :, None])[:, :, 0]; ml /= np.maximum(np.linalg.norm(ml, axis=1, keepdims=True), 1e-12)
        behind += int((ml[:, 2] <= 0.05).sum()); ml[:, 2] = np.maximum(ml[:, 2], 0.05); ml /= np.linalg.norm(ml, axis=1, keepdims=True); lean.append(np.degrees(np.arccos(np.clip(ml[:, 2], -1, 1)))); nsamp += len(ml)
        ix = (px / O).astype(int); iy = (py / O).astype(int); np.add.at(acc_c, (iy, ix), col); np.add.at(acc_n, (iy, ix), ml); np.add.at(acc_w, (iy, ix), 1.0); np.add.at(acc_r, (iy, ix), rr)
        said['sides'][s['nm']]['placesRead'] = int(len(ml)); said['sides'][s['nm']]['placesToHisSurfaceMm_mean_most'] = [round(float(dq.mean()), 3), round(float(dq.max()), 3)]
        said['sides'][s['nm']]['hisRoughnessThere_mean'] = round(float(rr[:, 1].mean()), 3); said['sides'][s['nm']]['hisNormalPictureLeansFromHisSurface_deg_mean_p99'] = [round(float(np.degrees(np.arccos(np.clip(mh[:, 2], -1, 1))).mean()), 2), round(float(np.percentile(np.degrees(np.arccos(np.clip(mh[:, 2], -1, 1))), 99)), 2)]
    drawn = acc_w > 0; c = acc_c / np.maximum(acc_w, 1)[:, :, None]; n = acc_n / np.maximum(np.linalg.norm(acc_n, axis=2, keepdims=True), 1e-12); n[~drawn] = (0, 0, 1)
    dist, (iy, ix) = ndimage.distance_transform_edt(~drawn, return_indices=True); padm = (dist <= a.pad); c = c[iy, ix]; n = n[iy, ix]; alpha = (padm * 255).astype(np.uint8)
    c8 = np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - 0.055) * 255), 0, 255).astype(np.uint8); n8 = np.clip(np.round((n * 0.5 + 0.5) * 255), 0, 255).astype(np.uint8)
    c8[~padm] = 0; n8[~padm] = (128, 128, 255); stem = os.path.join(a.out, '%s_ears.%s' % (a.name, a.tier))
    r8 = np.clip(np.round((acc_r / np.maximum(acc_w, 1)[:, :, None])[iy, ix] * 255), 0, 255).astype(np.uint8); r8[~padm] = 0; Image.fromarray(np.dstack([r8, alpha])).save(stem + '.rough.png', optimize=True)
    Image.fromarray(np.dstack([c8, alpha])).save(stem + '.colour.png', optimize=True); Image.fromarray(np.dstack([n8, alpha])).save(stem + '.normal.png', optimize=True)
    lean = np.concatenate(lean); said['texels'] = dict(drawn=int(drawn.sum()), padded=int(padm.sum() - drawn.sum()), placesRead=nsamp, placesWhoseNormalStoodBehindThePiece=behind, theWrittenNormalLeansFromThePiece_deg_mean_p99_most=[round(float(lean.mean()), 2), round(float(np.percentile(lean, 99)), 2), round(float(lean.max()), 2)],
                          hisRoughnessOnTheEars_mean=round(float(acc_r[drawn][:, 1].sum() / acc_w[drawn].sum()), 3), hisThirdPictureOnTheEars_meanOfEachChannel=[round(float(acc_r[drawn][:, k].sum() / acc_w[drawn].sum()), 3) for k in range(3)], theHeadsOwnRoughnessFactor=a.roughness)
    # ---- one point for each (place, unwrapping) pair, both ears in one list
    Ps, Ns, UVs, Ts, side, ch, und, rims, wds, wmvs = [], [], [], [], [], [], [], [], [], []; base = 0
    for si, s in enumerate(sides):
        q = np.c_[s['tri'].ravel(), np.round(s['uv'].reshape(-1, 2) * 64).astype(np.int64)]; u, first, idx = np.unique(q, axis=0, return_index=True, return_inverse=True)
        Ps.append(s['co'][u[:, 0]] / 1000.0); Ns.append(s['no'][u[:, 0]]); UVs.append(s['uv'].reshape(-1, 2)[first] / [TW, TH]); Ts.append(idx.reshape(-1, 3) + base); side.append(np.full(len(u), si)); und.append(s['depth'][u[:, 0]])
        rims.append(np.isin(u[:, 0], s['rim'])); wds.append(s['weld'][u[:, 0]]); wmvs.append(s['wmv'][u[:, 0]]); cc = np.zeros(len(u), int); cc[idx] = np.repeat(s['chart'], 3); ch.append(cc); base += len(u)
        said['sides'][s['nm']]['pointsAfterTheSeams'] = int(len(u))
    P = np.concatenate(Ps).astype(np.float32); N = np.concatenate(Ns).astype(np.float32); UV = np.concatenate(UVs).astype(np.float32); T = np.concatenate(Ts).astype(np.int32)
    np.savez(stem + '.npz', co=P, no=N, uv=UV, tri=T, side=np.concatenate(side).astype(np.int8), chart=np.concatenate(ch).astype(np.int8), under=np.concatenate(und).astype(np.float32), rim=np.concatenate(rims), weld=np.concatenate(wds).astype(np.int32), weldToHis=np.concatenate(wmvs), said=json.dumps(said))
    Wr = glbio.Writer(); pr = Wr.prim(dict(P=P, N=N, UV=UV, T=T), 0); imgs = []
    for what in ('colour', 'normal'):
        b = io.BytesIO(); Image.open(stem + '.%s.png' % what).convert('RGB').save(b, 'PNG', optimize=True); imgs.append(dict(bufferView=Wr.view(b.getvalue()), mimeType='image/png', name='%s_clay_ear-%s.%s' % (a.name, what, a.tier)))
    J = dict(asset=dict(version='2.0', generator='ear_bake.py'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(name='ears', mesh=0)], meshes=[dict(name='ears', primitives=[pr])],
             materials=[dict(name='%s_clay_ear' % a.name, doubleSided=True, pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=a.roughness, baseColorTexture=dict(index=0)), normalTexture=dict(index=1))],
             textures=[dict(source=0, sampler=0), dict(source=1, sampler=0)], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], images=imgs)
    nb = Wr.write(stem + '.glb', J)
    said['piece'] = dict(points=int(len(P)), triangles=int(len(T)), glbBytes=int(nb), picturesBytesInTheGlb=[int(Wr.views[i['bufferView']]['byteLength']) for i in imgs], pointsAndTrianglesBytes=int(len(P) * 32 + len(T) * 6),
                         sha256=hashlib.sha256(open(stem + '.glb', 'rb').read()).hexdigest())
    json.dump(said, open(stem + '.json', 'w'), indent=1); print(json.dumps({k: v for k, v in said.items() if k != 'sides'}, indent=1)); [print(k, json.dumps({x: y for x, y in v.items() if x != 'reduce'})) for k, v in said['sides'].items()]


if __name__ == '__main__':
    main()
