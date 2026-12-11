"""lip11_sets.py <rough|film> -- READ ONE of lip11_three_words.txt (pushed before this tool existed; the lead's B6376 (4)): whether set A's
texels and points fall inside the sets that lipsRG and faceRedPx of the row B4816 count. A READ BY FILES of the placed pair at the kept seat
rest. No make, no draw, no test; it writes nothing; it has no bar. One tier a run, through the guard, not under 1,640 MB of root.
HOW, written before any number of it exists: the raster, the kinds and set A (the px 2, 3, 4 over the line's px, its corner points, its
texels) are lip11_paper.py's lines over seat_kinds_read.py's, copied. The row's sets are its own tests copied by hand from the export's
tests/world.vince.crease-seam.browser.test.ts (printed with its blob); the picture is PIL's decoding, not the page's (not told apart);
numpy's round stands for the page's Math.round (they part only at exact halves). A point's place is the file's own POSITION, as the row
takes it. THE ROW'S FRAME is reckoned: 960 x 540, the eye 0 1.25 0.898, 20 degrees, aimed at the middle of the box of the file's rest
points under the pose's world matrix, + 0.005 y; the page's own aim is NOT read. In it: where set A's corner points (posed) land, and where
lips_seam's points land (the file's rest places under the world matrix, as the row lays them); a landing px "lies under a reached
triangle" when its middle is inside the footprint of a triangle that holds a set A corner point (what hides what there: not read).
The factor on a point's own texel is laid as if a paint by texels reached that texel (it may not: set A's texels are those under the seat's
samples). The lit px are the kept seat still's. THE FORECAST (S1) to (S5) is judged by the last line. No line is cut."""
import sys, os, io, math, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_sets.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; ROW = "/tmp/vh/tip/tests/world.vince.crease-seam.browser.test.ts"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_sets"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; glb = G["glb"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; A = G["A"]; U = G["U"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; sub = G["sub"]; T = G["T"]; uv = G["uv"]; Hh = G["Hh"]; Ww = G["Ww"]; lin = G["lin"]; enc = G["enc"]; Craw = np.asarray(ns["Craw"]); behind = ns["behind"]
rowsrc = open(ROW).read()
for needle in ('if (r > 40 && r / Math.max(gg, 1) > 2.2) faceRedPx++;', 'for (let y = 100; y < 440; y++) {', 'for (let x = 340; x < 620; x++) {', 'if (r > 40 && r / Math.max(gg, 1) > 2.0) mouthRedPx++;', 'for (let y = 300; y < 380; y++) {', 'for (let x = 420; x < 540; x++) {',
               'if (part.getX(i) > 0.5) continue;', 'Math.round(u * (texImg.width - 1))', '} else if (sgL > 0.01 && sgL < 0.25 && rb > 0.005) {', 'if (Math.abs(x) < 0.042 && y > -0.115 && y < -0.075 && z > 0.020) reg = "lips_seam";',
               'if (sgL >= 0.26 && rb >= 0.09 && Math.abs(x) > 0.025 && Math.abs(x) < 0.068 && y > -0.075 && y < -0.015 && z > 0.015) {', 'const cam = new T.PerspectiveCamera(20.0, W / H, 0.05, 50);', 'const look = [c.x, c.y + 0.005, c.z];'):
    assert rowsrc.count(needle) == 1, needle
print("the files: %s blob %s | the row's file %s blob %s (its tests' lines found once each as copied) | the head %s blob %s, %d B | the still %s sha256 %s"
      % (SK, gb(SK), ROW, gb(ROW), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest()))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= G["YB_"] and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
