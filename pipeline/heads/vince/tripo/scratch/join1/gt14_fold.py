# gt14_fold.py -- PART 3 of the lead's B7416: ONE read by file on the placed rough at the laugh; words, forecast and bound in
# gt14_words.txt (8bf03a80), pushed before this file existed. The functions unit, band, sides, cross, ang, lay are rough_fold_swap.py's
# (Dec 9), carried letter for letter. No make, no start, no draw; it writes its print alone.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt14_fold.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json, resource
sys.dont_write_bytecode = True
BOUND = 75; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no further reading" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt14_fold.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640:
    print("STOP: root under 1,640 MB"); sys.exit(96)
import numpy as np
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
src = "public/assets/men/vince-head.rough.glb"; specf = "pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json"; W = json.load(open(specf))["shapes"]
PXP = "/tmp/vh/foldpoint/rough_fold_point.px.print.txt"; ROUGH = "cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f"
TA, TB = 4022, 4023; OLD = ([1689, 1776, 1767], [1689, 1767, 1870])
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb, pt
def sides(tri, inb, grp):
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    return np.array([v for v in ed.values() if len(v) == 2])
def cross(X, tri): return np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]])
def ang(X, tri, prs): f = unit(cross(X, tri)); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
def lay(P, T, w):
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
sh = hashlib.sha256(open(src, "rb").read()).hexdigest()
print("######## (0) THE FILES: rough %s, %d B, sha256 %s (%s) | the shapes %s, sha256 %s, %d shapes named, of them not zero: %s" % (src, os.path.getsize(src), sh, "the placed rough of the sum of Dec 9" if sh == ROUGH else "NOT the placed rough",
      specf, hashlib.sha256(open(specf, "rb").read()).hexdigest(), len(W), ", ".join("%s %.4f" % (k, v) for k, v in W.items() if v)))
if sh != ROUGH:
    print("STOP: the rough file is not the placed one."); sys.exit(5)
g = LT.load(src); P, T, tri = g["P"], g["T"], g["tri"]; inb, pt = band(g); grp = pt["grp"]
P = np.asarray(P, dtype=np.float64); Q = lay(P, T, W); prs = sides(tri, inb, grp); a0 = ang(P, tri, prs); a1 = ang(Q, tri, prs); w = int(a1.argmax())
print("######## (1) THE CONTROL (rough_fold_swap.py's F1 by the sum): the band %d points; %d sides; over 90 degrees %d at rest, %d at the laugh; over 60: %d, %d; over 20: %d, %d; the greatest at the laugh %.1f (unrounded %.4f) between triangles %d and %d | triangles 4022 %s and 4023 %s"
      % (inb.sum(), len(prs), (a0 > 90).sum(), (a1 > 90).sum(), (a0 > 60).sum(), (a1 > 60).sum(), (a0 > 20).sum(), (a1 > 20).sum(), a1[w], a1[w], prs[w][0], prs[w][1], tri[TA].tolist(), tri[TB].tolist()))
ok = len(prs) == 32 and int((a0 > 90).sum()) == 0 and int((a1 > 90).sum()) == 1 and ("%.1f" % a1[w]) == "167.0" and sorted(int(x) for x in prs[w]) == [TA, TB] and tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1]
print("   THE CONTROL %s" % ("HOLDS" if ok else "DOES NOT HOLD: the tool stops here"))
if not ok:
    sys.exit(4)
MM = 1000.0
def tang(X):
    f = unit(cross(X, tri[[TA, TB]])); return float(np.degrees(np.arccos(np.clip((f[0] * f[1]).sum(), -1, 1))))
def area(X, t): return float(np.linalg.norm(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])) / 2 * 1e6)
print("######## (2) THE TWO TRIANGLES (mm; x his left, y up, z front):")
for name, X in (("at rest", P), ("at the laugh", Q)):
    e0, e1, c, d = X[1689], X[1767], X[1776], X[1870]; u = unit(e1 - e0); nB = unit(np.cross(e1 - e0, d - e0)); inpl = np.cross(nB, u)   # inpl points to 1870's side of the shared side, in 4023's plane
    hc = c - e0; print("   %s: the side between them %.2f degrees | 4022 %.3f mm2, 4023 %.3f mm2 | the shared side 1689 - 1767 is %.3f mm long | 1776 stands at %.4f of the way along it, %.4f mm from its line in 4023's plane (plus = on 1870's side) and %.4f mm out of 4023's plane (plus = the way 4023 faces) | 1870 stands %.3f mm from the line"
          % (name, tang(X), area(X, tri[TA]), area(X, tri[TB]), np.linalg.norm(e1 - e0) * MM, float(hc @ u) / np.linalg.norm(e1 - e0), float(hc @ inpl) * MM, float(hc @ nB) * MM, float((d - e0) @ inpl) * MM))
    for p_ in (1689, 1776, 1767, 1870): print("      point %d: (%.3f, %.3f, %.3f) | points at its place: %s" % (p_, X[p_][0] * MM, X[p_][1] * MM, X[p_][2] * MM, np.nonzero(grp == grp[p_])[0].tolist()))
def fib(n):
    i = np.arange(n) + 0.5; phi = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1)
