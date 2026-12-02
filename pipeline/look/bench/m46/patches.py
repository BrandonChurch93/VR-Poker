# The patches of a seat still before and after, by patch: python3 pipeline/look/bench/m46/patches.py out/work/world/m46/game
import json, sys
D = sys.argv[1]
for v in (1, 2, 3):
    try:
        b = json.load(open(f"{D}/before.patches.v{v}.json"))["result"]; a = json.load(open(f"{D}/after.patches.v{v}.json"))["result"]
    except FileNotFoundError:
        continue
    pb = {p["name"]: p for p in b["patches"]}; pa = {p["name"]: p for p in a["patches"]}
    key = "deltaE"
    print(f"V{v}: mean {b['meanDeltaE']:.3f} -> {a['meanDeltaE']:.3f}; lighter than the picture {b['meanLighter']:+.3f} -> {a['meanLighter']:+.3f} L*")
    for n in pb:
        d = pa[n][key] - pb[n][key]
        if abs(d) >= 0.05:
            fb = pb[n]["frame"]["lab"]; fa = pa[n]["frame"]["lab"]; pic = pb[n]["picture"]["lab"]
            L = lambda x: f"{x[0]:.1f}"
            print(f"  {n}: distance {pb[n][key]:.1f} -> {pa[n][key]:.1f} ({d:+.1f}); frame L* {L(fb)} -> {L(fa)}; picture L* {L(pic)}")
