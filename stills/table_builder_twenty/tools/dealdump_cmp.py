# Compares two prints of tools/zz_dealdump.test.ts (before, after): bars D3, D4 and D6 of
# dealdrawn.bar.words.txt on seed 3, ticks 1 to 5,300, the three men built.
# A way is one card's run of ticks in part "goes". For each: is it drawn as before on every tick (to 0.01 mm
# and 0.01 degrees), and if not, how far the height differs; its last going tick; the place and turn on the
# tick after it (the landing); its largest step.
import sys, math
def load(f):
    d = {}
    for l in open(f):
        w = l.split()
        if len(w) < 16: continue
        d[(int(w[0]), w[1])] = dict(part=w[2], seat=w[3], kind=w[4], p=[float(v) for v in w[5:8]], m=[float(v) for v in w[8:13]])
    return d
B, A = load(sys.argv[1]), load(sys.argv[2])
print(f"CMP lines before {len(B)}, after {len(A)}; the same card-ticks {set(B) == set(A)}; parts the same on every one {all(B[k]['part'] == A[k]['part'] for k in B if k in A)}")
ways = {}
for (t, c) in sorted(B):
    if B[(t, c)]['part'] != 'goes': continue
    w = ways.get(c)
    if w and w[-1][-1] == t - 1: w[-1].append(t)
    else: ways.setdefault(c, []).append([t])
yaw = lambda m: math.degrees(math.atan2(m[2], m[3]))
same = changed = 0; worst_xz = worst_turn = 0.0; ends_ok = 0; n = 0; big_b = big_a = 0.0; big_a_at = ''
rest_xyz = 0.0
for c, runs in ways.items():
    for r in runs:
        n += 1
        dy = 0.0; lo = 0.0
        for t in r:
            b, a = B[(t, c)], A[(t, c)]
            worst_xz = max(worst_xz, abs(a['p'][0] - b['p'][0]), abs(a['p'][2] - b['p'][2]))
            dt = abs((yaw(a['m']) - yaw(b['m']) + 180) % 360 - 180); worst_turn = max(worst_turn, dt, abs(a['m'][4] - b['m'][4]))
            d = a['p'][1] - b['p'][1]; dy = max(dy, d); lo = min(lo, d)
        # steps, from the tick before the run to the tick after it
        sb = sa = 0.0; at = ''
        for t in [*r, r[-1] + 1]:
            if (t - 1, c) in B and (t, c) in B:
                sb = max(sb, math.dist(B[(t, c)]['p'], B[(t - 1, c)]['p']))
                s = math.dist(A[(t, c)]['p'], A[(t - 1, c)]['p'])
                if s > sa: sa, at = s, f"{c} tick {t}"
        big_b = max(big_b, sb)
        if sa > big_a: big_a, big_a_at = sa, at
        e = (r[-1] + 1, c)
        end_same = e in B and e in A and B[e]['part'] == A[e]['part'] and math.dist(B[e]['p'], A[e]['p']) <= 0.01 and abs((yaw(A[e]['m']) - yaw(B[e]['m']) + 180) % 360 - 180) <= 0.01
        ends_ok += 1 if end_same else 0
        k = B[(r[0], c)]
        if dy <= 0.01 and lo >= -0.01: same += 1
        else:
            changed += 1
            print(f"WAY {c} ({k['seat']}'s {k['kind']}), going ticks {r[0]} to {r[-1]}: height up to {dy:.2f} mm over before, least {lo:.2f}; largest step before {sb:.2f} mm, after {sa:.2f} mm; lands as before {end_same} ({'tick ' + str(e[0]) + ' ' + B[e]['part'] if e in B else 'no line after'})")
for k in B:
    if B[k]['part'] != 'goes' and k in A: rest_xyz = max(rest_xyz, math.dist(B[k]['p'], A[k]['p']))
print(f"SUM ways of a card going {n}: drawn as before on every tick (0.01 mm) {same}, drawn otherwise {changed}; along the table the largest difference {worst_xz:.4f} mm, of the turn {worst_turn:.4f} degrees; the tick after the last going tick the same part, place (0.01 mm) and turn (0.01 degrees) on {ends_ok} of {n}")
print(f"SUM the largest step of a going card, from the tick before its way to the tick after: before {big_b:.2f} mm, after {big_a:.2f} mm ({big_a_at}); cards not going (stands, rides, landed): largest difference of place {rest_xyz:.4f} mm")
