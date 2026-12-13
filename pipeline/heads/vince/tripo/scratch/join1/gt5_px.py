# gt5_px.py -- the count after the ONE film start of the lead's B7287 (2); its measures, controls, the line for the cause and the
# forecast are gt5_words.txt (e05b0f71), pushed before any tool of it existed; this file is pushed BEFORE the start. Its lines down
# to the function read() are gt4_px.py's (82d87248) letter for letter but for the tool's name in its first print (openwho.py's rule,
# unchanged). It reads this start's six stills with their geo.json, each run's shade.jsonl and cast.jsonl, the held stills of film
# as it stands (gt4_stills/film_placed) with theirs, f2b_marks.txt (the film box's four marks, read, not typed) and the placed film
# file, all for reading only; it writes no file, makes nothing, draws nothing; it prints. No list is cut. The film file,
# 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt5_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt5_px.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
PL = "public/assets/men/vince-head.film.glb"
DIRS = {"held": "/dev/shm/join1/gt4_stills/film_placed", "saloff": "/dev/shm/join1/gt5_stills/film_saloff", "vinceoff": "/dev/shm/join1/gt5_stills/film_vinceoff", "donnieoff": "/dev/shm/join1/gt5_stills/film_donnieoff"}
NAMED = {"saloff": "world.light.man-top-sal", "vinceoff": "world.light.man-top-vince", "donnieoff": "world.light.man-top-donnie"}
RUNS = (("held", "HELD, film as it stands (gt4's run 1)"), ("saloff", "RUN 1, Sal's top light's shadow off"), ("vinceoff", "RUN 2, Vince's top light's shadow off"), ("donnieoff", "RUN 3, Donnie's top light's shadow off"))
MF = "/dev/shm/join1/f2b_marks.txt"; raw = open(MF, "rb").read(); BOX = None
for ln in raw.decode().split("\n"):
    w = ln.split()
    if w[:2] == ["MARK", "film"]: BOX = tuple(int(x) for x in w[2:6])
print("the film box's marks: %s | git blob %s | xL xR yU yD = %s" % (MF, hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest(), BOX))
print("THE SWITCH READ BACK (each run's shade.jsonl and cast.jsonl, every still; the held stills' beside):")
SH = {}; CA = {}
for side, label in RUNS:
    SH[side] = []; CA[side] = []
    for nm in ("shade.jsonl", "cast.jsonl"):
        p = "%s/%s" % (DIRS[side], nm)
        if not os.path.exists(p): print("  %s: %s is not there" % (label, p)); continue
        for ln in open(p):
            if not ln.strip(): continue
            j = json.loads(ln)
            if nm == "shade.jsonl":
                SH[side].append(j); print("  %s | %s | the switch \"%s\" | set by the drawer (name, the strength it found): %s | lights that cast (name, strength, shadow's strength, px): %s" % (label, os.path.basename(j["cell"]), j.get("switch"), j.get("set"), j.get("lights")))
            else: CA[side].append(j.get("meshes")); print("  %s | %s | the head's meshes (name, casts, receives): %s" % (label, os.path.basename(j["cell"]), j.get("meshes")))
def strengths(j): return dict((l[0], l[2]) for l in j.get("lights") or [])
k3 = "NOT READ"; k4c = "NOT READ"
if all(len(SH[s]) == 2 for s, _ in RUNS):
    base = strengths(SH["held"][0]); ok = all(strengths(j) == base for j in SH["held"]) and all(v not in (0, None) for v in base.values()) and all(n in base for n in NAMED.values()) and "world.light.lamp" in base
    for side in NAMED:
        for j in SH[side]:
            st = strengths(j); ok = ok and sorted(st) == sorted(base) and all((st[n] == 0) if n == NAMED[side] else (st[n] == base[n]) for n in st)
    k3 = "HELD" if ok else "NOT HELD"
    print("  the held stills' shadow strengths: %s" % sorted(base.items()))
if all(len(CA[s]) == 2 for s, _ in RUNS): k4c = "HELD" if all(m == CA["held"][0] for s, _ in RUNS for m in CA[s]) else "NOT HELD"
print("  K3 (in every still of each run the ONE named top light's shadow strength 0 and every other light's as in the held stills): %s" % k3)
print("  K4, the head's meshes' cast flags in every still as in the held stills: %s" % k4c)
def boxshare(R):
    xL, xR, yU, yD = BOX; im = R[3][yU:yD + 1, xL:xR + 1].astype(np.float64); L = 0.2126 * im[:, :, 0] + 0.7152 * im[:, :, 1] + 0.0722 * im[:, :, 2]
    return int(L.size), int((L < 32).sum())
