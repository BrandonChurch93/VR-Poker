# fold2c_file_read.py <the pushed list of the six> -- THE SUMS' READ OF THE WRITTEN FILE of the scratch build of form C (step 2 of
# fold2c_build_words.txt, pushed before this tool; the lead's B6296 (4), (6)). By /root/vince_head_second. It writes NO file (its
# print goes where the shell sends it), makes nothing, moves no point. Run in the clone through fold2_capped.sh, one process.
# It reads /dev/shm/fold2c/vince-head.film.glb beside the placed film and sets each number beside what read C printed in memory
# (fold2_three_reads_3.C.print.txt). Carried, no line changed: shade_sum.py's own lines up to its raster (the two films at the
# laugh's record), fold2_three_reads_3.py's own project(), raster(), kinds(), notskin(), boxes(), tally() and kindsay() (taken from
# that file's text by its own lines), way2_forecast.py up to its line "def wf(face):" and line 8's port line8_by_shape.py.
# Parts: (1) H1's two boxes at the close camera; (2) the seat's box; (3) the six rim points' places on both screens; (4) P1's rim
# row, line 10 and the toothpick by the carried sum with the FILE's own rows of the two shapes; (5) line 8's row B by its port
# with the file's own rows. No bar is reworded; no line of its print is cut.
import sys, io, os, contextlib, resource, time, json, hashlib, subprocess, shutil, re, gc
import numpy as np
sys.dont_write_bytecode = True
LF = os.path.abspath(sys.argv[1]); REPO = "/home/user/workspace/VR-Poker"; os.chdir(REPO); t0 = time.time()
PLACED = "public/assets/men/vince-head.film.glb"; MADE = "/dev/shm/fold2c/vince-head.film.glb"; FILM = {"tip": PLACED, "formC": MADE}
POSE = "/tmp/vh/pw/laugh.film.json"; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"; SEAT = "0,1.25,0.898,-0.859,1.23,0,70"; SS = "/tmp/vh/seam/shade_sum.py"; E = "/tmp/vh/excess/"
R3 = "/dev/shm/fold2_sheet/fold2_three_reads_3.py"; CP = "/dev/shm/fold2_sheet/fold2_three_reads_3.C.print.txt"
CX, CY = 192, 308; BOX = [("box 1", 310, 330, 232, 242), ("box 2", 410, 428, 215, 230)]
G8 = [((i + 0.5) / 8 - 0.5, (k + 0.5) / 8 - 0.5) for k in range(8) for i in range(8)]; NAMES2 = ("mouthStretchLeft", "mouthStretchRight")
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
free0 = shutil.disk_usage("/").free // (1024 * 1024)
print("fold2c_file_read.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | placed film %s blob %s | made film %s blob %s, %d B | shade_sum.py blob %s | the pose record %s blob %s | fold2_three_reads_3.py blob %s | read C's print blob %s | way2_forecast.py blob %s | line8_by_shape.py blob %s" % (free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024), PLACED, blob(PLACED), MADE, blob(MADE), os.path.getsize(MADE), blob(SS), POSE, blob(POSE), blob(R3), blob(CP), blob(E + "way2_forecast.py"), blob(E + "line8_by_shape.py")))
if free0 < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
SIX = [int(l.split()[0]) for l in open(LF).read().splitlines() if l.strip() and not l.startswith("#")]; RISES = [float(l.split()[1]) for l in open(LF).read().splitlines() if l.strip() and not l.startswith("#")]
cp = open(CP).read()
def said_c(mark, end="\n"):
    assert cp.count(mark) == 1, (mark, cp.count(mark)); s = cp[cp.index(mark) + len(mark):]; return s[:s.index(end)]
r3 = open(R3).read()
def lines_of(a_, b_):
    assert r3.count(a_) == 1 and r3.count(b_) == 1, (a_, b_); return r3[r3.index(a_):r3.index(b_)]
