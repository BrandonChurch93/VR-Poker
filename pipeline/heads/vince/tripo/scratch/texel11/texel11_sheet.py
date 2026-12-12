"""texel11_sheet.py <before still.png> <trial still.png> <a copy of F2 in /dev/shm or /tmp> <out sheet.png> -- the trial "texel 11".
(1) COUNTS, no bar: the px of the trial's seat still that differ from the before still, by any amount and by more than 3 levels (the
greatest of the three channels), inside the box x 618..654, y 350..366 and outside it, and the greatest difference in each.
(2) THE SHEET, one PNG: row 1, left to right: the copy of F2 made 240 px high; the before still's px x 478..797, y 210..449 at drawn size;
the trial's same px at drawn size. Row 2: nothing under F2; the before still's px x 598..677, y 335..394 each drawn as 4 x 4 px with no
smoothing; the trial's the same. 8 px of grey between. No word is written in the picture. The copy of F2 must not lie under
references/approved (refused). The sheet holds a copy of an approved picture: it goes into no commit. No line is cut."""
import sys, os, hashlib
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
bf, tr, f2, out = sys.argv[1:5]
for p in (bf, tr, f2, out): assert "references/approved" not in os.path.abspath(p), "no file under references/approved"
assert os.path.abspath(f2).startswith(("/dev/shm/", "/tmp/")) and os.path.abspath(out).startswith("/dev/shm/")
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
A = np.asarray(Image.open(bf).convert("RGB")).astype(np.int16); B = np.asarray(Image.open(tr).convert("RGB")).astype(np.int16); assert A.shape == B.shape == (720, 1280, 3)
print("texel11_sheet.py | before %s sha256 %s | trial %s sha256 %s" % (bf, sha(bf), tr, sha(tr)))
d = np.abs(A - B).max(2); box = np.zeros(d.shape, bool); box[350:367, 618:655] = True
for nm, mk in (("INSIDE the box x 618..654, y 350..366 (%d px)" % int(box.sum()), box), ("OUTSIDE the box", ~box)):
    v = d[mk]; ys, xs = np.nonzero((d > 0) & mk)
    print("   %s: px that differ by any amount %d; by more than 3 levels %d; the greatest difference %d levels%s" % (nm, int((v > 0).sum()), int((v > 3).sum()), int(v.max()), (" | they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())) if len(xs) else ""))
F = Image.open(f2).convert("RGB"); w2 = round(F.size[0] * 240 / F.size[1]); F = F.resize((w2, 240), Image.LANCZOS); g = 8
cut = lambda p, x0, y0, w, h: Image.open(p).convert("RGB").crop((x0, y0, x0 + w, y0 + h))
W_ = w2 + g + 320 + g + 320; S = Image.new("RGB", (W_, 240 + g + 240), (128, 128, 128)); S.paste(F, (0, 0))
for k, p in enumerate((bf, tr)):
    S.paste(cut(p, 478, 210, 320, 240), (w2 + g + k * (320 + g), 0)); S.paste(cut(p, 598, 335, 80, 60).resize((320, 240), Image.NEAREST), (w2 + g + k * (320 + g), 240 + g))
S.save(out); print("the sheet %s: %d x %d px, %d B, sha256 %s | the copy of F2 %s: %d x %d as read, drawn %d x 240" % (out, S.size[0], S.size[1], os.path.getsize(out), sha(out), f2, Image.open(f2).size[0], Image.open(f2).size[1], w2))
