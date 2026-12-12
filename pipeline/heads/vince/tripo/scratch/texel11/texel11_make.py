"""texel11_make.py film -- THE MAKE of the trial "texel 11" (texel11_bars.txt, pushed before this tool existed; the lead's B6630 (4)).
A TRIAL: its one file is written to /dev/shm/texel11/pair/vince-head.film.glb and nowhere else; no file of the clone is written.
HOW, written before any number of it exists: the seat's raster at the kept seat rest and set A (the px 2, 3, 4 over the lips' line in
the 28 columns; its texels) are lip11_paper.py's and lip11_cost.py's lines over seat_kinds_read.py's, copied. The factor for q + 6.0 is
found again by lip11_paper.py's lines and held against 0.7080 to 4 places (else STOP). Set A's texels must count 3,500 (else STOP).
The picture is decoded by PIL; CONTROL: written again unpainted with its own tables and sampling and optimize it must read 357,625 B
(else STOP). On set A's texels alone: red kept, green and blue each lin() times f, enc(), rounded to a byte. The painted picture is
written the same way. If it is longer than the picture now or its length has another count of digits: STOP, no file. Else the file is
the placed file with the new picture laid in the old one's place, zeros after it up to the old length, and the one number
"byteLength" of that place written again. Then the file written is read back: its length, the bytes that differ outside the
picture's place, the picture decoded from it. No line is cut."""
import sys, os, io, re, json, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
assert len(sys.argv) == 2 and sys.argv[1] == "film", "film alone"
free = shutil.disk_usage("/").free // (1024 * 1024)
print("texel11_make.py film | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; OUT = "/dev/shm/texel11/pair/vince-head.film.glb"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "texel11_make"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; glb = G["glb"]; pose = G["pose"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; U = G["U"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; uv = G["uv"]; Hh = G["Hh"]; Ww = G["Ww"]; lin = G["lin"]; enc = G["enc"]; qof = G["qof"]; lum = G["lum"]
print("the files: %s blob %s | the head %s blob %s, %d B | the still %s sha256 %s | the pose %s blob %s" % (SK, gb(SK), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest(), pose, gb(pose)))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= G["YB_"] and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
Y1 = []
for x in range(XA, XB + 1): cc = list(range(row - 2, row + 3)); Y1.append(cc[int(np.argmin([L[y, x] for y in cc]))])
m = np.zeros(K.shape, bool); pxs = []
for i in range(XB - XA + 1):
    for k in (2, 3, 4): y = Y1[i] - k - YA; m[y * S:(y + 1) * S, i * S:(i + 1) * S] = True; pxs.append((y, i))
mh = m & head; ty = np.clip((uv[..., 1][mh] * Hh).astype(int), 0, Hh - 1); tx = np.clip((uv[..., 0][mh] * Ww).astype(int), 0, Ww - 1); txA = np.unique(ty.astype(np.int64) * Ww + tx)
mA = np.median(np.array([U[y, i] for y, i in pxs]), 0); q0 = qof(mA)
def laid(f): l_ = lin(np.array(mA, float)); return enc(np.array([l_[0], l_[1] * f, l_[2] * f]))
lo, hi = 0.0, 1.0
for _ in range(60):
    f = (lo + hi) / 2
    if qof(laid(f)) > q0 + 6.0: lo = f
    else: hi = f
print("######## SET A: the line's row y %d | %d px, %d distinct texels (the bars' file: 84 and 3,500) | its middle unlit colour R %.1f, G %.1f, B %.1f, q %.2f | THE FACTOR for q + 6.0: %.4f (the bars' file: 0.7080)" % (row, len(pxs), len(txA), mA[0], mA[1], mA[2], q0, f))
if len(pxs) != 84 or len(txA) != 3500 or "%.4f" % f != "0.7080": print("STOP: set A or the factor is not as the bars' file has it. No file is written."); sys.exit(4)
from PIL import Image, JpegImagePlugin
iv = ns["iv"]; raw = open(glb, "rb").read(); nj = int.from_bytes(raw[12:16], "little"); jtxt = raw[20:20 + nj]; b0 = 20 + nj + 8; bin_ = raw[b0:]; off = iv.get("byteOffset", 0); nold = iv["byteLength"]; jb = bytes(bin_[off:off + nold])
im = Image.open(io.BytesIO(jb)); qt = im.quantization; samp = JpegImagePlugin.get_sampling(im); old_ = np.asarray(im.convert("RGB")).copy(); assert old_.shape == (Hh, Ww, 3) and old_.dtype == np.uint8
def write(a): buf = io.BytesIO(); Image.fromarray(a).save(buf, "JPEG", qtables=qt, subsampling=samp, optimize=True); return buf.getvalue()
dec = lambda b: np.asarray(Image.open(io.BytesIO(b)).convert("RGB")).astype(np.int16)
c0 = write(old_)
print("######## THE PICTURE now: %d B at the place %d of the file's second part, format %s, %d x %d, sampling code %s, %d quantisation table(s) | CONTROL, written again unpainted with optimize: %d B (the bars' file: 357,625 B)" % (nold, off, im.format, im.size[0], im.size[1], samp, len(qt), len(c0)))
if len(c0) != 357625: print("STOP: the control of the writing does not read 357,625 B. No file is written."); sys.exit(5)
new = old_.copy(); fl = new.reshape(-1, 3); before = fl[txA].astype(float)
fl[txA, 1] = np.clip(np.rint(enc(lin(before[:, 1]) * f)), 0, 255).astype(np.uint8); fl[txA, 2] = np.clip(np.rint(enc(lin(before[:, 2]) * f)), 0, 255).astype(np.uint8)
med = lambda a: "%.0f, %.0f, %.0f" % tuple(np.median(a, 0))
print("######## THE PAINT, before any writing: set A's %d texels, the middles of red, green, blue: now %s; painted %s | texels changed by the paint: %d; texels outside set A changed by the paint: %d" % (len(txA), med(before), med(fl[txA]), int((new != old_).any(2).sum()), int((new != old_).any(2).sum()) - int((fl[txA] != old_.reshape(-1, 3)[txA]).any(1).sum())))
nb = write(new); zeros = nold - len(nb)
print("######## THE PAINTED PICTURE WRITTEN: %d B (%+d B against the picture now; %+d B against the unpainted writing) | the place holds %d B: %s" % (len(nb), len(nb) - nold, len(nb) - len(c0), nold, ("zeros after it %d B" % zeros) if zeros >= 0 else "TOO LONG"))
if zeros < 0 or len(str(len(nb))) != len(str(nold)): print("STOP: the painted picture does not fit the old one's place or its length has another count of digits. No file is written."); sys.exit(6)
pat = re.compile(rb'"byteLength"\s*:\s*' + str(nold).encode() + rb'(?![0-9])'); hits = pat.findall(jtxt)
if len(hits) != 1: print("STOP: the picture's length stands %d times in the file's words, not once. No file is written." % len(hits)); sys.exit(7)
jnew = pat.sub(lambda mo: mo.group(0)[:-len(str(nold))] + str(len(nb)).encode(), jtxt); assert len(jnew) == len(jtxt)
out = raw[:20] + jnew + raw[20 + nj:b0] + bytes(bin_[:off]) + nb + bytes(zeros) + bytes(bin_[off + nold:])
os.makedirs(os.path.dirname(OUT), exist_ok=True); open(OUT, "wb").write(out)
back = open(OUT, "rb").read(); a_ = np.frombuffer(raw, np.uint8); b_ = np.frombuffer(back, np.uint8) if len(back) == len(raw) else None
print("######## THE FILE WRITTEN: %s | %d B (the placed file %d B; the limit 10,000,000 B; bytes added %d; spare as before %d B) | blob %s | sha256 %s" % (OUT, len(back), len(raw), len(back) - len(raw), 10000000 - len(back), gb(OUT), hashlib.sha256(back).hexdigest()))
if b_ is not None:
    d_ = np.nonzero(a_ != b_)[0]; s0 = b0 + off; outside = d_[(d_ < s0) | (d_ >= s0 + nold)]
    print("   bytes that differ from the placed file: %d in all; outside the picture's place: %d, all inside the file's words (bytes 20 to %d): %s | a file written tight would be %d B shorter" % (len(d_), len(outside), 20 + nj - 1, "YES" if ((outside >= 20) & (outside < 20 + nj)).all() else "NO", zeros // 4 * 4))
j2 = json.loads(back[20:20 + int.from_bytes(back[12:16], "little")].decode()); ivs = [v for v in j2["bufferViews"] if v.get("byteOffset", 0) == off]; assert len(ivs) == 1 and ivs[0]["byteLength"] == len(nb)
got = dec(back[b0 + off:b0 + off + ivs[0]["byteLength"]]); o16 = old_.astype(np.int16); d = np.abs(got - o16).max(2).ravel(); inA = np.zeros(Hh * Ww, bool); inA[txA] = True; gA = got.reshape(-1, 3)[txA]
print("######## THE PICTURE READ BACK FROM THE FILE WRITTEN (%d x %d): the same as the painted writing decoded: %s | set A's texels, the middles of red, green, blue: %s (the paint asked %s; now %s) | q of those middles %.2f (now %.2f)" % (got.shape[1], got.shape[0], "YES" if (got == dec(nb)).all() else "NO", med(gA), med(fl[txA]), med(before), qof(np.median(gA, 0)), qof(np.median(before, 0))))
print("   set A's texels: green differs from the paint asked by more than 2 levels on %d of %d, the greatest %d | texels OUTSIDE set A that differ from the picture now: %d of %d (%.1f of 100), by more than 2 levels %d, the greatest %d levels | by the unpainted writing alone (the control), more than 2 levels: %d, the greatest %d"
      % (int((np.abs(gA[:, 1] - fl[txA, 1].astype(np.int16)) > 2).sum()), len(txA), int(np.abs(gA[:, 1] - fl[txA, 1].astype(np.int16)).max()), int((d[~inA] > 0).sum()), int((~inA).sum()), 100.0 * (d[~inA] > 0).mean(), int((d[~inA] > 2).sum()), int(d[~inA].max()), int((np.abs(dec(c0) - o16).max(2) > 2).sum()), int(np.abs(dec(c0) - o16).max())))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
