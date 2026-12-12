"""most12_count.py -- the read of the lead's B7006 (3), from the stills of the ONE start of most12_words.txt (pushed before this tool
existed; C1, C2). Reads the stills and weights.jsonl of /dev/shm/join1/most12_stills and nothing else: no head file, no approved picture.
Writes nothing but its print. The counting lines are most24_sheet.py's section (1), with the pose in the place of the face. No word is said
on how a still reads; a count is a count of px and no bar."""
import sys, os, json, hashlib, shutil, time, resource
sys.dont_write_bytecode = True
t0 = time.time()
free0 = shutil.disk_usage("/").free // (1024 * 1024)
print("most12_count.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free0 < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
S = "/dev/shm/join1/most12_stills"; TIER = "rough"; SIDES = ("placed", "scratch"); VIEWS = ("close", "seat")
CUT = {"close": (240, 879, 320, 719), "seat": (531, 730, 230, 429)}; BOX = (599, 663, 355, 382)   # x0, x1, y0, y1, both ends in
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()

# ---- (0) weights.jsonl: the order of the stills as the drawer wrote them, and the page's own read back
rows = [json.loads(l) for l in open(S + "/weights.jsonl") if l.strip()]
W = {}; order = []
for r in rows:
    k = (r["side"], r["view"], r["pose"]); W[k] = r
    if (r["view"], r["pose"]) not in order: order.append((r["view"], r["pose"]))
pngs = sorted(f for f in os.listdir(S) if f.endswith(".png"))
print("######## (0) THE STILLS READ (%s): %d PNG files, %d lines of weights.jsonl, %d pairs of view and pose named there" % (S, len(pngs), len(rows), len(order)))
A = {}; n = 0; ok = True; lone = []
for (v, p) in order:
    for s in SIDES:
        f = "%s/%s_%s_%s_%s.png" % (S, TIER, s, v, p)
        if not os.path.exists(f): lone.append((s, v, p)); ok = False; continue
        im = Image.open(f); a = np.asarray(im.convert("RGB")); A[(s, v, p)] = a; n += 1
        if a.shape != (720, 1280, 3): ok = False
        r = W.get((s, v, p), {})
        print("   %s | %d B | sha256 %s | %d x %d px, mode %s | drawn in %.1f s | source: %s" % (os.path.basename(f), os.path.getsize(f), sha(f), a.shape[1], a.shape[0], im.mode, r.get("seconds", -1), r.get("source")))
print("C1 (every still the start wrote is read, each 1280 x 720, each pose with both files' stills): PNG files %d, read %d, a view and pose with one file's still missing: %d %s : %s"
      % (len(pngs), n, len(lone), lone if lone else "", "HELD" if ok and n == len(pngs) and n == 2 * len(order) else "NOT HELD"))

# ---- (1) the counts
print("######## (1) THE COUNTS, pose by pose: px that differ between the placed file's and the scratch file's still (any channel, any amount). The cut: close x %d..%d, y %d..%d; seat x %d..%d, y %d..%d. The mouth's box (seat stills alone): x %d..%d, y %d..%d, the box of the film's seat laugh still, used for every pose (a limit: it is not laid anew for a pose)."
      % (CUT["close"] + CUT["seat"] + BOX))
for (v, p) in order:
    if (("placed", v, p) not in A) or (("scratch", v, p) not in A): print("   %-5s %-16s: NOT READ, a still is missing" % (v, p)); continue
    a = A[("placed", v, p)].astype(int); b = A[("scratch", v, p)].astype(int); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d)
    x0, x1, y0, y1 = CUT[v]; inc = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    line = "   %-5s %-16s: differ in the whole still %6d of %d px; in the cut %6d of %d px (outside the cut %d); the greatest difference %3d levels" % (v, p, len(xs), d.size, int(inc.sum()), (x1 - x0 + 1) * (y1 - y0 + 1), int((~inc).sum()), int(d.max()))
    if len(xs): line += "; they lie in x %d..%d, y %d..%d (a patch %d x %d px)" % (xs.min(), xs.max(), ys.min(), ys.max(), xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)
    if v == "seat":
        bx0, bx1, by0, by1 = BOX; inb = (xs >= bx0) & (xs <= bx1) & (ys >= by0) & (ys <= by1)
        lum = (b.sum(2) - a.sum(2))[ys[inb], xs[inb]]
        line += " | INSIDE the mouth's box (%d px): %d differ, of them %d lighter on the scratch still, %d darker, %d the same sum; the greatest difference inside %d levels" % (
            (bx1 - bx0 + 1) * (by1 - by0 + 1), int(inb.sum()), int((lum > 0).sum()), int((lum < 0).sum()), int((lum == 0).sum()), int(d[ys[inb], xs[inb]].max()) if inb.any() else 0)
    print(line)

# ---- (2) the toothpick's place, read from the page after each still (weights.jsonl, stickM), in mm, both files
print("######## (2) THE TOOTHPICK'S PLACE read back from the page after each still (stickM of weights.jsonl), mm; beside it the place the bench asked for and how far apart they are; the two files' places apart")
mm3 = lambda t: "(%.2f, %.2f, %.2f)" % tuple(1000.0 * x for x in t) if t else "none"
far = lambda a, b: 1000.0 * float(np.linalg.norm(np.array(a) - np.array(b))) if (a and b) else float("nan")
for (v, p) in order:
    rp = W.get(("placed", v, p), {}); rs = W.get(("scratch", v, p), {})
    print("   %-5s %-16s: placed %s (asked %s, apart %.6f mm; bench laid %s time(s); weight off %s) | scratch %s (asked %s, apart %.6f mm; bench laid %s time(s); weight off %s) | scratch from placed %.2f mm"
          % (v, p, mm3(rp.get("stickM")), mm3(rp.get("askedStickM")), far(rp.get("stickM"), rp.get("askedStickM")), rp.get("laid"), rp.get("weightOff"),
             mm3(rs.get("stickM")), mm3(rs.get("askedStickM")), far(rs.get("stickM"), rs.get("askedStickM")), rs.get("laid"), rs.get("weightOff"), far(rp.get("stickM"), rs.get("stickM"))))

# ---- (3) the weights that stood on the head at each still, by name (not 0), the placed file's line; and whether the scratch file's are the same
print("######## (3) THE WEIGHTS that stood on the head (shapes of weights.jsonl, not 0), the placed file's still; and whether the scratch file's still has the same names and numbers")
for (v, p) in order:
    if v != "seat": continue
    rp = W.get(("placed", v, p), {}).get("shapes") or {}; rs = W.get(("scratch", v, p), {}).get("shapes") or {}
    print("   %-16s: %s | the scratch file's the same: %s" % (p, ", ".join("%s %.4g" % (k, rp[k]) for k in sorted(rp)), "YES" if rp == rs else "NO"))

peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free1 = shutil.disk_usage("/").free // (1024 * 1024); dt = time.time() - t0
print("C2 (inside 60 s, peak under 1,000 MB, root's free MB after as before): %.1f s, peak %d MB, root %d to %d MB : %s" % (dt, peak, free0, free1, "HELD" if dt < 60 and peak < 1000 and free1 == free0 else "NOT HELD"))
