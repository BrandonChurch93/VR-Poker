#!/usr/bin/env python3
"""mark_boxes_print.py <trial still> <standing still one> <standing still two> <x0,y0,x1,y1> [<x0,y0,x1,y1> ...] [--cell x,y] [--look <out jpg>]
                                                                                               (lead's B4885 (2)(b))
One print of small boxes of three stills at their own px: a trial's still against two standing stills (the same pair
drawn twice). It draws nothing with the game, writes no head file and never opens a file inside references/approved.
The boxes are given in a sheet cell's own px (the readers' words); --cell is the still's px of the cell's corner.

THE BAR, written before the print:
 Each box is grown by 4 px to every side. Lum = 0.2126 R + 0.7152 G + 0.0722 B of the still's own px.
 A px is HARD when its Lum differs by 8 or more from the px two rows over it, two rows under it, two columns left of
 it or two columns right of it (a reader's own measure of a hard edge: a change of 8 Lum over 2 px).
 A MARK is a piece of 8 hard px or more that touch (side or corner), counted inside the grown box.
 A mark is THE TRIAL'S ALONE when neither standing still holds, in the same grown box, a piece of half its px or more.
 The bar: no mark in the trial's still that is the trial's alone. MET or NOT MET for each box.
 Printed beside it and not deciding: the hard px of each still in the box; each still's greatest piece and its box;
 the px of the grown box whose greatest channel differs by more than 8 between the trial and each standing still and
 between the two standing stills (the draw's own noise); the mean Lum of the box in each still.
"""
import sys, numpy as np
from PIL import Image, ImageDraw
sys.dont_write_bytecode = True
args = sys.argv[1:]; look = None; cell = (0, 0)
if "--look" in args: i = args.index("--look"); look = args[i + 1]; del args[i:i + 2]
if "--cell" in args: i = args.index("--cell"); cell = tuple(int(v) for v in args[i + 1].split(",")); del args[i:i + 2]
names = ("the trial", "standing one", "standing two"); files = args[:3]; boxes = [tuple(int(v) for v in a.split(",")) for a in args[3:]]
for f in files: assert "references/approved" not in f
A = [np.asarray(Image.open(f).convert("RGB")).astype(float) for f in files]; L = [a @ np.array([0.2126, 0.7152, 0.0722]) for a in A]
def hard(l):
    h = np.zeros(l.shape, bool); h[2:] |= abs(l[2:] - l[:-2]) >= 8; h[:-2] |= abs(l[:-2] - l[2:]) >= 8; h[:, 2:] |= abs(l[:, 2:] - l[:, :-2]) >= 8; h[:, :-2] |= abs(l[:, :-2] - l[:, 2:]) >= 8; return h
def pieces(m):
    seen = np.zeros(m.shape, bool); out = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; pc = []
        while st:
            a, b = st.pop(); pc.append((a, b))
            for da in (-1, 0, 1):
                for db in (-1, 0, 1):
                    c, d = a + da, b + db
                    if 0 <= c < m.shape[0] and 0 <= d < m.shape[1] and m[c, d] and not seen[c, d]: seen[c, d] = True; st.append((c, d))
        out.append(pc)
    return sorted(out, key=len, reverse=True)
H = [hard(l) for l in L]; ims = []
for b in boxes:
    x0, y0, x1, y1 = b[0] + cell[0] - 4, b[1] + cell[1] - 4, b[2] + cell[0] + 5, b[3] + cell[1] + 5
    print("box x %d to %d, y %d to %d of the cell = the still's x %d to %d, y %d to %d; grown by 4: x %d to %d, y %d to %d (%d px)" % (b[0], b[2], b[1], b[3], b[0] + cell[0], b[2] + cell[0], b[1] + cell[1], b[3] + cell[1], x0, x1 - 1, y0, y1 - 1, (x1 - x0) * (y1 - y0)))
    P = []
    for n, h, l in zip(names, H, L):
        pc = pieces(h[y0:y1, x0:x1]); P.append(pc); g = pc[0] if pc else []
        print("   %s: hard px %d; pieces of 8 px or more: %d; the greatest piece %d px%s; mean Lum %.1f" % (n, int(h[y0:y1, x0:x1].sum()), sum(len(p) >= 8 for p in pc), len(g), (", the still's x %d to %d, y %d to %d" % (x0 + min(q[1] for q in g), x0 + max(q[1] for q in g), y0 + min(q[0] for q in g), y0 + max(q[0] for q in g))) if g else "", l[y0:y1, x0:x1].mean()))
    for (i, j) in ((0, 1), (0, 2), (1, 2)): d = np.abs(A[i][y0:y1, x0:x1] - A[j][y0:y1, x0:x1]).max(2); print("   px over 8 in any channel, %s against %s: %d (the greatest difference %d)" % (names[i], names[j], int((d > 8).sum()), int(d.max())))
    marks = [p for p in P[0] if len(p) >= 8]; alone = [p for p in marks if not any(len(q) * 2 >= len(p) for s in (1, 2) for q in P[s])]
    print("   the trial's marks: %d; of them the trial's alone: %d -> the bar %s" % (len(marks), len(alone), "MET" if not alone else "NOT MET"))
    if look:
        z = 8; row = [Image.fromarray(a[y0:y1, x0:x1].astype("uint8")).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST) for a in A]; W = Image.new("RGB", (sum(r.width + 6 for r in row), row[0].height), (0, 0, 0)); x = 0
        for r in row: W.paste(r, (x, 0)); x += r.width + 6
        ims.append(W)
if look:
    W = Image.new("RGB", (max(i.width for i in ims), sum(i.height + 6 for i in ims)), (0, 0, 0)); y = 0
    for i in ims: W.paste(i, (0, y)); y += i.height + 6
    W.save(look, quality=92)
