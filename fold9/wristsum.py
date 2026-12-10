# BY SUM, no build: Donnie's left wrist as the form asks it against where his arm can stand (shoulder to wrist no more than 499.50 mm of the arm's 500.00 mm,
# the most read on the drawn A2 build), on the base's shoulder and wrist (ARMP rows, tree 1713e7ab) and the base's laid places (pos.base4).
import re, math, sys, os, json
exec(open("/tmp/gen/wr/fold9/formc.py").read().split("FORMS = ")[0])
A = {}
for s in (3, 2, 1987):
    for l in open(f"/tmp/gen/wr/fold9/armp.s{s}.log", errors="replace"):
        l = re.sub(r'\x1b\[[0-9;]*m', '', l)
        if l.startswith("ARMP "):
            v = l.split(); A[(int(v[1]), int(v[2]), int(v[3]))] = (tuple(map(float, v[4:7])), tuple(map(float, v[7:10])), float(v[10]))
out = [f"ARMP rows {len(A)}"]
D = [f for f in F if f["man"] == "Donnie"]
FORMS = [("BASE", [0]*8), ("A2", [1, 1, 1, .75, .5, .25, 0, 0]), ("Da", [1, 1, 1, 3/16, .5, .25, 0, 0]), ("Db", [1, 1, 1, 3/16, 1/8, 1/16, 0, 0])]
LIM = 499.50
off = max(math.dist(f["L"][n], A[(f["seed"], f["stamp"], n)][1]) * 1000 for f in D for n in range(1, 9) if (f["seed"], f["stamp"], n) in A)
out.append(f"the base's laid wrist (pos.base4) against the ARMP wrist, largest difference over {sum(1 for f in D for n in range(1,9) if (f['seed'], f['stamp'], n) in A)} places: {off:.3f} mm")
for nm, sh in FORMS:
    rows = []
    for f in D:
        Q = laid(f, "g", sh)
        for n in range(1, 9):
            k = (f["seed"], f["stamp"], n)
            if k not in A: continue
            sp = A[k][0]; want = Q[n]
            # the form moves the wrist's target from the ARMP wrist by the same offset as from the laid place
            w = [A[k][1][i] + (Q[n][i] - f["L"][n][i]) for i in range(3)]
            dist = math.dist(sp, w) * 1000
            rows.append((dist - LIM, dist, f["seed"], f["stamp"], n))
    over = [r for r in rows if r[0] > 0.2]; over0 = [r for r in rows if r[0] > 0]
    out.append(f"{nm}: places {len(rows)}; shoulder to the asked wrist beyond {LIM} mm: {len(over0)}; beyond it by more than 0.2 mm: {len(over)} on {len({(r[2], r[3]) for r in over})} folds; largest shoulder-to-wrist {max(rows)[1]:.2f} mm (seed {max(rows)[2]} stamp {max(rows)[3]} T1+{4*(max(rows)[4]-1)}), that is {max(rows)[0]:+.2f} mm against {LIM}")
    for r in sorted(over, reverse=True)[:8]: out.append(f"     seed {r[2]} stamp {r[3]} T1+{4*(r[4]-1)}: asked {r[1]:.2f} mm from the shoulder, {r[0]:.2f} mm beyond {LIM}")
    out.append("     by step, the largest shoulder-to-wrist mm: " + " ".join(f"{max(r[1] for r in rows if r[4] == n):.2f}" for n in range(1, 9)))
open(sys.argv[1] + ".tmp", "w").write("\n".join(out) + "\n"); os.replace(sys.argv[1] + ".tmp", sys.argv[1])
