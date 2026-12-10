#!/usr/bin/env python3
"""ray42.py (b5836/WORDS_ray.md at 03097d2a): the ONE print of B5836 (3)(a). VT102f 20dd89b6 at the laugh's peak from E0, the one-sided rule off as in
band42.py: at the THROUGH cells of triangles 43138, 43140, 43135, 43143, 43133, which showing skin the eye's ray meets and how far along the ray the band
lies before it; at one cell in 64, and for each row of the five triangles, the skin point band42's measure takes and how far it lies from the ray's own.
A print alone: no build, no file changed, no file of any form; ONE run. Keeps /dev/shm/mi/b5836/ray42.npz for a painting."""
import sys, json, math, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; GLB = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; REC = "/dev/shm/mi/gap/lin2.laugh.rows.npy"; S = 4; BOX = (300, 130, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1
IN_MM, FAR_MM, TB = 2.0, 10.0, 43156; FIVE = [43138, 43140, 43135, 43143, 43133]
LEFT21 = [24236, 24237, 24238, 24243, 24244, 24245, 24246, 24250, 24253, 24483, 24486, 24487, 24488, 24489, 24490, 24491, 24495, 24496, 24497, 24498, 24499]
E0 = np.array([0, 1.25, 0.898])
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
R1 = "        if back and not skinT[ti]: continue\n"; R2 = "        if back:\n"; assert HEAD.count(R1) == 1 and HEAD.count(R2) == 1
ON = HEAD.replace(KEY, "eye = np.array(EYE_, float);"); DOFF = HEAD[HEAD.index("def draw(fov, S, box):"):].replace("def draw(", "def draw_off(").replace(R1, "").replace(R2, "        if back and skinT[ti]:\n")
A1 = "zb = np.full((Hb, Wb), 1e9);"; A2 = "if kind[ti] == 0: ok = ins & (z < zs[sl]); zs[sl][ok] = z[ok]"; A3 = "return K, tid, zf, zs, zb"; assert DOFF.count(A1) == 1 and DOFF.count(A2) == 1 and DOFF.count(A3) == 1
DOFF = DOFF.replace(A1, A1 + " sid = np.full((Hb, Wb), -1, np.int32);").replace(A2, A2 + "; sid[sl][ok] = ti").replace(A3, A3 + ", sid")
def nearest(Ps, A, B, Cc):
    N, M = len(Ps), len(A); D = np.empty(N); J = np.empty(N, int); Q = np.empty((N, 3)); ab, ac, bc = (B - A)[None], (Cc - A)[None], (Cc - B)[None]
    for i in range(0, N, 48):
        p = Ps[i:i + 48, None, :]; k = p.shape[0]; ap = p - A[None]; bp = p - B[None]; cp = p - Cc[None]
        d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1); d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
        vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; q = np.empty((k, M, 3)); done = np.zeros((k, M), bool)
        def put(mask, val):
            m = mask & ~done; q[m] = np.broadcast_to(val, (k, M, 3))[m]; done[m] = True
        with np.errstate(divide="ignore", invalid="ignore"):
            put((d1 <= 0) & (d2 <= 0), A[None]); put((d3 >= 0) & (d4 <= d3), B[None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A[None] + ab * (d1 / (d1 - d3))[..., None])
            put((d6 >= 0) & (d5 <= d6), Cc[None]); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A[None] + ac * (d2 / (d2 - d6))[..., None])
            put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), B[None] + bc * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[..., None]); den = va + vb + vc
            put(~done, A[None] + ab * (vb / den)[..., None] + ac * (vc / den)[..., None])
        dd = np.linalg.norm(p - q, axis=-1); j = dd.argmin(1); D[i:i + k] = dd[np.arange(k), j]; J[i:i + k] = j; Q[i:i + k] = q[np.arange(k), j]
    return D, J, Q
