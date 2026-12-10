#!/usr/bin/env python3
"""tri102.py (b5796/WORDS_tri.md and BARS_tri.md): where lining triangle 43156 of the carried film file VT102f lies against the skin of the mouth's
corner at the laugh's peak, and whether the two files my records call "placed" have the thin line from L20. By files and the lay alone: no draw,
no build, no file changed; ONE run. The lay is bar4s.py's own head and draw (13.3 degrees, 16 cells a px, the box x 300..980, y 330..719), the
eye's place alone changed. THROUGH and THE SEAM: bar4s.py's own words. Bars (L0), (L1), (L2): BARS_tri.md; they judge the read, not a file.
Kept for a picture, in shared memory alone: /dev/shm/mi/b5796/tri102.npz."""
import sys, math, hashlib, traceback, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 330, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1
VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; FB = "/dev/shm/mi/v79/in/vince-head.film.glb"; FA = "/dev/shm/mi/b5796/main.film.glb"; POSE = f"{VH}/page_weights.laugh.film.placed.json"
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, [0, 1, 0]); R_ /= np.linalg.norm(R_); U_ = np.cross(R_, F); L20 = E0 - 0.20 * R_
LINE = (771, 420, 793, 464); PIC = (741, 400, 823, 484); TRI = 43156
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
def lay(glb, shares, eye):
    n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", glb, POSE, shares, "asthestill"]; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n); return n
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
def cut(m, b): return m[(b[1] - BOX[1]) * S:(b[3] - BOX[1] + 1) * S, (b[0] - BOX[0]) * S:(b[2] - BOX[0] + 1) * S]
def read(n):
    K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; seam = (tid >= 0) & n["seamT"][tq]
    return K, tid, zf, zs, piece & (zs < 1e8) & (zs - zf <= 0.015), seam & (zs < 1e8) & (zs - zf <= 0.015)
def where(m): ys, xs = np.where(px(m)); return f"x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}" if len(ys) else "nowhere"
def nearest(Ps, A, B, C):
    """the nearest point of each of M triangles to each of N points (Ericson's seven cases); gives for each point the least distance, its triangle, its point"""
    N, M = len(Ps), len(A); D = np.empty(N); J = np.empty(N, int); Q = np.empty((N, 3)); ab, ac, bc = (B - A)[None], (C - A)[None], (C - B)[None]
    for i in range(0, N, 48):
        p = Ps[i:i + 48, None, :]; k = p.shape[0]; ap = p - A[None]; bp = p - B[None]; cp = p - C[None]
        d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1); d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
        vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; q = np.empty((k, M, 3)); done = np.zeros((k, M), bool)
        def put(mask, val):
            m = mask & ~done; q[m] = np.broadcast_to(val, (k, M, 3))[m]; done[m] = True
        with np.errstate(divide="ignore", invalid="ignore"):
            put((d1 <= 0) & (d2 <= 0), A[None]); put((d3 >= 0) & (d4 <= d3), B[None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A[None] + ab * (d1 / (d1 - d3))[..., None])
            put((d6 >= 0) & (d5 <= d6), C[None]); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A[None] + ac * (d2 / (d2 - d6))[..., None])
            put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), B[None] + bc * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[..., None]); den = va + vb + vc
            put(~done, A[None] + ab * (vb / den)[..., None] + ac * (vc / den)[..., None])
        dd = np.linalg.norm(p - q, axis=-1); j = dd.argmin(1); D[i:i + k] = dd[np.arange(k), j]; J[i:i + k] = j; Q[i:i + k] = q[np.arange(k), j]
    return D, J, Q
