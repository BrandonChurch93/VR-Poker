# B6614 (4): the sum of the trial's print. usage: python3 sum_t.py <t.raw.txt> <p.pushes.txt>
import re, sys
from collections import defaultdict
raw = open(sys.argv[1], errors="replace").read().splitlines()
P = open(sys.argv[2], errors="replace").read().splitlines()
push = lambda L, s: [re.sub(r"^.*?(B6584P seed)", r"\1", l).rstrip() for l in L if re.search(rf"B6584P seed {s} PUSH ", l)]
for s in (1987, 2, 1):
    a, b = push(raw, s), push(P, s)
    print(f"T3 seed {s}: PUSH lines {len(a)} in the trial's print, {len(b)} in P's; byte for byte the same: {a == b and len(a) > 0}; differing lines {sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))}")
for l in raw:
    if re.search(r"B6614T seed \d+: the game", l): print(re.sub(r"^.*?(B6614T)", r"\1", l))
rx = re.compile(r'B6614T seed (\d+) TOPUP (\S+) (\w+) stack (\d+) of (\d+): first (-?\d+), his action "([^"]*)" since (-?\d+) until (-?\d+) \(written (-?\d+)\), touch (\S+), let go (\S+), cut (\S+), lands (-?\d+); ticks: no answer (\d+), alone (\d+), stands (\d+), rides (\d+), goes (\d+) from (-?\d+); at the touch the hold is (.+?) from the stack; longest drawn step ([\d.]+) mm')
G = defaultdict(list)
for l in raw:
    m = rx.search(l)
    if m: G[(int(m.group(1)), m.group(3), int(m.group(6)))].append(m)
tot = ans = 0
for (seed, seat, first), ms in sorted(G.items()):
    tot += len(ms)
    given = [m for m in ms if m.group(11) != "none" and m.group(11) != "-1"]
    ans += len(given)
    alone = [m for m in ms if int(m.group(16)) > 0]
    never = [m for m in ms if m.group(7) == "" ]
    acts = sorted({f'"{m.group(7)}" since {m.group(8)} until {m.group(9)} written {m.group(10)}' for m in ms})
    print(f"TOPUP seed {seed} {seat} first {first}: {len(ms)} stacks (nth {min(int(m.group(4)) for m in ms)} to {max(int(m.group(4)) for m in ms)} of {ms[0].group(5)}); the giver's steps on {len(given)}; alone on {len(alone)}; no answer on every tick read on {len(never)}; rides over 0 ticks on {sum(1 for m in ms if int(m.group(18)) > 0)}; action(s): {'; '.join(acts)}; longest drawn step {max(float(m.group(22)) for m in ms):.1f} mm")
print(f"T4: top-up stacks read {tot}; given the trial's steps {ans}")
for l in raw:
    if re.search(r"^\s*(Test Files|Tests|Duration)\s", l) or "✓" in l or "×" in l: print(l.strip()[:200])
