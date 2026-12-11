# B6106 (3): reads w.trace.raw.txt and says, for each step over, whether it is of the same two lines, by the rule written before the run.
import re, collections
T = {}; U = collections.defaultdict(list)
for l in open("out/work/men/b6036/w.trace.raw.txt", errors="replace"):
    if not l.startswith("B6106 "): continue
    p = [x.strip() for x in l.rstrip("\n").split(" | ")]
    read = p[0][6:]; said = p[1]; begun = p[2]; j = int(re.search(r"drawn step (\d+) tick", p[3]).group(1)); cs = p[4]
    key = (read, said, begun, j)
    if p[5] == "T":
        mm = re.search(r"moved ([\d.]+) against ([\d.NaN]+)", l)
        T[key] = dict(cs=cs, own=float(re.search(r"own (-?[\d.]+)", p[6]).group(1)), drawn=float(p[7].split()[1]), before=float(p[8].split()[1]), band=float(p[9].split()[1]),
                      inside="INSIDE" in p[10], offown=float(p[11].split()[-1]), moved=float(mm.group(1)), pace=mm.group(2), over=l.rstrip().endswith("OVER"))
    else:
        g = lambda rx: re.search(rx, l).group(1)
        U[key].append(dict(lookAt=g(r"lookAt (\S+)"), slice=g(r"slice ([^|]+) \|").strip(), point=g(r"shoulders now (\([^)]*\))"), turn=float(g(r"trunk to it (-?[\d.]+)")),
                           seat=g(r"seat's eye point (\S+)"), sum=float(g(r"most 20\) (-?[\d.]+)")), weight=g(r"weight (\S+)"),
                           out=float(g(r"shoulders (-?[\d.]+) \| the share")), yes=l.rstrip().endswith("YES")))
def giver(key):
    t = T.get(key)
    if t is None: return None
    c = [u for u in U[key] if abs(u["out"] - t["own"]) < 6e-4]
    return c[0] if c else None
print(f"T lines {len(T)}; U lines {sum(len(v) for v in U.values())}; U lines a step: {dict(collections.Counter(len(U[k]) for k in T))}")
reads = []
for k in T:
    if k[0] not in reads: reads.append(k[0])
tot = collections.Counter()
for read in reads:
    overs = [k for k in T if k[0] == read and T[k]["over"]]
    kinds = collections.Counter(); byname = collections.OrderedDict(); notsame = []
    for k in overs:
        t = T[k]; kp = (k[0], k[1], k[2], k[3] - 1); tp = T.get(kp); u = giver(k); up = giver(kp)
        fails = []
        if tp is None: kind = "NOT READ by this rule (no step before in the print)"
        else:
            if not t["inside"]: fails.append("(1) the look's own turn stands outside the band")
            if not (t["offown"] <= 0.01 and tp["offown"] <= 0.01): fails.append(f"(2) the drawn turn stands off the look's own ({tp['offown']:.3f} the step before, {t['offown']:.3f} on it)")
            if not (u and up and u["yes"] and up["yes"]): fails.append("(3) " + ("no call gives the own turn" if not (u and up) else "the sum is not what is given out"))
            if fails: kind = "NOT the same two lines"
            else: kind = "the same two lines, " + ("his trunk as the clip poses it (the point still)" if u["point"] == up["point"] else "the look going over (the point moves)")
        kinds[kind] += 1; tot[kind] += 1
        clipname = k[1].split()[0]; cstep = re.search(r"the clip's drawn step (-?\d+)", t["cs"]).group(1)
        d = byname.setdefault((kind, clipname, cstep), dict(n=0, moved=set(), pace=set(), look=set(), dturn=set(), fails=set()))
        d["n"] += 1; d["moved"].add(f"{t['moved']:.3f}"); d["pace"].add(t["pace"])
        if u: d["look"].add(u["lookAt"])
        if u and up: d["dturn"].add(f"{abs(u['turn']-up['turn']):.3f}")
        for f in fails: d["fails"].add(f.split(" (")[0] if f.startswith("(2)") else f)
        if fails: notsame.append((k, t, tp, u, up, fails))
    print(f"== {read}: steps over {len(overs)}")
    for kind, n in kinds.items(): print(f"   {n}: {kind}")
    for (kind, clipname, cstep), d in byname.items():
        print(f"   - {clipname}, the clip's drawn step {cstep}: {d['n']} | moved {', '.join(sorted(d['moved']))} against {', '.join(sorted(d['pace']))} | {kind}" + (f" | looks at {', '.join(sorted(d['look']))} | the turn from his trunk to the look's point moved {', '.join(sorted(d['dturn']))}" if d['dturn'] else "") + (f" | fails {'; '.join(sorted(d['fails']))}" if d['fails'] else ""))
    for (k, t, tp, u, up, fails) in notsame[:6]:
        print(f"   NOT SAME, in full: {k[1]} begun {k[2]} drawn step {k[3]} ({t['cs']}): own {tp['own']:.3f} -> {t['own']:.3f}; drawn {tp['drawn']:.3f} -> {t['drawn']:.3f}; before {t['before']:.3f}; band {tp['band']:.2f} -> {t['band']:.2f}; own {'INSIDE' if tp['inside'] else 'OUTSIDE'} -> {'INSIDE' if t['inside'] else 'OUTSIDE'}; moved {t['moved']:.3f} against {t['pace']}; calls give out {[x['out'] for x in U[(k[0],k[1],k[2],k[3]-1)]]} -> {[x['out'] for x in U[k]]}; fails: {'; '.join(fails)}")
print("== all five reads:")
for kind, n in tot.items(): print(f"   {n}: {kind}")
# The 104 by what the T lines show: the step before inside the band and drawn on the own; on the step the own outside, the drawn on the band's edge.
print("== the steps NOT of the same two lines, by what the lines show:")
c = collections.Counter(); mx = collections.defaultdict(float); mxs = 0.0; inner = []
for k in T:
    t = T[k]
    if not t["over"]: continue
    tp = T.get((k[0], k[1], k[2], k[3] - 1))
    if tp is None: c["no step before"] += 1; continue
    same = t["inside"] and t["offown"] <= 0.01 and tp["offown"] <= 0.01
    if same: mxs = max(mxs, t["moved"]); continue
    edge = abs(abs(t["drawn"] - t["before"]) - t["band"]) <= 0.0015
    kind = ("the step before: own " + ("INSIDE" if tp["inside"] else "OUTSIDE") + ", drawn " + ("on the own" if tp["offown"] <= 0.01 else "off the own") + "; the step: own " + ("INSIDE" if t["inside"] else "OUTSIDE") + ", drawn " + ("on the band's edge" if edge else "NOT on the band's edge"))
    c[(k[0].split()[0], kind)] += 1; mx[(k[0].split()[0], kind)] = max(mx[(k[0].split()[0], kind)], t["moved"])
    inner.append(tp["band"] - abs(tp["own"] - tp["before"]))
for k, n in c.items(): print(f"   {n}: {k} | the most moved {mx[k]:.3f}")
print(f"   the most moved among the same two lines: {mxs:.3f}")
if inner: print(f"   how far inside the band's edge the own stood the step before: least {min(inner):.3f}, most {max(inner):.3f} degrees (the step's move = 0.25 + that)")
