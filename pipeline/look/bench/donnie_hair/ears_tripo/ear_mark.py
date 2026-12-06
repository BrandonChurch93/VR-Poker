"""What a dark mark of an ear still is (B1299 (3): hole or hair). For each named place of a still drawn by ear_seat.py (from the side, head at rest), the dark
pixels (--dark: their red + green + blue, default under 210) within --r px are traced back along the camera's own ray (the still's camera, read from the
still's json: no flat-on guess) to the first triangle of the head mesh they meet. Says, of the dark pixels, how many meet: nothing; a triangle of the piece
(its strip apart) or of the head; its face or its back; the place; and the paint under it (hair-coloured or not).

    python3 -B ear_mark.py <head with the piece>.glb --ears <piece>.npz --still <still>.png --json <still's seat json> --view side --marks "name:x:y,name:x:y" --frames f.json --key sal.film [--eye x,y,z his units] [--mirror 0] [--pieceAt firstPoint,firstRow]
"""
import sys, os, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tripo'))
import ear_glbio as g
a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); J, B = g.load(sys.argv[1]); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; T = M['T']; E = np.load(arg['--ears']); nE = len(E['tri']); nH = len(T) - nE; nP = len(Q) - len(E['co'])
if '--pieceAt' in arg: nP, nH = [int(v) for v in arg['--pieceAt'].split(',')]    # the piece's first point and first row, where the builder's file does not hold it last (Sal's film of 622d6839: 34521,46546)
assert (T[nH:nH + nE] - nP == E['tri']).all(), 'the piece\'s rows are not at row %d on point %d' % (nH, nP)
skirt = E['skirt'] if 'skirt' in E.files else np.zeros(len(E['co']), bool); R_ = int(arg.get('--r', 22)); DARK = int(arg.get('--dark', 210))
F = json.load(open(arg['--frames']))[arg['--key']]; S = F['s']; Tt = np.array(F['t']); eye = np.array([float(v) for v in arg['--eye'].split(',')]); E_ = (S * eye + Tt) * 1000.0
rec = json.load(open(arg['--json'])); st = rec['stills'][arg.get('--view', 'side')]; seat = np.array(st['seatM']) * 1000.0; K = rec['framePx'][0] // 510; b = st['border']
C = E_ + seat; aim = E_ + np.array([0, -20.0, -80.0]); f = (aim - C) / np.linalg.norm(aim - C); r = np.cross(f, [0, 1, 0.0]); r /= np.linalg.norm(r); u = np.cross(r, f); th = 200.0 / np.linalg.norm(seat)
im = np.asarray(Image.open(arg['--still']).convert('RGBA')).astype(int); x0 = round(b[0] * 510 * K); ytop = round((1 - b[3]) * 600 * K)
p = Q[T]; e1 = p[:, 1] - p[:, 0]; e2 = p[:, 2] - p[:, 0]; n = np.cross(e1, e2); sg = 1.0 if C[0] > 0 else -1.0; near = sg * p[:, :, 0].max(1) > 20; idx = np.nonzero(near)[0]; p0 = p[idx, 0]; E1 = e1[idx]; E2 = e2[idx]
# the head's paint under a place: a paint whose red is under --hairRed (default 150) is called hair-coloured (Sal's skin is about 188,116,104, his hair about 110,75,80)
import io
mi, pr = g.mesh(J, B, 'head'); tx = J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]; bv = J['bufferViews'][J['images'][tx['source']]['bufferView']]
PA = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')).astype(int); UV = M['UV']; HR = int(arg.get('--hairRed', 150))
def paint(t, pt):
    v = T[t]; a_ = Q[v]; m = np.linalg.lstsq(np.vstack([a_.T, np.ones(3)]), np.append(pt, 1.0), rcond=None)[0]; q = m @ UV[v]; return PA[min(PA.shape[0] - 1, max(0, int(q[1] * PA.shape[0]))), min(PA.shape[1] - 1, max(0, int(q[0] * PA.shape[1])))]
def ray(X, Y):
    nx = (x0 + X + 0.5) / (510 * K); ny = 1 - (ytop + Y + 0.5) / (600 * K); d = f + r * ((nx - 0.5) * 2 * th * 510 / 600) + u * ((ny - 0.5) * 2 * th); d /= np.linalg.norm(d)
    h = np.cross(d, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0); s = C - p0; uu = (s * h).sum(1) * inv; q = np.cross(s, E1); vv = (q @ d) * inv; tt = (q * E2).sum(1) * inv
    hit = ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0); hi = np.nonzero(hit)[0]; o = np.argsort(tt[hi]); return [(float(tt[hi][i]), int(idx[hi][i]), bool(n[idx[hi][i]] @ d < 0), C + d * tt[hi][i]) for i in o]
out = {}
for spec in arg['--marks'].split(','):
    nm, mx, my = spec.split(':'); mx = int(mx); my = int(my); cnt = {}; nd = 0; deep = []; pc = []; place = []; rows = {}
    for Y in range(max(0, my - R_), min(im.shape[0], my + R_ + 1), 2):
        for X in range(max(0, mx - R_), min(im.shape[1], mx + R_ + 1), 2):
            if im[Y, X, :3].sum() >= DARK or im[Y, X, 3] < 128: continue
            nd += 1; h = ray(X, Y)
            if not h: cnt['nothing'] = cnt.get('nothing', 0) + 1; continue
            t0, t, face, pt = h[0]; kind = ('strip' if skirt[T[t] - nP].any() else 'piece') if nH <= t < nH + nE else 'head'; k = '%s, its %s' % (kind, 'face' if face else 'BACK'); cnt[k] = cnt.get(k, 0) + 1; rows[t] = rows.get(t, 0) + 1
            if len(h) > 1: deep.append(h[1][0] - t0)
            pc.append(paint(t, pt)); place.append(pt)
    out[nm] = dict(at=[mx, my], darkPixelsTraced=nd, firstMet=dict(sorted(cnt.items(), key=lambda x: -x[1])), nextSurfaceBehindMm_median=round(float(np.median(deep)), 2) if deep else None, placeMm=[round(float(v), 1) for v in np.mean(place, 0)] if place else None,
                   paintThereMedianRgb=[int(v) for v in np.median(pc, 0)] if pc else None, paintHairColouredShare=round(float((np.array(pc)[:, 0] < HR).mean()), 2) if pc else None,
                   theRowsMostMet=[dict(row=int(t), pieceRow=int(t - nH) if nH <= t < nH + nE else None, points=[int(v - nP) if nH <= t < nH + nE else int(v) for v in T[t]], darkPixels=int(k)) for t, k in sorted(rows.items(), key=lambda x: -x[1])[:6]])
print(json.dumps(dict(tool='ear_mark.py', still=os.path.basename(arg['--still']), darkUnderRgbSum=DARK, rPx=R_, marks=out)))
