# steps12.py -- the read-only reader of the lead's B7151 (1); steps12_words.txt (pushed before this file was written). Which of
# the film's 68 shapes step the points of piece 12 of its upper teeth, how many points and how far. The lines of where_sum.py
# that start the tool (its lines 8 to 18) and that split the pieces (its lines 69 to 80) stand here as they are, but the bound.
# No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); it is opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/steps12.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("steps12.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
def pieces(TT):       # the triangles joined into pieces by shared points; the piece's number of each triangle, the largest piece 0
    par = {}
    def find(a):
        while par.setdefault(a, a) != a:
            par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in TT.tolist():
        ra, rb, rc = find(a), find(b), find(c); par[rb] = ra; par[find(c)] = ra
    roots = [find(a) for a in TT[:, 0].tolist()]; sizes = {}
    for r in roots: sizes[r] = sizes.get(r, 0) + 1
    order = sorted(sizes, key=lambda r: (-sizes[r], r)); num = dict((r, i) for i, r in enumerate(order))
    return np.array([num[r] for r in roots]), [sizes[r] for r in order]
PATH = "public/assets/men/vince-head.film.glb"; sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
mm3 = lambda v: "(%.3f, %.3f, %.3f)" % (v[0] * 1000, v[1] * 1000, v[2] * 1000); held = lambda ok: "HELD" if ok else "FELL"
g = M.load(PATH); h = g["head"]; pn = h["node"]["extras"]["partNumbers"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3)
TT = T[(part[T] == pn["teeth_upper"]).all(1)]; lab, sizes = pieces(TT); P0 = np.asarray(h["P"], float); names = list(h["names"])
print("   the film file: %s | %d B | sha256 %s | the head %d points, %d triangles, %d shapes | the upper teeth %d triangles in %d pieces" % (PATH, os.path.getsize(PATH), sha(PATH), len(P0), len(T), len(names), len(TT), len(sizes)))
FP = 12; tri = TT[lab == FP]; idx = np.unique(tri); pts = P0[idx]; lo = pts.min(0)
print("   piece %d: %d triangles, %d points | box least %s, greatest %s" % (FP, len(tri), len(idx), mm3(lo), mm3(pts.max(0))))
ROUGH = {"mouthRight": "4 points, the largest 2.1142 mm", "mouthRollLower": "3 points, the largest 3.2982 mm", "mouthRollUpper": "8 points, the largest 7.9534 mm"}     # piece_sum.print.txt, the rough's piece 12 (15 points)
got = []
print("######## THE SHAPES THAT STEP A POINT OF THE FILM'S PIECE %d by more than 0.001 mm (of %d shapes)" % (FP, len(names)))
for n_, tg in zip(names, h["targets"]):
    da = np.asarray(g["acc"](tg["POSITION"])).astype(float)[idx]; s_ = np.linalg.norm(da, axis=1); m_ = s_ > 1e-6
    if m_.any():
        got.append((n_, float(s_.max())))
        print("   %s: %d of %d points | the greatest step %.4f mm | the mean of the steps of the stepped %s mm | over 0.1 mm %d, over 1.0 mm %d | the rough's piece 12 (piece_sum.print.txt): %s" % (n_, int(m_.sum()), len(idx), s_.max() * 1000, mm3(da[m_].mean(0)), int((s_ > 1e-4).sum()), int((s_ > 1e-3).sum()), ROUGH.get(n_, "not stepped")))
for n_ in ROUGH:
    if n_ not in [q[0] for q in got]: print("   %s: 0 of %d points on the film's piece | the rough's piece 12 (piece_sum.print.txt): %s" % (n_, len(idx), ROUGH[n_]))
big = max(q[1] for q in got) if got else 0.0; who = sorted(q[0] for q in got)
print("the control (the piece as the earlier prints: 86 triangles, 45 points, box least (9.194, -110.937, 36.505)): %s" % held(len(tri) == 86 and len(idx) == 45 and mm3(lo) == "(9.194, -110.937, 36.505)"))
print("F1 (3 shapes step the film's piece 12: mouthRollUpper, mouthRollLower, mouthRight; the greatest step 7.0 to 9.4 mm): %d shapes (%s), the greatest %.4f mm : %s" % (len(got), ", ".join(who) if who else "none", big * 1000, held(who == ["mouthRight", "mouthRollLower", "mouthRollUpper"] and 0.0070 <= big <= 0.0094)))
print("F2 (the bound %d s; under 3 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < BOUND), shutil.disk_usage("/").free // (1024 * 1024)))