D = fib(20000); STEP = 0.005; FAR = 15.0
def least(p_, target):
    ka = (grp[tri[TA]] == grp[p_]).astype(np.float64); kb = (grp[tri[TB]] == grp[p_]).astype(np.float64); A0 = Q[tri[TA]]; B0 = Q[tri[TB]]
    for s in range(1, int(FAR / STEP) + 1):
        t = s * STEP / MM; XA = A0[None] + D[:, None, :] * t * ka[None, :, None]; XB = B0[None] + D[:, None, :] * t * kb[None, :, None]
        fa = unit(np.cross(XA[:, 1] - XA[:, 0], XA[:, 2] - XA[:, 0])); fb = unit(np.cross(XB[:, 1] - XB[:, 0], XB[:, 2] - XB[:, 0])); an = np.degrees(np.arccos(np.clip((fa * fb).sum(1), -1, 1)))
        if (an < target).any():
            j = int(an.argmin()); return s * STEP, D[j].copy(), float(an[j]), int((an < target).sum())
    return None
print("######## (3) ONE POINT MOVED AT A TIME (with every point at its place), at the laugh: the least move that brings the side between 4022 and 4023 under 90 degrees (least to the grid: 20,000 ways, steps of %.3f mm, out to %.0f mm):" % (STEP, FAR))
e0, e1, d_ = Q[1689], Q[1767], Q[1870]; uL = unit(e1 - e0); nBL = unit(np.cross(e1 - e0, d_ - e0)); inL = np.cross(nBL, uL); BEST = {}
for target in (90.0, 45.0):
    if target == 45.0: print("######## (4) BESIDE, NOT ASKED: the same for under 45 degrees:")
    for p_ in (1776, 1689, 1767, 1870):
        if target == 45.0 and time.time() - t00 > 40:
            print("   point %d: NOT READ: %.0f s of the bound are gone and this part was not asked" % (p_, time.time() - t00)); continue
        r = least(p_, target)
        if r is None:
            print("   point %d: no move of up to %.0f mm brings the side under %.0f degrees" % (p_, FAR, target)); continue
        mm_, way, an_, nways = r; dv = way * mm_ / MM; M = np.nonzero(grp == grp[p_])[0]; Q2 = Q.copy(); Q2[M] += dv; P2 = P.copy(); P2[M] += dv; b1 = ang(Q2, tri, prs); b0 = ang(P2, tri, prs); w1 = int(b1.argmax()); w0 = int(b0.argmax())
        if target == 90.0: BEST[p_] = (mm_, int((b1 > 90).sum()), int((b0 > 90).sum()))
        print("   point %d: %.3f mm, the way (%.3f, %.3f, %.3f) [along the shared side %.3f, in 4023's plane toward 1870 %.3f, the way 4023 faces %.3f]; the side then %.2f degrees; ways that serve at that step: %d of 20000 | with it laid, the band at the laugh: over 90: %d, over 60: %d, over 20: %d, the greatest %.1f between triangles %d and %d | at rest: over 90: %d, over 60: %d, over 20: %d, the greatest %.1f between triangles %d and %d; the side 4022 - 4023 at rest %.2f"
              % (p_, mm_, way[0], way[1], way[2], float(way @ uL), float(way @ inL), float(way @ nBL), an_, nways, (b1 > 90).sum(), (b1 > 60).sum(), (b1 > 20).sum(), b1[w1], prs[w1][0], prs[w1][1], (b0 > 90).sum(), (b0 > 60).sum(), (b0 > 20).sum(), b0[w0], prs[w0][0], prs[w0][1], tang(P2)))
print("######## (5) A9 (c) AS IT STANDS (not read again; the line of %s, sha256 %s, whole):" % (PXP, hashlib.sha256(open(PXP, "rb").read()).hexdigest()))
for ln in open(PXP):
    if ln.startswith("A9 (c)"): print("   " + ln.rstrip("\n"))
print("######## THE FORECAST (gt14_words.txt, not reworded):")
print("   F1 HELD (the control above).")
if len(BEST) == 4:
    lo = min(BEST, key=lambda k: BEST[k][0])
    print("   F2 (the least of the four is at 1776 and is 0.05 to 1.0 mm): the least is at %d, %.3f mm; 1776 %.3f mm : %s" % (lo, BEST[lo][0], BEST[1776][0], "HELD" if lo == 1776 and 0.05 <= BEST[1776][0] <= 1.0 else "FELL"))
    print("   F3 (1870 over 1.0 mm; 1689 and 1767 each at least 1776's): 1870 %.3f, 1689 %.3f, 1767 %.3f, 1776 %.3f : %s" % (BEST[1870][0], BEST[1689][0], BEST[1767][0], BEST[1776][0], "HELD" if BEST[1870][0] > 1.0 and BEST[1689][0] >= BEST[1776][0] and BEST[1767][0] >= BEST[1776][0] else "FELL"))
    print("   F4 (with 1776's least move laid: 0 sides over 90 at the laugh and 0 at rest): %d and %d : %s" % (BEST[1776][1], BEST[1776][2], "HELD" if BEST[1776][1] == 0 and BEST[1776][2] == 0 else "FELL"))
else:
    print("   F2, F3, F4: NOT JUDGED BY THE TOOL: a point has no move inside %.0f mm (points with one: %s)" % (FAR, sorted(BEST)))
signal.alarm(0)
print("######## ended in %.1f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB | nothing was written but this print" % (time.time() - t00, BOUND, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024)))
