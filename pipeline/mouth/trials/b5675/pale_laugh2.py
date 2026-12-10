#!/usr/bin/env python3
"""pale_laugh2.py <picture.png>: a second read after pale_laugh.out, words written 10:39 PM MT, Dec 9 (the clock's print) BEFORE this run.
pale_laugh.out read the laugh's greatest pale group as all lining by the lay, flat colour 1.02 times its surround, but drawn at a mean [171, 126, 94],
26.56 times the surround's light. The head's lay holds the head's file alone; the toothpick is not in it. MY GUESS, to be read and not yet measured: the
group is the toothpick's inner end drawn over the lining. This tool reads it three ways, no draw, no bar:
1. On the whole still: the px that touch the group (8 ways, grown from it) whose colour is within 30 of 255 a channel of the group's mean: their count, their
   box, their long axis (angle, length, width by the px's spread), and how many of them lie on px that the lay calls showing skin, lining, or nothing of the
   head. A long thin run from the group out over the lip and the chin says the stick; a blob that stays inside the lining says not.
2. The same grown run on the widest speech's still from the group's place there, if the same colour stands there (the stick is in both stills): printed.
3. Each of the laugh's pale groups of 5 px or more: px, box, the still's mean, flat luminance over its surround, the light's share over its surround, and
   whether it touches the run of line 1.
The picture: the still's px x 600..799, y 380..499, each px 4 times its size (nearest, no smoothing), twice: plain, and with rule (P3)'s pale px
laid in green (the greatest group) and blue (the others)."""
# MENDED after the first run (10:40 PM MT): the first run printed lines 1 to 3 and then failed at the picture's save: cause12.py's Lay sets sys.argv and the
# picture's path was lost. ONE thing changed: the path is kept in OUT before any Lay. The reads are not touched; the tool is run again whole.
import sys, os, math, numpy as np
OUT = sys.argv[1]
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/pale_laugh.py").read(); keep = sys.argv; exec(src[:src.index("def read(")]); sys.argv = keep
def whole(pose): return np.asarray(Image.open(f"{LIT}/lmB_f13/vince_film_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)
def run(W, seed, mean):
    like = np.abs(W - mean).max(2) <= 30; lab, n = ndi.label(like | seed, structure=E8); ids = np.unique(lab[seed]); R = np.isin(lab, ids[ids > 0]); ys, xs = np.where(R)
    P = np.stack([xs, ys], 1).astype(float); P -= P.mean(0); ev, evec = np.linalg.eigh(np.cov(P.T)); ax = evec[:, 1]; ang = math.degrees(math.atan2(ax[1], ax[0])); ln = (P @ ax).max() - (P @ ax).min(); wd = (P @ evec[:, 0]).max() - (P @ evec[:, 0]).min()
    return R, f"{int(R.sum())} px in x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; long axis {ang:.0f} degrees from the px rows (down the picture is +), length {ln:.0f} px, width {wd:.0f} px"
a = Lay("film", "laugh"); mark = p3mark(a.sh, a.L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; G = lab == 1 + int(sz.argmax()); W = whole("laugh"); seed = np.zeros(W.shape[:2], bool); seed[box[1]:box[3] + 1, box[0]:box[2] + 1] = G; mean = a.F[G].mean(0)
R, s = run(W, seed, mean); print(f"pale_laugh2.py\n1. the laugh's peak: the run grown from the group ({int(G.sum())} px, mean {rgb(mean)}): {s}")
Rb = R[box[1]:box[3] + 1, box[0]:box[2] + 1]; top = a.sh.argmax(2); none = a.sh.sum(2) == 0
print(f"   of the run's px inside the lay's box ({int(Rb.sum())}; outside the box {int(R.sum() - Rb.sum())}): " + ", ".join(f"{KN[k]} {int((Rb & ~none & (top == k)).sum())}" for k in range(8) if (Rb & ~none & (top == k)).any()) + f", nothing of the head {int((Rb & none).sum())}")
b = Lay("film", "wide"); Ww = whole("wide"); like = np.abs(Ww - mean).max(2) <= 30; lw, nw = ndi.label(like, structure=E8); szw = np.bincount(lw.ravel())[1:]; big = lw == 1 + int(szw.argmax()); _, s2 = run(Ww, big, mean)
bb = big[box[1]:box[3] + 1, box[0]:box[2] + 1]; tb = b.sh.argmax(2); nb_ = b.sh.sum(2) == 0
print(f"2. the widest speech: the greatest run of px within 30 of {rgb(mean)}: {s2}; inside the lay's box by part: " + ", ".join(f"{KN[k]} {int((bb & ~nb_ & (tb == k)).sum())}" for k in range(8) if (bb & ~nb_ & (tb == k)).any()) + f", nothing of the head {int((bb & nb_).sum())}; all-lining px of it that rule (P3) marks pale: {int((bb & p3mark(b.sh, b.L)).sum())}")
FL = flat(a); LS = lin(a.F) / np.maximum(FL / 255.0, 1e-6); linm = a.sh[:, :, 6] == 16; Rd = ndi.binary_dilation(Rb, structure=E8); print("3. the laugh's pale groups of 5 px or more:"); tot = {True: 0, False: 0}
for k in np.argsort(-sz) + 1:
    m = lab == k; t = bool((m & Rd).any()); tot[t] += int(m.sum())
    if m.sum() < 5: continue
    sur = ndi.binary_dilation(m, structure=E8, iterations=20) & linm & ~mark
    print(f"   {int(m.sum())} px at {where(m)}: the still's mean {rgb(a.F[m].mean(0))}; flat luminance {np.median(FL[m] @ WL) / np.median(FL[sur] @ WL):.2f} times its surround; the light's share {np.median(LS[m] @ WL) / np.median(LS[sur] @ WL):.2f} times; touches the run: {'yes' if t else 'no'}")
print(f"   all pale px: in groups that touch the run {tot[True]}, in groups that do not {tot[False]}")
c = (600, 380, 800, 500); cut = Image.fromarray(W.astype(np.uint8)).crop(c); ov = W.copy(); full = np.zeros(W.shape[:2], bool); full[box[1]:box[3] + 1, box[0]:box[2] + 1] = mark; ov[full] = [40, 90, 255]; ov[seed] = [0, 255, 0]
P = Image.new("RGB", (800 * 2 + 36, 480 + 24), (24, 24, 28)); P.paste(cut.resize((800, 480), Image.NEAREST), (12, 12)); P.paste(Image.fromarray(ov.astype(np.uint8)).crop(c).resize((800, 480), Image.NEAREST), (824, 12)); P.save(OUT)
print(f"the picture {OUT}: {P.size[0]} x {P.size[1]} px, {os.path.getsize(OUT)} B; the still's px x 600..799, y 380..499, each px drawn 4 times its size (nearest, no smoothing); left plain, right with (P3)'s pale px in green (the greatest group) and blue (the others)")
