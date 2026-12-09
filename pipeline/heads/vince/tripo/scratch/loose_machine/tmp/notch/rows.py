import sys, io, json, struct, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import pick_seat as ps
f = sys.argv[1]; head, g = ps.load(f); J = g['json']; P = head.P; T = head.T; nums = g['head']['node']['extras']['partNumbers']
nd = [x for x in J['nodes'] if x.get('name') == 'head'][0]; pr = J['meshes'][nd['mesh']]['primitives'][0]; UV = g['acc'](pr['attributes']['TEXCOORD_0']).astype(float)
b = open(f, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; bin0 = 20 + jl + 8
mat = J['materials'][pr['material']]; ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']; im = J['images'][J['textures'][ti]['source']]; bv = J['bufferViews'][im['bufferView']]
tex = np.asarray(Image.open(io.BytesIO(b[bin0 + bv.get('byteOffset', 0): bin0 + bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(float); H, W = tex.shape[:2]
pt = head.part[T]; sk, hr = nums['skin'], nums['hair']
area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2 * 1e6
e1 = UV[T[:, 1]] - UV[T[:, 0]]; e2 = UV[T[:, 2]] - UV[T[:, 0]]; ta = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]) / 2 * W * H; dens = ta / np.maximum(area, 1e-9)
mixed = ((pt == sk).any(1) & (pt == hr).any(1)) & np.isin(pt, (sk, hr)).all(1)
print('triangles', len(T), 'with skin and hair corners', int(mixed.sum()), 'area mm2', round(area[mixed].sum(), 1), 'texels a mm2 least/middle/most', np.round(np.percentile(dens[mixed], [0, 50, 100]), 2).tolist(), 'under 1:', int((dens[mixed] < 1).sum()), 'at 3.5 or over:', int((dens[mixed] >= 3.5).sum()))
HR = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/tripo.json'))['hairlineRows']['rough']
from scipy.spatial import cKDTree
d, ix = cKDTree(P[T].mean(1) * 1e3).query(np.array(HR['placesMm'])); print('the 40 named: furthest', round(d.max(), 3), 'mm; of them with skin and hair corners', int(mixed[ix].sum()), 'all skin', int((pt[ix] == sk).all(1).sum()), 'all hair', int((pt[ix] == hr).all(1).sum()), 'texels a mm2 middle', round(float(np.median(dens[ix])), 2))
# base hair triangles (scalp under the shell) vs shell: which hair triangles share a point's place with skin? count all-hair triangles that touch a mixed triangle
own = np.zeros(len(T), bool); own[ix] = True
# hair-dark texels: grey at corners and middle
lum = tex @ [0.2126, 0.7152, 0.0722]
def g_(uv): return lum[np.clip((uv[:, 1] * H).astype(int), 0, H - 1), np.clip((uv[:, 0] * W).astype(int), 0, W - 1)]
gm = g_(UV[T].mean(1)); gc = np.stack([g_(UV[T[:, k]]) for k in range(3)], 1)
both = (gc.min(1) < 60) & (gc.max(1) > 120)
allskin = (pt == sk).all(1); allhair = (pt == hr).all(1)
print('triangles with a hair-dark corner (grey < 60) and a skin-light corner (> 120): all', int(both.sum()), 'all-skin', int((both & allskin).sum()), 'mixed', int((both & mixed).sum()), 'all-hair', int((both & allhair).sum()), '; of them among the 40:', int((both & own).sum()))
cand = (mixed | (both & (allskin | allhair))) & (P[T].mean(1)[:, 1] > 0.09)
print('candidates (mixed, or light-and-dark, above y 90 mm):', int(cand.sum()), 'of them the 40:', int((cand & own).sum()), 'under 1 texel a mm2:', int((cand & (dens < 1)).sum()), 'area mm2', round(area[cand].sum(), 1))
np.save('/tmp/vh/notch/cand.npy', np.where(cand)[0])
d40 = np.sort(dens[ix]); rest = mixed & ~own; d139 = np.sort(dens[rest])
print('the 40:', np.round(d40[[0, 1, 2, 5, 10, 20, 30, 39]], 2).tolist()); print('the 139:', np.round(np.percentile(d139, [0, 10, 25, 50, 75, 90, 100]), 2).tolist(), 'at 2 or over', int((d139 >= 2).sum()), 'at 1 or over', int((d139 >= 1).sum()))
print('area of 139', round(area[rest].sum(), 1), 'largest', np.round(np.sort(area[rest])[-5:], 1).tolist(), 'points used by the 179:', len(np.unique(T[mixed])), 'by the 40:', len(np.unique(T[ix])))
