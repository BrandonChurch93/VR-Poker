# gt13_px.py -- the count and the ONE sheet after the film start of the lead's B7391 (4), (5); its rule and forecast are gt13_words.txt
# (fe9e642e), pushed before any tool of it existed; this file is pushed BEFORE the start. It reads the eight stills of
# /dev/shm/join1/gt13_stills and the COPY of F2 at /dev/shm/join1/gt13_f2.png (a copy; no file inside references/approved is opened),
# prints, and writes two PNGs under /dev/shm/join1: gt13_sheet_f2.png (with F2's copy; NOT pushed) and gt13_sheet.png (the same cells
# without F2; pushed). No list is cut. The film file, 9,989,532 B (spare 10,468 B), is not read and not touched.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt13_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, resource
sys.dont_write_bytecode = True
BOUND = 50; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no reading" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt13_px.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640:
    print("STOP: root under 1,640 MB"); sys.exit(96)
import numpy as np
from PIL import Image, ImageDraw, ImageFont
O = "/dev/shm/join1"; S = O + "/gt13_stills"; F2 = O + "/gt13_f2.png"
PAIRS = [("close rest", "rest", "vince_film_close_rest.png", 480, 320, 2), ("seat rest", "rest", "vince_film_seat_rest.png", 240, 160, 4),
         ("close laugh", "laugh", "vince_film_close_laugh_t60.png", 480, 320, 2), ("seat laugh", "laugh", "vince_film_seat_laugh_t60.png", 240, 160, 4)]
def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()
try:
    FONT = ImageFont.load_default(size=22)
except Exception:
    FONT = ImageFont.load_default()
