# BY SUM on the base's laid places (pos.base4, tree 1713e7ab): Vince's 7 folds stamped on a whole step; the wrist's steps onto T1 and onto T1+4
# when the hand at T1 stands X mm back along the go's line (B) or Y mm higher (L). No build.
import math, sys, os
exec(open("/tmp/gen/wr/fold9/formc.py").read().split("FORMS = ")[0])
V = [f for f in F if f["man"] == "Vince" and f["stamp"] % 4 == 0]
out = [f"Vince's folds stamped on a whole step: {len(V)}: " + ", ".join(f"{f['seed']}/{f['stamp']}" for f in V)]
out.append("base steps mm onto T1, T1+4, T1+8: " + "; ".join(f"{f['stamp']}: " + " ".join(f"{math.dist(f['L'][n], f['L'][n-1])*1000:.1f}" for n in (1, 2, 3)) for f in V))
for nm, kind, mmv in [(f"B{x}", "b", x) for x in (5, 10, 15, 20, 30, 40)] + [(f"L{y}", "l", y) for y in (3, 5, 8, 10, 15, 20)]:
    s1 = []; s2 = []; p1 = []; p2 = []
    for f in V:
        P = f["L"]; to = f["to"]; dx, dz = to[0] - P[1][0], to[1] - P[1][2]; far = math.hypot(dx, dz)
        Q1 = [P[1][0] - dx / far * mmv / 1000, P[1][1], P[1][2] - dz / far * mmv / 1000] if kind == "b" else [P[1][0], P[1][1] + mmv / 1000, P[1][2]]
        s1.append(math.dist(Q1, P[0]) * 1000); s2.append(math.dist(P[2], Q1) * 1000); p1.append(math.dist(px(Q1), px(P[0]))); p2.append(math.dist(px(P[2]), px(Q1)))
    out.append(f"{nm} ({'back along the go' if kind == 'b' else 'higher'} {mmv} mm at T1): step onto T1 {min(s1):.1f}..{max(s1):.1f} mm, onto T1+4 {min(s2):.1f}..{max(s2):.1f} mm (over 55.0: {sum(1 for x in s2 if x > 55.0) + sum(1 for x in s1 if x > 55.0)}); from the seat onto T1 {max(p1):.1f} px, onto T1+4 {max(p2):.1f} px")
open(sys.argv[1] + ".tmp", "w").write("\n".join(out) + "\n"); os.replace(sys.argv[1] + ".tmp", sys.argv[1])
