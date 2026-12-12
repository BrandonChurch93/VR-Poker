"""stick_share.py -- ONE SUM BY FILE (stick_share_words.txt, pushed before this tool existed; the lead's B6851 (4)): the standing pair's
stick's width at the middle of its length over the mouth's width on the same file, the two places of that width named as row 540 of the
head's test takes them (read as text), at three poses, and over the eight widths of the kept log; each share set beside the two readers'
0.053 to 0.058 (STATED by the lead; a reading and no bar). No make, no draw, no page run. It writes nothing but its print. Ends itself
at 120 s."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop120(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 120 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop120); signal.alarm(120)
print("stick_share.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
REST = "/tmp/vh/joinrest/L_C_film/restb.film.json"; LAUGH = "/tmp/vh/pw/laugh.film.json"; LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; RINGS = "/dev/shm/join1/line3_rings.print.txt"
POSES = [("the file as it lies (no shape)", None), ("the page's rest (restb.film.json)", REST), ("the laugh at tick 60 (laugh.film.json)", LAUGH)]
LO, HI = 0.053, 0.058
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
def beside(s):
    if s < LO: return "UNDER by %.3f" % (LO - s)
    if s > HI: return "OVER by %.3f" % (s - HI)
    return "INSIDE"
print("######## (0) THE FILES: %s | the rest pose %s blob %s | the laugh pose %s blob %s | the kept log %s blob %s | the rings' print %s blob %s (it holds the words \"6.000 mm\": %s)"
      % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), REST, gb(REST), LAUGH, gb(LAUGH), LOG, gb(LOG), RINGS, gb(RINGS), "YES" if "6.000 mm" in open(RINGS).read() else "NO"))
# ---------------------------------------------------------------- the log's eight cells
pat = re.compile(r"faces: Vince's (film|rough) head, (\w+): the seat's eye .*?the mouth ([0-9.]+) mm wide as the seat sees it; the toothpick's thickness ([0-9.]+) of it \(F2 ([0-9.]+)\)")
CELLS = {}
for ln in open(LOG):
    m_ = pat.search(ln)
    if m_ and (m_.group(1), m_.group(2)) not in CELLS: CELLS[(m_.group(1), m_.group(2))] = (float(m_.group(3)), float(m_.group(4)), float(m_.group(5)))
print("   the kept log's cells read by this tool: %d (the words: 8)" % len(CELLS))
if len(CELLS) != 8: print("STOP: the log's eight cells are not read as eight."); sys.exit(4)
# ---------------------------------------------------------------- (1) the stick's width at the middle, and the rim
ACR = {}; okW1 = True; WID = {}
for tier, path in FILES:
    g = M.load(path); h = g["head"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); sk = ex["partNumbers"]["skin"]
    bl = ex.get("skinBehindTheLips"); behind = np.zeros(N, bool)
    if bl is not None: behind[np.asarray(bl, int)] = True
    skinT = T0[(part[T0] == sk).all(1)]; hasb = behind[skinT].any(1); onrim = np.zeros(N, bool); rr = skinT[hasb].ravel(); onrim[rr[~behind[rr]]] = True; rim = np.nonzero(onrim)[0]
    tp = g["toothpick"]; S = np.asarray(tp["P"], float); c0 = S.mean(0); u_, s_, vt = np.linalg.svd(S - c0); ax = vt[0]; al = (S - c0) @ ax; order = np.argsort(al); rings = [order[i_:i_ + 12] for i_ in range(0, len(S), 12)]
    rad = []; pos = []
    for r_ in rings:
        cc = S[r_].mean(0); rad.append(float(np.linalg.norm((S[r_] - cc) - np.outer((S[r_] - cc) @ ax, ax), axis=1).mean()) * 1000); pos.append(float((cc - c0) @ ax) * 1000)
    mid = (min(pos) + max(pos)) / 2; lo_ = max(i_ for i_ in range(len(pos)) if pos[i_] <= mid); hi_ = min(i_ for i_ in range(len(pos)) if pos[i_] >= mid)
    wmid = 2 * (rad[lo_] + (rad[hi_] - rad[lo_]) * ((mid - pos[lo_]) / (pos[hi_] - pos[lo_]) if hi_ != lo_ else 0.0)); WID[tier] = wmid
    print("######## (1) %s, %s: rows %d, triangles %d, triangles all of skin %d | extras.skinBehindTheLips: %s | THE RIM by the row's rule: %d rows | the stick: rows %d, rings of 12 along its length at %s mm, radii %s mm; THE WIDTH AT THE MIDDLE OF THE LENGTH: %.3f mm (the rings' print: 6.000)"
          % (tier, path, N, len(T0), len(skinT), ("%d rows" % int(behind.sum())) if bl is not None else "NOT IN THE FILE", len(rim), len(S), ", ".join("%.1f" % (p_ - min(pos)) for p_ in pos), ", ".join("%.3f" % r_ for r_ in rad), wmid))
    if bl is None or len(rim) < 20: okW1 = False; print("   NO RIM OF 20 ROWS ON THIS FILE: its widths are not read."); continue
    for pname, pfile in POSES:
        D = np.zeros((N, 3)); miss = []
        if pfile:
            for k_, v in dict(json.load(open(pfile))["shapes"]).items():
                if not v: continue
                if k_ in names: D += float(v) * DA[names.index(k_)]
                else: miss.append(k_)
        P = P0 + D; L = int(rim[np.argmax(P[rim, 0])]); R = int(rim[np.argmin(P[rim, 0])]); st = float(np.linalg.norm(P[L] - P[R])) * 1000; ac = float(P[L, 0] - P[R, 0]) * 1000; ACR[(tier, pname)] = ac
        if L == R: okW1 = False
        print("   %s: HIS LEFT CORNER row %d at (%.2f, %.2f, %.2f) mm | HIS RIGHT CORNER row %d at (%.2f, %.2f, %.2f) mm | the straight distance %.2f mm, across (x alone) %.2f mm | %.3f mm over them: %.4f (%s), %.4f (%s) beside 0.053 to 0.058%s"
              % (pname, L, P[L, 0] * 1000, P[L, 1] * 1000, P[L, 2] * 1000, R, P[R, 0] * 1000, P[R, 1] * 1000, P[R, 2] * 1000, st, ac, wmid, wmid / st, beside(wmid / st), wmid / ac, beside(wmid / ac),
                 (" | SHAPES OF THE POSE FILE NOT ON THIS FILE: %s" % ", ".join(miss)) if miss else ""))
# ---------------------------------------------------------------- (2) over the log's eight widths
print("######## (2) OVER THE KEPT LOG'S EIGHT WIDTHS (row 540's own run on this pair; between the same two ends, as the seat sees them): the cell | the mouth, mm | this tool's width at the middle over it | beside 0.053 to 0.058 | the row's own thickness share, F2's")
SH = {}
for tier, path in FILES:
    for cell in ("laugh", "rest", "scowl", "sideEye"):
        w_, th_, f2_ = CELLS[(tier, cell)]; s = WID[tier] / w_; SH[(tier, cell)] = s
        print("   %s %s | %.2f | %.4f | %s | %.3f, %.3f" % (tier, cell, w_, s, beside(s), th_, f2_))
inside = [k_ for k_, s in SH.items() if LO <= s <= HI]
# ---------------------------------------------------------------- the forecast
def near(tier, pname, cell, lim):
    if (tier, pname) not in ACR: return False, float("nan")
    d_ = ACR[(tier, pname)] - CELLS[(tier, cell)][0]; return abs(d_) <= lim, d_
w2 = [near(t_, POSES[1][0], "rest", 3.0) for t_ in ("film", "rough")]; w3 = [near(t_, POSES[2][0], "laugh", 6.0) for t_ in ("film", "rough")]
W4 = all(0.045 <= SH[(t_, "laugh")] <= 0.046 and 0.063 <= SH[(t_, "rest")] <= 0.067 and 0.060 <= SH[(t_, "scowl")] <= 0.063 and 0.060 <= SH[(t_, "sideEye")] <= 0.063 for t_ in ("film", "rough"))
W5 = all(SH[(t_, c_)] > HI for t_ in ("film", "rough") for c_ in ("rest", "scowl", "sideEye")) and all(SH[(t_, "laugh")] < LO for t_ in ("film", "rough"))
print("######## THE FORECAST (stick_share_words.txt, not reworded): W1 both files carry the list and a rim of 20 rows or more, two different ends: %s | W2 at the page's rest my distance across less the log's rest width: film %+.2f mm, rough %+.2f mm (within 3 mm: %s) | W3 at the laugh of tick 60 less the log's laugh width: film %+.2f mm, rough %+.2f mm (within 6 mm: %s) | W4 the shares by the log's widths in the ranges written: %s | W5 rest, scowl, sideEye over the range and the laugh under it, none inside (inside: %d of 8): %s"
      % ("HELD" if okW1 else "FELL", w2[0][1], w2[1][1], "HELD" if w2[0][0] and w2[1][0] else "FELL", w3[0][1], w3[1][1], "HELD" if w3[0][0] and w3[1][0] else "FELL", "HELD" if W4 else "FELL", len(inside), "HELD" if W5 else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 120 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
