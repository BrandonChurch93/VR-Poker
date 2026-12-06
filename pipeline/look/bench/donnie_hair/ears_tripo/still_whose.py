"""Whose surface draws each pixel of a window of a still of ear_seat.py, mesh by mesh, and whether a dark pixel of the head is dark in the head's own colour picture
or only in the still (shade: a gap or a crease) (B1415 (3): the groove where Donnie's hair piece meets the brow).

    python3 -B still_whose.py <head.glb the still was drawn of> <folder of stills> <tag e.g. film.h1.brow> <view> --frames f.json --key donnie.film --eye x,y,z (his units)
        --root 0,0,0.072 --win x0,y0,x1,y1 (px of the still) [--dark 210] [--hairPart 6] [--out picture.jpg] [--json out.json]

The still's own camera (its seat json), every mesh of the file at its node's place, both faces drawn (a Cycles still draws back faces), the nearest wins.
For the window: pixels by mesh; the still's dark pixels (red + green + blue under --dark) by mesh; for the dark pixels a mesh with a colour picture draws, the
picture's own texel there: dark as well ("darkInThePicture") or not ("darkInTheStillOnly": shade). A head mesh that carries _PART splits into hair (--hairPart)
and the rest. agree = share of the window's pixels where "hair draws" and "the still is dark" say the same (a check of the camera, not a bar).
--out: the window at 3x, bare | the meshes tinted (hair blue, head none, dark head px red where the picture is dark too, yellow where the still only is dark).
"""
import sys, os, io, json, math, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
glb, S_, tag, view = sys.argv[1:5]; a = sys.argv[5:]; arg = dict(zip(a[0::2], a[1::2])); DARK = int(arg.get('--dark', 210)); F = json.load(open(arg['--frames']))[arg['--key']]; RT = np.array([float(v) for v in arg.get('--root', '0,0,0').split(',')])
E_ = (F['s'] * (np.array([float(v) for v in arg['--eye'].split(',')]) @ np.array(F['R']).T) + np.array(F['t']) + RT) * 1000.0; pivot = E_ + np.array([0, -20.0, -80.0]); x0, y0, x1, y1 = [int(v) for v in arg['--win'].split(',')]
rec = json.load(open('%s/%s.seat.json' % (S_, tag))); st = rec['stills'][view]; K = rec['framePx'][0] // 510; b = st['border']; C = E_ + np.array(st['cameraFromTheHeadsCentreInTheHeadsOwnAxesM']) * 1000.0
yaw = math.radians(st['headsTurnInTheRoomDeg']['yawToHisLeft']); pit = math.radians(st['headsTurnInTheRoomDeg']['pitchDown']); cy, sy, cx, sx = math.cos(yaw), math.sin(yaw), math.cos(pit), math.sin(pit)
Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); up = Rh.T @ np.array([0, 1, 0.0]); f = (pivot - C) / np.linalg.norm(pivot - C); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f); th = 200.0 / np.linalg.norm(np.array(st['seatM']) * 1000.0)
def px(Q): d = Q - C; z = d @ f; return (d @ r) / z / (th * 510 / 600) * 0.5 * 510 * K + 255 * K - round(b[0] * 510 * K), (1 - ((d @ u) / z / th * 0.5 + 0.5)) * 600 * K - round((1 - b[3]) * 600 * K), z
J, B = g.load(glb); W_, H_ = x1 - x0, y1 - y0; Zb = np.full((H_, W_), np.inf); Im = np.full((H_, W_), -1); UVb = np.zeros((H_, W_, 2)); names = []; pics = {}; gy, gx = np.mgrid[0:H_, 0:W_]; gx = gx + 0.5; gy = gy + 0.5
par = {c: i for i, n_ in enumerate(J['nodes']) for c in n_.get('children', [])}
for nd in J['nodes']:
    if 'mesh' not in nd: continue
    m = J['meshes'][nd['mesh']]; tr = np.array(nd.get('translation', [0, 0, 0]), np.float64); k_ = J['nodes'].index(nd)
    while k_ in par: k_ = par[k_]; tr = tr + np.array(J['nodes'][k_].get('translation', [0, 0, 0]), np.float64)      # the parents' places (no turn or scale is read: a still of such a file is refused by `agree`)
    for pr in m['primitives']:
        at = pr['attributes']; P = (g.acc(J, B, at['POSITION']).astype(np.float64) + tr) * 1000.0; T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); UV = g.acc(J, B, at['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in at else None
        part = g.acc(J, B, at['_PART']).astype(np.float64).ravel() if '_PART' in at else None; hp = float(arg.get('--hairPart', 6)); mat = J['materials'][pr['material']]; bt = mat.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        kinds = [(m['name'], np.ones(len(T), bool))] if part is None or len(part) != len(P) else [(m['name'] + '.hair', (part[T] == hp).all(1)), (m['name'], ~(part[T] == hp).all(1))]
        x, y, z = px(P); A = np.stack([x - x0, y - y0, z], 1)[T]; inw = (A[:, :, 0].max(1) >= 0) & (A[:, :, 0].min(1) <= W_) & (A[:, :, 1].max(1) >= 0) & (A[:, :, 1].min(1) <= H_) & (A[:, :, 2] > 0).all(1)
        for nm, sel in kinds:
            k = len(names); names.append(nm)
            if bt is not None and UV is not None:
                bv = J['bufferViews'][J['images'][J['textures'][bt['index']]['source']]['bufferView']]; o = bv.get('byteOffset', 0); pics[k] = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB')).astype(int)
            for i in np.nonzero(inw & sel)[0]:
                p = A[i]; xa = max(int(p[:, 0].min()), 0); xb = min(int(p[:, 0].max()) + 1, W_); ya = max(int(p[:, 1].min()), 0); yb = min(int(p[:, 1].max()) + 1, H_)
                if xa >= xb or ya >= yb: continue
                e1 = p[1, :2] - p[0, :2]; e2 = p[2, :2] - p[0, :2]; d = e1[0] * e2[1] - e1[1] * e2[0]
                if d == 0: continue
                X = gx[ya:yb, xa:xb] - p[0, 0]; Y = gy[ya:yb, xa:xb] - p[0, 1]; w1 = (X * e2[1] - Y * e2[0]) / d; w2 = (e1[0] * Y - e1[1] * X) / d; w0 = 1 - w1 - w2; zz = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; mk = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (zz < Zb[ya:yb, xa:xb])
                if not mk.any(): continue
                Zb[ya:yb, xa:xb][mk] = zz[mk]; Im[ya:yb, xa:xb][mk] = k
                if UV is not None: q = UV[T[i]]; UVb[ya:yb, xa:xb][mk] = (w0[..., None] * q[0] + w1[..., None] * q[1] + w2[..., None] * q[2])[mk]
S = np.asarray(Image.open(os.path.join(S_, st['file'])).convert('RGB')).astype(int)[y0:y1, x0:x1]; dk = S.sum(2) < DARK; out = dict(tool='still_whose.py', drawn=os.path.basename(glb), still=st['file'], winPx=[x0, y0, x1, y1], darkUnderRgbSum=DARK, meshes={})
tint = np.zeros((H_, W_, 3), np.uint8); hair = np.zeros((H_, W_), bool)
for k, nm in enumerate(names):
    m = Im == k
    if not m.any(): continue
    recm = dict(px=int(m.sum()), darkPx=int((m & dk).sum()))
    if 'hair' in nm: hair |= m; tint[m] = (60, 90, 255)
    elif k in pics:
        A_ = pics[k]; hh, ww = A_.shape[:2]; tex = A_[np.clip((UVb[..., 1] * hh).astype(int), 0, hh - 1), np.clip((UVb[..., 0] * ww).astype(int), 0, ww - 1)].sum(2); both = m & dk & (tex < DARK); only = m & dk & (tex >= DARK)
        recm.update(darkInThePicture=int(both.sum()), darkInTheStillOnly=int(only.sum()), pictureDarkStillNot=int((m & ~dk & (tex < DARK)).sum())); tint[both] = (255, 0, 0); tint[only] = (255, 220, 0)
    out['meshes'][nm] = recm
out['none'] = int((Im < 0).sum()); out['agree_hairDraws_stillDark'] = round(float((hair == dk).mean()), 4); s = json.dumps(out); print(s)
if arg.get('--json'): open(arg['--json'], 'w').write(s)
if arg.get('--out'):
    bare = S.astype(np.uint8); ov = bare.copy(); mk = tint.any(2); ov[mk] = (0.45 * ov[mk] + 0.55 * tint[mk]).astype(np.uint8); Image.fromarray(np.concatenate([bare, ov], 1)).resize((W_ * 2 * 3, H_ * 3), Image.NEAREST).save(arg['--out'], quality=88)
