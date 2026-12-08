#!/usr/bin/env python3
"""paintread.py <label> <head.glb>: B3145 (4): the paint of the mouth's piece as the file holds it, before any light: for each part (_PART 1 upper row, 2 lower
row, 3 tongue, 4 gums, 5 hollow) the points' count and the median over the points of COLOR_0 (as stored: linear) times the base colour factor times the base
colour picture's texel at the point's TEXCOORD_0 (decoded sRGB to linear), written as linear and as sRGB 0..255 (the sRGB curve, no tone curve, no grade).
The hollow is given whole, and by thirds of its height (y) in the head's own frame. Reads only."""
import sys, json, struct, io, numpy as np
from PIL import Image
lab, src = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; binb = raw[b0:]
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
def acc(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    st = bv.get('byteStride'); n = ac['count']
    if st and st != np.dtype(dt).itemsize * w: a = np.stack([np.frombuffer(binb, dt, w, off + k * st) for k in range(n)])
    else: a = np.frombuffer(binb, dt, n * w, off).reshape(-1, w)
    a = a.astype(float)
    if ac.get('normalized'): a = a / {5121: 255.0, 5123: 65535.0}[ac['componentType']]
    return a
A = pr['attributes']; part = acc(A['_PART']).ravel().round().astype(int); col = acc(A['COLOR_0'])[:, :3]; pos = acc(A['POSITION'])
m = g['materials'][pr['material']]; pb = m.get('pbrMetallicRoughness', {}); fac = np.array(pb.get('baseColorFactor', [1, 1, 1, 1]), float)[:3]
tex = np.ones((len(part), 3))
if 'baseColorTexture' in pb and 'TEXCOORD_0' in A:
    im = g['images'][g['textures'][pb['baseColorTexture']['index']]['source']]; bv = g['bufferViews'][im['bufferView']]
    T = np.asarray(Image.open(io.BytesIO(binb[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB'), float) / 255
    uv = acc(A['TEXCOORD_0']); h, w = T.shape[:2]; x = np.clip((uv[:, 0] % 1.0) * w, 0, w - 1).astype(int); y = np.clip((uv[:, 1] % 1.0) * h, 0, h - 1).astype(int)
    s = T[y, x]; tex = np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
lin = col * fac * tex
def srgb(v): v = np.clip(v, 0, 1); return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055) * 255
def row(name, k):
    if not k.any(): print(f'PAINT {lab} {name}: 0 points'); return
    md = np.median(lin[k], 0); s = srgb(md); L = 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]
    print(f'PAINT {lab} {name}: {int(k.sum())} points, stored colour from {col[k].min():.3f}..{col[k].max():.3f} -> linear {md[0]:.4f}, {md[1]:.4f}, {md[2]:.4f}; sRGB {s[0]:.0f}, {s[1]:.0f}, {s[2]:.0f} (Lum {L:.0f}); texel median {np.median(tex[k],0).round(3).tolist()}; over 1.0: {int((lin[k] > 1).any(1).sum())} points')
print(f'PAINT {lab} material {m.get("name")} factor {fac.tolist()} extensions {list(m.get("extensions", {}))} points {len(part)}')
for p, nm in ((1, 'upper row (part 1)'), (2, 'lower row (part 2)'), (3, 'tongue (part 3)'), (4, 'gums (part 4)'), (5, 'hollow (part 5)')): row(nm, part == p)
k5 = part == 5
if k5.any():
    y = pos[:, 1]; lo, hi = y[k5].min(), y[k5].max(); t = (y - lo) / max(hi - lo, 1e-9)
    for a, b, nm in ((0, 1/3, 'hollow, lowest third (the floor)'), (1/3, 2/3, 'hollow, middle third'), (2/3, 1.01, 'hollow, top third')): row(nm, k5 & (t >= a) & (t < b))
