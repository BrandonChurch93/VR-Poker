# Reads, by files alone, the nine points of the drawn dealt card (card.50, seed 3) against the ashtray and
# the player's roll, as D1's row reads the world's place: a point counts when it is inside the thing's round
# seen from above, over its underside and more than 0.5 mm under its top.
# In: the draws' log (see.draws.rough.49025ee7.log.txt), whose SEEN lines hold the matrix the page drew the
# card with, and one take for the two things' places. Out: one line a tick.
import re, json, math, sys
log, take = sys.argv[1], sys.argv[2]
d = json.load(open(take))
def find(o, want, out):
    if isinstance(o, dict):
        if o.get("id") in want and "p" in o: out[o["id"]] = o
        for v in o.values(): find(v, want, out)
    elif isinstance(o, list):
        for v in o: find(v, want, out)
th = {}; find(d, {"ashtray", "roll.You.0"}, th)
SIZE = {"ashtray": (0.138, 0.03), "roll.You.0": (0.066, 0.054)}  # kinds.ts: size[0] across, size[1] high
for k, t in th.items(): print(f"THING {k}: p ({t['p'][0]*1000:.1f}, {t['p'][1]*1000:.1f}, {t['p'][2]*1000:.1f}) mm, round {SIZE[k][0]*500:.1f} mm, underside {(t['p'][1]-SIZE[k][1]/2)*1000:.1f}, top {(t['p'][1]+SIZE[k][1]/2)*1000:.1f} mm")
pts = [(a*0.0635/2, 0.0, b*0.089/2) for a in (-1, 0, 1) for b in (-1, 0, 1)]
seen = {}
for line in open(log):
    m = re.match(r"SEEN see\.scan\.tick(\d+)\.a\.\S+: tick \d+: card\.50 in the mesh .*matrix (.*)$", line)
    if m: seen[int(m.group(1))] = [float(v) for v in m.group(2).split()]
tot = {k: [0, 0.0, 0, 0.0, 0] for k in th}
for tick in sorted(seen):
    M = seen[tick]; row = []
    for k, t in th.items():
        r = SIZE[k][0] / 2; top = t["p"][1] + SIZE[k][1] / 2; under = t["p"][1] - SIZE[k][1] / 2
        n = 0; deep = 0.0; inmost = 0.0
        for (x, y, z) in pts:
            X = M[0]*x + M[4]*y + M[8]*z + M[12]; Y = M[1]*x + M[5]*y + M[9]*z + M[13]; Z = M[2]*x + M[6]*y + M[10]*z + M[14]
            dist = math.hypot(X - t["p"][0], Z - t["p"][2])
            if dist < r and Y > under - 0.00005 and top - Y > 0.0005:
                n += 1; deep = max(deep, top - Y); inmost = max(inmost, r - dist)
        if n:
            row.append(f"{k}: {n} of 9 points, deepest {deep*1000:.1f} mm under its top, farthest inside its round {inmost*1000:.1f} mm")
            a = tot[k]; a[0] += 1
            if deep > a[1]: a[1], a[2] = deep, tick
            if inmost > a[3]: a[3], a[4] = inmost, tick
    print(f"NINE tick {tick}: drawn at ({M[12]*1000:.1f}, {M[13]*1000:.1f}, {M[14]*1000:.1f}) mm; " + ("; ".join(row) if row else "in no thing of the two"))
for k, a in tot.items(): print(f"SUM {k}: ticks read {len(seen)} (every second tick {min(seen)} to {max(seen)}); ticks with a point inside {a[0]}; deepest {a[1]*1000:.1f} mm under its top (tick {a[2]}); farthest inside its round {a[3]*1000:.1f} mm (tick {a[4]})")
