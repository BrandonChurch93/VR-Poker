#!/usr/bin/env python3
"""rows122.py (WORDS_t122.md beside this file, pushed before the first run): B5617 (3). The film tongue's rows one by one: the whole step of green a row
takes at a share on tongueTint's green, by the tool's own rule (byte = round(255 x float), a half to the even), and the row's stored red over green
after. By files alone: no fit, no draw. Files: VT96f's fit file 195951c9 and made file fa3640d3, VT97f's fit file 2f4eb2cc (the check)."""
import sys, json, struct, math, hashlib, numpy as np
F96 = "/dev/shm/mi/vt96/VT96f/vince-head.film.glb"; M96 = "/dev/shm/mi/vt96/made/vince-head.film.glb"; F97 = "/dev/shm/mi/vt97/VT97f/vince-head.film.glb"
SH = (0.995, 0.99, 0.985, 0.98, 0.975, 0.97, 0.965, 0.96, 0.955, 0.95, 0.94, 0.93, 0.92, 0.91, 0.90, 0.88, 0.85, 0.80)
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]
    m = [x for x in j['meshes'] if x.get('name') == 'head'][0]; pr = m['primitives'][0]; num = [nd for nd in j['nodes'] if nd.get('mesh') is not None and j['meshes'][nd['mesh']].get('name') == 'head'][0]['extras']['partNumbers']
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        st = v.get('byteStride') or np.dtype(dt).itemsize * nc; raw = np.frombuffer(bn, 'u1', count=(a['count'] - 1) * st + np.dtype(dt).itemsize * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0))
        idx = (np.arange(a['count'])[:, None] * st + np.arange(np.dtype(dt).itemsize * nc)[None, :]); return np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], nc), a['componentType']
    A = pr['attributes']; C, ct = acc(A['COLOR_0']); return dict(sha=hashlib.sha256(b).hexdigest(), C=C[:, :3].astype(int), ctype=ct, P=acc(A['POSITION'])[0], part=np.round(acc(A['_PART'])[0][:, 0]).astype(int), T=acc(pr['indices'])[0].reshape(-1, 3), tongue=num['tongue'])
a, m, b = load(F96), load(M96), load(F97)
print(f"rows122.py (WORDS_t122.md): VT96f's fit file {a['sha'][:8]}, made file {m['sha'][:8]}, VT97f's fit file {b['sha'][:8]}; COLOR_0's component type {a['ctype']}, {m['ctype']}, {b['ctype']} (5121 is 8-bit)")
tg = a['part'] == a['tongue']; rows = np.where(tg)[0]; n = len(rows)
lay_ok = len(a['P']) == len(b['P']) == len(m['P']) and np.array_equal(a['P'], b['P']) and np.array_equal(a['part'], b['part']) and np.array_equal(a['C'][tg][:, [0, 2]], b['C'][tg][:, [0, 2]]) and np.array_equal(a['C'][tg], m['C'][tg]) and np.array_equal(a['part'], m['part'])
print(f"the lay: rows {len(a['P'])}, {len(m['P'])}, {len(b['P'])}; the tongue's rows {n} (rows {rows.min()}..{rows.max()}); POSITION and _PART the same on every row of the two fit files, red and blue the same on the tongue's rows, the made file's tongue bytes the fit file's: {'yes' if lay_ok else 'NO: STOPPED'}")
if not lay_ok or a['ctype'] != 5121: sys.exit(3)
g = a['C'][rows, 1].astype(float); r = a['C'][rows, 0]; bl = a['C'][rows, 2]; g97 = b['C'][rows, 1]
def rnd(x): return int(np.round(x))
def poss(lo, hi, s):  # the bytes round(s x v) can give for v in [lo, hi]
    return sorted({rnd(s * v) for v in np.linspace(lo, hi, 2001)})
lo = np.maximum(g - 0.5, 0.0); hi = g + 0.5
# THE CHECK: from VT96f's bytes alone at x 0.96
P = [poss(lo[i], hi[i], 0.96) for i in range(n)]; inside = sum(int(g97[i] in P[i]) for i in range(n)); one = sum(len(p) == 1 for p in P); oneright = sum(len(P[i]) == 1 and P[i][0] == g97[i] for i in range(n))
ch = int((g97 != g).sum()); print(f"THE CHECK at x 0.96, from VT96f's bytes alone: VT97f's real byte is the rule's one byte or one of its two on {inside} rows of {n}; the rule gave one byte on {one} rows ({oneright} of them the real byte), two on {n - one}; the fit changed {ch} rows and left {n - ch}: {'MET' if inside == n else 'NOT MET: STOPPED, UNKNOWN'}")
if inside != n: sys.exit(4)
# the spans narrowed by VT97f's byte
lo2, hi2 = lo.copy(), hi.copy()
for i in range(n):
    vs = np.linspace(lo[i], hi[i], 20001); ok = np.array([rnd(0.96 * v) == g97[i] for v in vs]); lo2[i], hi2[i] = vs[ok].min(), vs[ok].max()
