import sys, numpy as np
sys.path.insert(0, "/tmp/vh/ep"); from ept import *
gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); a, b = 1756, 1781
fx, fl, ftop, FQ, FQm = edge(gf); rx, rl, rtop, RQ, RQm = edge(gr)
ids, wt = [5952, 5966], np.array([1.0, 0.0])
g2 = {"P": np.vstack([gr["P"], wt @ gf["P"][ids]]), "part": np.append(gr["part"], 0), "T": {k: np.vstack([v, wt @ gf["T"][k][ids]]) for k, v in gr["T"].items()}, "extras": gr["extras"]}; n = len(gr["P"]); tri = []
for q in gr["tri"]:
    q = q.tolist()
    if a in q and b in q:
        k = [j for j in range(3) if {q[j], q[(j + 1) % 3]} == {a, b}][0]; p0, p1, p2 = q[k], q[(k + 1) % 3], q[(k + 2) % 3]; tri += [[p0, n, p2], [n, p1, p2]]
    else: tri.append(q)
g2["tri"] = np.array(tri); x2, l2, t2, Q2, _ = edge(g2); pt = A.parts(g2); show = (g2["part"] == 0) & ~pt["sb"]; ts = g2["tri"][show[g2["tri"]].all(1)]
for x in (435, 440, 445, 450, 452, 455, 458, 461, 464, 467, 470, 472):
    y = np.interp(x, x2, l2) - 0.15; A2, B2, C2 = Q2[ts[:, 0]], Q2[ts[:, 1]], Q2[ts[:, 2]]; dd = (B2[:, 0] - A2[:, 0]) * (C2[:, 1] - A2[:, 1]) - (C2[:, 0] - A2[:, 0]) * (B2[:, 1] - A2[:, 1]); ok = abs(dd) > 1e-12
    u = ((x - A2[:, 0]) * (C2[:, 1] - A2[:, 1]) - (C2[:, 0] - A2[:, 0]) * (y - A2[:, 1])) / np.where(ok, dd, 1); v = ((B2[:, 0] - A2[:, 0]) * (y - A2[:, 1]) - (x - A2[:, 0]) * (B2[:, 1] - A2[:, 1])) / np.where(ok, dd, 1); hit = np.nonzero(ok & (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9))[0]
    print("x %d: rough's edge %.1f, film's %.1f (over %+.2f); triangles under the edge: %s" % (x, y + 0.15, np.interp(x, fx, fl), y + 0.15 - np.interp(x, fx, fl), [(ts[h].tolist(), round(float((1 - u[h] - v[h]) * A2[h, 2] + u[h] * B2[h, 2] + v[h] * C2[h, 2]), 1)) for h in hit]))
for p in (1756, 1781, 1782, 1767, 1761, 1783, n): print(p, "still", np.round(Q2[p], 1).tolist(), "film's edge at its x %.1f" % np.interp(Q2[p, 0], fx, fl))