CELLS = []; RES = {}
print("######## THE FOUR PAIRS, the placed still against the made still, px for px (1280 by 720):")
for name, face, fn, cw, ch, k in PAIRS:
    pa = "%s/film_placed_%s/%s" % (S, face, fn); pb = "%s/film_made_%s/%s" % (S, face, fn)
    for p_ in (pa, pb):
        if not os.path.isfile(p_):
            print("STOP: %s is not there" % p_); sys.exit(2)
    A = np.asarray(Image.open(pa).convert("RGB")).astype(np.int16); B = np.asarray(Image.open(pb).convert("RGB")).astype(np.int16)
    if A.shape != (720, 1280, 3) or B.shape != (720, 1280, 3):
        print("STOP: a still of %s is not 1280 by 720: %s %s" % (name, A.shape, B.shape)); sys.exit(3)
    st = np.abs(A - B).max(axis=2); H, W = st.shape; a = int((st > 0).sum()); b = int((st > 8).sum()); c = int(st.max())
    if b:
        ys, xs = np.nonzero(st > 8); x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
        gx0, gx1, gy0, gy1 = max(0, x0 - 40), min(W - 1, x1 + 40), max(0, y0 - 40), min(H - 1, y1 + 40)
        e = a - int((st[gy0:gy1 + 1, gx0:gx1 + 1] > 0).sum()); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; bw, bh = x1 - x0 + 1, y1 - y0 + 1
        boxs = "x %d..%d, y %d..%d (%d wide, %d high)" % (x0, x1, y0, y1, bw, bh)
    else:
        e = a; cx, cy = W // 2, H // 2; bw = bh = 0; boxs = "none (no px over 8)"
    cl = min(max(cx - cw // 2, 0), W - cw); ct = min(max(cy - ch // 2, 0), H - ch)
    RES[name] = (a, b, c, bw, bh, e)
    print("   %s | placed %s %d B sha256 %s | made %s %d B sha256 %s" % (name, pa, os.path.getsize(pa), sha(pa), pb, os.path.getsize(pb), sha(pb)))
    print("      (a) px that differ: %d | (b) px with a step over 8: %d | (c) the greatest step: %d | (d) the box of (b): %s | (e) px of (a) outside the box grown by 40: %d | the cell's cut: x %d..%d, y %d..%d, drawn %d times as large"
          % (a, b, c, boxs, e, cl, cl + cw - 1, ct, ct + ch - 1, k))
    for side, arr in (("placed", A), ("made", B)):
        cut = arr[ct:ct + ch, cl:cl + cw].astype(np.uint8)
        CELLS.append((name, side, Image.fromarray(cut).resize((cw * k, ch * k), Image.NEAREST), "%s | %s | cut x %d..%d, y %d..%d, each px drawn %d by %d, none smoothed" % (side.upper(), name, cl, cl + cw - 1, ct, ct + ch - 1, k, k)))
print("######## THE FORECAST (gt13_words.txt, not reworded):")
seat = [RES["seat rest"], RES["seat laugh"]]; close = [RES["close rest"], RES["close laugh"]]
print("   G4 (seat, rest and laugh: (b) 3 to 60; the box not over 14 wide and 14 high): %s : %s" % (", ".join("(b) %d, box %d by %d" % (r[1], r[3], r[4]) for r in seat), "HELD" if all(3 <= r[1] <= 60 and r[3] <= 14 and r[4] <= 14 for r in seat) else "FELL"))
print("   G5 (close, rest and laugh: (b) 100 to 900; the box 15 to 70 wide and 10 to 60 high): %s : %s" % (", ".join("(b) %d, box %d by %d" % (r[1], r[3], r[4]) for r in close), "HELD" if all(100 <= r[1] <= 900 and 15 <= r[3] <= 70 and 10 <= r[4] <= 60 for r in close) else "FELL"))
print("   G6 ((e) under 200 in each pair): %s : %s" % (", ".join("%s %d" % (n_, RES[n_][5]) for n_ in RES), "HELD" if all(RES[n_][5] < 200 for n_ in RES) else "FELL"))
print("   G7 (the stick's outer end inside both views' stills), read ONLY as (b) over 0 in every pair; where the end stands is not read by this tool: %s" % ("(b) over 0 in all four" if all(RES[n_][1] > 0 for n_ in RES) else "(b) is 0 in: " + ", ".join(n_ for n_ in RES if RES[n_][1] == 0)))
# ---------------------------------------------------------------- the sheet
CW, CH, GAP, TOP = 960, 640, 20, 40; BG = (40, 40, 40); INK = (235, 235, 235)
def lay(with_f2):
    x00 = 0
    if with_f2:
        f = Image.open(F2).convert("RGB"); fw, fh = f.size; f = f.resize((fw // 2, fh // 2), Image.LANCZOS); x00 = f.size[0] + GAP
    Wd = x00 + 2 * CW + GAP; Hd = 4 * (CH + TOP) + 10; im = Image.new("RGB", (Wd, max(Hd, (TOP + f.size[1] + 10) if with_f2 else 0)), BG); d = ImageDraw.Draw(im)
    if with_f2:
        im.paste(f, (0, TOP)); d.text((6, 8), "COPY of F2 (approved), whole, at half its size (%d by %d of %d by %d), smoothed by the scaling" % (f.size[0], f.size[1], fw, fh), fill=INK, font=FONT)
    for i_, (name, side, cim, words) in enumerate(CELLS):
        r_, c_ = i_ // 2, i_ % 2; x = x00 + c_ * (CW + GAP); y = r_ * (CH + TOP) + TOP
        im.paste(cim, (x, y)); d.text((x + 6, y - TOP + 8), words, fill=INK, font=FONT)
    return im
for with_f2, outn in ((True, "gt13_sheet_f2.png"), (False, "gt13_sheet.png")):
    if with_f2 and not os.path.isfile(F2):
        print("######## %s NOT WRITTEN: the copy of F2 is not at %s" % (outn, F2)); continue
    im = lay(with_f2); p_ = O + "/" + outn; im.save(p_, optimize=True)
    print("######## %s: %s | %d B | sha256 %s | %d by %d px | %s" % ("THE SHEET WITH F2's COPY (not pushed)" if with_f2 else "THE SAME CELLS WITHOUT F2 (pushed)", p_, os.path.getsize(p_), sha(p_), im.size[0], im.size[1], "F2's copy read: %d B" % os.path.getsize(F2) if with_f2 else "no approved picture in it"))
signal.alarm(0)
print("######## ended in %.1f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, BOUND, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
