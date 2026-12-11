# fold2c_picture.py <base stills' folder> <form C stills' folder> <out PNG> <the pushed list of the six> -- the picture of the
# laugh for the lead (fold2c_build_words.txt; B6296 (5), B6305 (3)). By /root/vince_head_second. Run in the clone through
# fold2_capped.sh. It reads the two folders' stills (drawn by proofb29f.mjs, 1280 x 720) and the two films; it writes ONE file, the PNG.
# (1) the px places of the six rim points and of line 8's greatest point 5982 on the seat's and the close still, placed and made
#     (shade_sum.py's own lines and fold2_three_reads_3.py's project(), carried as fold2c_file_read.py carried them);
# (2) px that differ between the base's and form C's still, each view and tick: count, the box they lie in, the greatest step of a
#     channel; for the seat, how many lie outside the forecast's box x 590..670, y 355..405;
# (3) the PNG: the seat's still at tick 60 at drawn size, base left and form C right; under each its cut x 588..683, y 352..405 at
#     four times (px repeated, nothing smoothed). Marks stand OUTSIDE the cuts, in the margin: a short tick over the column of each
#     of the six, a long tick over the column and beside the row of 5982, each at that head's own place. No px of a still is changed.
import sys, io, os, contextlib, resource, time, hashlib, subprocess, shutil, gc
import numpy as np
from PIL import Image, ImageDraw
sys.dont_write_bytecode = True
BASE, FORM, OUT, LF = (os.path.abspath(x) for x in sys.argv[1:5]); REPO = "/home/user/workspace/VR-Poker"; os.chdir(REPO); t0 = time.time()
PLACED = "public/assets/men/vince-head.film.glb"; MADE = "/dev/shm/fold2c/vince-head.film.glb"; P8 = 5982; TICK = 60
POSE = "/tmp/vh/pw/laugh.film.json"; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"; SEAT = "0,1.25,0.898,-0.859,1.23,0,70"; SS = "/tmp/vh/seam/shade_sum.py"
R3 = "/dev/shm/fold2_sheet/fold2_three_reads_3.py"; CUT = (588, 683, 352, 405); FBOX = (590, 670, 355, 405); K = 4
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
free0 = shutil.disk_usage("/").free // (1024 * 1024)
print("fold2c_picture.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | placed film blob %s | made film blob %s | base stills %s | form C stills %s | the cut x %d..%d, y %d..%d at %d times" % ((free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024), blob(PLACED), blob(MADE), BASE, FORM) + CUT + (K,)))
if free0 < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SIX = [int(l.split()[0]) for l in open(LF).read().splitlines() if l.strip() and not l.startswith("#")]
r3 = open(R3).read(); SRC = open(SS).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
def lines_of(a_, b_):
    assert r3.count(a_) == 1 and r3.count(b_) == 1, (a_, b_); return r3[r3.index(a_):r3.index(b_)]