tA = np.array([[0, 0, 0], [10, 0, 0.]]); tB = np.array([[4, 0, 0], [14, 0, 0.]]); tC = np.array([[0, 4, 0], [10, 4, 0.]])
dT, jT, _ = nearest(np.array([[1, 1, 2.], [-3, -4, 0], [2, -1.5, 0], [11, 1, -0.5]]), tA, tB, tC); assert np.allclose(dT, [2, 5, 1.5, 0.5]) and list(jT) == [0, 0, 0, 1]
print("ray42.py: the nearest-point sum gave the made-up numbers' own answers")
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"ray42.py: VT102f {sha[:16]}")
def grid(G): return np.array([(i, jj, G - i - jj) for i in range(G + 1) for jj in range(G + 1 - i)], float) / G
B40 = grid(40)
n = {"EYE_": E0}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(ON, n); exec(DOFF, n)
T = n["T"]; kind = n["kind"]; KN = n["KN"]; h = n["h"]; part = h["part"]; eye = n["eye"]; f, r, u = n["f"], n["r"], n["u"]; Pm = n["Pw"] * 1000.0; EM = eye * 1000.0
a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); nout = nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]; ctr = (a + b + c) / 3; cd = np.where(kind == 0)[0]; tree = cKDTree(ctr[cd])
def signed(pts, reach=60.0):
    near = tree.query_ball_point(pts, reach); idx = cd[np.unique(np.concatenate([np.asarray(q, int) for q in near]))]
    Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); g = idx[J]; return Dm * np.sign(((pts - Q) * nout[g]).sum(1)), Dm, g, Q
def ang(g, Q):
    w = EM - Q; return np.degrees(np.arccos(np.clip((nout[g] * w).sum(-1) / np.linalg.norm(w, axis=-1), -1, 1)))
