#!/usr/bin/env python3
"""sum7.py (b5778/WORDS_px7.md and BARS_px7.md at aae9cad3): the seat's seventh px, a sum by files of the lamp's light on the lining as the page's
light has it from the files' numbers. No draw, no build, no fetch; no file changed; prints only. ONE run.
The file: VT95r 27ea6640 (the file of the eight stills in hand), posed at the laugh by bar4s.py's own head (run in a dict). The lay is bar4s.py's
rule (a back-facing triangle is never nearest), laid at the px's middle and at its 64 cells' middles on each grid.
At an all-lining px middle: the rows' REST normals (the file's NORMAL; no shape target holds a normal) carried to the middle depth-true, turned by
the head's place in the room, made unit length; the paint (COLOR_0) carried the same way; the bulb at rest (0, 1.61, 0); the spread term
paint * cos / pi / d^2 and the straight term D * V * F * cos / d^2 (three's GGX sums: roughness 95 / 255, alpha its square, 0.04 at the front,
the cosines clamped at 0, the eye's cosine clamped at 0 as three does). S = luminance of spread + straight, linear light, the lamp taken white.
LEFT OUT, STATED: the lamp's cone and colour, the tone curve, the other lights, the shadow picture (the toothpick's nearest point to the line is
printed apart, from the FILE's toothpick, not the page's narrowed tip), the normal texture's 0.0039 lean, three's widening of the roughness where
the normal turns fast across a px.
Bars (BARS_px7.md): pale by the sum = S at 1.5 times or more the median of the corner's other all-lining px middles (if the median is 0, any S over 0).
(Q1) first grid: pale is (654, 362) alone. (Q2) the six NOT THERE grids: 0 pale each. (Q3) the turned grid: pale is (655, 362) alone."""
import sys, json, math, hashlib, numpy as np
EYE7 = np.array([0.0, 1.25, 0.898]); AIM7 = np.array([-0.859, 1.23, 0.0]); AIMT7 = np.array([-0.860745, 1.23, 0.001673]); BULB7 = np.array([0.0, 1.61, 0.0]); WL7 = np.array([0.2126, 0.7152, 0.0722]); T35_7 = math.tan(math.radians(35.0))
# label, angle, size factor, aim, turned (the corner one px to the right), the px that holds the first grid's (654, 362) (pale2.py's and pale3.py's places), what the still read
GRIDS7 = (("70 as it lies", 70.0, 1.0, AIM7, 0, [(654, 362)], "THERE"), ("69", 69.0, 1.0, AIM7, 0, [(654, 362)], "NOT THERE"), ("71", 71.0, 1.0, AIM7, 0, [(654, 362)], "NOT THERE"), ("68", 68.0, 1.0, AIM7, 0, [(655, 362)], "NOT THERE"),
          ("72", 72.0, 1.0, AIM7, 0, [(653, 362)], "NOT THERE"), ("70 at 1920 x 1080", 70.0, 1.5, AIM7, 0, [(981, 543)], "NOT THERE"), ("70 at 2560 x 1440", 70.0, 2.0, AIM7, 0, [(1308, 724), (1309, 724), (1308, 725), (1309, 725)], "NOT THERE"),
          ("70, the aim turned", 70.0, 1.0, AIMT7, 1, [(655, 362)], "THERE"))
CELLS7 = np.array([(0.5, 0.5)] + [((i + 0.5) / 8, (j + 0.5) / 8) for j in range(8) for i in range(8)])
def cam7(aim): f = aim - EYE7; f = f / np.linalg.norm(f); r = np.cross(f, [0.0, 1.0, 0.0]); r = r / np.linalg.norm(r); return f, r, np.cross(r, f)
def screen7(Pw, aim, fov, k):
    f, r, u = cam7(aim); v = Pw - EYE7; Z = v @ f; t = math.tan(math.radians(fov) / 2); return (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * k, (1 - v @ u / Z / t) / 2 * 720 * k, Z
def lay7(X, Y, Z, T, skinT, qx, qy):
    """the nearest front-facing triangle at each point (qx, qy) and its three depth-true weights; -1 where nothing lies (bar4s.py's rule)"""
    n = len(qx); zf = np.full(n, 1e9); tid = np.full(n, -1, np.int64); W = np.zeros((n, 3)); tx = X[T]; ty = Y[T]
    for ti in np.where((tx.max(1) >= qx.min()) & (tx.min(1) <= qx.max()) & (ty.max(1) >= qy.min()) & (ty.min(1) <= qy.max()))[0]:
        a, b, c = T[ti]; den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12 or den >= 0: continue
        la = ((Y[b] - Y[c]) * (qx - X[c]) + (X[c] - X[b]) * (qy - Y[c])) / den; lb = ((Y[c] - Y[a]) * (qx - X[c]) + (X[a] - X[c]) * (qy - Y[c])) / den; lc = 1 - la - lb
        with np.errstate(divide="ignore", invalid="ignore"): iz = la / Z[a] + lb / Z[b] + lc / Z[c]; z = 1.0 / iz
        ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z < zf) & (z > 0); zf[ok] = z[ok]; tid[ok] = ti; W[ok] = (np.stack([la / Z[a], lb / Z[b], lc / Z[c]], 1) / iz[:, None])[ok]
    return tid, W, zf
