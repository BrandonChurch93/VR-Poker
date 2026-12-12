# B6651/B6657: the sum of the second build's print. usage: python3 sum_t3.py <t3.raw.txt> <p.pushes.txt>
import re, sys
from collections import defaultdict, Counter
raw = open(sys.argv[1], errors="replace").read().splitlines()
P = open(sys.argv[2], errors="replace").read().splitlines()
push = lambda L, s: [re.sub(r"^.*?(B6584P seed)", r"\1", l).rstrip() for l in L if re.search(rf"B6584P seed {s} PUSH ", l)]
for s in (1987, 2, 1):
    a, b = push(raw, s), push(P, s)
    print(f"T3 seed {s}: PUSH lines {len(a)} in this print, {len(b)} in P's; byte for byte the same: {a == b and len(a) > 0}; differing lines {sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))}")
for l in raw:
    if re.search(r"B6614T seed \d+: the game", l): print(re.sub(r"^.*?(B6614T)", r"\1", l))
rx = re.compile(r'B6614T seed (\d+) TOPUP (\S+) (\w+) stack (\d+) of (\d+): first (-?\d+), his action "([^"]*)" since (-?\d+) until (-?\d+) \(written (-?\d+)\), touch (\S+), let go (\S+), cut (\S+), lands (-?\d+); ticks: no answer (\d+), alone (\d+), stands (\d+), rides (\d+), goes (\d+) from (-?\d+); at the touch the hold is (.+?) from the stack; longest drawn step ([\d.]+) mm on tick (-?\d+)')
rr = re.compile(r'B6651T seed (\d+) RAW (\S+) (\w+) first (-?\d+): stamp written "([^"]*)" since (-?\d+) on tick (-?\d+), cut (\S+); ticks with no action written (\d+), held by the player (\d+)')
RAW = {}
for l in raw:
    m = rr.search(l)
    if m: RAW[(int(m.group(1)), m.group(2), int(m.group(4)))] = m
G = defaultdict(list)
for l in raw:
    m = rx.search(l)
    if m: G[(int(m.group(1)), m.group(3), int(m.group(6)))].append(m)
num = lambda x: None if x in ("none", "null", "-1") else int(x)
tot = ans = topup = topans = 0
allfar = []; over60 = []; t7 = 0
for (seed, seat, first), ms in sorted(G.items()):
    tot += len(ms)
    raws = [RAW.get((seed, m.group(2), first)) for m in ms]
    stamp = Counter(f'"{r.group(5)}" since {r.group(6)} written {r.group(7)}' if r else "NO RAW LINE" for r in raws)
    wtop = [m for m, r in zip(ms, raws) if r and r.group(5) == "top up"]
    given = [m for m in ms if num(m.group(11)) is not None and int(m.group(16)) == 0]
    topup += len(wtop); ans += len(given); topans += sum(1 for m in wtop if m in given)
    far = [float(m.group(21).split()[0]) for m in given if m.group(21) != "NOT READ"]
    allfar += far
    lens = Counter((num(m.group(13)) - int(m.group(8))) if num(m.group(13)) is not None else "no cut" for m in given)
    tt = Counter(f"touch +{num(m.group(11)) - int(m.group(8))}, let go +{num(m.group(12)) - int(m.group(8))}" for m in given)
    rides = Counter(int(m.group(18)) for m in given)
    whole = sum(1 for m in given if num(m.group(13)) is None or num(m.group(13)) >= num(m.group(12)))
    t7 += whole
    lng = max((float(m.group(22)) for m in ms), default=0)
    over60 += [(seed, m.group(2), float(m.group(22)), m.group(23)) for m in ms if float(m.group(22)) > 60]
    print(f"TOPUP seed {seed} {seat} first {first}: {len(ms)} stacks (nth {min(int(m.group(4)) for m in ms)} to {max(int(m.group(4)) for m in ms)}); stamps: {dict(stamp)}; written top up {len(wtop)}; the giver's steps on {len(given)}; alone on {sum(1 for m in ms if int(m.group(16)) > 0)}; no answer on every tick on {sum(1 for m in ms if num(m.group(11)) is None and int(m.group(16)) == 0)}; {dict(tt)}; cut after the start by {dict(lens)} ticks; ticks ridden {dict(rides)}; ridden to the let go on {whole}; hold from the stack at the touch {('%.1f to %.1f mm' % (min(far), max(far))) if far else 'NOT READ'}; longest drawn step {lng:.1f} mm; lands after first by {sorted({int(m.group(14)) - first for m in ms if int(m.group(14)) > 0})[:1]} to {sorted({int(m.group(14)) - first for m in ms if int(m.group(14)) > 0})[-1:]}; no action written ticks {sorted({int(r.group(9)) for r in raws if r})}; held {sorted({int(r.group(10)) for r in raws if r})}")
print(f"T4: top-up stacks read {tot}; written \"top up\" {topup}; of those given the giver's steps {topans}; given steps in all {ans}")
print(f"T5: hold from the stack at the touch on {len(allfar)} answered stacks: {('%.1f to %.1f mm' % (min(allfar), max(allfar))) if allfar else 'NOT READ'}; within 30 mm on {sum(1 for x in allfar if x <= 30)}")
print(f"T6: stacks with a drawn step over 60 mm: {len(over60)} {over60[:6]}")
print(f"T7: answered stacks ridden to the let go (no cut before it): {t7} of {ans}")
for l in raw:
    if re.search(r"^\s*(Test Files|Tests|Duration)\s", l) or "✓" in l or "×" in l: print(l.strip()[:200])
