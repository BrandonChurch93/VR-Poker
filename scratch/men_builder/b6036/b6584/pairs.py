# B6584 (3)(c): reads run P's print (no game run): for each night the pushes in today's order and under S1,
# the pairs that change order, the pairs on one tick, and the closest pairs.  usage: python3 pairs.py p.raw.txt
import re, sys
rx = re.compile(r"B6584P seed (\d+) PUSH (\d+) (\w+) (\w+) (\d+) stack\(s\): happening (-?\d+), stacks' first tick (-?\d+), his action since (-?\d+), touch (-?\d+), sound under S1 (-?\d+) \((-?\d+) later; ([^;]+);")
nights = {}
for line in open(sys.argv[1], errors="replace"):
    m = rx.search(line)
    if m:
        seed = int(m.group(1))
        nights.setdefault(seed, []).append(dict(n=int(m.group(2)), seat=m.group(3), kind=m.group(4), stacks=int(m.group(5)), h=int(m.group(6)), first=int(m.group(7)), since=int(m.group(8)), touch=int(m.group(9)), f=int(m.group(10)), how=m.group(12)))
tot = 0
for seed, ps in nights.items():
    tot += len(ps)
    swaps = [(a, b) for i, a in enumerate(ps) for b in ps[i + 1:] if (a["h"] < b["h"] and a["f"] > b["f"]) or (a["h"] > b["h"] and a["f"] < b["f"])]
    ties = [(a, b) for i, a in enumerate(ps) for b in ps[i + 1:] if a["f"] == b["f"] and a["h"] != b["h"]]
    tiesToday = [(a, b) for i, a in enumerate(ps) for b in ps[i + 1:] if a["h"] == b["h"]]
    by = sorted(ps, key=lambda p: (p["f"], p["h"]))
    gaps = sorted(((b["f"] - a["f"], a, b) for a, b in zip(by, by[1:])), key=lambda g: g[0])
    byh = sorted(ps, key=lambda p: p["h"])
    gapsT = sorted(((b["h"] - a["h"], a, b) for a, b in zip(byh, byh[1:])), key=lambda g: g[0])
    hows = {}
    for p in ps: hows[(p["seat"], p["how"])] = hows.get((p["seat"], p["how"]), 0) + 1
    late = {}
    for s in ("Sal", "Vince", "Donnie", "You"):
        l = sorted(p["f"] - p["h"] for p in ps if p["seat"] == s)
        t = sorted(p["f"] - p["h"] for p in ps if p["seat"] == s and p["how"] == "touch")
        late[s] = (len(l), l[0] if l else None, l[-1] if l else None, t[0] if t else None, t[-1] if t else None)
    print(f"seed {seed}: {len(ps)} pushes; swaps {len(swaps)}; on one tick under S1 and not today {len(ties)}; on one tick today {len(tiesToday)}; least gap today {gapsT[0][0]}, under S1 {gapsT and gaps[0][0]}")
    print("   by seat (count, least, most later; of the touched: least, most):", late)
    print("   how:", sorted(hows.items()))
    for g, a, b in gaps[:3]:
        print(f"   close under S1: {g} ticks: push {a['n']} {a['seat']} {a['kind']} (h {a['h']}, S1 {a['f']}) then push {b['n']} {b['seat']} {b['kind']} (h {b['h']}, S1 {b['f']}); today {b['h'] - a['h']} apart")
    for a, b in swaps[:5]:
        print(f"   SWAP: push {a['n']} {a['seat']} {a['kind']} (h {a['h']}, S1 {a['f']}) and push {b['n']} {b['seat']} {b['kind']} (h {b['h']}, S1 {b['f']})")
    for p in ps:
        if p["how"] not in ("touch", "no steps", "no stack stamped"):
            print(f"   {p['how']}: push {p['n']} {p['seat']} {p['kind']} {p['stacks']} stack(s), h {p['h']}, first {p['first']}, since {p['since']}")
print("all nights:", tot, "pushes on", len(nights), "nights")
