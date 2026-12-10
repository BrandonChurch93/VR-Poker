#!/usr/bin/env python3
# still96.py (B5547 (3)): BARS_f.md's (L1) and (t): the lit stills of the made file against the base's (30fd4eeb), at natural size, nothing scaled.
# (L1) px that differ by more than 2 of 255 in any channel, inside and outside the mouth's box, on four pairs. (t) the tongue's row, line 1 (rowread.py's
# own lay and line: the tongue by part on bar4s.py's close lay, px with R over G 1.55 to 2.60, the middle of R over G), on the base and on the made file.
#   python3 still96.py <made glb> <out picture>
import sys, numpy as np
from PIL import Image
L = "/dev/shm/mi/lit"; made, out = sys.argv[1:3]; ok = lambda b: "MET" if b else "NOT MET"
PAIRS = (("the widest speech close (13.3 degrees)", "vt94c_made", "vt96c_made", "aaWidest", (300, 330, 980, 719), 62),
         ("the widest speech from the seat (70 degrees)", "vt94_made", "vt96_made", "aaWidest", (595, 345, 695, 410), 7),
         ("the laugh's peak close (13.3 degrees)", "vt94c_made", "vt96c_made", "laugh", (300, 330, 980, 719), 0),
         ("the laugh's peak from the seat (70 degrees)", "vt94_made", "vt96_made", "laugh", (585, 340, 680, 400), 0))
img = lambda d, p: np.asarray(Image.open(f"{L}/{d}/vince_film_cam_{p}.png").convert("RGB")).astype(float); keep = {}
for nm, d0, d1, p, box, named in PAIRS:
    A, B = img(d0, p), img(d1, p); D = np.abs(A - B).max(2); m = D > 2; inb = np.zeros(m.shape, bool); inb[box[1]:box[3] + 1, box[0]:box[2] + 1] = True; ys, xs = np.nonzero(m)
    a, b = int((m & inb).sum()), int((m & ~inb).sum()); keep[(p, d1)] = (A, B, m)
    print(f"(L1) {nm}, the mouth's box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: px that differ by more than 2 of 255: {a} inside, {b} outside: the place {ok(b == 0)}; the count named beforehand {named} or fewer: {ok(a + b <= named)}"
          + (f"; they lie in x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest {D.max():.0f} levels" if len(xs) else "") + f"; px that differ at all: {int((D > 0).sum())}")
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; res = {}
for lab, glb, d in (("the base 30fd4eeb", "/dev/shm/mi/vt94/made/vince-head.film.glb", "vt94c_made"), ("the made file", made, "vt96c_made")):
    ns = {}; sys.argv = ["bar4s.py", lab, glb, "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", f"{L}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
    S = 4; box = (300, 330, 980, 719); K = ns["draw"](13.3, S, box)[0]; sh = np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)
    tg = (sh[:, :, 4] + sh[:, :, 5] + sh[:, :, 6] >= 8) & (sh[:, :, 4:7].argmax(2) == 1); F = img(d, "aaWidest")[box[1]:box[3] + 1, box[0]:box[2] + 1]
    rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); m1 = tg & (rg >= 1.55) & (rg <= 2.60); res[lab] = (float(np.median(rg[m1])), float(np.median(num[m1])), int(m1.sum()), int(tg.sum()))
    print(f"(t) {lab}: the tongue by part {res[lab][3]} px; line 1: {res[lab][2]} px, R over G middle {res[lab][0]:.4f}, the number's middle {res[lab][1]:.4f}")
b0, b1 = res["the base 30fd4eeb"], res["the made file"]
print(f"(t) {ok(round(b1[0], 4) >= 1.6364)}: the made file's line 1 reads R over G {b1[0]:.4f} against the base's, named beforehand, 1.6364 (the base read here {b0[0]:.4f}); the row's own floor 1.637 stands as it was: {ok(b1[0] >= 1.637)} on the made file")
A, B, m = keep[("aaWidest", "vt96c_made")]; ys, xs = np.nonzero(m)
if len(xs):
    cx, cy = int(xs.mean()), int(ys.mean()); x0, y0 = max(cx - 60, 0), max(cy - 45, 0); c = lambda Z: Image.fromarray(Z[y0:y0 + 90, x0:x0 + 120].astype(np.uint8)).resize((480, 360), Image.NEAREST)
    mk = np.zeros(A.shape, np.uint8); mk[m] = (255, 255, 255); W = Image.new("RGB", (480 * 3 + 20, 360), (40, 40, 40)); W.paste(c(A), (0, 0)); W.paste(c(B), (490, 0)); W.paste(c(mk), (980, 0)); W.save(out)
    print(f"picture {out}: the widest speech close, still px x {x0}..{x0 + 119}, y {y0}..{y0 + 89}, 4 times by nearest px (no smoothing): left the base 30fd4eeb, middle the made file, right white where they differ by more than 2 of 255")
else:
    x0, y0 = 708, 368; c = lambda Z: Image.fromarray(Z[y0:y0 + 90, x0:x0 + 120].astype(np.uint8)).resize((480, 360), Image.NEAREST); W = Image.new("RGB", (970, 360), (40, 40, 40)); W.paste(c(A), (0, 0)); W.paste(c(B), (490, 0)); W.save(out)
    print(f"picture {out}: the widest speech close, still px x {x0}..{x0 + 119}, y {y0}..{y0 + 89}, 4 times by nearest px (no smoothing): left the base 30fd4eeb, right the made file; no px differs by more than 2")
