import sys, numpy as np
sys.path.insert(0, "/tmp/vh/ep"); from ept import *
gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); a, b = 1756, 1781
fx, fl, ftop, FQ, FQm = edge(gf); rx, rl, rtop, RQ, RQm = edge(gr)
def nrm(P, q): return np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])
def trial(ids, wt, flip):
    wt = np.array(wt, float); ids = list(ids)
    g2 = {"P": np.vstack([gr["P"], wt @ gf["P"][ids]]), "part": np.append(gr["part"], 0), "T": {k: np.vstack([v, wt @ gf["T"][k][ids]]) for k, v in gr["T"].items()}, "extras": gr["extras"]}; n = len(gr["P"]); tri = []
    for q in gr["tri"]:
        q = q.tolist()
        if a in q and b in q:
            k = [j for j in range(3) if {q[j], q[(j + 1) % 3]} == {a, b}][0]; p0, p1, p2 = q[k], q[(k + 1) % 3], q[(k + 2) % 3]; tri += [[p0, n, p2], [n, p1, p2]]
        else: tri.append(q)
    if flip:
        # the side 1756-1782 turned: triangles (n,1756,1782) and (1761,1782,1756) become (n,1756,1761) and (n,1761,1782)
        out = []
        for q in tri:
            if set(q) == {n, 1756, 1782}: k = q.index(n); q2 = [q[k], q[(k + 1) % 3], q[(k + 2) % 3]]; assert q2[1:] == [1756, 1782], q2; out += [[n, 1756, 1761], [n, 1761, 1782]]
            elif set(q) == {1761, 1782, 1756}: pass
            else: out.append(q)
        tri = out
    g2["tri"] = np.array(tri); x2, l2, t2, Q2, Qm2 = edge(g2); d2, xs2 = over(fx, fl, x2, l2, RQ[1756, 0], RQ[1782, 0])
    new = [q for q in tri if n in q]; P0 = g2["P"]; ang = lambda P: [round(float(np.degrees(np.arccos(np.clip(nrm(P, q) @ nrm(P, new[0]) / np.linalg.norm(nrm(P, q)) / np.linalg.norm(nrm(P, new[0])), -1, 1)))), 1) for q in new]
    print("film %s weights %s flip %s: triangles %d; new point still (%.1f, %.1f); over 3 px: %d of %d, greatest %+.2f at x %.1f, least %+.2f at x %.1f, median %+.2f; columns over 3 from/to %s; the new point's triangles %s, their turn from the first at rest %s, in the laugh %s; least area mm2 rest %.2f" % (ids, np.round(wt, 2).tolist(), flip, len(tri), Q2[n, 0], Q2[n, 1], (d2 > 3).sum(), len(d2), d2.max(), xs2[d2.argmax()], d2.min(), xs2[d2.argmin()], np.median(d2), (xs2[d2 > 3][[0, -1]].round(1).tolist() if (d2 > 3).any() else None), new, ang(P0), ang(Qm2), min(np.linalg.norm(nrm(P0 * 1000, q)) / 2 for q in new)), flush=True)
trial([5952, 5966], (1, 0), True)
for w in (0.5, 1.0): trial([5952, 5951], (1 - w, w), True)
trial([5952, 5966], (0.75, 0.25), True)
