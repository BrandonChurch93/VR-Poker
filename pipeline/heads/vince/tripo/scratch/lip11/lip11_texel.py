"""lip11_texel.py <rough|film> -- READ (b) of lip11_texel_words.txt (pushed before this tool existed; the lead's B6458 (3)(b)): the road by
texels ON PAPER, by file. NO PAINT: no texel and no point colour is changed; no file is written; no draw; no bar; it opens no trial.
HOW, written before any number of it exists: the seat's raster at rest (1280 x 720, 64 samples a px), set A (its 84 px, its texels) and the
head's colour picture are lip11_cost.py's own lines over seat_kinds_read.py's, copied. It prints (1) the CONTROL: the count of distinct texels
under set A against lip11_paper's own (film 3500, rough 809); STOP if not the same; (2) their box in the picture and how much of it they
fill; (3) their colours now as PIL decodes the picture: least, middle, greatest, mean a channel; (4) what the head's file names for that
picture: the material, the texture, the sampler (or none), the image; (5) texels in one px: for each of the 84 px a least-squares plane of u
and of v over the places of its samples that lie on the head, giving the texels a px along the screen's x and along y, the area of one px
in texels, the greater length, its log2 (the level a mip filter would take by the usual rule: RECKONED, not read from the page), the worst
miss of the plane in texels (a seam of the picture inside a px shows there), and the distinct texels its 64 samples touch. No line is cut."""
import sys, os, io, contextlib, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_texel.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; SS = "/tmp/vh/seam/shade_sum.py"; CAMC = "0,1.25,0.898,-0.827,1.26,0,13.3"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_texel"}; exec(compile(src[i0:i1], SK, "exec"), G)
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
import json
want = 3500 if tier == "film" else 809
print("######## (%s) (1) CONTROL: set A %d px, %d distinct texels (lip11_paper's print read %d): %s" % (tier, len(pxA), len(txA), want, "THE SAME" if len(txA) == want else "NOT THE SAME"))
if len(txA) != want: print("STOP: the control does not give lip11_paper's own count; no more is printed."); sys.exit(4)
from PIL import Image
iv = ns["iv"]; raw = open(glb, "rb").read(); nj = int.from_bytes(raw[12:16], "little"); J = json.loads(raw[20:20 + nj]); bin_ = raw[20 + nj + 8:]; off = iv.get("byteOffset", 0); jb = bytes(bin_[off:off + iv["byteLength"]])
im = Image.open(io.BytesIO(jb)); old_ = np.asarray(im.convert("RGB")).astype(np.int16); assert old_.shape[:2] == (Hh, Ww)
tyA = txA // Ww; txx = txA % Ww; bw = int(txx.max() - txx.min() + 1); bh = int(tyA.max() - tyA.min() + 1)
print("######## (%s) (2) THE BOX in the picture (%d x %d texels, %d B, %s): x %d..%d, y %d..%d = %d by %d texels = %d texels; set A's texels fill %.1f of 100 of it; the box is %.3f of 100 of the picture"
      % (tier, Ww, Hh, len(jb), im.format, txx.min(), txx.max(), tyA.min(), tyA.max(), bw, bh, bw * bh, 100.0 * len(txA) / (bw * bh), 100.0 * bw * bh / (Ww * Hh)))
lo2, hi2 = ((250, 500), (30, 120)) if tier == "film" else ((60, 130), (8, 35)); big, small = max(bw, bh), min(bw, bh); t2 = lo2[0] <= big <= lo2[1] and hi2[0] <= small <= hi2[1]
ca = old_.reshape(-1, 3)[txA]; med = np.median(ca, 0)
print("######## (%s) (3) THE COLOURS NOW of those %d texels (0..255, as decoded): red least %d, middle %.0f, greatest %d, mean %.1f | green %d, %.0f, %d, %.1f | blue %d, %.0f, %d, %.1f | distinct colours %d"
      % (tier, len(ca), ca[:, 0].min(), med[0], ca[:, 0].max(), ca[:, 0].mean(), ca[:, 1].min(), med[1], ca[:, 1].max(), ca[:, 1].mean(), ca[:, 2].min(), med[2], ca[:, 2].max(), ca[:, 2].mean(), len(np.unique(ca, axis=0))))