SRC = open(SS).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
def load(film, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", film, POSE, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; S_ = ns["S"]
    d = dict(X=np.asarray(ns["X"], float) / S_, Y=np.asarray(ns["Y"], float) / S_, Z=np.asarray(ns["Z"], float), T=np.asarray(ns["T"]).copy(), kind=np.asarray(ns["kind"]).copy(), nHead=int(ns["nHead"]), Pw=np.asarray(ns["Pw"], float).copy(), mmpx=float(ns["mmpx"]),
             cam=dict(eye=np.asarray(ns["eye"], float), f=np.asarray(ns["f"], float), r=np.asarray(ns["r"], float), u=np.asarray(ns["u"], float), t=float(ns["t"]), W=float(ns["W"]), H=float(ns["H"]), S=float(S_)))
    del ns; gc.collect(); return d
a, b = load(PLACED, CAM), load(MADE, CAM); n = a["nHead"]; T = a["T"]; KIND = a["kind"]
if not (np.array_equal(a["T"], b["T"]) and np.array_equal(a["kind"], b["kind"])): print("STOPPED: the two films' triangles or kinds are not the same."); sys.exit(2)
exec(lines_of("def project(", "px_, py_, pz_ = project("), globals()); exec(lines_of("def raster(", "Ra, Rb = boxes(a), boxes(b)"), globals()); exec(lines_of("def kindsay(", "if MODE == \"A\":"), globals())
px_, py_, pz_ = project(a["Pw"], a["cam"]); gapP = max(float(np.abs(px_ - a["X"]).max()), float(np.abs(py_ - a["Y"]).max()), float(np.abs(pz_ - a["Z"]).max()))
print("== loaded: %d points of the head, %d triangles with the balls' | this tool's projection of the placed film's points against shade_sum.py's own X, Y, Z: apart by at most %.2e (px, m) | 1 px is %.3f mm at the lips at the close camera" % (n, len(T), gapP, a["mmpx"]))
if gapP > 1e-6: print("STOPPED: this tool's projection is not shade_sum.py's."); sys.exit(2)
mv = np.nonzero(np.abs(a["Pw"][:n] - b["Pw"][:n]).max(1) > 1e-12)[0]; upU = ((b["Pw"][:n] - a["Pw"][:n]) @ a["cam"]["u"]) * 1000; six_in = [q for q in SIX if q in set(int(i) for i in mv)]
print("   points that lie elsewhere in the made file at this pose: %d (forecast 83) | along the still's up: %d lower, by %.3f to %.3f mm; %d higher, by %.3f to %.3f mm | the list's six among them: %d of %d; each one's rise along the still's up, mm: %s (the list: %s)" % (len(mv), int((upU[mv] < 0).sum()), -upU[mv][upU[mv] < 0].max(), -upU[mv].min(), int((upU[mv] > 0).sum()), upU[mv][upU[mv] > 0].min(), upU[mv].max(), len(six_in), len(SIX), ", ".join("%d %.4f" % (q, upU[q]) for q in SIX), ", ".join("%d %.4f" % qr for qr in zip(SIX, RISES))))
# ---------- (1) H1's boxes at the close camera, from the files
Ra, Rb = boxes(a), boxes(b); c0 = lambda R: (int((R["box 1"][0] == 6).sum()), int((R["box 2"][0] == 6).sum())); ta, tb = tally(Ra), tally(Rb); cC = said_c("      teeth px at the close camera: ")
w = lambda v_: "MET" if v_ else "NOT MET"
print("== (1) H1's BOXES AT THE CLOSE CAMERA, by the files (the sheet's cell is the still's x %d..%d, y %d..%d; boxes: %s)" % (CX, CX + 639, CY, CY + 399, "; ".join("%s x %d..%d, y %d..%d" % bx for bx in BOX)))
print("   the placed film: %s" % ta); print("   the made file  : %s" % tb); print("   read C in memory: %s" % cC)
print("   the made file's line against read C's line, character for character: %s | px at the middle whose kind differs from the placed film's: box 1 %d, box 2 %d" % ("ONE AND THE SAME" if tb == cC else "NOT THE SAME", int((Ra["box 1"][0] != Rb["box 1"][0]).sum()), int((Ra["box 2"][0] != Rb["box 2"][0]).sum())))
print("   H1 AS WORDED (box 1 at 1 or under and box 2 at 3 or under), on the written file: %s (box 1 %d against 1, box 2 %d against 3; the placed film reads %d and %d)" % (w(c0(Rb)[0] <= 1 and c0(Rb)[1] <= 3), c0(Rb)[0], c0(Rb)[1], c0(Ra)[0], c0(Ra)[1]))
# ---------- (2) the seat
s_ = load(PLACED, SEAT); cs = s_["cam"]; sx, sy, sz = project(a["Pw"], cs); gapQ = max(float(np.abs(sx - s_["X"]).max()), float(np.abs(sy - s_["Y"]).max()), float(np.abs(sz - s_["Z"]).max())); mmS = s_["mmpx"]; del s_; gc.collect()
print("== (2) THE SEAT: camera %s, 1280 x 720, the same record | this tool's projection against shade_sum.py's own X, Y, Z at the seat: apart by at most %.2e (px, m) | 1 px is %.3f mm at the lips" % (SEAT, gapQ, mmS))
if gapQ > 1e-6: print("STOPPED: the seat's projection is not shade_sum.py's."); sys.exit(2)
def onscreen(Pw, cam): x_, y_, z_ = project(Pw, cam); return dict(X=x_, Y=y_, Z=z_)
tp = np.unique(T[KIND == 6]); bx0, bx1, by0, by1 = int(np.floor(sx[tp].min())) - 4, int(np.ceil(sx[tp].max())) + 4, int(np.floor(sy[tp].min())) - 4, int(np.ceil(sy[tp].max())) + 4
print("   the box: the placed film's lower-teeth triangles reach x %.1f..%.1f, y %.1f..%.1f on the seat's screen; the box is x %d..%d, y %d..%d of the 1280 x 720 still (%d px)" % (sx[tp].min(), sx[tp].max(), sy[tp].min(), sy[tp].max(), bx0, bx1, by0, by1, (bx1 - bx0 + 1) * (by1 - by0 + 1)))
RA = {}
for nm_, Pw in (("the placed film", a["Pw"]), ("the made file", b["Pw"])):
    tids = raster(onscreen(Pw, cs), bx0, bx1, by0, by1, [(0.0, 0.0)] + G8); km = kinds(tids[0]); k64 = np.stack([kinds(t) for t in tids[1:]]); RA[nm_] = (km, k64)
    print("   %s: at the middle: %s | of the 64 places a px, on lower teeth %d places in %d px" % (nm_, kindsay(km), int((k64 == 6).sum()), int(((k64 == 6).sum(0) > 0).sum())))
k0 = RA["the placed film"]; km, k64 = RA["the made file"]
print("   the made file against the placed film: px at the middle whose kind differs %d; lower teeth px %+d; places of the 64 on lower teeth %+d; px that hold a lower-teeth place in one and not in the other %d" % (int((km != k0[0]).sum()), int((km == 6).sum()) - int((k0[0] == 6).sum()), int((k64 == 6).sum()) - int((k0[1] == 6).sum()), int((((k64 == 6).sum(0) > 0) != ((k0[1] == 6).sum(0) > 0)).sum())))
# ---------- (3) the six rim points on both screens
print("== (3) THE SIX RIM POINTS' PLACES, px of the 1280 x 720 still (x, y): point | seat, placed | seat, made | the made higher on the seat's still by px | close, placed | close, made | the made higher on the close still by px")
sa = onscreen(a["Pw"], cs); sb = onscreen(b["Pw"], cs)
for q in SIX: print("   %5d | %.2f, %.2f | %.2f, %.2f | %.3f | %.2f, %.2f | %.2f, %.2f | %.3f" % (q, sa["X"][q], sa["Y"][q], sb["X"][q], sb["Y"][q], sa["Y"][q] - sb["Y"][q], a["X"][q], a["Y"][q], b["X"][q], b["Y"][q], a["Y"][q] - b["Y"][q]))
xs = [sa["X"][q] for q in SIX] + [sb["X"][q] for q in SIX]; ys = [sa["Y"][q] for q in SIX] + [sb["Y"][q] for q in SIX]
print("   on the seat's still the six, placed and made, reach x %.2f..%.2f, y %.2f..%.2f | all %d moved points on the seat's still reach x %.2f..%.2f, y %.2f..%.2f" % (min(xs), max(xs), min(ys), max(ys), len(mv), min(sa["X"][mv].min(), sb["X"][mv].min()), max(sa["X"][mv].max(), sb["X"][mv].max()), min(sa["Y"][mv].min(), sb["Y"][mv].min()), max(sa["Y"][mv].max(), sb["Y"][mv].max())))
del Ra, Rb, RA; gc.collect()
# ---------- (4) the carried sum with the file's own rows
def carry_part(path, cut, argv):
    src = open(path).read(); assert src.count(cut) == 1, (path, cut, src.count(cut)); ns = {"__name__": "carried"}; buf = io.StringIO(); old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(buf): exec(compile(src[:src.index(cut)], path, "exec"), ns)
    sys.argv = old; return ns, buf.getvalue().splitlines()
WP = E + "way2_forecast.py"; ARGV = ["x", "film", E + "own_peak_fold_eased.py", E + "jaw050_rows_faces.py", E + "line10_seat_faces.py", E + "line10_rim_more.py", E + "line10_rim_sum.py", E + "line10_rims.py", "/tmp/vh/lower4/drawB/weights.jsonl", "/tmp/vh/game/src/faces/names.ts", E + "line8_by_shape.py", "58"]
W2, wl = carry_part(WP, "\ndef wf(face):", ARGV)
kept = [l for l in open(E + "way2.film.out").read().splitlines() if l.strip().startswith("THE FORM found again")]; now = [l for l in wl if l.strip().startswith("THE FORM found again")]; same_form = len(kept) == 1 and len(now) == 1 and kept[0] == now[0]
print("== (4) THE CARRIED SUM: %s up to its line 'def wf(face):'; its line 'THE FORM found again' against Dec 10's kept line: one and the same, character for character: %s (%.1f s so far)" % (WP, same_form, time.time() - t0))
if not same_form: print("STOPPED: the form's line is not Dec 10's kept line."); sys.exit(2)
A, B, line, page, LAUGH, stands, P0 = (W2[k] for k in "A B line page LAUGH stands P0".split())
DT = {5121: "u1", 5123: "<u2", 5125: "<u4"}
def dense_of(bb, name):
    nj = int(np.frombuffer(bb, "<u4", 1, 12)[0]); j = json.loads(bb[20:20 + nj]); bin0 = 20 + nj + 8
    node = [x for x in j["nodes"] if x.get("name") == "head"]; assert len(node) == 1; m = j["meshes"][node[0]["mesh"]]; p = m["primitives"][0]; tn = m["extras"]["targetNames"]
    acc = j["accessors"][p["targets"][tn.index(name)]["POSITION"]]; s = acc["sparse"]; bi = j["bufferViews"][s["indices"]["bufferView"]]; bv = j["bufferViews"][s["values"]["bufferView"]]
    io_ = bin0 + bi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0); vo = bin0 + bv.get("byteOffset", 0) + s["values"].get("byteOffset", 0); cnt = s["count"]
    idx = np.frombuffer(bb, DT[s["indices"]["componentType"]], cnt, io_).astype(np.int64); d = np.zeros((acc["count"], 3), "<f4"); d[idx] = np.frombuffer(bb, "<f4", 3 * cnt, vo).reshape(-1, 3); return d
