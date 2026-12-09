import sys, io, json, struct, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.path.insert(0, '/tmp/vh/gap')
import pick_seat as ps
f = sys.argv[1]; head, g = ps.load(f); J = g['json']; P = head.P; T = head.T; nums = g['head']['node']['extras']['partNumbers']; inv = {v: k for k, v in nums.items()}
nd = [x for x in J['nodes'] if x.get('name') == 'head'][0]; pr = J['meshes'][nd['mesh']]['primitives'][0]
UV = g['acc'](pr['attributes']['TEXCOORD_0']).astype(float)
b = open(f, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; bin0 = 20 + jl + 8
mat = J['materials'][pr['material']]; ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']; im = J['images'][J['textures'][ti]['source']]; bv = J['bufferViews'][im['bufferView']]
tex = np.asarray(Image.open(io.BytesIO(b[bin0 + bv.get('byteOffset', 0): bin0 + bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(float); H, W = tex.shape[:2]
print('texture', W, H, im.get('mimeType'), 'extras keys', [k for k in nd['extras'].keys()][:40])
tb = np.load('/tmp/vh/notch/tb.npy'); pt = head.part[T[:, 0]]; h, w = tb.shape
def col(uv): 
    x = min(max(int(uv[0] * W), 0), W - 1); y = min(max(int(uv[1] * H), 0), H - 1); return tex[y, x]
# skin triangles that touch hair cells in the picture
from scipy import ndimage
hairc = np.isin(tb, np.where(pt == nums['hair'])[0]) & (tb >= 0); grown = ndimage.binary_dilation(hairc, iterations=6)
skinc = (tb >= 0) & (pt[np.clip(tb, 0, None)] == nums['skin'])
ids, cnt = np.unique(tb[skinc & grown], return_counts=True)
aim = np.array([0.0017, 0.125, -0.007]); E = np.array([-0.314, -0.222, 0.923]); E /= np.linalg.norm(E); A = np.cross([0, 1, 0], E); A /= np.linalg.norm(A); U = np.cross(E, A)
print('skin triangles at the hair in the box: id | points | across,up of its middle mm | area mm2 | texels in its unwrapping | grey at corners | grey at middle')
for t in ids:
    q = T[t]; m = P[q].mean(0) - aim; ar = np.linalg.norm(np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])) / 2 * 1e6
    uv = UV[q]; e1 = uv[1] - uv[0]; e2 = uv[2] - uv[0]; ta = abs(e1[0] * e2[1] - e1[1] * e2[0]) / 2 * W * H
    lum = lambda c: round(float(c @ [0.2126, 0.7152, 0.0722]), 0)
    print(int(t), q.tolist(), round(m @ A * 1e3, 1), round(m @ U * 1e3, 1), '|', round(ar, 1), '|', round(ta, 0), round(ta / max(ar, 1e-9), 2), '|', [lum(col(u)) for u in uv], '|', lum(col(uv.mean(0))), np.round(uv.mean(0), 3).tolist())
if len(sys.argv) > 2:
    from PIL import ImageDraw
    x0, y0, x1, y1 = 0.50 * W, 0.0, 0.66 * W, 0.12 * H; k = 7
    c = Image.fromarray(tex.astype(np.uint8)).crop((int(x0), int(y0), int(x1), int(y1))).resize((int((x1 - x0) * k), int((y1 - y0) * k)), Image.NEAREST); d = ImageDraw.Draw(c)
    for t in range(len(T)):
        uv = UV[T[t]]
        if (uv[:, 0] > 0.5).all() and (uv[:, 0] < 0.66).all() and (uv[:, 1] < 0.12).all():
            p = [((u[0] * W - x0) * k, (u[1] * H - y0) * k) for u in uv]; d.polygon(p, outline=(255, 255, 0) if t in (4394, 4395) else ((0, 255, 255) if pt[t] == nums['skin'] else (255, 0, 255)))
            if t in (4394, 4395, 4380, 1746, 1749, 4384): d.text((sum(q[0] for q in p) / 3, sum(q[1] for q in p) / 3), str(t), fill=(255, 255, 255))
    c.save(sys.argv[2]); print(c.size)
