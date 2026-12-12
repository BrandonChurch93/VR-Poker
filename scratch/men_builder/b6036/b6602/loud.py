# B6602 (3): by print and by sum, no run of the game. Reads run P's PUSH lines (b6584/p.pushes.txt) and, by file,
# src/scenes/men/pushsteps.ts (the first pair of each push clip) and the four cuts' loudest samples (b6584/leadin.py).
# For every touched push: the loudest moment's tick today (the happening's tick + the piece's loudest sample; which
# piece played is not in the print, so all four) against the touch and the let go.  usage: python3 loud.py p.pushes.txt
import re, sys
from collections import Counter
LOUD = [43.6, 42.2, 44.1, 40.7]  # ticks into pieces 1 to 4 (726.3, 703.0, 734.6, 677.7 ms)
LO, HI = min(LOUD), max(LOUD)
K = 4  # ticks a puppet step
CLIPS = {
 ("Vince", "push"): {"push-a-bet.1": (3, 10), "push-a-bet.2": (3, 15), "push-a-bet.3": (3, 9)},
 ("Vince", "call"): {"call.1": (3, 10), "call.2": (3, 15), "call.3": (4, 12)},
 ("Vince", "raise"): {"raise.1": (3, 10), "raise.2": (3, 16), "raise.3": (9, 16)},
 ("Donnie", "push"): {"push-a-bet.1": (5, 12), "push-a-bet.2": (4, 10), "push-a-bet.3": (6, 13)},
 ("Donnie", "call"): {"call.1": (5, 11), "call.2": (4, 10), "call.3": (6, 12)},
 ("Donnie", "raise"): {"raise.1": (5, 12), "raise.2": (5, 11), "raise.3": (4, 10)},
}
ACT = {"ante": "push", "bet": "push", "call": "call", "raise": "raise"}
rx = re.compile(r"B6584P seed (\d+) PUSH (\d+) (\w+) (\w+) (\d+) stack\(s\): happening (-?\d+), stacks' first tick (-?\d+), his action since (-?\d+), touch (-?\d+), sound under S1 (-?\d+) \((-?\d+) later; ([^;]+);")
P = []
for line in open(sys.argv[1], errors="replace"):
    m = rx.search(line)
    if m and m.group(12) == "touch" and m.group(3) in ("Vince", "Donnie"):
        P.append(dict(seed=int(m.group(1)), n=int(m.group(2)), seat=m.group(3), kind=m.group(4), st=int(m.group(5)), h=int(m.group(6)), since=int(m.group(8)), touch=int(m.group(9))))
print("touched pushes read:", len(P), dict(Counter(p["seat"] for p in P)))
unfit = 0
for p in P:
    d = p["touch"] - p["since"]
    c = [(n, d // K - t, (g - t) * K) for n, (t, g) in CLIPS[(p["seat"], ACT[p["kind"]])].items() if d % K == 0 and 0 <= d // K - t <= 3]
    if not c:
        unfit += 1
        c = [(n, d // K - t, (g - t) * K) for (s, _), row in CLIPS.items() if s == p["seat"] for n, (t, g) in row.items() if d % K == 0 and 0 <= d // K - t <= 3]
    p["cands"] = c
    p["lg"] = sorted(set(x[2] for x in c))
    p["lead"] = p["touch"] - p["h"]
print("pushes whose touch fits no clip of their kind (0 to 3 steps late):", unfit, "; that fit none of the man's:", sum(1 for p in P if not p["cands"]))
print("action's tick to touch, ticks:", {s: dict(sorted(Counter(p["touch"] - p["since"] for p in P if p["seat"] == s).items())) for s in ("Vince", "Donnie")})
def span(v): v = sorted(v); return f"{v[0]:.1f} to {v[-1]:.1f} (middle {v[len(v)//2]:.1f})"
for seat in ("Vince", "Donnie"):
    Q = [p for p in P if p["seat"] == seat and p["cands"]]
    print(f"== {seat}, {len(Q)} touched pushes")
    print("  the loudest moment today, ticks after the touch: by the earliest piece", span([LO - p["lead"] for p in Q]), "; by the latest piece", span([HI - p["lead"] for p in Q]))
    print("  before the touch by every piece:", sum(1 for p in Q if HI - p["lead"] < 0), "; after the touch by every piece:", sum(1 for p in Q if LO - p["lead"] > 0), "; either by the piece:", sum(1 for p in Q if LO - p["lead"] <= 0 <= HI - p["lead"]))
    one = [p for p in Q if len(p["lg"]) == 1]
    print("  let go after the touch: one length fits on", len(one), "pushes", dict(sorted(Counter(p["lg"][0] for p in one).items())), "; more than one on", len(Q) - len(one), dict(sorted(Counter(tuple(p["lg"]) for p in Q if len(p["lg"]) > 1).items())))
    lo = [LO - p["lead"] - max(p["lg"]) for p in Q]; hi = [HI - p["lead"] - min(p["lg"]) for p in Q]
    print("  the loudest moment today, ticks after the let go (under 0: before it): the least it can be", span(lo), "; the most it can be", span(hi))
    print("  before the let go whatever the piece and the clip:", sum(1 for x in hi if x < 0), "; after it whatever:", sum(1 for x in lo if x > 0), "; either:", sum(1 for a, b in zip(lo, hi) if a <= 0 <= b))
    s1lo = [LO - max(p["lg"]) for p in Q]; s1hi = [HI - min(p["lg"]) for p in Q]
    print("  under S1 as worded (the piece begun on the touch), the loudest moment, ticks after the let go: the least", span(s1lo), "; the most", span(s1hi), "; before the let go whatever:", sum(1 for x in s1hi if x < 0), "; after it whatever:", sum(1 for x in s1lo if x > 0), "; either:", sum(1 for a, b in zip(s1lo, s1hi) if a <= 0 <= b))
    for kind in ("ante", "bet", "call", "raise"):
        R = [p for p in Q if p["kind"] == kind]
        if R: print(f"  {kind} {len(R)}: touch after the happening {min(p['lead'] for p in R)} to {max(p['lead'] for p in R)}; let go after the touch {min(min(p['lg']) for p in R)} to {max(max(p['lg']) for p in R)}; loudest today after the let go {min(LO - p['lead'] - max(p['lg']) for p in R):.1f} to {max(HI - p['lead'] - min(p['lg']) for p in R):.1f}")
with open(sys.argv[2], "w") as out:
    for p in P:
        if not p["cands"]: continue
        out.write(f"B6602L seed {p['seed']} PUSH {p['n']} {p['seat']} {p['kind']} {p['st']} stack(s): happening {p['h']}, touch {p['touch']}, let go {p['touch'] + min(p['lg'])}" + (f" to {p['touch'] + max(p['lg'])}" if len(p['lg']) > 1 else "") + f" (clips that fit: {', '.join(f'{n} {l} late' for n, l, _ in p['cands'])}), loudest moment today {p['h'] + LO:.1f} to {p['h'] + HI:.1f}: {LO - p['lead']:.1f} to {HI - p['lead']:.1f} after the touch, {LO - p['lead'] - max(p['lg']):.1f} to {HI - p['lead'] - min(p['lg']):.1f} after the let go; landing NOT READ\n")