OUTC = {}; DIFF = {}
for view in ("seat", "close"):
    OUTC[view] = {}
    for side, label in RUNS:
        print("VIEW %s | %s:" % (view, label)); OUTC[view][side] = read("film", PL, "%s/vince_film_%s_laugh_t60.png" % (DIRS[side], view))
    A = OUTC[view]["held"]
    for side, label in RUNS[1:]:
        B = OUTC[view][side]
        if A is None or B is None: print("  VIEW %s, the held still against %s: NOT compared." % (view, label)); continue
        samemap = bool(np.array_equal(A[2], B[2])); d = (A[3] != B[3]).any(axis=2); dm = np.abs(A[3] - B[3]).max(axis=2); k = A[2]; op = k >= 0
        DIFF[(view, side)] = (int((d & op).sum()), int((d & ~op).sum()), samemap)
        print("  VIEW %s, the held still against %s: the two maps of kinds are the same px for px: %s | px that differ in a channel in the opening: %d of %d (the greatest difference %d) | outside the opening: %d of %d (the greatest %d)" % (view, label, "YES" if samemap else "NO", int((d & op).sum()), int(op.sum()), int(dm[op].max()) if op.any() else 0, int((d & ~op).sum()), int((~op).sum()), int(dm[~op].max())))
        for nm in ORDER:
            print("    kind %-5s: mean of the sum %.2f to %.2f | under 32: %d to %d of %d and %d px" % (nm, A[1][nm][5], B[1][nm][5], A[1][nm][1] + A[1][nm][2], B[1][nm][1] + B[1][nm][2], A[1][nm][0], B[1][nm][0]))
print("THE TWO MEASURES, THE CONTROLS AND THE LINE FOR THE CAUSE (the seat):")
u32 = lambda r, ks: sum(r[k][1] + r[k][2] for k in ks); T = {}; SHARE = {}
for side, label in RUNS:
    R = OUTC["seat"][side]
    if R is None: print("    %s: NOT READ" % label); T[side] = None; continue
    tot = R[0][1] + R[0][2]; T[side] = tot; bp, bn = boxshare(R); SHARE[side] = round(100.0 * bn / bp, 1)
    k5 = ""
    if side != "held":
        dv = DIFF.get(("seat", side)); dc = DIFF.get(("close", side))
        k5 = " | K5 px that differ from the held still: seat %s inside the opening and %s outside; close %s inside and %s outside%s" % (dv[0] if dv else "NOT READ", dv[1] if dv else "NOT READ", dc[0] if dc else "NOT READ", dc[1] if dc else "NOT READ", "" if (dv and dv[0] + dv[1] > 0) else " : THIS RUN IS NOT READ (the switch did not reach the seat's picture)")
    print("    %s: (a) the opening %d px, under 16: %d, under 32: %d | by part: gums %d, tongue and gums %d, lining %d, tongue %d | (b) my marked film box: %d px, under luma 32: %d (%.1f of 100)%s" % (label, R[0][0], R[0][1], tot, u32(R[1], ("4",)), u32(R[1], ("3+4",)), u32(R[1], ("5",)), u32(R[1], ("3",)), bp, bn, 100.0 * bn / bp, k5))
print("    beside (b), MEASURED before (f2b_count.print.txt, 9833526c; gt4_px.print.txt, 3a6fbf1f): the approved face's copy 23.4, film 31.7, rough 6.1, the three top lights' shadows off 5.2, of 100; beside (a): film 242, the three top lights' shadows off 64, the lamp's shadow off 242")
A = OUTC["seat"]["held"]
c0 = A is not None and (A[0][0], A[0][1], A[0][1] + A[0][2]) == (480, 47, 242)
print("    the held still read by this tool (480, 47, 242): %s" % ("YES" if c0 else "NO"))
maps = all(DIFF.get(("seat", s)) is not None and DIFF[("seat", s)][2] for s in NAMED)
low = [s for s in NAMED if T.get(s) is not None and T[s] <= 130]
readable = all(T.get(s) is not None and DIFF.get(("seat", s)) is not None for s in NAMED)
if not readable: line = "NOT READ (a run is not read)"
elif len(low) == 1: line = "the run with %s's shadow off reads %d (130 or fewer), the other two %s: THAT ONE LIGHT's shadow carries the larger part of the head's own shadow in the film mouth at this pose from the seat" % (NAMED[low[0]], T[low[0]], " and ".join(str(T[s]) for s in NAMED if s != low[0]))
else: line = "the three runs read %s; %d of them 130 or fewer: NOT TOLD among the three; they act together" % (", ".join(str(T[s]) for s in NAMED), len(low))
print("    THE LINE FOR THE CAUSE, as written before: %s" % line)
print("THE FORECAST, line by line (Q5 and the ticks, weights and strengths of Q4 are the start's print's and the K3 line above):")
def q(nm, side, lo, hi, slo, shi):
    if T.get(side) is None: print("    %s: NOT READ" % nm); return
    a = lo <= T[side] <= hi; b = slo <= SHARE[side] <= shi
    print("    %s: the opening %d (held if %d to %d): %s | the box %.1f (held if %.1f to %.1f): %s" % (nm, T[side], lo, hi, "HELD" if a else "NOT HELD", SHARE[side], slo, shi, "HELD" if b else "NOT HELD"))
q("Q1 (run 1, Sal's off)", "saloff", 232, 252, 30.0, 33.4)
q("Q2 (run 2, Vince's off)", "vinceoff", 54, 74, 3.5, 6.9)
q("Q3 (run 3, Donnie's off)", "donnieoff", 232, 252, 30.0, 33.4)
print("    Q4, the map of kinds at the seat the same as the held still's in all three runs: %s" % ("HELD" if maps else "NOT HELD"))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
