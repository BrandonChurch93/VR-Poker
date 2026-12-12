# B6693 (3): by sum alone. A top-up stack that starts at the wrist joint's place of the cut step and goes on alone.
# Reads: my 5:34 PM print (to-places of the stacks as the world landed them) and the men's builder's hold.steps.txt
# (wrist joint in the room at every step). The go's rule is handsteps.ts goTicks / goAt on 0743e0b4.
import re, math, sys
PRINT, HOLD = sys.argv[1], sys.argv[2]
FIRST, LEAST = 0.05, 12            # STEPS.goFirstStepM, aloneLeastSeconds 0.2 at 60 Hz
FELT, RAIL, R_OUT, R_FELT = 0.740, 0.012, 0.6, 0.517
wrist = {}
man = None
for ln in open(HOLD):
    m = re.match(r'(Vince|Donnie): the hold in the room', ln)
    if m: man = m.group(1); wrist[man] = {}
    m = re.match(r'\s+(\d+)\s+(\d+) \| ([-+\d.]+) ([-+\d.]+) ([-+\d.]+) \|', ln)
    if m and man: wrist[man][int(m.group(1))] = tuple(float(m.group(i)) for i in (3, 4, 5))
tops = {}
for ln in open(PRINT):
    m = re.match(r'ZZW (stack\.(\w+)\.\d+) seed (\d+): first tick (\d+) .* kind top_up;.*LANDED tick (\d+) world \(([-\d.]+), ([-\d.]+), ([-\d.]+)\)', ln)
    if not m or m.group(2) == 'Sal': continue
    tops.setdefault((m.group(2), int(m.group(3))), []).append((m.group(1), int(m.group(4)), int(m.group(5)), tuple(float(m.group(i)) / 1000 for i in (6, 7, 8))))
since = {('Donnie', 4): (20864, 24), ('Donnie', 10): (22432, 28), ('Vince', 4): (23928, 28), ('Vince', 20): (30736, 24)}
for key in sorted(tops):
    who, seed = key; s0, given = since[key]; step = given // 4
    a = wrist[who][step]
    rows = []
    for name, first, landed, to in tops[key]:
        d = math.dist(a, to); T = max(LEAST, math.ceil(2 * d / FIRST)); f1 = d * (1 - (1 - 1 / T) ** 2)
        rows.append((d, T, f1, name, landed - s0, to))
    ds = [r[0] for r in rows]; Ts = [r[1] for r in rows]; f1s = [r[2] for r in rows]; wl = [r[4] for r in rows]
    print(f"{who} seed {seed}: given {given} ticks, cut on clip step {step}, wrist joint there ({a[0]*1000:.1f}, {a[1]*1000:.1f}, {a[2]*1000:.1f}) mm; {len(rows)} stacks")
    print(f"   way alone to the to-places {min(ds)*1000:.1f} to {max(ds)*1000:.1f} mm; go {min(Ts)} to {max(Ts)} ticks; first step {min(f1s)*1000:.1f} to {max(f1s)*1000:.1f} mm")
    print(f"   landing {given + min(Ts)} to {given + max(Ts)} ticks after his action's start, {min(Ts)} to {max(Ts)} ticks after the given ends ({min(Ts)/4:.2f} to {max(Ts)/4:.2f} steps of 4); the world's own landings today {min(wl)} to {max(wl)} ticks after the start")
    early = sum(1 for r in rows if given + r[1] < r[4])
    print(f"   stacks whose way alone would end before the world's own landing: {early} of {len(rows)}")
    # the straight way against the table's edge, for the farthest and the nearest stack
    for d, T, f1, name, _, to in (min(rows), max(rows)):
        out = []
        for R, word in ((R_OUT, "outer edge 600"), (R_FELT, "felt's edge 517")):
            lo, hi = 0.0, 1.0
            r0 = math.hypot(a[0], a[2])
            if r0 <= R: out.append(f"starts inside the {word}"); continue
            for _ in range(60):
                mid = (lo + hi) / 2
                x = a[0] + (to[0] - a[0]) * mid; z = a[2] + (to[2] - a[2]) * mid
                if math.hypot(x, z) > R: lo = mid
                else: hi = mid
            y = a[1] + (to[1] - a[1]) * hi
            out.append(f"crosses the {word} at {hi:.3f} of the way, {y*1000:.1f} mm high ({(y-FELT)*1000:+.1f} to the felt, {(y-FELT-RAIL)*1000:+.1f} to the rail's top)")
        print(f"   {name} ({d*1000:.1f} mm): start {math.hypot(a[0],a[2])*1000:.1f} mm from the table's middle, {(a[1]-FELT)*1000:+.1f} mm to the felt; " + "; ".join(out))
print("--- if the given were long enough: from the wrist joint's place at the grab step, on from the let go (least 1 tick)")
grab = {'Vince': 16, 'Donnie': 14}
for key in sorted(tops):
    who, seed = key; s0, given = since[key]; g = grab[who]; a = wrist[who][g]; p = wrist[who][6]
    ds = [math.dist(a, r[3]) for r in tops[key]]; Ts = [max(1, math.ceil(2 * d / FIRST)) for d in ds]
    wl = [r[2] - s0 for r in tops[key]]
    print(f"{who} seed {seed}: wrist at grab step {g} ({a[0]*1000:.1f}, {a[1]*1000:.1f}, {a[2]*1000:.1f}); to the to-places {min(ds)*1000:.1f} to {max(ds)*1000:.1f} mm; go {min(Ts)} to {max(Ts)} ticks; let go on tick {4*g}; landing {4*g+min(Ts)} to {4*g+max(Ts)} ticks after the start; the world's today {min(wl)} to {max(wl)}; wrist at the pocket to the stand-in point {math.dist(p, (0.497 if who=='Donnie' else -0.499, 0.94, 0.0))*1000:.1f} mm")
