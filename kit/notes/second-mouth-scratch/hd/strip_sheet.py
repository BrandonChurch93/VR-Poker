# SCRATCH strip_sheet.py <out.png> <key.json>: B2783 (2)(b). Four strips of eight neighbouring drawn steps (83 to 90 of F1.33's take, in time order from the left),
# cells 320 by 218 px copied 1 to 1 from the seat's stills (nothing scaled), grey bars of 6 px between, no word on the sheet. Rows 1 and 2 are one tier, rows 3 and 4
# the other; a lot (secrets) decides which tier stands first and, inside each pair, which kind stands first. The key goes to the lead alone.
import sys, json, secrets, hashlib, glob
from PIL import Image
out, key = sys.argv[1], sys.argv[2]; rnd = secrets.SystemRandom()
tiers = ['rough', 'film']; rnd.shuffle(tiers); rows = []
for t in tiers:
    k = ['uw5', 'tx5']; rnd.shuffle(k); rows += [(n, t) for n in k]
W, H, B = 320, 218, 6; im = Image.new('RGB', (8 * W + 7 * B, 4 * H + 3 * B), (128, 128, 128)); K = []
for r, (n, t) in enumerate(rows):
    fs = sorted(glob.glob(f'/tmp/take/plain.{n}.{t}/0*.png')); assert len(fs) == 8, fs
    for c, f in enumerate(fs):
        p = Image.open(f).convert('RGB'); assert p.size == (W, H), p.size; im.paste(p, (c * (W + B), r * (H + B)))
    K.append(dict(row=r + 1, kind=n, tier=t, steps=[int(f[-7:-4]) for f in fs], head=f'/tmp/hd/{n}.{t}.glb', headSha256=hashlib.sha256(open(f'/tmp/hd/{n}.{t}.glb', 'rb').read()).hexdigest()))
im.save(out); json.dump(dict(sheet=out, sha256=hashlib.sha256(open(out, 'rb').read()).hexdigest(), size=im.size, cell=[W, H], bar=B, line='F1.33', take='f2347bc2dded', ticksFromTheLinesFirst='83 to 90, left to right', camera='seat 0,1.25,0.898 aim 0.827,1.26,0 fov 26.3 (3x) 1600x900 gl', rows=K), open(key, 'w'), indent=1)
print(im.size, hashlib.sha256(open(out, 'rb').read()).hexdigest()[:12])
