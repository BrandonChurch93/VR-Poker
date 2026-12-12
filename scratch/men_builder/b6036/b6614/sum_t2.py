# B6651/B6658: the sum of the pile read (zz_t2). usage: python3 sum_t2.py <t2.raw.txt> <t3.raw.txt>
import re, sys
from collections import defaultdict
strip = lambda l: re.sub(r"^.*?(B6[0-9]+[PT] seed)", r"\1", l).rstrip()
a = open(sys.argv[1], errors="replace").read().splitlines(); b = open(sys.argv[2], errors="replace").read().splitlines()
for tag in ("B6584P seed \\d+ PUSH", "B6614T seed \\d+ TOPUP"):
    x = [strip(l) for l in a if re.search(tag, l)]; y = [strip(l) for l in b if re.search(tag, l)]
    print(f"{tag}: {len(x)} lines here, {len(y)} in the 7:00 PM print; byte for byte the same: {x == y and len(x) > 0}; differing {sum(1 for p, q in zip(x, y) if p != q) + abs(len(x) - len(y))}")
for l in a:
    if "B6651T seed" in l and " ACT " in l: print(strip(l))
rr = re.compile(r'B6651T seed (\d+) RAW (\S+) (\w+) first (-?\d+): .*?; hold at the touch against the stack ([\d.-]+) / ([\d.-]+) / ([\d.-]+) mm, against its landing on the pile ([\d.-]+) / ([\d.-]+) / ([\d.-]+) mm \(whole / level / height\); hold at the let go against the landing ([\d.-]+) mm; the hold\'s longest step from touch to let go ([\d.-]+) mm on tick (-?\d+)')
G = defaultdict(list); n = 0; notread = 0
for l in a:
    if "B6651T seed" in l and " RAW " in l:
        m = rr.search(l)
        if m: G[(int(m.group(1)), m.group(3), int(m.group(4)))].append([float(m.group(i)) for i in range(5, 13)] + [int(m.group(13))]); n += 1
        else: notread += 1
rng = lambda v: f"{min(v):.1f}" if max(v) - min(v) < 0.05 else f"{min(v):.1f} to {max(v):.1f}"
for (seed, seat, first), rows in sorted(G.items()):
    c = list(zip(*rows))
    print(f"PILE seed {seed} {seat} first {first}: {len(rows)} stacks; hold at the touch against the stack whole {rng(c[0])} / level {rng(c[1])} / height {rng(c[2])} mm; against the landing on the pile whole {rng(c[3])} / level {rng(c[4])} / height {rng(c[5])} mm; hold at the let go against the landing {rng(c[6])} mm; the hold's longest step in a tick, touch to let go, {rng(c[7])} mm")
for seat in ("Vince", "Donnie"):
    rows = [r for (s, st, f), rs in G.items() if st == seat for r in rs]
    if rows:
        c = list(zip(*rows))
        print(f"PILE ALL {seat}: {len(rows)} stacks; against the stack whole {rng(c[0])} / level {rng(c[1])} / height {rng(c[2])} mm; against the pile whole {rng(c[3])} / level {rng(c[4])} / height {rng(c[5])} mm; at the let go against the landing {rng(c[6])} mm; the hold's longest step {rng(c[7])} mm")
print(f"RAW lines with the pile read {n}; without {notread}")
for l in a:
    if re.search(r"^\s*(Test Files|Tests|Duration)\s", l) or "✓" in l or "×" in l: print(l.strip()[:200])
