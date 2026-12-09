#!/usr/bin/env python3
"""scratch print (lead's B4122 (2)): the form of the mouth's opening at the laugh's still against the copy's.
   python3 opening_form.py <work of lip_crest_lit.sh on a pair> <the copy of F2's laughing face, png>
Reader rq3 on sheet m290 (STATED there): the opening's height at the left quarter (the column 0.23 of the width from
the left end, where the copy's tallest column lies) over its height at the middle is 0.73 to 0.86 in all eight cells
against the copy's 1.41; the reader's height on the copy ends at the dark's lower end ("a lit tongue and a row of
lower teeth ... are not in H").
The opening is read as opening_row.py reads it (the one piece of the mouth's own px that holds the upper row; on the
copy the teeth and the dark under Lum copyDarkUnderLum), a column's height from its topmost to its lowest px. Printed
for the copy and both tiers: the width, the height at each tenth of the width from the left end and at 0.23, the
tallest column's place, and the height at 0.23 over the height at the middle. For the copy a second reading beside
it as the reader took it: the column's height ends where the run of teeth and dark from the top ends (a step of up
to 3 px of neither is gone over; the tongue and the lower teeth under it are left out); the same on the tiers' lit stills (the upper teeth by the paint, the dark
by the same Lum), and in how many columns something lit stands in the opening under that run. The upper edge and the lower edge are printed apart too (rows under the
highest px of the opening), to say which lip makes the form. Writes nothing."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import label
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import upper_lip_row as U, opening_row as O
work, png = sys.argv[1:3]; GAP = 3   # px of neither teeth nor dark that the reader's run may step over (the shade between a tooth and the dark)
def piece(op, row):
    lab, _ = label(op); return lab == np.bincount(lab[row & op]).argmax()
def say(name, op, first=False, run_in=None):
    cols = np.nonzero(op.any(0))[0]; w = len(cols); top = np.array([np.nonzero(op[:, x])[0].min() for x in cols]); bot = np.array([np.nonzero(op[:, x])[0].max() for x in cols]); whole = bot - top + 1
    if first:  # the reader's way: down from the top while the column stays teeth or dark
        op = op if run_in is None else run_in
        def run(t, x):
            col = op[t:, x]; y = 0; gap = 0
            for i, v in enumerate(col):
                if v: y = i; gap = 0
                else:
                    gap += 1
                    if gap > GAP: break
            return t + y
        bot = np.array([run(t, x) for t, x in zip(top, cols)])
    h = bot - top + 1; at = lambda s: int(round(s * (w - 1))); y0 = top.min(); sm = lambda v, i: float(np.mean(v[max(i - 2, 0):i + 3]))
    print("%s: width %d px; height at 0.23 %.1f, at the middle %.1f: %.2f; tallest %d px at %.2f of the width" % (name, w, sm(h, at(0.23)), sm(h, at(0.5)), sm(h, at(0.23)) / sm(h, at(0.5)), h.max(), float(np.argmax(h)) / (w - 1)))
    print("   height over the width at 0.1 .. 0.9: " + " ".join("%.3f" % (sm(h, at(s / 10)) / w) for s in range(1, 10)))
    print("   upper edge, rows under the opening's top over the width: " + " ".join("%.3f" % ((sm(top, at(s / 10)) - y0) / w) for s in range(1, 10)))
    print("   lower edge, rows under the opening's top over the width: " + " ".join("%.3f" % ((sm(bot, at(s / 10)) - y0) / w) for s in range(1, 10)))
    if first: lit = whole - h > 3; print("   columns where something lit stands in the opening under that run (over 3 px): %d of %d (%.2f); from %.2f to %.2f of the width; px of the opening under the run %d of %d (%.2f)" % (int(lit.sum()), w, lit.mean(), np.nonzero(lit)[0].min() / (w - 1) if lit.any() else -1, np.nonzero(lit)[0].max() / (w - 1) if lit.any() else -1, int((whole - h).sum()), int(whole.sum()), (whole - h).sum() / whole.sum()))
A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = O.K["copyMouthBox"]; r, b = A[..., 0], A[..., 2]
teeth = (r - b < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); op = np.zeros(teeth.shape, bool); op[y0:y1, x0:x1] = (teeth | (U.lum(A) < O.K["copyDarkUnderLum"]))[y0:y1, x0:x1]
u0, v0, u1, v1 = U.K["copyUpperRowBox"]; row = np.zeros(teeth.shape, bool); row[v0:v1, u0:u1] = teeth[v0:v1, u0:u1]; cp = piece(op, row)
say("the copy, topmost to lowest px", cp); say("the copy, the reader's way (down from the top to the end of the teeth and the dark under them; the tongue and the lower teeth left out)", cp, True)
for tier in ("film", "rough"):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12); op = red | green | mag | yel | white | tint; s = U.K["paintSkin"]; skin = (abs(r - s[0]) <= 6) & (abs(g - s[1]) <= 6) & (abs(b - s[2]) <= 6); full = op.copy()
    for x in np.nonzero(op.any(0))[0]:
        ys = np.nonzero(op[:, x])[0]
        for a0, a1 in zip(ys[:-1], ys[1:]):
            if a1 - a0 > 1 and not skin[a0 + 1:a1, x].any(): full[a0 + 1:a1, x] = True
    pc = piece(full, red); say(tier + ", topmost to lowest px", pc)
    Lm = U.lum(np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)[c[1]:c[3], c[0]:c[2]])
    say(tier + ", the reader's way (the upper teeth and the px under Lum %d under them)" % O.K["copyDarkUnderLum"], pc, True, pc & (red | (Lm < O.K["copyDarkUnderLum"])))
    # by part, down the column at 0.23 of the width and at the middle: which part's px stand there and how lit they are
    names = [("upper teeth", red), ("lower teeth", green), ("tongue", yel), ("gums", mag), ("lining", white), ("skin behind the line", tint)]
    cols = np.nonzero(pc.any(0))[0]; w = len(cols)
    for s_ in (0.23, 0.5):
        xs = cols[max(int(round(s_ * (w - 1))) - 2, 0):int(round(s_ * (w - 1))) + 3]; tot = sum(int(pc[:, x].sum()) for x in xs) / len(xs); out = []
        for nm, m in names:
            sel = np.zeros(pc.shape, bool); sel[:, xs] = (m & pc)[:, xs]
            if sel.any(): ys = np.nonzero(sel.any(1))[0]; out.append("%s %.1f px (rows %d to %d under the top, Lum median %d)" % (nm, sel.sum() / len(xs), ys.min() - np.nonzero(pc[:, xs].any(1))[0].min(), ys.max() - np.nonzero(pc[:, xs].any(1))[0].min(), np.median(Lm[sel])))
        print("   %s at %.2f of the width, %.1f px tall: %s" % (tier, s_, tot, "; ".join(out)))
    print("   %s: px of the lower teeth in the whole opening %d, of the tongue %d (Lum median %s; over Lum %d: %d px)" % (tier, int((green & pc).sum()), int((yel & pc).sum()), int(np.median(Lm[yel & pc])) if (yel & pc).any() else "-", O.K["copyDarkUnderLum"], int((Lm[yel & pc] >= O.K["copyDarkUnderLum"]).sum())))
