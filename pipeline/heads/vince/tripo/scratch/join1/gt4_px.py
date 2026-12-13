# gt4_px.py -- the count after the ONE film start of the lead's B7270; its measures, controls, the line for the cause and the forecast
# are gt4_words.txt (9325eaf1), pushed before any tool of it existed; this file is pushed BEFORE the start. Its lines down to the
# function read() are gt3_px.py's (6b002699) letter for letter but for the tool's name in its first print (openwho.py's rule,
# unchanged). It reads this start's six stills with their geo.json, each run's shade.jsonl and cast.jsonl, f2b_marks.txt (the film
# box's four marks, read, not typed) and the placed film file, all for reading only; it writes no file, makes nothing, draws nothing;
# it prints. No list is cut. The film file, 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt4_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt4_px.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
S = "/dev/shm/join1/gt4_stills"; PL = "public/assets/men/vince-head.film.glb"
RUNS = (("placed", "RUN 1, film as it stands"), ("topoff", "RUN 2, the three men's top lights' shadows off"), ("lampoff", "RUN 3, the lamp's shadow off"))
MF = "/dev/shm/join1/f2b_marks.txt"; raw = open(MF, "rb").read(); BOX = None
for ln in raw.decode().split("\n"):
    w = ln.split()
    if w[:2] == ["MARK", "film"]: BOX = tuple(int(x) for x in w[2:6])
print("the film box's marks: %s | git blob %s | xL xR yU yD = %s" % (MF, hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest(), BOX))
istop = lambda n: n.startswith("world.light.man-top-")
print("THE SWITCH READ BACK (each run's shade.jsonl and cast.jsonl, every still):")
SH = {}
for side, label in RUNS:
    SH[side] = []
    for nm in ("shade.jsonl", "cast.jsonl"):
        p = "%s/film_%s/%s" % (S, side, nm)
        if not os.path.exists(p): print("  %s: %s is not there" % (label, p)); continue
        for ln in open(p):
            if not ln.strip(): continue
            j = json.loads(ln)
            if nm == "shade.jsonl":
                SH[side].append(j); print("  %s | %s | the switch \"%s\" | set by the drawer (name, the strength it found): %s | lights that cast (name, strength, shadow's strength, px): %s" % (label, os.path.basename(j["cell"]), j.get("switch"), j.get("set"), j.get("lights")))
            else: print("  %s | %s | the head's meshes (name, casts, receives): %s" % (label, os.path.basename(j["cell"]), j.get("meshes")))
def strengths(j): return dict((l[0], l[2]) for l in j.get("lights") or [])
k3 = "NOT READ"
if all(len(SH[s]) == 2 for s, _ in RUNS):
    base = strengths(SH["placed"][0]); ok = all(strengths(j) == base for j in SH["placed"]) and all(v not in (0, None) for v in base.values()) and sum(1 for n in base if istop(n)) == 3 and "world.light.lamp" in base
    for j in SH["topoff"]:
        st = strengths(j); ok = ok and sorted(st) == sorted(base) and all((st[n] == 0) if istop(n) else (st[n] == base[n]) for n in st)
    for j in SH["lampoff"]:
        st = strengths(j); ok = ok and sorted(st) == sorted(base) and all((st[n] == 0) if n == "world.light.lamp" else (st[n] == base[n]) for n in st)
    k3 = "HELD" if ok else "NOT HELD"
print("  K3 (run 1 no shadow strength at 0; run 2 the three top lights 0 and every other as in run 1; run 3 the lamp 0 and every other as in run 1; both stills): %s" % k3)
def boxshare(R):
    xL, xR, yU, yD = BOX; im = R[3][yU:yD + 1, xL:xR + 1].astype(np.float64); L = 0.2126 * im[:, :, 0] + 0.7152 * im[:, :, 1] + 0.0722 * im[:, :, 2]
    return int(L.size), int((L < 32).sum())
