import re, glob, math, json, os
def load(kind):
    folds = []
    for p in sorted(glob.glob(f"/tmp/gen/wr/fold9/pos.{kind}.s*.txt")):
        seed = int(re.search(r"\.s(\d+)\.txt", p).group(1)); cur = None
        for l in open(p):
            if l.startswith("F "):
                a, act, to = [x.strip() for x in l[2:].split("|")]
                man, stamp, t1 = a.split()
                cur = dict(seed=seed, man=man, stamp=int(stamp), t1=int(t1), act=act.split(" since")[0], to=tuple(map(float, to.split())), L={}); folds.append(cur)
            elif l.startswith("P "):
                v = l.split(); t = int(v[1]); f = list(map(float, v[2:])); cur["L"][(t - cur["t1"]) // 4 + 1] = f[:3]
    return folds
def go_cut(frm, at, ux, uz, most, step_most):
    dx, dy, dz = at[0] - frm[0], at[1] - frm[1], at[2] - frm[2]
    along = dx * ux + dz * uz
    under = along * along - (dx * dx + dy * dy + dz * dz) + step_most * step_most
    if not (under >= 0) or not (most > 0): return 0.0
    return max(0.0, min(most, -along + math.sqrt(under)))
out = {}
for f in load("base4"):
    if f["man"] == "Sal": continue
    P = f["L"]; to = f["to"]; dx, dz = to[0] - P[1][0], to[1] - P[1][2]; far = math.hypot(dx, dz)
    G = go_cut(P[0], P[1], dx / far, dz / far, min(0.04, far), 0.052)
    dx3, dz3 = to[0] - P[3][0], to[1] - P[3][2]; far3 = math.hypot(dx3, dz3)
    GB = go_cut(P[2], P[3], dx3 / far3, dz3 / far3, min(0.04, far3), 0.052)
    out.setdefault(f["man"], {}).setdefault(str(f["seed"]), {})[str(f["stamp"])] = dict(g=G, gb=GB, to=list(to), act=f["act"])
open("gov2.json.tmp", "w").write(json.dumps(out)); os.replace("gov2.json.tmp", "gov2.json")
for man in out:
    for s in out[man]:
        print(man, s, len(out[man][s]), " ".join(f"{k}:{v['g']*1000:.2f}/{v['gb']*1000:.2f}" for k, v in out[man][s].items())[:400])