def light7(Pm, N, paint, rough=95 / 255):
    """three's direct sums for one white point light at the bulb: (spread rgb, straight scalar, cos to the lamp, cos to the eye), 1 / d^2 in both"""
    L = BULB7 - Pm; d = np.linalg.norm(L, axis=-1, keepdims=True); L = L / d; V = EYE7 - Pm; V = V / np.linalg.norm(V, axis=-1, keepdims=True); nl = (N * L).sum(-1); nv = (N * V).sum(-1); cl = np.clip(nl, 0, 1); cv = np.clip(nv, 0, 1)
    H = L + V; H = H / np.linalg.norm(H, axis=-1, keepdims=True); nh = np.clip((N * H).sum(-1), 0, 1); vh = np.clip((V * H).sum(-1), 0, 1); a = max(rough, 0.0525) ** 2; a2 = a * a
    Dg = a2 / (math.pi * (nh * nh * (a2 - 1) + 1) ** 2); vis = 0.5 / np.maximum(cl * np.sqrt(a2 + (1 - a2) * cv * cv) + cv * np.sqrt(a2 + (1 - a2) * cl * cl), 1e-6); F = 0.04 + 0.96 * (1 - vh) ** 5
    return paint * (cl / math.pi / d[..., 0] ** 2)[..., None], Dg * vis * F * cl / d[..., 0] ** 2, nl, nv
def corner7(fov, k, turned):
    """the px of a grid whose middles fall in the first grid's x 648..662, y 356..370 (one px to the right on the turned grid)"""
    t = math.tan(math.radians(fov) / 2); out = []
    for iy in range(int(340 * k), int(390 * k)):
        for ix in range(int(630 * k), int(690 * k)):
            x70 = ((ix + 0.5) / k - 640) * t / T35_7 + 640 - turned; y70 = ((iy + 0.5) / k - 360) * t / T35_7 + 360
            if 648 <= x70 < 663 and 356 <= y70 < 371: out.append((ix, iy))
    return out
def attr7(g, name):
    j = g["json"]; m = [q for q in j["meshes"] if q["name"] == "head"][0]["primitives"][0]; a = g["acc"](m["attributes"][name]); return a.astype(np.float64) / (255.0 if a.dtype == np.uint8 else 65535.0 if a.dtype == np.uint16 else 1.0)
def seg7(P0, P1, Q):
    """the least distance from the points Q to the line from P0 to P1"""
    d = P1 - P0; s = np.clip(((Q - P0) @ d) / (d @ d), 0, 1); return float(np.linalg.norm(Q - (P0 + s[:, None] * d), axis=1).min())