OUTC = {}
for view in ("seat", "close"):
    OUTC[view] = {}
    for side, label in RUNS:
        print("VIEW %s | %s:" % (view, label)); OUTC[view][side] = read("film", PL, "%s/film_%s/vince_film_%s_laugh_t60.png" % (S, side, view))
    A = OUTC[view]["placed"]
    for side, label in RUNS[1:]:
        B = OUTC[view][side]
        if A is None or B is None: print("  VIEW %s, run 1 against %s: NOT compared." % (view, label)); continue
        samemap = bool(np.array_equal(A[2], B[2])); d = (A[3] != B[3]).any(axis=2); dm = np.abs(A[3] - B[3]).max(axis=2); k = A[2]; op = k >= 0
        print("  VIEW %s, run 1 against %s: the two maps of kinds are the same px for px: %s | px that differ in a channel in the opening: %d of %d (the greatest difference %d) | outside the opening: %d of %d (the greatest %d)" % (view, label, "YES" if samemap else "NO", int((d & op).sum()), int(op.sum()), int(dm[op].max()) if op.any() else 0, int((d & ~op).sum()), int((~op).sum()), int(dm[~op].max())))
        for nm in ORDER:
            print("    kind %-5s: mean of the sum %.2f to %.2f | under 32: %d to %d of %d and %d px" % (nm, A[1][nm][5], B[1][nm][5], A[1][nm][1] + A[1][nm][2], B[1][nm][1] + B[1][nm][2], A[1][nm][0], B[1][nm][0]))
print("THE TWO MEASURES, THE CONTROLS AND THE LINE FOR THE CAUSE (the seat):")
u32 = lambda r, ks: sum(r[k][1] + r[k][2] for k in ks); T = {}; reached = {}
A = OUTC["seat"]["placed"]
for side, label in RUNS:
    R = OUTC["seat"][side]
    if R is None: print("    %s: NOT READ" % label); T[side] = None; continue
    tot = R[0][1] + R[0][2]; T[side] = tot; bp, bn = boxshare(R)
    reached[side] = (A is not None) and not bool(np.array_equal(A[3], R[3]))
    print("    %s: (a) the opening %d px, under 16: %d, under 32: %d | by part: gums %d, tongue and gums %d, lining %d, tongue %d | (b) my marked film box: %d px, under luma 32: %d (%.1f of 100)%s" % (label, R[0][0], R[0][1], tot, u32(R[1], ("4",)), u32(R[1], ("3+4",)), u32(R[1], ("5",)), u32(R[1], ("3",)), bp, bn, 100.0 * bn / bp, "" if side == "placed" else (" | K5 its seat still differs from run 1's px: %s" % ("YES" if reached[side] else "NO: THE SWITCH DID NOT REACH THE PICTURE, this run is NOT READ"))))
print("    beside (b), MEASURED before (f2b_count.print.txt, 9833526c): the approved face's copy 23.4, film 31.7, rough 6.1, film with the head casting nothing 5.2, of 100; beside (a) (gt3_px.print.txt, 0248ea59): film 242, the head casting nothing 64, rough 79 of 495")
c1 = A is not None and (A[0][0], A[0][1], A[0][1] + A[0][2]) == (480, 47, 242)
maps = all(OUTC["seat"][s] is not None for s, _ in RUNS) and all(bool(np.array_equal(A[2], OUTC["seat"][s][2])) for s, _ in RUNS[1:])
n2 = T.get("topoff"); n3 = T.get("lampoff"); readable = n2 is not None and n3 is not None and reached.get("topoff") and reached.get("lampoff")
if not readable: line = "NOT READ (a run is not read, or its switch did not reach the picture)"
elif n3 <= 130 and n2 > 130: line = "run 3 reads %d (130 or fewer) and run 2 %d: THE LAMP's shadow carries the larger part of the head's own shadow in the film mouth at this pose from the seat" % (n3, n2)
elif n2 <= 130 and n3 > 130: line = "run 2 reads %d (130 or fewer) and run 3 %d: THE TOP LIGHTS' shadows carry the larger part of the head's own shadow in the film mouth at this pose from the seat" % (n2, n3)
else: line = "run 2 reads %d and run 3 %d: NOT TOLD between the two; they act together" % (n2, n3)
print("    THE LINE FOR THE CAUSE, as written before: %s" % line)
print("THE FORECAST, line by line (P5 and the ticks, weights and strengths of P4 are the start's print's and the K3 line above):")
print("    P1 (run 1: 480, 47, 242): %s" % ("HELD" if c1 else "NOT HELD"))
print("    P2 (run 3, the lamp's shadow off: 130 or fewer): %s" % ("NOT READ" if n3 is None else "%s (%d)" % ("HELD" if n3 <= 130 else "NOT HELD", n3)))
print("    P3 (run 2, the top lights' shadows off: 160 or more): %s" % ("NOT READ" if n2 is None else "%s (%d)" % ("HELD" if n2 >= 160 else "NOT HELD", n2)))
print("    P4, the map of kinds the same in all three runs at the seat: %s" % ("HELD" if maps else "NOT HELD"))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