t3 = med[0] > med[1] > med[2]
print("######## (%s) (4) WHAT THE FILE NAMES: %d material(s), %d texture(s), %d sampler(s), %d image(s); the samplers as written: %s" % (tier, len(J.get("materials", [])), len(J.get("textures", [])), len(J.get("samplers", [])), len(J.get("images", [])), json.dumps(J.get("samplers", []))))
for mi, mt in enumerate(J.get("materials", [])):
    bt = mt.get("pbrMetallicRoughness", {}).get("baseColorTexture")
    if bt is None: print("   material %d %s: no base colour picture" % (mi, json.dumps(mt.get("name")))); continue
    tx_ = J["textures"][bt["index"]]; img = J["images"][tx_["source"]]; bv = J["bufferViews"][img["bufferView"]] if "bufferView" in img else None
    print("   material %d %s: base colour texture %d = %s | its sampler: %s | its image %d: %s | that image is the picture read here: %s"
          % (mi, json.dumps(mt.get("name")), bt["index"], json.dumps(tx_), json.dumps(J["samplers"][tx_["sampler"]]) if "sampler" in tx_ else "NONE NAMED", tx_["source"], json.dumps({k: v for k, v in img.items() if k != "uri"}), bv is not None and bv.get("byteOffset", 0) == off and bv["byteLength"] == iv["byteLength"]))
rowsP = []
for (y, x) in pxA:
    r0 = (y - YA) * S; c0 = (x - XA) * S; hm = head[r0:r0 + S, c0:c0 + S]; ii, jj = np.nonzero(hm)
    if len(ii) < 8: rowsP.append(None); continue
    u = uv[r0:r0 + S, c0:c0 + S, 0][hm] * Ww; v = uv[r0:r0 + S, c0:c0 + S, 1][hm] * Hh; A_ = np.c_[np.ones(len(ii)), (jj + 0.5) / S, (ii + 0.5) / S]
    cu, _, _, _ = np.linalg.lstsq(A_, u, rcond=None); cv, _, _, _ = np.linalg.lstsq(A_, v, rcond=None); miss = max(np.abs(A_ @ cu - u).max(), np.abs(A_ @ cv - v).max())
    lx = float(np.hypot(cu[1], cv[1])); ly = float(np.hypot(cu[2], cv[2])); ar = abs(cu[1] * cv[2] - cu[2] * cv[1])
    tt = np.unique(np.clip(v.astype(int), 0, Hh - 1).astype(np.int64) * Ww + np.clip(u.astype(int), 0, Ww - 1))
    rowsP.append((lx, ly, ar, max(lx, ly), miss, len(tt), len(ii)))
ok = [r for r in rowsP if r is not None]; fair = [r for r in ok if r[4] <= 1.0]; q = lambda k, rs: (min(r[k] for r in rs), float(np.median([r[k] for r in rs])), max(r[k] for r in rs))
print("######## (%s) (5) TEXELS IN ONE PX, the seat's size: %d of the 84 px fitted (8 samples or more on the head); of them %d whose plane misses no sample by over 1.0 texel (no seam of the picture inside the px)" % (tier, len(ok), len(fair)))
for nm, rs in (("all fitted px", ok), ("the px with no seam", fair)):
    if not rs: print("   %s: none" % nm); continue
    a = q(0, rs); b = q(1, rs); c = q(2, rs); d = q(3, rs); e = q(5, rs)
    print("   %s (%d): texels a px along x: least %.2f, middle %.2f, greatest %.2f | along y: %.2f, %.2f, %.2f | the area of one px in texels: %.1f, %.1f, %.1f | the greater length: %.2f, %.2f, %.2f = level log2 %.2f, %.2f, %.2f (RECKONED) | distinct texels touched by a px's samples: %d, %.0f, %d"
          % (nm, len(rs), a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], np.log2(d[0]), np.log2(d[1]), np.log2(d[2]), e[0], e[1], e[2]))
print("   per px of set A in its own order (x, y: along x, along y, area, miss in texels): " + " | ".join("%d,%d: %s" % (x, y, "not fitted" if r is None else "%.1f, %.1f, %.0f, %.1f" % (r[0], r[1], r[2], r[4])) for (y, x), r in zip(pxA, rowsP)))
md = float(np.median([r[3] for r in ok])); lo5, hi5 = (9.0, 16.0) if tier == "film" else (2.3, 4.0); H_ = lambda v: "HELD" if v else "FELL"
print("THE FORECAST AGAINST THE READ (%s): (T1) %d distinct texels (forecast %d): HELD | (T2) the box %d by %d (forecast %d to %d by %d to %d, either way round): %s | (T3) the middles red %.0f, green %.0f, blue %.0f (forecast red over green over blue): %s | (T4) judged by me from part (4) and the grep of the page's source, not by this tool | (T5) the middle of the greater length over the fitted px %.2f texels a px (forecast %.1f to %.1f): %s"
      % (tier, len(txA), want, big, small, lo2[0], lo2[1], hi2[0], hi2[1], H_(t2), med[0], med[1], med[2], H_(t3), md, lo5, hi5, H_(lo5 <= md <= hi5)))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
