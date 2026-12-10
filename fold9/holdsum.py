# BY SUM on the base's laid places (pos.base4, tree 1713e7ab): Vince's 7 folds stamped on a whole step; the wrist's steps when the hand
# stands back along the go's line by the mm given for T1, T1+4, T1+8. No build.
import math, sys, os
exec(open("/tmp/gen/wr/fold9/formc.py").read().split("FORMS = ")[0])
V = [f for f in F if f["man"] == "Vince" and f["stamp"] % 4 == 0]
FM = {"H1": [30, 15], "H2": [30, 20, 10], "H3": [25, 12.5], "H4": [35, 23, 12], "H5": [22], "H6": [25], "H7": [40, 27, 13], "H8": [30, 15, 5], "H9": [27, 14]}
out = []
for nm, b in FM.items():
    S = []; X = []
    for f in V:
        P = f["L"]; to = f["to"]; Q = {0: P[0]}
        for n in range(1, 9):
            mmv = b[n - 1] if n - 1 < len(b) else 0; dx, dz = to[0] - P[n][0], to[1] - P[n][2]; far = math.hypot(dx, dz)
            Q[n] = [P[n][0] - dx / far * mmv / 1000, P[n][1], P[n][2] - dz / far * mmv / 1000]
        for n in range(1, 9): S.append((math.dist(Q[n], Q[n - 1]) * 1000, f["stamp"], n)); X.append((math.dist(px(Q[n]), px(Q[n - 1])), f["stamp"], n))
    out.append(f"{nm} back {b} mm: over 55.0 mm {sum(1 for s in S if s[0] > 55.0)}; largest {max(S)[0]:.2f} mm (stamp {max(S)[1]} onto T1+{4*(max(S)[2]-1)}); by step " + " ".join(f"{max(s[0] for s in S if s[2] == n):.1f}" for n in range(1, 5)) + f"; from the seat largest {max(X)[0]:.2f} px (onto T1+{4*(max(X)[2]-1)})")
open(sys.argv[1] + ".tmp", "w").write("\n".join(out) + "\n"); os.replace(sys.argv[1] + ".tmp", sys.argv[1])
