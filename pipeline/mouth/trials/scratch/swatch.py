# swatch.py in.glb out.glb : TRIAL ONLY. Paints a pale patch (sRGB 249,245,233; 24 x 24 texels at 2048, scaled with the
# picture) into the face's colour picture where no triangle of the file reads it, and flattens the normal picture there.
import sys, json, struct, io, numpy as np
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
views = [bytes(bin_[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in g['bufferViews']]
mat = next(m for m in g['materials'] if m['name'].endswith('_face'))
ci = g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; ni = g['textures'][mat['normalTexture']['index']]['source']
def acc(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; ct = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; st = v.get('byteStride') or np.dtype(ct).itemsize * k
    raw = np.frombuffer(bin_, np.uint8, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0), count=(a['count'] - 1) * st + np.dtype(ct).itemsize * k)
    return np.lib.stride_tricks.as_strided(raw, (a['count'], np.dtype(ct).itemsize * k), (st, 1)).copy().view(ct).reshape(a['count'], k)
col = Image.open(io.BytesIO(views[g['images'][ci]['bufferView']])).convert('RGB'); nor = Image.open(io.BytesIO(views[g['images'][ni]['bufferView']])).convert('RGB')
W, H = col.size; cov = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(cov)
mi = g['materials'].index(mat)
for m in g['meshes']:
    for p in m['primitives']:
        if p.get('material') == mi and 'TEXCOORD_0' in p['attributes']:
            uv = acc(p['attributes']['TEXCOORD_0']).astype(float); f = acc(p['indices']).reshape(-1, 3)
            px = uv * [W, H]
            for t in f:
                dr.polygon([tuple(px[i]) for i in t], fill=255, outline=255)
c = np.asarray(cov) > 0
from scipy import ndimage
free = ~ndimage.binary_dilation(c, iterations=max(8, W // 128))
S = max(16, 24 * W // 2048); M = S  # the patch and a margin of its own size round it
ok = ndimage.minimum_filter(free.astype(np.uint8), size=S + 2 * M) > 0
ok[:S + M] = ok[-S - M:] = False; ok[:, :S + M] = ok[:, -S - M:] = False
assert ok.any(), 'no free place in the picture'
ys, xs = np.nonzero(ok); k = np.argmin((ys - H // 2) ** 2 + (xs - W // 2) ** 2); y, x = int(ys[k]), int(xs[k])
box = (x - S // 2 - M // 2, y - S // 2 - M // 2, x + S // 2 + M // 2, y + S // 2 + M // 2)
ImageDraw.Draw(col).rectangle(box, fill=(249, 245, 233)); ImageDraw.Draw(nor).rectangle(box, fill=(128, 128, 255))
for i, im in ((ci, col), (ni, nor)):
    f = io.BytesIO(); mt = g['images'][i]['mimeType']
    im.save(f, 'JPEG', quality=95, subsampling=0) if mt == 'image/jpeg' else im.save(f, 'PNG')
    views[g['images'][i]['bufferView']] = f.getvalue()
blob = bytearray()
for v, d in zip(g['bufferViews'], views):
    while len(blob) % 4: blob.append(0)
    v['byteOffset'] = len(blob); v['byteLength'] = len(d); blob += d
while len(blob) % 4: blob.append(0)
g['buffers'][0]['byteLength'] = len(blob); j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + 8 + len(blob)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
print(out, 'picture', (W, H), 'patch box', box, 'uv', round(x / W, 4), round(y / H, 4), 'free share', round(float(free.mean()), 3))