pb = open(PLACED, "rb").read(); mb = open(MADE, "rb").read(); DP = {k: dense_of(pb, k) for k in NAMES2}; DM = {k: dense_of(mb, k) for k in NAMES2}
same_p = all(DP[k].shape == A["D"][k].shape and bool(np.array_equal(DP[k], A["D"][k])) and bool(np.array_equal(DP[k], B["D"][k])) for k in NAMES2)
rows_d = {k: np.nonzero(np.abs(DM[k] - DP[k]).max(1) > 0)[0] for k in NAMES2}
print("   the placed film's two shapes read out of the file are the carried sum's own moves, number for number, in both carried loads: %s | the made file's against the placed film's: %s | bytes of the two files that differ: %d" % (same_p, "; ".join("%s %d points differ, in y alone: %s" % (k, len(rows_d[k]), bool((DM[k][:, [0, 2]] == DP[k][:, [0, 2]]).all())) for k in NAMES2), int((np.frombuffer(pb, "u1") != np.frombuffer(mb, "u1")).sum())))
if not same_p or len(P0) != n: print("STOPPED: the file's shapes are not the sum's, or the sum's points are not the films'."); sys.exit(2)
st_p = line(dict(page))[1]
for k in NAMES2:
    for ns_ in (A, B): ns_["D"][k] = DM[k]; ns_["D"]["_fix"] = np.zeros_like(ns_["D"]["_fix"])
