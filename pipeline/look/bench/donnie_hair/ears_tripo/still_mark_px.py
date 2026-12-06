"""A MARK of a head file named by its rows on one still and counted on other stills of ear_seat.py (B1407 (5), B1431 (2): "each with its px at 3x from the seat").

    python3 -B still_mark_px.py <head.glb the stills were drawn of> <folder of stills> --frames f.json --key sal.rough --eye x,y,z (his units)
        --pieceAt firstPoint,firstRow --pieceRows n
        find  --still TAG.EAR:VIEW --win x0,y0,x1,y1 (px of that still) [--top 20]
              -> the rows that draw the window, by px, each with its mean colour there and its dark px (red + green + blue under --dark 210)
        count --rows h123,p45,... (h = row of the head mesh, p = row of the piece) --stills TAG.EAR:VIEW,TAG.EAR:VIEW,...
              [--his HISTAG.EAR (stills of Brandon's file from the same seat and views)] [--paler 30] [--out sheet.jpg]
              -> for each still: the px those rows draw (nearest row wins; --bothSides 1, the default, as a Cycles still draws back faces),
                 their box, their mean colour; with --his the mean colour of his still at the same points of space and the px whose
                 red + green + blue differs from his by more than --paler (paler / darker), and the same by row.

        texels --tile <the piece's own colour picture as handed, .png> --tileAt x,y (its corner in the head's picture, px) --stills ... [--differs 30] [--out sheet.jpg]
              -> the texels of the tile that the head file's picture holds otherwise than the handed tile (|red| + |green| + |blue| over --differs; a jpeg's own
                 noise lies under it), and for each still the px that draw such a texel (paler / darker than handed), by row.

The camera of a still is read from its seat json as ear_still_rows.py reads it. A px of a mark is carried to his still through its point in space
(the point of the row under the px), so the two stills need not be cropped alike. A point his still does not hold (outside its frame) is not compared.
"""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
glb, S_, mode = sys.argv[1], sys.argv[2], [v for v in sys.argv[3:] if v in ('find', 'count', 'texels')][0]; a = [v for v in sys.argv[3:] if v not in ('find', 'count', 'texels')]; arg = dict(zip(a[0::2], a[1::2]))
F = json.load(open(arg['--frames']))[arg['--key']]; E_ = (F['s'] * np.array([float(v) for v in arg['--eye'].split(',')]) + np.array(F['t'])) * 1000.0; pivot = E_ + np.array([0, -20.0, -80.0]); BOTH = arg.get('--bothSides', '1') == '1'
J, B = g.load(glb); mi, pr = g.mesh(J, B, 'head'); P = g.acc(J, B, pr['attributes']['POSITION']).astype(np.float64) * 1000.0; T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
n0, r0 = [int(v) for v in arg['--pieceAt'].split(',')]; nr = int(arg['--pieceRows']); name = lambda i: ('p%d' % (i - r0)) if r0 <= i < r0 + nr else 'h%d' % i; row = lambda s: (r0 + int(s[1:])) if s[0] == 'p' else int(s[1:])


def cam(tagear, view):
    rec = json.load(open('%s/%s.seat.json' % (S_, tagear))); st = rec['stills'][view]; K = rec['framePx'][0] // 510; b = st['border']; C = E_ + np.array(st['cameraFromTheHeadsCentreInTheHeadsOwnAxesM']) * 1000.0
    yaw = math.radians(st['headsTurnInTheRoomDeg']['yawToHisLeft']); pit = math.radians(st['headsTurnInTheRoomDeg']['pitchDown']); cy, sy, cx, sx = math.cos(yaw), math.sin(yaw), math.cos(pit), math.sin(pit)
    Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); up = Rh.T @ np.array([0, 1, 0.0]); f = (pivot - C) / np.linalg.norm(pivot - C); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    th = 200.0 / np.linalg.norm(np.array(st['seatM']) * 1000.0)

    def px(Q):
        d = Q - C; z = d @ f; x = (d @ r) / z / (th * 510 / 600) * 0.5 + 0.5; y = (d @ u) / z / th * 0.5 + 0.5; return x * 510 * K - round(b[0] * 510 * K), (1 - y) * 600 * K - round((1 - b[3]) * 600 * K), z
    return px, os.path.join(S_, st['file'])


