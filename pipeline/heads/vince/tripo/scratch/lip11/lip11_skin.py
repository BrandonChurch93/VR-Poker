"""lip11_skin.py <rough|film> -- the READ of lip11_skin_words.txt (pushed at 728ef010 before this tool existed; ordered by the lead's
B6427 (2)): lip11_next.py's own lines (ebe0d9b7), copied, with ONE sentence of the recipe laid differently IN THIS TOOL'S OWN COPY: the
skin's redness OVER the lips in a column = the mean q of the rows 11, 10 and 9 over the line's ROW, in place of the rows 14, 13 and 12 (the
3 top rows of the 28). A READ BY FILES of the placed pair at the kept seat still's own pose. No paint, no head file, no draw, no test; it
writes nothing; lips_rest_outline.py and upper_lip_red_row.py are opened for reading alone; it has no bar and gives NO number of line 11.
One tier a run, through the guard, nothing beside it, not under 1,640 MB of root.
HOW, written before any number of it exists:
 everything is lip11_next.py's (the raster, set A and its corner points, the factors found again, the reckoned unlit colour, the lit
   reckoning inside the box x 624..651, y 340..400 rounded to 8 bit, the line's row and px found anew on each reckoned still), but the
   recipe takes a word "top": the skin rows over the lips are the rows top, top - 1, top - 2 over the line's ROW. top = 14 is the reader's
   sentence as it stands; top = 11 is the rows 11, 10, 9. Nothing else moves: the 28 rows stay the line's row - 14 .. + 13; the peak is
   the greatest q of the px 2 to 8 over the line's PX; the height walks outward to the top of the 28 rows; under the lips the 3 bottom rows.
 CONTROL, printed first: with top = 14, lit: the columns with no upper lip of 28 at f = 1 and at q + 2.0, 4.0, 6.0 are film 25, 21, 14, 8;
   rough 25, 21, 12, 6; of the 11 middle film 11, 11, 10, 8; rough 11, 10, 9, 6 (lip11_next.py's own print); and at f = 1 the UPPER LIP px
   and LOWER LIP px are lips_rest_outline.py's own, column for column, with its line's row (run inside this tool: <still> <tier> 624 363
   369); the factors to 4 places are 0.8903, 0.7935 (film) / 0.7936 (rough), 0.7080. If any is not so: STOP, no number is printed.
 PRINTED for f = 1 (the still as it stands) and the three reckonings, with top = 11 and beside it top = 14: lit: peak less skin per column,
   the UPPER LIP px per column, the columns with none of 28, the middle height over the 28, the middle height where one is read, of the 11
   middle columns those with none and their middle height, the lower lip's middle and greatest over the 28; unlit: the columns at 2.0 or
   over of 28 and of the 11 middle. And in how many of the 28 columns the peak's rows (2 to 8 over the line's px) reach into the rows 9 to
   11 over the line's row (so where the line's px lies 1 or 2 rows over the line's row).
 THE FORECAST M1 to M6 (lip11_skin_words.txt) is judged by the last lines: M1 to M4 are said of film alone, M5 of rough alone; M2 = at
   f = 1, lit, the middle over the 11 middle columns of (peak less skin with top 11) less (the same with top 14); M6 = the lower lip's
   middle and greatest with top = 11 at f = 1 and the three factors: film 1.5 and 9; 1.0 and 9; 1.0 and 9; 1.5 and 9; rough 1.0 and 10
   at each (lip11_next.py's own print).
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_skin.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; RD = "/tmp/vh/seam/lips_rest_outline.py"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_skin"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; pose = G["pose"]; glb = G["glb"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; YB = G["YB_"]; S = G["S"]; A = G["A"]; U = G["U"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; sub = G["sub"]; T = G["T"]; C = G["C"]; tex = G["tex"]; lin = G["lin"]; enc = G["enc"]; a = G["a"]; b = G["b"]; c = G["c"]; wa = G["wa"]; wb = G["wb"]; wc = G["wc"]; ws = G["ws"]; h = G["h"]; w = G["w"]; dv = G["dv"]; has = G["has"]
Craw = np.asarray(ns["Craw"]); n = len(Craw); assert w == 28 and h == YB - YA + 1 and A.shape == (720, 1280, 3) and U.shape == (h, w, 3)
print("the files: %s blob %s | %s blob %s | /tmp/vh/seam/shade_sum.py blob %s | the head %s blob %s, %d B | the still %s sha256 %s | the pose %s blob %s"
      % (SK, gb(SK), RD, gb(RD), gb("/tmp/vh/seam/shade_sum.py"), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest(), pose, gb(pose)))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); med = lambda v: float(np.median(v)); fm = lambda v, f: " ".join(format(x_, f) for x_ in v)
def reader(A_, top):
    L_ = 0.2126 * A_[:, :, 0] + 0.7152 * A_[:, :, 1] + 0.0722 * A_[:, :, 2]; S_ = A_.sum(2); Q_ = np.where(S_ > 0, 100 * (A_[:, :, 0] - A_[:, :, 1]) / np.maximum(S_, 1), 0)
    row_ = rows[int(np.argmin([L_[y, mid].mean() for y in rows]))]; ya_, yb_ = row_ - 14, row_ + 13; assert ya_ >= YA and yb_ <= YB
    up = []; lo = []; y1s = []; dif = []
    for x in range(XA, XB + 1):
        cc = list(range(row_ - 2, row_ + 3)); y1 = cc[int(np.argmin([L_[y, x] for y in cc]))]; y1s.append(y1)
        for sgn, skinrows in ((-1, range(row_ - top, row_ - top + 3)), (1, range(yb_ - 2, yb_ + 1))):
            skin = float(np.mean([Q_[y, x] for y in skinrows])); ys = [y1 + sgn * k for k in range(2, 9) if ya_ <= y1 + sgn * k <= yb_]
            peak = max(Q_[y, x] for y in ys); thr = skin + (peak - skin) / 2; hg = 0
            if peak - skin >= 2.0:
                hg = 1; k = 2
                while ya_ <= y1 + sgn * k <= yb_ and Q_[y1 + sgn * k, x] >= thr: hg += 1; k += 1
            if sgn < 0: up.append(hg); dif.append(float(peak - skin))
            else: lo.append(hg)
    return row_, y1s, np.array(up), np.array(lo), dif
row, Y1, UP0, LO0, DIF0 = reader(A, 14); ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= YB and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
def unlit(Ux, top):
    s_ = Ux.sum(-1); QUx = np.where(s_ > 0, 100 * (Ux[..., 0] - Ux[..., 1]) / np.maximum(s_, 1e-9), 0); out = []
    for i in range(28):
        y1 = Y1[i]; skin = float(np.mean([QUx[y - YA, i] for y in range(row - top, row - top + 3)])); qs = [float(QUx[y1 - k - YA, i]) for k in range(2, 9) if ya <= y1 - k <= yb]
        out.append(max(qs) - skin)
    return out
m = np.zeros(K.shape, bool); pxA = []
for i in range(28):
    for k in (2, 3, 4): y = Y1[i] - k - YA; m[y * S:(y + 1) * S, i * S:(i + 1) * S] = True; pxA.append((y, i))
mh = m & head; trisA = np.unique(sub[mh]); ptsA = np.unique(T[trisA].ravel()); ptsA = ptsA[ptsA < n]; n255 = int((Craw[ptsA] == 255).all(1).sum()); want = 88 if tier == "film" else 32
print("######## (%s) SET A: %d px, %d triangles under its samples, %d corner points, of them %d hold 255 255 255 (the words: %d) | the line's row y %d; the skin rows over the lips: top 14: y %d..%d; top 11: y %d..%d" % (tier, len(pxA), len(trisA), len(ptsA), n255, want, row, row - 14, row - 12, row - 11, row - 9))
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
buf = io.StringIO(); old = sys.argv; sys.argv = [RD, still, tier, "624", "363", "369"]
with contextlib.redirect_stdout(buf): exec(compile(open(RD).read(), RD, "exec"), {"__name__": "__main__"})
sys.argv = old; rdl = buf.getvalue().splitlines(); tu = [int(v) for v in [l for l in rdl if "UPPER LIP px" in l][0].split("UPPER LIP px")[1].split()][:28]; tl = [int(v) for v in [l for l in rdl if "LOWER LIP px" in l][0].split("LOWER LIP px")[1].split()][:28]
trow = int([l for l in rdl if "the line's row is y" in l][0].split("the line's row is y")[1].split(";")[0])
NAMES_ = ("f = 1, THE STILL AS IT STANDS", "q + 2.0", "q + 4.0", "q + 6.0"); FF = (1.0, FS[0], FS[1], FS[2]); R = {}
for nm, f in zip(NAMES_, FF):
    Ux = reck(f); Ax = litof(Ux); R[nm] = (f, reader(Ax, 14), reader(Ax, 11), unlit(Ux, 14), unlit(Ux, 11))
w28 = (25, 21, 14, 8) if tier == "film" else (25, 21, 12, 6); w11 = (11, 11, 10, 8) if tier == "film" else (11, 10, 9, 6)
g28 = tuple(int((R[nm][1][2] == 0).sum()) for nm in NAMES_); g11 = tuple(int((R[nm][1][2][13:24] == 0).sum()) for nm in NAMES_); r1 = R[NAMES_[0]][1]
c1 = g28 == w28 and g11 == w11; c2 = UP0.tolist() == tu and LO0.tolist() == tl and trow == row and r1[2].tolist() == tu and r1[3].tolist() == tl and r1[0] == row and r1[1] == Y1
print("######## (%s) CONTROL: the factors found again %s (the words: %s): %s | with top = 14, lit, the columns with no upper lip of 28 at f = 1 and the three factors: %s (lip11_next's print: %s); of the 11 middle: %s (%s): %s | at f = 1 the UPPER LIP px %s and LOWER LIP px %s against lips_rest_outline.py's own %s and %s, the line's row y %d against %d: %s"
      % (tier, fm(FS, ".4f"), fm(wantf, ".4f"), "THE SAME to 4 places" if okf else "NOT THE SAME", g28, w28, g11, w11, "THE SAME" if c1 else "NOT THE SAME", UP0.tolist(), LO0.tolist(), tu, tl, row, trow, "THE SAME, column for column" if c2 else "NOT THE SAME"))
if not (okf and c1 and c2): print("STOPPED: the control fails; no number of this read is printed."); sys.exit(5)
OUT = {}
for nm in NAMES_:
    f, r14, r11, u14, u11 = R[nm]; print("######## (%s) %s (f %.4f): the line's row y %d; columns of 28 whose peak's rows reach into the rows 9 to 11 over the line's row: %d" % (tier, nm, f, r11[0], sum(1 for y1 in r11[1] if y1 <= r11[0] - 1)))
    for top, r, u in ((11, r11, u11), (14, r14, u14)):
        up = r[2]; lo = r[3]; dif = r[4]; rd = up[up > 0]
        print("   top = %d (the skin rows %d, %d, %d over the line's row)%s" % (top, top, top - 1, top - 2, ", THE READER'S SENTENCE AS IT STANDS" if top == 14 else ", THE SENTENCE LAID DIFFERENTLY"))
        print("      LIT%s, peak less skin per column: " % ("" if f == 1.0 else " RECKONING") + fm(dif, "5.1f") + " | middle %.2f; of the 11 middle: middle %.2f, least %.2f" % (med(dif), med(dif[13:24]), min(dif[13:24])))
        print("      UPPER LIP px per column (no number of line 11): " + fm(up, "d") + " | columns with none %d of 28; the middle height over the 28 %.1f; where an upper lip is read (%d columns) the middle height %s | of the 11 middle: %d with none, their middle height %.1f"
              % (int((up == 0).sum()), med(up), len(rd), ("%.1f" % med(rd)) if len(rd) else "none read", int((up[13:24] == 0).sum()), med(up[13:24])))
        print("      LOWER LIP px per column: " + fm(lo, "d") + " | over the 28: middle %.1f, greatest %d" % (med(lo), int(lo.max())))
        print("      UNLIT, peak less skin per column: " + fm(u, "5.1f") + " | middle %.2f | columns at 2.0 or over: %d of 28; of the 11 middle: %d" % (med(u), sum(1 for v in u if v >= 2.0), sum(1 for v in u[13:24] if v >= 2.0)))
    OUT[nm] = (int((r11[2] == 0).sum()), int((r11[2][13:24] == 0).sum()), med(r11[2]), med(r11[2][13:24]), med(r11[3]), int(r11[3].max()), med([r11[4][i] - r14[4][i] for i in range(13, 24)]))
H_ = lambda v: "HELD" if v else "FELL"; film = tier == "film"; O0, O2, O4, O6 = (OUT[nm] for nm in NAMES_); wl = ((1.5, 9), (1.0, 9), (1.0, 9), (1.5, 9)) if film else ((1.0, 10),) * 4
print("THE READ IN ONE TABLE (%s), lit, top = 11, at f = 1 and q + 2.0, 4.0, 6.0 in that order (no number of line 11): columns with no upper lip of 28: %s | the middle height over the 28: %s | of the 11 middle with none: %s | their middle height: %s | the lower lip's middle and greatest: %s"
      % (tier, ", ".join("%d" % o[0] for o in (O0, O2, O4, O6)), ", ".join("%.1f" % o[2] for o in (O0, O2, O4, O6)), ", ".join("%d" % o[1] for o in (O0, O2, O4, O6)), ", ".join("%.1f" % o[3] for o in (O0, O2, O4, O6)), "; ".join("%.1f and %d" % (o[4], o[5]) for o in (O0, O2, O4, O6))))
print("THE FORECAST AGAINST THE READ (%s):" % tier)
print("   (M1) the still as it stands, columns with no upper lip %d of 28, of the 11 middle %d (forecast: 22 or more; 10 or more): %s" % (O0[0], O0[1], H_(O0[0] >= 22 and O0[1] >= 10) if film else "said of film alone"))
print("   (M2) the still as it stands, the 11 middle columns, the middle of peak less skin with top 11 less the same with top 14: %.2f (forecast: 2.0 to 3.7): %s" % (O0[6], H_(2.0 <= O0[6] <= 3.7) if film else "said of film alone"))
print("   (M3) q + 6.0, columns with no upper lip %d of 28, of the 11 middle %d (forecast: no more than 4; no more than 2): %s" % (O6[0], O6[1], H_(O6[0] <= 4 and O6[1] <= 2) if film else "said of film alone"))
print("   (M4) q + 4.0, columns with no upper lip %d of 28, of the 11 middle %d (forecast: 8 to 16; 5 to 9): %s" % (O4[0], O4[1], H_(8 <= O4[0] <= 16 and 5 <= O4[1] <= 9) if film else "said of film alone"))
print("   (M5) q + 6.0, columns with no upper lip %d of 28, of the 11 middle %d (forecast, rough: no more than 4; no more than 2): %s" % (O6[0], O6[1], "said of rough alone" if film else H_(O6[0] <= 4 and O6[1] <= 2)))
print("   (M6) the lower lip's middle and greatest: %s (forecast, lip11_next's print: %s): %s" % ("; ".join("%.1f and %d" % (o[4], o[5]) for o in (O0, O2, O4, O6)), "; ".join("%.1f and %d" % v for v in wl), H_(all((o[4], o[5]) == v for o, v in zip((O0, O2, O4, O6), wl)))))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