# the nearest-point sum on made-up numbers: over the middle, past a corner, beside a side, and a second triangle nearer
tA = np.array([[0, 0, 0], [10, 0, 0.]]); tB = np.array([[4, 0, 0], [14, 0, 0.]]); tC = np.array([[0, 4, 0], [10, 4, 0.]])
dT, jT, _ = nearest(np.array([[1, 1, 2.], [-3, -4, 0], [2, -1.5, 0], [11, 1, -0.5]]), tA, tB, tC); okT = np.allclose(dT, [2, 5, 1.5, 0.5]) and list(jT) == [0, 0, 0, 1]
print(f"tri102.py: the nearest-point sum gave the made-up numbers' own answers (2, 5, 1.5, 0.5 and the second triangle for the fourth): {'yes' if okT else 'NO: ' + str(dT) + str(jT)}"); assert okT
keep = {}
for nm, p in (("VT102f", VT), ("file B", FB), ("file A", FA)): print(f"tri102.py: {nm} sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]}")
print(f"   the eyes (m): E0 ({E0[0]:+.3f}, {E0[1]:+.3f}, {E0[2]:+.3f}); L20 ({L20[0]:+.3f}, {L20[1]:+.3f}, {L20[2]:+.3f}); the laugh's peak as the page lays it; the box x {BOX[0]}..{BOX[2]}, y {BOX[1]}..{BOX[3]}")
# ---- VT102f from L20: the check (L0)
n = lay(VT, f"{LIT}/shares_cull/laugh.film.fitted.npz", L20); K, tid, zf, zs, thr, sthr = read(n); t = px(thr); tris = sorted(set(int(q) for q in tid[thr]))
l0 = int(t.sum()) == 31 and int(thr.sum()) == 138 and tris == [TRI]
print(f"tri102.py: (L0) VT102f from L20: THROUGH on 31 px, 138 cells, all on lining triangle {TRI} ({int(t.sum())} px, {int(thr.sum())} cells, {where(thr)}, triangles {tris}): {'MET' if l0 else 'NOT MET'}")
keep["VT102f_K"] = cut(K, PIC).copy(); keep["VT102f_thr"] = cut(thr, PIC).copy(); keep["VT102f_sthr"] = cut(sthr, PIC).copy()
if not l0: print("tri102.py: (L0) NOT MET: nothing else is judged"); sys.exit(0)
# ---- WHERE, with no eye in it
T, kind, part, num, Rm, behind = n["T"], n["kind"], n["part"], n["num"], n["R"], n["behind"]; name = {v: k for k, v in num.items()}; Pm = n["Pw"] * 1000.0; rows = [int(q) for q in T[TRI]]
print(f"   VT102f: {len(part)} rows, {len(T)} triangles; triangle {TRI} is of kind '{n['KN'][kind[TRI]]}', rows {rows} ({', '.join(str(name.get(int(part[q]), part[q])) for q in rows)})")
a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); sk = (kind == 0) | (kind == 1)
v0 = n["Pw"] - E0; Z0 = v0 @ F; tt = math.tan(math.radians(13.3) / 2); X = (v0 @ R_ / Z0 / (tt * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v0 @ U_ / Z0 / tt) / 2 * 720 * S
ta, tb, tc = T[:, 0], T[:, 1], T[:, 2]; den = (Y[tb] - Y[tc]) * (X[ta] - X[tc]) + (X[tc] - X[tb]) * (Y[ta] - Y[tc]); use = sk & (np.abs(den) >= 1e-12) & (Z0[T] > 0).all(1)
geo = ((nrm * (E0 * 1000.0 - a)).sum(1) > 0); front = den < 0; agree = float((geo[use] == front[use]).mean()); sgn = 1.0
if agree < 0.5: sgn = -1.0; agree = 1 - agree
l2 = agree >= 0.999
print(f"tri102.py: (L2) the side's check: of {int(use.sum())} skin triangles before E0, 'the face looks to the eye' by the triangle's own turn (taken {'as it stands' if sgn > 0 else 'turned over'}) agrees with 'drawn as a front' by the lay on {agree * 100:.3f} in 100 (99.9 or more): {'MET' if l2 else 'NOT MET'}")
nout = sgn * nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]
G = 40; bary = np.array([(i, j, G - i - j) for i in range(G + 1) for j in range(G + 1 - i)], float) / G; Ps = bary @ Pm[rows]; cen = Pm[rows].mean(0); ctr = (a + b + c) / 3
sides = [float(np.linalg.norm(Pm[rows[i]] - Pm[rows[(i + 1) % 3]])) for i in range(3)]; tn = np.cross(Pm[rows[1]] - Pm[rows[0]], Pm[rows[2]] - Pm[rows[0]]); tn /= np.linalg.norm(tn)
print(f"   the triangle at the laugh: sides {sides[0]:.1f}, {sides[1]:.1f}, {sides[2]:.1f} mm (rows {rows[0]}-{rows[1]}, {rows[1]}-{rows[2]}, {rows[2]}-{rows[0]}); {len(Ps)} points spread evenly over it")
def side_of(pts, k):
    idx = np.where((kind == k) & (np.linalg.norm(ctr - cen, axis=1) <= 60.0))[0]; D, J, Q = nearest(pts, a[idx], b[idx], c[idx]); s = np.sign(((pts - Q) * nout[idx[J]]).sum(1)); return D * s, idx[J], len(idx)
