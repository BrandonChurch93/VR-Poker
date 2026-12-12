# B6680 (3)(b),(c),(e): arithmetic on the print of the 7:19 PM read (n.print.txt). No run of the repo is made here.
import re, sys, math
raw = open(sys.argv[1], errors="replace").read().splitlines()
P = {}; S = {}
for l in raw:
    m = re.search(r"B6670N (\w+) POINT (\S+) (\S+) ([-0-9.]+);", l)
    if m: P[m.group(1)] = tuple(map(float, m.groups()[1:]))
    m = re.search(r"B6670N (\w+) STEP (\d+): wrist (\S+) (\S+) (\S+); (.*)$", l)
    if m:
        man, s = m.group(1), int(m.group(2))
        d = {"wrist": tuple(map(float, m.groups()[2:5]))}
        for pm in re.finditer(r"pad (\w+) (\S+) (\S+) (\S+) low ([-0-9.]+)", m.group(6)): d[pm.group(1)] = tuple(map(float, pm.groups()[1:4]))
        f = [k for k in d if k != "wrist"]
        d["pads"] = tuple(sum(d[k][i] for k in f) / len(f) for i in range(3))
        S.setdefault(man, {})[s] = d
mm = lambda a, b: math.dist(a, b) * 1000
KEYS = {"Vince": (6, 16), "Donnie": (6, 14)}
FELT = 0.74
for man in ("Vince", "Donnie"):
    st = S[man]; t0, g = KEYS[man]; n = len(st); p = P[man]
    print(f"{man}: the hold in the room on every clip step from the pocket pose (step {t0}) to the last (step {n-1}); metres, x y z; the felt is at y 0.740, the table's point at {p[0]:.3f} {p[1]:.3f} {p[2]:.3f}. On whole steps a step is drawn on tick 4 x step after his action's start.")
    print("  step tick | wrist joint (hand_R) x y z | the five pads' mean x y z | wrist over the felt mm | wrist travel from the step before mm | pads' travel mm")
    for s in range(t0, n):
        w = st[s]["wrist"]; a = st[s]["pads"]
        tag = " pocket" if s == t0 else " grab (let go)" if s == g else ""
        print(f"  {s:2d} {4*s:3d} | {w[0]:+.5f} {w[1]:.5f} {w[2]:+.5f} | {a[0]:+.5f} {a[1]:.5f} {a[2]:+.5f} | {1000*(w[1]-FELT):+7.1f} | {mm(w, st[s-1]['wrist']):5.1f} | {mm(a, st[s-1]['pads']):5.1f}{tag}")
    for part in ("wrist", "pads"):
        seg = lambda lo, hi: [mm(st[s][part], st[s-1][part]) for s in range(lo + 1, hi + 1)]
        a, b, c = seg(0, t0), seg(t0, g), seg(g, n - 1)
        print(f"{man} {part}: the way along the clip's own steps: start to pocket {sum(a):.1f} mm (longest step {max(a):.1f}), pocket to grab {sum(b):.1f} mm (longest {max(b):.1f}), grab to the last step {sum(c):.1f} mm (longest {max(c):.1f}); start to grab {sum(a)+sum(b):.1f} mm: at 60 mm a step at the least {math.ceil((sum(a)+sum(b))/60)} steps, {4*math.ceil((sum(a)+sum(b))/60)} ticks on whole steps; pocket to grab alone {math.ceil(sum(b)/60)} steps, {4*math.ceil(sum(b)/60)} ticks")
    # a point of the hand between the wrist and the pads' mean, share f of the way: the largest f whose longest step pocket to grab stays at 60 mm or under
    best = 0.0
    for i in range(0, 1001):
        f = i / 1000
        pt = lambda s: tuple((1 - f) * st[s]["wrist"][j] + f * st[s]["pads"][j] for j in range(3))
        if max(mm(pt(s), pt(s - 1)) for s in range(t0 + 1, g + 1)) <= 60: best = f
        else: break
    wl = mm(st[t0]["wrist"], st[t0]["pads"])
    print(f"{man}: a point between the wrist and the pads' mean keeps every step from pocket to grab at 60 mm or under up to {best:.3f} of the way ({best*wl:.1f} mm from the wrist at the pocket pose, where the pads' mean is {wl:.1f} mm from the wrist)")
    print(f"{man}: the let go on whole steps is on tick {4*g} after his action's start ({4*g/60:.3f} s); the clip's last step on tick {4*(n-1)}, its whole length {4*n} ticks")
    print()
# (e) the run's squeeze: given seconds = own x last / (own + last), floored to whole steps of 4 ticks (system.ts 735-739, 525)
tk = lambda sec: int(round(sec * 60))
for last, name in ((0.9, "a call, a bet or an ante of 0.9 s"), (0.95, "a raise of 0.95 s")):
    row = []
    for own in (0.9, 1.2, 1.5, 2.0, 3.0, 5.0, 10.0, 100.0):
        g = own * last / (own + last); row.append(f"own {own} s gives {g:.3f} s, {tk(g)} ticks, {tk(g)//4*4} on whole steps")
    print(f"(e) a top up in a run with {name}: " + "; ".join(row) + f"; the limit is the last one's own {last} s, {tk(last)} ticks, {tk(last)//4*4} on whole steps")
# (c) beside: the pads against the table's top in the file's own pose (no reach is laid on a top up). Top: felt 0.740 inside 0.517 m of the middle, the rail 0.752 from there to 0.600 m; beyond: no top.
print()
for man in ("Vince", "Donnie"):
    st = S[man]; rows = []
    for l in raw:
        m = re.search(rf"B6670N {man} STEP (\d+): (.*)$", l)
        if not m: continue
        s = int(m.group(1)); worst = None
        for pm in re.finditer(r"pad (\w+) (\S+) (\S+) (\S+) low ([-0-9.]+)", m.group(2)):
            x, z, low = float(pm.group(2)), float(pm.group(4)), float(pm.group(5)); r = math.hypot(x, z)
            top = 0.74 if r < 0.517 else 0.752 if r <= 0.6 else None
            if top is not None and low < top and (worst is None or top - low > worst[0]): worst = (top - low, pm.group(1), "felt" if top == 0.74 else "rail")
        w = st[s]["wrist"]; r = math.hypot(w[0], w[2]); top = 0.74 if r < 0.517 else 0.752 if r <= 0.6 else None
        wu = f"; the wrist joint {1000*(top - w[1]):.1f} mm under the {'felt' if top == 0.74 else 'rail'}'s top" if top is not None and w[1] < top else ""
        if worst or wu: rows.append(f"step {s}: " + (f"{worst[1]} pad's lowest point {1000*worst[0]:.1f} mm under the {worst[2]}'s top" if worst else "no pad under") + wu)
    print(f"{man}, the file's own pose, pads or wrist under the table's top where they stand over it ({len(rows)} steps): " + (" | ".join(rows) if rows else "none"))
