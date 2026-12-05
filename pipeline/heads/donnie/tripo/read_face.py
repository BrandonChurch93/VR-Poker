"""read_face.py: what a head file carries on the forehead, the two sockets and a cheek, read from the file alone, beside the Tripo file's own at the same places.

    python3 read_face.py --source source.glb --heads name=a.glb,name=b.glb [--out x.json]

Places, in the head's own frame in mm (origin between the eyes, x to his left, y up, z forward): see PLACES. Each place is the skin's triangles (the hair's part
left out on a rough head) whose middle lies in the box and faces forward; 16 spots a triangle, each counted by the triangle's area.
At each spot: the colour picture's texel (nearest), the point colour (COLOR_0) read between the corners, and their product as the page multiplies them (the picture
taken to linear light, times the point colour); the points' normal read between the corners against the head's up (y) and forward (z); the normal picture's texel
as a vector in its own frame. The Tripo file: at the nearest of its points to each spot, its picture's texel at that point's uv and its normal.
"""
import argparse, io, json, os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbio
PLACES = dict(forehead=[-32, 32, 34, 58, 0, 200], socket_his_left=[26, 66, -16, 20, -15, 200], socket_his_right=[-66, -26, -16, 20, -15, 200], cheek_his_left=[40, 70, -60, -30, -20, 200])
ap = argparse.ArgumentParser(); ap.add_argument('--source', required=True); ap.add_argument('--heads', required=True); ap.add_argument('--out', default='')
a = ap.parse_args()
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
lum = lambda c: c @ np.array([0.2126, 0.7152, 0.0722])
def pic(J, B, ti):
    bv = J['bufferViews'][J['images'][J['textures'][ti]['source']]['bufferView']]
    return np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')).astype(np.float64) / 255.0
def tex(im, uv):
    h, w = im.shape[:2]; return im[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
r_ = np.random.default_rng(1).random((16, 2)); r_[r_.sum(1) > 1] = 1 - r_[r_.sum(1) > 1]; BAR = np.c_[1 - r_.sum(1), r_]
def spots(m, box, scale):
    P = m['P'] * scale; T = m['T']
    if 'part' in m: T = T[(m['part'].reshape(len(P), -1)[:, 0][T] <= 5).all(1)]
    c = P[T].mean(1); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); ar = np.linalg.norm(n, axis=1) / 2; n /= np.maximum(2 * ar, 1e-12)[:, None]
    k = (c[:, 0] > box[0]) & (c[:, 0] < box[1]) & (c[:, 1] > box[2]) & (c[:, 1] < box[3]) & (c[:, 2] > box[4]) & (c[:, 2] < box[5]) & (n[:, 2] > 0.3)
    return T[k], ar[k]
# the Tripo file
Js, Bs = glbio.load(a.source); S = [];
for mm_ in Js['meshes']:
    pr = mm_['primitives'][0]; at = pr['attributes']
    S.append(dict(P=glbio.acc(Js, Bs, at['POSITION']).astype(np.float64), N=glbio.acc(Js, Bs, at['NORMAL']).astype(np.float64), UV=glbio.acc(Js, Bs, at['TEXCOORD_0']).astype(np.float64), im=pic(Js, Bs, Js['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index'])))
sP = np.concatenate([s['P'] for s in S]); sN = np.concatenate([s['N'] for s in S]); sC = np.concatenate([tex(s['im'], s['UV']) for s in S])
out = dict(tool='read_face.py', placesMm=PLACES, source=dict(file=os.path.basename(a.source), points=int(len(sP)), boxM=[sP.min(0).round(4).tolist(), sP.max(0).round(4).tolist()]), heads={})
tree = cKDTree(sP * 1000.0)
for spec in a.heads.split(','):
    name, path = spec.split('='); J, B = glbio.load(path); m = glbio.read_mesh(J, B, 'head'); mat = next(x for x in J['materials'] if x['name'] == m['material'])
    col = pic(J, B, mat['pbrMetallicRoughness']['baseColorTexture']['index']); nor = pic(J, B, mat['normalTexture']['index']) * 2 - 1
    row = dict(file=os.path.basename(path), pointColour='COLOR_0' if 'C' in m else None, picturePx=[col.shape[1], col.shape[0]], normalScale=mat['normalTexture'].get('scale', 1.0), places={})
    for pl, box in PLACES.items():
        T, ar = spots(m, box, 1000.0)
        if not len(T): row['places'][pl] = None; continue
        w = np.repeat(ar, len(BAR)); w /= w.sum(); mean = lambda v: (v * (w[:, None] if v.ndim > 1 else w)).sum(0)
        ip = lambda A: np.einsum('kc,tcd->tkd', BAR, A[T]).reshape(-1, A.shape[1])
        X = ip(m['P']) * 1000.0; uv = ip(m['UV']); N = ip(m['N']); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        c = tex(col, uv); pc = ip(m['C'][:, :3]) if 'C' in m else np.ones_like(c); nv = tex(nor, uv); drawn = lin(c) * pc
        d, i = tree.query(X); sc = sC[i]; sn = sN[i]
        rnd = lambda v: [round(float(x), 4) for x in np.atleast_1d(v)]
        row['places'][pl] = dict(triangles=int(len(T)), areaMm2=round(float(ar.sum()), 1),
            picture255=[round(float(x) * 255, 1) for x in mean(c)], pointColour=rnd(mean(pc)), pointColourLeast=round(float(pc.min()), 3), spotsWithPointColourUnder09=round(float(w[(pc.min(1) < 0.9)].sum()), 4),
            drawnLinear=rnd(mean(drawn)), drawnLinearLight=round(float(mean(lum(drawn))), 4),
            normalUp=round(float(mean(N[:, 1])), 4), normalForward=round(float(mean(N[:, 2])), 4), normalSide=round(float(mean(N[:, 0])), 4), normalPictureMean=rnd(mean(nv)),
            tripo=dict(apartMmMiddle=round(float(np.median(d)), 2), picture255=[round(float(x) * 255, 1) for x in mean(sc)], linearLight=round(float(mean(lum(lin(sc)))), 4), normalUp=round(float(mean(sn[:, 1])), 4), normalForward=round(float(mean(sn[:, 2])), 4)),
            drawnOverTripoLight=round(float(mean(lum(drawn)) / max(mean(lum(lin(sc))), 1e-9)), 4), pictureOverTripo=[round(float(x), 4) for x in mean(c) / np.maximum(mean(sc), 1e-9)])
    out['heads'][name] = row
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out))
