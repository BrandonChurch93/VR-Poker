# B6102 (5): reads v.trace.raw.txt and says, for each step over, which line moves it and by how much.
import re, collections
T = {}; U = collections.defaultdict(list)
for l in open("out/work/men/b6036/v.trace.raw.txt", errors="replace"):
    if not l.startswith("B6102 "): continue
    p = [x.strip() for x in l.rstrip("\n").split(" | ")]
    sip = p[0].split()[2]; said = p[1]; step = int(re.search(r"the clip's drawn step (\d+)", p[4]).group(1))
    key = (sip, said, step)
    if p[5] == "T":
        d = dict(own=float(re.search(r"own (-?[\d.]+)", p[6]).group(1)), ownmoved=float(re.search(r"moved (-?[\d.]+)", p[6]).group(1)),
                 drawn=float(p[7].split()[1]), before=float(p[8].split()[1]), band=float(p[9].split()[1]),
                 inside="INSIDE" in p[10], offown=float(p[11].split()[-1]), moved=float(re.search(r"moved ([\d.]+) against ([\d.]+)", l).group(1)),
                 pace=float(re.search(r"moved ([\d.]+) against ([\d.]+)", l).group(2)), over=l.rstrip().endswith("OVER"))
        T[key] = d
    else:
        g = lambda rx: re.search(rx, l).group(1)
        U[key].append(dict(lookAt=g(r"lookAt (\S+)"), slice=g(r"slice ([^|]+) \|").strip(), point=g(r"shoulders now (\([^)]*\))"), turn=float(g(r"trunk to it (-?[\d.]+)")),
                           seat=float(g(r"seat's eye point (-?[\d.]+)")), sum=float(g(r"most 20\) (-?[\d.]+)")), weight=g(r"weight (\S+)"),
                           out=float(g(r"shoulders (-?[\d.]+) \| the share")), yes=l.rstrip().endswith("YES")))
def giver(key):
    t = T[key]; c = [u for u in U[key] if abs(u["out"] - t["own"]) < 6e-4]
    return c[0] if c else None
print(f"T lines {len(T)}; U lines {sum(len(v) for v in U.values())}; U lines a step: {sorted(set(len(v) for v in U.values()))}")
print(f"U lines that say YES (the share's sum is what lookAtTick gives out): {sum(u['yes'] for v in U.values() for u in v)} of {sum(len(v) for v in U.values())}")
print(f"lookAt on all U lines: {sorted(set(u['lookAt'] for v in U.values() for u in v))}; slice kinds: {sorted(set(u['slice'] for v in U.values() for u in v))}; the look's points for the shoulders: {sorted(set(u['point'] for v in U.values() for u in v))}")
print(f"steps where one U line gives the look's own turn of the T line (within 0.0006): {sum(giver(k) is not None for k in T)} of {len(T)}")
for sip in ("sip.1", "sip.2"):
    overs = [k for k in T if k[0] == sip and T[k]["over"]]
    print(f"== {sip}: steps over in the print's window (the clip's drawn steps 4 to 11 of the four clips): {len(overs)}")
    kinds = collections.OrderedDict()
    n_inside = n_on = n_yes = n_still = 0
    for k in sorted(overs, key=lambda k: (k[1].split(' cut after step ')[0], int(k[1].split()[-1]), k[2])):
        t = T[k]; u = giver(k); kp = (k[0], k[1], k[2] - 1); up = giver(kp)
        n_inside += t["inside"]; n_on += t["offown"] <= 0.01
        ok = u is not None and up is not None and u["yes"] and up["yes"]; n_yes += ok
        still = u is not None and up is not None and u["point"] == up["point"]; n_still += still
        dturn = abs(u["turn"] - up["turn"]); dseat = abs(u["seat"] - up["seat"]); dsum = abs(u["sum"] - up["sum"])
        print(f"   {k[1]}, the clip's drawn step {k[2]}: moved {t['moved']:.3f} against {t['pace']:.2f} | own {'INSIDE' if t['inside'] else 'OUTSIDE'} the band ({abs(t['own']-t['before']):.3f} of {t['band']:.2f}), drawn off own {t['offown']:.3f} | the turn from his trunk to the look's point {up['turn']:.3f} -> {u['turn']:.3f}: {dturn:.3f}; x 0.35 = {dturn*0.35:.3f}; the share's sum {up['sum']:.3f} -> {u['sum']:.3f}: {dsum:.3f} | his trunk's turn to the seat's eye point moved {dseat:.3f} | the point {'stands still' if still else 'MOVED'} {u['point']} | lookAt {u['lookAt']} | seat weight {up['weight']} -> {u['weight']} | given out is the sum: {'YES both steps' if ok else 'NO'}")
    print(f"   {sip}: of {len(overs)}: own turn INSIDE the band {n_inside}; drawn on the own turn within 0.01 {n_on}; the share's sum given out on the step and the step before {n_yes}; the look's point still {n_still}")
# the fourth cut
for sip in ("sip.1", "sip.2"):
    for clip in ("call.1", "push-a-bet.3"):
        print(f"== {sip}, {clip} after the cut at step 36:")
        for k in sorted(T):
            if k[0] == sip and k[1] == f"{clip} {sip} cut after step 36":
                t = T[k]; u = giver(k)
                print(f"   step {k[2]}: own {t['own']:.3f} (moved {t['ownmoved']:.3f}) drawn {t['drawn']:.3f} before {t['before']:.3f} band {t['band']:.2f} {'INSIDE' if t['inside'] else 'OUTSIDE'} moved {t['moved']:.3f} against {t['pace']:.2f}{' OVER' if t['over'] else ''} | turn {u['turn'] if u else 'no U line gives it'}")
