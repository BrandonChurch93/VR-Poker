# SCRATCH forecast.py (B5442 (2)): a FORECAST by sum, no build. The lip's loop of the fitted newer head (1b847a62) and of the raw (ecafd11e), in the loop's OWN order (the skin's open edge round the mouth),
# its lower half from 22 mm out to each corner at the spoken frame's mouth (viseme_aa 1, mouthFrownLeft and Right 0.3). (a) which shape holds the zig-zag: the rest shape alone, viseme_aa's own step alone,
# the frown's own step alone. (b) the points laid in y so that no neighbour step turns its sign, with the smallest greatest move; then the px edge in my cell (640 x 480 at 13.3 degrees, from the seat) by a
# straight-line map from the mesh to the picture fitted on lipread3's edge px (their own mesh places), first on the loop as it stands (to try the sum against the measured edge), then on the loop so laid.
import sys, json, numpy as np
from scipy.spatial import cKDTree
exec(open('/tmp/s100/lump.py').read().split("raw, fit = sys.argv[1], sys.argv[2]")[0])
P0, U0, T0, F0, _ = head('/tmp/s100/raw.film.glb'); P1, U1, T1, F1, _ = head('/tmp/s100/fs1e.film.glb'); match = np.load('/tmp/s100/lump.match.npy'); m = match >= 0
new = np.nonzero(~m)[0]; old = np.nonzero(m)[0]; d, _ = cKDTree(P1[new]).query(P1[old]); loop = set(old[d < 1e-3].tolist())
# weld skin points by their rest place, find the skin's open edges, chain the one round the mouth
key = {}; wid = np.full(len(P1), -1)
for i in old:
    k = tuple(np.round(P1[i] * 1000).astype(int)); wid[i] = key.setdefault(k, len(key))
rep = {}; [rep.setdefault(wid[i], i) for i in old]
from collections import Counter, defaultdict
E = Counter()
for t in F1[m[F1].all(axis=1)]:
    w = wid[t]
    for a, b in ((w[0], w[1]), (w[1], w[2]), (w[2], w[0])):
        if a != b: E[(min(a, b), max(a, b))] += 1
adj = defaultdict(list)
for (a, b), c in E.items():
    if c == 1: adj[a].append(b); adj[b].append(a)
lw = {wid[i] for i in loop}; start = next(iter(lw)); chain = [start]; prev = None
while True:
    nx = [q for q in adj[chain[-1]] if q != prev]
    if not nx or nx[0] == start: break
    prev = chain[-1]; chain.append(nx[0])
print(f"the loop in its own order: {len(chain)} welded points (the skin's open edge round the mouth, each point with two neighbours; {len(lw)} of them carry a point of the piece at rest; closed {start in adj[chain[-1]]})")
idx = np.array([rep[w] for w in chain])
sp = json.load(open('/tmp/hd/shapes.spoken.json'))
def parts(P, T, ix):
    return P[ix], sum(w * T[k][ix] for k, w in sp.items() if k == 'viseme_aa'), sum(w * T[k][ix] for k, w in sp.items() if k.startswith('mouthFrown')), sum(w * T[k][ix] for k, w in sp.items() if k in T)
rest1, aa1, fr1, all1 = parts(P1, T1, idx); X = rest1 + all1
rest0, aa0, fr0, all0 = parts(P0, T0, match[idx]); X0 = rest0 + all0
n = len(idx); il = int(np.argmin(X[:, 0])); ir = int(np.argmax(X[:, 0]))
def walk(a, b, step): 
    out = [a]
    while out[-1] != b: out.append((out[-1] + step) % n)
    return out
w1 = walk(il, ir, 1); w2 = walk(il, ir, -1); low = w1 if X[w1][:, 1].mean() < X[w2][:, 1].mean() else w2   # the lower half, left corner to right corner
seqs = {}
L = [k for k in low if X[k, 0] < -22][::-1]; R = [k for k in low if X[k, 0] > 22]
seqs['LEFT'] = L; seqs['RIGHT'] = R   # each from 22 mm out to the corner
def turns(v):
    s = np.sign(np.diff(v)); s = s[s != 0]; return int((np.diff(s) != 0).sum())
