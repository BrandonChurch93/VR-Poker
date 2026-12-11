"""lip11_read.py <rough|film> -- the FIRST STEP of the scratch trial "lip 11" (lip11_bars.txt, pushed before this tool existed): a READ BY
FILES of the placed pair at the kept seat still's own pose. No make, no draw, no test; it writes nothing; it has no bar and gives NO
number of line 11 (that is upper_lip_red_row.py's alone). One tier a run, through the guard, nothing beside it, not under 1,640 MB of root.
THE RULE, written before any number of this read exists:
 the raster, the kinds and the UNLIT DRAWN COLOUR of all that shows of the head over the seat's 28 columns x 624..651, rows y 340..400, are
   made by seat_kinds_read.py's own lines (its file /tmp/vh/u1/seat_kinds_read.py, from its imports to its first print, run as they stand;
   its blob is printed); the unlit colour is not rounded to 8 bit.
 the reader's recipe is lips_rest_outline.py's, laid by this tool's own lines: the line's row = the row of y 363..369 with the least mean
   Lum of the LIT still over x 637..647; in each column the line's px = the px of least Lum of the LIT still within 2 rows of it (the upper
   at a tie); skin = the mean q of the rows 14, 13 and 12 over the line's ROW; peak = the greatest q of the px 2 to 8 rows over the line's
   PX; no upper lip read where peak less skin is under 2.0; else the height = 1 + the px from 2 over outward while q is at or over skin +
   half of (peak less skin). q = 100 (R - G) / (R + G + B).
 CONTROL: the recipe laid on the LIT still must give, column for column, the "UPPER LIP px" that lips_rest_outline.py itself prints for the
   same still (run inside this tool, as upper_lip_red_row.py runs it: <still> <tier> 624 363 369), and the same line's row. If not: STOP.
 PART 1: the same recipe with the line's row and px kept from the lit still and the q taken from the UNLIT colour: per column skin, peak,
   peak less skin, height; the columns at 2.0 or over; the middle, least, greatest. Beside it the lit numbers.
 PART 2: where the reader's rows lie on the head: the rest shape's place of what shows in a px (the mean over the px's samples of the
   triangle's three rest points by the sample's weights), y and z, less the same at the column's line px, times the head's scale, in mm:
   for the skin rows (the mean of the three) and for the px 2 and 8 over the line's px. And the skin's point of greatest rest z.
 PART 3: for each k of 1 to 14 rows over the line's px: the middle over the 11 middle columns of q there less the column's skin q, unlit
   and lit.
 THE FORECAST (lip11_bars.txt) is judged by this tool's last lines: (L1) unlit columns at 2.0 or over no more than 4 of 28 and the middle
   of peak less skin within -2.5 .. 0.0; (L2) over the 11 middle columns the middle of the skin rows' mm over the line 20 or more, of the
   px 2 over 3 or more, of the px 8 over 18 or less; (L3) no k of 2 to 8 in PART 3 with an unlit middle of 2.0 or more.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_read.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; RD = "/tmp/vh/seam/lips_rest_outline.py"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_read"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; pose = G["pose"]; glb = G["glb"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; QA = G["QA"]; QU = G["QU"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
print("the files: %s blob %s | %s blob %s | /tmp/vh/seam/shade_sum.py blob %s | the head %s blob %s, %d B | the still %s sha256 %s | the pose %s blob %s"
      % (SK, gb(SK), RD, gb(RD), gb("/tmp/vh/seam/shade_sum.py"), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest(), pose, gb(pose)))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= G["YB_"] and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
Y1 = []
for x in range(XA, XB + 1): cc = list(range(row - 2, row + 3)); Y1.append(cc[int(np.argmin([L[y, x] for y in cc]))])
def recipe(q):
    out = []
    for i, x in enumerate(range(XA, XB + 1)):
        y1 = Y1[i]; skin = float(np.mean([q(y, x) for y in range(ya, ya + 3)])); ys = [y1 - k for k in range(2, 9) if ya <= y1 - k <= yb]; qs = [float(q(y, x)) for y in ys]
        peak = max(qs); thr = skin + (peak - skin) / 2; hg = 0
        if peak - skin >= 2.0:
            hg = 1; k = 2
            while ya <= y1 - k <= yb and q(y1 - k, x) >= thr: hg += 1; k += 1
        out.append((skin, peak, peak - skin, hg, y1 - ys[int(np.argmax(qs))]))
    return out
qlit = lambda y, x: QA[y, x]; qun = lambda y, x: QU[y - YA, x - XA]
LIT = recipe(qlit); UN = recipe(qun)
buf = io.StringIO(); old = sys.argv; sys.argv = [RD, still, tier, "624", "363", "369"]
with contextlib.redirect_stdout(buf): exec(compile(open(RD).read(), RD, "exec"), {"__name__": "__main__"})
sys.argv = old; rdl = buf.getvalue().splitlines(); theirs = [int(v) for v in [l for l in rdl if "UPPER LIP px" in l][0].split("UPPER LIP px")[1].split()][:28]
trow = int([l for l in rdl if "the line's row is y" in l][0].split("the line's row is y")[1].split(";")[0]); mine = [r[3] for r in LIT]
ok = mine == theirs and trow == row
print("CONTROL: the reader of record on the same still: the line's row y %d (this tool's %d); its UPPER LIP px over the 28 columns %s; this tool's recipe on the lit still %s: %s"
      % (trow, row, theirs, mine, "THE SAME, column for column" if ok else "NOT THE SAME"))
if not ok: print("STOPPED: the control fails; no number of this read is printed."); sys.exit(5)
med = lambda v: float(np.median(v)); fm = lambda v, f: " ".join(format(a, f) for a in v)
def summ(nm, R):
    d = [r[2] for r in R]; hg = np.array([r[3] for r in R])
    print("   %s: peak less skin: middle %.2f, least %.2f, greatest %.2f; columns at 2.0 or over: %d of 28 | by the recipe: columns with no upper lip read %d of 28, the middle height %.1f; of the 11 middle columns %d with none, their middle height %.1f"
          % (nm, med(d), min(d), max(d), sum(1 for v in d if v >= 2.0), int((hg == 0).sum()), med(hg), int((hg[13:24] == 0).sum()), med(hg[13:24])))
print("######## PART 1 (%s): the 28 columns x %d..%d; the line's row y %d; the reader's skin rows y %d..%d" % (tier, XA, XB, row, ya, ya + 2))
print("   column x          " + fm(range(XA, XB + 1), "6d")); print("   the line's px y   " + fm(Y1, "6d"))
for nm, R in (("LIT  ", LIT), ("UNLIT", UN)):
    print("   %s skin q       " % nm + fm([r[0] for r in R], "6.1f")); print("   %s peak q       " % nm + fm([r[1] for r in R], "6.1f")); print("   %s peak - skin  " % nm + fm([r[2] for r in R], "6.1f"))
    print("   %s peak's row, px over the line's px " % nm + fm([r[4] for r in R], "3d")); print("   %s height by the recipe (px; no number of line 11) " % nm + fm([r[3] for r in R], "2d"))
summ("LIT, as the still stands", LIT); summ("UNLIT, the head's own drawn colour (no number of line 11)", UN)
g = ns["g"]; R0 = np.asarray(g["head"]["P"], float); Mw = ns["Mw"]; sc = float(np.linalg.norm(Mw[:3, 0])); a = G["a"]; b = G["b"]; c = G["c"]; wa = G["wa"]; wb = G["wb"]; wc = G["wc"]; ws = G["ws"]; h = G["h"]; w = G["w"]
assert int(max(a[head].max(), b[head].max(), c[head].max())) < len(R0)
Rr = np.where(head[..., None], (wa[..., None] * R0[a] + wb[..., None] * R0[b] + wc[..., None] * R0[c]) / ws[..., None], 0.0)
RP = Rr.reshape(h, S, w, S, 3).sum((1, 3)) / np.maximum(cnt, 1)[..., None]
def mmof(y, i, ax): return (RP[y - YA, i, ax] - RP[Y1[i] - YA, i, ax]) * sc * 1000.0
sy = [float(np.mean([mmof(y, i, 1) for y in range(ya, ya + 3)])) for i in range(28)]; sz = [float(np.mean([mmof(y, i, 2) for y in range(ya, ya + 3)])) for i in range(28)]
p2y = [mmof(Y1[i] - 2, i, 1) for i in range(28)]; p8y = [mmof(Y1[i] - 8, i, 1) for i in range(28)]; p2z = [mmof(Y1[i] - 2, i, 2) for i in range(28)]; p8z = [mmof(Y1[i] - 8, i, 2) for i in range(28)]
print("######## PART 2 (%s): the rest shape's place of what shows, less the same at the column's line px, in mm (the head's scale %.4f; y up, z as the file has it)" % (tier, sc))
for nm, v in (("the skin rows, y", sy), ("the skin rows, z", sz), ("the px 2 over, y", p2y), ("the px 2 over, z", p2z), ("the px 8 over, y", p8y), ("the px 8 over, z", p8z)):
    print("   %s " % nm + fm(v, "6.1f") + " | the 28: least %.1f, middle %.1f, greatest %.1f | the 11 middle: least %.1f, middle %.1f, greatest %.1f" % (min(v), med(v), max(v), min(v[13:24]), med(v[13:24]), max(v[13:24])))
part = ns["part"]; num = ns["num"]; sk = np.where(part == num["skin"])[0]; tip = int(sk[int(np.argmax(R0[sk, 2]))]); lm = np.array([RP[Y1[i] - YA, i] for i in range(13, 24)]); lmy = med(lm[:, 1]); lmz = med(lm[:, 2])
bh = R0[ns["behind"]].mean(0)
print("   the line px of the 11 middle columns, the rest shape's place by the middle: y %.4f, z %.4f | the mean rest place of the skin behind the lips: %.4f %.4f %.4f | the skin's point of greatest rest z: point %d at %.4f %.4f %.4f = %.1f mm over that line and %.1f mm before it; the skin's rest z runs %.4f to %.4f"
      % (lmy, lmz, bh[0], bh[1], bh[2], tip, R0[tip, 0], R0[tip, 1], R0[tip, 2], (R0[tip, 1] - lmy) * sc * 1000, (R0[tip, 2] - lmz) * sc * 1000, R0[sk, 2].min(), R0[sk, 2].max()))
print("######## PART 3 (%s): k rows over the line's px: the middle over the 11 middle columns of q there less the column's skin q" % tier)
l3 = True
for k in range(1, 15):
    du = med([qun(Y1[i] - k, XA + i) - UN[i][0] for i in range(13, 24)]); dl = med([qlit(Y1[i] - k, XA + i) - LIT[i][0] for i in range(13, 24)])
    if 2 <= k <= 8 and du >= 2.0: l3 = False
    print("   k %2d: unlit %+6.2f | lit %+6.2f" % (k, du, dl))
du_ = [r[2] for r in UN]; n2 = sum(1 for v in du_ if v >= 2.0); l1 = n2 <= 4 and -2.5 <= med(du_) <= 0.0; l2 = med(sy[13:24]) >= 20.0 and med(p2y[13:24]) >= 3.0 and med(p8y[13:24]) <= 18.0
print("THE FORECAST AGAINST THE READ (%s): (L1) unlit columns at 2.0 or over %d of 28, the middle %.2f: %s | (L2) the 11 middle columns, the middle mm over the line: skin rows %.1f, 2 over %.1f, 8 over %.1f: %s | (L3): %s"
      % (tier, n2, med(du_), "HELD" if l1 else "FELL", med(sy[13:24]), med(p2y[13:24]), med(p8y[13:24]), "HELD" if l2 else "FELL", "HELD" if l3 else "FELL"))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
