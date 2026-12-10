#!/usr/bin/env python3
"""pre104.py (b5815/WORDS_t104.md and BARS_t104.md at a088d173): the read by files before the ONE build of VT104f. On VT102f 20dd89b6: row 24253's
side and its steps in the shapes; the shape by the words' rule; the way and the amount by the words' rule (tri102.py's measure: the nearest
point of the showing skin, the side by that skin triangle's face); beside, the lining triangles that hold row 24253, now and with the move.
No build, no draw, no file changed; ONE run. Writes /dev/shm/mi/b5815/pre104.json (the numbers for the recipe)."""
import sys, json, math, hashlib, struct, numpy as np
from scipy.spatial import cKDTree
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; TRI = 43156; ROW = 24253; S = 4
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, [0, 1, 0]); R_ /= np.linalg.norm(R_); U_ = np.cross(R_, F)
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]
def nearest(Ps, A, B, C):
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
tA = np.array([[0, 0, 0], [10, 0, 0.]]); tB = np.array([[4, 0, 0], [14, 0, 0.]]); tC = np.array([[0, 4, 0], [10, 4, 0.]])
dT, jT, _ = nearest(np.array([[1, 1, 2.], [-3, -4, 0], [2, -1.5, 0], [11, 1, -0.5]]), tA, tB, tC); assert np.allclose(dT, [2, 5, 1.5, 0.5]) and list(jT) == [0, 0, 0, 1]
print("pre104.py: the nearest-point sum gave the made-up numbers' own answers")
fb = open(VT, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"pre104.py: VT102f {sha[:16]}, {len(fb)} B")
n = {}; sys.argv = ["bar4s.py", "x", VT, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(HEAD, n)
g, h, T, kind, KN = n["g"], n["h"], n["T"], n["kind"], n["KN"]; j = g["json"]; names = h["names"]; wl = dict(n["d"]["shapes"]); ww = dict(json.load(open(f"{VH}/page_weights.rest.film.placed.json"))["shapes"]); ww.update({"viseme_aa": 1.0, "jawOpen": 0.749})
nj = struct.unpack("<I", fb[12:16])[0]; bin0 = 20 + nj + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4"}
rows = [int(q) for q in T[TRI]]; assert rows == [24484, 24483, ROW], rows; pn = {v: k for k, v in h["node"]["extras"]["partNumbers"].items()}
print(f"pre104.py: row {ROW}: part {pn[int(h['part'][ROW])]}; at rest [" + ", ".join(f"{c * 1000:+.2f}" for c in h["P"][ROW]) + "] mm (+x his left, +y up, +z forward); held by " + ", ".join(f"{int((kind[(T == ROW).any(1)] == k).sum())} {KN[k]}" for k in sorted(set(kind[(T == ROW).any(1)]))) + " triangles")
cand = []; print("   the shapes that hold a step for the row (name: step mm, its length; weight at the laugh; weight at the widest speech):")
for i, nm in enumerate(names):
    a = j["accessors"][h["targets"][i]["POSITION"]]; sp = a.get("sparse")
    if not sp: continue
    bi = j["bufferViews"][sp["indices"]["bufferView"]]; io = bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0); idx = np.frombuffer(fb, CT[sp["indices"]["componentType"]], sp["count"], bin0 + io); k = np.where(idx == ROW)[0]
    if not len(k): continue
    bv = j["bufferViews"][sp["values"]["bufferView"]]; vo = bin0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + 12 * int(k[0]); st = np.frombuffer(fb, "<f4", 3, vo).astype(np.float64)
    a_l, a_w = float(wl.get(nm, 0)), float(ww.get(nm, 0)); cand.append(dict(shape=nm, i=i, k=int(k[0]), byte=vo, step=st, wl=a_l, ww=a_w, score=a_l * np.linalg.norm(st), mn=a.get("min"), mx=a.get("max"), acc=h["targets"][i]["POSITION"]))
    if a_l or a_w or np.linalg.norm(st) > 1e-5: print(f"      {nm}: [" + ", ".join(f"{c * 1000:+.3f}" for c in st) + f"], {np.linalg.norm(st) * 1000:.3f}; {a_l:g}; {a_w:g}")
