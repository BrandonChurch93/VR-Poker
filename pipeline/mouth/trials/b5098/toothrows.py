"""B5098, a print's tool: the rows (by index in mesh 3, the head's draw) of the lower row's teeth of a head file, tooth by tooth (joined pieces of _PART 2
by the triangles), written as proofP.mjs --loop files {"edge": [rows]} (its parts picture paints those rows cyan and leaves the file untouched).
usage: toothrows.py <head.glb> <out dir>: writes pair<k>.json, k = 1 (front) .. 6 (back), both sides' teeth of that rank; prints each tooth."""
import sys, json, os, importlib.util
spec = importlib.util.spec_from_file_location('mr', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'movedrows.py'))
src = open(spec.origin).read().split("(pa, qa, ta, sa), (pb, qb, tb, sb)")[0]; ns = {}; exec(src, ns)
import numpy as np
from collections import defaultdict
pa, qa, ta, sa = ns['load'](sys.argv[1]); S = 1000.0 if np.abs(pa).max() < 5 else 1.0; par = np.arange(len(pa)); low = qa == 2
def find(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
for t in ta:
    if low[t].all(): a, b, c = find(t[0]), find(t[1]), find(t[2]); par[b] = a; par[c] = a
g = defaultdict(list)
for i in np.nonzero(low)[0]: g[find(i)].append(int(i))
teeth = sorted(((pa[r].mean(0) * S, r) for r in g.values()), key=lambda e: -e[0][2]); os.makedirs(sys.argv[2], exist_ok=True)
for k in range(6):
    two = teeth[2 * k: 2 * k + 2]; rows = sorted(two[0][1] + two[1][1]); json.dump({"edge": rows}, open(f"{sys.argv[2]}/pair{k + 1}.json", 'w'))
    print(f"pair {k + 1}: " + "; ".join(f"x {c[0]:+.1f} z {c[2]:+.1f} rows {len(r)} (index {min(r)}..{max(r)})" for c, r in two) + f"; rows in the file {len(rows)}")
