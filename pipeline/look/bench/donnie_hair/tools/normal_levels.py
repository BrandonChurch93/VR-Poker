"""Hand-made levels (mips) of a head's normal picture, each level a bake of its own size (B1713 (6), B1726 (4)). A trial: it writes levels for a trial drawing, it binds nothing.

  python3 -B normal_levels.py --levels finest.glb,next.glb[,next.glb] --out dir [--json out.json]

Level 0 is the normal picture of the first head, level 1 that of the second (half the size; a smaller picture is made larger to half the size, bilinear, and said so), and so on; under the last one given the levels are box-made (the mean of 2 x 2
texels of r, g, b, as a card makes its own), down to 1 x 1. Writes dir/n0.png, n1.png ...  The card's own box mips of a fine bake keep strands of one px at the seat (rows of
dots); a level that was itself baked at its size is the picture the seat already reads today. game_three_views.mjs --normalMips puts the levels on the card."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
Image.MAX_IMAGE_PIXELS = None
ap = argparse.ArgumentParser(); ap.add_argument('--levels', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); ap.add_argument('--belowPick', action='store_true', help='a CAUSE TEST: under the last level given each level is one texel of every 2 x 2 of the level over it (the first), not their mean: the relief keeps its strength at every level, as points do'); ap.add_argument('--firstMadeLargerTo', type=int, help='the first head\'s picture made larger to this size (bilinear): the stand-in, on a card, for reading that picture one level lower than the card would (a bias of +1 for every doubling), which a line in the shader does at no cost in MB'); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); lev = []; k = 0; last = None
for f in a.levels.split(','):
    J, B = g.load(f); mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; v = J['bufferViews'][J['images'][J['textures'][mat['normalTexture']['index']]['source']]['bufferView']]
    im = Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]))).convert('RGB')
    how = 'that head\'s own normal picture'
    if last is None and a.firstMadeLargerTo and a.firstMadeLargerTo > im.size[0]: how = 'that head\'s own normal picture of %d px made larger to this size (bilinear): no more is held than in the %d px picture' % (im.size[0], im.size[0]); im = im.resize((a.firstMadeLargerTo,) * 2, Image.BILINEAR)
    if last is not None and im.size[0] * 2 != last.shape[0]:
        if im.size[0] * 2 > last.shape[0]: raise SystemExit('%s: its normal picture is %d px, over half of %d' % (f, im.size[0], last.shape[0]))
        how = 'that head\'s own normal picture of %d px, made larger to this size (bilinear): the level holds no more than the %d px picture does' % (im.size[0], im.size[0]); im = im.resize((last.shape[0] // 2,) * 2, Image.BILINEAR)
    last = np.asarray(im); im.save(os.path.join(a.out, 'n%d.png' % k)); lev.append({'level': k, 'px': im.size[0], 'from': os.path.basename(f), 'headSha256': hashlib.sha256(open(f, 'rb').read()).hexdigest(), 'how': how}); k += 1
cur = last.astype(np.float64)
while cur.shape[0] > 1:
    s = cur.shape[0] // 2; cur = cur.reshape(s, 2, s, 2, 3)[:, 0, :, 0, :] if a.belowPick else cur.reshape(s, 2, s, 2, 3).mean((1, 3)); Image.fromarray(np.round(cur).astype(np.uint8)).save(os.path.join(a.out, 'n%d.png' % k)); lev.append({'level': k, 'px': s, 'how': 'the first texel of every 2 x 2 of the level over it (--belowPick)' if a.belowPick else 'box-made from the level over it'}); k += 1
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normal_levels.py', 'levels': lev, 'bytesOnDisk': int(sum(os.path.getsize(os.path.join(a.out, 'n%d.png' % i)) for i in range(k)))}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps(out)[:600])