Y1 = []
for x in range(XA, XB + 1): cc = list(range(row - 2, row + 3)); Y1.append(cc[int(np.argmin([L[y, x] for y in cc]))])
med = lambda v: float(np.median(v)); lum = lambda V: 0.2126 * V[0] + 0.7152 * V[1] + 0.0722 * V[2]; qof = lambda V: 100.0 * (V[0] - V[1]) / max(V[0] + V[1] + V[2], 1e-9)
SETS = {}
for nm, ks in (("A", (2, 3, 4)), ("B", tuple(range(1, 9)))):
    m = np.zeros(K.shape, bool); pxs = []
    for i in range(XB - XA + 1):
        for k in ks: y = Y1[i] - k - YA; m[y * S:(y + 1) * S, i * S:(i + 1) * S] = True; pxs.append((y, i))
    mh = m & head; ty = np.clip((uv[..., 1][mh] * Hh).astype(int), 0, Hh - 1); tx = np.clip((uv[..., 0][mh] * Ww).astype(int), 0, Ww - 1)
    tris = np.unique(sub[mh]); pts = np.unique(T[tris].ravel()); pts = pts[pts < len(Craw)]; SETS[nm] = (np.unique(ty.astype(np.int64) * Ww + tx), pts, pxs)
txA, ptsA, pxA = SETS["A"]; txB = SETS["B"][0]
print("######## (%s) SET A as lip11_paper.py takes it: %d px, %d distinct texels, %d corner points (its print read %s)" % (tier, len(pxA), len(txA), len(ptsA), "3500 and 88" if tier == "film" else "809 and 32"))
R0 = np.asarray(ns["g"]["head"]["P"], float); n = len(R0); UVh = np.asarray(ns["UV"], float); part = np.asarray(ns["part"]); img = ns["img"]; assert len(UVh) == n and len(part) == n and len(Craw) == n
rtx = np.clip(np.round(UVh[:, 0] * (Ww - 1)).astype(int), 0, Ww - 1); rty = np.clip(np.round(UVh[:, 1] * (Hh - 1)).astype(int), 0, Hh - 1); l = lin(img[rty, rtx])
sgL = 0.2126 * l[:, 0] + 0.7152 * l[:, 1] + 0.0722 * l[:, 2]; rb = l[:, 0] - l[:, 2]; x = R0[:, 0]; y = R0[:, 1]; z = R0[:, 2]; isp = part <= 0.5
boxL = (np.abs(x) < 0.042) & (y > -0.115) & (y < -0.075) & (z > 0.020); texL = (sgL > 0.01) & (sgL < 0.25) & (rb > 0.005)
CS = isp & (sgL >= 0.26) & (rb >= 0.09) & (np.abs(x) > 0.025) & (np.abs(x) < 0.068) & (y > -0.075) & (y < -0.015) & (z > 0.015); LS = isp & ~CS & texL & boxL
print("######## (%s) THE ROW'S SETS BY THE FILE: the head's points %d, of them with _part no more than 0.5: %d | lips_seam's points %d (inside its box %d, its texel test passed by %d of the box's) | cheek_skin's points %d"
      % (tier, n, int(isp.sum()), int(LS.sum()), int((isp & boxL).sum()), int((isp & boxL & texL).sum()), int(CS.sum())))
a_in = int(LS[ptsA].sum()); a_box = int((boxL & isp)[ptsA].sum()); a_cs = int(CS[ptsA].sum())
print("   SET A's %d corner points: in lips_seam's set %d; inside its box %d; in cheek_skin's set %d | their own texels' sgL: least %.3f, middle %.3f, greatest %.3f (the set takes 0.01 < sgL < 0.25); R less B (linear) least %.3f"
      % (len(ptsA), a_in, a_box, a_cs, sgL[ptsA].min(), med(sgL[ptsA]), sgL[ptsA].max(), rb[ptsA].min()))
mA = np.median(np.array([U[y_, i_] for y_, i_ in pxA]), 0)
def laid(f): l_ = lin(np.array(mA, float)); return enc(np.array([l_[0], l_[1] * f, l_[2] * f]))
q0 = qof(mA); FL = {}
for d in (2.0, 4.0, 6.0):
    lo, hi = 0.0, 1.0
    for _ in range(60):
        f = (lo + hi) / 2
        if qof(laid(f)) > q0 + d: lo = f
        else: hi = f
    FL[d] = (f, float(laid(f)[1]) / float(mA[1]))