def ids(px, w, h):
    """The row under every px of a w x h still and the point of space there."""
    x, y, z = px(P); A = np.stack([x, y, z], 1)[T]; e1 = A[:, 1, :2] - A[:, 0, :2]; e2 = A[:, 2, :2] - A[:, 0, :2]; ar = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]
    ok = (A[:, :, 0].max(1) >= 0) & (A[:, :, 0].min(1) <= w) & (A[:, :, 1].max(1) >= 0) & (A[:, :, 1].min(1) <= h) & ((ar != 0) if BOTH else (ar < 0))
    Zb = np.full((h, w), np.inf); I = np.full((h, w), -1, np.int64); Q = np.zeros((h, w, 3))
    for i in np.nonzero(ok)[0]:
        p = A[i]; xa = max(int(math.floor(p[:, 0].min())), 0); xb = min(int(math.ceil(p[:, 0].max())) + 1, w); ya = max(int(math.floor(p[:, 1].min())), 0); yb = min(int(math.ceil(p[:, 1].max())) + 1, h)
        if xb <= xa or yb <= ya: continue
        gy, gx = np.mgrid[ya:yb, xa:xb] + 0.5; d = ar[i]; w1 = ((gx - p[0, 0]) * e2[i, 1] - (gy - p[0, 1]) * e2[i, 0]) / d; w2 = (e1[i, 0] * (gy - p[0, 1]) - e1[i, 1] * (gx - p[0, 0])) / d; w0 = 1 - w1 - w2
        m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; m &= zz < Zb[ya:yb, xa:xb]
        if not m.any(): continue
        Zb[ya:yb, xa:xb][m] = zz[m]; I[ya:yb, xa:xb][m] = i; Q[ya:yb, xa:xb][m] = (w0[m][:, None] * P[T[i, 0]] + w1[m][:, None] * P[T[i, 1]] + w2[m][:, None] * P[T[i, 2]])
    return I, Q


out = dict(tool='still_mark_px.py', drawn=os.path.basename(glb), bothSides=BOTH)
if mode == 'find':
    te, view = arg['--still'].split(':'); px, fn = cam(te, view); im = np.asarray(Image.open(fn).convert('RGB')).astype(int); h, w = im.shape[:2]; I, _ = ids(px, w, h); x0, y0, x1, y1 = [int(v) for v in arg['--win'].split(',')]
    sub = I[y0:y1, x0:x1]; col = im[y0:y1, x0:x1]; idv, c = np.unique(sub, return_counts=True); o = np.argsort(-c)[:int(arg.get('--top', 20))]
    out.update(still=os.path.basename(fn), winPx=[x0, y0, x1, y1], rows=[dict(row=name(int(idv[k])) if idv[k] >= 0 else 'none', px=int(c[k]), pxInTheStill=int((I == idv[k]).sum()), points=T[idv[k]].tolist() if idv[k] >= 0 else None, meanRgb=col[sub == idv[k]].mean(0).round(0).astype(int).tolist(), darkPx=int((col[sub == idv[k]].sum(1) < int(arg.get('--dark', 210))).sum())) for k in o])