def main7():
    VT = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; CT = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"
    sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest(); assert sha(VT).startswith("27ea664055b077dc") and sha(CT).startswith("ad91a0d7e99d875f"), "not the two files"
    src = open("/dev/shm/mi/bar4/bar4s.py").read(); head = src[:src.index('print(f"==== {label}')]; n = {}; sys.argv = ["bar4s.py", "x", VT, f"{VH}/page_weights.laugh.rough.placed.json", f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(head, n)
    T, kind, Pw, skinT, g, d = n["T"], n["kind"], n["Pw"], n["skinT"], n["g"], n["d"]; Mw = np.array(d["world"], float).reshape(4, 4).T; R3 = Mw[:3, :3]
    N0 = attr7(g, "NORMAL"); C0 = attr7(g, "COLOR_0")[:, :3]; Nw = N0 @ R3.T; Nw = Nw / np.maximum(np.linalg.norm(Nw, axis=1, keepdims=True), 1e-12)
    pr = [q for q in g["json"]["meshes"] if q["name"] == "head"][0]["primitives"][0]; tk = sorted(set(k for t in pr.get("targets", []) for k in t))
    print(f"sum7.py: VT95r {sha(VT)[:8]}, the laugh's peak, seat 1's eye; {len(T)} triangles, {int((kind == 6).sum())} of the lining; the head's shape targets {len(pr.get('targets', []))}, holding {tk}; the head's place scales a length by {np.linalg.norm(R3, axis=0).round(6).tolist()}")
    tp = [q for q in g.values() if isinstance(q, dict) and "node" in q and "P" in q and g["json"]["meshes"][q["node"]["mesh"]]["name"] == "toothpick"][0]["P"]; Mt = np.array(d["toothpick"]["world"], float).reshape(4, 4).T; TP = tp @ Mt[:3, :3].T + Mt[:3, 3]; print(f"   the file's toothpick: {len(TP)} points; in the room from {TP.min(0).round(3).tolist()} to {TP.max(0).round(3).tolist()}")
    res = {}
    for lab, fov, k, aim, turned, own, still in GRIDS7:
        X, Y, Z = screen7(Pw, aim, fov, k); px = corner7(fov, k, turned); P = np.array(px, float); qx = (P[:, 0][:, None] + CELLS7[:, 0][None]).ravel(); qy = (P[:, 1][:, None] + CELLS7[:, 1][None]).ravel(); tid, W, zf = lay7(X, Y, Z, T, skinT, qx, qy)
        tid = tid.reshape(len(px), 65); W = W.reshape(len(px), 65, 3); lin = (tid >= 0).all(1) & (kind[np.where(tid >= 0, tid, 0)] == 6).all(1); ti = tid[lin, 0]; w = W[lin, 0]; rows = T[ti]
        if not lin.any(): res[lab] = []; print(f"== grid {lab}: the corner holds {len(px)} px, all lining 0"); continue
        Pm = (w[..., None] * Pw[rows]).sum(1); Nc = (w[..., None] * Nw[rows]).sum(1); ln = np.linalg.norm(Nc, axis=1); N = Nc / np.maximum(ln, 1e-12)[:, None]; paint = (w[..., None] * C0[rows]).sum(1); dif, spec, nl, nv = light7(Pm, N, paint)
        S = dif @ WL7 + spec; pxl = [px[i] for i in np.where(lin)[0]]; pale = []
        for i in range(len(S)):
            oth = np.delete(S, i); med = float(np.median(oth)) if len(oth) else 0.0
            if (S[i] > 0 and med == 0) or (med > 0 and S[i] >= 1.5 * med): pale.append(i)
        res[lab] = [pxl[i] for i in pale]; med = float(np.median(S)) if len(S) else float("nan")
        print(f"== grid {lab} ({fov:g} degrees, {int(1280 * k)} x {int(720 * k)}; the still read {still}): the corner holds {len(px)} px, all lining {len(S)}; S: median {med:.5f}, least {S.min():.5f}, greatest {S.max():.5f}; the carried normal's length: least {ln.min():.4f}, median {np.median(ln):.4f}; cos to the lamp {nl.min():+.3f} to {nl.max():+.3f}; cos to the eye {nv.min():+.3f} to {nv.max():+.3f}")
        print(f"   pale by the sum: {len(pale)}" + (": " + ", ".join(f"{pxl[i]} {S[i] / med if med > 0 else float('inf'):.2f} times" for i in pale[:14]) + (" ..." if len(pale) > 14 else "") if pale else ""))
        for q in own:
            if q in pxl:
                i = pxl.index(q); dd = seg7(Pm[i], BULB7, TP) * 1000
                print(f"   the px {q}: triangle {int(ti[i])} rows {rows[i].tolist()}, weights {w[i].round(3).tolist()}; S {S[i]:.5f} ({S[i] / med if med > 0 else float('nan'):.2f} times the median); spread {float(dif[i] @ WL7):.5f}, straight {float(spec[i]):.5f}; the carried normal's length {ln[i]:.4f}; cos to the lamp {nl[i]:+.4f}, to the eye {nv[i]:+.4f}; paint {paint[i].round(4).tolist()}; {np.linalg.norm(BULB7 - Pm[i]):.3f} m from the bulb; the line to the bulb passes {dd:.1f} mm from the file's toothpick at the nearest")
            else: print(f"   the px {q}: not all lining by the lay on this grid")
        if lab == "70 as it lies":
            for q in [(x, y) for y in (361, 362, 363) for x in (653, 654, 655)]:
                if q in pxl: i = pxl.index(q); print(f"      {q}: triangle {int(ti[i])}, S {S[i]:.5f}, spread {float(dif[i] @ WL7):.5f}, straight {float(spec[i]):.5f}, length {ln[i]:.4f}, cos lamp {nl[i]:+.4f}, cos eye {nv[i]:+.4f}")
                else: print(f"      {q}: not all lining")
            tr = sorted(set(int(q) for q in ti)); rr = sorted(set(int(q) for q in T[tr].ravel())); fn = np.cross(Pw[T[tr]][:, 1] - Pw[T[tr]][:, 0], Pw[T[tr]][:, 2] - Pw[T[tr]][:, 0]); fn = fn / np.linalg.norm(fn, axis=1, keepdims=True)
            print(f"   the corner's all-lining px lie on triangles {tr}; triangle 10215's rest normals in the room: " + "; ".join(f"row {int(q)} {Nw[q].round(3).tolist()}" for q in T[10215]) + f"; its own facing at the laugh {(np.cross(Pw[T[10215]][1] - Pw[T[10215]][0], Pw[T[10215]][2] - Pw[T[10215]][0]) / np.linalg.norm(np.cross(Pw[T[10215]][1] - Pw[T[10215]][0], Pw[T[10215]][2] - Pw[T[10215]][0]))).round(3).tolist()}; to the bulb from it {((BULB7 - Pw[T[10215]].mean(0)) / np.linalg.norm(BULB7 - Pw[T[10215]].mean(0))).round(3).tolist()}; to the eye {((EYE7 - Pw[T[10215]].mean(0)) / np.linalg.norm(EYE7 - Pw[T[10215]].mean(0))).round(3).tolist()}; the lay calls it front-facing, and its facing times the way to the eye is {float(np.cross(Pw[T[10215]][1] - Pw[T[10215]][0], Pw[T[10215]][2] - Pw[T[10215]][0]) @ (EYE7 - Pw[T[10215]].mean(0))):+.3e} (over 0: the winding's facing is toward the eye)")
    gc = n["M"].load(CT); hc = [q for q in gc["json"]["meshes"] if q["name"] == "head"][0]["primitives"][0]["attributes"]; Pc = gc["acc"](hc["POSITION"]).astype(float); Ncc = gc["acc"](hc["NORMAL"]).astype(float); Pv = g["acc"](pr["attributes"]["POSITION"]).astype(float)
    dp = np.where(np.abs(Pc - Pv).max(1) > 0)[0]; dn = np.where(np.abs(Ncc - N0).max(1) > 0)[0]; print(f"2. the carried rough {sha(CT)[:8]} against VT95r, the head's {len(Pv)} rows: POSITION differs on {len(dp)} rows {dp[:8].tolist()}; NORMAL differs on {len(dn)} rows {dn[:8].tolist()}")
    Lt = np.where(kind == 6)[0]; fn = np.cross(Pw[T[Lt]][:, 1] - Pw[T[Lt]][:, 0], Pw[T[Lt]][:, 2] - Pw[T[Lt]][:, 0]); fn = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-15); cs = (Nw[T[Lt]] * fn[:, None, :]).sum(-1)
    P0w = Pv @ R3.T; f0 = np.cross(P0w[T[Lt]][:, 1] - P0w[T[Lt]][:, 0], P0w[T[Lt]][:, 2] - P0w[T[Lt]][:, 0]); f0 = f0 / np.maximum(np.linalg.norm(f0, axis=1, keepdims=True), 1e-15); c0 = (Nw[T[Lt]] * f0[:, None, :]).sum(-1)
    print(f"3. the {len(Lt)} lining triangles' {cs.size} corners: the rest normal stands over 90 degrees from the triangle's own facing (rows wound as the file has them) on {int((cs < 0).sum())} corners at the laugh ({int((cs < 0).any(1).sum())} triangles; all three on {int((cs < 0).all(1).sum())}), on {int((c0 < 0).sum())} corners at rest; triangle 10215's three cosines at the laugh {cs[list(Lt).index(10215)].round(3).tolist()}, at rest {c0[list(Lt).index(10215)].round(3).tolist()}")
    q1 = res["70 as it lies"] == [(654, 362)]; q2 = [len(res[l]) for l in ("69", "71", "68", "72", "70 at 1920 x 1080", "70 at 2560 x 1440")]; q3 = res["70, the aim turned"] == [(655, 362)]
    print(f"sum7.py: (Q1) the first grid, pale by the sum is (654, 362) alone: {len(res['70 as it lies'])} pale: {'MET' if q1 else 'NOT MET'}")
    print(f"sum7.py: (Q2) the six NOT THERE grids, 0 pale each: {q2}: {'MET' if not any(q2) else 'NOT MET'}")
    print(f"sum7.py: (Q3) the turned grid, pale by the sum is (655, 362) alone: {len(res['70, the aim turned'])} pale: {'MET' if q3 else 'NOT MET'}")
    print(f"sum7.py: {'all three MET: the files numbers give the px' if q1 and not any(q2) and q3 else 'NOT all MET: the read gives no form; the cause stays UNKNOWN by name'}")
if __name__ == "__main__": main7()
