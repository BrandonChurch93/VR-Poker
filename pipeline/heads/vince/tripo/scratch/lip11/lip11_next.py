"""lip11_next.py <rough|film> -- the ONE NEXT READ of lip11_next_words.txt (pushed at fe6a223b before this tool existed; ordered by the
lead's B6407 (1), "as written"): a READ BY FILES of the placed pair at the kept seat still's own pose. No paint, no head file, no draw, no
test; it writes nothing; it has no bar and gives NO number of line 11 or of line 12 (those are their readers' alone, on a drawn still). One
tier a run, through the guard, nothing beside it, not under 1,640 MB of root.
HOW, written before any number of it exists:
 the raster, the kinds, the texel lookup and the unlit drawn colour are seat_kinds_read.py's own lines, run as they stand (as lip11_read.py
   runs them). SET A = the px 2, 3, 4 rows over each column's line px, the 28 columns x 624..651; its corner points = the points of the
   triangles under its samples (lip11_cost.py's lines; 88 film, 32 rough, each holding 255 255 255 by lip11_paper's print: if the count is
   another, STOP).
 THE FACTORS are lip11_paper.py's, found again by its own lines (halving on the linear green and blue of set A's middle unlit colour until
   q stands 2.0, 4.0, 6.0 over q now); to 4 places they must read 0.8903, 0.7935 (film) / 0.7936 (rough), 0.7080: if not, STOP. Each is
   laid UNROUNDED (a byte would hold 255 f rounded: said, not laid).
 THE RECKONED UNLIT COLOUR at a factor f: seat_kinds_read.py's own expression for the point colour and the unlit colour of a sample, with
   the green and blue of set A's corner points times f and the red kept; the px's mean and the 8 bit scale as there. Not rounded.
 (i)  UNLIT: lip11_read.py's PART 1 recipe (the line's row and each column's line px kept from the LIT still as it stands; skin = the mean q
      of the rows 14, 13, 12 over the line's ROW; peak = the greatest q of the px 2 to 8 over the line's PX; height as the reader's) on
      the reckoned unlit q. Printed: peak less skin per column; the columns at 2.0 or over of 28 and of the 11 middle; the heights.
 (ii) LIT, A RECKONING: inside the box x 624..651, y 340..400 each px of the kept seat still times (its reckoned unlit colour over its
      unlit colour now), channel by channel, rounded to the 8 bit a still holds; px outside the box stay as the still has them (the 28
      columns and their 28 rows lie wholly inside). It is laid as if the page's light were one multiplier a px on the base colour; whether
      it is so is NOT read. On that reckoned still lips_rest_outline.py's whole recipe by this tool's own lines, the line's row and each
      column's line px found ANEW: the columns of 28 with no upper lip, the middle height (all 28, as U2 counts), the middle height where
      an upper lip is read, the 11 middle columns with none and their middle height, the lower lip's middle and greatest over the 28 (as U4
      counts); and line 12's share by lip11_paper.py's lines (1 - line / the mean of the px 2 over and 2 under, the middle of the 11
      middle columns) on the same reckoned px, the line's px as found anew. Beside: how many columns' line px moved, and how many px of
      the box changed by a level or more, in set A and beyond it.
 CONTROL, printed first, at f = 1: the reckoned unlit colour is the unlit colour now, value for value; this tool's recipe on the still
   gives, column for column, the UPPER LIP px and the LOWER LIP px that lips_rest_outline.py itself prints (run inside this tool: <still>
   <tier> 624 363 369) and its line's row; unlit 0 of 28 at 2.0 or over; lit 25 of 28 with none; line 12's share 0.4344 film, 0.4672
   rough to 4 places. If any is not so: STOP, no number is printed.
 THE FORECAST N1 to N6 (lip11_next_words.txt) is judged by the last lines. N1, N3 and N6 are said of film alone; N2 is judged by the two
   prints together and not by this tool. N4 is judged at each of the three factors over the columns of 28 where an upper lip is read; a
   factor with no such column is said so and is not counted for or against; if no factor has one, N4 is NOT JUDGED. N6 = the lower lip's
   middle and greatest over the 28 columns, each the same as at f = 1, at every factor.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_next.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; RD = "/tmp/vh/seam/lips_rest_outline.py"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_next"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; pose = G["pose"]; glb = G["glb"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; YB = G["YB_"]; S = G["S"]; A = G["A"]; U = G["U"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; sub = G["sub"]; T = G["T"]; C = G["C"]; tex = G["tex"]; lin = G["lin"]; enc = G["enc"]; a = G["a"]; b = G["b"]; c = G["c"]; wa = G["wa"]; wb = G["wb"]; wc = G["wc"]; ws = G["ws"]; h = G["h"]; w = G["w"]; dv = G["dv"]; has = G["has"]
Craw = np.asarray(ns["Craw"]); n = len(Craw); assert w == 28 and h == YB - YA + 1 and A.shape == (720, 1280, 3) and U.shape == (h, w, 3)
print("the files: %s blob %s | %s blob %s | /tmp/vh/seam/shade_sum.py blob %s | the head %s blob %s, %d B | the still %s sha256 %s | the pose %s blob %s"
      % (SK, gb(SK), RD, gb(RD), gb("/tmp/vh/seam/shade_sum.py"), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest(), pose, gb(pose)))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); med = lambda v: float(np.median(v)); fm = lambda v, f: " ".join(format(x_, f) for x_ in v)
def reader(A_):
    L_ = 0.2126 * A_[:, :, 0] + 0.7152 * A_[:, :, 1] + 0.0722 * A_[:, :, 2]; S_ = A_.sum(2); Q_ = np.where(S_ > 0, 100 * (A_[:, :, 0] - A_[:, :, 1]) / np.maximum(S_, 1), 0)
    row_ = rows[int(np.argmin([L_[y, mid].mean() for y in rows]))]; ya_, yb_ = row_ - 14, row_ + 13; assert ya_ >= YA and yb_ <= YB
    up = []; lo = []; y1s = []; dif = []
    for x in range(XA, XB + 1):
        cc = list(range(row_ - 2, row_ + 3)); y1 = cc[int(np.argmin([L_[y, x] for y in cc]))]; y1s.append(y1)
        for sgn, skinrows in ((-1, range(ya_, ya_ + 3)), (1, range(yb_ - 2, yb_ + 1))):
            skin = float(np.mean([Q_[y, x] for y in skinrows])); ys = [y1 + sgn * k for k in range(2, 9) if ya_ <= y1 + sgn * k <= yb_]
            peak = max(Q_[y, x] for y in ys); thr = skin + (peak - skin) / 2; hg = 0
            if peak - skin >= 2.0:
                hg = 1; k = 2
                while ya_ <= y1 + sgn * k <= yb_ and Q_[y1 + sgn * k, x] >= thr: hg += 1; k += 1
            if sgn < 0: up.append(hg); dif.append(float(peak - skin))
            else: lo.append(hg)
    ln = np.array([L_[y1s[i], XA + i] for i in range(13, 24)]); ov = np.array([L_[y1s[i] - 2, XA + i] for i in range(13, 24)]); un_ = np.array([L_[y1s[i] + 2, XA + i] for i in range(13, 24)])
    return row_, y1s, np.array(up), np.array(lo), dif, med(1 - ln / ((ov + un_) / 2))
row, Y1, UP0, LO0, DIF0, SH0 = reader(A); ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= YB and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
def unlit(Ux):
    s_ = Ux.sum(-1); QUx = np.where(s_ > 0, 100 * (Ux[..., 0] - Ux[..., 1]) / np.maximum(s_, 1e-9), 0); out = []
    for i in range(28):
        y1 = Y1[i]; skin = float(np.mean([QUx[y - YA, i] for y in range(ya, ya + 3)])); ys = [y1 - k for k in range(2, 9) if ya <= y1 - k <= yb]; qs = [float(QUx[y - YA, i]) for y in ys]
        peak = max(qs); thr = skin + (peak - skin) / 2; hg = 0
        if peak - skin >= 2.0:
            hg = 1; k = 2
            while ya <= y1 - k <= yb and QUx[y1 - k - YA, i] >= thr: hg += 1; k += 1
        out.append((peak - skin, hg))
    return out
m = np.zeros(K.shape, bool); pxA = []
for i in range(28):
    for k in (2, 3, 4): y = Y1[i] - k - YA; m[y * S:(y + 1) * S, i * S:(i + 1) * S] = True; pxA.append((y, i))
mh = m & head; trisA = np.unique(sub[mh]); ptsA = np.unique(T[trisA].ravel()); ptsA = ptsA[ptsA < n]; n255 = int((Craw[ptsA] == 255).all(1).sum()); want = 88 if tier == "film" else 32
inA = np.zeros((h, w), bool)
for y, i in pxA: inA[y, i] = True
print("######## (%s) SET A: %d px, %d triangles under its samples, %d corner points, of them %d hold 255 255 255 (the words: %d) | the line's row y %d; the reader's skin rows y %d..%d" % (tier, len(pxA), len(trisA), len(ptsA), n255, want, row, ya, ya + 2))
if len(ptsA) != want or n255 != want or int(ptsA.max()) >= len(C): print("STOPPED: set A's corner points are not as the words have them; no number of this read is printed."); sys.exit(5)
def reck(f):
    Cx = np.array(C, float); Cx[ptsA, 1] = Cx[ptsA, 1] * f; Cx[ptsA, 2] = Cx[ptsA, 2] * f
    pcx = (wa[..., None] * Cx[a] + wb[..., None] * Cx[b] + wc[..., None] * Cx[c]) / ws[..., None]; pcx = np.where(head[..., None], pcx, 0.0); unx = np.where(head[..., None], lin(tex) * pcx, 0.0)
    return np.where(has, enc(unx.reshape(h, S, w, S, 3).sum((1, 3)) / dv), 0.0)
def litof(Ux):
    Ax = A.copy(); box = A[YA:YB + 1, XA:XB + 1]; ok = has & (U > 0); ratio = np.where(ok, Ux / np.maximum(U, 1e-9), 1.0); Ax[YA:YB + 1, XA:XB + 1] = np.rint(box * ratio); return Ax
mA = np.median(np.array([U[y, i] for y, i in pxA]), 0); qof1 = lambda V: 100.0 * (V[0] - V[1]) / max(V[0] + V[1] + V[2], 1e-9); q0 = qof1(mA)
def laid(f): l_ = lin(np.array(mA, float)); return enc(np.array([l_[0], l_[1] * f, l_[2] * f]))
FS = []
for d in (2.0, 4.0, 6.0):
    lo_, hi_ = 0.0, 1.0
    for _ in range(60):
        f = (lo_ + hi_) / 2
        if qof1(laid(f)) > q0 + d: lo_ = f
        else: hi_ = f
    FS.append(f)
wantf = (0.8903, 0.7935 if tier == "film" else 0.7936, 0.7080); okf = all(round(FS[i], 4) == wantf[i] for i in range(3))
print("######## (%s) THE FACTORS found again by lip11_paper.py's lines: %s (the words: %s): %s | a byte would hold %s" % (tier, fm(FS, ".4f"), fm(wantf, ".4f"), "THE SAME to 4 places" if okf else "NOT THE SAME", fm([int(round(255 * f)) for f in FS], "d")))
if not okf: print("STOPPED: the factors are not the words'; no number of this read is printed."); sys.exit(5)
buf = io.StringIO(); old = sys.argv; sys.argv = [RD, still, tier, "624", "363", "369"]
with contextlib.redirect_stdout(buf): exec(compile(open(RD).read(), RD, "exec"), {"__name__": "__main__"})
sys.argv = old; rdl = buf.getvalue().splitlines(); tu = [int(v) for v in [l for l in rdl if "UPPER LIP px" in l][0].split("UPPER LIP px")[1].split()][:28]; tl = [int(v) for v in [l for l in rdl if "LOWER LIP px" in l][0].split("LOWER LIP px")[1].split()][:28]
trow = int([l for l in rdl if "the line's row is y" in l][0].split("the line's row is y")[1].split(";")[0])
U1_ = reck(1.0); same = bool((U1_ == U).all()); UN0 = unlit(U1_); A1 = litof(U1_); r1 = reader(A1); wsh = 0.4344 if tier == "film" else 0.4672
c1 = same; c2 = UP0.tolist() == tu and LO0.tolist() == tl and trow == row; c3 = r1[2].tolist() == tu and r1[3].tolist() == tl and r1[0] == row and r1[1] == Y1; c4 = sum(1 for v in UN0 if v[0] >= 2.0) == 0; c5 = int((UP0 == 0).sum()) == 25; c6 = round(SH0, 4) == wsh
print("######## (%s) CONTROL at f = 1: the reckoned unlit colour is the unlit colour now, value for value: %s | this tool's recipe on the still against lips_rest_outline.py's own print (line's row y %d against %d; UPPER LIP px %s against %s; LOWER LIP px %s against %s): %s | the same through the reckoning's own lines at f = 1: %s | unlit columns at 2.0 or over %d of 28 (the words: 0): %s | lit columns with none %d of 28 (the words: 25): %s | line 12's share %.4f (the words: %.4f): %s"
      % (tier, "YES" if c1 else "NO", row, trow, UP0.tolist(), tu, LO0.tolist(), tl, "THE SAME, column for column" if c2 else "NOT THE SAME", "THE SAME" if c3 else "NOT THE SAME", sum(1 for v in UN0 if v[0] >= 2.0), "AS THE WORDS" if c4 else "NOT AS THE WORDS", int((UP0 == 0).sum()), "AS THE WORDS" if c5 else "NOT AS THE WORDS", SH0, wsh, "AS THE WORDS" if c6 else "NOT AS THE WORDS"))
if not (c1 and c2 and c3 and c4 and c5 and c6): print("STOPPED: the control fails; no number of this read is printed."); sys.exit(5)
RES = {}
for nm, f in (("f = 1, AS IT STANDS", 1.0), ("q + 2.0", FS[0]), ("q + 4.0", FS[1]), ("q + 6.0", FS[2])):
    Ux = reck(f); UNx = unlit(Ux); du = [v[0] for v in UNx]; hu = np.array([v[1] for v in UNx]); Ax = litof(Ux); rw, y1s, up, lo, dif, shr = reader(Ax)
    ch = (np.abs(Ax[YA:YB + 1, XA:XB + 1] - A[YA:YB + 1, XA:XB + 1]).max(2) >= 1); mvd = sum(1 for i in range(28) if y1s[i] != Y1[i]); rd = up[up > 0]
    print("######## (%s) %s (f %.4f)" % (tier, nm, f))
    print("   (i) UNLIT, peak less skin per column: " + fm(du, "5.1f") + " | middle %.2f, least %.2f, greatest %.2f | columns at 2.0 or over: %d of 28; of the 11 middle: %d" % (med(du), min(du), max(du), sum(1 for v in du if v >= 2.0), sum(1 for v in du[13:24] if v >= 2.0)))
    print("       UNLIT, height by the recipe per column (px; no number of line 11): " + fm(hu, "d") + " | columns with none %d of 28, the middle height %.1f; of the 11 middle %d with none, their middle height %.1f" % (int((hu == 0).sum()), med(hu), int((hu[13:24] == 0).sum()), med(hu[13:24])))
    print("   (ii) LIT RECKONING: the line's row y %d (now %d); columns whose line px moved: %d of 28; px of the box that changed by a level or more: %d, of them in set A %d and beyond set A %d (their rows y %s)"
          % (rw, row, mvd, int(ch.sum()), int((ch & inA).sum()), int((ch & ~inA).sum()), ("%d..%d" % (np.nonzero(ch & ~inA)[0].min() + YA, np.nonzero(ch & ~inA)[0].max() + YA)) if (ch & ~inA).any() else "none"))
    print("       peak less skin per column: " + fm(dif, "5.1f") + " | middle %.2f" % med(dif))
    print("       UPPER LIP px per column (no number of line 11): " + fm(up, "d") + " | columns with none %d of 28; the middle height over the 28 %.1f; where an upper lip is read (%d columns) the middle height %s | of the 11 middle: %d with none, their middle height %.1f"
          % (int((up == 0).sum()), med(up), len(rd), ("%.1f" % med(rd)) if len(rd) else "none read", int((up[13:24] == 0).sum()), med(up[13:24])))
    print("       LOWER LIP px per column: " + fm(lo, "d") + " | over the 28: middle %.1f, greatest %d" % (med(lo), int(lo.max())))
    print("       line 12's share by lip11_paper's lines on the same px (no number of line 12): %.4f (now %.4f; less by %.4f)" % (shr, SH0, SH0 - shr))
    RES[nm] = (sum(1 for v in du if v >= 2.0), int((up == 0).sum()), int((up[13:24] == 0).sum()), (med(rd) if len(rd) else None), shr, med(lo), int(lo.max()))
H_ = lambda v: "HELD" if v else "FELL"; R0 = RES["f = 1, AS IT STANDS"]; R2 = RES["q + 2.0"]; R4 = RES["q + 4.0"]; R6 = RES["q + 6.0"]; film = tier == "film"
n1 = H_(R2[0] <= 6 and R4[0] >= 24 and R6[0] == 28) if film else "said of film alone"
n3 = H_(R2[1] > 4 and R4[1] > 4 and 3 <= R6[1] <= 6 and R2[2] > 2 and R4[2] > 2 and R6[2] > 2) if film else "said of film alone"
hs = [r[3] for r in (R2, R4, R6) if r[3] is not None]; n4 = H_(all(3 <= v <= 5 for v in hs)) if hs else "NOT JUDGED (no column with an upper lip read at any of the three factors)"
n5 = H_(R2[4] < R0[4] and R4[4] < R0[4] and R6[4] < R0[4] and 0.010 <= R0[4] - R6[4] <= 0.040)
n6 = H_(all((r[5], r[6]) == (R0[5], R0[6]) for r in (R2, R4, R6))) if film else "said of film alone"
print("THE FORECAST AGAINST THE READ (%s), the three factors q + 2.0, 4.0, 6.0 in that order:" % tier)
print("   (N1) unlit columns at 2.0 or over of 28: %d, %d, %d (forecast: no more than 6; 24 or more; 28): %s" % (R2[0], R4[0], R6[0], n1))
print("   (N2) unlit columns at 2.0 or over at q + 4.0: %d on %s (forecast: rough fewer than film): by the two prints together" % (R4[0], tier))
print("   (N3) lit reckoning, columns with no upper lip of 28: %d, %d, %d (forecast: more than 4; more than 4; 3 to 6); of the 11 middle with none: %d, %d, %d (forecast: more than 2 at each): %s" % (R2[1], R4[1], R6[1], R2[2], R4[2], R6[2], n3))
print("   (N4) lit reckoning, the middle height where an upper lip is read: %s (forecast: 3 to 5 px): %s" % (", ".join("none read" if r[3] is None else "%.1f" % r[3] for r in (R2, R4, R6)), n4))
print("   (N5) lit reckoning, line 12's share: %.4f, %.4f, %.4f against %.4f now; at q + 6.0 lower by %.4f (forecast: lower at every factor; at q + 6.0 by 0.010 to 0.040): %s" % (R2[4], R4[4], R6[4], R0[4], R0[4] - R6[4], n5))
print("   (N6) lit reckoning, the lower lip's middle and greatest over the 28: %s against %.1f and %d now (forecast: as now at every factor): %s" % ("; ".join("%.1f and %d" % (r[5], r[6]) for r in (R2, R4, R6)), R0[5], R0[6], n6))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
