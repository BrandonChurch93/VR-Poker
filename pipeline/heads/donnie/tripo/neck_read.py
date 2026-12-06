#!/usr/bin/env python3
"""neck_read.py: B1395 (6): what the seat sees where the file's paint ends on the neck, read on neck_probe.mjs's stills and dumps.

  python3 neck_read.py DUMP_DIR STILLS_BASE HEAD.glb TIER OUT.json --line-from OLD_HEAD.glb [--own N] [--box 470,400,730,640]
                       [--poses rest,laugh,you,sal] [--maps DIR]

DUMP_DIR    neck_probe.mjs --dumps (dump.meta.json and <pose>.f32: where every point stands in the room, mm).
STILLS_BASE the stills drawn in the same run: STILLS_BASE.<pose>.png.
HEAD.glb    the head the stills were drawn with (its triangles' places in the colour picture are read from it).
--line-from the head whose colour picture still holds the flat fill (199,128,122) under the file's paint: the LINE WHERE THE FILE'S
            PAINT ENDS is read from that picture, so the line stays the same line after the fill is painted over. A texel of the
            head's own skin is PAINT when it differs from the fill (by more than 3 levels on a jpeg), FILL otherwise; a texel's
            distance to the line is the distance at rest, in mm, to the nearest texel of the other kind (plus above, minus below).
--own N     the head draw's first N triangles are its own skin (rough: the json's fit.linings.own; film 18675).

Each pose is rastered here at the still's own size from the seat's camera (neck_count.py's raster: pixel middles, depth, one-sided
draws' away-facing triangles left out), so every pixel of the box knows its draw, its triangle and its place in the triangle; the
colour is the still's own pixel. Nothing is drawn by a browser here.

WHAT IS READ, a pose:
  chin           the median luminance (0.2126 R + 0.7152 G + 0.0722 B of the still's bytes) of the head's skin seen whose rest place
                 lies 105 to 135 mm under the eyes' line and in front of the neck's axis.
  (i)  fringe    px within 3 mm of the line (either side) darker than half the chin's median.
  (ii) tone      the mean colour of the px 0 to 10 mm under the line (the tube's upper 10 mm) against the mean colour of the px
                 0 to 10 mm above it (the file's lowest 10 mm of paint): the difference in CIE Lab (D65, 1976 distance).
  (iii),(iv)     the head's outline in the box: for every row of the box the outline's column at the viewer's right and left
                 (the last and first px of the head's skin), and along the outline the greatest step between neighbouring rows
                 beyond the outline's own run (a tooth: the px a row stands off the straight line through the rows 3 above and
                 3 below it; a window of 7 rows that holds a jump of over 8 px, where the outline passes behind something, is left
                 out; a row whose neighbour beyond the outline is the man's body is left out). The same for the line itself: for
                 every column the first row from above where paint turns to fill.
No number here says how it looks.
"""
import sys, os, io, json
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
from PIL import Image

# camera and raster are neck_count.py's own, word for word
def camera(meta):
    c = meta['camera']; W, H = meta['px']
    place = np.array(c['placeM']) * 1000.0; aim = np.array(c['aimM']) * 1000.0
    f = aim - place; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    t = np.tan(np.radians(c['fovDeg']) / 2)
    def project(P):
        d = P - place; z = d @ f
        x = (d @ r) / (z * t * W / H) * 0.5 + 0.5; y = 0.5 - (d @ u) / (z * t) * 0.5
        return np.stack([x * W, y * H], 1), z
    return project, W, H

def raster(px, z, tris, ids, roi, zbuf, ibuf):
    """tris [n,3] rows into px/z; writes the nearest at each pixel middle inside roi (x0, y0, x1, y1)"""
    x0, y0, x1, y1 = roi
    A = px[tris]; Z = z[tris]
    lo = np.floor(A.min(1) - 0.5).astype(int); hi = np.ceil(A.max(1) - 0.5).astype(int)
    ok = (hi[:, 0] >= x0) & (lo[:, 0] < x1) & (hi[:, 1] >= y0) & (lo[:, 1] < y1) & (Z.min(1) > 1.0)
    for k in np.nonzero(ok)[0]:
        a, b, c = A[k]; den = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(den) < 1e-12: continue
        xa, xb = max(lo[k, 0], x0), min(hi[k, 0] + 1, x1); ya, yb = max(lo[k, 1], y0), min(hi[k, 1] + 1, y1)
        if xa >= xb or ya >= yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb) + 0.5, np.arange(ya, yb) + 0.5)
        w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / den
        w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / den
        w0 = 1 - w1 - w2; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not m.any(): continue
        zz = 1.0 / (w0 / Z[k, 0] + w1 / Z[k, 1] + w2 / Z[k, 2])
        sub = zbuf[ya - y0:yb - y0, xa - x0:xb - x0]; si = ibuf[ya - y0:yb - y0, xa - x0:xb - x0]
        m &= zz < sub; sub[m] = zz[m]; si[m] = ids[k]

