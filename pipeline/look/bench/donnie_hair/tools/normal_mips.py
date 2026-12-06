"""What the lower mips of a head's normal picture hold of the hair's relief (B1713 (4)). The picture's texels under the head's all-hair rows (and under no other row) are read as
vectors (r, g, b) / 127.5 - 1; level L is the mean of the vectors of each block of 2^L x 2^L texels that lies wholly in the hair (what a box-made mip holds; the card's own
filter may differ a little). For each level: the texel size on the head (the hair rows' middle mm a texel, times 2^L); the tilt of the vector off flat (0, 0, 1), degrees;
the sideways part's spread (the sd of x and of y over the blocks, the two joined); and how short the mean vector is (1 - its length: 0 where every texel of the block points
one way; the part of the relief the level has lost and that could be given to the roughness instead).

  python3 -B normal_mips.py --head head.glb [--levels 5] [--json out.json]"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from hair_normal_bake import cover
ap = argparse.ArgumentParser(); ap.add_argument('--head'); ap.add_argument('--levels', type=int, default=5); ap.add_argument('--json'); a = ap.parse_args()
J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel(); mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]
ni = J['textures'][mat['normalTexture']['index']]; v = J['bufferViews'][J['images'][ni['source']]['bufferView']]; pic = np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')).astype(float) / 127.5 - 1; S = pic.shape[0]
hair = (part[T] == 6).all(1); who, _ = cover(UV, T, np.where(hair)[0], S, slack=0.5); whoO, _ = cover(UV, T, np.where(~hair)[0], S); sel = (who >= 0) & (whoO < 0)
ar = np.linalg.norm(np.cross(P[T[hair, 1]] - P[T[hair, 0]], P[T[hair, 2]] - P[T[hair, 0]]), axis=1) / 2; u = UV[T[hair]] * S; au = np.abs((u[:, 1, 0] - u[:, 0, 0]) * (u[:, 2, 1] - u[:, 0, 1]) - (u[:, 2, 0] - u[:, 0, 0]) * (u[:, 1, 1] - u[:, 0, 1])) / 2
ok = au > 1e-9; mm = float(np.median(np.sqrt(ar[ok] / au[ok]))); e = np.concatenate([np.linalg.norm(P[T[hair, i]] - P[T[hair, (i + 1) % 3]], axis=1) for i in range(3)])
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normal_mips.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'normalPicture': S, 'sampler': J['samplers'][ni['sampler']] if 'sampler' in ni else None,
       'allHairRows': int(hair.sum()), 'theirSideMm_10th_middle_90th': [round(float(x), 2) for x in np.percentile(e, [10, 50, 90])], 'hairTexels': int(sel.sum()), 'mmATexel_middleOfTheHairRows': round(mm, 3), 'levels': []}
for L in range(a.levels):
    k = 2 ** L; n = S // k; blk = pic[:n * k, :n * k].reshape(n, k, n, k, 3).mean((1, 3)); full = sel[:n * k, :n * k].reshape(n, k, n, k).all((1, 3)); m = blk[full]
    if not len(m): break
    ln = np.linalg.norm(m, axis=1); tilt = np.degrees(np.arccos(np.clip(m[:, 2] / np.maximum(ln, 1e-9), -1, 1)))
    out['levels'].append({'level': L, 'picture': n, 'mmATexel': round(mm * k, 3), 'blocksWhollyHair': int(len(m)), 'tiltOffFlatDeg_middle_90th': [round(float(x), 2) for x in np.percentile(tilt, [50, 90])], 'sidewaysSpread_sd': round(float(np.sqrt((m[:, 0].var() + m[:, 1].var()) / 2)), 4), 'meanVectorShortBy_mean_90th': [round(float((1 - ln).mean()), 4), round(float(np.percentile(1 - ln, 90)), 4)]})
s0 = out['levels'][0]['sidewaysSpread_sd']
for l in out['levels']: l['sidewaysSpreadOfLevel0In100'] = round(l['sidewaysSpread_sd'] / s0 * 100, 1)
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps(out, indent=1))
