# B6673 (2), (3): sums alone from the unit prints held (prints/b6647/o1/l.before.seed<night>.txt of d13ae142, o2/l.trial2.seed<night>.txt of a2d474ec). No build, no run of the game.
# The split, by plain subtraction of the printed numbers:
#   L = the face's pitch as the faces leave it on d13ae142 (the look's pitch after the faces' own cap; the look's wish before that cap is not in the print)
#   S = the share = the face's pitch on a2d474ec less L (nil or a lift)
#   C = the part the trunk carries to the head = the head's fall on d13ae142 less L (his clip's own pitch at the head and the lean on it)
#   so the fall on a2d474ec = C + S + L + r, r = what the plain sum misses (the fall on a2d474ec less the fall on d13ae142 less S)
import re, math
def rows(f):
    R = {}
    for l in open(f):
        m = re.search(r"S age (\d+) tick", l)
        if not m: continue
        g = lambda pat: float(re.search(pat, l).group(1))
        R[int(m.group(1))] = dict(lean=g(r"lean ([-\d.]+) deg"), fall=g(r"head's fall ([-\d.]+) "), face=g(r"face's pitch ([-\d.]+) "), tr=g(r"neck pitches ([-\d.]+) "), cum=g(r"from before the part ([-\d.]+)\)"))
    return R
s = math.sin; c = math.cos; d = math.radians
for n in (14, 27):
    B = rows(f"/dev/shm/b6647/o1/l.before.seed{n}.txt"); T = rows(f"/dev/shm/b6647/o2/l.trial2.seed{n}.txt"); ages = sorted(B)
    print(f"\nNight {n}. deg. d13ae142 = standing; a2d474ec = trial 2. step = change from the whole step before (at age 0: not in the print).\n")
    print("| age | the plan's lean | the trunk under the neck from before the part (print) | C, the trunk's part of the fall | S, the share (trial 2) | L, the face's pitch as the faces leave it | the fall, standing | the fall, trial 2 | r | step of C (= C + S on standing) | step of C + S, trial 2 | step of L | step of the fall, standing | step of the fall, trial 2 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    over1 = []; over2 = []; p = None
    for a in ages:
        b, t = B[a], T[a]; L = b['face']; S = t['face'] - L; C = b['fall'] - L; r = t['fall'] - b['fall'] - S; CS = C + S
        if p is None: st = "- | - | - | - | -"
        else:
            dC = C - p[0]; dCS = CS - p[1]; dL = L - p[2]; dF1 = b['fall'] - p[3]; dF2 = t['fall'] - p[4]
            st = f"{dC:+.2f} | {dCS:+.2f} | {dL:+.2f} | {dF1:+.2f} | {dF2:+.2f}"
            if abs(dC) > 2.0: over1.append((a, round(dC, 2)))
            if abs(dCS) > 2.0: over2.append((a, round(dCS, 2)))
        print(f"| {a:+d} | {b['lean']:.2f} | {b['cum']:.2f} | {C:.2f} | {S:.2f} | {L:.2f} | {b['fall']:.2f} | {t['fall']:.2f} | {r:+.2f} | {st} |")
        p = (C, CS, L, b['fall'], t['fall'])
    print(f"\nNight {n}: whole steps where the trunk's part alone changes by more than 2.0 deg, standing: {over1}")
    print(f"Night {n}: whole steps where the trunk's part and the share together change by more than 2.0 deg, trial 2: {over2}")
    print(f"Night {n}: the trunk the same on the two builds (the print's pitch under the neck, every step): {all(abs(B[a]['tr'] - T[a]['tr']) < 0.005 for a in ages)}")
    # (2): the turn psi of the body's forward at the head from the man's own forward that would give the print, the face's roll taken as nil:
    #   sin(fall) = sin(beta) cos(phi) + cos(beta) cos(psi) sin(phi), beta = the body's down pitch, phi = the face's pitch (down +)
    print(f"Night {n}: (2) the turn at the head that the print's shortfall asks (RECKONED, roll taken as nil), and the pitch that would read 30.00:")
    for a in ages:
        b, t = B[a], T[a]
        if a == 0 or (a == 4): beta = 30.0 - b['face']; phi = b['face']; F = b['fall']; src = "standing, the faces' cap"   # the cap sets beta + phi = 30.0 where it is in play
        elif t['face'] - b['face'] < -0.005: beta = b['fall']; phi = t['face']; F = t['fall']; src = "trial 2, the share"
        else: continue
        if abs(phi) < 0.3: continue
        x = (s(d(F)) - s(d(beta)) * c(d(phi))) / (c(d(beta)) * s(d(phi)))
        psi = math.degrees(math.acos(max(-1, min(1, x)))) if abs(x) <= 1.0005 else float('nan')
        A = s(d(beta)); Bq = c(d(beta)) * min(1, x)   # A cos(phi) + Bq sin(phi) = sin(30)
        ph = math.degrees(math.asin(0.5 / math.hypot(A, Bq)) - math.atan2(A, Bq))
        print(f"   age {a:+d} ({src}): body's down pitch {beta:.2f}, face's pitch {phi:.2f}, fall read {F:.2f} (plain sum {beta + phi:.2f}); cos {x:.5f}, turn {psi:.1f} deg; the pitch that reads 30.00: {ph:.2f} ({ph - phi:+.2f})")