st_m = line(dict(page))[1]; hs = stands(dict(page)); st_l = line(dict(LAUGH))[1]; cRow = said_c("the 21 at the tip's place, rim RAISED   : "); c13 = said_c("the 13 with the rim raised, mm over the rim: ")
R13 = [int(x.split()[0]) for x in c13.split(", ")]; m13 = ", ".join("%d %.4f" % (i, hs[i] * 1000) for i in R13); gap13 = max(abs(hs[i] * 1000 - float(x.split()[1])) for i, x in zip(R13, c13.split(", ")))
print("   the placed film, the page's own peak : %s" % st_p); print("   THE MADE FILE, the page's own peak   : %s" % st_m); print("   read C in memory, the same row       : %s" % cRow)
print("   the made file's row against read C's row, character for character: %s" % ("ONE AND THE SAME" if st_m == cRow else "NOT THE SAME"))
print("   the 13, mm over the rim, the made file: %s" % m13); print("   the 13, mm over the rim, read C       : %s" % c13)
print("   character for character: %s; apart by at most %.4f mm | every point stands() reads, the made file: %d points, over 0.5 mm: %d, the greatest %.4f mm at point %d" % ("ONE AND THE SAME" if m13 == c13 else "NOT THE SAME", gap13, len(hs), sum(1 for v_ in hs.values() if v_ > 0.0005), max(hs.values()) * 1000, max(hs, key=hs.get)))
print("   THE MADE FILE, the row's face (jawOpen 0.50): %s" % st_l)
g = re.search(r"fold\s+(\d+) of\s+(\d+) over, highest\s+([-0-9.]+) mm", st_m); oC, fC, hiC = int(g.group(1)), int(g.group(2)), float(g.group(3))
print("   H2 AS WORDED (the rim row 0 of 134 over 0.5 mm), on the written file: %s (%d of %d over, highest %.2f mm; a margin of %.2f mm, not room) | P1 on this scratch file: %d of %d (bar 0); P1 stays NOT MET by name on the placed film" % (w(oC == 0 and fC == 134), oC, fC, hiC, 0.5 - hiC, oC, fC))
# ---------- (5) line 8's row B by its port, the file's own rows
L8, o8 = W2["carry"](E + "line8_by_shape.py", ["x", "film"]); l8line = o8.splitlines()[1].strip(); same8 = len(L8["P"]) == len(P0) and bool(np.allclose(L8["P"], P0, atol=1e-7)) and all(bool(np.array_equal(L8["D"][k], DP[k])) for k in NAMES2)
print("== (5) LINE 8's PORT carried: %s | its points are the sum's points and its two shapes the placed file's, number for number: %s (%.1f s so far)" % (l8line, same8, time.time() - t0))
if not same8: print("LINE 8 IS NOT READ: the port's points or shapes are not the files'.")
else:
    v0 = L8["off"](L8["still"]); s0 = L8["said"](v0)
    for k in NAMES2: L8["D"][k] = DM[k]
    v1 = L8["off"](L8["still"]); s1 = L8["said"](v1); c8 = said_c("line 8's row B (points, median, over 10, over 20, greatest): ", ";"); ch = np.abs(np.asarray(v1) - np.asarray(v0))
    print("   row B (points, median, over 10, over 20, greatest): the placed film %s, greatest unrounded %.4f | THE MADE FILE %s, greatest unrounded %.4f | read C in memory %s | the made file's against read C's, character for character: %s" % (s0, float(np.max(v0)), s1, float(np.max(v1)), c8, "ONE AND THE SAME" if str(s1) == c8 else "NOT THE SAME"))
    print("   of the band's %d points, the angle changes by over 1 degree at %d, by over 0.1 at %d; the greatest change %.2f degrees | line 8 stands NOT MET by name whatever this reads" % (len(ch), int((ch > 1).sum()), int((ch > 0.1).sum()), float(ch.max())))
print("NOT READ: a still; other ticks and faces; the rough head; the drawer's own 16 places a px; how any of it reads to the eye.")
print("== root free at the end: %d MB | this process's peak: %d MB | %.1f s" % (shutil.disk_usage("/").free // (1024 * 1024), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t0))
