# castread.py <cast file>: my own sums of the cast's lines: per road the farthest and the cuts over 0.01 mm, in both orders; the largest gap between the two orders; W's place against the drawn place by my own subtraction.
import re, sys
N = 0; most = {}; over = {}; gap = 0.0; wown = 0.0; looked = 0; s1over = []
for l in open(sys.argv[1]):
    m = re.match(r"ZZC CUT (\d+): other order (.*?); his order (.*?); drawn \((.*?)\) W \((.*?)\); look set back (\w+); cut's own step ([\d.]+)", l)
    if not m: continue
    N += 1
    o = dict(zip(m[2].split()[0::2], map(float, m[2].split()[1::2]))); h = dict(zip(m[3].split()[0::2], map(float, m[3].split()[1::2])))
    for tag, d in (("other", o), ("his", h)):
        for k, v in d.items():
            most[(tag, k)] = max(most.get((tag, k), 0), v); over[(tag, k)] = over.get((tag, k), 0) + (v > 0.01)
    gap = max(gap, max(abs(o[k] - h[k]) for k in o))
    a = [float(x) for x in m[4].split(",")]; b = [float(x) for x in m[5].split(",")]
    wown = max(wown, sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5)
    looked += m[6] == "true"
    if o["S1"] > 0.01: s1over.append((int(m[1]), o["S1"]))
print(f"{N} cuts, the look set back at {looked}")
for tag in ("his", "other"): print(f"  {tag} order: " + "; ".join(f"{k} {most[(tag, k)]:.3f} mm, {over[(tag, k)]} cuts" for k in ("S1", "W", "WT", "WX", "F")))
print(f"  the two orders apart at the most {gap:.3f} mm; W from the drawn place by my own subtraction of the printed places, at the most {wown:.4f} mm")
print("  S1 over 0.01 mm, other order:", ", ".join(f"{t} {v:.3f}" for t, v in s1over))