ent = {}
for d in (2.0, 4.0, 6.0):
    f = FL[d][0]; la_ = l[ptsA]; sg2 = 0.2126 * la_[:, 0] + 0.7152 * la_[:, 1] * f + 0.0722 * la_[:, 2] * f; rb2 = la_[:, 0] - la_[:, 2] * f
    ent[d] = int(((boxL & isp)[ptsA] & (sg2 > 0.01) & (sg2 < 0.25) & (rb2 > 0.005)).sum())
    print("   with the texels' linear green and blue times %.4f (q + %.1f): set A's corner points that would pass lips_seam's tests %d of %d; their sgL then: least %.3f, middle %.3f" % (f, d, ent[d], len(ptsA), sg2.min(), med(sg2)))
print("   a point colour: the row's test reads the picture's texel and the file's place alone (its code holds no read of the point colour), so a paint by point colours moves no point into or out of its sets: KNOWN from its lines, not run")
Th = T[(T < n).all(1)]; inA = np.zeros(n, bool); inA[ptsA] = True; reached = inA[Th].any(1); nb = np.zeros(n, bool); nb[np.unique(Th[reached])] = True; ls_nb = int((LS & nb).sum())
keyL = rty[LS].astype(np.int64) * Ww + rtx[LS]; inTA = int(np.isin(keyL, txA).sum()); inTB = int(np.isin(keyL, txB).sum())
ay = txA // Ww; ax = txA % Ww; dmin = float("nan")
if LS.sum(): dmin = min(float(np.sqrt(((ay - ty_) ** 2 + (ax - tx_) ** 2).min())) for ty_, tx_ in zip(rty[LS], rtx[LS]))
print("######## (%s) lips_seam's %d points against set A: sharing a triangle (by index) with a set A corner point %d; triangles reached (holding a set A corner point) %d | their own texels inside set A's texels %d, inside set B's %d; the least distance from one of their texels to a set A texel %.1f texels"
      % (tier, int(LS.sum()), ls_nb, int(reached.sum()), inTA, inTB, dmin))
Mw = ns["Mw"]; Pw = np.asarray(ns["Pw"])[:n]; Pw0 = R0 @ Mw[:3, :3].T + Mw[:3, 3]; eye = np.array([0, 1.25, 0.898]); look = (Pw0.min(0) + Pw0.max(0)) / 2 + np.array([0, 0.005, 0]); WR, HR = 960, 540
f_ = look - eye; f_ = f_ / np.linalg.norm(f_); r_ = np.cross(f_, [0, 1, 0]); r_ = r_ / np.linalg.norm(r_); u_ = np.cross(r_, f_); t_ = math.tan(math.radians(20.0) / 2)
def proj(Pq): v = Pq - eye; Z = v @ f_; return (v @ r_ / Z / (t_ * WR / HR) + 1) / 2 * WR, (1 - v @ u_ / Z / t_) / 2 * HR
lips = Pw[behind].mean(0); mmr = 2 * float((lips - eye) @ f_) * t_ / HR * 1000; mms = 2 * float((lips - eye) @ ns["f"]) * math.tan(math.radians(70.0) / 2) / 720 * 1000
ax_, ay_ = proj(Pw[ptsA]); axr = np.round(ax_).astype(int); ayr = np.round(ay_).astype(int); inF = (axr >= 340) & (axr < 620) & (ayr >= 100) & (ayr < 440); inM = (axr >= 420) & (axr < 540) & (ayr >= 300) & (ayr < 380)
print("######## (%s) THE ROW'S FRAME AS RECKONED (aim %.4f %.4f %.4f; 1 px there is %.3f mm at the lips, the seat's %.3f mm; so set A's 84 seat px are about %d px there, RECKONED): set A's corner points land in x %d..%d, y %d..%d; inside faceRedPx's box (x 340..619, y 100..439) %d of %d; inside mouthRedPx's box (x 420..539, y 300..379) %d of %d"
      % (tier, look[0], look[1], look[2], mmr, mms, int(round(84 * (mms / mmr) ** 2)), axr.min(), axr.max(), ayr.min(), ayr.max(), int(inF.sum()), len(ptsA), int(inM.sum()), len(ptsA)))
