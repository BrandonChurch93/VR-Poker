"""b_box_place.py -- the read of b_box_place_words.txt (pushed before this tool). No draw, no bar. Where the kept B4816 stills of the trial W2 differ
between s20 and s00: the place of the lips' box in the row's own px (960 x 540). No line is cut. No picture inside references/approved/ is read."""
import numpy as np
from PIL import Image
B = "/dev/shm/vh_w2"
print("b_box_place.py: px where the B4816 still of s20 differs from that of s00 (b_box_place_words.txt). The row's mouth box x 420..539, y 300..379; its face box x 340..619, y 100..439. No bar.")
for t in ("film", "rough"):
    for k in ("rest", "f11"):
        P = ["%s/B_%s_%s/b4816_%s_%s.png" % (B, w, t, t, k) for w in ("s00", "s20")]
        for p in P: assert "references/approved" not in p
        a, b = [np.asarray(Image.open(p).convert("RGB")).astype(int) for p in P]; assert a.shape == b.shape == (540, 960, 3), (a.shape, b.shape)
        d = np.abs(a - b).max(2); m = d > 0; n = int(m.sum()); ys, xs = np.nonzero(m)
        mo = np.zeros_like(m); mo[300:380, 420:540] = True; fa = np.zeros_like(m); fa[100:440, 340:620] = True
        print("== %s %s: px that differ %d of %d; greatest difference %d levels%s | inside the mouth box %d | inside the face box %d | outside both %d" % (
            t, k, n, m.size, int(d.max()), ("; they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())) if n else "", int((m & mo).sum()), int((m & fa).sum()), int((m & ~mo & ~fa).sum())))
        for y in sorted(set(ys.tolist())):
            r = np.nonzero(m[y])[0]; print("   %s %s row y %d: %d px, x %d..%d, greatest difference %d" % (t, k, y, len(r), r.min(), r.max(), int(d[y].max())))
print("ended")
