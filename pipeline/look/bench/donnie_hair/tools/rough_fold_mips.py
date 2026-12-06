"""The strands' spread in a head's normal picture folded into the roughness of the lower mips (B1713 (6)). A trial: it writes roughness mips for a trial drawing, it binds nothing.

  python3 -B rough_fold_mips.py --head trial.glb --out dir [--base 0.72] [--json out.json]

THE HAIR'S TEXELS: the texels of the head's normal picture under an all-hair row (three points of _PART 6), by the rows' own unwrapping.
LEVEL 0 of the roughness: --base everywhere (the material's own factor today; the head has no roughness picture).
LEVEL k (a texel of level k covers 2^k x 2^k texels of level 0): over the hair's texels of that block, m = the mean of the unit normals the picture holds there, L = |m|.
  The spread lost when the card reads the normal at level k is s2 = (1 - L) / L (Toksvig's measure). three.js draws with a = roughness^2, so the roughness written is
  (base^4 + s2)^(1/4), at most 1. A block with no hair texel keeps --base.
So at level 0 (3x, the picture read large) nothing changes; at the lower levels (1x) what the box-made mips of the normal picture smooth away comes back as a wider sheen.
Writes dir/r0.png, r1.png ... down to 1 x 1 (grey, roughness x 255). A png in a glb cannot carry hand-made mips (three.js makes its own box mips of any picture it loads),
so these are put on the card by the drawing tool (game_three_views.mjs --roughMips); the game would need a load step of its own or a picture kind that carries mips.
THE COST stated: the hair's texels alone, as a picture of their own would hold them: texels x 4 bytes x 4/3 (the mips), for the normal and for the roughness each."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
Image.MAX_IMAGE_PIXELS = None
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--base', type=float, default=0.72); ap.add_argument('--json')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); T = M['T']; UV = M['UV']; part = M['part'].ravel(); hair = (part[T] == 6).all(1)
mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]
def picture(slot):
    if slot not in mat and slot not in mat.get('pbrMetallicRoughness', {}): return None
    t = (mat.get(slot) or mat['pbrMetallicRoughness'][slot])['index']; v = J['bufferViews'][J['images'][J['textures'][t]['source']]['bufferView']]; return Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']])))
im = picture('normalTexture').convert('RGB'); S = im.size[0]; N = np.asarray(im).astype(np.float32) / 127.5 - 1; N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9)
W = np.zeros((S, S), bool)
for r in T[hair]:
    p = UV[r] * S; x0 = int(max(np.floor(p[:, 0].min()), 0)); x1 = int(min(np.ceil(p[:, 0].max()), S - 1)); y0 = int(max(np.floor(p[:, 1].min()), 0)); y1 = int(min(np.ceil(p[:, 1].max()), S - 1))
    if x1 < x0 or y1 < y0: continue
    X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
    if abs(d) < 1e-12: continue
    l0 = ((p[1, 1] - p[2, 1]) * (X - p[2, 0]) + (p[2, 0] - p[1, 0]) * (Y - p[2, 1])) / d; l1 = ((p[2, 1] - p[0, 1]) * (X - p[2, 0]) + (p[0, 0] - p[2, 0]) * (Y - p[2, 1])) / d
    W[y0:y1 + 1, x0:x1 + 1] |= (l0 >= 0) & (l1 >= 0) & (l0 + l1 <= 1)
hairTexels = int(W.sum()); Wf = W.astype(np.float32); SN = N * Wf[..., None]; SW = Wf; lev = []; Image.fromarray(np.full((S, S), int(round(a.base * 255)), np.uint8)).save(os.path.join(a.out, 'r0.png')); k = 0; b4 = a.base ** 4; size = S
while size > 1:
    k += 1; size //= 2; SN = SN.reshape(size, 2, size, 2, 3).sum((1, 3)); SW = SW.reshape(size, 2, size, 2).sum((1, 3)); has = SW > 0; m = SN / np.maximum(SW, 1e-9)[..., None]; L = np.linalg.norm(m, axis=2); s2 = np.where(has, (1 - L) / np.maximum(L, 1e-6), 0)
    R = np.where(has, np.minimum(b4 + s2, 1.0) ** 0.25, a.base); Image.fromarray(np.round(R * 255).astype(np.uint8)).save(os.path.join(a.out, 'r%d.png' % k))
    if has.any(): lev.append({'level': k, 'px': int(size), 'blocksWithHair': int(has.sum()), 'spreadS2_middle_90th': [round(float(x), 4) for x in np.percentile(s2[has], [50, 90])], 'roughness_middle_90th_most': [round(float(x), 3) for x in (np.median(R[has]), np.percentile(R[has], 90), R[has].max())]})
mb = lambda t: round(t * 4 * 4 / 3 / 1e6, 2); col = picture('baseColorTexture'); mr = picture('metallicRoughnessTexture')
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rough_fold_mips.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'base': a.base, 'normalPicturePx': int(S), 'colourPicturePx': int(col.size[0]) if col else None, 'roughnessPictureInTheHead': bool(mr),
       'allHairRows': int(hair.sum()), 'hairsTexels': hairTexels, 'hairsShareOfThePictureIn100': round(100 * hairTexels / S / S, 2), 'levelsWritten': k + 1, 'levels': lev,
       'costMB_texelsX4BytesX4Thirds': {'theHeadsPicturesAsTheCardHoldsThem': {'colour': mb(col.size[0] ** 2) if col else 0, 'normal': mb(S * S), 'sum': round((mb(col.size[0] ** 2) if col else 0) + mb(S * S), 2)}, 'theHairsOwnShare_normal': mb(hairTexels), 'theHairsOwnShare_roughness': mb(hairTexels), 'theHairsOwnShare_both': round(2 * mb(hairTexels), 2)},
       'bytesOfTheLevelsOnDisk': int(sum(os.path.getsize(os.path.join(a.out, 'r%d.png' % i)) for i in range(k + 1)))}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps(out))
