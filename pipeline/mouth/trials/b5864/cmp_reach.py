# cmp_reach.py <dir> (B5864 (2), WORDS_BARS_reach.md): reads the two stills of chain_reach.sh and Report 347's C_std; writes nothing.
import sys, re, json, numpy as np
from PIL import Image
O = sys.argv[1]
rd = lambda p: np.asarray(Image.open(p).convert("RGBA")).astype(np.int32)
a, b, old = rd(f"{O}/C_std/vince_film_cam_laugh.png"), rd(f"{O}/C_headout/vince_film_cam_laugh.png"), rd("/dev/shm/mi/b5852/C_std/vince_film_cam_laugh.png")
note = {}
for k in ("C_std", "C_headout"):
    m = re.search(r"^bandOut: (.*)$", open(f"{O}/{k}/log.txt").read(), re.M); note[k] = json.loads(m.group(1)) if m else "NO LINE"; print(f"{k}: bandOut: {json.dumps(note[k])}")
d0 = np.abs(a - old).max(axis=2); n0 = int((d0 > 0).sum())
print(f"(H0) C as it stands against Report 347's C_std: {n0} px differ, greatest step {int(d0.max())} of 255: {'MET' if n0 == 0 else 'NOT MET'}")
n = note["C_headout"]; h1 = note["C_std"] is None and isinstance(n, dict) and n.get("triangles") == 43171 and n.get("index") == 129513 and n.get("shadowCalls", 0) >= 1 and n.get("afterCalls") == n.get("shadowCalls")
print(f"(H1) the switch's own count: {'MET' if h1 else 'NOT MET'}")
d = np.abs(b - a); step = d.max(axis=2); m = step > 0; c = int(m.sum())
if c == 0: print("(H2) the whole head out of the shadow pictures against as it stands: 0 px differ, greatest step 0 of 255: NOT MET")
else:
    lum = lambda x: 0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2]; dl = lum(b) - lum(a); ys, xs = np.nonzero(m); gy, gx = np.unravel_index(int(step.argmax()), step.shape)
    print(f"(H2) the whole head out of the shadow pictures against as it stands: {c} px differ of {m.size}, greatest step {int(step.max())} of 255 at x {gx}, y {gy} "
          f"(as it stands {a[gy, gx, :3].tolist()}, head out {b[gy, gx, :3].tolist()}); box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}: MET")
    print(f"     head out lighter in {int((dl[m] > 0).sum())} px, darker in {int((dl[m] < 0).sum())}, same light {int((dl[m] == 0).sum())}; mean step of light {dl[m].mean():+.2f}, greatest lighter {dl.max():+.1f}, greatest darker {dl.min():+.1f}")
    print("     px by greatest step: " + ", ".join(f"{lo}..{hi}: {int(((step >= lo) & (step <= hi)).sum())}" for lo, hi in ((1, 1), (2, 3), (4, 7), (8, 15), (16, 31), (32, 63), (64, 255))))
    cut = m[335:425, 552:712]; print(f"     inside the cut x 552..711, y 335..424 (the mouth's cut of b5852_shadow.png): {int(cut.sum())} px differ, greatest step {int(step[335:425, 552:712].max())}")
if not h1 or n0: print("A check of the tool is NOT MET: nothing is claimed from (H2) but the raw numbers above.")
