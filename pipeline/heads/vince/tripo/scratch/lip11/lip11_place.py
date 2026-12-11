"""lip11_place.py <rough|film> -- READ TWO of lip11_three_words.txt (pushed before this tool existed; the lead's B6376 (5)(a)): by place, what
the reader's skin rows fall on in the 11 middle columns. A READ BY FILES of the placed pair at the kept seat rest. No make, no draw, no test;
it writes nothing; it has no bar and names no part by the mesh (the mesh names none): it gives places and facings.
HOW, written before any number of it exists: the raster, the line's row, each column's line px and the rest place of what shows are
lip11_read.py's lines over seat_kinds_read.py's, copied; mm are from the middle rest place of the line px of the 11 middle columns (y up =
"over", z = "before"). THE PROFILE: the skin's points not behind the lips with |x| under 4 mm at rest; in steps of 2 mm of y the greatest z.
The foremost point = the skin's point of greatest rest z. THE CORNER = the step of least z between 5 mm over the line and the foremost
point's step. A FACING = the mean over a px's samples of the rest triangles' unit normals by their own winding, its y part (-1 = straight
down, 0 = level) and z part; CONTROL: the share of the head's samples in the box whose normal, turned by the world matrix, faces the seat's
eye (it should be near 100 of 100 if the winding is outward). Per k of 1 to 14 rows over the line's px, over the 11 middle columns: the
middle mm over, mm before, and the facing. The two eyeballs' places are the file's own nodes'.
THE FORECAST (P1) to (P3) is judged by the last line. No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("lip11_place.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "lip11_place"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; glb = G["glb"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]; sub = G["sub"]; T = G["T"]
print("the files: %s blob %s | the head %s blob %s, %d B | the still %s sha256 %s" % (SK, gb(SK), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest()))
mid = list(range(XA + 13, XA + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
assert ya - 2 >= YA and yb <= G["YB_"] and (cnt[ya - 2 - YA:yb + 1 - YA, :] > 0).all()
Y1 = []
for x in range(XA, XB + 1): cc = list(range(row - 2, row + 3)); Y1.append(cc[int(np.argmin([L[y, x] for y in cc]))])
med = lambda v: float(np.median(v)); fm = lambda v, f: " ".join(format(a_, f) for a_ in v)
R0 = np.asarray(ns["g"]["head"]["P"], float); n = len(R0); Mw = ns["Mw"]; sc = float(np.linalg.norm(Mw[:3, 0])); a = G["a"]; b = G["b"]; c = G["c"]; wa = G["wa"]; wb = G["wb"]; wc = G["wc"]; ws = G["ws"]; h = G["h"]; w = G["w"]
Rr = np.where(head[..., None], (wa[..., None] * R0[a] + wb[..., None] * R0[b] + wc[..., None] * R0[c]) / ws[..., None], 0.0); dv = np.maximum(cnt, 1)[..., None]
RP = Rr.reshape(h, S, w, S, 3).sum((1, 3)) / dv
ok = (T < n).all(1); Tn = np.zeros((len(T), 3)); cr = np.cross(R0[T[ok, 1]] - R0[T[ok, 0]], R0[T[ok, 2]] - R0[T[ok, 0]]); Tn[ok] = cr / np.maximum(np.linalg.norm(cr, axis=1), 1e-20)[:, None]
Ns = np.where(head[..., None], Tn[np.where(head, sub, 0)], 0.0); NP = Ns.reshape(h, S, w, S, 3).sum((1, 3)) / dv
Nw = Ns[head] @ (Mw[:3, :3] / sc).T; facing = float((Nw @ ns["f"] < 0).mean())
lm = np.array([RP[Y1[i] - YA, i] for i in range(13, 24)]); lmy = med(lm[:, 1]); lmz = med(lm[:, 2]); K_ = sc * 1000.0
print("######## (%s) the line px of the 11 middle columns, the middle rest place: y %.4f, z %.4f; the head's scale %.4f; the line's row y %d; the reader's skin rows y %d..%d | CONTROL: of the head's samples in the box, facing the seat's eye by their triangles' winding: %.1f of 100"
      % (tier, lmy, lmz, sc, row, ya, ya + 2, 100 * facing))
part = np.asarray(ns["part"]); num = ns["num"]; behind = ns["behind"]; skn = (part == num["skin"]) & ~behind; sk = np.where(part == num["skin"])[0]; tip = int(sk[int(np.argmax(R0[sk, 2]))])
tipy = (R0[tip, 1] - lmy) * K_; tipz = (R0[tip, 2] - lmz) * K_; pm = skn & (np.abs(R0[:, 0]) * K_ < 4.0); py_ = (R0[pm, 1] - lmy) * K_; pz_ = (R0[pm, 2] - lmz) * K_
prof = []
for y0 in range(-10, 112, 2):
    s_ = (py_ >= y0) & (py_ < y0 + 2); prof.append((y0, float(pz_[s_].max()) if s_.any() else None, int(s_.sum())))
print("######## (%s) THE PROFILE: the skin's points not behind the lips with |x| under 4 mm: %d; per step of 2 mm over the line (its lower edge), the greatest mm before the line (and the points in the step):" % (tier, int(pm.sum())))
print("   " + " | ".join("%+d: %s (%d)" % (y0, "none" if z_ is None else "%.1f" % z_, k_) for y0, z_, k_ in prof))
btw = [(y0, z_) for y0, z_, k_ in prof if z_ is not None and 5 <= y0 and y0 + 2 <= tipy]; cy, cz = min(btw, key=lambda v: v[1]); lipf = max([(y0, z_) for y0, z_, k_ in prof if z_ is not None and 0 <= y0 < cy], key=lambda v: v[1])
print("   the foremost point: point %d, %.1f mm over the line and %.1f mm before it | THE CORNER (least z between 5 mm over and the foremost point's step): the step from %d mm over, %.1f mm before the line | between the line and the corner the foremost step: from %d mm over, %.1f mm before"
      % (tip, tipy, tipz, cy, cz, lipf[0], lipf[1]))
for nd in ns["j"]["nodes"]:
    if str(nd.get("name", "")).startswith("eyeball_"): tr = nd.get("translation", [0, 0, 0]); print("   %s by the file's node: x %.1f mm, %.1f mm over the line, %.1f mm before it" % (nd["name"], tr[0] * K_, (tr[1] - lmy) * K_, (tr[2] - lmz) * K_))
def at(y, i, ax): return (RP[y - YA, i, ax] - (lmy if ax == 1 else lmz if ax == 2 else 0.0)) * K_
sy = [float(np.mean([at(y, i, 1) for y in range(ya, ya + 3)])) for i in range(28)]; sz = [float(np.mean([at(y, i, 2) for y in range(ya, ya + 3)])) for i in range(28)]; sx = [float(np.mean([at(y, i, 0) for y in range(ya, ya + 3)])) for i in range(28)]
sny = [float(np.mean([NP[y - YA, i, 1] for y in range(ya, ya + 3)])) for i in range(28)]; snz = [float(np.mean([NP[y - YA, i, 2] for y in range(ya, ya + 3)])) for i in range(28)]
any_ = [float(np.mean([NP[Y1[i] - k - YA, i, 1] for k in (2, 3, 4)])) for i in range(28)]
print("######## (%s) THE READER'S SKIN ROWS, per column x %d..%d (the mean of the three rows):" % (tier, XA, XB))
for nm, v, f_ in (("x at rest, mm        ", sx, "6.1f"), ("mm over the line     ", sy, "6.1f"), ("mm before the line   ", sz, "6.1f"), ("the facing's y part  ", sny, "6.2f"), ("the facing's z part  ", snz, "6.2f"), ("SET A's facing y part", any_, "6.2f")):
    print("   %s " % nm + fm(v, f_) + " | the 11 middle: least %.2f, middle %.2f, greatest %.2f | the other 17: middle %.2f" % (min(v[13:24]), med(v[13:24]), max(v[13:24]), med(v[:13] + v[24:])))
print("######## (%s) PER k ROWS OVER THE LINE'S PX, the middle over the 11 middle columns: mm over the line, mm before the line, the facing's y part, the facing's z part; and whether the middle stands over the corner's step (%d mm):" % (tier, cy))
firstover = None
for k in range(1, 15):
    yy = med([at(Y1[i] - k, i, 1) for i in range(13, 24)]); zz = med([at(Y1[i] - k, i, 2) for i in range(13, 24)]); ny_ = med([NP[Y1[i] - k - YA, i, 1] for i in range(13, 24)]); nz_ = med([NP[Y1[i] - k - YA, i, 2] for i in range(13, 24)])
    ov = yy >= cy
    if ov and firstover is None: firstover = k
    print("   k %2d: %5.1f over, %5.1f before, facing y %+.2f, z %+.2f | %s" % (k, yy, zz, ny_, nz_, "OVER the corner" if ov else "under the corner"))
smy = med(sy[13:24]); p1 = 12 <= cy <= 24; p2 = cy < smy < tipy; p3 = med(sny[13:24]) < -0.30 and med(any_[13:24]) > -0.30
print("BY PLACE (%s): the reader's skin rows in the 11 middle columns stand a middle of %.1f mm over the line and %.1f mm before it: %s the corner (from %d mm over) and %s the foremost point (%.1f mm over); the first k whose middle stands over the corner: %s; the reader's skin rows are k 12 to 14"
      % (tier, smy, med(sz[13:24]), "OVER" if smy >= cy else "UNDER", cy, "UNDER" if smy < tipy else "OVER", tipy, firstover))
H_ = lambda v: "HELD" if v else "FELL"
print("THE FORECAST AGAINST THE READ (%s): (P1) the corner's step from %d mm over: %s | (P2) the skin rows %.1f mm over, between %d and %.1f: %s | (P3) the facing's y part, the middle of the 11 middle columns: skin rows %.2f, set A %.2f: %s"
      % (tier, cy, H_(p1), smy, cy, tipy, H_(p2), med(sny[13:24]), med(any_[13:24]), H_(p3)))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
