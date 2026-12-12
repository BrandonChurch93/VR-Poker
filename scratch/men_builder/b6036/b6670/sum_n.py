# B6670 (3) and (4): sums from the print of the one small read (n.raw.txt). No run is made here.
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
        lows = []
        for pm in re.finditer(r"pad (\w+) (\S+) (\S+) (\S+) low ([-0-9.]+)", m.group(6)):
            d[pm.group(1)] = tuple(map(float, pm.groups()[1:4])); lows.append(float(pm.group(5)))
        fing = [k for k in d if k != "wrist"]
        d["pads"] = tuple(sum(d[k][i] for k in fing) / len(fing) for i in range(3))
        d["_low"] = min(lows); d["_f"] = fing
        S.setdefault(man, {})[s] = d
mm = lambda a, b: math.dist(a, b) * 1000
def three(a, b): return (mm(a, b), math.hypot(a[0]-b[0], a[2]-b[2]) * 1000, (a[1]-b[1]) * 1000)
KEYS = {"Vince": (6, 16), "Donnie": (6, 14)}
for l in raw:
    if "B6670N MAN_HOLD" in l: print(l[l.index("B6670N"):])
for man in ("Vince", "Donnie"):
    st = S[man]; p = P[man]; t0, g = KEYS[man]; n = len(st); fing = st[0]["_f"]
    print(f"\n{man}: the table's point {p}; clip steps {n}; pocket pose step {t0}, grab pose step {g}")
    print(f"{man} A. each step against the point, mm (whole / level / height of the part less the point's); the nearest pad's middle; the five pads' mean; the pads' lowest point's height over the felt (0.74)")
    for s in range(n):
        d = st[s]; w = three(d["wrist"], p)
        near = min(fing, key=lambda k: mm(d[k], p)); pn = three(d[near], p); pm_ = three(d["pads"], p)
        tag = " <pocket>" if s == t0 else " <grab>" if s == g else ""
        print(f"  step {s:2d}: wrist {w[0]:6.1f} / {w[1]:6.1f} / {w[2]:+7.1f}; nearest pad {near:6s} {pn[0]:6.1f} / {pn[1]:6.1f} / {pn[2]:+7.1f}; pads' mean {pm_[0]:6.1f} / {pm_[1]:6.1f} / {pm_[2]:+7.1f}; pads' lowest {1000*(d['_low']-0.74):+7.1f}{tag}")
    for lo, hi, name in ((t0, g, "pocket to grab"), (0, g, "start to grab"), (0, n - 1, "the whole clip")):
        for part in ("wrist", "pads"):
            best = min(range(lo, hi + 1), key=lambda s: mm(st[s][part], p))
            print(f"{man} B. nearest pass, {name} (steps {lo} to {hi}), {part}: step {best}, {three(st[best][part], p)[0]:.1f} mm (level {three(st[best][part], p)[1]:.1f}, height {three(st[best][part], p)[2]:+.1f})")
        best = min(((s, k) for s in range(lo, hi + 1) for k in fing), key=lambda x: mm(st[x[0]][x[1]], p))
        print(f"{man} B. nearest pass, {name}, any one pad: step {best[0]}, {best[1]}, {mm(st[best[0]][best[1]], p):.1f} mm")
    print(f"{man} C. travel from one clip step to the next, mm: wrist; pads' mean; the most of any one pad")
    for s in range(1, n):
        print(f"  {s-1:2d}>{s:2d}: {mm(st[s]['wrist'], st[s-1]['wrist']):6.1f}; {mm(st[s]['pads'], st[s-1]['pads']):6.1f}; {max(mm(st[s][k], st[s-1][k]) for k in fing):6.1f}")
    for lo, hi, name in ((t0, g, "pocket to grab"), (0, g, "start to grab")):
        for part in ("wrist", "pads"):
            x = max(range(lo + 1, hi + 1), key=lambda s: mm(st[s][part], st[s-1][part]))
            print(f"{man} C. longest one-step travel, {name}, {part}: {mm(st[x][part], st[x-1][part]):.1f} mm into step {x}")
    # D. U2's pace on paper. Pace S: as Sal's (played.ts 165-168, 191-193; handsteps.ts 172-177): kEff = min(4, (span-2)/grab); the step on a tick floor(elapsed/kEff); a new pose on any tick.
    # Pace W: the same clip steps, but the pose changes only on whole puppet steps (every 4th tick): step = floor(4*floor(elapsed/4)/kEff).
    for span in (24, 28):
        kEff = min(4.0, (span - 2) / g)
        for pace in ("S", "W"):
            stepAt = (lambda e: min(n - 1, int(math.floor(e / kEff)))) if pace == "S" else (lambda e: min(n - 1, int(math.floor(4 * (e // 4) / kEff))))
            drawn = [stepAt(e) for e in range(span)]
            first = {}
            for e, s in enumerate(drawn): first.setdefault(s, e)
            closed_touch = int(math.floor(t0 * kEff)); closed_let = int(math.floor(g * kEff))
            reaches = g in first
            print(f"{man} D. given {span} ticks, pace {pace}: {kEff:.3f} ticks a clip step; steps drawn inside the given ticks: {sorted(first)} ({len(first)} poses, last {drawn[-1]}); grab step {g} first drawn on tick {first.get(g, 'NEVER inside')} of {span}; pocket step {t0} first drawn on tick {first.get(t0, 'NEVER (passed between two poses)')}; closed form: touch tick {closed_touch}, let go tick {closed_let}")
            for part in ("wrist", "pads"):
                # the longest drawn step of the hold in one tick, over the whole given ticks and from each candidate touch to the grab
                steps_all = [(mm(st[drawn[e]][part], st[drawn[e-1]][part]), e) for e in range(1, span)]
                la = max(steps_all)
                nearest = min(range(0, g + 1), key=lambda s: mm(st[s][part], p))
                nearest_drawn = min((s for s in first if s <= g), key=lambda s: mm(st[s][part], p))
                for tname, ts in (("pocket step", t0), ("nearest pass of all steps to the grab", nearest), ("nearest pass of the steps drawn", nearest_drawn)):
                    if ts not in first: print(f"   {part}: touch on the {tname} (step {ts}): that step is not drawn at this pace"); continue
                    te = first[ts]; le = first.get(g)
                    if le is None: print(f"   {part}: touch on the {tname} (step {ts}) tick {te}: the grab step is not drawn inside {span}"); continue
                    ride = [(mm(st[drawn[e]][part], st[drawn[e-1]][part]), e) for e in range(te + 1, le + 1)]
                    lr = max(ride) if ride else (0.0, te)
                    print(f"   {part}: touch on the {tname} (step {ts}) on tick {te}: the hold {mm(st[ts][part], p):.1f} mm from the point (T5 30); let go (step {g}) on tick {le} of {span} given, {span - le} ticks before the end (T7); rides {le - te} ticks; the hold's longest drawn step from touch to let go {lr[0]:.1f} mm on tick {lr[1]} (T6 60); over all {span} ticks {la[0]:.1f} mm on tick {la[1]}")
# E. Pace W2: the pose changes only on whole puppet steps (every 4th tick) and the grab step is drawn on the last whole step inside the given ticks: clip step on puppet step j = round(j * grab / J), J = span/4 - 1.
print()
for man in ("Vince", "Donnie"):
    st = S[man]; p = P[man]; t0, g = KEYS[man]
    for span in (24, 28):
        J = span // 4 - 1
        seq = [int(math.floor(j * g / J + 0.5)) for j in range(J + 1)]
        for part in ("wrist", "pads"):
            tr = [mm(st[seq[j]][part], st[seq[j-1]][part]) for j in range(1, J + 1)]
            near = min(range(J + 1), key=lambda j: mm(st[seq[j]][part], p))
            after = [tr[j - 1] for j in range(near + 1, J + 1)]
            print(f"{man} E. given {span} ticks, pace W2, {part}: poses drawn {seq} on ticks {[4*j for j in range(J+1)]}; the pocket step {t0} {'drawn on tick ' + str(4*seq.index(t0)) if t0 in seq else 'not drawn'}; grab step {g} drawn on tick {4*J} of {span}, {span - 4*J} before the end; travel in one drawn step {', '.join(f'{x:.1f}' for x in tr)} mm (longest {max(tr):.1f}; T6 60); nearest drawn pose to the point: step {seq[near]} on tick {4*near}, {mm(st[seq[near]][part], p):.1f} mm (T5 30); from there to the grab the longest {max(after) if after else 0.0:.1f} mm, rides {4*(J-near)} ticks")
