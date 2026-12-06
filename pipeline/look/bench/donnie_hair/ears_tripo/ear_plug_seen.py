"""The plug's colour in the stills against the hair beside it (B1331 (3): its mean colour within 12 a channel of the hair beside it from the side and the two turns).

    python3 -B ear_plug_seen.py <head with the piece>.glb --ears <piece>.npz --stills <folder> --tag rough.new.earL --json <the stills' seat json> --frames f.json --key vince.rough --eye x,y,z
        [--views side,toPlayer,toSal] [--capPart 6] [--near 6] [--step 2] [--bar 12]

The plug's points are the piece's `skirt` points that read the plug's own square of the tile (ear_plug.py: every plug point reads that square's middle). For each
still of ear_seat.py (its camera is read from the still's json and built again here the way ear_seat.py builds it: the seat turned back by the head's turn, the
aim at the pivot), every --step'th pixel round the plug is traced along the camera's ray to the first triangle it meets. A pixel whose first triangle is a
plug triangle is the plug's; a pixel whose first triangle is the head's hair (all three points of --capPart) and whose place is within --near mm of a plug
point is the hair beside it. Says, a view: the pixels of each, their mean colours as drawn (0..255), the difference a channel and whether the most is within --bar.
A view where no plug pixel is first met says so: there the plug is not seen and the bar has nothing to read.
"""
import sys, os, json, math, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); J, B = g.load(sys.argv[1]); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; T = M['T']; E = np.load(arg['--ears'], allow_pickle=True)
said = json.loads(str(E['said'])); pl = said['plug']['colour']; tw, th_ = [int(v) for v in said.get('tilePx', arg.get('--tile', '1024,640').split(','))] if not isinstance(said.get('tilePx'), list) else said['tilePx']
mid = np.array([(pl['squareAtPx'][0] + pl['squarePx'] // 2) / tw, (pl['squareAtPx'][1] + pl['squarePx'] // 2) / th_]); plugP = E['skirt'] & (np.abs(E['uv'] - mid).max(1) < 1e-4)
nE = len(E['tri']); nH = len(T) - nE; nP = len(Q) - len(E['co']); plugT = np.zeros(len(T), bool); plugT[nH:] = plugP[E['tri']].all(1); CAP = int(arg.get('--capPart', 6)); capT = (M['part'][T].reshape(len(T), 3) == CAP).all(1); capT[nH:] = False
PP = Q[nP:][plugP]; tree = cKDTree(PP); NEAR = float(arg.get('--near', 6)); STEP = int(arg.get('--step', 2)); BAR = float(arg.get('--bar', 12))
F = json.load(open(arg['--frames']))[arg['--key']]; E_ = (F['s'] * np.array([float(v) for v in arg['--eye'].split(',')]) + np.array(F['t'])) * 1000.0; rec = json.load(open(arg['--json'])); K = rec['framePx'][0] // 510
pivot = E_ + np.array([0, -20.0, -80.0]); out = dict(tool='ear_plug_seen.py', drawn=rec['drawn'], plugPoints=int(plugP.sum()), plugTriangles=int(plugT.sum()), nearMm=NEAR, barAChannel=BAR, views={})
tri = np.nonzero(np.linalg.norm(Q[T].mean(1) - PP.mean(0), axis=1) < 90)[0]; p = Q[T[tri]]; p0 = p[:, 0]; E1 = p[:, 1] - p0; E2 = p[:, 2] - p0
for nm in arg.get('--views', 'side,toPlayer,toSal').split(','):
    st = rec['stills'][nm]; seat = np.array(st['seatM']) * 1000.0; yaw = math.radians(st['headsTurnInTheRoomDeg']['yawToHisLeft']); pit = math.radians(st['headsTurnInTheRoomDeg']['pitchDown']); cy, sy, cx, sx = math.cos(yaw), math.sin(yaw), math.cos(pit), math.sin(pit)
    Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); C = pivot + Rh.T @ ((E_ + seat) - pivot); up = Rh.T @ np.array([0, 1, 0.0])
    f = (pivot - C) / np.linalg.norm(pivot - C); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f); th = 200.0 / np.linalg.norm(seat); b = st['border']
    im = np.asarray(Image.open(os.path.join(arg['--stills'], st['file'])).convert('RGBA')).astype(int); x0 = round(b[0] * 510 * K); ytop = round((1 - b[3]) * 600 * K)
    d = PP - C; z = d @ f; X = ((d @ r) / z / (th * 510 / 600) * 0.5 + 0.5) * 510 * K - x0; Y = (1 - ((d @ u) / z / th * 0.5 + 0.5)) * 600 * K - ytop; mg = NEAR / (np.linalg.norm(seat) * th / (300.0 * K)) + 4
    xa, xb = max(0, int(X.min() - mg)), min(im.shape[1], int(X.max() + mg)); ya, yb = max(0, int(Y.min() - mg)), min(im.shape[0], int(Y.max() + mg)); pc, hc = [], []
    for y in range(ya, yb, STEP):
        for x in range(xa, xb, STEP):
            if im[y, x, 3] < 128: continue
            nx = (x0 + x + 0.5) / (510 * K); ny = 1 - (ytop + y + 0.5) / (600 * K); dv = f + r * ((nx - 0.5) * 2 * th * 510 / 600) + u * ((ny - 0.5) * 2 * th); dv /= np.linalg.norm(dv)
            h = np.cross(dv, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0); s = C - p0; uu = (s * h).sum(1) * inv; q = np.cross(s, E1); vv = (q @ dv) * inv; tt = (q * E2).sum(1) * inv
            hit = np.nonzero(ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0))[0]
            if not len(hit): continue
            k = hit[np.argmin(tt[hit])]; t = tri[k]
            if plugT[t]: pc.append(im[y, x, :3])
            elif capT[t] and tree.query(C + dv * tt[k])[0] <= NEAR: hc.append(im[y, x, :3])
    v = dict(headsTurnDeg=st['headsTurnInTheRoomDeg'], plugPixelsFirstMet=len(pc), hairBesideItPixels=len(hc))
    if pc and hc:
        pm, hm = np.mean(pc, 0), np.mean(hc, 0); v.update(plugMeanRgb=[round(float(c), 1) for c in pm], hairBesideItMeanRgb=[round(float(c), 1) for c in hm], differenceAChannel=[round(float(c), 1) for c in pm - hm], mostAChannel=round(float(np.abs(pm - hm).max()), 1), withinTheBar=bool(np.abs(pm - hm).max() <= BAR))
    elif not pc: v['says'] = 'no pixel of this view meets the plug first: it is not seen here'
    out['views'][nm] = v
print(json.dumps(out))