print(f"the spans of v (255 x the float green at the tint 2.389): by VT96f's byte alone 1.000 wide on each row; with VT97f's byte: middle width {np.median(hi2 - lo2):.3f}, least {np.min(hi2 - lo2):.3f}, greatest {np.max(hi2 - lo2):.3f}")
# the lay's share of the tongue's cells, close, the widest speech
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "x", M96, "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "/dev/shm/mi/lit/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
K, tid = ns["draw"](13.3, 4, (300, 330, 980, 719))[:2]; T = ns["h"]["T"]; cells = tid[K == 5]; w = np.zeros(len(a['P'])); np.add.at(w, T[cells].ravel(), 1 / 3.0); wt = w[rows] / max(w[rows].sum(), 1e-9)
print(f"the lay (close, the widest speech): the tongue's cells {len(cells)} ({len(cells) / 16:.1f} px in area); of the cells' weight {w[rows].sum() / max(w.sum(), 1e-9):.4f} lies on the tongue's {n} rows; rows of the tongue with no cell: {int((wt == 0).sum())}")
def rg(rr, gg): return (rr / gg) if gg > 0 else float('inf')
def band(x): return 0 if x < 1.55 else (1 if x <= 2.60 else 2)
tab = {}
for s in SH: tab[s] = [poss(lo2[i], hi2[i], s) for i in range(n)]
print("\nBY SHARE (over the 122 rows; 'two' = the files leave one of two bytes; the sums by the least and the greatest byte):")
b0 = np.bincount([band(rg(r[i], g[i])) for i in range(n)], minlength=3)
print(f"VT96f as it stands: summed green {int(g.sum())}; rows by stored red over green under 1.55: {b0[0]}, 1.55 to 2.60: {b0[1]}, over 2.60: {b0[2]}; by the lay's weight: {sum(wt[i] for i in range(n) if band(rg(r[i], g[i])) == 0):.3f}, {sum(wt[i] for i in range(n) if band(rg(r[i], g[i])) == 1):.3f}, {sum(wt[i] for i in range(n) if band(rg(r[i], g[i])) == 2):.3f}; the weighted middle of red over green {sorted(zip([rg(r[i], g[i]) for i in range(n)], wt), key=lambda q: q[0])[int(np.searchsorted(np.cumsum([q[1] for q in sorted(zip([rg(r[i], g[i]) for i in range(n)], wt), key=lambda q: q[0])]), 0.5))][0]:.4f}")
for s in SH:
    t = tab[s]; two = sum(len(p) == 2 for p in t); st = [int(g[i]) - p[-1] for i, p in enumerate(t)]; st2 = [int(g[i]) - p[0] for i, p in enumerate(t)]
    c = np.bincount(np.minimum(st, 3), minlength=4); smin = sum(p[0] for p in t); smax = sum(p[-1] for p in t)
    bb = np.bincount([band(rg(r[i], t[i][-1])) for i in range(n)], minlength=3); bw = [sum(wt[i] for i in range(n) if band(rg(r[i], t[i][-1])) == k) for k in range(3)]
    q = sorted(zip([rg(r[i], t[i][-1]) for i in range(n)], wt), key=lambda z: z[0]); wm = q[int(np.searchsorted(np.cumsum([z[1] for z in q]), 0.5))][0]
    q2 = sorted(zip([rg(r[i], t[i][0]) for i in range(n)], wt), key=lambda z: z[0]); wm2 = q2[int(np.searchsorted(np.cumsum([z[1] for z in q2]), 0.5))][0]
    print(f"x {s:.3f}: rows that step by 0: {c[0]}, by 1: {c[1]}, by 2: {c[2]}, by 3 or more: {c[3]} (by the greater byte; by the lesser byte {sum(x >= 1 for x in st2)} rows step); two: {two}; summed green {smin}..{smax} of {int(g.sum())} (x {smin / g.sum():.4f}..{smax / g.sum():.4f}); rows under 1.55: {bb[0]}, 1.55 to 2.60: {bb[1]}, over 2.60: {bb[2]} (by weight {bw[0]:.3f}, {bw[1]:.3f}, {bw[2]:.3f}); the weighted middle of stored red over green {wm:.4f}..{wm2:.4f}")
print("\nBY ROW (row; stored r g b on VT96f; the lay's share of the tongue's cells; the span of v; then at each share: the byte or the two bytes / red over green by the stored bytes):")
print("row    r   g   b  share   span of v      " + "  ".join(f"x{s:.3f}".ljust(13) for s in SH))
for i in np.argsort(-wt):
    cellsS = []
    for s in SH:
        p = tab[s][i]; cellsS.append(("|".join(str(x) for x in p) + " / " + "|".join(("none" if x == 0 else f"{r[i] / x:.2f}") for x in p)).ljust(13))
    print(f"{rows[i]:5d} {r[i]:3d} {int(g[i]):3d} {bl[i]:3d}  {wt[i]:.4f}  {lo2[i]:6.2f}..{hi2[i]:6.2f}  " + "  ".join(cellsS))
