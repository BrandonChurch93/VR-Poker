# SCRATCH six2.py <fitted film glb> (a READ, no build): the skin's open edge round the mouth (points welded by rest place), how many of its points carry a point of the piece at rest,
# and how many of the loop's edges are open in the WHOLE mesh (skin and piece welded by rest place): an edge of the loop on which no triangle of the piece or of the band sits.
import sys, json, numpy as np
from scipy.spatial import cKDTree
from collections import Counter, defaultdict
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
P0, U0, T0, F0, _ = head('/tmp/s100/raw.film.glb'); P1, U1, T1, F1, _ = head(sys.argv[1])
key = lambda U: np.round(U * 1e6).astype(np.int64); d0 = {}
for i, k in enumerate(map(tuple, key(U0))): d0.setdefault(k, []).append(i)
match = np.full(len(P1), -1)
for i, k in enumerate(map(tuple, key(U1))):
    c = d0.get(k)
    if c: match[i] = c[int(np.argmin(np.linalg.norm(P0[c] - P1[i], axis=1)))]
m = match >= 0; new = np.nonzero(~m)[0]; old = np.nonzero(m)[0]
wk = {}; wid = np.array([wk.setdefault(tuple(np.round(p * 1000).astype(int)), len(wk)) for p in P1])
def edges(F):
    E = Counter()
    for t in F:
        w = wid[t]
        for a, b in ((w[0], w[1]), (w[1], w[2]), (w[2], w[0])):
            if a != b: E[(min(a, b), max(a, b))] += 1
    return E
Es = edges(F1[m[F1].all(axis=1)]); Ea = edges(F1)
adj = defaultdict(list)
for (a, b), c in Es.items():
    if c == 1: adj[a].append(b); adj[b].append(a)
pw = set(wid[new].tolist()); box = lambda w: True
# the loop round the mouth: the open-edge chain of the skin with the most points inside the mouth's box
seen = set(); best = []
for s in list(adj):
    if s in seen: continue
    ch = [s]; seen.add(s); prev = None
    while True:
        nx = [q for q in adj[ch[-1]] if q != prev and q not in seen]
        if not nx: break
        prev = ch[-1]; ch.append(nx[0]); seen.add(nx[0])
    rp = {w: i for i, w in zip(range(len(P1)), wid)}
    pts = np.array([P1[rp[w]] for w in ch]); inb = ((np.abs(pts[:, 0]) < 48) & (pts[:, 1] > -116) & (pts[:, 1] < -66) & (pts[:, 2] > -5)).sum()
    if inb == len(ch) and len(ch) > len(best): best = ch
ch = best; rp = {}
for i, w in enumerate(wid): rp.setdefault(w, i)
carry = [w in pw for w in ch]; n = len(ch)
openall = [(k, Ea[(min(ch[k], ch[(k + 1) % n]), max(ch[k], ch[(k + 1) % n]))]) for k in range(n)]
op = [k for k, c in openall if c == 1]
print(f"{sys.argv[1]}: points {len(P1)}, of the head's own UV {int(m.sum())}, others {len(new)}; the skin's loop round the mouth {n} points; carrying a point of the piece at rest {sum(carry)}; loop edges {n}, of them open in the whole mesh (one triangle only) {len(op)}")
if op:
    L = sum(np.linalg.norm(P1[rp[ch[k]]] - P1[rp[ch[(k + 1) % n]]]) for k in op)
    print(f"  the open edges' places on the loop {op}; their length together {L:.2f} mm; x {min(P1[rp[ch[k]]][0] for k in op):.2f} to {max(P1[rp[ch[k]]][0] for k in op):.2f}, y {min(P1[rp[ch[k]]][1] for k in op):.2f} to {max(P1[rp[ch[k]]][1] for k in op):.2f}")
no = [k for k in range(n) if not carry[k]]
if no: print(f"  loop places with no piece point: {no}; head points {[int(rp[ch[k]]) for k in no]}")
# all open edges of the whole mesh inside the mouth's box
allop = [(a, b) for (a, b), c in Ea.items() if c == 1]
inb = [(a, b) for a, b in allop if all((abs(P1[rp[q]][0]) < 48) and (-116 < P1[rp[q]][1] < -66) and (P1[rp[q]][2] > -5) for q in (a, b))]
print(f"  open edges of the whole mesh: {len(allop)}; inside the mouth's box: {len(inb)}; of those within 3 mm of the six's middle (-35.99, -91.36, 17.37): {sum(1 for a, b in inb if np.linalg.norm(P1[rp[a]] - np.array([-35.99, -91.36, 17.37])) < 3)}")
