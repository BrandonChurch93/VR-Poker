# gt7_px.py -- the count after the ONE film start of the lead's B7321 (2), and the sheet of its (6); its measures, the control, the
# forecast and the bound are gt7_words.txt (89984e74), pushed before any tool of it existed; this file is pushed BEFORE the start. Its
# lines down to the end of the function read() are gt5_px.py's (ddb2e689) letter for letter but for the tool's name in its first print,
# its bound's default (60 s for 30 s: seven stills read and one sheet written) and read()'s return, which now also gives the map "own".
# It reads this start's six stills with their geo.json, each run's shade.jsonl and strength.jsonl, the held seat still of film as it
# stands (gt4_stills/film_placed) with its files, f2b_marks.txt and the placed film file, all for reading only; it writes ONE file,
# /dev/shm/join1/gt7_sheet.png (no file of the tree), makes nothing else, draws nothing; it prints. No list is cut. The film file,
# 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt7_px.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 60; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt7_px.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
    return c, rows, kmap, img, own
PL = "public/assets/men/vince-head.film.glb"; O = "/dev/shm/join1"
DIRS = {"held": O + "/gt4_stills/film_placed", "s055": O + "/gt7_stills/film_s055", "s035": O + "/gt7_stills/film_s035", "s015": O + "/gt7_stills/film_s015"}
ASK = {"s055": 0.55, "s035": 0.35, "s015": 0.15}; VN = "world.light.man-top-vince"
RUNS = (("held", "HELD, film as it stands (gt4's run 1)"), ("s055", "RUN 1, strength 0.55 (the control)"), ("s035", "RUN 2, strength 0.35"), ("s015", "RUN 3, strength 0.15"))
MF = O + "/f2b_marks.txt"; raw = open(MF, "rb").read(); BOX = None
for ln in raw.decode().split("\n"):
    w = ln.split()
    if w[:2] == ["MARK", "film"]: BOX = tuple(int(x) for x in w[2:6])
print("the film box's marks: %s | git blob %s | xL xR yU yD = %s" % (MF, hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest(), BOX))
print("THE NUMBER READ BACK (each run's shade.jsonl and strength.jsonl, every still; the held stills' shade.jsonl beside):")
SH = {}; r4 = True
for side, label in RUNS:
    SH[side] = []
    for nm in ("shade.jsonl", "strength.jsonl"):
        p = "%s/%s" % (DIRS[side], nm)
        if not os.path.exists(p):
            print("  %s: %s is not there" % (label, p))
            if side != "held": r4 = False
            continue
        for ln in open(p):
            if not ln.strip(): continue
            j = json.loads(ln)
            if nm == "shade.jsonl": SH[side].append(j); print("  %s | %s | lights that cast (name, strength, shadow's strength, px): %s" % (label, os.path.basename(j["cell"]), j.get("lights")))
            else:
                print("  %s | %s | the flag %s | the page holds %s | the light reads %s | set by the drawer (name, found, laid): %s" % (label, os.path.basename(j["cell"]), j.get("flag"), j.get("asked"), j.get("reads"), j.get("set")))
                if j.get("reads") != ASK.get(side): r4 = False
for side in ASK:
    if len(SH[side]) != 2: r4 = False
    for j in SH[side]:
        st = dict((l[0], l[2]) for l in j.get("lights") or [])
        if not (st.get(VN) == ASK[side] and st.get("world.light.man-top-sal") == 0.55 and st.get("world.light.man-top-donnie") == 0.55 and st.get("world.light.lamp") == 1): r4 = False
print("  R4 (in both stills of each run Vince's top light reads the flag's number, Sal's and Donnie's 0.55, the lamp 1): %s" % ("HELD" if r4 else "NOT HELD"))
def boxshare(R):
    xL, xR, yU, yD = BOX; im = R[3][yU:yD + 1, xL:xR + 1].astype(np.float64); L = 0.2126 * im[:, :, 0] + 0.7152 * im[:, :, 1] + 0.0722 * im[:, :, 2]
    return int(L.size), int((L < 32).sum())
OUTC = {"seat": {}, "head": {}}; STILL = {}
for view in ("seat", "head"):
    for side, label in RUNS:
        if view == "head" and side == "held": continue
        p = "%s/vince_film_%s_laugh_t60.png" % (DIRS[side], view); STILL[(view, side)] = p
        print("VIEW %s | %s:" % (view, label)); OUTC[view][side] = read("film", PL, p)