def lmg(x, fmt="{:.2f}"): return f"least {fmt.format(float(np.min(x)))}, middle {fmt.format(float(np.median(x)))}, greatest {fmt.format(float(np.max(x)))}" if len(x) else "none"
# ---- the checks before the draw ----
rows = np.load(REC).astype(int); sd = signed(B40 @ Pm[T[TB]])[0]; r1 = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"
print(f"ray42.py: (R1) the measure's check: triangle {TB} at the laugh with 861 points gives 157 outside, the farthest 1.31 mm ({int((sd > 0).sum())}, {sd.max():.2f} mm): {'MET' if r1 else 'NOT MET'}")
sR, dR, gR, QR = signed(Pm[rows]); left = (dR <= FAR_MM) & (sR <= -IN_MM); r2 = [int(x) for x in rows[left]] == LEFT21
print(f"ray42.py: (R2) the rows the measure leaves at the laugh are band42.out's 21: {'MET' if r2 else 'NOT MET'} ({int(left.sum())} rows: {[int(x) for x in rows[left]]})")
if not (r1 and r2): print("ray42.py: a check NOT MET: nothing is claimed; the tool is not mended and run again"); sys.exit(0)
NP = len(part); nj = struct.unpack("<I", fb[12:16])[0]; J_ = json.loads(fb[20:20 + nj]); mi = [m for m in J_["meshes"] if "mouthInside" in m.get("extras", {})][0]["extras"]["mouthInside"]; first = NP - int(mi["points"])
Rr = h["P"] * 1000.0; skrow = np.where(part == h["node"]["extras"]["partNumbers"]["skin"])[0]; prow = np.arange(first, NP); dsk, _ = cKDTree(Rr[skrow]).query(Rr[prow]); loop = prow[dsk < 1e-3]; ltree = cKDTree(Pm[loop])
def toloop(P): return ltree.query(P)[0]
print(f"ray42.py: the lip loop: {len(loop)} rows of the piece share their rest place (under 0.001 mm) with a skin row (the file says loopPoints {mi['loopPoints']}); at the laugh they lie y {Pm[loop][:, 1].min():.1f} to {Pm[loop][:, 1].max():.1f} mm, z {Pm[loop][:, 2].min():.1f} to {Pm[loop][:, 2].max():.1f} mm (the eye at y {EM[1]:.1f}, z {EM[2]:.1f})")
# ---- the lay, the rule off ----
K, tid, zf, zs, zb, sid = n["draw_off"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015)
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
r0 = int(px(thr).sum()) == 13241; print(f"ray42.py: (R0) THROUGH from E0 at the laugh, the rule off: 13,241 px: {'MET' if r0 else 'NOT MET'} ({int(px(thr).sum())} px, {int(thr.sum())} cells)")
if not r0: print("ray42.py: (R0) NOT MET: nothing is claimed; the tool is not mended and run again"); sys.exit(0)
t_ = math.tan(math.radians(13.3) / 2); iy, ix = np.mgrid[0:H * S, 0:W * S]; ca = ((ix + 0.5 + BOX[0] * S) / (1280 * S) * 2 - 1) * t_ * 1280 / 720; cb = (1 - (iy + 0.5 + BOX[1] * S) / (720 * S) * 2) * t_
def dirs(m): return f[None] + ca[m][:, None] * r[None] + cb[m][:, None] * u[None]
gapall = np.where(thr, (zs - zf) * np.sqrt(1 + ca * ca + cb * cb) * 1000.0, -1.0)
np.savez_compressed("/dev/shm/mi/b5836/ray42.npz", K=K.astype(np.int8), thr=np.packbits(thr), five=np.packbits(thr & np.isin(tid, FIVE)), gap=gapall.astype(np.float16))
print(f"ray42.py: all THROUGH cells: how far along the ray the band lies before the showing skin turned to the eye (mm): {lmg(gapall[thr])}; cells under 1 mm {int((gapall[thr] < 1).sum())}, 1 to 2 {int(((gapall[thr] >= 1) & (gapall[thr] < 2)).sum())}, 2 to 4 {int(((gapall[thr] >= 2) & (gapall[thr] < 4)).sum())}, 4 to 8 {int(((gapall[thr] >= 4) & (gapall[thr] < 8)).sum())}, 8 or more {int((gapall[thr] >= 8).sum())}; cells with skin turned from the eye on the ray before the band: {int((thr & (zb < zf)).sum())}")
tot = dict(n=0, same=0, nb=0, away=0, d=[], s=[], ql=[], pl=[])
for t in FIVE:
    m = thr & (tid == t); nc = int(m.sum()); d = dirs(m); dl = np.linalg.norm(d, axis=1); gap = (zs - zf)[m] * dl * 1000.0; Ps = (eye[None] + d * zs[m][:, None]) * 1000.0; ids, cn = np.unique(sid[m], return_counts=True); o = np.argsort(-cn)
    print(f"ray42.py: triangle {t} (rows {[int(x) for x in T[t]]}; its upright {float(ang(np.array([t]), ctr[[t]])[0]):.1f} deg from the eye at its middle): THROUGH {nc} cells, {int(px(m).sum())} px")
    print(f"   the eye: the ray meets {len(ids)} triangles of showing skin turned to the eye; the band lies before that skin along the ray (mm): {lmg(gap)}; that skin's point from the nearest row of the lip loop (mm): {lmg(toloop(Ps))}; its height y (mm) {lmg(Ps[:, 1], '{:.1f}')} against the band's point on the same ray {lmg(((eye[None] + d * zf[m][:, None]) * 1000.0)[:, 1], '{:.1f}')}; cells with skin turned from the eye on the ray before the band: {int((zb[m] < zf[m]).sum())}")
    print("   the three with the most cells: " + "; ".join(f"skin {int(ids[k])} ({int(cn[k])} cells; middle at x {ctr[ids[k]][0]:.1f}, y {ctr[ids[k]][1]:.1f}, z {ctr[ids[k]][2]:.1f} mm; upright {float(ang(ids[[k]], ctr[ids[[k]]])[0]):.1f} deg from the eye; {float(toloop(ctr[ids[[k]]])[0]):.1f} mm from the loop)" for k in o[:3]))
    ms = m & (iy % 8 == 0) & (ix % 8 == 0); d = dirs(ms); Pb = (eye[None] + d * zf[ms][:, None]) * 1000.0; Ps = (eye[None] + d * zs[ms][:, None]) * 1000.0; s, dm, g, Q = signed(Pb); same = g == sid[ms]; nb = ~same & np.array([len(set(T[x].tolist()) & set(T[y].tolist())) > 0 for x, y in zip(g, sid[ms])], bool); aw = ang(g, Q) >= 90; dq = np.linalg.norm(Q - Ps, axis=1)
    gi, gc = np.unique(g, return_counts=True); go = np.argsort(-gc)
    print(f"   the measure, at {int(ms.sum())} cells (one in 64): the band's point reads (mm, minus inside) {lmg(s, '{:+.2f}')}; {IN_MM} mm inside or more {int((s <= -IN_MM).sum())}, inside under {IN_MM} mm {int(((s > -IN_MM) & (s <= 0)).sum())}, outside {int((s > 0).sum())}; the triangle it took is the ray's own in {int(same.sum())}, a neighbour of it (a row in common) in {int(nb.sum())}, neither in {int((~same & ~nb).sum())}; the triangle it took is turned from the eye (90 deg or more) in {int(aw.sum())}; its point from the ray's own skin point (mm): {lmg(dq)}; its point from the loop (mm) {lmg(toloop(Q))} against the ray's own {lmg(toloop(Ps))}; its point's height above the ray's own (mm) {lmg((Q - Ps)[:, 1], '{:+.2f}')}")
    print("   the measure's three with the most cells: " + "; ".join(f"skin {int(gi[k])} ({int(gc[k])} cells; middle at x {ctr[gi[k]][0]:.1f}, y {ctr[gi[k]][1]:.1f}, z {ctr[gi[k]][2]:.1f} mm; upright {float(ang(gi[[k]], ctr[gi[[k]]])[0]):.1f} deg from the eye; {float(toloop(ctr[gi[[k]]])[0]):.1f} mm from the loop)" for k in go[:3]), flush=True)
    tot["n"] += int(ms.sum()); tot["same"] += int(same.sum()); tot["nb"] += int(nb.sum()); tot["away"] += int(aw.sum()); tot["d"] += list(dq); tot["s"] += list(s); tot["ql"] += list(toloop(Q)); tot["pl"] += list(toloop(Ps))
