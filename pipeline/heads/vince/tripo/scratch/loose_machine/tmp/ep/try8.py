import sys, json, copy, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, "/tmp/vh/ep"); sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import lip_teeth_row as LT, at_still as A, foldrim as FR, ept
from collections import defaultdict
gx = LT.load("/dev/shm/vh/pairs/x/vince-head.rough.glb"); gt = LT.load("/dev/shm/vh/pairs/re/vince-head.rough.glb"); gf = LT.load("/dev/shm/vh/pairs/x/vince-head.film.glb")
fx, fl, ftop, FQ, _ = ept.edge(gf); rx, rl, rtop, RQ, _ = ept.edge(gx); XA, XB = sorted((RQ[1756, 0], RQ[1782, 0]))
def stands(g):
    P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]; n = len(P); behind = np.zeros(n, bool); behind[np.array(g["extras"]["skinBehindTheLips"], int)] = True
    st = np.linalg.norm(T["jawOpen"], axis=1); lower = (part == 0) & (st >= 0.5 * st.max()); fold = lower & behind; shows = lower & ~behind; Q = A.lay(g, FR.W)
    rim = [(c[e], c[(e + 1) % 3]) for c in tri.tolist() if fold[c].any() for e in range(3) if shows[c[e]] and shows[c[(e + 1) % 3]]]; out = []
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        x = Q[i, 0]; y = -np.inf
        for a, b in rim:
            xa, xb = Q[a, 0], Q[b, 0]
            if x < min(xa, xb) - 5e-5 or x > max(xa, xb) + 5e-5: continue
            u = 0 if abs(xb - xa) < 1e-12 else min(1, max(0, (x - xa) / (xb - xa))); y = max(y, Q[a, 1] + u * (Q[b, 1] - Q[a, 1]))
        if y > -np.inf: out.append((float((Q[i, 1] - y) * 1000), int(i)))
    out.sort(reverse=True); return out
def nrm(P, q): return np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])
def turn(P, q1, q2):
    a, b = nrm(P, q1), nrm(P, q2); return float(np.degrees(np.arccos(np.clip(a @ b / max(np.linalg.norm(a) * np.linalg.norm(b), 1e-30), -1, 1))))
def read(name, g, pts):
    x2, l2, t2, Q, Qm = ept.edge(g); d, xs = ept.over(fx, fl, x2, l2, XA, XB); s = stands(g); tri = g["tri"].tolist(); S = defaultdict(list)
    for i, q in enumerate(tri):
        for j in range(3): S[tuple(sorted((q[j], q[(j + 1) % 3])))].append(i)
    Q5 = A.lay(g, FR.W); tr = tl = t5 = 0
    for sd, ts in S.items():
        if len(ts) == 2 and (set(tri[ts[0]]) | set(tri[ts[1]])) & set(pts):
            tr = max(tr, turn(g["P"], tri[ts[0]], tri[ts[1]])); tl = max(tl, turn(Qm, tri[ts[0]], tri[ts[1]])); t5 = max(t5, turn(Q5, tri[ts[0]], tri[ts[1]]))
    e80 = np.interp(Q[1780, 0], x2, l2)
    print("%-34s bar: over 3 in %3d of %d, most %+.2f, least %+.2f | fold row: over 0.5: %d, highest %+.2f (%d), next %+.2f (%d) | 1780 in the still stands %+.2f px over the edge at its column (x %.1f) | turns at all triangles on the changed points (rest / laugh / laugh050): %.1f / %.1f / %.1f" % (name, (d > 3).sum(), len(d), d.max(), d.min(), sum(1 for a, _ in s if a > 0.5), s[0][0], s[0][1], s[2][0], s[2][1], Q[1780, 1] - e80, Q[1780, 0], tr, tl, t5))
PTS = (1781, 7439, 1780, 7348)
read("pair x", gx, (1781, 1780, 7348, 1756, 1782)); read("trial as made", gt, PTS)
def form(src_pt=None, delta=False, share=1.0):
    g = copy.deepcopy(gt)
    for p in (1780, 7348):
        if delta:
            g["P"][p] = gt["P"][p] + share * (gt["P"][1781] - gx["P"][1781])
            for k in g["T"]: g["T"][k][p] = gt["T"][k][p] + share * (gt["T"][k][1781] - gx["T"][k][1781])
        else:
            g["P"][p] = gt["P"][p] + share * (gf["P"][src_pt] - gt["P"][p])
            for k in g["T"]: g["T"][k][p] = gt["T"][k][p] + share * (gf["T"][k][src_pt] - gt["T"][k][p])
    return g
read("1780,7348 -> film 5964", form(5964), PTS); read("1780,7348 -> film 5950", form(5950), PTS); read("1780,7348 + 1781's own change", form(delta=True), PTS)
read("1780,7348 rows alone of 5964", (lambda g: (g["P"].__setitem__(1780, gt["P"][1780]), g["P"].__setitem__(7348, gt["P"][7348]), g)[2])(form(5964)), PTS)
read("1780,7348 rows alone of 5950", (lambda g: (g["P"].__setitem__(1780, gt["P"][1780]), g["P"].__setitem__(7348, gt["P"][7348]), g)[2])(form(5950)), PTS)
