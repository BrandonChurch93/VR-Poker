"""lip11_cost.py <rough|film> -- READ THREE of lip11_three_words.txt (pushed before this tool existed; the lead's B6376 (5)(b)): what each road
of a paint of set A would cost BEFORE any paint. A READ BY FILES of the placed pair at the kept seat rest. NO PAINT IS MADE: no point colour
and no texel is changed; no file is written (the two written pictures live in this process's memory alone and end with it). No bar.
HOW, written before any number of it exists: the seat's raster and set A (its 84 px, its triangles, its corner points, its texels) are
lip11_paper.py's lines over seat_kinds_read.py's, copied. A triangle is REACHED when it holds a set A corner point. In a frame, at 64 samples
a px: the px with any sample on a reached triangle that shows there; of them the px where the painted corners' share of the samples' weights
(summed over the px's 64 samples, over 64) is 0.1 or more, and 0.5 or more; and the px with any sample on one of set A's own triangles.
THE SEAT'S FRAME is the seat's camera, 1280 x 720; "beyond set A" = the px with any reached sample less those of set A's 84 px among them.
THE CLOSE FRAME is shade_sum.py's own raster run a second time at the same pose with my close reads' camera 0,1.25,0.898,-0.827,1.26,0,13.3,
1280 x 720 (the camera of line16_close_read.py); the whole count is given there.
TEXELS: the head's base colour picture is taken from the file's bytes, decoded by PIL, and written by PIL into memory with quality "keep" and
subsampling "keep" (the picture's own tables and sampling): (w1) as PIL writes by default, (w2) with optimize. Each is decoded again and set
against the first decoding: texels that differ in any channel, the greatest difference, texels differing by more than 2 levels, and how many
of set A's texels differ. The file's length after = the file's length less the picture's bytes now plus the new, each rounded up to 4:
RECKONED (the JSON's own digits and the views after it are not written out). THE FORECAST (C1) to (C5) is judged by the last line; (C1)'s
last clause (rough's count the greater) is judged by the two prints together and not by this tool. No line is cut."""
import sys, os, io, contextlib, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_cost.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; SS = "/tmp/vh/seam/shade_sum.py"; CAMC = "0,1.25,0.898,-0.827,1.26,0,13.3"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_cost"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; glb = G["glb"]; pose = G["pose"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; sub = G["sub"]; T = G["T"]; uv = G["uv"]; Hh = G["Hh"]; Ww = G["Ww"]; Craw = np.asarray(ns["Craw"]); n = len(Craw)
print("the files: %s blob %s | %s blob %s | the head %s blob %s, %d B | the still %s sha256 %s | the pose %s blob %s" % (SK, gb(SK), SS, gb(SS), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest(), pose, gb(pose)))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= G["YB_"] and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
Y1 = []
for x in range(XA, XB + 1): cc = list(range(row - 2, row + 3)); Y1.append(cc[int(np.argmin([L[y, x] for y in cc]))])
m = np.zeros(K.shape, bool); pxA = []
for i in range(XB - XA + 1):
    for k in (2, 3, 4): y = Y1[i] - k - YA; m[y * S:(y + 1) * S, i * S:(i + 1) * S] = True; pxA.append((y + YA, XA + i))
mh = m & head; ty = np.clip((uv[..., 1][mh] * Hh).astype(int), 0, Hh - 1); tx = np.clip((uv[..., 0][mh] * Ww).astype(int), 0, Ww - 1); txA = np.unique(ty.astype(np.int64) * Ww + tx)
trisA = np.unique(sub[mh]); ptsA = np.unique(T[trisA].ravel()); ptsA = ptsA[ptsA < n]; inA = np.zeros(n, bool); inA[ptsA] = True
okT = (T < n).all(1); rm = np.zeros(len(T) + 1, bool); rm[:len(T)][okT] = inA[T[okT]].any(1); am = np.zeros(len(T) + 1, bool); am[trisA] = True; inAx = np.r_[inA, np.zeros(int(T.max()) + 1 - n, bool)]
print("######## (%s) SET A: %d px, %d distinct texels, %d triangles, %d corner points (lip11_paper's print read %s); the triangles REACHED (holding a set A corner point): %d of the head's %d"
      % (tier, len(pxA), len(txA), len(trisA), len(ptsA), "3500, 117 and 88" if tier == "film" else "809, 39 and 32", int(rm.sum()), int(okT.sum())))
