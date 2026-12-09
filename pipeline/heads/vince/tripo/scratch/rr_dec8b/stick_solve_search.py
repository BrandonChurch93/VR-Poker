#!/usr/bin/env python3
"""stick_solve_search.py <name> <start.json> [rounds]: a pattern search over the stick's pose, its length at both ends and its moves at jawOpen and mouthStretchLeft, by stick_solve.sh (a reading
run a round: every dimension a step up and a step down from the best so far; the best of the round is kept if its cost is lower, else every step is halved). The cost is stick_solve_read.py's:
ten a red row of the ten, and under it how far each row stands from its bar. Writes /tmp/vh/rr/search.<name>.txt (a line a round) and .best.json. No file of the repo is changed. Nothing may run beside it.
start.json: {"pose": [x, y, z, deg], "more": mm, "cut": mm, "ride": {"jawOpen": [..], "mouthStretchLeft": [..]}}"""
import json, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stick_solve_read as R

name, start = sys.argv[1], json.load(open(sys.argv[2]))
rounds = int(sys.argv[3]) if len(sys.argv) > 3 else 12
HERE = os.path.dirname(os.path.abspath(__file__))
DIMS = [("pose", 0, 1.0), ("pose", 1, 1.0), ("pose", 2, 1.0), ("pose", 3, 1.5), ("more", None, 2.0), ("cut", None, 2.0),
        ("jawOpen", 0, 4.0), ("jawOpen", 1, 4.0), ("jawOpen", 2, 4.0), ("mouthStretchLeft", 0, 4.0), ("mouthStretchLeft", 1, 4.0), ("mouthStretchLeft", 2, 4.0)]
steps = [d[2] for d in DIMS]


def moved(c, k, by):
    c = json.loads(json.dumps(c))
    key, i, _ = DIMS[k]
    if key == "pose":
        c["pose"][i] = round(c["pose"][i] + by, 3)
    elif key in ("more", "cut"):
        c[key] = round(c[key] + by, 3)
        if key == "cut" and c[key] < 0:
            return None
    else:
        v = list(c["ride"].get(key, [0, 0, 0]))
        v[i] = round(v[i] + by, 3)
        c["ride"][key] = v
    return c


def run(tag, cands):
    json.dump(cands, open(f"/tmp/vh/rr/solve.{tag}.cands.json", "w"))
    subprocess.run(["bash", f"{HERE}/stick_solve.sh", tag, f"/tmp/vh/rr/solve.{tag}.cands.json", "2"], check=False)
    done = open(f"/tmp/vh/rr/solve.{tag}.done").read()
    assert done.startswith("tree back"), done
    by = R.load(tag)
    out = []
    for c in range(len(cands)):
        t = by.get(c, {})
        if len(t) < 2:
            out.append((99, 999.0, t))
        else:
            out.append((sum(len(x[0]) for x in t.values()), sum(R.cost(*x) for x in t.values()), t))
    return out


log = open(f"/tmp/vh/rr/search.{name}.txt", "w")
best = start
red, cst, tiers = run(f"{name}.0", [best])[0]
print(f"round 0: {red} red, cost {cst:.2f} | {R.line(best, tiers)}", file=log, flush=True)
for r in range(1, rounds + 1):
    cands = [c for k in range(len(DIMS)) for c in (moved(best, k, steps[k]), moved(best, k, -steps[k])) if c is not None]
    res = run(f"{name}.{r}", cands)
    k = min(range(len(cands)), key=lambda i: res[i][1])
    if res[k][1] < cst - 1e-9:
        best, (red, cst, tiers) = cands[k], res[k]
        print(f"round {r}: {red} red, cost {cst:.2f} | {R.line(best, tiers)}", file=log, flush=True)
    else:
        steps = [s / 2 for s in steps]
        print(f"round {r}: none of {len(cands)} lower than {cst:.2f}; steps halved to {steps}", file=log, flush=True)
    json.dump({"best": best, "red": red, "cost": cst}, open(f"/tmp/vh/rr/search.{name}.best.json", "w"))
print("done", file=log, flush=True)
open(f"/tmp/vh/rr/search.{name}.done", "w").write("done\n")