hs = sha(STILL[("seat", "held")]); cs = sha(STILL[("seat", "s055")])
print("THE CONTROL (R1): run 1's seat still sha256 %s | the held still's %s | the same bytes: %s" % (cs, hs, "YES" if open(STILL[("seat", "held")], "rb").read() == open(STILL[("seat", "s055")], "rb").read() else "NO"))
print("WHETHER A VIEW CUTS HIS HEAD (each still's geo.json: the points of each mesh under vince_head that fall outside the picture, and the px box of all its points):")
for view in ("head", "seat"):
    geo = json.load(open(STILL[(view, "s055")] + ".geo.json")); allp = []
    for m in geo["meshes"]:
        a = np.array(m["ndc"], float).reshape(-1, 3); outp = int(((np.abs(a[:, 0]) > 1) | (np.abs(a[:, 1]) > 1)).sum()); allp.append(a)
        print("  view %s (run 1) | mesh %s: %d of %d points outside the picture | columns %.1f to %.1f, rows %.1f to %.1f" % (view, m["name"], outp, len(a), (a[:, 0].min() + 1) * 640, (a[:, 0].max() + 1) * 640, (1 - a[:, 1].max()) * 360, (1 - a[:, 1].min()) * 360))
    a = np.concatenate(allp); print("  view %s (run 1) | all meshes under vince_head: %d of %d points outside the picture | columns %.1f to %.1f, rows %.1f to %.1f (%.0f by %.0f px)" % (view, int(((np.abs(a[:, 0]) > 1) | (np.abs(a[:, 1]) > 1)).sum()), len(a), (a[:, 0].min() + 1) * 640, (a[:, 0].max() + 1) * 640, (1 - a[:, 1].max()) * 360, (1 - a[:, 1].min()) * 360, (a[:, 0].max() - a[:, 0].min()) * 640, (a[:, 1].max() - a[:, 1].min()) * 360))
print("PX THAT DIFFER FROM THE CONTROL (run 1 of this start), a channel's bytes; \"on his head\" is a split of the same count: the px where a mesh under vince_head is the nearest thing by the map:")
MAPS = True
for view in ("seat", "head"):
    A = OUTC[view]["s055"]
    for side in ("s035", "s015"):
        B = OUTC[view][side]
        if A is None or B is None: print("  VIEW %s, run 1 against strength %s: NOT compared." % (view, ASK[side])); MAPS = False; continue
        samemap = bool(np.array_equal(A[2], B[2])) and bool(np.array_equal(A[4], B[4])); d = (A[3] != B[3]).any(axis=2); dm = np.abs(A[3] - B[3]).max(axis=2); op = A[2] >= 0; hd = A[4] > 0; MAPS = MAPS and samemap
        LA = 0.2126 * A[3][:, :, 0] + 0.7152 * A[3][:, :, 1] + 0.0722 * A[3][:, :, 2]; LB = 0.2126 * B[3][:, :, 0] + 0.7152 * B[3][:, :, 1] + 0.0722 * B[3][:, :, 2]; ho = hd & ~op
        print("  VIEW %s, strength %s against the control: the maps the same px for px: %s | in the opening: %d of %d px differ (the greatest difference %d) | OUTSIDE the opening: %d of %d px differ (the greatest %d) | of these on his head: %d of %d px (the greatest %d; the mean of luma on these %d px %.2f in the control, %.2f here) | off his head: %d px (the greatest %d)" % (view, ASK[side], "YES" if samemap else "NO", int((d & op).sum()), int(op.sum()), int(dm[op].max()) if op.any() else 0, int((d & ~op).sum()), int((~op).sum()), int(dm[~op].max()), int((d & ho).sum()), int(ho.sum()), int(dm[ho].max()) if ho.any() else 0, int(ho.sum()), float(LA[ho].mean()) if ho.any() else 0, float(LB[ho].mean()) if ho.any() else 0, int((d & ~hd).sum()), int(dm[~hd].max())))
Ah = OUTC["seat"]["held"]; Ac = OUTC["seat"]["s055"]
r5 = Ah is not None and Ac is not None and bool(np.array_equal(Ah[2], Ac[2])) and MAPS
print("  R5's second half (the map of kinds at the seat px for px that of gt4's run 1, in all three runs): %s" % ("HELD" if r5 else "NOT HELD"))
print("THE TWO MEASURES BESIDE THE FORECAST:")
u32 = lambda r, ks: sum(r[k][1] + r[k][2] for k in ks); T = {}; SHARE = {}
for view in ("seat", "head"):
    for side, label in RUNS:
        R = OUTC[view].get(side)
        if R is None:
            if not (view == "head" and side == "held"): print("    view %s | %s: NOT READ" % (view, label))
            continue
        tot = R[0][1] + R[0][2]; tail = ""
        if view == "seat": T[side] = tot; bp, bn = boxshare(R); SHARE[side] = round(100.0 * bn / bp, 1); tail = " | (b) my marked film box: %d px, under luma 32: %d (%.1f of 100)" % (bp, bn, 100.0 * bn / bp)
        print("    view %s | %s: (a) the opening %d px, under 16: %d, under 32: %d | by part: gums %d, tongue and gums %d, lining %d, tongue %d%s" % (view, label, R[0][0], R[0][1], tot, u32(R[1], ("4",)), u32(R[1], ("3+4",)), u32(R[1], ("5",)), u32(R[1], ("3",)), tail))
