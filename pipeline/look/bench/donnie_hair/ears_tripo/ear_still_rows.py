"""Whose rows draw a place in a 6x still of seat_man.sh: the row at every pixel of the counted box, and the dark pixels by row (B1397 (5): "say by probe whose rows they are").

    python3 -B ear_still_rows.py <head.glb the still was drawn of> <folder of stills> <earL|earR> --tag film.d2 --place L-A:91.7:-7.2:-80.3 (head mm) --views side,toDonnie,toVince
        --frames f.json --key sal.film --eye x,y,z (his units) --pieceAt firstPoint,firstRow --pieceRows n [--his tag of his stills] [--out sheet.VIEW.jpg --names pieceRow,pieceRow] [--dark 210] [--r 22] [--bothSides 1] [--json out.json]

The still's own camera (its seat json) as ear_place_sheet.py lays it. Every triangle of the head mesh is drawn into the box by the nearest-wins rule; with --bothSides 1
(the default: a Cycles still draws back faces) both faces count, with 0 only the faces to the camera (the game's one-sided head). For each view: the dark pixels
(red + green + blue under --dark) of the still by the row that draws them, piece rows as p<row in the piece>, head rows as h<row in the head>; and, with --his, the
same split for the pixels that are dark in the still and not dark in his still ("darkNotHis"). A row's count is of the still's pixels, 10 a mm at 6x.
--out: the box at 10x with the rows' edges in yellow and the --names rows hatched red; beside it his still's box and the still's box bare.
"""
import sys, os, json, math, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
glb, S_, ear = sys.argv[1:4]; a = sys.argv[4:]; arg = dict(zip(a[0::2], a[1::2])); tag = arg['--tag']; nm, *q = arg['--place'].split(':'); PL = np.array([float(v) for v in q]); DARK = int(arg.get('--dark', 210)); R_ = int(arg.get('--r', 22))
F = json.load(open(arg['--frames']))[arg['--key']]; E_ = (F['s'] * np.array([float(v) for v in arg['--eye'].split(',')]) + np.array(F['t'])) * 1000.0; pivot = E_ + np.array([0, -20.0, -80.0]); BOTH = arg.get('--bothSides', '1') == '1'
J, B = g.load(glb); mi, pr = g.mesh(J, B, 'head'); P = g.acc(J, B, pr['attributes']['POSITION']).astype(np.float64) * 1000.0; T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
n0, r0 = [int(v) for v in arg['--pieceAt'].split(',')]; nr = int(arg['--pieceRows']); name = lambda i: ('p%d' % (i - r0)) if r0 <= i < r0 + nr else 'h%d' % i
def cam(t, view):
    rec = json.load(open('%s/%s.%s.seat.json' % (S_, t, ear))); st = rec['stills'][view]; K = rec['framePx'][0] // 510; b = st['border']; C = E_ + np.array(st['cameraFromTheHeadsCentreInTheHeadsOwnAxesM']) * 1000.0
    yaw = math.radians(st['headsTurnInTheRoomDeg']['yawToHisLeft']); pit = math.radians(st['headsTurnInTheRoomDeg']['pitchDown']); cy, sy, cx, sx = math.cos(yaw), math.sin(yaw), math.cos(pit), math.sin(pit)
    Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); up = Rh.T @ np.array([0, 1, 0.0]); f = (pivot - C) / np.linalg.norm(pivot - C); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    th = 200.0 / np.linalg.norm(np.array(st['seatM']) * 1000.0)
    def px(Q):
        d = Q - C; z = d @ f; x = (d @ r) / z / (th * 510 / 600) * 0.5 + 0.5; y = (d @ u) / z / th * 0.5 + 0.5; return x * 510 * K - round(b[0] * 510 * K), (1 - y) * 600 * K - round((1 - b[3]) * 600 * K), z
    return px, st['file']