FILL = np.array([199, 128, 122]); LW = np.array([0.2126, 0.7152, 0.0722])

def colour_picture(J, B):
    mat = next(m for m in J['materials'] if m['name'] == 'donnie_clay_face'); ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']
    ii = J['textures'][ti]['source']; bv = J['bufferViews'][J['images'][ii]['bufferView']]; o = bv.get('byteOffset', 0)
    return Image.open(io.BytesIO(B[o:o + bv['byteLength']])), ii

def texel_places(P, UV, T, W):
    """per texel middle: the rest place (mm) on the head's own skin, and whether a triangle covers it"""
    pos = np.full((W, W, 3), np.nan); got = np.zeros((W, W), bool)
    for t in T:
        uv = UV[t] * W; x0 = max(int(np.floor(uv[:, 0].min())) - 1, 0); x1 = min(int(np.ceil(uv[:, 0].max())) + 1, W - 1)
        y0 = max(int(np.floor(uv[:, 1].min())) - 1, 0); y1 = min(int(np.ceil(uv[:, 1].max())) + 1, W - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); a, b, c = uv
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        u = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / den; v = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den; w = 1 - u - v
        e = 1.0 / max(1e-9, min(np.linalg.norm(a - b), np.linalg.norm(b - c), np.linalg.norm(c - a)))   # about one texel of border
        strict = (u >= 0) & (v >= 0) & (w >= 0); near = (u >= -e) & (v >= -e) & (w >= -e)
        p = u[..., None] * P[t[0]] + v[..., None] * P[t[1]] + w[..., None] * P[t[2]]
        sp = pos[y0:y1 + 1, x0:x1 + 1]; sg = got[y0:y1 + 1, x0:x1 + 1]; take = strict | (near & ~sg); sp[take] = p[take]; sg[take] = True
    return pos, got

def the_line(glb, own, neck_under=-120.0):
    """signed distance (mm) of every texel of the neck's own skin to the line where the file's paint ends, read on glb's picture"""
    J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); P = m['P'] * 1000.0; T = m['T'][:own]; UV = m['UV']
    im, ii = colour_picture(J, B); pic = np.array(im.convert('RGB')).astype(int); W = pic.shape[0]
    tol = 0 if im.format == 'PNG' else 3
    nk = (P[T][:, :, 1] < neck_under).any(1); pos, got = texel_places(P, UV, T[nk], W)
    fill = got & (np.abs(pic - FILL).max(2) <= tol); paint = got & ~fill
    sd = np.full((W, W), np.nan)
    tf = cKDTree(pos[fill]); tp = cKDTree(pos[paint])
    sd[paint] = tf.query(pos[paint])[0]; sd[fill] = -tp.query(pos[fill])[0]
    return dict(sd=sd, pos=pos, got=got, fill=fill, paint=paint, W=W, P=P, T=m['T'], UV=UV, format=im.format, tol=tol)

def lab(rgb):
    c = np.asarray(rgb, float) / 255.0; c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883]); f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def teeth(v, brk=8.0):
    """for a run of columns/rows: how far each stands off the straight line through the ones 3 before and 3 after"""
    v = np.asarray(v, float); out = np.zeros(len(v))
    for i in range(3, len(v) - 3):
        w = v[i - 3:i + 4]
        if np.isnan(w).any() or np.abs(np.diff(w)).max() > brk: continue      # a window that holds a break (the outline passes behind something) is not a tooth
        out[i] = abs(v[i] - 0.5 * (v[i - 3] + v[i + 3]))
    return out

