# BY SUM, no build: the left wrist's four-tick steps under the forms of B5847 (4), on the base's places (pos.base4, tree 1713e7ab).
import re, glob, math, os, sys, json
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
gov = json.load(open("/tmp/gen/wr/fold9/gov2.json"))
F = [f for f in load("base4") if f["man"] != "Sal"]
cp = (0, 1.2, 0.9); d = (0, -0.17539952554492513, -0.9844973369383055); th = math.tan(math.radians(35)); asp = 16 / 9
cross = lambda a, b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]); dot = lambda a, b: sum(x*y for x, y in zip(a, b))
rt = cross(d, (0, 1, 0)); rl = math.sqrt(dot(rt, rt)); rt = tuple(x / rl for x in rt); up = cross(rt, d)
def px(p):
    q = tuple(p[i] - cp[i] for i in range(3)); z = dot(q, d)
    return ((dot(q, rt) / z / (th * asp) + 1) / 2 * 1920, (1 - dot(q, up) / z / th) / 2 * 1080)
def laid(f, key, sh):
    P = f["L"]; to = f["to"]; G = gov[f["man"]][str(f["seed"])][str(f["stamp"])][key]; Q = {0: P[0]}
    for n in range(1, 9):
        dx, dz = to[0] - P[n][0], to[1] - P[n][2]; far = math.hypot(dx, dz); g = min(G * sh[n - 1], far)
        Q[n] = [P[n][0] + dx / far * g, P[n][1], P[n][2] + dz / far * g]
    return Q
FORMS = {"Vince": [("BASE", "g", [0]*8), ("A2", "g", [1, 1, 1, .75, .5, .25, 0, 0]), ("Va (0, 0, 1, 3/4, 1/2, 1/4, 0, 0 of A2's go, cut on the first step)", "g", [0, 0, 1, .75, .5, .25, 0, 0]), ("Vb (the same shares, the go cut to 52.0 mm on the step onto T1+8)", "gb", [0, 0, 1, .75, .5, .25, 0, 0])],
         "Donnie": [("BASE", "g", [0]*8), ("A2", "g", [1, 1, 1, .75, .5, .25, 0, 0]), ("Da (1, 1, 1, 3/16, 1/2, 1/4, 0, 0)", "g", [1, 1, 1, 3/16, .5, .25, 0, 0]), ("Db (1, 1, 1, 3/16, 1/8, 1/16, 0, 0)", "g", [1, 1, 1, 3/16, 1/8, 1/16, 0, 0])]}
out = []
for man in ("Vince", "Donnie"):
    folds = [f for f in F if f["man"] == man]
    for nm, key, sh in FORMS[man]:
        S = []; X = []
        for f in folds:
            Q = laid(f, key, sh)
            for n in range(1, 9): S.append((math.dist(Q[n], Q[n - 1]) * 1000, f["seed"], f["stamp"], n)); X.append((math.dist(px(Q[n]), px(Q[n - 1])), f["seed"], f["stamp"], n))
        over = [s for s in S if s[0] > 55.0]; big = max(S); bx = max(X)
        by = [max(s[0] for s in S if s[3] == n) for n in range(1, 9)]; byx = [max(s[0] for s in X if s[3] == n) for n in range(1, 9)]
        gs = sorted(gov[man][str(f["seed"])][str(f["stamp"])][key] * 1000 for f in folds)
        out.append(f"{man} {nm}: folds {len(folds)}, steps {len(S)}; over 55.0 mm: {len(over)} on {len({(s[1], s[2]) for s in over})} folds; largest {big[0]:.2f} mm (seed {big[1]} stamp {big[2]} onto T1+{4*(big[3]-1)}); by step {' '.join(f'{x:.1f}' for x in by)}")
        out.append(f"     from the seat: largest {bx[0]:.2f} px (seed {bx[1]} stamp {bx[2]} onto T1+{4*(bx[3]-1)}); by step {' '.join(f'{x:.1f}' for x in byx)}; over 40 px: {sum(1 for x in X if x[0] > 40)}; the goes {gs[0]:.2f} to {gs[-1]:.2f} mm")
        if over and nm not in ("BASE",): out.append(f"     over 55.0 by step (onto T1, T1+4, ...): {[sum(1 for s in over if s[3] == n) for n in range(1, 9)]}; the five largest {[(round(s[0], 2), s[1], s[2], 'T1+%d' % (4*(s[3]-1))) for s in sorted(over, reverse=True)[:5]]}")
open(sys.argv[1] + ".tmp", "w").write("\n".join(out) + "\n"); os.replace(sys.argv[1] + ".tmp", sys.argv[1])