def load(film, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", film, POSE, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; S_ = ns["S"]
    d = dict(X=np.asarray(ns["X"], float) / S_, Y=np.asarray(ns["Y"], float) / S_, Z=np.asarray(ns["Z"], float), Pw=np.asarray(ns["Pw"], float).copy(), mmpx=float(ns["mmpx"]),
             cam=dict(eye=np.asarray(ns["eye"], float), f=np.asarray(ns["f"], float), r=np.asarray(ns["r"], float), u=np.asarray(ns["u"], float), t=float(ns["t"]), W=float(ns["W"]), H=float(ns["H"]), S=float(S_)))
    del ns; gc.collect(); return d
exec(lines_of("def project(", "px_, py_, pz_ = project("), globals())
a, b = load(PLACED, CAM), load(MADE, CAM); s_ = load(PLACED, SEAT); cs = s_["cam"]
sx, sy, sz = project(a["Pw"], cs); gapQ = max(float(np.abs(sx - s_["X"]).max()), float(np.abs(sy - s_["Y"]).max())); mmS = s_["mmpx"]; del s_; gc.collect()
if gapQ > 1e-6: print("STOPPED: the seat's projection is not shade_sum.py's."); sys.exit(2)
bx, by, bz = project(b["Pw"], cs)
print("== (1) PLACES, px of the 1280 x 720 still (x, y); 1 px is %.3f mm at the lips from the seat, %.3f mm at the close camera: point | seat, placed | seat, made | close, placed | close, made" % (mmS, a["mmpx"]))
for q in SIX + [P8]: print("   %5d%s | %.2f, %.2f | %.2f, %.2f | %.2f, %.2f | %.2f, %.2f" % (q, " (line 8's greatest)" if q == P8 else "", sx[q], sy[q], bx[q], by[q], a["X"][q], a["Y"][q], b["X"][q], b["Y"][q]))
u, r = a["cam"]["u"], a["cam"]["r"]
print("   WHERE 5982 LIES at the laugh's pose, placed film, along the close still's across (to the still's right is plus) and up, mm from each of the six: %s | it moves between the two files by %.4f mm" % ("; ".join("%d: across %+.2f, up %+.2f" % (q, (a["Pw"][P8] - a["Pw"][q]) @ r * 1000, (a["Pw"][P8] - a["Pw"][q]) @ u * 1000) for q in SIX), float(np.linalg.norm(a["Pw"][P8] - b["Pw"][P8])) * 1000))
inside = all(CUT[0] <= x_ <= CUT[1] and CUT[2] <= y_ <= CUT[3] for q in SIX + [P8] for x_, y_ in ((sx[q], sy[q]), (bx[q], by[q])))
print("   the six and 5982, placed and made, all inside the cut on the seat's still: %s" % inside)
# ---------- (2) px that differ
def still(folder, view, t): return np.asarray(Image.open("%s/vince_film_%s_laugh_t%d.png" % (folder, view, t)).convert("RGB"), np.int16)
print("== (2) PX THAT DIFFER between the base's still and form C's still (a px differs if any channel does): view, tick | px that differ | the box they lie in | greatest step of a channel (of 255) | px with a step over 8 | for the seat: px outside the forecast's box x %d..%d, y %d..%d" % FBOX)
for view in ("seat", "close"):
    for t in (18, 60, 70):
        A_, B_ = still(BASE, view, t), still(FORM, view, t); d = np.abs(A_ - B_).max(2); ys, xs = np.nonzero(d)
        if len(xs) == 0: print("   %s, %d | 0 | - | 0 | 0 | %s" % (view, t, "0" if view == "seat" else "-")); continue
        out_ = int(((xs < FBOX[0]) | (xs > FBOX[1]) | (ys < FBOX[2]) | (ys > FBOX[3])).sum())
        print("   %s, %d | %d | x %d..%d, y %d..%d | %d | %d | %s" % (view, t, len(xs), xs.min(), xs.max(), ys.min(), ys.max(), int(d.max()), int((d > 8).sum()), str(out_) if view == "seat" else "-"))
# ---------- (3) the PNG
G = 16; TOP = 22; W_ = 1280 * 2 + G * 3; cw, ch = (CUT[1] - CUT[0] + 1) * K, (CUT[3] - CUT[2] + 1) * K; CY0 = TOP + 720 + 46; H_ = CY0 + ch + 30
img = Image.new("RGB", (W_, H_), (40, 40, 40)); dr = ImageDraw.Draw(img)
for k, (folder, name, px, py) in enumerate(((BASE, "BASE: the placed film (blob %s)" % blob(PLACED)[:8], sx, sy), (FORM, "FORM C: the scratch file (blob %s)" % blob(MADE)[:8], bx, by))):
    x0 = G + k * (1280 + G); im = Image.open("%s/vince_film_seat_laugh_t%d.png" % (folder, TICK)).convert("RGB"); assert im.size == (1280, 720), im.size
    img.paste(im, (x0, TOP)); dr.text((x0, 5), "%s | the seat, the laugh C6.21 at tick %d, 1280 x 720 as drawn" % (name, TICK), fill=(255, 255, 255))
    cut = im.crop((CUT[0], CUT[2], CUT[1] + 1, CUT[3] + 1)).resize((cw, ch), Image.NEAREST); cx0 = x0 + (1280 - cw) // 2; img.paste(cut, (cx0, CY0))
    dr.text((cx0, CY0 - 40), "%s | the cut x %d..%d, y %d..%d at %d times, px repeated" % ((name,) + CUT + (K,)), fill=(255, 255, 255))
    dr.text((cx0, CY0 + ch + 8), "ticks above: short = the six raised rim points' columns; long (and the tick at the left) = point 5982, line 8's greatest", fill=(200, 200, 200))
    for q in SIX: xx = cx0 + int(round((px[q] - CUT[0]) * K)); dr.line([(xx, CY0 - 8), (xx, CY0 - 3)], fill=(255, 255, 0))
    xx = cx0 + int(round((px[P8] - CUT[0]) * K)); yy = CY0 + int(round((py[P8] - CUT[2]) * K)); dr.line([(xx, CY0 - 22), (xx, CY0 - 3)], fill=(0, 255, 255)); dr.line([(cx0 - 20, yy), (cx0 - 3, yy)], fill=(0, 255, 255))
img.save(OUT); raw = open(OUT, "rb").read()
print("== (3) THE PNG: %s | %d B | sha256 %s | %d x %d px | no px of a still changed: the marks and words stand in the margins" % (OUT, len(raw), hashlib.sha256(raw).hexdigest(), W_, H_))
print("== root free at the end: %d MB | this process's peak: %d MB | %.1f s" % (shutil.disk_usage("/").free // (1024 * 1024), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t0))
