"""stillf96.py (B5567 (2), third read, the lit draws): the px on which the lit film draw of VT96f (fa3640d3) differs from its base's (30fd4eeb) at the
face D1.10, frame 25 (the face with the most px by faces_sum.py), close (13.3 degrees) and from the seat (70 degrees): at all, by more than 2 of 255,
inside and outside the mouth's box (close x 300..980, y 330..719; the seat x 595..695, y 345..410), where, how much, and whether made is darker.
The rule is the lead's (B5567 (2)): a px outside the box ends the reads.
usage: stillf96.py   (no arguments)"""
import numpy as np, hashlib
from PIL import Image
LIT = "/dev/shm/mi/lit"; W = np.array([0.2126, 0.7152, 0.0722]); out = 0
for nm, a, b, box in (("close (13.3 degrees)", "f96_made_c", "f96_base_c", (300, 330, 980, 719)), ("the seat (70 degrees)", "f96_made_s", "f96_base_s", (595, 345, 695, 410))):
    pa, pb = (f"{LIT}/{x}/vince_film_cam_aaWidest.png" for x in (a, b)); A, B = (np.asarray(Image.open(p).convert("RGB")).astype(float) for p in (pa, pb))
    D = np.abs(A - B).max(2); x0, y0, x1, y1 = box; inb = np.zeros(D.shape, bool); inb[y0:y1 + 1, x0:x1 + 1] = True; dl = A @ W - B @ W
    print(f"D1.10 frame 25, {nm}: made {hashlib.sha256(open(pa, 'rb').read()).hexdigest()[:12]}, base {hashlib.sha256(open(pb, 'rb').read()).hexdigest()[:12]}")
    for lab, m in (("at all", D > 0), ("by more than 2 of 255", D > 2)):
        ys, xs = np.nonzero(m); o = int((m & ~inb).sum()); out += o
        print(f"  px that differ {lab}: {int(m.sum())}; inside the mouth's box {int((m & inb).sum())}, outside it {o}" + (f"; x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest {D[m].max():.0f} levels; made darker in luma by more than 2 on {int((m & (dl < -2)).sum())} px, lighter by more than 2 on {int((m & (dl > 2)).sum())} px (greatest darker {min(dl[m].min(), 0):.1f}, greatest lighter {max(dl[m].max(), 0):.1f})" if len(xs) else ""))
print(f"px outside the mouth's box in the four counts: {out}")
