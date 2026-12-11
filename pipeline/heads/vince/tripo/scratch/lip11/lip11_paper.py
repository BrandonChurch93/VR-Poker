"""lip11_paper.py <rough|film> -- the PAPER of lip11_paper_words.txt (pushed before this tool existed; the lead's B6361 (5)): a READ BY
FILES of the placed pair at the kept seat still's own pose. No make, no draw, no test; it writes nothing; it has no bar and gives NO number
of line 11 or of line 12 (those are their readers' alone). One tier a run, through the guard, nothing beside it, not under 1,640 MB of root.
HOW, written before any number of it exists: the raster, the kinds, the texel lookup and the unlit drawn colour are seat_kinds_read.py's own
lines, run as they stand (as lip11_read.py runs them); the line's row, each column's line px and the recipe are lip11_read.py's lines, copied.
 SET A = the px 2, 3, 4 rows over each column's line px; SET B = the px 1 to 8 rows over; the 28 columns x 624..651.
 A texel is the pair (row, column) of the picture that the unlit colour's own lookup takes for a sample: int(v * H), int(u * W), clipped.
 THE NEED of a column = 2.0 less (peak less skin). Ranked from the least: the 24th of 28 and the 9th of the 11 middle are printed.
 THE FACTOR f is laid as a point colour would lay it: on the LINEAR green and blue of set A's middle unlit colour (red kept), the result
   brought back to the picture's 8 bit scale; f is found by halving between 0 and 1 until q stands d over q now, d = 2.0, 4.0, 6.0. Printed:
   f, what byte a point colour of 255 would then hold (255 f, rounded), the colour, its q and Lum, Lum's fall of 100.
 LINE 12's px by the lit still, the 11 middle columns x 637..647: per column the share 1 - line / lips beside, lips beside = the mean Lum of
   the px 2 over and 2 under the line's px; the middle of the 11. CONTROL: against R1_shareOverThe11MiddleColumns of my kept record
   /tmp/vh/u2/lips_line_rest.asis.json (same still by its sha256, printed), to 3 places; said either way. Then the same share with the px
   2 over multiplied by (Lum at f) / (Lum now) for each d: A RECKONING BY HAND laid on a lit px, no measure.
 THE FORECAST (T1) to (T5) of the words is judged by the last line. No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, json, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_paper.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; REC = "/tmp/vh/u2/lips_line_rest.asis.json"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_paper"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; glb = G["glb"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; QA = G["QA"]; QU = G["QU"]; U = G["U"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; sub = G["sub"]; T = G["T"]; uv = G["uv"]; Hh = G["Hh"]; Ww = G["Ww"]; NAMES = G["NAMES"]; lin = G["lin"]; enc = G["enc"]; j = ns["j"]; Craw = np.asarray(ns["Craw"]); behind = ns["behind"]
ssha = hashlib.sha256(open(still, "rb").read()).hexdigest()
print("the files: %s blob %s | the head %s blob %s, %d B | the still %s sha256 %s" % (SK, gb(SK), glb, gb(glb), os.path.getsize(glb), still, ssha))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= G["YB_"] and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
Y1 = []
for x in range(XA, XB + 1): cc = list(range(row - 2, row + 3)); Y1.append(cc[int(np.argmin([L[y, x] for y in cc]))])
def recipe(q):
    out = []
    for i, x in enumerate(range(XA, XB + 1)):
        y1 = Y1[i]; skin = float(np.mean([q(y, x) for y in range(ya, ya + 3)])); ys = [y1 - k for k in range(2, 9) if ya <= y1 - k <= yb]; qs = [float(q(y, x)) for y in ys]
        out.append(max(qs) - skin)
    return out
med = lambda v: float(np.median(v)); lum = lambda V: 0.2126 * V[0] + 0.7152 * V[1] + 0.0722 * V[2]; qof = lambda V: 100.0 * (V[0] - V[1]) / max(V[0] + V[1] + V[2], 1e-9)
tex = ns["tex"]; im = j["images"][tex["source"]]; iv = ns["iv"]
print("######## (%s) IN WHICH PICTURE: the file holds %d picture(s); the head's base colour is picture %d, kind %s, %d x %d texels, %d B in the file (of the file's %d B); the head's points %d, of them %d hold the point colour 255 255 255 and %d hold 157 52 44"
      % (tier, len(j["images"]), tex["source"], im.get("mimeType", "not said"), Ww, Hh, iv["byteLength"], os.path.getsize(glb), len(Craw), int((Craw == 255).all(1).sum()), int((Craw == np.array([157, 52, 44])).all(1).sum())))
mA = None; res = {}
for nm, ks in (("A (px 2, 3, 4 over the line's px)", (2, 3, 4)), ("B (px 1 to 8 over the line's px)", tuple(range(1, 9)))):
    m = np.zeros(K.shape, bool); pxs = []
    for i in range(XB - XA + 1):
        for k in ks: y = Y1[i] - k - YA; m[y * S:(y + 1) * S, i * S:(i + 1) * S] = True; pxs.append((y, i))
    kc = np.bincount(K[m].astype(int), minlength=13); mh = m & head; ty = np.clip((uv[..., 1][mh] * Hh).astype(int), 0, Hh - 1); tx = np.clip((uv[..., 0][mh] * Ww).astype(int), 0, Ww - 1)
    tx_ = np.unique(ty.astype(np.int64) * Ww + tx); tris = np.unique(sub[mh]); pts = np.unique(T[tris].ravel()); pts = pts[pts < len(Craw)]
    col = np.array([U[y, i] for y, i in pxs]); mc = np.median(col, 0); res[nm[0]] = (len(tx_), int((Craw[pts] == np.array([157, 52, 44])).all(1).sum()), int((Craw[pts] == 255).all(1).sum()), len(pts))
    if mA is None: mA = mc
    print("######## (%s) SET %s: %d px, %d samples: by kind %s" % (tier, nm, len(pxs), int(m.sum()), "; ".join("%s: %d" % (NAMES[k_], kc[k_]) for k_ in range(13) if kc[k_])))
    print("   WHICH TEXELS AND HOW MANY: %d distinct texels of the picture; their box: columns %d..%d, rows %d..%d (%d x %d)" % (len(tx_), tx.min(), tx.max(), ty.min(), ty.max(), tx.max() - tx.min() + 1, ty.max() - ty.min() + 1))
    print("   the triangles under the samples: %d; their corner points: %d, of them %d hold 255 255 255, %d hold 157 52 44, %d are skin behind the lips" % (len(tris), len(pts), int((Craw[pts] == 255).all(1).sum()), int((Craw[pts] == np.array([157, 52, 44])).all(1).sum()), int(behind[pts].sum())))
    print("   the unlit drawn colour, the middle over the set's px: R %.1f, G %.1f, B %.1f; q of that colour %.2f, Lum %.1f" % (mc[0], mc[1], mc[2], qof(mc), lum(mc)))
print("######## (%s) THE NEED, 2.0 less (peak less skin), per column:" % tier); need = {}
for nm, q in (("unlit", lambda y, x: QU[y - YA, x - XA]), ("lit  ", lambda y, x: QA[y, x])):
    nd = [2.0 - v for v in recipe(q)]; need[nm] = nd
    print("   %s " % nm + " ".join("%5.1f" % v for v in nd) + " | the 28: middle %.2f, greatest %.2f, the 24th from the least %.2f | the 11 middle: middle %.2f, greatest %.2f, the 9th from the least %.2f" % (med(nd), max(nd), sorted(nd)[23], med(nd[13:24]), max(nd[13:24]), sorted(nd[13:24])[8]))
print("######## (%s) A FACTOR ON THE LINEAR GREEN AND BLUE of set A's middle unlit colour, red kept (RECKONED; the page's light is not read):" % tier)
def laid(f): l_ = lin(np.array(mA, float)); return enc(np.array([l_[0], l_[1] * f, l_[2] * f]))
q0 = qof(mA); l0 = lum(mA); FL = {}
for d in (2.0, 4.0, 6.0):
    lo, hi = 0.0, 1.0
    for _ in range(60):
        f = (lo + hi) / 2
        if qof(laid(f)) > q0 + d: lo = f
        else: hi = f
    c_ = laid(f); FL[d] = (f, lum(c_) / l0)
    print("   q + %.1f: f %.4f (a point colour of 255 would hold %d in green and blue) | the colour R %.1f, G %.1f, B %.1f; q %.2f against %.2f now; Lum %.1f against %.1f now: a fall of %.1f of 100" % (d, f, int(round(255 * f)), c_[0], c_[1], c_[2], qof(c_), q0, lum(c_), l0, 100 * (1 - lum(c_) / l0)))
print("######## (%s) LINE 12's px by the lit still, the 11 middle columns (no number of line 12):" % tier)
ln = np.array([L[Y1[i], XA + i] for i in range(13, 24)]); ov = np.array([L[Y1[i] - 2, XA + i] for i in range(13, 24)]); un = np.array([L[Y1[i] + 2, XA + i] for i in range(13, 24)])
sh = lambda o: med(1 - ln / ((o + un) / 2)); s0 = sh(ov); rec = json.load(open(REC))["rows"][tier]; rs = rec["R1_shareOverThe11MiddleColumns"]
print("   the middle Lum: the line's px %.1f, the px 2 over %.1f, the px 2 under %.1f | the share by this tool's lines %.4f | CONTROL: the kept record %s (its still sha256 %s: %s) reads %.3f: %s"
      % (med(ln), med(ov), med(un), s0, REC, rec["still"]["sha256"], "the same still" if rec["still"]["sha256"] == ssha else "NOT the same still", rs, "THE SAME to 3 places" if round(s0, 3) == rs else "NOT THE SAME"))
for d in (2.0, 4.0, 6.0): print("   RECKONED BY HAND, the px 2 over times %.4f (the unlit Lum's ratio at q + %.1f): the share %.4f against %.4f now (the bar of R1: no less than 0.51)" % (FL[d][1], d, sh(ov * FL[d][1]), s0))
t1 = (Ww, Hh) == ((2048, 2048) if tier == "film" else (1024, 1024)); a_ = res["A"]; b_ = res["B"]; lo_, hi_ = (800, 4000) if tier == "film" else (300, 1500)
t2 = lo_ <= a_[0] <= hi_; t3 = a_[1] == 0 and a_[2] * 10 >= a_[3] * 9 and b_[1] >= 1; t4 = 0.80 <= FL[4.0][0] <= 0.92 and 5.0 <= 100 * (1 - FL[4.0][1]) <= 15.0; t5 = sh(ov * FL[4.0][1]) < s0
print("THE FORECAST AGAINST THE READ (%s): (T1) %d x %d: %s | (T2) set A %d distinct texels (forecast %d to %d): %s | (T3) set A's corner points %d, of them %d at 157 52 44 and %d at 255 255 255; set B %d at 157 52 44: %s | (T4) f %.4f, Lum's fall %.1f of 100: %s | (T5): %s"
      % (tier, Ww, Hh, "HELD" if t1 else "FELL", a_[0], lo_, hi_, "HELD" if t2 else "FELL", a_[3], a_[1], a_[2], b_[1], "HELD" if t3 else "FELL", FL[4.0][0], 100 * (1 - FL[4.0][1]), "HELD" if t4 else "FELL", "HELD" if t5 else "FELL"))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