out = dict(tool='ear_still_rows.py', drawn=os.path.basename(glb), tag=tag, place={nm: PL.tolist()}, darkUnderRgbSum=DARK, rPx=R_, bothSides=BOTH, views={})
for view in arg['--views'].split(','):
    px, fn = cam(tag, view); X, Y, _ = px(PL); X = int(round(X)); Y = int(round(Y)); x, y, z = px(P); n = 2 * R_ + 1; x = x - (X - R_); y = y - (Y - R_); A = np.stack([x, y, z], 1)[T]
    ok = (A[:, :, 0].max(1) >= -1) & (A[:, :, 0].min(1) <= n) & (A[:, :, 1].max(1) >= -1) & (A[:, :, 1].min(1) <= n); e1 = A[:, 1, :2] - A[:, 0, :2]; e2 = A[:, 2, :2] - A[:, 0, :2]; ar = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]
    ok &= (ar != 0) if BOTH else (ar < 0); Zb = np.full((n, n), np.inf); I = np.full((n, n), -1, np.int64); gy, gx = np.mgrid[0:n, 0:n]; gx = gx + 0.0; gy = gy + 0.0
    for i in np.nonzero(ok)[0]:
        p = A[i]; d = ar[i]; w1 = ((gx - p[0, 0]) * e2[i, 1] - (gy - p[0, 1]) * e2[i, 0]) / d; w2 = (e1[i, 0] * (gy - p[0, 1]) - e1[i, 1] * (gx - p[0, 0])) / d; w0 = 1 - w1 - w2; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        zz = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; m &= zz < Zb; Zb[m] = zz[m]; I[m] = i
    S = np.asarray(Image.open(os.path.join(S_, fn)).convert('RGB')).astype(int)[Y - R_:Y + R_ + 1, X - R_:X + R_ + 1].sum(2); dk = S < DARK
    def split(m): ids, c = np.unique(I[m], return_counts=True); o = np.argsort(-c); return {(name(int(ids[k])) if ids[k] >= 0 else 'none'): int(c[k]) for k in o}
    rec = dict(atPx=[X, Y], darkPixels=int(dk.sum()), darkByRow=split(dk), drawnByRow=split(np.ones_like(dk)))
    if arg.get('--his'):
        px2, fn2 = cam(arg['--his'], view); X2, Y2, _ = px2(PL); X2 = int(round(X2)); Y2 = int(round(Y2)); H = np.asarray(Image.open(os.path.join(S_, fn2)).convert('RGB')).astype(int)[Y2 - R_:Y2 + R_ + 1, X2 - R_:X2 + R_ + 1].sum(2) < DARK
        rec['hisDarkPixels'] = int(H.sum()); rec['darkNotHis'] = int((dk & ~H).sum()); rec['darkNotHisByRow'] = split(dk & ~H); rec['hisDarkNotHere'] = int((H & ~dk).sum()); rec['hisDarkNotHereByRow'] = split(H & ~dk)
    if arg.get('--out'):
        Zm = 10; full = np.asarray(Image.open(os.path.join(S_, fn)).convert('RGB'))[Y - R_:Y + R_ + 1, X - R_:X + R_ + 1]; big = np.kron(full, np.ones((Zm, Zm, 1), np.uint8)).copy(); Ib = np.kron(I, np.ones((Zm, Zm), np.int64))
        ed = np.zeros(Ib.shape, bool); ed[:, 1:] |= Ib[:, 1:] != Ib[:, :-1]; ed[1:, :] |= Ib[1:, :] != Ib[:-1, :]; big[ed] = (255, 255, 0)
        for r_ in [int(v) for v in arg.get('--names', '').split(',') if v]: mk = np.kron(I == r0 + r_, np.ones((Zm, Zm), bool)) & ((np.add.outer(np.arange(n * Zm), np.arange(n * Zm)) % 6) == 0); big[mk] = (255, 0, 0)
        cells = [big]
        if arg.get('--his'): cells.append(np.kron(np.asarray(Image.open(os.path.join(S_, fn2)).convert('RGB'))[Y2 - R_:Y2 + R_ + 1, X2 - R_:X2 + R_ + 1], np.ones((Zm, Zm, 1), np.uint8)))
        cells.append(np.kron(full, np.ones((Zm, Zm, 1), np.uint8))); Image.fromarray(np.concatenate(cells, 1)).save(arg['--out'].replace('VIEW', view), quality=90)
    out['views'][view] = rec
s = json.dumps(out); print(s)
if arg.get('--json'): open(arg['--json'], 'w').write(s)
