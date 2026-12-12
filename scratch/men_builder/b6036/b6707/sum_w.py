# B6707: the sum of the trial's read (zz_w). usage: python3 sum_w.py <w.raw.txt> <today's t2.raw.txt>
import re, sys
from collections import defaultdict, Counter
strip = lambda l: re.sub(r"^.*?(B6[0-9]+[PTW] seed)", r"\1", l).rstrip()
a = [strip(l) for l in open(sys.argv[1], errors="replace").read().splitlines()]
b = [strip(l) for l in open(sys.argv[2], errors="replace").read().splitlines()]
for l in a:
    m = re.match(r"B6584P seed (\d+), (\d+) ticks, the night ends on tick (\d+): (\d+) pushes", l)
    if m: print(f"NIGHT seed {m.group(1)}: ends on tick {m.group(3)}, {m.group(4)} pushes (trial)")
for l in b:
    m = re.match(r"B6584P seed (\d+), (\d+) ticks, the night ends on tick (\d+): (\d+) pushes", l)
    if m: print(f"NIGHT seed {m.group(1)}: ends on tick {m.group(3)}, {m.group(4)} pushes (the 7:08 PM print)")
hp = lambda L: [re.sub(r", stacks' first tick.*$", "", l) for l in L if re.search(r"B6584P seed \d+ PUSH", l)]
x, y = hp(a), hp(b)
print(f"PUSH happenings (seat, kind, stacks, the game's tick): {len(x)} here, {len(y)} in the 7:08 PM print; the same {x == y and len(x) > 0}; differing {sum(1 for p, q in zip(x, y) if p != q) + abs(len(x) - len(y))}")
x = [l for l in a if re.search(r"B6584P seed \d+ PUSH", l)]; y = [l for l in b if re.search(r"B6584P seed \d+ PUSH", l)]
d = [(p, q) for p, q in zip(x, y) if p != q]
print(f"PUSH lines whole: differing {len(d) + abs(len(x) - len(y))} of {len(x)}")
for p, q in d[:12]: print("  TRIAL " + p[:330]); print("  TODAY " + q[:330])
rt = re.compile(r'B6614T seed (\d+) TOPUP (\S+) (\w+) stack (\d+) of (\d+): first (-?\d+), his action "([^"]*)" since (-?\d+) until (-?\d+) \(written (-?\d+)\), touch (\S+), let go (\S+), cut (\S+), lands (\S+); ticks: no answer (\d+), alone (\d+), stands (\d+), rides (\d+), goes (\d+) from (-?\d+); at the touch the hold is ([\d.-]+) mm from the stack; longest drawn step ([\d.-]+) mm on tick (-?\d+)')
def tops(L):
    G = defaultdict(list)
    for l in L:
        if " TOPUP " not in l: continue
        m = rt.search(l)
        if not m: G[("UNREAD", "", 0)].append(l); continue
        g = m.groups(); since = int(g[7])
        num = lambda s: None if s in ("none", "null") else int(s)
        G[(int(g[0]), g[2], since)].append(dict(nth=int(g[3]), of=int(g[4]), first=int(g[5]) - since, action=g[6], until=int(g[8]) - since, touch=num(g[10]), letGo=num(g[11]), cut=num(g[12]), lands=num(g[13]), noans=int(g[14]), alone=int(g[15]), stands=int(g[16]), rides=int(g[17]), goes=int(g[18]), goesFrom=int(g[19]) - since, far=float(g[20]), long=float(g[21]), longAt=int(g[22]) - since, since=since))
    return G
