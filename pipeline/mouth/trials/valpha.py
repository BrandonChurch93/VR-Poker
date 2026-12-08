#!/usr/bin/env python3
"""valpha.py <vince-head.rough.glb> x,y [x,y ...]: B3746 (3), the skin map's alpha at the texels under px of the far frame. vsliver.py's pose and eye; for
each px the skin triangle facing the eye at the px's middle, its uv there (TEXCOORD_0 of the file), and the base colour map's texel there: r, g, b, alpha.
Also printed: the material's alphaMode and alphaCutoff as the file names them, the map's size and mode, and over the whole map the least alpha and the
count of texels under 255. The map is read from the file's own bytes; nothing is drawn."""
import sys, io, json, struct, numpy as np
from PIL import Image
argv0 = list(sys.argv); src = open('/tmp/mi/vsliver.py').read().rsplit('\nmain()', 1)[0].split('\ndef main():')[0]; sys.argv = argv0[:2]; exec(src)
P, part, F, miss = read(argv0[1]); Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]
raw = open(argv0[1], 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
pr = [p for m in g['meshes'] for p in m['primitives'] if '_PART' in p['attributes']][0]; ac = g['accessors'][pr['attributes']['TEXCOORD_0']]; bv = g['bufferViews'][ac['bufferView']]
assert ac['componentType'] == 5126; UV = np.frombuffer(raw, '<f4', ac['count'] * 2, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, 2)
mat = g['materials'][pr['material']]; pbr = mat.get('pbrMetallicRoughness', {}); ti = pbr.get('baseColorTexture', {}).get('index')
print(f"material {mat.get('name')}: alphaMode {mat.get('alphaMode', 'not named (OPAQUE by the format)')}, alphaCutoff {mat.get('alphaCutoff', 'not named')}, doubleSided {mat.get('doubleSided', False)}, baseColorFactor {pbr.get('baseColorFactor', 'not named')}")
im = None
if ti is not None:
    img = g['images'][g['textures'][ti]['source']]; ib = g['bufferViews'][img['bufferView']]; data = raw[b0 + ib.get('byteOffset', 0): b0 + ib.get('byteOffset', 0) + ib['byteLength']]; im = Image.open(io.BytesIO(data))
    print(f"its base colour map: {img.get('mimeType')}, {im.size[0]} by {im.size[1]}, mode {im.mode}" + ('' if 'A' in im.mode else ': NO alpha channel in the file'))
    a = np.asarray(im.convert('RGBA')); print(f"over the whole map: least alpha {int(a[..., 3].min())}, texels with alpha under 255: {int((a[..., 3] < 255).sum())} of {a.shape[0] * a.shape[1]}")
else: print("no base colour map in the file's material")
f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
A, B, C = S[F[:, 0]], S[F[:, 1]], S[F[:, 2]]; area = 0.5 * ((B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1])); front = area < 0
lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C); tp = part[F].max(1)
for a_ in argv0[2:]:
    x, y = [int(v) for v in a_.split(',')]; X, Y = x + 0.5, y + 0.5; best = None
    for t in np.nonzero((hi[:, 0] > X) & (lo[:, 0] < X) & (hi[:, 1] > Y) & (lo[:, 1] < Y) & (tp == 0) & front)[0]:
        p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1]); w0 = ((q[1] - s[1]) * (X - s[0]) + (s[0] - q[0]) * (Y - s[1])) / d; w1 = ((s[1] - p[1]) * (X - s[0]) + (p[0] - s[0]) * (Y - s[1])) / d; w = np.array([w0, w1, 1 - w0 - w1])
        if (w >= 0).all():
            wp = w / depth[F[t]]; z = 1 / wp.sum()
            if best is None or z < best[0]: best = (z, t, (wp * z) @ UV[F[t]])
    if best is None: print(f"px {x},{y}: no skin facing the eye at its middle"); continue
    z, t, uv = best; s = f"px {x},{y}: skin triangle {t}, uv {uv[0]:.4f},{uv[1]:.4f}"
    if im is not None:
        a = np.asarray(im.convert('RGBA')); tx, ty = int(np.floor((uv[0] % 1) * a.shape[1])), int(np.floor((uv[1] % 1) * a.shape[0])); px = a[ty, tx]; nb = a[max(ty - 1, 0):ty + 2, max(tx - 1, 0):tx + 2, 3]
        s += f", texel {tx},{ty}: r {px[0]} g {px[1]} b {px[2]} ALPHA {px[3]}; least alpha in its 3 by 3: {int(nb.min())}"
    print(s)