print(f"ray42.py: the five together, {tot['n']} cells: the measure's triangle is the ray's own in {tot['same']}, a neighbour of it in {tot['nb']}, neither in {tot['n'] - tot['same'] - tot['nb']}; turned from the eye in {tot['away']}; the measure's point from the ray's own (mm): {lmg(np.array(tot['d']))}; the band's point by the measure (mm): {lmg(np.array(tot['s']), '{:+.2f}')}; the measure's point from the loop {lmg(np.array(tot['ql']))}, the ray's own from the loop {lmg(np.array(tot['pl']))}")
# ---- the rows of the five triangles ----
v = n["v"]; Z = n["Z"]; X2 = v @ r / Z; Y2 = -(v @ u / Z); skt = np.where(kind <= 1)[0]; ta, tb2, tc = T[skt, 0], T[skt, 1], T[skt, 2]
den = (Y2[tb2] - Y2[tc]) * (X2[ta] - X2[tc]) + (X2[tc] - X2[tb2]) * (Y2[ta] - Y2[tc]); okd = np.abs(den) >= 1e-18; rows5 = sorted(set(int(x) for x in T[FIVE].ravel())); leftset = set(int(x) for x in rows[left]); in42 = set(int(x) for x in rows)
print(f"ray42.py: the rows of the five triangles: {rows5}; among the 21 the measure left: {[x for x in rows5 if x in leftset]}; moved by band42's rule: {[x for x in rows5 if x in in42 and x not in leftset]}; not among the 42: {[x for x in rows5 if x not in in42]}")
sm = dict(n=0, same=0, away=0, behind=0)
for rw in rows5:
    s, dm, g, Q = signed(Pm[[rw]]); s, g, Q = float(s[0]), int(g[0]), Q[0]; pxr, pyr = X2[rw], Y2[rw]
    with np.errstate(divide="ignore", invalid="ignore"):
        la = ((Y2[tb2] - Y2[tc]) * (pxr - X2[tc]) + (X2[tc] - X2[tb2]) * (pyr - Y2[tc])) / den; lb = ((Y2[tc] - Y2[ta]) * (pxr - X2[tc]) + (X2[ta] - X2[tc]) * (pyr - Y2[tc])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[ta] + lb / Z[tb2] + lc / Z[tc])
    hit = okd & (la >= -1e-9) & (lb >= -1e-9) & (lc >= -1e-9) & np.isfinite(z); dv = v[rw] / Z[rw]; dl = float(np.linalg.norm(dv)); rel = (z - Z[rw]) * dl * 1000.0; back = den >= 0
    cr = sorted(((float(rel[i]), int(skt[i]), bool(back[i]), int(kind[skt[i]])) for i in np.where(hit & (np.abs(rel) <= 30.0))[0])); seen = {}; 
    for x in cr: seen.setdefault((round(x[0], 2), x[2], x[3]), []).append(x[1])
    crs = "; ".join(f"{k[0]:+.2f} mm {'from' if k[1] else 'to'} the eye, {KN[k[2]]}, skin {v_[0]}" + (f" and {len(v_) - 1} more" if len(v_) > 1 else "") for k, v_ in sorted(seen.items())[:10]) or "none"
    fr = np.where(hit & ~back & (kind[skt] == 0))[0]; own = fr[np.argmin(z[fr])] if len(fr) else -1
    if own >= 0: Pr = (eye + dv * z[own]) * 1000.0; ownt = int(skt[own]); owns = f"the ray's own skin (the nearest showing skin turned to the eye): skin {ownt} at {float(rel[own]):+.2f} mm along the ray from the row ({'behind the row' if rel[own] > 0.005 else 'before the row' if rel[own] < -0.005 else 'at the row'}), {float(toloop(Pr[None])[0]):.2f} mm from the loop; the measure's point lies {float(np.linalg.norm(Q - Pr)):.2f} mm from it, {'the same triangle' if ownt == g else 'a neighbour (a row in common)' if set(T[ownt].tolist()) & set(T[g].tolist()) else 'another triangle, no row in common'}"
    else: owns = "the ray meets no showing skin turned to the eye"; ownt = -2
    a_ = float(ang(np.array([g]), Q[None])[0]); tag = "LEFT" if rw in leftset else "moved" if rw in in42 else "not of the 42"
    print(f"   row {rw} ({tag}{', on the lip loop' if rw in set(loop.tolist()) else ''}; x {Pm[rw][0]:.1f}, y {Pm[rw][1]:.1f}, z {Pm[rw][2]:.1f} mm): the measure reads {s:+.2f} mm off skin {g}, whose upright is {a_:.1f} deg from the eye ({'turned from the eye' if a_ >= 90 else 'turned to the eye'}), its point {float(toloop(Q[None])[0]):.2f} mm from the loop. {owns}. Skin on the ray within 30 mm of the row: {crs}", flush=True)
    if rw in leftset: sm["n"] += 1; sm["same"] += int(ownt == g); sm["away"] += int(a_ >= 90); sm["behind"] += int(own >= 0 and rel[own] > 0.005)
print(f"ray42.py: of the {sm['n']} rows of the five triangles that the measure left: the measure's triangle is the ray's own in {sm['same']}; the measure's triangle is turned from the eye in {sm['away']}; the ray's own skin lies behind the row (the row before the skin from the eye) in {sm['behind']}")
print("ray42.py: a print alone: nothing built, no file changed, no file of any form")