rg = lambda v: (f"{min(v)}" if min(v) == max(v) else f"{min(v)} to {max(v)}") if v else "none"
for name, L in (("TRIAL", a), ("TODAY", b)):
    G = tops(L); allrows = 0; whole = 0
    for (seed, seat, since), rows in sorted(G.items(), key=lambda kv: str(kv[0])):
        if seed == "UNREAD": print(f"{name} TOPUP lines not read by the sum: {len(rows)}"); continue
        rel = lambda k: [r[k] - r["since"] for r in rows if r[k] is not None]
        ridesWhole = sum(1 for r in rows if r["touch"] is not None and r["letGo"] is not None and r["rides"] >= r["letGo"] - r["touch"] and r["rides"] > 1)
        allrows += len(rows); whole += ridesWhole
        print(f"{name} TOPUP seed {seed} {seat} since {since}: {len(rows)} stacks, action {Counter(r['action'] for r in rows).most_common()}, until +{rg([r['until'] for r in rows])}; touch +{rg(rel('touch'))}, let go +{rg(rel('letGo'))}, cut {('+' + rg(rel('cut'))) if rel('cut') else 'none'} (no cut on {sum(1 for r in rows if r['cut'] is None)}), lands +{rg(rel('lands'))}; ticks: no answer {rg([r['noans'] for r in rows])}, alone {rg([r['alone'] for r in rows])}, stands {rg([r['stands'] for r in rows])}, rides {rg([r['rides'] for r in rows])}, goes {rg([r['goes'] for r in rows])} from +{rg([r['goesFrom'] for r in rows])}; hold at the touch {min(r['far'] for r in rows):.1f} to {max(r['far'] for r in rows):.1f} mm from the stack; longest drawn step {max(r['long'] for r in rows):.1f} mm (on +{rg([r['longAt'] for r in rows if r['long'] == max(q['long'] for q in rows)])}); ride touch to let go on {ridesWhole} of {len(rows)}")
    print(f"{name} TOPUP in all: {allrows} stacks; ride from the touch to the let go on {whole}")
for l in a:
    if "B6651T seed" in l and " ACT " in l: print(l)
for l in a:
    if "B6707W seed" in l and (" RUN " in l or " ACTS " in l or " END" in l): print(l[:900])
for l in a:
    if "B6707W seed" in l and (" STEPS " in l or " HAPS " in l): print(l[:1500])
P = defaultdict(list)
rp = re.compile(r'B6707W seed (\d+) PAY (\w+) (\d+) (\S+) kind (\S+): first (-?\d+), seen on (-?\d+), stamped "([^"]*)" since (-?\w+) on (-?\w+); the world\'s way from (-?\d+) to (-?\d+), off on tick (-?\d+) \(spot (\w*)\); ticks with no steps (\d+), with steps (\d+) \(alone (\d+)\), touch (-?\d+), let go (-?\d+), cut (-?\d+), lands (-?\d+)')
for l in a:
    if "B6707W seed" in l and " PAY " in l:
        m = rp.search(l)
        if m: P[(m.group(1), m.group(2), int(m.group(3)))].append(m.groups())
        else: print("PAY NOT READ BY THE SUM: " + l[:300])
for (seed, man, T0), rows in sorted(P.items()):
    by = defaultdict(list)
    for g in rows: by[(g[4], g[7], g[8])].append(g)
    for (kind, action, since), gs in sorted(by.items()):
        iv = lambda i: [int(g[i]) for g in gs]
        print(f"PAY seed {seed} {man} top up {T0}: {len(gs)} stack(s) kind {kind}, stamped \"{action}\" since {since}; first {rg(iv(5))}; the world's way starts {rg(iv(10))}, ends {rg(iv(11))}, off on {rg(iv(12))} (spot {Counter(g[13] for g in gs).most_common()}); ticks with no steps {rg(iv(14))}, with steps {rg(iv(15))}, alone {rg(iv(16))}; touch {rg(iv(17))}, let go {rg(iv(18))}, cut {rg(iv(19))}, lands {rg(iv(20))}")
for l in open(sys.argv[1], errors="replace").read().splitlines():
    if re.search(r"^\s*(Test Files|Tests|Duration)\s", l) or "✓" in l or "×" in l: print(l.strip()[:200])
