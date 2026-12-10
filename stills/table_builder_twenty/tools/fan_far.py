#!/usr/bin/env python3
# A reading tool of table_builder_twenty's (the lead's B5699 (3)): how far the world's place of a man's card
# stands from the drawn one on the ticks between his row and his hand. World: the ZZF ROW lines of
# zz_fanwaytake's prints. Drawn: the SEENALL lines of the small draws (the card's row in its mesh, read in the page).
import re, sys, statistics, math
world, drawn = {}, {}
for s in (3, 5, 8):
    for line in open(f"/tmp/fanwaytake.{s}.raw.txt"):
        m = re.match(r"ZZF ROW seed (\d+) tick (\d+) (\S+) seat (\S+) spot (\S+) share (\S+) p (\S+) (\S+) (\S+) q \S+ \S+ \S+ \S+ take (\S+)", line)
        if m and m.group(10) == "true":
            world[(int(m[1]), int(m[2]), m[3])] = (m[4], m[5], float(m[6]), [float(m[7]), float(m[8]), float(m[9])])
    try:
        for line in open(f"/home/user/see/fan/fan.draw.49025ee7.rough.seed{s}.log"):
            m = re.match(r"SEENALL seed (\d+) tick (\d+) (\S+) (.*)$", line)
            if m:
                v = [float(x) for x in m[4].split()]
                drawn[(int(m[1]), int(m[2]), m[3])] = v[12:15]
    except FileNotFoundError:
        pass
def far(a, b): return math.dist(a, b) * 1000
for s in (3, 5, 8):
    rows = [(far(w[3], drawn[k]), k, w) for k, w in world.items() if k[0] == s and k in drawn]
    miss = len([k for k in world if k[0] == s and k not in drawn])
    if not rows: print(f"FAR seed {s}: nothing drawn yet"); continue
    ticks = len({k[1] for _, k, _ in rows})
    def line(name, part):
        if not part: return f"{name}: none"
        d = sorted(x[0] for x in part); g = max(part)
        under = [(w[3][1] - 0.74) * 1000 for _, _, w in part]
        return (f"{name}: card-ticks {len(part)}; greatest {g[0]:.1f} mm (tick {g[1][1]}, {g[1][2]}, {g[2][0]}, spot {g[2][1]}, share {g[2][2]:.3f}; world ({', '.join(f'{v*1000:.1f}' for v in g[2][3])}), drawn ({', '.join(f'{v*1000:.1f}' for v in drawn[g[1]])})); "
                f"middle {statistics.median(d):.1f} mm; under 1 mm {sum(1 for v in d if v < 1)}, over 60 mm {sum(1 for v in d if v > 60)}")
    print(f"FAR seed {s}: ticks read {ticks}; card-ticks not found in the drawn rows {miss}")
    print("  " + line("all", rows))
    for man in ("Sal", "Vince", "Donnie"):
        print("  " + line(man, [r for r in rows if r[2][0] == man]))
    for spot in ("fan", "row"):
        print("  " + line(f"spot {spot}", [r for r in rows if r[2][1] == spot]))
