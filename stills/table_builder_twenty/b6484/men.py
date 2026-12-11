# men.py <log>: for each of the three cards, the stamp it carries, the giver's steps, and the tick it first moves as drawn.
import re, sys
P = {}; H = {}
for l in open(sys.argv[1], errors="replace"):
    m = re.match(r"ZZP (card\.\d+) tick (\d+): step ([\d.]+) mm;.*?stamp (.*?); fan", l)
    if m: P.setdefault(m[1], []).append((int(m[2]), float(m[3]), m[4]))
    m = re.match(r"ZZH (card\.\d+) tick (\d+): Sal \"(.*?)\"\.(\d+) since (\d+) until (\d+); the drawn card to Sal's R hold ([\d.]+) mm, to his L hold ([\d.]+) mm;.*giver's steps (.*)$", l)
    if m: H.setdefault(m[1], {})[int(m[2])] = (m[3], int(m[5]), float(m[7]), float(m[8]), m[9].strip())
for c in sorted(P, key=lambda s: int(s.split(".")[1])):
    rows = P[c]; leave = next((t for t, s, _ in rows if s > 0.05), None)
    stamps = []
    for t, s, st in rows:
        if not stamps or stamps[-1][1] != st: stamps.append((t, st))
    givers = []
    for t in sorted(H[c]):
        g = H[c][t][4]
        if not givers or givers[-1][1] != g: givers.append((t, g))
    print(f"{c}: first moves as drawn on tick {leave}; largest step {max(s for _, s, _ in rows):.1f} mm")
    for t, st in stamps: print(f"   stamp from tick {t}: {st[:170]}")
    for t, g in givers: print(f"   giver's steps from tick {t}: {g[:200]}")
    if leave: h = H[c][leave]; print(f"   on tick {leave}: Sal \"{h[0]}\" since {h[1]}; card to his R hold {h[2]} mm, L hold {h[3]} mm")
