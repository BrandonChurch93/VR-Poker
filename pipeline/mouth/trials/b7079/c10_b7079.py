#!/usr/bin/env python3
# c10_b7079.py (B7079 (2), C10; WORDS_b7079.md pushed first; pushed before it runs). By file, no page, no draw. ONE run.
# The lay: lay_b6973.py's lines by content with ONE change (the folder its sread lines read is b7058's), as c9_b7073.py. Rows (K0) to (K4).
# It names no cause.
import time, shutil, os, re
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
HERE = os.path.dirname(os.path.abspath(__file__)); B58 = os.path.normpath(os.path.join(HERE, "..", "b7058"))
LP = os.path.normpath(os.path.join(HERE, "..", "b6973", "lay_b6973.py")); LS = open(LP, encoding="utf-8").read()
old = 'PART = PART.replace(old, "here = " + repr(B56))'; assert LS.count(old) == 1
G = {"__file__": LP, "__name__": "lay_b6973_on_b7058", "B58": B58}
exec(compile(LS.replace(old, 'PART = PART.replace(old, "here = " + repr(B58))'), LP, "exec"), G)
class _L: pass
L = _L(); L.__dict__.update(G); np = L.np
say = lambda s: print("c10_b7079.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
kind = lambda f: f"{L.KIND[f]}, part {int(L.tp[f]) if int(L.tp[f]) >= 0 else 'mixed'}"
PLACES = [("s1 cover", 0.375, 0.875), ("s2 cover", 0.875, 0.625), ("s3 cover", 0.125, 0.375), ("s4 cover", 0.625, 0.125), ("s1 1-x", 0.625, 0.875), ("s2 1-x", 0.125, 0.625), ("s3 1-x", 0.875, 0.375), ("s4 1-x", 0.375, 0.125), ("middle", 0.5, 0.5)]
# the table against the page's own, sample by sample
tab = [(float(L.SX[s]), 1 - float(L.SYU[s])) for s in range(L.NS)]; say(f"the page's 4 samples' places of cover (x, y down): {tab}; the same as the listed four: {all(abs(a - p[1]) < 1e-9 and abs(b - p[2]) < 1e-9 for (a, b), p in zip(tab, PLACES[:4]))}")
C9 = open(os.path.join(HERE, "..", "b7073", "out", "c9.out"), encoding="utf-8").read()
def old9(f):
    m = re.search(rf"face {f} \([^)]*\), drawn True, covers[^:]*: its plane at the place of cover ([0-9.]+) m \(stored - it [-+0-9.]+ mm\), at the 1 - x place ([0-9.]+) m", C9); return (float(m.group(1)), float(m.group(2))) if m else None
LINES = []; k1 = []; mmC = []; mmM = []
for name, centre, f in (("(497, 527)", 4, 8765), ("(528, 556)", 22, 11358)):
    X = float(L.WIN[centre, 0]); Y = float(L.HH - 1 - L.WIN[centre, 1]); St = float(L.STORED[centre][1]); t = 1.0 / St
    q = L.QQ[f][None]; z = L.ZZ[f][None]; P0 = np.array([X, Y])
    def plane(P): return L.cover(q, z, np.atleast_2d(np.asarray(P, float)))[1][:, 0]
    e = plane([P0, P0 + [1, 0], P0 + [0, 1], P0 + [1, 1]]); i0 = 1 / e[0]; g = np.array([1 / e[1] - i0, 1 / e[2] - i0]); c = t - i0; gn = float(np.hypot(*g))
    chk = abs((1 / e[3]) - (i0 + g[0] + g[1]))    # 1 / depth is a straight sum: the fourth corner by the sum against the plane itself
    say(f"px {name}, face {f} ({kind(f)}), drawn {bool(L.DRAWN[f])}: stored at sample 2 {St:.6f} m; the line of places at which its plane gives the stored depth, in the px (x from its left, y down): {g[0]:.9f} x + {g[1]:.9f} y = {c:.9f} (in 1 / m); the straight sum against the plane at the px's far corner: apart {chk:.3g} 1 / m")
    ins2 = L.cover(q, z, np.array([P0 + [0.875, 0.625], P0 + [0.125, 0.625]]))[0][:, 0]; d2 = plane([P0 + [0.875, 0.625], P0 + [0.125, 0.625]]); o9 = old9(f)
    if o9: k1 += [abs(d2[0] - o9[0]) <= 1e-6, abs(d2[1] - o9[1]) <= 1e-6]
    mmC.append((St - d2[0]) * 1000); mmM.append((St - d2[1]) * 1000)
    say(f"  its plane at the place of cover {d2[0]:.6f} m (it covers it: {bool(ins2[0])}), stored - it {mmC[-1]:+.3f} mm; at the 1 - x place {d2[1]:.6f} m (covers: {bool(ins2[1])}), stored - it {mmM[-1]:+.3f} mm; in b7073's out/c9.out: {o9}")
    # where the line meets the px's four sides
    xs = lambda y: (c - g[1] * y) / g[0] if g[0] != 0 else float("nan"); ys = lambda x: (c - g[0] * x) / g[1] if g[1] != 0 else float("nan")
    sv = [g[0] * a + g[1] * b - c for a, b in ((0, 0), (1, 0), (0, 1), (1, 1))]; inside = min(sv) < 0 < max(sv)
    say(f"  the line meets the px's top (y 0) at x {xs(0):+.4f}, its bottom (y 1) at x {xs(1):+.4f}, its left (x 0) at y {ys(0):+.4f}, its right (x 1) at y {ys(1):+.4f}; on sample 2's row (y 0.625) at x {xs(0.625):+.4f}; it passes inside its own px: {inside}"
        + (f", from y {max(0.0, min(ys(0), ys(1))):.4f} to y {min(1.0, max(ys(0), ys(1))):.4f} down" if inside else ""))
    dl = []
    for pn, a, b in PLACES:
        dpx = abs(g[0] * a + g[1] * b - c) / gn; dz = float(plane(P0 + [a, b])[0]); dl.append((pn, dpx, (St - dz) * 1000))
    say("  the 9 places [name, px from the line, stored - the plane's depth there mm]: " + "; ".join(f"[{pn}, {dpx:.4f}, {mm:+.3f}]" for pn, dpx, mm in dl))
    nearest = min(dl, key=lambda v: v[1]); say(f"  the place of the 9 nearest the line: {nearest[0]}, {nearest[1]:.4f} px, {nearest[2]:+.3f} mm")
    LINES.append((g, c, gn, dl, inside, f))
say(f"B7079 (3): stored - the plane's depth at the place of cover: face 8765 {mmC[0]:+.3f} mm, face 11358 {mmC[1]:+.3f} mm, apart {abs(mmC[0] - mmC[1]):.3f} mm; at the 1 - x place: {mmM[0]:+.3f} mm, {mmM[1]:+.3f} mm, apart {abs(mmM[0] - mmM[1]):.3f} mm")
(g1, c1, n1, d1, in1, f1), (g2, c2, n2, d2_, in2, f2) = LINES; A = np.array([g1, g2]); det = float(np.linalg.det(A)); ang = float(np.degrees(np.arccos(min(1.0, abs(float(g1 @ g2)) / (n1 * n2)))))
if abs(det) > 0:
    cx, cy = np.linalg.solve(A, np.array([c1, c2])); inpx = bool(0 <= cx <= 1 and 0 <= cy <= 1); dp = [(pn, float(np.hypot(cx - a, cy - b))) for pn, a, b in PLACES]; nb = min(dp, key=lambda v: v[1]); names = inpx and nb[1] <= 0.02
    say(f"the two lines, each in its own px: {ang:.3f} degrees apart; they cross at ({cx:+.4f}, {cy:+.4f} down); inside the px: {inpx}; the nearest of the 9 places: {nb[0]}, {nb[1]:.4f} px off; by the rule the crossing names a place: {names}" + ("" if names else "; the place stays NOT READ"))
else: cx = cy = float("nan"); inpx = False; names = False; say(f"the two lines are parallel ({ang:.3f} degrees apart): no crossing; the place stays NOT READ")
both = [(a[0], a[1], b[1]) for a, b in zip(d1, d2_) if a[1] <= 0.02 and b[1] <= 0.02]
row("K1", len(k1) == 4 and all(k1), "each face's depth at the place of cover and at the 1 - x place comes again as in b7073's out/c9.out within 0.000001 m, 4 of 4", f"{int(sum(k1))} of {len(k1)}")
row("K2", (not names) and (not inpx) and cx < 0, "the crossing names no place by the rule: it lies outside the px, left of it", f"the crossing ({cx:+.4f}, {cy:+.4f} down); inside the px {inpx}; names a place {names}")
row("K3", in1 and not in2 and (c2 - g2[1] * 0) / g2[0] < 0 and (c2 - g2[1] * 1) / g2[0] < 0, "face 8765's line passes inside its own px; face 11358's does not, it runs left of its px", f"face {f1}: inside {in1}; face {f2}: inside {in2}, x at the top {(c2 / g2[0]):+.4f}, at the bottom {((c2 - g2[1]) / g2[0]):+.4f}")
row("K4", len(both) == 0, "none of the 9 places lies within 0.02 px of both lines", f"{len(both)} of 9: {both}; the least of the greater distance: {min((max(a[1], b[1]), a[0]) for a, b in zip(d1, d2_))}")
secs_ = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("K0", secs_ < 60 and R0_ == R1_, "exit 0 in under 60 s; root the same before and after", f"{secs_:.1f} s by this tool's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/c10.exit")
