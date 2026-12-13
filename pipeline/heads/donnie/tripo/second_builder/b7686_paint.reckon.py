#!/usr/bin/env python3
# B7686 5 (i): the paint step as a FORECAST. READING ONLY: no start, no file written but <out.json>; the two head
# files of the join's tree are opened "rb" and decoded in memory; the copy is NOT opened (P3's numbers come from
# my kept reads). Sets PATCH and CHEEK on still A as b7610.driver.py lines 17 to 30. The fit (b7328) gives each
# still px of his skin its u, v in the FILM head's colour picture and its rest place x, y, z; the rough picture's
# texel is taken at the NEAREST point of the rough mesh "head" to that rest place (by point, not by triangle).
# RULE written before the read: F = 0.89 / (patch over cheek) is the factor on the patch's LEVEL; on the picture's
# linear colour it is the same only if all the patch's light is diffuse (sheen share s UNKNOWN: level factor
# 1 + (F - 1)(1 - s)). FORECAST before the read: Q1 the film picture's own patch over cheek (linear luminance) lies
# 0.85 to 1.15 (the gap is light or form, not paint); Q2 patch texels a channel of which would pass 255 at F under
# X1: under 5 in 100; Q3 distinct film texels under PATCH: 1,000 to 8,000; Q4 CHEEK px whose film texel lies within
# 8 texels of a PATCH texel: over 0 (the sets touch).
# usage: python3 -B b7686_paint.reckon.py <fit.npz> <out.json> A=<still> FILM=<glb> ROUGH=<glb>
import json, sys, struct, io, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
fnpz, fout = sys.argv[1:3]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(arg["A"]); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
smp = full("samples"); skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "CHEEK": CHEEK}
U, V, X, Y, Z = [full(n) for n in ("u", "v", "x", "y", "z")]
LW = np.array([0.2126, 0.7152, 0.0722])

def acc(j, b, off, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5125: np.uint32, 5122: np.int16, 5120: np.int8}[a['componentType']]
    start = off + bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride', 0); size = np.dtype(dt).itemsize * n
    if stride and stride != size:
        raw = np.frombuffer(b, np.uint8, count=stride * (a['count'] - 1) + size, offset=start)
        idx = (np.arange(a['count'])[:, None] * stride + np.arange(size)[None, :]).ravel()
        arr = np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], n)
    else:
        arr = np.frombuffer(b, dt, count=a['count'] * n, offset=start).reshape(a['count'], n)
    arr = arr.astype(float)
    if a.get('normalized'): arr = arr / {np.uint8: 255.0, np.uint16: 65535.0, np.int8: 127.0, np.int16: 32767.0}[dt]
    return arr