res = {}
for k in (0, 1):
    sd, jj, cnt = side_of(Ps, k); sr, jr, _ = side_of(Pm[rows], k); res[k] = sd; out = sd > 0; w = "outside" if l2 else "on the + side (the side is NOT judged)"
    print(f"   against the {n['KN'][k]} ({cnt} of its triangles within 60 mm): the three rows stand " + "; ".join(f"{q} {abs(x):.2f} mm {'outside' if x > 0 else 'inside' if x < 0 else 'on it'}" for q, x in zip(rows, sr)) + (" (the side is NOT judged)" if not l2 else ""))
    print(f"      of the {len(Ps)} points: {int(out.sum())} {w} ({out.mean() * 100:.1f} in 100 of the triangle's area), the farthest {sd.max() if out.any() else 0:.2f} mm; {int((sd < 0).sum())} inside, the deepest {-sd.min() if (sd < 0).any() else 0:.2f} mm; within 0.50 mm of the surface {int((np.abs(sd) <= 0.5).sum())}; the least distance {np.abs(sd).min():.2f} mm")
    if out.any(): dr = np.linalg.norm(Ps[out] - Pm[rows[0]], axis=1); print(f"      the points outside lie {dr.min():.1f} to {dr.max():.1f} mm from row {rows[0]}, {np.linalg.norm(Ps[out] - Pm[rows[1]], axis=1).min():.1f} mm or more from row {rows[1]}, {np.linalg.norm(Ps[out] - Pm[rows[2]], axis=1).min():.1f} mm or more from row {rows[2]}")
