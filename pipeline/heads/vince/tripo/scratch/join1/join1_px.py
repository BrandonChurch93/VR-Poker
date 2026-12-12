"""join1_px.py <rough|film|rough_standing> -- THE COUNT after a draw of the trial "join 1" (join1_draw_words.txt and its note 1, pushed before
this tool existed; the lead's B6663 (5) (d), B6674 (4)). For each still of the draw and the still of the same name it is told against: the px
that differ (any channel, any amount) and the greatest difference in levels; for the seat's laugh still at tick 60: the px that differ INSIDE
and OUTSIDE the mouth's box of cell (5) of the sums' prints (both ends in), each px that differs listed with its levels (all of them, or the
print says where the list is cut); and ONE marked PNG a tier in /dev/shm/join1/: the box and 12 px around it cut from the trial's seat still,
8 times as large, each px that differs ringed; beside it the same cut of the still it is told against, unringed. Reads stills alone; writes
that one PNG; no head file is opened. rough_standing: the fresh standing still against the older still of Dec 9, counts alone, no PNG."""
import sys, os, hashlib, shutil
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("join1_px.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image, ImageDraw
kind = sys.argv[1]; O = "/dev/shm/join1"
SET = {"rough_standing": (O + "/S_rough", "/tmp/vh/sheetD/placed/laughseat", "vince_rough_cam_laugh.png", (600, 662, 356, 381), "the fresh standing still", "the older still of Dec 9"),
       "rough": (O + "/R_rough", O + "/S_rough", "vince_rough_cam_laugh.png", (600, 662, 356, 381), "the trial's still", "the standing head's still of the draw before"),
       "film": (O + "/T_film", "/dev/shm/fold2_sheet/tip", "vince_film_seat_laugh_t60.png", (599, 663, 355, 382), "the trial's still", "the standing head's still of 2:53 AM")}[kind]
A_, B_, seat, (x0, x1, y0, y1), wa, wb = SET
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)
names = sorted(n for n in os.listdir(A_) if n.endswith(".png")); print("%s in %s: %d stills | told against %s in %s" % (wa, A_, len(names), wb, B_))
for n in names:
    pa, pb = A_ + "/" + n, B_ + "/" + n
    if not os.path.exists(pb): print("   %s: NO still of this name to tell it against" % n); continue
    a, b = rd(pa), rd(pb)
    if a.shape != b.shape: print("   %s: the sizes differ %s, %s: not counted" % (n, a.shape, b.shape)); continue
    d = np.abs(a - b).max(2); ys, xs = np.nonzero(d)
    print("   %s (%d x %d, sha256 %s) against sha256 %s: px that differ %d of %d; the greatest difference %d levels%s"
          % (n, a.shape[1], a.shape[0], sha(pa), sha(pb), len(xs), d.size, int(d.max()), "; they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max()) if len(xs) else ""))
    if n != seat: continue
    inb = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    print("   THE SEAT'S LAUGH STILL %s: px that differ INSIDE the mouth's box (x %d..%d, y %d..%d, %d px): %d | OUTSIDE the box: %d | the greatest difference inside %d levels, outside %d levels"
          % (n, x0, x1, y0, y1, (x1 - x0 + 1) * (y1 - y0 + 1), int(inb.sum()), int((~inb).sum()), int(d[ys[inb], xs[inb]].max()) if inb.any() else 0, int(d[ys[~inb], xs[~inb]].max()) if (~inb).any() else 0))
    CUT = 400; order = np.argsort(-d[ys, xs], kind="stable")
    print("      each px that differs: x, y, levels (the greatest of its three channels), in or out of the box; %s" % ("all %d, the greatest first" % len(xs) if len(xs) <= CUT else "THE LIST IS CUT HERE at the %d greatest of %d" % (CUT, len(xs))))
    print("      " + ("; ".join("%d, %d, %d, %s" % (xs[i], ys[i], d[ys[i], xs[i]], "in" if inb[i] else "OUT") for i in order[:CUT]) if len(xs) else "none"))
    if kind == "rough_standing": continue
    X0, X1, Y0, Y1 = x0 - 12, x1 + 12, y0 - 12, y1 + 12; K = 8; w, h = X1 - X0 + 1, Y1 - Y0 + 1
    big = lambda arr: Image.fromarray(arr[Y0:Y1 + 1, X0:X1 + 1].astype(np.uint8)).resize((w * K, h * K), Image.NEAREST)
    sheet = Image.new("RGB", (2 * w * K + 16, h * K), (40, 40, 40)); ta = big(a); dr = ImageDraw.Draw(ta); ringed = 0
    dr.rectangle([(x0 - X0) * K - 1, (y0 - Y0) * K - 1, (x1 - X0 + 1) * K, (y1 - Y0 + 1) * K], outline=(0, 255, 255))
    for x, y in zip(xs.tolist(), ys.tolist()):
        if X0 <= x <= X1 and Y0 <= y <= Y1: dr.rectangle([(x - X0) * K, (y - Y0) * K, (x - X0) * K + K - 1, (y - Y0) * K + K - 1], outline=(255, 0, 255)); ringed += 1
    sheet.paste(ta, (0, 0)); sheet.paste(big(b), (w * K + 16, 0)); out = "%s/join1_px.%s.png" % (O, kind); sheet.save(out)
    print("   THE MARKED PNG: %s | %d B | sha256 %s | %d x %d px | left: %s, the cut x %d..%d, y %d..%d, 8 times as large, the mouth's box lined in cyan, px that differ ringed in magenta: %d ringed (px that differ outside the cut, not on the PNG: %d) | right: the same cut of %s, nothing ringed"
          % (out, os.path.getsize(out), sha(out), sheet.size[0], sheet.size[1], wa, X0, X1, Y0, Y1, ringed, len(xs) - ringed, wb))
print("ended | root free %d MB, /dev/shm %d MB" % (shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