def linf(y):  # non-falling toward the corner, the smallest greatest move
    up = np.maximum.accumulate(y); dn = np.minimum.accumulate(y[::-1])[::-1]; return (up + dn) / 2
print("(a) which shape holds the zig-zag: y steps between neighbours in the loop's order, from 22 mm out to the corner, mm (over 0 = up toward the corner)")
laid = {}
for side, q in seqs.items():
    q = np.array(q)
    print(f" {side}: {len(q)} points, x at the spoken mouth {X[q][:,0].round(1).tolist()}")
    for tag, v1, v0 in (("rest shape alone        ", rest1[q][:, 1], rest0[q][:, 1]), ("viseme_aa's step alone  ", aa1[q][:, 1], aa0[q][:, 1]), ("frown's step alone (0.3)", fr1[q][:, 1], fr0[q][:, 1]), ("the spoken mouth, all   ", X[q][:, 1], X0[q][:, 1])):
        print(f"   {tag}: fitted steps {np.diff(v1).round(2).tolist()} turns {turns(v1)}, greatest step against the run {(-np.diff(v1)).max():.2f} | raw steps {np.diff(v0).round(2).tolist()} turns {turns(v0)}, greatest against the run {(-np.diff(v0)).max():.2f}")
    y = X[q][:, 1]; yl = linf(y); laid[side] = (q, yl)
    print(f"   (b) laid so that no step turns its sign (smallest greatest move): y as it stands {y.round(2).tolist()}; laid {yl.round(2).tolist()}; each point's move {(yl - y).round(2).tolist()} mm; greatest move {np.abs(yl - y).max():.2f} mm; points moved over 0.05 mm: {int((np.abs(yl - y) > 0.05).sum())} of {len(q)}")
# the px forecast
D = {}
for l in open('/tmp/s100/lipread3.tree.jsonl'):
    dd = json.loads(l); D[dd['name']] = dd
dd = D['spoken, seat']; S = np.array(dd['upper'] + dd['lower']); A = np.c_[S[:, 2:5], np.ones(len(S))]; cx, *_ = np.linalg.lstsq(A, S[:, 0], rcond=None); cy, *_ = np.linalg.lstsq(A, S[:, 1], rcond=None)
print(f"(b) the map mesh to picture, fitted on {len(S)} edge px: greatest miss x {np.abs(A @ cx - S[:,0]).max():.2f} px, y {np.abs(A @ cy - S[:,1]).max():.2f} px")
Lw = np.array(dd['lower']); x0, y0, x1, y1 = dd['box']
def edge(Xp, cols):
    pts = np.c_[np.c_[Xp, np.ones(len(Xp))] @ cx, np.c_[Xp, np.ones(len(Xp))] @ cy]; out = []
    for c in cols:
        ys = []
        for a, b in zip(pts[:-1], pts[1:]):
            lo, hi = sorted((a[0], b[0]))
            if lo <= c <= hi and hi > lo: ys.append(a[1] + (c - a[0]) / (b[0] - a[0]) * (b[1] - a[1]))
        out.append(max(ys) if ys else np.nan)
    return np.array(out)
def say(v):
    v = v[~np.isnan(v)]; r = np.round(v).astype(int); st = np.diff(r); return f"y {r.tolist()}; greatest step {int(np.abs(st).max())} px; turns {turns(r)}"
lowall = np.array(low)
for side, cols in (("LEFT", range(x0, x0 + 16)), ("RIGHT", range(x1 - 15, x1 + 1))):
    meas = np.array([Lw[Lw[:, 0] == c][0, 1] if (Lw[:, 0] == c).any() else np.nan for c in cols])
    Xs = X[lowall].copy(); e0 = edge(Xs, cols)
    q, yl = laid[side]; Xl = X.copy(); Xl[q, 1] = yl; e1 = edge(Xl[lowall], cols)
    print(f" {side} outer 16 columns (x {cols[0]} to {cols[-1]}), the lower lip's edge:\n   measured in the cell:        {say(meas)}\n   by the sum, loop as it stands: {say(e0)}; greatest miss against the measured {np.nanmax(np.abs(e0 - meas)):.1f} px\n   by the sum, loop laid:         {say(e1)}")
