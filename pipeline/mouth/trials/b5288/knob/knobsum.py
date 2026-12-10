#!/usr/bin/env python3
# knobsum.py: B5522 (3), FIRST BY SUM, no fit, no draw, no file changed. The test's own row (tests/faces.head.vince.test.ts of the scratch tree d3a519d4,
# mouthPartsBetweenTheLips: flat draw, 0.05 mm a cell, the nearest surface a cell, the box of the lips' rim and 2 mm round it, a triangle's kind by its
# first row, cell middles, a tie kept by the first triangle) laid again here in Python on the film file, with the upper row and its gum (the rows the
# knob upperShiftMm moves: teeth_upper, and the gums that jawOpen moves by less than half the greatest step, fit_mouth.py's pj <= 0.5) raised in the
# head's own y by 0, 0.10 and 0.15 mm. NOTHING else is moved: a fit also re-lays what follows those rows (the lining's joins), which a sum cannot show.
# Eyes: the front; the proofs' eye (the test's ACROSS, UP); seat 1's own eye at the rest still (the page's own world place of the head at the rest still,
# page_weights.rest.film.placed.json, and seat 1's camera 0,1.25,0.898: the flat draw along the line from the lips' rim's middle to that eye).
# States: no weight at all; his resting face as presets.json holds it (the test's FACES.rest).
import sys, json, hashlib, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
W = "/home/user/workspace/VR-Poker"; glb = sys.argv[1]; g = M.load(glb); h = g["head"]; num = h["node"]["extras"]["partNumbers"]; part = h["part"]; T = h["T"]; n = len(part)
behind = np.zeros(n, bool); behind[h["node"]["extras"]["skinBehindTheLips"]] = True
jaw = g["acc"](h["targets"][h["names"].index("jawOpen")]["POSITION"]).astype(float); step = np.linalg.norm(jaw, axis=1); most = step.max()
skinT = (part[T] == num["skin"]).all(1); onRim = np.zeros(n, bool); c = T[skinT & behind[T].any(1)]; onRim[c[~behind[c]]] = True; rim = np.nonzero(onRim)[0]
p0 = part[T[:, 0]]; kind = np.full(len(T), 8); kind[p0 == num["skin"]] = np.where(behind[T].any(1), 2, 1)[p0 == num["skin"]]
for nm, k in (("teeth_upper", 3), ("teeth_lower", 4), ("gums", 5), ("tongue", 6), ("mouth_interior", 7)): kind[p0 == num[nm]] = k
NAMES = ["nothing", "the showing skin", "the skin behind the lips", "the upper teeth", "the lower teeth", "the gums", "the tongue", "the lining", "another part"]
gum = part == num["gums"]; upgum = gum & (step < 0.5 * step[part == num["teeth_lower"]].max()); upper = (part == num["teeth_upper"]) | upgum
print(f"==== {sys.argv[2]}: {glb.split('/')[-2]}/{glb.split('/')[-1]} sha256 {hashlib.sha256(open(glb, 'rb').read()).hexdigest()[:8]}; rows {n}, triangles {len(T)}; the lips' rim {len(rim)} rows")
print(f"   the rows raised: upper teeth {int((part == num['teeth_upper']).sum())} (jawOpen moves them {step[part == num['teeth_upper']].max() * 1000:.3f} mm at most), upper gum {int(upgum.sum())} of {int(gum.sum())} gum rows (jawOpen moves the upper gum {step[upgum].max() * 1000:.3f} mm at most, the lower gum {step[gum & ~upgum].min() * 1000:.3f} mm at least; the lower teeth {step[part == num['teeth_lower']].max() * 1000:.3f} mm at most)")
d = json.load(open("/dev/shm/mi/vh2/page_weights.rest.film.placed.json")); Mw = np.array(d["world"], float).reshape(4, 4).T; Rw = Mw[:3, :3]; sc = np.linalg.norm(Rw, axis=0)
P0 = h["P"].astype(float); mid = P0[rim].mean(0); eye = np.array([0, 1.25, 0.898]); to = np.linalg.inv(Rw) @ (eye - (Rw @ mid + Mw[:3, 3])); Ds = to / np.linalg.norm(to)
Us = np.array([0, 1.0, 0]) - Ds[1] * Ds; Us /= np.linalg.norm(Us); As = np.cross(Us, Ds)
Ap = np.array([0.947, 0, 0.322]); Up = np.array([-0.011, 0.999, 0.034]); deg = lambda D: (np.degrees(np.arccos(D[2] / np.linalg.norm(D))), np.degrees(np.arctan2(D[0], D[2])), np.degrees(np.arcsin(D[1] / np.linalg.norm(D))))
EYES = (("the front", np.array([1.0, 0, 0]), np.array([0, 1.0, 0])), ("the proofs' eye", Ap, Up), ("seat 1's eye at the rest still", As, Us))
for nm, A, U in EYES: print(f"   {nm}: %.1f degrees off the front (across %+.1f, up %+.1f)" % deg(np.cross(A, U)) + (f"; the eye {np.linalg.norm(to) * sc[0] * 1000:.0f} mm from the rim's middle; the head's scale on the page {sc[0]:.4f}" if nm.startswith("seat") else ""))
FACES = (("no weight at all", {}), ("his resting face", json.load(open(f"{W}/pipeline/heads/vince/presets.json"))["faces"]["rest"]))
CELL = 0.00005
def read(P, A, U):
    D = np.cross(A, U); a = P @ A; u = P @ U; x0, x1, y0, y1 = a[rim].min() - 0.002, a[rim].max() + 0.002, u[rim].min() - 0.002, u[rim].max() + 0.002
    w = int((x1 - x0) / CELL); hh = int((y1 - y0) / CELL); X = (a - x0) / CELL; Y = (y1 - u) / CELL; Z = P @ D
    depth = np.full((hh, w), -1e9); shows = np.zeros((hh, w), np.uint8); tx, ty = X[T], Y[T]
    for ti in np.nonzero((tx.max(1) >= 0) & (tx.min(1) <= w) & (ty.max(1) >= 0) & (ty.min(1) <= hh))[0]:
        ia, ib, ic = T[ti]; cx0 = max(int(np.floor(tx[ti].min())), 0); cx1 = min(int(np.ceil(tx[ti].max())), w - 1); cy0 = max(int(np.floor(ty[ti].min())), 0); cy1 = min(int(np.ceil(ty[ti].max())), hh - 1)
        if cx0 > cx1 or cy0 > cy1: continue
        den = (Y[ib] - Y[ic]) * (X[ia] - X[ic]) + (X[ic] - X[ib]) * (Y[ia] - Y[ic])
        if abs(den) < 1e-12: continue
        px = np.arange(cx0, cx1 + 1)[None, :] + 0.5; py = np.arange(cy0, cy1 + 1)[:, None] + 0.5
        la = ((Y[ib] - Y[ic]) * (px - X[ic]) + (X[ic] - X[ib]) * (py - Y[ic])) / den; lb = ((Y[ic] - Y[ia]) * (px - X[ic]) + (X[ia] - X[ic]) * (py - Y[ic])) / den; lc = 1 - la - lb
        z = la * Z[ia] + lb * Z[ib] + lc * Z[ic]; sub = depth[cy0:cy1 + 1, cx0:cx1 + 1]; m = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > sub)
        sub[m] = z[m]; shows[cy0:cy1 + 1, cx0:cx1 + 1][m] = kind[ti]
    cells = np.bincount(shows.ravel(), minlength=9); col = ((shows >= 3) & (shows <= 6)).sum(0); cs = np.nonzero(col)[0]
    return cells, w, hh, (len(cs), col.max() * CELL * 1000, (x0 + cs[0] * CELL) * 1000, (x0 + (cs[-1] + 1) * CELL) * 1000) if len(cs) else None