r0 = np.unique(T[kind == 0]); r1 = np.unique(T[kind == 1]); lip = np.intersect1d(r0, r1); sd_ = np.sign(Rm[rows, 0].mean()); cand = lip[Rm[lip, 0] * sd_ > 0]; cor = int(cand[np.argmax(np.abs(Rm[cand, 0]))])
print(f"   the mouth's corner on that side (of {len(lip)} rows held both by showing skin and by skin behind the lips, the one farthest to that side at rest): row {cor}, rest {Rm[cor, 0]:+.1f}, {Rm[cor, 1]:+.1f}, {Rm[cor, 2]:+.1f} mm; from it at the laugh: " + "; ".join(f"row {q} {np.linalg.norm(Pm[q] - Pm[cor]):.1f} mm" for q in rows) + f"; the triangle's nearest point {np.linalg.norm(Ps - Pm[cor], axis=1).min():.1f} mm")
ys, xs = np.where(thr); ca = ((xs + 0.5 + BOX[0] * S) / (1280 * S) * 2 - 1) * tt * 1280 / 720; cb = (1 - (ys + 0.5 + BOX[1] * S) / (720 * S) * 2) * tt
Pc = (L20[None] + zf[thr][:, None] * (n["f"][None] + ca[:, None] * n["r"][None] + cb[:, None] * n["u"][None])) * 1000.0; off = np.abs((Pc - Pm[rows[0]]) @ tn).max()
sc, _, _ = side_of(Pc, 0); dc = [np.linalg.norm(Pc - Pm[q], axis=1) for q in rows]
print(f"   the 138 THROUGH cells from L20, set back on the triangle (off its plane by {off:.3f} mm at the most): they lie {dc[0].min():.1f} to {dc[0].max():.1f} mm from row {rows[0]}, {dc[1].min():.1f} to {dc[1].max():.1f} from row {rows[1]}, {dc[2].min():.1f} to {dc[2].max():.1f} from row {rows[2]}; {np.linalg.norm(Pc - Pm[cor], axis=1).min():.1f} to {np.linalg.norm(Pc - Pm[cor], axis=1).max():.1f} mm from the corner's row; against the showing skin {int((sc > 0).sum())} outside by {sc[sc > 0].min() if (sc > 0).any() else 0:.2f} to {sc.max() if (sc > 0).any() else 0:.2f} mm, {int((sc < 0).sum())} inside by up to {-sc.min() if (sc < 0).any() else 0:.2f} mm" + ("" if l2 else " (the side is NOT judged)"))
keep["tri_P"] = Pm[rows]; keep["samples"] = Ps; keep["sd_showing"] = res[0]; keep["sd_behind"] = res[1]; keep["cells"] = Pc; keep["corner"] = Pm[cor]; restT = Rm[rows].copy()
# ---- the two files my records call "placed"
for nm, glb, shares, chk in (("file B (the joiner's top d3a519d4's, e46e8164)", FB, f"{LIT}/shares_cull/laugh.film.placed.npz", True), ("file A (main's, blob fde4464d, 51a5f218)", FA, "none", False)):
    try:
        tag = nm[:6].replace(" ", "")
        if chk:
            m = lay(glb, shares, E0); K0, tid0, zf0, zs0, thr0, sthr0 = read(m); l1 = int(px(thr0).sum()) == 0 and int(px(sthr0).sum()) == 46 and f"{sthr0.sum() / 16:.1f}" == "11.9"
            print(f"tri102.py: (L1) {nm} from E0: THROUGH on 0 px, the seam with showing skin behind it on 46 px, 11.9 px in area ({int(px(thr0).sum())} px; {int(px(sthr0).sum())} px, {sthr0.sum() / 16:.1f}): {'MET' if l1 else 'NOT MET: the read below is NOT TRUSTED'}")
        else: print(f"tri102.py: {nm}: WITHOUT A CHECK OF ITS OWN")
        m = lay(glb, shares, L20); K1, tid1, zf1, zs1, thr1, sthr1 = read(m); KNm = m["KN"]; tl, sl = cut(thr1, LINE), cut(sthr1, LINE)
        print(f"   {nm}: {len(m['part'])} rows, {len(m['T'])} triangles; the mouth's inside {int(m['insideT'].sum())} triangles, the seam {int(m['seamT'].sum())}, lining {int((m['kind'] == 6).sum())}")
        print(f"   from L20, the whole box: THROUGH on {int(px(thr1).sum())} px, {int(thr1.sum())} cells ({where(thr1)})" + ("; by part: " + ", ".join(f"{KNm[q]} {int((K1[thr1] == q).sum())}" for q in np.unique(K1[thr1])) if thr1.any() else "") + f"; the seam with showing skin behind it on {int(px(sthr1).sum())} px, {int(sthr1.sum())} cells ({where(sthr1)})")
        pl = lambda q: int(q.reshape(q.shape[0] // S, S, q.shape[1] // S, S).any(axis=(1, 3)).sum()); dl = cut((zs1 - zf1) * 1000.0, LINE)
        print(f"   from L20, the line's place x {LINE[0]}..{LINE[2]}, y {LINE[1]}..{LINE[3]}: THROUGH on {pl(tl)} px, {int(tl.sum())} cells; the seam with showing skin behind it on {pl(sl)} px, {int(sl.sum())} cells" + (f", before the skin by {dl[sl].min():.2f} to {dl[sl].max():.2f} mm" if sl.any() else ""))
        Rb = m["R"]; nb = {v: k for k, v in m["num"].items()}; near = [int(np.argmin(np.linalg.norm(Rb - q, axis=1))) for q in restT]; Tb = m["T"]; hold = np.where(np.isin(Tb, near).all(1))[0] if len(set(near)) == 3 else []
        print("   where the triangle's three rows rest, the nearest rows of this file: " + "; ".join(f"row {q} ({nb.get(int(m['part'][q]), m['part'][q])}{', behind the lips' if m['behind'][q] else ''}) {np.linalg.norm(Rb[q] - p):.2f} mm off" for q, p in zip(near, restT)) + f"; one triangle joins the three: {'yes: ' + ', '.join(str(int(q)) + ' (' + KNm[m['kind'][q]] + ')' for q in hold) if len(hold) else 'no'}")
        for q, p in zip(near, restT):
            tq_ = np.where((Tb == q).any(1))[0]; ks = {}
            for x in tq_: key = "the seam" if m["seamT"][x] else KNm[m["kind"][x]]; ks[key] = ks.get(key, 0) + 1
            print(f"      row {q} is held by {len(tq_)} triangles: " + ", ".join(f"{k} {v}" for k, v in sorted(ks.items())))
        keep[tag + "_K"] = cut(K1, PIC).copy(); keep[tag + "_thr"] = cut(thr1, PIC).copy(); keep[tag + "_sthr"] = cut(sthr1, PIC).copy()
    except Exception as e:
        print(f"   {nm}: NOT READ: {type(e).__name__}: {e}"); traceback.print_exc(limit=2, file=sys.stdout)
np.savez_compressed("/dev/shm/mi/b5796/tri102.npz", **keep)
print("tri102.py: no bar is put on any file here; the three rows of B5796 (1) stay on the list by name whatever is read")
