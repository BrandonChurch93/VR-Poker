# gt3_px.py -- the count after the ONE film start of the lead's B7242; its rule, controls, the line for the cause and the forecast are
# gt3_words.txt (b3a2305a), pushed before any tool of it existed; this file is pushed BEFORE the start. It is gt2_px.py (f0ef5682) line
# for line (openwho.py's rule, unchanged, and lining_px.py's function lay) but for: this start's stills (gt3_stills), run 2's name (the
# placed film file drawn with the head casting nothing in the page's scene; the same head file for both runs), and the last lines (the
# line for the cause and the forecast of gt3_words.txt). It reads this start's four stills with their geo.json, my rough placed seat
# still (no new draw of rough) and the placed pair, all for reading only; it writes no file, makes nothing, draws nothing; it prints.
# No list is cut. The film file, 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt3_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt3_px.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
W, H = 1280, 720
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def lay(tris, ndc, side, det, zbuf, own, code):
    """tris (n,3) point numbers, ndc (m,3): every triangle laid on the px grid, the nearest at a px's middle wins; returns the count laid, dropped for its back, dropped for a point outside the depth's range"""
    X = (ndc[:, 0] + 1) * (W / 2); Y = (1 - ndc[:, 1]) * (H / 2); Z = ndc[:, 2]; laid = back = out = 0
    a = ndc[tris]; area = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1]); front = area * det > 0
    okz = np.isfinite(a).all(axis=(1, 2)) & (np.abs(a[:, :, 2]) <= 1).all(axis=1)
    for k in range(len(tris)):
        if not okz[k]: out += 1; continue
        if area[k] == 0 or (side == 0 and not front[k]) or (side == 1 and front[k]): back += 1; continue
        i0, i1, i2 = tris[k]; x0, y0, x1, y1, x2, y2 = X[i0], Y[i0], X[i1], Y[i1], X[i2], Y[i2]
        ja = max(int(np.ceil(min(x0, x1, x2) - 0.5)), 0); jb = min(int(np.floor(max(x0, x1, x2) - 0.5)), W - 1); ia = max(int(np.ceil(min(y0, y1, y2) - 0.5)), 0); ib = min(int(np.floor(max(y0, y1, y2) - 0.5)), H - 1)
        if ja > jb or ia > ib: continue
        px = np.arange(ja, jb + 1) + 0.5; py = (np.arange(ia, ib + 1) + 0.5)[:, None]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if d == 0: continue
        w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / d; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / d; w0 = 1 - w1 - w2
        z = w0 * Z[i0] + w1 * Z[i1] + w2 * Z[i2]; zb = zbuf[ia:ib + 1, ja:jb + 1]; hit = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z < zb)
        if hit.any(): zb[hit] = z[hit]; own[ia:ib + 1, ja:jb + 1][hit] = code[k]; laid += 1
    return laid, back, out
def counts(m, L):
    n = int(m.sum()); v = L[m]
    return (n, int((v < 16).sum()), int(((v >= 16) & (v < 32)).sum()), int(((v >= 32) & (v < 48)).sum()), int((v >= 48).sum()), float(v.mean()) if n else float("nan"))
