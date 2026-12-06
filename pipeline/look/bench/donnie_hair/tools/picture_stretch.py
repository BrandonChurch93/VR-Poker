"""How far a head's rows stretch the colour picture, row by row: the picture's texels to the mm along the row's two chief directions.

  python3 -B picture_stretch.py --head head.glb [--mesh head] [--box x0,y0,z0,x1,y1,z1 (mm)] [--times 4] [--hair 6] [--skin 0] [--json out.json] [--rows rows.npz]

For each row (three points) the map from the row's own plane (mm) to the picture (texels of TEXCOORD_0 times the colour picture's size) is a 2 by 2 matrix; its two
singular values are the most and the least texels to the mm on that row. A row whose least stands under the middle value of all rows divided by --times draws
each texel as a streak at least --times longer than the middle row does; `streakMm` = the mm one texel covers along that direction. The streak's direction on the
head (unit, the head's frame) is given too. Rows are told apart by _PART: all hair, all skin, hair and skin both, other. --rows writes the streaked rows' numbers."""
import sys, os, io, json, argparse
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--box'); ap.add_argument('--times', type=float, default=4.0)
ap.add_argument('--hair', type=int, default=6); ap.add_argument('--skin', type=int, default=0); ap.add_argument('--json'); ap.add_argument('--rows')
a = ap.parse_args(); J, B = g.load(a.head); M = g.read_mesh(J, B, a.mesh); P = M['P'].astype(float) * 1000; T = M['T']; UV = M['UV'].astype(float); part = M['part'].ravel()
mesh = [m for m in J['meshes'] if m['name'] == a.mesh][0]; mat = J['materials'][mesh['primitives'][0]['material']]; img = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
bv = J['bufferViews'][img['bufferView']]; o = bv.get('byteOffset', 0); S = Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).size
p0, p1, p2 = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; e1 = p1 - p0; e2 = p2 - p0; n = np.cross(e1, e2); area = 0.5 * np.linalg.norm(n, axis=1); ok = area > 1e-9
x = e1 / np.maximum(np.linalg.norm(e1, axis=1), 1e-12)[:, None]; nn = n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; y = np.cross(nn, x)
Q = np.stack([np.stack([(e1 * x).sum(1), (e2 * x).sum(1)], 1), np.stack([(e1 * y).sum(1), (e2 * y).sum(1)], 1)], 1)      # the row's two sides in its plane (mm), columns
u = UV[T] * np.array(S); D = np.stack([u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]], 2)                                              # the same two sides in the picture (texels), columns
Jm = np.zeros((len(T), 2, 2)); Jm[ok] = D[ok] @ np.linalg.inv(Q[ok]); U_, sv, Vt = np.linalg.svd(Jm); least = sv[:, 1]; most = sv[:, 0]
dirn = Vt[:, 1, 0][:, None] * x + Vt[:, 1, 1][:, None] * y                                                                    # the direction on the head along which the picture is stretched most
mid = P[T].mean(1); inb = np.ones(len(T), bool)
if a.box: b = [float(v) for v in a.box.split(',')]; inb = (mid >= b[:3]).all(1) & (mid <= b[3:]).all(1)
hp = part[T] == a.hair; sk = part[T] == a.skin; kind = np.where(hp.all(1), 0, np.where(sk.all(1), 1, np.where(hp.any(1) & sk.any(1), 2, 3))); names = ['allHair', 'allSkin', 'hairAndSkin', 'other']
med = float(np.median(least[ok])); st = ok & (least < med / a.times) & inb
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/picture_stretch.py', 'head': os.path.basename(a.head), 'headSha256': __import__('hashlib').sha256(open(a.head, 'rb').read()).hexdigest(), 'picture': [img.get('name'), list(S)], 'rows': int(len(T)),
       'leastTexelsAMm_middleOfAllRows': round(med, 3), 'mostTexelsAMm_middleOfAllRows': round(float(np.median(most[ok])), 3), 'times': a.times, 'box': a.box, 'rowsInTheBox': int(inb.sum()), 'areaInTheBoxMm2': round(float(area[inb].sum()), 1),
       'streakedRows': int(st.sum()), 'streakedAreaMm2': round(float(area[st].sum()), 1), 'byKind': {}}
for k, nm in enumerate(names):
    m = st & (kind == k); w = inb & (kind == k)
    out['byKind'][nm] = {'rowsInTheBox': int(w.sum()), 'areaMm2': round(float(area[w].sum()), 1), 'streaked': int(m.sum()), 'streakedAreaMm2': round(float(area[m].sum()), 1),
                         'streakMmATexel_middle_most': [round(float(np.median(1 / np.maximum(least[m], 1e-9))), 2), round(float((1 / np.maximum(least[m], 1e-9)).max()), 2)] if m.any() else None,
                         'streakDirection_meanOfAbs_xyz': [round(float(v), 2) for v in np.abs(dirn[m]).mean(0)] if m.any() else None}
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.rows: np.savez_compressed(a.rows, rows=np.where(st)[0].astype(np.int32), least=least[st], most=most[st], direction=dirn[st], mid=mid[st], kind=kind[st])