elif mode == 'texels':
    import io
    UV = g.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(np.float64); mat = J['materials'][pr['material']]; img = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = J['bufferViews'][img['bufferView']]
    A_ = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')).astype(int); AH, AW = A_.shape[:2]; tl = np.asarray(Image.open(arg['--tile']).convert('RGBA')).astype(int); th_, tw_ = tl.shape[:2]; ox, oy = [int(v) for v in arg['--tileAt'].split(',')]
    thr = int(arg.get('--differs', 30)); D = A_[oy:oy + th_, ox:ox + tw_] - tl[..., :3]; bad = (np.abs(D).sum(2) > thr) & (tl[..., 3] > 0); pal = D.sum(2) > 0; ys, xs = np.nonzero(bad)
    out.update(headsPicture=img.get('name'), tile=os.path.basename(arg['--tile']), tileAtPx=[ox, oy], differsOverRgbAbsSum=thr, texelsOfTheTile=int((tl[..., 3] > 0).sum()), texelsThatDiffer=int(bad.sum()), ofThemPaler=int((bad & pal).sum()), boxInTheTilePx=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if bad.any() else None,
               meanHandedRgb=tl[..., :3][bad].mean(0).round(0).astype(int).tolist() if bad.any() else None, meanInTheHeadsPictureRgb=A_[oy:oy + th_, ox:ox + tw_][bad].mean(0).round(0).astype(int).tolist() if bad.any() else None, stills={}); tiles = []
    for sv in arg['--stills'].split(','):
        te, view = sv.split(':'); px, fn = cam(te, view); pic = Image.open(fn).convert('RGB'); h, w = pic.height, pic.width; I, Q = ids(px, w, h); pm = (I >= r0) & (I < r0 + nr); ii = I[pm]; q = Q[pm]; t = T[ii]; a0, b0, c0 = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]
        v0 = b0 - a0; v1 = c0 - a0; v2 = q - a0; d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1); den = np.maximum(d00 * d11 - d01 * d01, 1e-18); w1 = (d11 * d20 - d01 * d21) / den; w2 = (d00 * d21 - d01 * d20) / den
        uv = (1 - w1 - w2)[:, None] * UV[t[:, 0]] + w1[:, None] * UV[t[:, 1]] + w2[:, None] * UV[t[:, 2]]; tx = np.clip(np.floor(uv[:, 0] * AW).astype(int) - ox, 0, tw_ - 1); ty = np.clip(np.floor(uv[:, 1] * AH).astype(int) - oy, 0, th_ - 1); hit = bad[ty, tx]; m = np.zeros((h, w), bool); m[pm] = hit
        rec = dict(file=os.path.basename(fn), pxOfThePiece=int(pm.sum()), pxOnTexelsThatDiffer=int(hit.sum()), ofThemPaler=int((hit & pal[ty, tx]).sum()))
        if hit.any():
            ys, xs = np.nonzero(m); rec.update(boxPx=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]); idv, c = np.unique(ii[hit], return_counts=True); o = np.argsort(-c)[:14]; rec['byRow'] = {name(int(idv[k])): int(c[k]) for k in o}
            if arg.get('--out'):
                x0, y0, x1, y1 = rec['boxPx']; pad = 40; bx = (max(x0 - pad, 0), max(y0 - pad, 0), min(x1 + pad, w), min(y1 + pad, h)); z = max(1, min(6, 420 // max(bx[2] - bx[0], bx[3] - bx[1], 1))); c1 = pic.crop(bx).resize(((bx[2] - bx[0]) * z, (bx[3] - bx[1]) * z), Image.NEAREST)
                c2 = np.asarray(c1).copy(); mk = np.kron(m[bx[1]:bx[3], bx[0]:bx[2]], np.ones((z, z), bool)); c2[mk] = (0.5 * c2[mk] + 0.5 * np.array([255, 0, 0])).astype(np.uint8); tiles.append(('%s: %d px' % (sv, rec['pxOnTexelsThatDiffer']), c1, Image.fromarray(c2)))
        out['stills'][sv] = rec
    if arg.get('--out') and tiles:
        Wd = sum(max(t[1].width * 2 + 6, 300) + 10 for t in tiles); Ht = max(t[1].height for t in tiles) + 24; sh = Image.new('RGB', (Wd, Ht), (255, 255, 255)); d = ImageDraw.Draw(sh); x = 0
        for lab, c1, c2 in tiles: d.text((x + 2, 4), lab + ' (the still; changed texels in red)', fill=(0, 0, 0)); sh.paste(c1, (x, 22)); sh.paste(c2, (x + c1.width + 6, 22)); x += max(c1.width * 2 + 6, 300) + 10
        sh.save(arg['--out'], quality=88); out['sheet'] = os.path.basename(arg['--out'])
else:
    rows = np.array([row(s) for s in arg['--rows'].split(',')]); thr = int(arg.get('--paler', 30)); out.update(rows=arg['--rows'].split(','), differsOverRgbSum=thr, stills={}); tiles = []
    for sv in arg['--stills'].split(','):
        te, view = sv.split(':'); px, fn = cam(te, view); pic = Image.open(fn).convert('RGB'); im = np.asarray(pic).astype(int); h, w = im.shape[:2]; I, Q = ids(px, w, h); m = np.isin(I, rows); rec = dict(file=os.path.basename(fn), pxOfTheMark=int(m.sum()))
        if m.any():
            ys, xs = np.nonzero(m); rec.update(boxPx=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], meanRgb=im[m].mean(0).round(0).astype(int).tolist(), byRow={name(int(i)): int((I == i).sum()) for i in rows if (I == i).any()})
            if arg.get('--his'):
                px2, fn2 = cam(arg['--his'] + '.' + te.split('.')[-1] if '.' not in arg['--his'] else arg['--his'], view); H = np.asarray(Image.open(fn2).convert('RGB')).astype(int); hh, hw = H.shape[:2]; X, Y, _ = px2(Q[m]); X = np.floor(X).astype(int); Y = np.floor(Y).astype(int); inh = (X >= 0) & (X < hw) & (Y >= 0) & (Y < hh)
                d = im[m][inh].sum(1) - H[Y[inh], X[inh]].sum(1); ri = I[m][inh]; rec.update(hisStill=os.path.basename(fn2), comparedPx=int(inh.sum()), hisMeanRgb=H[Y[inh], X[inh]].mean(0).round(0).astype(int).tolist() if inh.any() else None, pxPalerThanHis=int((d > thr).sum()), pxDarkerThanHis=int((d < -thr).sum()), byRowPalerDarkerOfCompared={name(int(i)): [int((d[ri == i] > thr).sum()), int((d[ri == i] < -thr).sum()), int((ri == i).sum())] for i in rows if (ri == i).any()})
            if arg.get('--out'):
                x0, y0, x1, y1 = rec['boxPx']; pad = 40; bx = (max(x0 - pad, 0), max(y0 - pad, 0), min(x1 + pad, w), min(y1 + pad, h)); z = max(1, min(6, 420 // max(bx[2] - bx[0], bx[3] - bx[1], 1))); c1 = pic.crop(bx).resize(((bx[2] - bx[0]) * z, (bx[3] - bx[1]) * z), Image.NEAREST)
                c2 = np.asarray(c1).copy(); mk = np.kron(m[bx[1]:bx[3], bx[0]:bx[2]], np.ones((z, z), bool)); c2[mk] = (0.5 * c2[mk] + 0.5 * np.array([255, 0, 0])).astype(np.uint8); tiles.append(('%s: %d px' % (sv, rec['pxOfTheMark']), c1, Image.fromarray(c2)))
        out['stills'][sv] = rec
    if arg.get('--out') and tiles:
        Wd = sum(max(t[1].width * 2 + 6, 260) + 10 for t in tiles); Ht = max(t[1].height for t in tiles) + 24; sh = Image.new('RGB', (Wd, Ht), (255, 255, 255)); d = ImageDraw.Draw(sh); x = 0
        for lab, c1, c2 in tiles: d.text((x + 2, 4), lab + ' (the still; the mark in red)', fill=(0, 0, 0)); sh.paste(c1, (x, 22)); sh.paste(c2, (x + c1.width + 6, 22)); x += max(c1.width * 2 + 6, 260) + 10
        sh.save(arg['--out'], quality=88); out['sheet'] = os.path.basename(arg['--out'])
if arg.get('--json'): json.dump(out, open(arg['--json'], 'w'), indent=1)
print(json.dumps(out))