print("    the forecast beside (gt6_fore.print.txt, 45c05a60; a sum, no measure of film): 0.35: 195, the box 24.8, by part 112, 41, 40, 2 | 0.15: 75, the box 6.8, by part 27, 8, 39, 1 | MEASURED before: 0.55: 242 and 31.7; shadow off: 64 and 5.2; the approved face's copy's box 23.4 (the seat's size), 24.6 (the sheet's size); rough 6.1")
def q(nm, side, lo, hi, slo, shi):
    if T.get(side) is None: print("    %s: NOT READ" % nm); return
    a = lo <= T[side] <= hi; b = slo <= SHARE[side] <= shi
    print("    %s: the opening %d (held if %d to %d): %s | the box %.1f (held if %.1f to %.1f): %s" % (nm, T[side], lo, hi, "HELD" if a else "NOT HELD", SHARE[side], slo, shi, "HELD" if b else "NOT HELD"))
q("R1 (run 1, 0.55; its other half is THE CONTROL's line)", "s055", 242, 242, 31.7, 31.7)
q("R2 (run 2, 0.35)", "s035", 175, 215, 20.8, 28.8)
q("R3 (run 3, 0.15)", "s015", 60, 95, 4.8, 9.8)
print("THE SHEET (B7321 (6)): for the lead's eye, no proof, to no reader:")
try:
    from PIL import ImageDraw, ImageFont
    try: font = ImageFont.load_default(size=30)
    except Exception: font = ImageFont.load_default()
    op = OUTC["seat"]["s055"][2] >= 0; ys, xs = np.nonzero(op); x0, x1, y0, y1 = int(xs.min()) - 4, int(xs.max()) + 4, int(ys.min()) - 4, int(ys.max()) + 4; cw, ch = (x1 - x0 + 1) * 8, (y1 - y0 + 1) * 8
    LBL = 48; GAP = 16; cellw = W + GAP + cw + GAP; SW = 3 * cellw; SHH = 2 * (LBL + H) + GAP; sheet = Image.new("RGB", (SW, SHH), (40, 40, 40)); dr = ImageDraw.Draw(sheet)
    for bi, view in enumerate(("seat", "head")):
        for ci, side in enumerate(("s055", "s035", "s015")):
            im = Image.open(STILL[(view, side)]).convert("RGB"); X = ci * cellw; Y = bi * (LBL + H + GAP)
            dr.text((X + 8, Y + 6), "%s view | Vince's top light's shadow %.2f%s | run %d" % (view, ASK[side], " (control, as it stands)" if side == "s055" else " (page only)", ci + 1), fill=(255, 255, 255), font=font)
            sheet.paste(im, (X, Y + LBL))
            if view == "seat":
                dr.text((X + W + GAP, Y + 6), "opening x8", fill=(255, 255, 255), font=font)
                sheet.paste(im.crop((x0, y0, x1 + 1, y1 + 1)).resize((cw, ch), Image.NEAREST), (X + W + GAP, Y + LBL))
    SP = O + "/gt7_sheet.png"; sheet.save(SP, optimize=False, compress_level=9)
    print("    %s | %d B | sha256 %s | %d by %d px | band 1 the three seat stills at drawn size, each with its opening (columns %d to %d, rows %d to %d of the still, each px laid as 8 by 8, no smoothing) beside it; band 2 the three head stills at drawn size; the cells left to right 0.55, 0.35, 0.15; each cell's name is in the strip over it; no copy of an approved picture is in it" % (SP, os.path.getsize(SP), sha(SP), SW, SHH, x0, x1, y0, y1))
except Exception as e:
    print("    THE SHEET WAS NOT WRITTEN: %s: %s" % (type(e).__name__, e))
print("ended in %.1f s. One file was written, /dev/shm/join1/gt7_sheet.png; no file of the tree; nothing else was made; nothing was drawn." % (time.time() - t00))
