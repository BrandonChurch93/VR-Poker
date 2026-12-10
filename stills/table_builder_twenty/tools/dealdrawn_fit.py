# The odd ticks of the same way, which the scan did not draw: reckoned from the reader's own form
# (handsteps.ts goAt: p = a + (b - a)(1 - (1 - n/N)^2), the turn by the same share), fitted to the even
# ticks' drawn matrices and checked against every one of them. Not drawn: a reckoning.
import re, math, sys
seen = {}
for line in open(sys.argv[1]):
    m = re.match(r"SEEN see\.scan\.tick(\d+)\.a\.\S+: tick \d+: card\.50 in the mesh .*matrix (.*)$", line)
    if m: seen[int(m.group(1))] = [float(v) for v in m.group(2).split()]
L, N = 4324, 40
a = seen[L][12:15]; b = seen[4364][12:15]
yaw = lambda M: math.atan2(M[8], M[10])
ya, yb = yaw(seen[L]), yaw(seen[4364])
# unwrap the turn through the even ticks
ys = {}; prev = ya
for t in range(L, 4366, 2):
    y = yaw(seen[t])
    while y - prev > math.pi: y -= 2 * math.pi
    while y - prev < -math.pi: y += 2 * math.pi
    ys[t] = y; prev = y
turn = ys[4364] - ya
def at(t):
    u = min(1, max(0, (t - L) / N)); e = 1 - (1 - u) ** 2
    return [a[i] + (b[i] - a[i]) * e for i in range(3)], ya + turn * e
worst_p = worst_y = 0
for t in range(L + 2, 4364, 2):   # the turn of a card going is the landing face's; the hand's tick is left out
    p, y = at(t); M = seen[t]
    worst_p = max(worst_p, math.dist(p, M[12:15])); worst_y = max(worst_y, abs(y - ys[t]))
print(f"FIT leaves {L}, ticks {N}, from ({a[0]*1000:.1f}, {a[1]*1000:.1f}, {a[2]*1000:.1f}) to ({b[0]*1000:.1f}, {b[1]*1000:.1f}, {b[2]*1000:.1f}) mm, whole turn {math.degrees(turn):.1f} deg; against the {len(range(L+2,4364,2))} even ticks drawn: largest miss {worst_p*1000:.3f} mm, {math.degrees(worst_y):.3f} deg")
TH = {"ashtray": ((-0.152, 0.755, 0.182), 0.069, 0.015), "roll.You.0": ((-0.172, 0.767, 0.292), 0.033, 0.027)}
pts = [(i*0.0635/2, j*0.089/2) for i in (-1, 0, 1) for j in (-1, 0, 1)]
tot = {k: [0, 0.0, 0, 0.0, 0, None, None] for k in TH}
for t in range(L + 1, 4365):
    p, y = at(t); c, s = math.cos(y), math.sin(y); row = []
    for k, (tp, r, h) in TH.items():
        top = tp[1] + h; n = 0; inmost = 0.0
        for (x, z) in pts:
            X = p[0] + c * x + s * z; Z = p[2] - s * x + c * z
            d = math.hypot(X - tp[0], Z - tp[2])
            if d < r and p[1] > tp[1] - h - 0.00005 and top - p[1] > 0.0005: n += 1; inmost = max(inmost, r - d)
        if n:
            A = tot[k]; A[0] += 1; A[5] = A[5] or t; A[6] = t
            if top - p[1] > A[1]: A[1], A[2] = top - p[1], t
            if inmost > A[3]: A[3], A[4] = inmost, t
            row.append(f"{k} {n} of 9, {(top-p[1])*1000:.1f} under its top, {inmost*1000:.1f} inside")
    if row: print(f"FIT tick {t}: ({p[0]*1000:.1f}, {p[1]*1000:.1f}, {p[2]*1000:.1f}) mm; " + "; ".join(row))
for k, A in tot.items(): print(f"FITSUM {k}: every tick {L+1} to 4364: ticks with a point inside {A[0]} ({A[5]} to {A[6]}); deepest {A[1]*1000:.1f} mm under its top (tick {A[2]}); farthest inside its round {A[3]*1000:.1f} mm (tick {A[4]})")
# The least height of the card's middle on each tick for which no point would count (the card lies flat on
# its way: all nine points at one height), with x, z and the turn as drawn today.
need = {}
for t in range(L + 1, 4365):
    p, y = at(t); c, s = math.cos(y), math.sin(y); h = 0
    for k, (tp, r, hh) in TH.items():
        if any(math.hypot(p[0] + c*x + s*z - tp[0], p[2] - s*x + c*z - tp[2]) < r for (x, z) in pts): h = max(h, tp[1] + hh - 0.0005)
    if h: need[t] = (h, p[1])
ts = sorted(need)
print(f"LEAST the hand lets go at height {a[1]*1000:.1f} mm, {(a[1]-b[1])*1000:.1f} mm over the landing height, {(a[1]-0.794)*1000:.1f} mm over the roll's top")
for t in ts: print(f"LEAST tick {t}: least height {need[t][0]*1000:.1f} mm, drawn today {need[t][1]*1000:.1f} mm, short by {(need[t][0]-need[t][1])*1000:.1f} mm")
last = ts[-1]; pl, _ = at(last); pn, _ = at(last + 1)
print(f"LEAST after tick {last}: {4364-last} ticks to the landing, {math.hypot(b[0]-pl[0], b[2]-pl[2])*1000:.1f} mm along the table and {(need[last][0]-b[1])*1000:.1f} mm down; today's step {last} to {last+1}: {math.dist(pl,pn)*1000:.1f} mm; today's first step {math.dist(a, at(L+1)[0])*1000:.1f} mm")
