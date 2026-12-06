"""A trial on a COPY of a head (B1762 (3), B1781 (3), Donnie): the shade of Brandon's strands' own sides written into the COLOUR texels of the bound head's hair, at 0
bytes more (texel values only; no picture added or enlarged, no point, row or unwrapping changed). The output glb is a trial copy, not a bound file.

  python3 -B strand_shade_bake.py --head head.glb --out trial.glb [--json out.json] [--strength 1.0] [--k 24] [--his /tmp/tripo/donnie] [--key donnie.rough] [--floor 0.5]

For every texel whose middle lies under an all-hair row of the head's draw: its place and the head's own normal there (from the row's three points); the --k nearest
points of Brandon's file (arrays in --his, put into the head's frame by --frames/--key) and their normals. f = the mean over them of max(0, his normal . the head's
normal): 1 where his surface lies flat on the head's, less where his strands' sides turn away from it. The texel's r, g, b are multiplied by
max(--floor, 1 - --strength x (1 - f)). Texels under no row within 2 texels of a changed one take the nearest changed texel's value.
Why: his file shows dark lines between its strands at seat size, which are rows of his file; the bound file has them neither as rows nor in its pictures at that size.
This is a stand-in for that shade by one number a texel; it is the same from every side (his is not) and it darkens the close view as well.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); ap.add_argument('--strength', type=float, default=1.0); ap.add_argument('--k', type=int, default=24); ap.add_argument('--floor', type=float, default=0.5)
    ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--ymin', type=float, default=None)
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; N = M['N']; part = M['part'].ravel(); V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]; mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; bi = J['images'][ci]['bufferView']
    im0 = Image.open(io.BytesIO(raws[bi])); assert J['images'][ci]['mimeType'] == 'image/png'; col = np.asarray(im0.convert('RGB')).copy(); S = col.shape[0]; was = col.copy()
    hair = (part[T] == 6).all(1); own = np.zeros((S, S), bool); anyrow = np.zeros((S, S), bool); place = np.zeros((S, S, 3)); nrm = np.zeros((S, S, 3))
    for r in range(len(T)):
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S)
        if not ok.any(): continue
        anyrow[ys[ok], xs[ok]] = True
        if hair[r] and (a.ymin is None or P[T[r], 1].mean() > a.ymin): own[ys[ok], xs[ok]] = True; place[ys[ok], xs[ok]] = w[ok] @ P[T[r]]; nrm[ys[ok], xs[ok]] = w[ok] @ N[T[r]]
        elif own[ys[ok], xs[ok]].any(): own[ys[ok], xs[ok]] = False
    ys, xs = np.where(own); X = place[ys, xs]; nb = nrm[ys, xs]; nb /= np.maximum(np.linalg.norm(nb, axis=1, keepdims=True), 1e-9)
    F = json.load(open(a.frames))[a.key]; R = np.array(F['R']); HP = (F['s'] * (np.load(a.his + '/P.npy').astype(np.float64) @ R.T) + np.array(F['t'])) * 1000; HN = np.load(a.his + '/N.npy').astype(np.float64) @ R.T
    near = ((HP >= X.min(0) - 5) & (HP <= X.max(0) + 5)).all(1); tree = cKDTree(HP[near]); hn = HN[near]; d, nn = tree.query(X, k=a.k, workers=-1); f = np.clip((hn[nn] * nb[:, None, :]).sum(-1), 0, None).mean(1); far = d[:, 0] > 4; f[far] = 1.0
    gain = np.maximum(a.floor, 1 - a.strength * (1 - f)); col[ys, xs] = np.round(np.clip(was[ys, xs] * gain[:, None], 0, 255)).astype(np.uint8)
    ring = nd.binary_dilation(own, iterations=2) & ~anyrow; ix = nd.distance_transform_edt(~own, return_distances=False, return_indices=True); col[ring] = col[ix[0][ring], ix[1][ring]]
    bio = io.BytesIO(); Image.fromarray(col).save(bio, 'PNG', optimize=True); ch = (col != was).any(-1)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_shade_bake.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'picture': S, 'strength': a.strength, 'k': a.k, 'floor': a.floor, 'ymin': a.ymin,
           'hairTexels': int(len(X)), 'hisPointsNear': int(near.sum()), 'nearestOfHisMm_middle_most': [round(float(v), 2) for v in (np.median(d[:, 0]), d[:, 0].max())], 'texelsLeft_hisFartherThan4mm': int(far.sum()),
           'f_10th_middle_90th_mean': [round(float(v), 3) for v in (*np.percentile(f, [10, 50, 90]), f.mean())], 'gain_10th_middle_90th_mean': [round(float(v), 3) for v in (*np.percentile(gain, [10, 50, 90]), gain.mean())],
           'hairTexelsMeanRgb_was_now': [[round(float(v), 1) for v in was[ys, xs].mean(0)], [round(float(v), 1) for v in col[ys, xs].mean(0)]], 'texelsChanged': int(ch.sum()), 'texelsChangedUnderRowsThatAreNotAllHair': int((ch & anyrow & ~own).sum()), 'pictureBytesWas': len(raws[bi]), 'pictureBytesNow': len(bio.getvalue()), 'pictureSizeUnchanged': True}
    raws[bi] = bio.getvalue(); B2 = bytearray()
    for v, raw in zip(V, raws):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out)[:1500])

if __name__ == '__main__': main()
