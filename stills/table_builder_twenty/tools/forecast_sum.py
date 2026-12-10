# forecast_sum.py <dir> <variant name>...: bar D8 (a) and (b) by sums on the ways zz_forecast wrote (fc.<name>.s<seed>.txt,
# seeds 2, 3, 5, 8): for each hand of the player at rest, card-ticks of his five dealt cards with one of the nine
# points between faces of the hand ("through"), and cards that rest with a point under a face ("under"). The hands'
# faces: the world's faces of still-file.hand.mjs on a landing tick (the same bytes on both trees and all seeds).
# Also the lowest of the player's cards' undersides against the things' tops is not read here (zz_forecast's own
# tree does that in its form). Not reckoned: a hand turned, lifted or in another pose; the tracked hand.
import sys, json, glob
import numpy as np
import os
D = sys.argv[1]; CARD = (0.0635, 0.089)
# FC_SQUARE_Z (mm): a second forecast of the WAY by sums: from that z on, the card is taken as already turned as it rests.
SQ = float(os.environ["FC_SQUARE_Z"]) if "FC_SQUARE_Z" in os.environ else None
j = json.load(open(sorted(glob.glob("/home/user/see/hand/see.scan.tick4*.a.61985a33.s2.rough.png.hand.json"))[0]))
tri = {s: np.array(j["world"][s], dtype=np.float64).reshape(-1, 3, 3) for s in ("left", "right")}
def exact(Tr, pts):
    a, b, c = Tr[:, 0], Tr[:, 1], Tr[:, 2]
    d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2]); ok = np.abs(d) > 1e-14; dd = np.where(ok, d, 1)
    out = []
    for p in pts:
        u = ((b[:, 2] - c[:, 2]) * (p[0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (p[2] - c[:, 2])) / dd; v = ((c[:, 2] - a[:, 2]) * (p[0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (p[2] - c[:, 2])) / dd
        inn = ok & (u >= 0) & (v >= 0) & (1 - u - v >= 0); y = u[inn] * a[inn, 1] + v[inn] * b[inn, 1] + (1 - u[inn] - v[inn]) * c[inn, 1]
        out.append((bool((y > p[1]).any() and (y < p[1]).any()), bool((y > p[1]).any())))
    return np.array(out).reshape(-1, 2)
box = {s: (T[:, :, 0].min(), T[:, :, 0].max(), T[:, :, 2].min(), T[:, :, 2].max()) for s, T in tri.items()}
def read(name, seed):
    rows = {}
    for l in open(f"{D}/fc.{name}.s{seed}.txt"):
        w = l.split()
        if len(w) < 16 or w[4] != "deal": continue
        rows.setdefault(w[1], []).append((int(w[0]), w[2], [float(x) for x in w[5:13]]))
    P = []; land = {}
    for c, v in (sorted(rows.items(), key=lambda kv: kv[1][-1][0])):
        g = [k for k, r in enumerate(v) if r[1] == "goes"]
        if not g or v[-1][1] != "rest" or v[-1][2][2] < 150 or abs(v[-1][2][0]) > 200: continue
        for t, part, r in v[g[0] - 1 if g[0] > 0 else 0:]:
            x, y, z, e0, e2, e8, e10, e5 = r
            if SQ is not None and z > SQ: e0, e2, e8, e10 = v[-1][2][3:7]
            for i in (-1, 0, 1):
                for k in (-1, 0, 1):
                    P.append((t, len(land), x / 1000 + e0 * i * CARD[0] / 2 + e8 * k * CARD[1] / 2, y / 1000, z / 1000 + e2 * i * CARD[0] / 2 + e10 * k * CARD[1] / 2, part == "rest"))
        land[len(land)] = (v[-1][0], v[-1][2][0], v[-1][2][1], v[-1][2][2])
    return np.array(P, dtype=np.float64), land
for name in sys.argv[2:]:
    tot = {"left": [0, 0], "right": [0, 0]}; per = []; places = None
    for seed in (2, 3, 5, 8):
        P, land = read(name, seed); one = [f"s{seed} ({len(land)} cards)"]
        places = places or "; ".join(f"({v[1]:.1f}, {v[3]:.1f}) at {v[2]:.2f}" for _, v in sorted(land.items()))
        for s in ("left", "right"):
            x0, x1, z0, z1 = box[s]; near = (P[:, 2] > x0) & (P[:, 2] < x1) & (P[:, 4] > z0) & (P[:, 4] < z1)
            e = np.zeros((len(P), 2), bool)
            if near.any(): e[near] = exact(tri[s], P[near][:, [2, 3, 4]])
            thr = len({(r[0], r[1]) for r, q in zip(P, e) if q[0]}); und = len({r[1] for r, q in zip(P, e) if q[1] and r[5]})
            tot[s][0] += thr; tot[s][1] += und; one.append(f"{s[0].upper()} {thr}/{und}")
        per.append(" ".join(one))
    print(f"SUM {name}{'' if SQ is None else ' square from z %.0f' % SQ}: through/under left {tot['left'][0]}/{tot['left'][1]}, right {tot['right'][0]}/{tot['right'][1]} on the four seeds | " + " | ".join(per) + f" | the row's places (seed 2): {places}")
