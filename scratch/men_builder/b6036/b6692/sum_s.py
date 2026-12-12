# B6692 (4)(b),(c): arithmetic on the print of the 7:19 PM read (b6670/n.print.txt). No run of the repo is made here.
import re, sys, math
raw = open(sys.argv[1], errors="replace").read().splitlines()
S = {}
for l in raw:
    m = re.search(r"B6670N (\w+) STEP (\d+): wrist (\S+) (\S+) (\S+);", l)
    if m: S.setdefault(m.group(1), {})[int(m.group(2))] = tuple(map(float, m.groups()[2:5]))
mm = lambda a, b: math.dist(a, b) * 1000
KEYS = {"Vince": (6, 16), "Donnie": (6, 14)}
FELT, RAIL, EDGE = 0.74, 0.752, 0.6
for man in ("Vince", "Donnie"):
    st = S[man]; p, g = KEYS[man]; n = len(st); last = n - 1
    w = lambda s: st[s]
    seg = lambda lo, hi: [mm(w(s), w(s - 1)) for s in range(lo + 1, hi + 1)]
    print(f"{man}: wrist joint at the clip's first step {w(0)[0]:+.5f} {w(0)[1]:.5f} {w(0)[2]:+.5f}, pocket step {p}, grab step {g}, last step {last}")
    for name, a, b in (("first step to the pocket pose", 0, p), ("first step to the grab pose", 0, g), ("pocket pose to the grab pose", p, g), ("grab pose to the last step", g, last), ("last step to the first step (the hand home against where it began)", last, 0)):
        d = mm(w(a), w(b))
        own = sum(seg(min(a, b), max(a, b))) if b != 0 else float("nan")
        print(f"  {name}: straight {d:.1f} mm, at 60 mm a step {math.ceil(d / 60 - 1e-9)} steps of {d / max(1, math.ceil(d / 60 - 1e-9)):.1f} mm; along the clip's own steps {own:.1f} mm in {abs(b - a)} steps")
    both = math.ceil(mm(w(0), w(p)) / 60 - 1e-9) + math.ceil(mm(w(p), w(g)) / 60 - 1e-9)
    print(f"  first step to the pocket and on to the grab, each leg straight at 60 mm a step: {both} steps, the grab pose drawn on tick {4 * both}")
    # the straight way pocket to grab: does the wrist pass under the rail's top inside the table's edge
    under = []
    for i in range(0, 101):
        f = i / 100
        q = tuple(w(p)[j] + f * (w(g)[j] - w(p)[j]) for j in range(3))
        if math.hypot(q[0], q[2]) < EDGE and q[1] < RAIL: under.append((f, (RAIL - q[1]) * 1000))
    print(f"  the straight way pocket to grab: wrist under the rail's top inside the table's edge on {len(under)} of 101 points" + (f", most {max(u[1] for u in under):.1f} mm, from {under[0][0]:.2f} to {under[-1][0]:.2f} of the way" if under else ""))
    # what the clip's own steps show inside 24 and 28 ticks, from the first step
    for given in (24, 28):
        drawn = given // 4
        print(f"  the clip as it is, {given} ticks given: steps 0 to {drawn - 1} are drawn (ticks 0 to {4 * (drawn - 1)}), the wrist's way {sum(seg(0, drawn - 1)):.1f} mm, longest step {max(seg(0, drawn - 1)):.1f} mm; the pocket pose (step {p}) is {'drawn on tick ' + str(4 * p) if p <= drawn - 1 else 'not drawn'}")
    # the clip's tail read backward: last step to the grab pose
    back = [mm(w(s), w(s - 1)) for s in range(last, g, -1)]
    moves = [x for x in back if x > 0.05]
    print(f"  the clip's tail read backward (step {last} down to the grab pose): {len(back)} steps, {len(moves)} of them moving, {sum(back):.1f} mm, longest {max(back):.1f} mm; from the clip's first step to its last step {mm(w(0), w(last)):.1f} mm, to step {last - 1} {mm(w(0), w(last - 1)):.1f} mm")
    # the nearest later step of the clip to its first step
    near = min(range(p, n), key=lambda s: mm(w(0), w(s)))
    print(f"  the step from the pocket on that is nearest the first step: step {near}, {mm(w(0), w(near)):.1f} mm")
print()
print("(b) the six top-ups of the three nights (b6614/t2.topups.txt), ticks: today's run = the top-up's given + the payment's share; if the payment waited for the let go (64 Vince, 56 Donnie) or for the hand home (104, 84); A = the payment keeps today's share, B = the payment takes its own seconds on whole steps (52 a call or an ante, 56 a raise)")
rows = [("seed 1987", "Donnie", 38868, "call"), ("seed 1987", "Vince", 68312, "ante"), ("seed 1987", "Vince", 93680, "call"), ("seed 2", "Donnie", 47384, "call"), ("seed 1", "Vince", 28100, "raise"), ("seed 1", "Donnie", 33400, "raise")]
k = 4; fl = lambda t: max(k, (t // k) * k)
for seed, man, since, pay in rows:
    own_top, own_pay = 0.9, 0.95 if pay == "raise" else 0.9
    top = fl(round(own_top * own_pay / (own_top + own_pay) * 60)); share = fl(round(own_pay * own_pay / (own_top + own_pay) * 60)); whole = fl(round(own_pay * 60))
    lg, home = (64, 104) if man == "Vince" else (56, 84)
    today = top + share
    print(f"  {seed} {man} top up since {since}, then {pay}: today {top} + {share} = {today}; to the let go A {lg + share} (+{lg + share - today}), B {lg + whole} (+{lg + whole - today}); to the hand home A {home + share} (+{home + share - today}), B {home + whole} (+{home + whole - today})")
