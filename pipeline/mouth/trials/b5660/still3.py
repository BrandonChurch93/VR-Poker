#!/usr/bin/env python3
"""still3.py <picture.png> (WORDS_t3.md (b), pushed before this tool): printed, NO bar. For each of the four views, today's still against the trial's: px that
differ by over 2 of 255 and their box; at the two close views rules (P3) and (P7) (b5605/finds12/finds12.py's own functions) on each file's own lay and
still; at the two seat views the px that differ inside and outside the mouth's box (the mask's box of that pose). The picture: the four views, today
left and the trial right, cut as on the sheet (close: the still's own px, not scaled; seat: each px 3 times its size, nearest), with their names on it."""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); keep = sys.argv; src = open(f"{D}/../b5605/finds12/finds12.py").read(); exec(src[:src.index('print("finds12.py:')]); sys.argv = keep
NEW = "/dev/shm/mi/vt99/VT99f/vince-head.film.glb"; BASE = FILES["film"]; Zm = math.tan(math.radians(35)) / math.tan(math.radians(6.65))
def lay2(glb, pose):
    ns = {}; k = sys.argv; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.{'laugh' if pose == 'laugh' else 'rest'}.film.placed.json", f"{LIT}/shares_cull/{pose}.film.fitted.npz"] + (["asthestill"] if pose == "laugh" else [])
    exec(HEAD, ns); sys.argv = k; K = ns["draw"](13.3, S, box)[0]; return np.stack([(K == q).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for q in range(8)], 2)
def still(l, fn): return np.asarray(Image.open(f"{LIT}/{l}/vince_film_cam_{fn}.png").convert("RGB")).astype(float)
def lum(F): return F[box[1]:box[3] + 1, box[0]:box[2] + 1] @ np.array([0.2126, 0.7152, 0.0722])
def diff(a, b):
    d = np.abs(a - b).max(2) > 2; n = int(d.sum())
    if not n: return d, "0 px differ by over 2 of 255"
    ys, xs = np.where(d); return d, f"{n} px differ by over 2 of 255, in x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; the greatest step {int(np.abs(a - b).max())} of 255"
print(f"still3.py: today = film VT96f made ({BASE}); the trial = VT99f ({NEW}); stills lmB_* (today) and v99B_* (the trial); no bar is worded here"); cells = []
for pose, fn, nm in (("wide", "aaWidest", "the widest speech"), ("laugh", "laugh", "the laugh's peak")):
    bx = [int(v) for v in np.load(f"{LIT}/shares_cull/{pose}.film.fitted.npz")["box"]]; cx, cy = (bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2
    a, b = still("lmB_f13", fn), still("v99B_f13", fn); d, s = diff(a, b); print(f"== film, {nm}, close 13.3 degrees: {s}")
    for tag, glb, F in (("today", BASE, a), ("the trial", NEW, b)):
        sh = lay2(glb, pose); L = lum(F); g, s3 = p3(sh, L); n7, s7 = p7(sh, L); print(f"   {tag}: (P3) {s3}: the greatest group {g} px; (P7) {s7}")
    qx, qy = int(round(640 + (cx - 640) * Zm)), int(round(360 + (cy - 360) * Zm)); top = min(max(qy - 225, 0), 270); c = (qx - 360, top, qx + 360, top + 450)
    cells.append((f"film, {nm}, close 13.3: the still's own px", [Image.fromarray(F.astype(np.uint8)).crop(c) for F in (a, b)]))
    a, b = still("lmB_f70", fn), still("v99B_f70", fn); d, s = diff(a, b); m = np.zeros(d.shape, bool); m[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1] = True
    print(f"== film, {nm}, from the seat 70 degrees: {s}; inside the mouth's box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: {int((d & m).sum())} px; outside it: {int((d & ~m).sum())} px")
    if (d & m).any():
        for y, x in zip(*np.where(d & m)): print(f"      px ({x}, {y}): today {a[y, x].astype(int).tolist()}, the trial {b[y, x].astype(int).tolist()}")
    sx, sy = int(round(cx)), int(round(cy)); c = (sx - 120, sy - 75, sx + 120, sy + 75)
    cells.append((f"film, {nm}, seat 70: each px 3x, nearest", [Image.fromarray(F.astype(np.uint8)).crop(c).resize((720, 450), Image.NEAREST) for F in (a, b)]))
cells = [cells[0], cells[2], cells[1], cells[3]]; W = Image.new("RGB", (12 * 3 + 1440, 12 + 4 * (450 + 30)), (24, 24, 28)); dr = ImageDraw.Draw(W)
for r, (n, ims) in enumerate(cells):
    y = 12 + r * 480; dr.text((14, y), f"{n}. LEFT today (VT96f fa3640d3), RIGHT the trial (VT99f 8d1974f4)", fill=(220, 220, 220))
    for i, im in enumerate(ims): W.paste(im, (12 + i * 732, y + 16))
W.save(sys.argv[1]); print(f"the picture {sys.argv[1]}: {W.size[0]} x {W.size[1]} px, {os.path.getsize(sys.argv[1])} B; close cells 720 x 450 px of the still at the still's own px, not scaled, no filter; seat cells 240 x 150 px of the still, each px drawn 3 times its size, nearest, no smoothing")