FMT = "%d px | under 16: %d | 16 to under 32: %d | 32 to under 48: %d | 48 and over: %d | mean of the sum %.2f"
ORDER = ("0+5", "1", "2", "3", "3+4", "4", "5")
def read(tier, glb, still):
    """one still by openwho.py's rule: returns its opening's counts, its rows by kind, the map of kinds (px by px, -1 outside the opening), the picture, or None where the map is not read"""
    g = M.load(glb); h = g["head"]; nd = h["node"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); tp = part[T]
    name_of = dict((int(v), k) for k, v in nd["extras"]["partNumbers"].items())
    inner = ((tp >= 1) & (tp <= 5)).any(axis=1); kinds = []; code = np.ones(len(T), np.int16)
    for k in np.nonzero(inner)[0]:
        nm = "+".join(str(x) for x in sorted(set(int(x) for x in tp[k])))
        if nm not in kinds: kinds.append(nm)
        code[k] = 100 + kinds.index(nm)
    print("  STILL %s | %d B | sha256 %s" % (still, os.path.getsize(still), sha(still)))
    print("    its head file: %s | %d B | sha256 %s | %d points, %d triangles | kinds: %s" % (glb, os.path.getsize(glb), sha(glb), len(part), len(T), "; ".join("%s: %d" % (nm, int((code == 100 + i).sum())) for i, nm in sorted(enumerate(kinds), key=lambda e: e[1]))))
    geo = json.load(open(still + ".geo.json")); hm = [m for m in geo["meshes"] if m["name"] == "head"]
    same = len(hm) == 1 and hm[0]["points"] == len(part) and hm[0]["indexCount"] == T.size and hm[0]["indexSum"] == int(T.sum())
    print("    the page's head mesh is the file's by its points' count, its triangle list's length and sum: %s" % ("YES" if same else "NO"))
    if not same: print("    THE MAP IS NOT READ for this still."); return None
    zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int16)
    for mi, m in enumerate(geo["meshes"]):
        ndc = np.array(m["ndc"], float).reshape(-1, 3)
        if m["name"] == "head": tris = T; cd = code
        else: tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); cd = np.full(len(tris), 50 + mi, np.int16)
        if not m.get("visible", True): continue
        side = m["side"] if m["side"] in (0, 1, 2) else 2; lay(tris, ndc, side, m["det"], zbuf, own, cd)
    img = np.asarray(Image.open(still).convert("RGB")).astype(np.int16); L = 0.2126 * img[:, :, 0] + 0.7152 * img[:, :, 1] + 0.0722 * img[:, :, 2]
    opening = own >= 100; c = counts(opening, L); rows = {}; kmap = np.full((H, W), -1, np.int16); tot = 0
    print("    THE OPENING: " + FMT % c + " | under 32 in all: %d" % (c[1] + c[2]))
    for nm in ORDER:
        if nm in kinds: mk = own == 100 + kinds.index(nm)
        else: mk = np.zeros((H, W), bool)
        ck = counts(mk, L); rows[nm] = ck; tot += ck[0]; kmap[mk] = ORDER.index(nm)
        print("      kind %-5s (%s): " % (nm, " + ".join(name_of.get(int(x), "no name") for x in nm.split("+"))) + FMT % ck + " | under 32: %d" % (ck[1] + ck[2]))
    extra = [nm for nm in kinds if nm not in ORDER]
    print("      the kinds' px add to %d; the opening's px %d: %s%s" % (tot, c[0], "equal" if tot == c[0] else "NOT EQUAL", "" if not extra else " | KINDS NOT IN MY LIST: %s" % ", ".join(extra)))
    return c, rows, kmap, img
S = "/dev/shm/join1/gt3_stills"; PL = "public/assets/men/vince-head.film.glb"; CP = PL; RG = "public/assets/men/vince-head.rough.glb"
u32 = lambda r, ks: sum(r[k][1] + r[k][2] for k in ks); pxs = lambda r, ks: sum(r[k][0] for k in ks); GT = ("3", "3+4", "4")
print("ROUGH AS PLACED, from the seat (my held still; no new draw):")
RR = read("rough", RG, "/dev/shm/join1/lining_stills/rough_placed/vince_rough_seat_laugh_t60.png")
OUTC = {}
for view in ("seat", "close"):
    print("VIEW %s | RUN 1, film as placed:" % view); A = read("film", PL, "%s/film_placed/vince_film_%s_laugh_t60.png" % (S, view))
    print("VIEW %s | RUN 2, film with the head casting nothing:" % view); B = read("film", CP, "%s/film_nocast/vince_film_%s_laugh_t60.png" % (S, view))
    OUTC[view] = (A, B)
    if A is None or B is None: print("  VIEW %s: the two stills are NOT compared." % view); continue
    samemap = bool(np.array_equal(A[2], B[2])); d = (A[3] != B[3]).any(axis=2); dm = np.abs(A[3] - B[3]).max(axis=2); k = A[2]
    gt = np.isin(k, [ORDER.index(x) for x in GT]); oth = (k >= 0) & ~gt; out = k < 0
    print("  VIEW %s, run 1 against run 2: the two maps of kinds are the same px for px: %s" % (view, "YES" if samemap else "NO"))
    for nm_, mk in (("on the kinds 3, 3+4 and 4", gt), ("on the opening's other kinds", oth), ("outside the opening", out)):
        print("    px that differ in a channel %s: %d of %d | the greatest difference in a channel: %d" % (nm_, int((d & mk).sum()), int(mk.sum()), int(dm[mk].max()) if mk.any() else 0))
    for nm in ORDER:
        print("    kind %-5s: mean of the sum %.2f to %.2f | under 32: %d to %d of %d and %d px" % (nm, A[1][nm][5], B[1][nm][5], A[1][nm][1] + A[1][nm][2], B[1][nm][1] + B[1][nm][2], A[1][nm][0], B[1][nm][0]))
