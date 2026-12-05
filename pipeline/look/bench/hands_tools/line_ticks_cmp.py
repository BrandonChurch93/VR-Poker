"""Two files of line_ticks.ts, before and after: lines started, dropped, moved by more than one tick, the pinned ticks.

    python3 pipeline/look/bench/hands_tools/line_ticks_cmp.py before.json after.json [--all]
"""
import json, sys
b, a = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
def by(s):
    d = {}
    for l in s["lines"]: d.setdefault((l["speaker"], l["text"]), []).append((l["from"], l["to"]))
    return d
kb, ka = by(b), by(a)
started = [k for k in ka if k not in kb] + [k for k in ka if k in kb and len(ka[k]) > len(kb[k])]
dropped = [k for k in kb if k not in ka] + [k for k in kb if k in ka and len(kb[k]) > len(ka[k])]
pairs = [(k, f0, t0, f1, t1) for k in kb if k in ka for (f0, t0), (f1, t1) in zip(kb[k], ka[k])]
moved = [p for p in pairs if abs(p[3] - p[1]) > 1 or abs(p[4] - p[2]) > 1]
shifts = [p[3] - p[1] for p in pairs] or [0]
order = lambda d: [k for k, _ in sorted(((k, v[0][0]) for k, v in d.items()), key=lambda z: z[1])]
print(f"seed {b['seed']}: lines before {len(b['lines'])}, after {len(a['lines'])}; started {len(started)}, dropped {len(dropped)}, "
      f"moved by more than one tick {len(moved)} of {len(pairs)}; starts moved by {min(shifts)} to {max(shifts)} ticks; "
      f"same order {order(kb) == order(ka)}; lengths changed {sum((p[4] - p[3]) != (p[2] - p[1]) for p in pairs)}")
for k in started: print("  + started", k, ka[k])
for k in dropped: print("  - dropped", k, kb[k])
for t in b["pinned"]:
    same = b["pinned"][t] == a["pinned"].get(t)
    print(f"  tick {t}: {'same' if same else 'DIFFERS'}")
    if not same: print("     before:", b["pinned"][t]); print("     after: ", a["pinned"].get(t))
if "--all" in sys.argv:
    for p in sorted(moved, key=lambda p: p[1]): print(f"  {p[0][0]}: {p[0][1][:60]!r} {p[1]}..{p[2]} -> {p[3]}..{p[4]} ({p[3] - p[1]:+d})")
