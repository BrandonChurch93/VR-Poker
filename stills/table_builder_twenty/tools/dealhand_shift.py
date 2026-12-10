# dealhand_shift.py <dump of a tree and seed> <.hand.json of a landing tick, same tree and seed> [<left dx> <left dz> <right dx> <right dz> in mm]:
# bar D8 (a) by sums alone, no page: card-ticks of the player's five dealt cards with one of the nine points between
# faces of a resting hand (a face of the hand above the point and a face below it on the point's upright line).
# The card's place and turn on every tick come from the no-browser dump (zz_dealdump: place in mm, the flat turn
# e0 e2 e8 e10, e5 = -1 or 1 when the card lies flat); the hands' faces in the world from still-file.hand.mjs
# (world, metres), read on one landing tick and taken as at rest on every tick (the tool says how many landing
# ticks of that tree and seed hold the same faces). With four numbers the hands' faces are moved by them first.
# The landing tick's place comes from that tick's own .hand.json (the dump ends at the last going tick).
# Not reckoned: a card not flat (counted and said), a hand turned, lifted or not at rest, the tracked hand.
import sys, json, glob, re, hashlib
import numpy as np
dump, hj = sys.argv[1], sys.argv[2]
mv = [float(x) / 1000 for x in sys.argv[3:7]] if len(sys.argv) >= 7 else [0, 0, 0, 0]
CARD = (0.0635, 0.089)
ways = {}; at = {}; tilt = 0
for l in open(dump):
    w = l.split()
    if len(w) < 16 or int(w[0]) > 5300: continue
    at[(int(w[0]), w[1])] = [float(x) for x in w[5:13]]
    if w[2] == 'goes' and w[4] == 'deal': ways.setdefault(w[1], []).append((int(w[0]), float(w[7])))
mine = {c: (v[0][0] - 1, v[-1][0] + 1) for c, v in ways.items() if v[-1][1] > 300}
j = json.load(open(hj))
same = 0; allj = glob.glob(re.sub(r"tick\d+", "tick*", hj))
h0 = hashlib.sha256(json.dumps(j["world"]).encode()).hexdigest()
for f in allj: same += hashlib.sha256(json.dumps(json.load(open(f))["world"]).encode()).hexdigest() == h0
tri = {}
for k, s in enumerate(("left", "right")):
    T = np.array(j["world"][s], dtype=np.float64).reshape(-1, 3, 3).copy(); T[:, :, 0] += mv[2 * k]; T[:, :, 2] += mv[2 * k + 1]; tri[s] = T
def between(p, T):
    """Is there a face of T above p and a face below it, on p's upright line. Also: is there a face above."""
    a, b, c = T[:, 0], T[:, 1], T[:, 2]
    d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2])
    ok = np.abs(d) > 1e-14; dd = np.where(ok, d, 1)
    u = ((b[:, 2] - c[:, 2]) * (p[0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (p[2] - c[:, 2])) / dd
    v = ((c[:, 2] - a[:, 2]) * (p[0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (p[2] - c[:, 2])) / dd
    inn = ok & (u >= 0) & (v >= 0) & (1 - u - v >= 0)
    y = u[inn] * a[inn, 1] + v[inn] * b[inn, 1] + (1 - u[inn] - v[inn]) * c[inn, 1]
    return bool((y > p[1]).any() and (y < p[1]).any()), bool((y > p[1]).any())
out = []
for s in ("left", "right"):
    tot = 0; per = []; under = 0
    for c, (a, b) in sorted(mine.items(), key=lambda kv: kv[1]):
        n = 0; first = last = None; landab = 'not read'
        for t in range(a, b + 1):
            r = at.get((t, c))
            if r is None and t == b:
                m = json.load(open(re.sub(r"tick\d+", f"tick{b}", hj)))["cards"][c]["m"]
                r = [m[12] * 1000, m[13] * 1000, m[14] * 1000, m[0], m[2], m[8], m[10], m[5]]
            if r is None: continue
            x, y, z, e0, e2, e8, e10, e5 = r
            if abs(abs(e5) - 1) > 1e-6: tilt += 1
            hit = ab = 0
            for i in (-1, 0, 1):
                for k in (-1, 0, 1):
                    p = (x / 1000 + e0 * i * CARD[0] / 2 + e8 * k * CARD[1] / 2, y / 1000, z / 1000 + e2 * i * CARD[0] / 2 + e10 * k * CARD[1] / 2)
                    bt, ab1 = between(p, tri[s]); hit += bt; ab += ab1
            if hit: n += 1; first = first or t; last = t
            if t == b: under += ab > 0; landab = ab
        tot += n; per.append(f"{c} {n}" + (f" (ticks {first} to {last})" if n else "") + f", at rest {landab} of 9 under")
    out.append(f"{s} hand{' moved by x %+.0f, z %+.0f mm' % (mv[0 if s == 'left' else 2] * 1000, mv[1 if s == 'left' else 3] * 1000) if any(mv) else ''}: card-ticks with a point between faces {tot}; cards of {len(mine)} at rest with a point under a face {under} [{'; '.join(per)}]")
print(f"SHIFT {dump.split('/')[-1]}: faces from {hj.split('/')[-1][:24]} (the same faces on {same} of {len(allj)} landing ticks; left {len(tri['left'])}, right {len(tri['right'])} faces); card-ticks with the card not flat {tilt // 2}\n  " + "\n  ".join(out))
