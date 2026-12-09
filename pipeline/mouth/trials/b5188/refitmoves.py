"""B5188 (3)(c), beside (F2): how far the rows that move between two fitted heads move. refitmoves.py <base fitted.glb> <refit fitted.glb>
Per shape whose place delta differs: rows by part, and how many differ by over 0.001, 0.01, 0.1 and 0.5 mm in the head file's own mm (piece mm x 1.84);
the rows over 0.1 mm with their part, rest place and difference. Files alone."""
import sys, json, numpy as np
sys.path.insert(0, __file__.rsplit('/trials/', 1)[0]); import glbio
def head(p):
    g, b = glbio.load(p); d = glbio.read_draw(g, b, "head"); prim = d["prim"] if "prim" in d else d["mesh"]["primitives"][0]
    return d["attrs"], [glbio.acc(g, b, t["POSITION"]).astype(np.float64) for t in prim.get("targets", [])], d["names"]
A, B = head(sys.argv[1]), head(sys.argv[2]); part = np.round(A[0]["_PART"][:, 0]).astype(int); P = A[0]["POSITION"].astype(np.float64) * 1000
names = {0: 'skin', 1: 'part 1', 2: 'part 2', 3: 'part 3', 4: 'part 4', 5: 'part 5'}
rest = np.linalg.norm(A[0]["POSITION"].astype(np.float64) - B[0]["POSITION"].astype(np.float64), axis=1) * 1000
print(f"rest: rows that differ {int((rest > 0).sum())} by part { {int(p): int(((rest > 0) & (part == p)).sum()) for p in np.unique(part[rest > 0])} }, greatest {rest.max():.4f} mm")
big = {}
for n, x, y in zip(A[2], A[1], B[1]):
    d = np.linalg.norm(x - y, axis=1) * 1000
    if not (d > 0).any(): continue
    print(f"{n}: rows {int((d > 0).sum())} by part { {int(p): int(((d > 0) & (part == p)).sum()) for p in np.unique(part[d > 0])} }; over 0.001 mm {int((d > 0.001).sum())}, over 0.01 mm {int((d > 0.01).sum())}, over 0.1 mm {int((d > 0.1).sum())}, over 0.5 mm {int((d > 0.5).sum())}; greatest {d.max():.4f} mm")
    for i in np.nonzero(d > 0.1)[0]: big.setdefault(int(i), {})[n] = [round(float(v), 3) for v in (y[i] - x[i]) * 1000]
for i, s in sorted(big.items()): print(f"  row {i} part {part[i]} rest ({P[i][0]:.2f}, {P[i][1]:.2f}, {P[i][2]:.2f}) mm: {s}")