def frame(nsx):
    tid = nsx["tid"]; Tx = nsx["T"]; X = nsx["X"]; Y = nsx["Y"]; Z = nsx["Z"]; x0 = nsx["x0b"]; y0 = nsx["y0b"]; assert len(Tx) == len(T) and (Tx == T).all()
    rr, cc_ = np.nonzero(rm[tid]); ti = tid[rr, cc_]; a_ = Tx[ti, 0]; b_ = Tx[ti, 1]; c_ = Tx[ti, 2]; px = cc_ + 0.5; py = rr + 0.5
    den = (Y[b_] - Y[c_]) * (X[a_] - X[c_]) + (X[c_] - X[b_]) * (Y[a_] - Y[c_]); den = np.where(np.abs(den) < 1e-12, 1.0, den)
    la = ((Y[b_] - Y[c_]) * (px - X[c_]) + (X[c_] - X[b_]) * (py - Y[c_])) / den; lb = ((Y[c_] - Y[a_]) * (px - X[c_]) + (X[a_] - X[c_]) * (py - Y[c_])) / den; lc = 1 - la - lb
    wa = la / Z[a_]; wb = lb / Z[b_]; wc = lc / Z[c_]; ws = wa + wb + wc; ws = np.where(ws == 0, 1.0, ws); share = (wa * inAx[a_] + wb * inAx[b_] + wc * inAx[c_]) / ws
    key = ((rr + y0) // S).astype(np.int64) * 4096 + (cc_ + x0) // S; uk, inv = np.unique(key, return_inverse=True)
    return uk, np.bincount(inv), np.bincount(inv, weights=share) / 64.0, np.bincount(inv, weights=am[ti].astype(float)) > 0, tid.shape
def say(nm, uk, cn, sh, own, shp):
    print("######## (%s) %s (its raster of the head %d x %d samples): px with any sample on a reached triangle that shows: %d (x %d..%d, y %d..%d) | of them the painted corners' share 0.1 or more: %d; 0.5 or more: %d | px with any sample on set A's own triangles: %d | reached samples in all: %d (%.1f px' worth)"
          % (tier, nm, shp[1], shp[0], len(uk), (uk % 4096).min(), (uk % 4096).max(), (uk // 4096).min(), (uk // 4096).max(), int((sh >= 0.1).sum()), int((sh >= 0.5).sum()), int(own.sum()), int(cn.sum()), cn.sum() / 64.0))
uk, cn, sh, own, shp = frame(ns); say("THE SEAT'S FRAME, 1280 x 720", uk, cn, sh, own, shp)
keysA = np.array([y * 4096 + x for y, x in pxA], np.int64); amongA = int(np.isin(keysA, uk).sum()); seat_any = len(uk); beyond = seat_any - amongA; b01 = int((sh >= 0.1).sum()) - int(np.isin(uk[sh >= 0.1], keysA).sum()); b05 = int((sh >= 0.5).sum()) - int(np.isin(uk[sh >= 0.5], keysA).sum())
print("   of set A's 84 px, among those px: %d | BEYOND SET A in the seat's frame: any sample %d px; share 0.1 or more %d px; share 0.5 or more %d px" % (amongA, beyond, b01, b05))
SRC = open(SS).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; ns2 = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + CAMC]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns2)
sys.argv = old; uk2, cn2, sh2, own2, shp2 = frame(ns2); say("THE CLOSE FRAME, camera %s, 1280 x 720, 1 px %.3f mm at the lips" % (CAMC, ns2["mmpx"]), uk2, cn2, sh2, own2, shp2); close_any = len(uk2)
from PIL import Image, JpegImagePlugin
iv = ns["iv"]; raw = open(glb, "rb").read(); nj = int.from_bytes(raw[12:16], "little"); bin_ = raw[20 + nj + 8:]; off = iv.get("byteOffset", 0); jb = bytes(bin_[off:off + iv["byteLength"]]); pad4 = lambda v: (v + 3) // 4 * 4
im = Image.open(io.BytesIO(jb)); old_ = np.asarray(im.convert("RGB")).astype(np.int16); assert old_.shape[:2] == (Hh, Ww)
print("######## (%s) TEXELS: the picture now: %d B, format %s, mode %s, %d x %d, progressive %s, sampling code %s, %d quantisation table(s)" % (tier, len(jb), im.format, im.mode, im.size[0], im.size[1], bool(im.info.get("progressive")), JpegImagePlugin.get_sampling(im), len(im.quantization)))
wr = {}
for nm, kw in (("w1, as PIL writes by default", {}), ("w2, with optimize", {"optimize": True})):
    im = Image.open(io.BytesIO(jb)); buf = io.BytesIO(); im.save(buf, "JPEG", quality="keep", subsampling="keep", **kw); nb = buf.getvalue()
    new = np.asarray(Image.open(io.BytesIO(nb)).convert("RGB")).astype(np.int16); d = np.abs(new - old_).max(2); after = os.path.getsize(glb) - pad4(len(jb)) + pad4(len(nb)); dA = d.ravel()[txA]
    wr[nm[:2]] = (len(nb), after, int((d > 0).sum()), int(d.max()))
    print("   %s: the picture %d B (%+d B, %+.1f of 100) | the file's length after, RECKONED: %d B (now %d B; against 10,000,000 B: %s by %d B) | texels that differ after decoding: %d of %d (%.1f of 100); the greatest difference %d levels; by more than 2 levels: %d | of set A's %d texels: %d differ, the greatest %d"
          % (nm, len(nb), len(nb) - len(jb), 100.0 * (len(nb) - len(jb)) / len(jb), after, os.path.getsize(glb), "UNDER" if after <= 10000000 else "OVER", abs(10000000 - after), int((d > 0).sum()), d.size, 100.0 * (d > 0).mean(), int(d.max()), int((d > 2).sum()), len(txA), int((dA > 0).sum()), int(dA.max())))
lo_, hi_ = (40, 250) if tier == "film" else (80, 600); c1 = lo_ <= beyond <= hi_; c2 = close_any > seat_any; w1 = wr["w1"]; w2 = wr["w2"]; c3 = w2[0] <= w1[0] and abs(w1[0] - len(jb)) * 10 < len(jb) and abs(w2[0] - len(jb)) * 10 < len(jb)
c4 = "said of film alone" if tier != "film" else ("HELD" if (w1[1] > 10000000 and w2[1] <= 10000000) else "FELL"); sh_ = 100.0 * w1[2] / (Hh * Ww); c5 = 1.0 <= sh_ <= 40.0 and w1[3] <= 12; H_ = lambda v: "HELD" if v else "FELL"
print("THE FORECAST AGAINST THE READ (%s): (C1) beyond set A in the seat's frame %d px (forecast %d to %d): %s; rough's the greater: by the two prints together | (C2) the close frame %d px against the seat's %d: %s | (C3) w1 %d B, w2 %d B, now %d B: %s | (C4) the file after w1 %d B, after w2 %d B: %s | (C5) texels that differ %.1f of 100, the greatest %d levels: %s"
      % (tier, beyond, lo_, hi_, H_(c1), close_any, seat_any, H_(c2), w1[0], w2[0], len(jb), H_(c3), w1[1], w2[1], c4, sh_, w1[3], H_(c5)))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
