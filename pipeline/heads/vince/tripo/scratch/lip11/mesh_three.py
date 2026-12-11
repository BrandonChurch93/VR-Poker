"""mesh_three.py <rough|film> -- READ (3) of mesh_three_words.txt (pushed before this tool existed; the lead's B6470 (3) and (4)): by file, on
the placed pair, (i) the open edges of skin, (ii) the rows no triangle holds, (iii) rows 1058 and 3500, (iv) the mark mouthInside.
NO MEND: no file is written, no point, triangle or mark is changed; no draw; no bar.
HOW, written before any number of it exists: the head's rows, triangles, parts and the kept seat rest pose are taken by lip11_cost.py's
opening lines over seat_kinds_read.py's and shade_sum.py's, copied: h["P"] the rows at rest, h["T"] the triangles, h["part"] the part of each
row, the node's extras partNumbers, M.posed's rows at the kept seat rest, and shade_sum's X, Y for the seat's px (1280 x 720). "Skin" is
the part numbered skin; a skin triangle has all three corners in skin. An OPEN edge is a side held by exactly one skin triangle. It is
counted (A) by the rows' numbers as the file has them and (B) with rows standing at one and the same place at rest (the three stored
numbers equal) taken as one row. Distances are the file's units times 1000, said as mm. No line is cut."""
import sys, os, io, contextlib, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024)
print("mesh_three.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (sys.argv[1], free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SK = "/tmp/vh/u1/seat_kinds_read.py"; SS = "/tmp/vh/seam/shade_sum.py"; CAMC = "0,1.25,0.898,-0.827,1.26,0,13.3"; t00 = time.time()
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(SK).read(); i0 = src.index("import sys, os, io, contextlib, resource, time"); i1 = src.index('print("seat_kinds_read.py %s')
G = {"__name__": "mesh_three"}; exec(compile(src[i0:i1], SK, "exec"), G)
np = G["np"]; tier = G["tier"]; still = G["still"]; glb = G["glb"]; pose = G["pose"]; XA = G["XA"]; XB = G["XB"]; YA = G["YA_"]; S = G["S"]; L = G["L"]; cnt = G["cnt"]; head = G["head"]; ns = G["ns"]
K = G["K"]; sub = G["sub"]; T = G["T"]; uv = G["uv"]; Hh = G["Hh"]; Ww = G["Ww"]; Craw = np.asarray(ns["Craw"]); n = len(Craw)
print("the files: %s blob %s | %s blob %s | the head %s blob %s, %d B | the still %s sha256 %s | the pose %s blob %s" % (SK, gb(SK), SS, gb(SS), glb, gb(glb), os.path.getsize(glb), still, hashlib.sha256(open(still, "rb").read()).hexdigest(), pose, gb(pose)))
import json
h = ns["h"]; J = ns["j"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64); part = np.asarray(h["part"]); ex = h["node"]["extras"]; num = ex["partNumbers"]; sk = num["skin"]; N = len(P0)
Pp = np.asarray(ns["P"], float); SX = (np.asarray(ns["X"])[:N] + ns["x0b"]) / ns["S"]; SY = (np.asarray(ns["Y"])[:N] + ns["y0b"]) / ns["S"]; nm_ = {v: k for k, v in num.items()}; assert len(Pp) == N and len(part) == N
def runs(a):
    a = sorted(int(v) for v in a); out = []; i = 0
    while i < len(a):
        k = i
        while k + 1 < len(a) and a[k + 1] == a[k] + 1: k += 1
        out.append("%d" % a[i] if k == i else "%d..%d (%d)" % (a[i], a[k], k - i + 1)); i = k + 1
    return ", ".join(out) if out else "none"
print("######## (%s) THE HEAD'S MESH: %d rows, %d triangles; parts by number: %s | rows a part: %s" % (tier, N, len(T0), json.dumps(num), ", ".join("%s %d" % (nm_.get(int(p), "part %d" % p), int((part == p).sum())) for p in np.unique(part))))
skinT = (part[T0] == sk).all(1); anyS = (part[T0] == sk).any(1); TS = T0[skinT]
print("######## (%s) (i) OPEN EDGES OF SKIN: skin triangles (all three corners skin) %d; triangles with one or two corners in skin and the rest in another part: %d" % (tier, int(skinT.sum()), int((anyS & ~skinT).sum())))
_, wid = np.unique(P0, axis=0, return_inverse=True); wid = np.asarray(wid).ravel(); cntW = np.bincount(wid); dbl = cntW[wid] > 1
behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
def edges(Tx, tag):
    E = np.sort(np.vstack([Tx[:, [0, 1]], Tx[:, [1, 2]], Tx[:, [2, 0]]]), 1); raw = np.vstack([TS[:, [0, 1]], TS[:, [1, 2]], TS[:, [2, 0]]]); key = E[:, 0] * (N + 1) + E[:, 1]; flat = E[:, 0] == E[:, 1]
    uk, inv, c = np.unique(key, return_inverse=True, return_counts=True); one = (c[inv] == 1) & ~flat; ends = raw[one]; bb = behind[ends].all(1); ba = behind[ends].any(1)
    lens = np.linalg.norm(P0[ends[:, 0]] - P0[ends[:, 1]], axis=1) * 1000
    print("   (%s) distinct sides %d | OPEN (held by one skin triangle alone): %d | held by two: %d | by more than two: %d | sides whose two ends are one row: %d | of the open: both ends among the node's skinBehindTheLips %d, one end or both %d; their length at rest in mm: least %.2f, middle %.2f, greatest %.2f, sum %.1f"
          % (tag, len(uk), int(one.sum()), int((c == 2).sum()), int((c > 2).sum()), int(flat.sum()), int(bb.sum()), int(ba.sum()), lens.min() if len(lens) else 0, float(np.median(lens)) if len(lens) else 0, lens.max() if len(lens) else 0, lens.sum()))
    return np.unique(ends)
eA = edges(TS, "A, by the rows' numbers as the file has them"); eB = edges(wid[TS], "B, rows at one place at rest taken as one")
print("   skin rows standing at a place where another row of the head stands too: %d of %d skin rows (the head: %d of %d rows) | rows at an end of an open edge: (A) %d, (B) %d; (B)'s rows in runs: %s" % (int((dbl & (part == sk)).sum()), int((part == sk).sum()), int(dbl.sum()), N, len(eA), len(eB), runs(eB)))
used = np.zeros(N, bool); used[T0.ravel()] = True; un = np.nonzero(~used)[0]; usedS = np.zeros(N, bool); usedS[TS.ravel()] = True; unS = np.nonzero((part == sk) & ~usedS)[0]
print("######## (%s) (ii) ROWS NO TRIANGLE HOLDS: %d of %d rows: %s | their parts: %s | skin rows that no SKIN triangle holds: %d: %s" % (tier, len(un), N, runs(un), ", ".join("%s %d" % (nm_.get(int(p), "part %d" % p), int((part[un] == p).sum())) for p in np.unique(part[un])) if len(un) else "none", len(unS), runs(unS)))
if len(un): d0 = np.abs(P0[un]).max(); print("   those rows at rest: x %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f mm; as posed they move from rest by at most %.3f mm; standing at a place where another row stands: %d of them" % (P0[un, 0].min() * 1000, P0[un, 0].max() * 1000, P0[un, 1].min() * 1000, P0[un, 1].max() * 1000, P0[un, 2].min() * 1000, P0[un, 2].max() * 1000, np.linalg.norm(Pp[un] - P0[un], axis=1).max() * 1000, int(dbl[un].sum())))
a, b = 1058, 3500
print("######## (%s) (iii) ROWS %d AND %d:" % (tier, a, b))
if b >= N: print("   the head has %d rows: row %d is not in it" % (N, b))
else:
    for r in (a, b): print("   row %d: part %s | at rest %.3f, %.3f, %.3f mm | as posed %.3f, %.3f, %.3f mm | the seat's px %.1f, %.1f | rows at its place at rest: %s | held by %d triangles (%d of them skin) | among skinBehindTheLips: %s"
                           % (r, nm_.get(int(part[r]), "part %d" % part[r]), P0[r, 0] * 1000, P0[r, 1] * 1000, P0[r, 2] * 1000, Pp[r, 0] * 1000, Pp[r, 1] * 1000, Pp[r, 2] * 1000, SX[r], SY[r], runs(np.nonzero(wid == wid[r])[0]), int((T0 == r).any(1).sum()), int((TS == r).any(1).sum()), bool(behind[r])))
    dr = np.linalg.norm(P0[a] - P0[b]) * 1000; dp = np.linalg.norm(Pp[a] - Pp[b]) * 1000; mv = (Pp - P0) * 1000
    print("   apart at rest: %.3f mm (one place: %s) | apart as posed at the kept seat rest: %.3f mm | each row's move from rest as posed: row %d %.3f, %.3f, %.3f mm; row %d %.3f, %.3f, %.3f mm | apart in the seat's px: %.2f"
          % (dr, bool(wid[a] == wid[b]), dp, a, mv[a, 0], mv[a, 1], mv[a, 2], b, mv[b, 0], mv[b, 1], mv[b, 2], float(np.hypot(SX[a] - SX[b], SY[a] - SY[b]))))
found = []
def walk(o, path):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == "mouthInside": found.append((path + "." + k, json.dumps(v)[:300]))
            walk(v, path + "." + k)
    elif isinstance(o, list):
        for i, v in enumerate(o): walk(v, "%s[%d]" % (path, i))
walk(J, "json")
print("######## (%s) (iv) THE MARK: the key mouthInside stands at %d place(s) in the file's JSON%s" % (tier, len(found), "".join(" | %s = %s" % f for f in found)))
for kind_ in ("scenes", "nodes", "meshes", "materials"):
    print("   extras of the file's %s: %s" % (kind_, " | ".join("%d %s: %s" % (i, json.dumps(o.get("name")), ("keys " + ", ".join(sorted(o["extras"].keys()))) if isinstance(o.get("extras"), dict) else ("none" if "extras" not in o else "not a table")) for i, o in enumerate(J.get(kind_, [])))))
print("   the asset: %s | the head's node is node %s, its mesh %d" % (json.dumps(J.get("asset")), json.dumps(h["node"].get("name")), h["node"]["mesh"]))
print("THE FORECAST AGAINST THE READ (%s): judged by me from the lines above and said in the mail; this tool judges none." % tier)
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
