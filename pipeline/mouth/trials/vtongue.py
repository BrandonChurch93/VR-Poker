#!/usr/bin/env python3
"""vtongue.py <fitted head glb> <trace json> <trace png (the plain bake of the same face and view)> [built piece npz]: what sets the lightness of the tongue
in a still (B2393 (3)). Three numbers a part (3 the tongue, 1 and 2 the teeth rows, 5 the hollow): OWN, the lum its point colours would give with no light at
all (the mean linear colour times the material's base factor, sRGB-coded); STILL, the lum of its px in the still (the px where the part is the nearest front
of the head, drawn again from the trace at px middles); LIGHT, the still's mean linear colour over the own linear colour (what the game's lights and tone
do to it). With the built piece: SHADE, the fitted file's part colours over the built piece's (what the fit's gains and shades did to them). Also the share
of each part's seen px area whose normal points up (ny > 0.5), which is where the bench's lamp stands."""
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
import glbio
from PIL import Image
glb, tj, png = sys.argv[1:4]
g, b = glbio.load(glb); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; F = np.asarray(d['idx']).reshape(-1, 3).astype(int)
part = np.asarray(A['_PART']).reshape(-1).astype(int); col = np.asarray(A['COLOR_0'], float)[:, :3]
if col.max() > 2: col = col / (65535.0 if col.max() > 255 else 255.0)
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mat = g['materials'][g['meshes'][head['mesh']]['primitives'][0].get('material', 0)]
pbr = mat.get('pbrMetallicRoughness', {}); bf = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1]))[:3]
print('material', json.dumps({k: (v if not isinstance(v, dict) else {kk: vv for kk, vv in v.items()}) for k, v in mat.items()})[:400])
T = json.load(open(tj)); xy = np.array(T['xy']).reshape(-1, 6); S = xy[:, :2]; Z = xy[:, 2]; W = xy[:, 3:]; cam = np.array(T['camPos'])
assert len(S) == len(part), (len(S), len(part)); Ft = np.array(T['index']).reshape(-1, 3); assert len(Ft) == len(F)
im = np.array(Image.open(png).convert('RGB')).astype(float); H, Wd = im.shape[:2]
pp = part[F]; tp = np.where((pp == pp[:, :1]).all(1), pp[:, 0], 0)                     # a triangle's part where its three points agree
m = part > 0; x0, x1 = int(S[m, 0].min()) - 4, int(S[m, 0].max()) + 5; y0, y1 = int(S[m, 1].min()) - 4, int(S[m, 1].max()) + 5
x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, Wd), min(y1, H)
zb = np.full((y1 - y0, x1 - x0), 9e9); own = np.full(zb.shape, -1); tri = np.full(zb.shape, -1)
n = np.cross(W[F[:, 1]] - W[F[:, 0]], W[F[:, 2]] - W[F[:, 0]]); nn = np.linalg.norm(n, axis=1); n = n / np.where(nn == 0, 1, nn)[:, None]
front = (n * (cam - W[F].mean(1))).sum(1) > 0
for i in np.nonzero(front)[0]:
    a, b_, c = S[F[i]]; bx0, bx1 = int(np.floor(min(a[0], b_[0], c[0]))), int(np.ceil(max(a[0], b_[0], c[0]))); by0, by1 = int(np.floor(min(a[1], b_[1], c[1]))), int(np.ceil(max(a[1], b_[1], c[1])))
    bx0, bx1, by0, by1 = max(bx0, x0), min(bx1, x1 - 1), max(by0, y0), min(by1, y1 - 1)
    if bx0 > bx1 or by0 > by1: continue
    den = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
    if abs(den) < 1e-9: continue
    X, Y = np.meshgrid(np.arange(bx0, bx1 + 1) + 0.5, np.arange(by0, by1 + 1) + 0.5)
    l1 = ((b_[1] - c[1]) * (X - c[0]) + (c[0] - b_[0]) * (Y - c[1])) / den; l2 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; l3 = 1 - l1 - l2
    ins = (l1 >= 0) & (l2 >= 0) & (l3 >= 0); z = l1 * Z[F[i, 0]] + l2 * Z[F[i, 1]] + l3 * Z[F[i, 2]]
    sub = zb[by0 - y0:by1 - y0 + 1, bx0 - x0:bx1 - x0 + 1]; w = ins & (z < sub)
    sub[w] = z[w]; own[by0 - y0:by1 - y0 + 1, bx0 - x0:bx1 - x0 + 1][w] = tp[i]; tri[by0 - y0:by1 - y0 + 1, bx0 - x0:bx1 - x0 + 1][w] = i
crop = im[y0:y1, x0:x1]; lum = crop @ np.array([0.299, 0.587, 0.114])
def enc(l): l = np.clip(l, 0, 1); return np.where(l <= 0.0031308, 12.92 * l, 1.055 * l ** (1 / 2.4) - 0.055) * 255
def dec(s): s = s / 255.0; return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
built = np.load(sys.argv[4]) if len(sys.argv) > 4 else None
if built is not None: print('built piece keys', list(built.keys())[:12])
name = {1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'hollow'}
print(f'box x {x0}..{x1}, y {y0}..{y1}; still {png}')
for p in (3, 1, 2, 4, 5):
    k = part == p; c = col[k].mean(0) * bf; ownl = float(enc(c) @ np.array([0.299, 0.587, 0.114])); w = own == p
    if w.sum() == 0: print(f'PART {p} {name[p]}: {int(k.sum())} points; OWN linear {np.round(c, 3).tolist()} lum {ownl:.1f}; no px seen'); continue
    sl = dec(crop[w]).mean(0); up = float((n[tri[w], 1] > 0.5).mean())
    print(f'PART {p} {name[p]}: {int(k.sum())} points; OWN linear {np.round(c, 3).tolist()} srgb {np.round(enc(c)).astype(int).tolist()} lum {ownl:.1f}; STILL {int(w.sum())} px lum mean {lum[w].mean():.1f} p50 {np.median(lum[w]):.1f} rgb {np.round(crop[w].mean(0)).astype(int).tolist()}; LIGHT (still linear over own linear) {np.round(sl / np.maximum(c, 1e-6), 2).tolist()}; seen px with the normal up (ny > 0.5) {up:.2f}, mean ny {n[tri[w], 1].mean():+.2f}, mean n toward the eye {((n[tri[w]] * (cam - W[F[tri[w]]].mean(1))).sum(1) / np.linalg.norm(cam - W[F[tri[w]]].mean(1), axis=1)).mean():+.2f}')