print(f"   shapes that hold the row: {len(cand)} of {len(names)}; with a weight at the laugh {sum(1 for c in cand if c['wl'])}; of them with weight 0 at the widest speech {sum(1 for c in cand if c['wl'] and not c['ww'])}")
ok = [c for c in cand if c["wl"] > 0 and c["ww"] == 0]
if not ok: print("pre104.py: NO shape meets (a), (b), (c): no build"); sys.exit(0)
ch = max(ok, key=lambda c: c["score"]); print(f"pre104.py: the shape by the rule: {ch['shape']} (weight {ch['wl']:g} at the laugh, 0 at the widest speech; its step on the row {np.linalg.norm(ch['step']) * 1000:.3f} mm; the row is entry {ch['k']} of its thin list; the 12 bytes at byte {ch['byte']} of the file; the accessor's least {ch['mn']}, greatest {ch['mx']})")
Pm = n["Pw"] * 1000.0; a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3; sk = (kind == 0) | (kind == 1)
v0 = n["Pw"] - E0; Z0 = v0 @ F; tt = math.tan(math.radians(13.3) / 2); X = (v0 @ R_ / Z0 / (tt * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v0 @ U_ / Z0 / tt) / 2 * 720 * S
ta, tb, tc = T[:, 0], T[:, 1], T[:, 2]; den = (Y[tb] - Y[tc]) * (X[ta] - X[tc]) + (X[tc] - X[tb]) * (Y[ta] - Y[tc]); use = sk & (np.abs(den) >= 1e-12) & (Z0[T] > 0).all(1)
agree = float((((nrm * (E0 * 1000.0 - a)).sum(1) > 0)[use] == (den < 0)[use]).mean()); sgn = 1.0
if agree < 0.5: sgn = -1.0; agree = 1 - agree
nout = sgn * nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]; print(f"pre104.py: the side's check at the laugh: {agree * 100:.3f} in 100 (99.9 or more): {'MET' if agree >= 0.999 else 'NOT MET'}")
if agree < 0.999: print("pre104.py: the side's check NOT MET: nothing is chosen; no build"); sys.exit(0)
def signed(pts, reach=60.0, ref=None):
    cd = np.where(kind == 0)[0]; d, _ = cKDTree(pts if ref is None else ref).query(ctr[cd], distance_upper_bound=reach); idx = cd[np.isfinite(d)]; Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); return Dm * np.sign(((pts - Q) * nout[idx[J]]).sum(1)), Dm, nout[idx[J]]
def grid(G): return np.array([(i, jj, G - i - jj) for i in range(G + 1) for jj in range(G + 1 - i)], float) / G
B40 = grid(40); B8 = grid(8); tri = Pm[rows]; smp = B40 @ tri; sd, Dm, nn = signed(smp); o = sd > 0
chk = int(o.sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"pre104.py: the measure's check: triangle {TRI} at the laugh with 861 points gives 157 outside, the farthest 1.31 mm ({int(o.sum())}, {sd.max():.2f} mm): {'MET' if chk else 'NOT MET'}")
if not chk: print("pre104.py: the measure's check NOT MET: nothing is chosen; no build"); sys.exit(0)
z = np.load("/dev/shm/mi/b5796/tri102.npz"); cells = z["cells"]; cells = cells * (1000.0 if np.abs(cells).max() < 50 else 1.0); bary, res = np.linalg.lstsq(np.vstack([tri.T, np.ones(3)]), np.vstack([cells.T, np.ones(len(cells))]), rcond=None)[:2]; bary = bary.T; off = np.linalg.norm(bary @ tri - cells, axis=1).max()
sdc, _, _ = signed(bary @ tri); print(f"   the 138 THROUGH cells' places (tri102.npz): {len(cells)}; set on today's triangle within {off:.4f} mm; their share of row {ROW}: {bary[:, 2].min():.3f} to {bary[:, 2].max():.3f}; against the showing skin now: outside by {max(sdc.min(), 0):.2f} to {sdc.max():.2f} mm, {int((sdc > 0).sum())} outside")
if off > 0.01 or len(cells) != 138: print("pre104.py: the cells do not sit on the triangle: nothing is chosen; no build"); sys.exit(0)
way = -nn[o].mean(0); way /= np.linalg.norm(way); print(f"   the way (the room's frame, unit): [" + ", ".join(f"{q:+.4f}" for q in way) + f"]; against the triangle's own face it stands at {math.degrees(math.acos(abs(float(way @ (np.cross(tri[1] - tri[0], tri[2] - tri[0]) / np.linalg.norm(np.cross(tri[1] - tri[0], tri[2] - tri[0]))))))):.1f} degrees from its normal")
fan = np.where((T == ROW).any(1) & (kind == 6))[0]; amt = None
def fanread(Pq):
    pts = np.einsum("pk,tkd->tpd", B8, Pq[T[fan]]).reshape(-1, 3); s, dm, _ = signed(pts, 14.0, ref=np.einsum("pk,tkd->tpd", B8, Pm[T[fan]]).reshape(-1, 3)); ou = ((s > 0.05) & (dm <= 10.0)).reshape(len(fan), -1); return ou.sum(1), np.where(ou, s.reshape(len(fan), -1), 0).max(1)
