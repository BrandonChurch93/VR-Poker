#!/usr/bin/env python3
"""group122.py: rows122.out's BY ROW table laid together where rows hold the same line (the same stored colour, the same span, the same bytes at every
share). Written AFTER rows122.py's run; it reads rows122.out's text alone, computes no new model and holds no bar. The one sum it adds, said here as
added after the run: the lay's weighted green over VT96f's at each share (least..greatest by the spans)."""
import re, sys, collections
L = open(sys.argv[1] if len(sys.argv) > 1 else "rows122.out").read().split("\n"); i0 = [i for i, l in enumerate(L) if l.startswith("row ")][0]
SH = [float(x[1:]) for x in L[i0].split()[8:]]; G = collections.OrderedDict()
for l in L[i0 + 1:]:
    if not l.strip(): continue
    m = re.match(r"\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)\.\.\s*([\d.]+)\s+(.*)$", l); row, r, g, b = (int(m.group(k)) for k in (1, 2, 3, 4)); w = float(m.group(5))
    cells = tuple(tuple(int(x) for x in c.split(" / ")[0].split("|")) for c in re.split(r"\s{2,}", m.group(8).strip())); assert len(cells) == len(SH)
    k = (r, g, b, m.group(6), m.group(7), cells); G.setdefault(k, [0, 0.0, []]); G[k][0] += 1; G[k][1] += w; G[k][2].append(row)
n = sum(v[0] for v in G.values()); print(f"group122.py: {n} rows in {len(G)} groups of the same line; the lay's weight sums to {sum(v[1] for v in G.values()):.4f}")
print("rows  weight  r  g  b  r/g   span of v     " + " ".join(f"{s:.3f}".ljust(5) for s in SH) + "   the rows")
for k, v in sorted(G.items(), key=lambda q: -q[1][1] - q[0][1] * 1e-6):
    rs = sorted(v[2]); rr = f"{rs[0]}..{rs[-1]}" if rs[-1] - rs[0] + 1 == len(rs) else ",".join(str(x) for x in rs)
    print(f"{v[0]:4d}  {v[1]:.4f} {k[0]:2d} {k[1]:2d} {k[2]:2d}  {k[0] / k[1]:.2f}  {k[3]:>5}..{k[4]:>5}  " + " ".join("|".join(str(x) for x in c).ljust(5) for c in k[5]) + "   " + rr)
print("\nBY SHARE, by the lay's weight (close, the widest speech): the weight on rows that step for certain, that step or not (one of two), that do not step; the weighted green over VT96f's, least..greatest")
for j, s in enumerate(SH):
    cer = sum(v[1] for k, v in G.items() if k[5][j][-1] < k[1]); two = sum(v[1] for k, v in G.items() if k[5][j][-1] == k[1] and k[5][j][0] < k[1]); no = sum(v[1] for k, v in G.items() if k[5][j][0] == k[1])
    g0 = sum(v[1] * k[1] for k, v in G.items()); lo = sum(v[1] * k[5][j][0] for k, v in G.items()) / g0; hi = sum(v[1] * k[5][j][-1] for k, v in G.items()) / g0
    print(f"x {s:.3f}: for certain {cer:.3f}, one of two {two:.3f}, not {no:.3f}; weighted green x {lo:.4f}..{hi:.4f}")
