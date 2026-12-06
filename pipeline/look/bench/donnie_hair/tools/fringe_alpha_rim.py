"""Rim trial (ii) of B1726 (3): the fringe's rim cut by alpha on the piece as it is. A trial: the output is a trial copy, not a bound file.

  python3 -B fringe_alpha_rim.py --head rough.glb --out trial.glb [--times 2] [--reachMm 0.6] [--alongMm 8] [--win -56,58,56,100] [--zmin -40] [--json out.json]

The head's colour picture is made --times larger (each texel written times x times) and given an alpha: 255 everywhere, 0 at a texel of a FRINGE row (an all-hair row whose
middle lies in the box, the same box as fringe_counts.py) when Brandon's hair has no point within --reachMm of the line through the texel's place along the row's normal
(--alongMm either way). Texels within 1 texel of a fringe row and under no row take the nearest fringe texel's alpha. The head's material gets alphaMode MASK, cutoff 0.5,
so the card drops the px where the picture's alpha (read linear) is under a half: the outline is then his hair's own, as far as the rough rows reach; alpha cannot add hair
where his lock stands outside the rough rows. The rows, points and draws do not change; the whole head's draw becomes one that tests alpha."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out'); ap.add_argument('--times', type=int, default=2); ap.add_argument('--reachMm', type=float, default=0.6); ap.add_argument('--alongMm', type=float, default=8.0); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0)
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--json')
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]
J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel(); hair = (part[T] == 6).all(1); mid = P[T].mean(1)
fr = hair & (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin)
mi = g.mesh(J, B, 'head')[1]['material']; mat = J['materials'][mi]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = J['bufferViews'][J['images'][ci]['bufferView']]
im0 = Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]))).convert('RGB'); S0 = im0.size[0]; S = S0 * a.times; pic = np.asarray(im0.resize((S, S), Image.NEAREST)); alpha = np.full((S, S), 255, np.uint8); own = np.zeros((S, S), bool)
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); hid = np.unique(I[kept]); HP = (F['s'] * (np.load(a.his + '/P.npy')[hid].astype(np.float64) @ np.array(F['R']).T) + np.array(F['t'])) * 1000
near = (HP[:, 0] > x0 - 15) & (HP[:, 0] < x1 + 15) & (HP[:, 1] > y0 - 15) & (HP[:, 1] < y1 + 15); tree = cKDTree(HP[near]); ts = np.arange(-a.alongMm, a.alongMm + 1e-9, a.reachMm * 0.75); cut = 0; laid = 0
other = np.zeros((S, S), bool)
def texels(r):
    p = UV[r] * S; ax0 = int(max(np.floor(p[:, 0].min()) - 1, 0)); ax1 = int(min(np.ceil(p[:, 0].max()) + 1, S - 1)); ay0 = int(max(np.floor(p[:, 1].min()) - 1, 0)); ay1 = int(min(np.ceil(p[:, 1].max()) + 1, S - 1))
    X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + 0.5, np.arange(ay0, ay1 + 1) + 0.5); d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
    if abs(d) < 1e-12: return None
    l0 = ((p[1, 1] - p[2, 1]) * (X - p[2, 0]) + (p[2, 0] - p[1, 0]) * (Y - p[2, 1])) / d; l1 = ((p[2, 1] - p[0, 1]) * (X - p[2, 0]) + (p[0, 0] - p[2, 0]) * (Y - p[2, 1])) / d; l2 = 1 - l0 - l1
    return X, Y, l0, l1, l2
for r in T[~fr]:
    t_ = texels(r)
    if t_ is None: continue
    X, Y, l0, l1, l2 = t_; ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); other[Y[ins].astype(int), X[ins].astype(int)] = True
for r in T[fr]:
    t_ = texels(r)
    if t_ is None: continue
    X, Y, l0, l1, l2 = t_; e1 = (UV[r[1]] - UV[r[0]]) * S; e2 = (UV[r[2]] - UV[r[0]]) * S; slack = 0.375 / max(np.sqrt(abs(e1[0] * e2[1] - e1[1] * e2[0]) / 2), 1e-6); ins = (l0 >= -slack) & (l1 >= -slack) & (l2 >= -slack)
    if not ins.any(): continue
    n = np.cross(P[r[1]] - P[r[0]], P[r[2]] - P[r[0]]); n /= np.linalg.norm(n); pl = l0[ins][:, None] * P[r[0]] + l1[ins][:, None] * P[r[1]] + l2[ins][:, None] * P[r[2]]
    q = (pl[:, None, :] + ts[None, :, None] * n[None, None, :]).reshape(-1, 3); dd, _ = tree.query(q, distance_upper_bound=a.reachMm); has = np.isfinite(dd).reshape(len(pl), len(ts)).any(1)
    yy = Y[ins].astype(int); xx = X[ins].astype(int); free = ~other[yy, xx]; alpha[yy[free], xx[free]] = np.where(has[free], 255, 0); own[yy[free], xx[free]] = True; laid += int(free.sum()); cut += int((~has[free]).sum())
png = io.BytesIO(); Image.fromarray(np.dstack([pic, alpha])).save(png, 'PNG'); png = png.getvalue()
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/fringe_alpha_rim.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'box': {'x0_y0_x1_y1_mm': [x0, y0, x1, y1], 'zOverMm': a.zmin}, 'fringeRows': int(fr.sum()), 'colourPictureWas': S0, 'colourPictureNow': S, 'reachMm': a.reachMm, 'alongMm': a.alongMm,
       'fringeTexels': laid, 'ofThemCutToAlpha0': cut, 'cutIn100': round(100 * cut / max(laid, 1), 1), 'pointsOfTheHead': int(len(P)), 'rowsOfTheHead': int(len(T)), 'drawsOfTheFile': int(sum(len(m['primitives']) for m in J['meshes'])),
       'costMB_texelsX4BytesX4Thirds': {'colourWas': round(S0 * S0 * 4 * 4 / 3 / 1e6, 2), 'colourNow': round(S * S * 4 * 4 / 3 / 1e6, 2), 'theFringesOwnTexelsAlone': round(laid * 4 * 4 / 3 / 1e6, 3)}, 'colourPngBytesNow': len(png)}
if a.out:
    B2 = bytearray(B) + b'\x00' * ((-len(B)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(png)}); B2.extend(png); J['images'][ci]['bufferView'] = len(J['bufferViews']) - 1; J['images'][ci]['mimeType'] = 'image/png'; mat['alphaMode'] = 'MASK'; mat['alphaCutoff'] = 0.5; g.save(a.out, J, B2)
    out['trial'] = os.path.basename(a.out); out['trialSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['materialNow'] = {'name': mat.get('name'), 'alphaMode': 'MASK', 'alphaCutoff': 0.5}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps(out))
