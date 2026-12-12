"""join1_px2.py -- THE COUNT after the fourth draw of the trial "join 1" (join1_draw_words_note2.txt, pushed before this tool existed; the
lead's B6686 (4), (5)). Three folders of six stills each, the laugh C6.21 at ticks 18, 60, 70, close and seat, by one command in the export:
  OLD   /dev/shm/fold2_sheet/tip   the standing film head, drawn 2:53 AM today
  NOW   /dev/shm/join1/S_film      the standing film head, the fourth draw
  TRIAL /dev/shm/join1/T_film      the trial's film file, the third draw
(i) NOW against OLD, still by still; (ii) TRIAL against NOW, still by still, and on the three seat stills INSIDE and OUTSIDE the mouth's box
(x 599..663, y 355..382, both ends in: the box of tick 60, used for ticks 18 and 70 as well); (iii) on each seat still, every px that differs
in any of the three pairs, by which pairs it differs: FOLLOWS THE FILE when TRIAL differs from NOW and NOW is OLD there; FOLLOWS THE DRAW
when NOW differs from OLD there. Every such px is listed, or the print says where the list is cut. ONE marked PNG: the cut x 587..675,
y 343..457 of TRIAL's and NOW's seat still at tick 60, 8 times as large, the box lined in cyan, px that differ between them ringed in magenta.
Reads stills alone; writes that one PNG; no head file is opened. A px differs when any channel differs by any amount."""
import sys, os, hashlib, shutil
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("join1_px2.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image, ImageDraw
O = "/dev/shm/join1"; OLD = "/dev/shm/fold2_sheet/tip"; NOW = O + "/S_film"; TRIAL = O + "/T_film"; x0, x1, y0, y1 = 599, 663, 355, 382
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
names = ["vince_film_%s_laugh_t%d.png" % (v, t) for v in ("close", "seat") for t in (18, 60, 70)]
for n in names:
    for f in (OLD, NOW, TRIAL):
        if not os.path.exists(f + "/" + n): print("STOP: %s is not in %s" % (n, f)); sys.exit(4)
print("######## (i) NOW (the fourth draw, the standing head) against OLD (the standing head, 2:53 AM), and (ii) TRIAL (the third draw) against NOW")
keep = {}
for n in names:
    o, w, t = rd(OLD + "/" + n), rd(NOW + "/" + n), rd(TRIAL + "/" + n); dno = np.abs(w - o).max(2); dtn = np.abs(t - w).max(2); dto = np.abs(t - o).max(2); keep[n] = (o, w, t, dno, dtn, dto)
    def where(d):
        ys, xs = np.nonzero(d); return "; they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max()) if len(xs) else ""
    print("   %s | sha256 OLD %s, NOW %s, TRIAL %s" % (n, sha(OLD + "/" + n), sha(NOW + "/" + n), sha(TRIAL + "/" + n)))
    print("      (i) NOW against OLD: px that differ %d of %d; the greatest difference %d levels%s | the same bytes: %s" % (int((dno > 0).sum()), dno.size, int(dno.max()), where(dno), "YES" if open(NOW + "/" + n, "rb").read() == open(OLD + "/" + n, "rb").read() else "NO"))
    print("      (ii) TRIAL against NOW: px that differ %d; the greatest difference %d levels%s | (TRIAL against OLD, as counted before: %d)" % (int((dtn > 0).sum()), int(dtn.max()), where(dtn), int((dto > 0).sum())))
print("######## (ii), (iii) THE SEAT STILLS: inside and outside the mouth's box (x %d..%d, y %d..%d, the box of tick 60), and which pairs each px differs in" % (x0, x1, y0, y1))
CUT = 400
for n in names[3:]:
    o, w, t, dno, dtn, dto = keep[n]; H, W = dno.shape; X, Y = np.meshgrid(np.arange(W), np.arange(H)); box = (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
    a = dtn > 0; b = dno > 0; c = dto > 0; file_ = a & ~b; draw_ = b; anyd = a | b | c
    mx = lambda m, d: int(d[m].max()) if m.any() else 0
    print("   %s: TRIAL against NOW: INSIDE the box %d (greatest %d levels) | OUTSIDE the box %d (greatest %d levels) | NOW against OLD: inside %d, outside %d"
          % (n, int((a & box).sum()), mx(a & box, dtn), int((a & ~box).sum()), mx(a & ~box, dtn), int((b & box).sum()), int((b & ~box).sum())))
    print("      px that differ in any of the three pairs: %d | FOLLOW THE FILE (TRIAL differs from NOW, NOW is OLD): %d (inside the box %d, outside %d) | FOLLOW THE DRAW (NOW differs from OLD): %d (inside %d, outside %d) | differ between TRIAL and OLD alone (neither): %d"
          % (int(anyd.sum()), int(file_.sum()), int((file_ & box).sum()), int((file_ & ~box).sum()), int(draw_.sum()), int((draw_ & box).sum()), int((draw_ & ~box).sum()), int((anyd & ~file_ & ~draw_).sum())))
    was = c & ~box
    print("      of the %d px OUTSIDE the box that differed between TRIAL and OLD (the count mailed before): differ between TRIAL and NOW %d; differ between NOW and OLD %d" % (int(was.sum()), int((was & a).sum()), int((was & b).sum())))
    ys, xs = np.nonzero(anyd); order = np.argsort(-np.maximum(dtn, dno)[ys, xs], kind="stable")
    print("      each px: x, y, levels TRIAL against NOW, levels NOW against OLD, in or OUT of the box; %s" % ("all %d, the greatest first" % len(xs) if len(xs) <= CUT else "THE LIST IS CUT HERE at the %d greatest of %d" % (CUT, len(xs))))
    print("      " + ("; ".join("%d, %d, %d, %d, %s" % (xs[i], ys[i], dtn[ys[i], xs[i]], dno[ys[i], xs[i]], "in" if box[ys[i], xs[i]] else "OUT") for i in order[:CUT]) if len(xs) else "none"))
    if n.endswith("_t60.png"):
        X0, X1, Y0, Y1 = 587, 675, 343, 457; K = 8; ww, hh = X1 - X0 + 1, Y1 - Y0 + 1
        big = lambda arr: Image.fromarray(arr[Y0:Y1 + 1, X0:X1 + 1].astype(np.uint8)).resize((ww * K, hh * K), Image.NEAREST)
        sheet = Image.new("RGB", (2 * ww * K + 16, hh * K), (40, 40, 40)); ta = big(t); dr = ImageDraw.Draw(ta); ringed = 0
        dr.rectangle([(x0 - X0) * K - 1, (y0 - Y0) * K - 1, (x1 - X0 + 1) * K, (y1 - Y0 + 1) * K], outline=(0, 255, 255))
        ya, xa = np.nonzero(a)
        for x, y in zip(xa.tolist(), ya.tolist()):
            if X0 <= x <= X1 and Y0 <= y <= Y1: dr.rectangle([(x - X0) * K, (y - Y0) * K, (x - X0) * K + K - 1, (y - Y0) * K + K - 1], outline=(255, 0, 255)); ringed += 1
        sheet.paste(ta, (0, 0)); sheet.paste(big(w), (ww * K + 16, 0)); out = O + "/join1_px.film_pair.png"; sheet.save(out)
        print("      THE MARKED PNG: %s | %d B | sha256 %s | %d x %d px | left: TRIAL's seat still at tick 60, the cut x %d..%d, y %d..%d, 8 times as large, the mouth's box lined in cyan, px that differ from NOW ringed in magenta: %d ringed (outside the cut, not on the PNG: %d) | right: the same cut of NOW, nothing ringed"
              % (out, os.path.getsize(out), sha(out), sheet.size[0], sheet.size[1], X0, X1, Y0, Y1, ringed, len(xa) - ringed))
print("ended | root free %d MB, /dev/shm %d MB" % (shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