lx, ly = proj(Pw0[LS]); lxr = np.round(lx).astype(int); lyr = np.round(ly).astype(int); keys = np.unique(lyr.astype(np.int64) * WR + lxr); kx = keys % WR + 0.5; ky = keys // WR + 0.5; under = np.zeros(len(keys), bool)
tX, tY = proj(Pw)
for tri in Th[reached]:
    xa_, xb_, xc_ = tX[tri]; ya_, yb_, yc_ = tY[tri]; den = (yb_ - yc_) * (xa_ - xc_) + (xc_ - xb_) * (ya_ - yc_)
    if abs(den) < 1e-12: continue
    la_ = ((yb_ - yc_) * (kx - xc_) + (xc_ - xb_) * (ky - yc_)) / den; lb_ = ((yc_ - ya_) * (kx - xc_) + (xa_ - xc_) * (ky - yc_)) / den; under |= (la_ >= 0) & (lb_ >= 0) & (1 - la_ - lb_ >= 0)
print("   lips_seam's points land (rest places under the world matrix, as the row lays them) on %d distinct px, x %s, y %s; of them under a reached triangle's footprint: %d" % (len(keys), "%d..%d" % (lxr.min(), lxr.max()) if len(keys) else "none", "%d..%d" % (lyr.min(), lyr.max()) if len(keys) else "none", int(under.sum())))
px = np.array([A[y_ + YA, XA + i_] for y_, i_ in pxA]); rg = px[:, 0] / np.maximum(px[:, 1], 1); r40 = px[:, 0] > 40
print("######## (%s) SET A's 84 px OF THE SEAT'S LIT STILL: R / G least %.3f, middle %.3f, greatest %.3f; with R over 40: %d; over 2.0 now %d, over 2.2 now %d" % (tier, rg.min(), med(rg), rg.max(), int(r40.sum()), int((r40 & (rg > 2.0)).sum()), int((r40 & (rg > 2.2)).sum())))
s5 = {}
for d in (2.0, 4.0, 6.0):
    k_ = FL[d][1]; r2 = px[:, 0] / np.maximum(px[:, 1] * k_, 1); s5[d] = int((r40 & (r2 > 2.0)).sum())
    print("   RECKONED BY HAND, green times %.4f (the q + %.1f colour's green byte over the green byte now): R / G greatest %.3f; over 2.0: %d, over 2.2: %d of 84" % (k_, d, r2.max(), s5[d], int((r40 & (r2 > 2.2)).sum())))
s1 = a_in == 0 and 2 * a_box >= len(ptsA); s2 = ent[2.0] == 0 and ent[4.0] == 0 and 10 * ent[6.0] <= len(ptsA); s3 = ls_nb >= 1; s4 = bool(inF.all() and inM.all()); s5_ = int((r40 & (rg > 2.0)).sum()) == 0 and s5[6.0] == 0
H_ = lambda b: "HELD" if b else "FELL"
print("THE FORECAST AGAINST THE READ (%s): (S1) in the set %d, inside its box %d of %d: %s | (S2) entering at the three factors %d, %d, %d: %s | (S3) lips_seam's points sharing a triangle %d: %s | (S4) inside the boxes %d and %d of %d: %s | (S5) over 2.0 now %d, at q + 6.0 %d: %s"
      % (tier, a_in, a_box, len(ptsA), H_(s1), ent[2.0], ent[4.0], ent[6.0], H_(s2), ls_nb, H_(s3), int(inF.sum()), int(inM.sum()), len(ptsA), H_(s4), int((r40 & (rg > 2.0)).sum()), s5[6.0], H_(s5_)))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