print("THE CONTROLS AND THE LINE FOR THE CAUSE (the seat):")
A, B = OUTC.get("seat", (None, None)); c1 = c2 = False; held = None
if A is None: print("    C1: NOT READ")
else:
    got = (A[0][0], A[0][1], A[0][1] + A[0][2]); c1 = got == (480, 47, 242)
    print("    C1 (run 1's seat still: opening, under 16, under 32 here %s against openwho.print.txt's (480, 47, 242)): %s" % (got, "HELD" if c1 else "NOT HELD"))
if A is None or B is None: print("    C2: NOT READ")
else:
    c2 = all(A[1][nm][0] == B[1][nm][0] for nm in ORDER) and A[0][0] == B[0][0]
    print("    C2 (run 2's seat still has run 1's px by kind: %s against %s): %s" % ([B[1][nm][0] for nm in ORDER], [A[1][nm][0] for nm in ORDER], "HELD" if c2 else "NOT HELD"))
if RR is not None: print("    rough as placed: under 32 on the kinds 3, 3+4 and 4: %d of %d px (%.1f of 100) | in the opening: %d" % (u32(RR[1], GT), pxs(RR[1], GT), 100.0 * u32(RR[1], GT) / max(pxs(RR[1], GT), 1), RR[0][1] + RR[0][2]))
if A is not None: print("    film as placed: under 32 on the kinds 3, 3+4 and 4: %d of %d px (%.1f of 100) | in the opening: %d" % (u32(A[1], GT), pxs(A[1], GT), 100.0 * u32(A[1], GT) / max(pxs(A[1], GT), 1), A[0][1] + A[0][2]))
if B is None: print("    film with the head casting nothing: NOT READ; S NOT READ; the forecast NOT READ")
else:
    n3 = u32(B[1], GT); p3 = pxs(B[1], GT); Sv = 100.0 * n3 / max(p3, 1); tot = B[0][1] + B[0][2]; g = u32(B[1], ("4",)); tg = u32(B[1], ("3+4",)); t = u32(B[1], ("3",)); li = u32(B[1], ("5",))
    print("    film with the head casting nothing: under 32 on the kinds 3, 3+4 and 4: %d of %d px: S = %.1f of 100 | in the opening: %d | by part: gums %d, tongue and gums %d, lining %d, tongue %d, the opening's other kinds %d" % (n3, p3, Sv, tot, g, tg, li, t, tot - g - tg - li - t))
    print("    THE LINE FOR THE CAUSE, as written before: %s" % ("130 or fewer under 32: the head's own shadow carries the larger part of film's 242 against rough's 79 at this pose from the seat" if tot <= 130 else ("131 to 199: a part; the rest NOT READ" if tot <= 199 else "200 or more: the head's own shadow is NOT the cause at this pose; the cause NOT READ")))
    print("THE FORECAST, line by line:")
    print("    F1 (run 1 reads again 480, 47, 242) and the maps of kinds the same: %s" % ("HELD" if c1 and c2 else "NOT HELD"))
    print("    F2 in all 130 or fewer: %s (%d) | gums 62 or fewer: %s (%d) | tongue and gums 40 or fewer: %s (%d) | tongue 8 or fewer: %s (%d) | lining 42 or fewer: %s (%d)" % ("HELD" if tot <= 130 else "NOT HELD", tot, "HELD" if g <= 62 else "NOT HELD", g, "HELD" if tg <= 40 else "NOT HELD", tg, "HELD" if t <= 8 else "NOT HELD", t, "HELD" if li <= 42 else "NOT HELD", li))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
