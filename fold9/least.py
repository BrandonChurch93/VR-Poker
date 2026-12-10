# BY SUM, no build: the least go (mm, flat toward the landing, laid on the base's left wrist) that holds every four-tick step of
# the left wrist under a bar, on the 30 folds of Vince and Donnie of nights 3, 2, 1987 (the base's places: pos.base4).
import re, glob, math, os, sys
import numpy as np
def load(kind):
    folds = []
    for p in sorted(glob.glob(f"/tmp/gen/wr/fold9/pos.{kind}.s*.txt")):
        seed = int(re.search(r"\.s(\d+)\.txt", p).group(1)); cur = None
        for l in open(p):
            if l.startswith("F "):
                a, act, to = [x.strip() for x in l[2:].split("|")]
                man, stamp, t1 = a.split()
                cur = dict(seed=seed, man=man, stamp=int(stamp), t1=int(t1), act=act.split(" since")[0], to=tuple(map(float, to.split())), L={}); folds.append(cur)
            elif l.startswith("P "):
                v = l.split(); t = int(v[1]); f = list(map(float, v[2:])); cur["L"][(t - cur["t1"]) // 4 + 1] = f[:3]
    return folds
F = [f for f in load("base4") if f["man"] != "Sal"]
GRID = np.arange(0, 40.0001, 0.5)  # mm
def arrays(folds):
    P = np.array([[f["L"][n] for n in range(9)] for f in folds])  # folds x 9 x 3, metres
    to = np.array([f["to"] for f in folds])
    d = np.stack([to[:, None, 0] - P[:, :, 0], np.zeros(P.shape[:2]), to[:, None, 1] - P[:, :, 2]], axis=2)
    far = np.linalg.norm(d, axis=2, keepdims=True); U = d / far
    return P, U
def pairmax(P, U, n):
    # M[a, b] = over folds, the largest |Q_n(b) - Q_{n-1}(a)| in mm
    A = P[:, n - 1, None, :] + U[:, n - 1, None, :] * (GRID[None, :, None] / 1000)  # folds x grid x 3
    B = P[:, n, None, :] + U[:, n, None, :] * (GRID[None, :, None] / 1000)
    D = np.linalg.norm(B[:, None, :, :] - A[:, :, None, :], axis=3) * 1000  # folds x a x b
    return D.max(axis=0)
def solve(folds, allow):
    # allow[n] = boolean mask over GRID of the offsets allowed on step n (n = 0..8); least of the largest step, then the path
    P, U = arrays(folds)
    best = np.where(allow[0], 0.0, np.inf); back = []
    for n in range(1, 9):
        M = pairmax(P, U, n)
        C = np.maximum(best[:, None], M)
        C[:, ~allow[n]] = np.inf
        back.append(C.argmin(axis=0)); best = C.min(axis=0)
    b = int(best.argmin()); tau = float(best[b]); path = [b]
    for n in range(8, 0, -1): b = int(back[n - 1][b]); path.append(b)
    return tau, [float(GRID[i]) for i in reversed(path)]
def least_peak(folds, allow, bar):
    # the least largest offset for which every step stays at or under the bar; then the path (smallest offsets first found)
    P, U = arrays(folds); Ms = [pairmax(P, U, n) for n in range(1, 9)]
    for cap in GRID:
        ok = allow[0] & (GRID <= cap); back = []
        for n in range(1, 9):
            okn = ((Ms[n - 1] <= bar) & ok[:, None]); nxt = okn.any(axis=0) & allow[n] & (GRID <= cap)
            back.append(okn.argmax(axis=0)); ok = nxt
        if ok.any():
            b = int(np.argmax(ok)); path = [b]
            for n in range(8, 0, -1): b = int(back[n - 1][b]); path.append(b)
            return float(cap), [float(GRID[i]) for i in reversed(path)]
    return None, None
def steps(folds, o):
    P, U = arrays(folds); o = np.array(o) / 1000
    Q = P + U * o[None, :, None]
    return np.linalg.norm(Q[:, 1:, :] - Q[:, :-1, :], axis=2) * 1000  # folds x 8
cp = np.array([0, 1.2, 0.9]); dd = np.array([0, -0.17539952554492513, -0.9844973369383055]); th = math.tan(math.radians(35)); asp = 16 / 9
rt = np.cross(dd, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, dd)
def px(Q):
    q = Q - cp; z = q @ dd
    return np.stack([((q @ rt) / z / (th * asp) + 1) / 2 * 1920, (1 - (q @ up) / z / th) / 2 * 1080], axis=-1)
def pxsteps(folds, o):
    P, U = arrays(folds); o = np.array(o) / 1000; X = px(P + U * o[None, :, None])
    return np.linalg.norm(X[:, 1:, :] - X[:, :-1, :], axis=2)
zero = GRID == 0; anyv = np.ones_like(GRID, dtype=bool)
def masks(first_zero, n2cap, n4cap, n5cap):
    a = [zero.copy()] + [anyv.copy() for _ in range(6)] + [zero.copy(), zero.copy()]  # n = 0 none; n = 7, 8 none (no share from T1+24)
    if first_zero: a[1] = zero.copy()
    if n2cap is not None: a[2] = GRID <= n2cap
    if n4cap is not None: a[4] = GRID <= n4cap
    if n5cap is not None: a[5] = GRID <= n5cap
    return a
out = []
V = [f for f in F if f["man"] == "Vince"]; D = [f for f in F if f["man"] == "Donnie"]
out.append(f"folds: Vince {len(V)}, Donnie {len(D)}; grid of offsets 0 to 40.0 mm by 0.5; offsets on n = 7, 8 (T1+24, T1+28) held at 0")
for nm, folds in (("Vince", V), ("Donnie", D), ("both men, one shape", V + D)):
    s0 = steps(folds, [0] * 9); out.append(f"{nm}: THE BASE: largest step {s0.max():.2f} mm; steps over 55.0: {(s0 > 55.0).sum()} of {s0.size}; by step {' '.join(f'{x:.1f}' for x in s0.max(axis=0))}; seat px largest {pxsteps(folds, [0]*9).max():.2f}")
    for cn, m in (("any offset on n = 1..6", masks(False, None, None, None)),
                  ("no offset on T1 (n = 1)", masks(True, None, None, None)),
                  ("no offset on T1; n = 2 at most 2.0; n = 4 at most 10.0; n = 5 at most 7.5", masks(True, 2.0, 10.0, 7.5))):
        tau, path = solve(folds, m)
        s = steps(folds, path); p = pxsteps(folds, path)
        out.append(f"  {nm}, {cn}: THE LEAST LARGEST STEP {tau:.2f} mm with offsets (n = 0..8) {path}; by step {' '.join(f'{x:.1f}' for x in s.max(axis=0))}; seat px largest {p.max():.2f}")
        for bar in (54.5, 54.0, 53.0):
            cap, pth = least_peak(folds, m, bar)
            if cap is None: out.append(f"     every step at or under {bar}: NOT REACHED on this grid"); continue
            s = steps(folds, pth); p = pxsteps(folds, pth)
            out.append(f"     every step at or under {bar}: least largest offset {cap:.1f} mm, offsets {pth}; largest step {s.max():.2f}; by step {' '.join(f'{x:.1f}' for x in s.max(axis=0))}; seat px largest {p.max():.2f}, by step {' '.join(f'{x:.1f}' for x in p.max(axis=0))}")
open(sys.argv[1] + ".tmp", "w").write("\n".join(out) + "\n"); os.replace(sys.argv[1] + ".tmp", sys.argv[1])