tot = {}
for mm in (0.0, 0.10, 0.15):
    print(f"-- the upper row and its gum raised {mm:.2f} mm in the head (the knob upperShiftMm [0, {mm / 1.84:+.4f}, 0] in the piece's own mm at the fit's scale 1.84; + is up: fit_mouth.py adds the knob to the piece's y, the same y that lowerRowUpMm adds to and lowerToothSink takes from)")
    for said, face in FACES:
        P = M.posed(g, face).astype(float); P[upper, 1] += mm / 1000
        for nm, A, U in EYES:
            c, w, hh, cols = read(P, A, U); light = int(c[3:7].sum()); tot[(mm, said, nm)] = light
            print(f"   {said}, {nm}, {w} by {hh} cells: the upper teeth {c[3]}, the lower teeth {c[4]}, the gums {c[5]}, the tongue {c[6]}" + (f" in {cols[0]} columns from {cols[2]:.2f} to {cols[3]:.2f} mm across, the tallest {cols[1]:.2f} mm" if cols else "") + f"; not asked: the lining {c[7]}, the skin behind the lips {c[2]}, nothing {c[0]}")
for mm in (0.0, 0.10, 0.15):
    four = [tot[(mm, s, e)] for s in ("his resting face", "no weight at all") for e in ("the front", "the proofs' eye")]; seat = [tot[(mm, s, "seat 1's eye at the rest still")] for s in ("no weight at all", "his resting face")]
    print(f"SUM at {mm:.2f} mm: the row's four cells (resting face front, proofs; no weight front, proofs) {four}; from seat 1's eye (no weight, resting face) {seat}")