def main():
    a = sys.argv[1:]; opt = {}
    for k in ('--line-from', '--own', '--box', '--poses', '--maps', '--trace'):
        if k in a: i = a.index(k); opt[k] = a[i + 1]; del a[i:i + 2]
    dump, base, glb, tier, out = a
    own = int(opt.get('--own', 18675 if tier == 'film' else 7241)); box = tuple(int(v) for v in opt.get('--box', '470,400,730,640').split(','))
    poses = opt.get('--poses', 'rest,laugh,you,sal').split(','); maps = opt.get('--maps')
    if maps: os.makedirs(maps, exist_ok=True)
    L = the_line(opt.get('--line-from', glb), own); W = L['W']
    J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); UV = m['UV']; Tg = m['T']; Pg = m['P'] * 1000.0
    assert len(Tg) == len(L['T']) and np.array_equal(Tg[:own], L['T'][:own]), 'the two heads do not hold the same skin triangles'
    assert np.abs(UV - L['UV']).max() < 1e-6, 'the two heads do not hold the same places in the picture'
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); project, PW, PH = camera(meta)
    off = 0; tri = []; tdraw = []; trow = []; hd = None
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0])
        if s['head'] and s['name'] == 'head': hd = di
        off += len(s['pointRows'])
    tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); ids = np.arange(len(tri))
    side = np.array([s['side'] for s in meta['sel']])[tdraw]; ishead = np.array([s['head'] for s in meta['sel']])[tdraw]
    x0, y0, x1, y1 = box; shp = (y1 - y0, x1 - x0); rows = []
    cx, cz = 2.1, -103.1
    for pose in poses:
        Pw = np.fromfile(os.path.join(dump, pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(Pw)
        A = px[tri]; area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
        front = area < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
        zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], box, zb, ib)
        still = np.array(Image.open(f'{base}.{pose}.png').convert('RGB')).astype(float)[y0:y1, x0:x1]; lum = still @ LW
        skin = (ib >= 0); skin[skin] = (tdraw[ib[skin]] == hd) & (trow[ib[skin]] < own)
        ys, xs = np.nonzero(skin); k = ib[ys, xs]; t3 = tri[k]; a_, b_, c_ = px[t3[:, 0]], px[t3[:, 1]], px[t3[:, 2]]
        X = xs + x0 + 0.5; Y = ys + y0 + 0.5; den = (b_[:, 0] - a_[:, 0]) * (c_[:, 1] - a_[:, 1]) - (b_[:, 1] - a_[:, 1]) * (c_[:, 0] - a_[:, 0])
        w1 = ((X - a_[:, 0]) * (c_[:, 1] - a_[:, 1]) - (Y - a_[:, 1]) * (c_[:, 0] - a_[:, 0])) / den; w2 = ((b_[:, 0] - a_[:, 0]) * (Y - a_[:, 1]) - (b_[:, 1] - a_[:, 1]) * (X - a_[:, 0])) / den; w0 = 1 - w1 - w2
        Z = z[t3]; pw = np.stack([w0 / Z[:, 0], w1 / Z[:, 1], w2 / Z[:, 2]], 1); pw /= pw.sum(1, keepdims=True)      # the place in the triangle as the picture's own sampling takes it
        g = Tg[trow[k]]; uv = (UV[g] * pw[:, :, None]).sum(1); rest = (Pg[g] * pw[:, :, None]).sum(1)
        tx = np.clip((uv[:, 0] * W).astype(int), 0, W - 1); ty = np.clip((uv[:, 1] * W).astype(int), 0, W - 1); sd = L['sd'][ty, tx]
        col = still[ys, xs]; lm = lum[ys, xs]
        chin = (rest[:, 1] <= -105) & (rest[:, 1] >= -135) & (rest[:, 2] > cz); chinMed = float(np.median(lm[chin])) if chin.any() else float('nan')
        near = np.abs(sd) <= 3; fr = near & (lm < 0.5 * chinMed)
        up = (sd < 0) & (sd >= -10); lo_ = (sd > 0) & (sd <= 10)
        r = dict(pose=pose, skinPx=int(len(k)), unreadPx=int(np.isnan(sd).sum()), chinPx=int(chin.sum()), chinMedianLuminance=round(chinMed, 1),
                 pxWithin3mmOfTheLine=int(near.sum()), fringePxDarkerThanHalfTheChin=int(fr.sum()), fringePxOnHisPaint=int((fr & (sd > 0)).sum()), fringePxOnTheFill=int((fr & (sd <= 0)).sum()),
                 skinPxUnderTheJawWithRedGreenBlueSummedUnder60=int(((col.sum(1) < 60) & (rest[:, 1] < -135)).sum()),
                 tubesUpper10mmPx=int(up.sum()), filesLowest10mmPx=int(lo_.sum()))
        if up.sum() and lo_.sum():
            mu, ml = col[up].mean(0), col[lo_].mean(0); r.update(tubesUpper10mmMeanRGB=[round(float(v), 1) for v in mu], filesLowest10mmMeanRGB=[round(float(v), 1) for v in ml],
                                                                 labDifference=round(float(np.linalg.norm(lab(mu) - lab(ml))), 2), labTube=[round(float(v), 1) for v in lab(mu)], labFile=[round(float(v), 1) for v in lab(ml)])
        an = np.degrees(np.arctan2(rest[:, 0], rest[:, 2] + 92.0)); r['byAngleRoundTheNeck'] = []      # 0 = his front, +90 = his left; the lit luminance each side of the line
        for a0 in range(-120, 120, 20):
            ka = (an >= a0) & (an < a0 + 20); ku = up & ka; kl = lo_ & ka
            if ku.sum() >= 8 and kl.sum() >= 8: r['byAngleRoundTheNeck'].append(dict(deg=[a0, a0 + 20], tubePx=int(ku.sum()), filePx=int(kl.sum()), tubeLum=round(float(lm[ku].mean()), 1), fileLum=round(float(lm[kl].mean()), 1), fileOverTube=round(float(lm[kl].mean() / max(lm[ku].mean(), 1e-6)), 3)))
        # the outline of the man's head and neck in the box: all of the head file's draws
        hm = (ib >= 0); hm[hm] = ishead[ib[hm]]
        right = np.array([np.nonzero(hm[y])[0].max() if hm[y].any() else np.nan for y in range(shp[0])]); left = np.array([np.nonzero(hm[y])[0].min() if hm[y].any() else np.nan for y in range(shp[0])])
        right[right >= shp[1] - 1] = np.nan; left[left <= 0] = np.nan
        # the outline counts where nothing of the man stands IN FRONT beside it (his collar or shoulder before the neck is not the head's outline; his shirt behind the neck is)
        for y in range(shp[0]):
            if np.isfinite(right[y]) and ib[y, int(right[y]) + 1] >= 0 and zb[y, int(right[y]) + 1] < zb[y, int(right[y])]: right[y] = np.nan
            if np.isfinite(left[y]) and ib[y, int(left[y]) - 1] >= 0 and zb[y, int(left[y]) - 1] < zb[y, int(left[y])]: left[y] = np.nan
        tr_, tl_ = teeth(right), teeth(left)
        sdm = np.full(shp, np.nan); sdm[ys, xs] = sd
        line = np.array([np.nonzero((sdm[:-1, x] > 0) & (sdm[1:, x] <= 0))[0].min() if ((sdm[:-1, x] > 0) & (sdm[1:, x] <= 0)).any() else np.nan for x in range(shp[1])]); tn = teeth(line)   # the first row, from above, where paint turns to fill
        # the seam as the seat sees it: per column on the line, the lit luminance's step between the two px above and the two px under it (all four on the head's own skin)
        st = []; stx = []; apart = []; rpl = np.full(shp + (3,), np.nan); rpl[ys, xs] = rest
        for x in range(shp[1]):
            if np.isfinite(line[x]):
                yl = int(line[x])
                if yl - 1 >= 0 and yl + 3 < shp[0] and np.isfinite(sdm[yl - 1:yl + 4, x]).all():
                    st.append(abs(lum[yl - 1:yl + 1, x].mean() - lum[yl + 2:yl + 4, x].mean())); stx.append(x); apart.append(float(np.linalg.norm(rpl[yl, x] - rpl[yl + 1, x])))
        st = np.array(st); run = 0; best = 0; last = None
        for x_, v_ in zip(stx, st):                               # B1453 (2)(v): the longest run of columns side by side whose step is over 10 levels
            run = (run + 1 if last is not None and x_ == last + 1 else 1) if v_ > 10 else 0; last = x_; best = max(best, run)
        run4 = 0; best4 = 0; last = None
        for x_, v_ in zip(stx, st):                               # B1484 (2): the same run for steps over 4 levels (read under no light)
            run4 = (run4 + 1 if last is not None and x_ == last + 1 else 1) if v_ > 4 else 0; last = x_; best4 = max(best4, run4)
        if len(st): r['stepAcrossTheLine'] = dict(columns=int(len(st)), median=round(float(np.median(st)), 1), q90=round(float(np.quantile(st, 0.9)), 1), most=round(float(st.max()), 1), columnsOver10Levels=int((st > 10).sum()), longestRunSideBySideOver10Levels=int(best), columnsOver4Levels=int((st > 4).sum()), longestRunSideBySideOver4Levels=int(best4), what='levels of 255, per column: the mean of the two px above the line less the mean of the two px under it')
        # the same, left out the columns where the px above the line and the px under it are over 5 mm apart at rest: there the line the seat sees is
        # the outline of a nearer part of the neck over a farther part (the head turned), not the paint's end on one surface
        on = np.array(apart) <= 5.0 if len(st) else np.zeros(0, bool)
        if len(st):
            s1 = st[on]; sx1 = np.array(stx)[on]; b10 = b4 = 0
            for lev in (10, 4):
                run = 0; best_ = 0; last = None
                for x_, v_ in zip(sx1, s1): run = (run + 1 if last is not None and x_ == last + 1 else 1) if v_ > lev else 0; last = x_; best_ = max(best_, run)
                if lev == 10: b10 = best_
                else: b4 = best_
            r['stepAcrossTheLineOnOneSurface'] = dict(columns=int(on.sum()), columnsLeftOutAsAnOutline=int((~on).sum()), median=round(float(np.median(s1)), 1) if len(s1) else None, most=round(float(s1.max()), 1) if len(s1) else None,
                                                      columnsOver10Levels=int((s1 > 10).sum()), longestRunSideBySideOver10Levels=int(b10), columnsOver4Levels=int((s1 > 4).sum()), longestRunSideBySideOver4Levels=int(b4),
                                                      what='stepAcrossTheLine with the columns left out where the px above the line and the px under it stand over 5 mm apart at rest')
        def worst(tt, axis0):
            i = int(np.argmax(tt)); return dict(px=round(float(tt[i]), 2), at=int(i + axis0), over1px=int((tt > 1).sum()))
        r.update(outlineAtTheViewersRight=dict(rows=int(np.isfinite(right).sum()), mostTooth=worst(tr_, y0)), outlineAtTheViewersLeft=dict(rows=int(np.isfinite(left).sum()), mostTooth=worst(tl_, y0)),
                 theLine=dict(columns=int(np.isfinite(line).sum()), mostTooth=worst(tn, x0)))
        if '--trace' in opt:                                     # every row's outline and every column's line with its tooth, and the rest place of the skin beside it
            rp = np.full(shp + (3,), np.nan); rp[ys, xs] = rest; tr = dict(outlineLeft=[], line=[])
            for y in range(shp[0]):
                if np.isfinite(left[y]):
                    q = rp[y, int(left[y]):int(left[y]) + 3].reshape(-1, 3); q = q[np.isfinite(q[:, 0])]
                    tr['outlineLeft'].append([y + y0, int(left[y]) + x0, round(float(tl_[y]), 2)] + ([round(float(v), 1) for v in q[0]] if len(q) else []))
            for x in range(shp[1]):
                if np.isfinite(line[x]):
                    q = rp[int(line[x]), x]; tr['line'].append([x + x0, int(line[x]) + y0, round(float(tn[x]), 2)] + ([round(float(v), 1) for v in q] if np.isfinite(q[0]) else []))
            json.dump(tr, open(opt['--trace'] + '.' + pose + '.json', 'w'))
            np.savez_compressed(opt['--trace'] + '.' + pose + '.npz', ys=ys + y0, xs=xs + x0, tx=tx, ty=ty, sd=sd, lum=lm, rest=rest, row=trow[k])   # every px of the head's own skin: its texel, its distance to the line, its rest place, its triangle's row
        rows.append(r)
        if maps:
            M = (still * 0.45).astype(np.uint8); mm = np.zeros(shp + (3,), np.uint8); has = np.zeros(shp, bool)
            mm[ys[sd > 0], xs[sd > 0]] = (0, 160, 0); mm[ys[sd <= 0], xs[sd <= 0]] = (0, 90, 220); mm[ys[near], xs[near]] = (255, 255, 0); mm[ys[fr], xs[fr]] = (255, 0, 255); has[ys, xs] = ~np.isnan(sd)
            M[has] = (0.5 * M[has] + 0.5 * mm[has]).astype(np.uint8)
            Image.fromarray(np.hstack([still.astype(np.uint8), M])).resize((shp[1] * 4, shp[0] * 2), Image.NEAREST).save(os.path.join(maps, f'{os.path.basename(base)}.{pose}.line.png'))
    rep = dict(tool='pipeline/heads/donnie/tripo/neck_read.py', tier=tier, head=os.path.basename(glb), lineFrom=os.path.basename(opt.get('--line-from', glb)), linePictureFormat=L['format'], fillTolerance=L['tol'],
               own=own, boxPx=list(box), texelsOfTheNecksSkin=dict(paint=int(L['paint'].sum()), fill=int(L['fill'].sum())), poses=rows,
               mapIs='left the still, right the same dimmed: green = paint, blue = fill, yellow = within 3 mm of the line, magenta = fringe px')
    json.dump(rep, open(out, 'w'), indent=1)
    for r in rows: print(json.dumps({k: v for k, v in r.items() if k not in ('labTube', 'labFile')}))

if __name__ == '__main__':
    main()
