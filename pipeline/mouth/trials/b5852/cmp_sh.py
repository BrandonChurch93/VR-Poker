# cmp_sh.py <dir> (B5852 (3), BARS_shadow.md): reads the four stills of chain_sh.sh and the earlier still of (S0); writes nothing.
import sys, re, json, numpy as np
from PIL import Image
O = sys.argv[1]
rd = lambda p: np.asarray(Image.open(p).convert("RGBA")).astype(np.int32)
img = {k: rd(f"{O}/{k}/vince_film_cam_laugh.png") for k in ("C_std", "C_out", "E_std", "E_out")}
old = rd("/dev/shm/mi/lit/v102B_f70/vince_film_cam_laugh.png")
note = {}
for k in img:
    m = re.search(r"^bandOut: (.*)$", open(f"{O}/{k}/log.txt").read(), re.M); note[k] = json.loads(m.group(1)) if m else "NO LINE"
    print(f"{k}: {img[k].shape[1]} x {img[k].shape[0]}; bandOut: {json.dumps(note[k])}")
d0 = np.abs(img["E_std"] - old).max(axis=2); n0 = int((d0 > 0).sum())
print(f"(S0) E0 as it stands against the earlier still v102B_f70: {n0} px differ, greatest step {int(d0.max())} of 255: {'MET' if n0 == 0 else 'NOT MET'}")
ok = lambda n: isinstance(n, dict) and n.get("triangles") == 37 and n.get("index") == 129513 and n.get("shadowCalls", 0) >= 1 and n.get("afterCalls") == n.get("shadowCalls")
s1 = note["C_std"] is None and note["E_std"] is None and ok(note["C_out"]) and ok(note["E_out"])
print(f"(S1) the switch's own count: off null, null: {note['C_std'] is None and note['E_std'] is None}; on: C {ok(note['C_out'])}, E0 {ok(note['E_out'])}: {'MET' if s1 else 'NOT MET'}")
lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
for bar, eye, a, b in (("(S2)", "C", "C_std", "C_out"), ("(S3)", "E0", "E_std", "E_out")):
    d = np.abs(img[b] - img[a]); step = d.max(axis=2); m = step > 0; n = int(m.sum())
    if n == 0:
        print(f"{bar} eye {eye}: band out of the shadow pictures against as it stands: 0 px differ, greatest step 0 of 255: MET"); continue
    ys, xs = np.nonzero(m); dl = lum(img[b]) - lum(img[a]); gy, gx = np.unravel_index(int(step.argmax()), step.shape)
    print(f"{bar} eye {eye}: band out of the shadow pictures against as it stands: {n} px differ of {m.size}, greatest step {int(step.max())} of 255 at x {gx}, y {gy} "
          f"(as it stands {img[a][gy, gx, :3].tolist()}, band out {img[b][gy, gx, :3].tolist()}); box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}: NOT MET")
    print(f"     band out lighter in {int((dl[m] > 0).sum())} px, darker in {int((dl[m] < 0).sum())}, same light {int((dl[m] == 0).sum())}; mean step of light {dl[m].mean():+.2f}, greatest lighter {dl.max():+.1f}, greatest darker {dl.min():+.1f}")
    print("     px by greatest step: " + ", ".join(f"{lo}..{hi}: {int(((step >= lo) & (step <= hi)).sum())}" for lo, hi in ((1, 1), (2, 3), (4, 7), (8, 15), (16, 31), (32, 63), (64, 255))))
    print("     alpha differs in " + str(int((d[..., 3] > 0).sum())) + " px")
if not s1 or n0: print("A check of the tool is NOT MET: nothing is claimed from (S2) and (S3) but the raw numbers above.")