def head(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); off = 20 + n + 8
    mesh = [m for m in j['meshes'] if m['name'] == 'head'][0]; p = mesh['primitives'][0]; mat = j['materials'][p['material']]
    tex = j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; img = j['images'][tex['source']]
    bv = j['bufferViews'][img['bufferView']]; raw = b[off + bv.get('byteOffset', 0): off + bv.get('byteOffset', 0) + bv['byteLength']]
    pic = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float64)
    users = [m['name'] for m in j['materials'] if m.get('pbrMetallicRoughness', {}).get('baseColorTexture', {}).get('index') == mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    return {'P': acc(j, b, off, p['attributes']['POSITION']), 'UV': acc(j, b, off, p['attributes']['TEXCOORD_0']), 'pic': pic,
            'facts': {'file': path, 'sha256_8': hashlib.sha256(b).hexdigest()[:8], 'bytes': len(b), 'picture': img.get('name'), 'kind': img.get('mimeType'),
                      'pictureBytes': len(raw), 'pictureSha256_8': hashlib.sha256(raw).hexdigest()[:8], 'size': [int(pic.shape[1]), int(pic.shape[0])],
                      'material': mat['name'], 'materialsThatUseIt': users, 'headPoints': int(len(acc(j, b, off, p['attributes']['POSITION'])))}}

def texel_reads(pic, col, row, F):
    Hh, Ww = pic.shape[:2]; c = np.clip(col, 0, Ww - 1); r = np.clip(row, 0, Hh - 1)
    key = np.unique(r.astype(np.int64) * Ww + c); rr, cc = key // Ww, key % Ww
    px = pic[rr, cc]; l = lin(px); m = l.mean(0); out = {'distinctTexels': int(len(key)), 'box cols': [int(cc.min()), int(cc.max())], 'box rows': [int(rr.min()), int(rr.max())],
        'box cols 5 to 95 in 100': [int(v) for v in np.percentile(cc, [5, 95])], 'box rows 5 to 95 in 100': [int(v) for v in np.percentile(rr, [5, 95])],
        'meanAsLevels': [round(float(v), 1) for v in srgb(m)], 'linearLuminance': round(float(m @ LW), 4), 'redOverGreenLinear': round(float(m[0] / m[1]), 4), 'blueOverGreenLinear': round(float(m[2] / m[1]), 4),
        'greatestLevel': [int(v) for v in px.max(0)]}
    for name, f in F.items():
        out[f'at times {name}'] = {'factor': round(f, 4), 'meanAsLevels': [round(float(v), 1) for v in srgb(m * f)], 'texelsWithAChannelPast255': int(((l * f) > 1.0).any(1).sum()),
                                   'inAHundred': round(float(((l * f) > 1.0).any(1).mean() * 100), 2)}
    return out, np.stack([cc, rr], 1), m

film = head(arg['FILM']); rough = head(arg['ROUGH']); out = {'what': 'B7686 5 (i): the paint step as a forecast; reading only; no start; the copy not opened',
    'sets on A': {k: int(v.sum()) for k, v in sets.items()}, 'film': film['facts'], 'rough': rough['facts']}
# which way v runs in the fit: the picture's luminance at (u, v) against at (u, 1 - v), over his skin px, beside still A's
Hf, Wf = film['pic'].shape[:2]; lumA = (LA @ LW)[skin]
def at(vv):
    return (lin(film['pic'][np.clip(np.floor(vv[skin] * Hf).astype(int), 0, Hf - 1), np.clip(np.floor((U[skin] % 1.0) * Wf).astype(int), 0, Wf - 1)]) @ LW)
cv, c1v = float(np.corrcoef(at(V % 1.0), lumA)[0, 1]), float(np.corrcoef(at((1 - V) % 1.0), lumA)[0, 1])
flip = c1v > cv; out['v of the fit'] = {'correlation with A, v as it is': round(cv, 4), 'with 1 - v': round(c1v, 4), 'taken': '1 - v' if flip else 'v as it is'}
VV = ((1 - V) if flip else V) % 1.0
PC = {'as the page stands (A)': 0.1353 / 0.5597, 'X1': 0.707, 'X2': 0.706}
F = {f'{k}, to 0.89': 0.89 / v for k, v in PC.items()}; out['factor on the patch level to 0.89'] = {k: round(v, 4) for k, v in F.items()}
tree = cKDTree(rough['P']); Hr, Wr = rough['pic'].shape[:2]; tex = {}; means = {}
out['fit rest places against the film mesh'] = {'fit x y z least': [round(float(a[skin].min()), 4) for a in (X, Y, Z)], 'greatest': [round(float(a[skin].max()), 4) for a in (X, Y, Z)],
    'film mesh least': [round(float(v), 4) for v in film['P'].min(0)], 'greatest ': [round(float(v), 4) for v in film['P'].max(0)],
    'rough mesh least': [round(float(v), 4) for v in rough['P'].min(0)], 'greatest  ': [round(float(v), 4) for v in rough['P'].max(0)]}
for k, m in sets.items():
    rf, tf, mf = texel_reads(film['pic'], np.floor((U[m] % 1.0) * Wf).astype(int), np.floor(VV[m] * Hf).astype(int), F)
    d, i = tree.query(np.stack([X[m], Y[m], Z[m]], 1)); uv = rough['UV'][i]
    rr_, tr, mr = texel_reads(rough['pic'], np.floor((uv[:, 0] % 1.0) * Wr).astype(int), np.floor((uv[:, 1] % 1.0) * Hr).astype(int), F)
    rr_['nearestRoughPointMm: median, 95 in 100, greatest'] = [round(float(v) * 1000, 2) for v in (np.median(d), np.percentile(d, 95), d.max())]
    rr_['distinctRoughPoints'] = int(len(np.unique(i)))
    rr_['rest place box x, y, z (m)'] = [[round(float(a[m].min()), 4), round(float(a[m].max()), 4)] for a in (X, Y, Z)]
    out[k] = {'film picture': rf, 'rough picture': rr_}; tex[k] = (tf, tr); means[k] = (mf, mr)
for t, name in ((0, 'film'), (1, 'rough')):
    out[f'{name} picture, patch over cheek'] = {'linearLuminance': round(float((means['PATCH'][t] @ LW) / (means['CHEEK'][t] @ LW)), 4),
        'by channel R G B': [round(float(v), 4) for v in means['PATCH'][t] / means['CHEEK'][t]]}
    dd, _ = cKDTree(tex['PATCH'][t]).query(tex['CHEEK'][t])
    out[f'{name} picture, CHEEK texels by distance to the nearest PATCH texel'] = {'cheekTexels': int(len(dd)), 'the same texel': int((dd == 0).sum()), 'within 4': int((dd <= 4).sum()), 'within 8': int((dd <= 8).sum()),
        'within 16': int((dd <= 16).sum()), 'median': round(float(np.median(dd)), 1), 'greatest': round(float(dd.max()), 1)}
# still px: CHEEK px within 3 px of a PATCH px
pp = np.argwhere(PATCH); cc_ = np.argwhere(CHEEK); d3, _ = cKDTree(pp).query(cc_); out['still A: CHEEK px within 3 px of a PATCH px'] = int((d3 <= 3).sum())
# forecast of patch over cheek with the paint at each factor, sheen share s of the patch's level 0, 0.1, 0.2 (UNKNOWN)
fc = {}
for cell, pc in PC.items():
    for name, f in F.items():
        fc[f'{cell}; paint times {round(f, 3)} ({name})'] = {f's {s}': round(pc * (1 + (f - 1) * (1 - s)), 3) for s in (0, 0.1, 0.2)}
out['forecast patch over cheek, the cheek left alone'] = fc
json.dump(out, open(fout, 'w'), indent=1); print(json.dumps(out, indent=1))