print("   the amount tried (mm): the 138 cells' places: outside, the one nearest to coming out (mm; under 0 is inside); the 861 points: outside, the farthest (mm)")
for q in np.arange(0.5, 8.01, 0.5):
    t2 = tri.copy(); t2[2] = tri[2] + q * way; s1, _, _ = signed(bary @ t2, ref=smp); s2, _, _ = signed(B40 @ t2, ref=smp); good = s1.max() <= -0.10
    print(f"      {q:.1f}: {int((s1 > 0).sum())}, {s1.max():+.2f}; {int((s2 > 0).sum())}, {s2.max():.2f}" + ("   <- the least that puts every cell 0.10 mm or more inside" if good and amt is None else ""))
    if good and amt is None: amt = float(q)
if amt is None: print("pre104.py: NO amount up to 8.0 mm puts the 138 cells' places 0.10 mm inside: no build; that is the answer for this form"); sys.exit(0)
Mw = np.array(n["d"]["world"], float).reshape(4, 4).T; M3 = Mw[:3, :3]; dh = np.linalg.solve(M3, amt * way / 1000.0); new = (ch["step"] + dh / ch["wl"]).astype("<f4")
inside = ch["mn"] is None or (np.all(new >= np.array(ch["mn"]) - 1e-9) and np.all(new <= np.array(ch["mx"]) + 1e-9))
print(f"pre104.py: the amount by the rule: {amt:.1f} mm at the laugh; in the head's own frame the row's move is [" + ", ".join(f"{q * 1000:+.3f}" for q in dh) + f"] mm ({np.linalg.norm(dh) * 1000:.3f} mm); {ch['shape']}'s step for the row: [" + ", ".join(f"{q * 1000:+.3f}" for q in ch["step"]) + "] -> [" + ", ".join(f"{float(q) * 1000:+.3f}" for q in new) + f"] mm; within the accessor's least..greatest: {'yes' if inside else 'NO'}")
P2 = Pm.copy(); P2[ROW] = Pm[ROW] + amt * way; n0, f0 = fanread(Pm); n1, f1 = fanread(P2)
print(f"   beside (answers, no bar): the {len(fan)} lining triangles that hold row {ROW}, points of 45 outside the showing skin by more than 0.05 mm within 10 mm, now -> with the move (the farthest mm):")
print("      " + " | ".join(f"{int(t)}: {int(x)} ({p:.2f}) -> {int(y)} ({q:.2f})" for t, x, p, y, q in zip(fan, n0, f0, n1, f1)))
oth = np.where(np.isin(kind, [2, 3, 4, 5]))[0]; op = np.unique(T[oth]); dd0 = cKDTree(Pm[op]).query(Pm[ROW])[0]; dd1 = cKDTree(Pm[op]).query(P2[ROW])[0]; print(f"   beside: the row's least distance to a row of the teeth, gums or tongue at the laugh: {dd0:.2f} mm now, {dd1:.2f} mm with the move")
json.dump(dict(base=VT, baseSha256=sha, row=ROW, shape=ch["shape"], shapeIndex=ch["i"], entry=ch["k"], byte=int(ch["byte"]), weightAtTheLaugh=ch["wl"], wayRoom=[float(q) for q in way], amountMm=amt, stepWas=[float(q) for q in np.frombuffer(fb, "<f4", 3, ch["byte"])], stepNew=[float(q) for q in new], withinLeastGreatest=bool(inside)), open("/dev/shm/mi/b5815/pre104.json", "w"), indent=1)
print("pre104.py: wrote /dev/shm/mi/b5815/pre104.json; nothing is built by this tool")
