#!/usr/bin/env python3
"""line102.py (b5778/WORDS_line.md and BARS_line.md at c25da6df): the lining's thin line through the skin at the laugh's peak from the left, by the
lay alone. No draw, no build, no file changed; ONE run. File VT102f 20dd89b6. The lay is bar4s.py's own head and draw (13.3 degrees, 16 cells a px,
the box x 300..980, y 330..719), the eye's place alone changed: L05, L10, L15, L20 = seat 1's eye moved 0.05 .. 0.20 m to the eye's left.
THROUGH: bar4s.py's own words (a cell of the mouth's inside nearest with showing skin within 15 mm behind it).
(W0) from L20: THROUGH on 31 px, 138 cells. (W1) the 138 cells' triangles hold 12 rows or fewer together. (W2) every cell stands before the showing
skin behind it by 2.00 mm or less along the eye's line. These judge the read, not the file.
Kept for a picture, in shared memory alone: /dev/shm/mi/b5778/line102.npz (the lay's parts and the THROUGH cells round the line at each eye)."""
import sys, hashlib, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 330, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, [0, 1, 0]); R_ /= np.linalg.norm(R_)
sha = hashlib.sha256(open(VT, "rb").read()).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"line102.py: VT102f {sha[:8]}, film, the laugh's peak, close, by the lay alone")
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
keep = {}; last = None
for e, mv in (("L05", 0.05), ("L10", 0.10), ("L15", 0.15), ("L20", 0.20)):
    n = {"EYE_": E0 - mv * R_}; sys.argv = ["bar4s.py", "x", VT, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n)
    K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); t = px(thr); ys, xs = np.where(t)
    print(f"   {e}: THROUGH on {int(t.sum())} px, {int(thr.sum())} cells ({thr.sum() / 16:.1f} px in area)" + (f", x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}; by part: " + ", ".join(f"{n['KN'][q]} {int((K[thr] == q).sum())}" for q in np.unique(K[thr])) + f"; before the skin by {((zs - zf)[thr] * 1000).min():.2f} to {((zs - zf)[thr] * 1000).max():.2f} mm (middle {float(np.median((zs - zf)[thr] * 1000)):.2f})" if len(ys) else ""), flush=True)
    if len(ys):
        a, b, c, d = max(0, xs.min() - 6), max(0, ys.min() - 6), min(W - 1, xs.max() + 6), min(H - 1, ys.max() + 6); sl = (slice(b * S, (d + 1) * S), slice(a * S, (c + 1) * S)); keep[e + "_K"] = K[sl].copy(); keep[e + "_thr"] = thr[sl].copy(); keep[e + "_box"] = np.array([BOX[0] + a, BOX[1] + b, BOX[0] + c, BOX[1] + d])
    last = (n, K, tid, zf, zs, thr, t)
np.savez_compressed("/dev/shm/mi/b5778/line102.npz", **keep)
n, K, tid, zf, zs, thr, t = last; w0 = int(t.sum()) == 31 and int(thr.sum()) == 138; print(f"line102.py: (W0) from L20 THROUGH on 31 px, 138 cells ({int(t.sum())} px, {int(thr.sum())} cells): {'MET' if w0 else 'NOT MET'}")
if w0:
    T, part, num, Rm = n["T"], n["part"], n["num"], n["R"]; name = {v: k for k, v in num.items()}; dd = (zs - zf) * 1000; rows = set()
    for ti in sorted(set(int(q) for q in tid[thr]), key=lambda q: -int((thr & (tid == q)).sum())):
        m = thr & (tid == ti); r = [int(q) for q in T[ti]]; rows |= set(r)
        print(f"   lining triangle {ti}: {int(m.sum())} cells; before the skin by {dd[m].min():.2f} to {dd[m].max():.2f} mm (middle {float(np.median(dd[m])):.2f}); rows " + "; ".join(f"{q} ({name.get(int(part[q]), part[q])}, rest {Rm[q, 0]:+.1f}, {Rm[q, 1]:+.1f}, {Rm[q, 2]:+.1f} mm)" for q in r))
    w1 = len(rows) <= 12; w2 = bool(dd[thr].max() <= 2.0)
    print(f"line102.py: (W1) the cells' triangles hold 12 rows or fewer together ({len(rows)}: {sorted(rows)}): {'MET' if w1 else 'NOT MET'}")
    print(f"line102.py: (W2) every cell stands before the showing skin by 2.00 mm or less (the greatest {dd[thr].max():.2f} mm): {'MET' if w2 else 'NOT MET'}")
    print("line102.py: " + ("all MET: a form is given in words (few rows, a small depth); no build follows without a bars file and the lead's word" if w1 and w2 else "no form by this read"))
else: print("line102.py: (W0) NOT MET: nothing else is judged")
print("line102.py: the row stays on the list by name whatever is read here; no still from these eyes exists")
