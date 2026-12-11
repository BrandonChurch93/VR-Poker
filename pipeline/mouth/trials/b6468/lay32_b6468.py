#!/usr/bin/env python3
"""lay32_b6468.py (WORDS_b6468.md pushed first, 8d2cc6414). B6468 (4): the lay of the 5 px again, by sum, in the page's 32-bit width,
corners snapped to 1/256 px, whole-number edge sums with one tie rule, each triangle's facing. No draw; opens the stills of b6374 as the lay did, read only."""
import sys, os, json, math, struct, time, numpy as np
from PIL import Image
t0 = time.time()
src = open("/dev/shm/mi/b6428/apart_b6428.py").read(); src = src[:src.index("sc = [(score(")].replace('O = "/dev/shm/mi/b6428"', 'O = "/dev/shm/mi/b6468"')
exec(src)  # the lay of B6428: P (posed, 64-bit), T, part, tp, placed, project, stills, rec, PN, W, aim, mid, fw, wts, GLB
f4 = np.float32; rho = math.radians(0.25)
# --- the pose again, as the page's shader sums it, in 32-bit: rest + sum of weight * shape row, in the file's order
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8
CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc3(i):
    a = j["accessors"][i]; assert a["componentType"] == 5126 and a["type"] == "VEC3"; n = a["count"]
    out = view(a["bufferView"], "<f4", n * 3, a.get("byteOffset", 0)).reshape(-1, 3).copy() if "bufferView" in a else np.zeros((n, 3), f4)
    if "sparse" in a:
        s = a["sparse"]; ix = view(s["indices"]["bufferView"], CT[s["indices"]["componentType"]], s["count"], s["indices"].get("byteOffset", 0)); out[ix] = view(s["values"]["bufferView"], "<f4", s["count"] * 3, s["values"].get("byteOffset", 0)).reshape(-1, 3)
    return out
hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; pr = hm["primitives"][0]; names = hm["extras"]["targetNames"]; R0 = acc3(pr["attributes"]["POSITION"])
P32 = R0.copy(); used = 0
for k, tg in enumerate(pr["targets"]):
    w = f4(wts.get(names[k], 0.0))
    if w != 0: P32 = (P32 + acc3(tg["POSITION"]) * w).astype(f4); used += 1
dP = np.abs(P32.astype(float) - P).max(1)
print(f"lay32_b6468.py | head {GLB}; rows {len(R0):,}; triangles {len(T):,}; shapes {len(names)}, with a weight {used} of the print's {len(wts)}")
print(f"the pose summed again in 32-bit against the lay's 64-bit pose: the greatest difference of a row {dP.max() * 1000:.6f} mm; rows over 0.001 mm: {int((dP > 1e-6).sum())}")
own = dP.max() < 1e-5
if not own: P32 = P.astype(f4); print("   OVER 0.01 mm: my own sum is not the lay's pose; I take the lay's pose cut to 32-bit instead and say so")
# --- the head's place, the eye and the lens as three matrices built in 64-bit and cut to 32-bit, as the page hands them to the shader
z = fw; yv = np.array([0, 1.0, 0]) - z[1] * z; yv /= np.linalg.norm(yv); xv = np.cross(yv, z); yv = math.cos(rho) * yv + math.sin(rho) * xv; xv = np.cross(yv, z); R = np.stack([xv, yv, z], 1)
M = np.eye(4); M[:3, :3] = R; M[:3, 3] = aim - R @ mid; Pw64 = placed(rho)
NEAR, FAR = 0.05, 60.0
def mats(eye, fov):
    f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    V = np.eye(4); V[0, :3] = r; V[1, :3] = u; V[2, :3] = -f; V[:3, 3] = -V[:3, :3] @ eye; t = math.tan(math.radians(fov) / 2)
    Pm = np.zeros((4, 4)); Pm[0, 0] = 1 / t; Pm[1, 1] = 1 / t; Pm[2, 2] = -(FAR + NEAR) / (FAR - NEAR); Pm[2, 3] = -2 * FAR * NEAR / (FAR - NEAR); Pm[3, 2] = -1
    return (V @ M).astype(f4), Pm.astype(f4)
def page32(eye, fov):
    MV, Pm = mats(eye, fov); h = np.concatenate([P32, np.ones((len(P32), 1), f4)], 1).astype(f4); mv = (h @ MV.T).astype(f4); cl = (mv @ Pm.T).astype(f4)
    ndc = (cl[:, :3] / cl[:, 3:4]).astype(f4); X = ((ndc[:, 0] + f4(1)) * f4(0.5) * f4(W)).astype(f4); Y = ((f4(1) - ndc[:, 1]) * f4(0.5) * f4(W)).astype(f4)
    return X, Y, cl[:, 3].astype(float), np.rint(X.astype(float) * 256).astype(np.int64), np.rint(Y.astype(float) * 256).astype(np.int64)
def lattice(XI, YI, Zv, x, y):
    """every point (x + i/256, y + k/256), i, k in 0..255: the nearest front-facing triangle that holds it; whole-number edge sums; a point on an edge goes to one side by the edge's direction (any such rule is watertight between triangles that share the corner numbers)"""
    sx = (x * 256 + np.arange(256))[None, :]; sy = (y * 256 + np.arange(256))[:, None]; best = np.full((256, 256), np.inf); second = np.full((256, 256), np.inf); tid = np.full((256, 256), -1, np.int64); tid2 = np.full((256, 256), -1, np.int64); cand = []
    tx, ty = XI[T], YI[T]
    for ti in np.where((tx.max(1) >= x * 256) & (tx.min(1) <= x * 256 + 255) & (ty.max(1) >= y * 256) & (ty.min(1) <= y * 256 + 255) & (Zv[T].min(1) > 0.05))[0]:
        a, b_, c = T[ti]; den = (YI[b_] - YI[c]) * (XI[a] - XI[c]) + (XI[c] - XI[b_]) * (YI[a] - YI[c]); cand.append((int(ti), int(den)))
        if den >= 0: continue  # looks away or has no area: not drawn (the head's material is one-sided)
        ins = np.ones((256, 256), bool); E = []
        for p, q in ((b_, c), (c, a), (a, b_)):
            dx, dy = int(XI[q] - XI[p]), int(YI[q] - YI[p]); e = dx * (sy - YI[p]) - dy * (sx - XI[p])  # with den < 0 the inside is e <= 0 ... sign fixed below
            E.append(e); tie = (dy > 0) or (dy == 0 and dx < 0); ins &= (e < 0) | ((e == 0) & tie)
        if not ins.any(): continue
        la = E[0] / den * -1.0 if False else E[0].astype(float); lb = E[1].astype(float); lc = E[2].astype(float); s = la + lb + lc; s = np.where(s == 0, 1, s); la, lb, lc = la / s, lb / s, lc / s
        zz = 1.0 / (la / Zv[a] + lb / Zv[b_] + lc / Zv[c]); zz = np.where(ins, zz, np.inf)
        nb = zz < best; second = np.where(nb, best, np.minimum(second, zz)); tid2 = np.where(nb, tid, np.where((zz < second + 0) & ~nb & (zz == np.minimum(second, zz)) & ins, ti, tid2)); tid = np.where(nb, ti, tid); best = np.where(nb, zz, best)
    return tid, best, tid2, second, cand
MS = [(6, 2), (14, 6), (2, 10), (10, 14)]  # the usual 4-point pattern in sixteenths of a px (STATED: the driver's own points are not read)
PX = [("c2_seat_r20", 504, 545, 5), ("c3_seat_l20", 497, 527, 5), ("c3_seat_l20", 502, 562, 5), ("c3_seat_l20", 528, 556, 2), ("c4_draws_seat", 540, 566, 2)]
found = 0; flips_all = 0; cache = {}
for key, x, y, p in PX:
    c = stills[key][0]; eye = np.array(c["eye"], float); fov = c["fovDegrees"]
    if key not in cache:
        X64, Y64, Z64 = project(Pw64, eye, fov); X, Y, Zv, XI, YI = page32(eye, fov); mv = np.hypot(XI / 256 - X64, YI / 256 - Y64)
        cache[key] = (X64, Y64, Z64, X, Y, Zv, XI, YI); box = (X64 > 470) & (X64 < 610) & (Y64 > 505) & (Y64 < 585)
        print(f"\n#### {key}: eye {eye.tolist()}, fov {fov}; corners, 32-bit snapped against the 64-bit lay: the greatest move over the rows in the mouth's box {mv[box].max():.5f} px, the mean {mv[box].mean():.5f} px; depth 32-bit against 64-bit: {np.abs(Zv - Z64)[box].max() * 1000:.5f} mm")
    X64, Y64, Z64, X, Y, Zv, XI, YI = cache[key]
    tid, best, tid2, second, cand = lattice(XI, YI, Zv, x, y)
    XI64 = np.rint(X64 * 65536).astype(np.int64); YI64 = np.rint(Y64 * 65536).astype(np.int64)  # the 64-bit lay on the same points, corners kept to 1/65536 px, points scaled alike
    kinds = np.where(tid >= 0, tp[np.maximum(tid, 0)], -1); ks, ns = np.unique(kinds, return_counts=True)
    front = [(t, d) for t, d in cand if d < 0]; flips = []
    for t, d in cand:
        a, b_, c_ = T[t]; d64 = (Y64[b_] - Y64[c_]) * (X64[a] - X64[c_]) + (X64[c_] - X64[b_]) * (Y64[a] - Y64[c_])
        if (d64 < 0) != (d < 0): flips.append((t, PN[int(tp[t])], float(d64), d))
    flips_all += len(flips)
    print(f"==== {key} ({x}, {y}) the stills' {PN[p]} | triangles whose box touches the px: {len(cand)} (facing the eye {len(front)}, looking away or with no area {len(cand) - len(front)}); facing changed between 64-bit and 32-bit snapped: {len(flips)} {flips[:4]}")
    print(f"   the 65,536 points of the px, nearest facing triangle in 32-bit snapped: " + ", ".join(f"{PN[int(k)]} {int(n)}" for k, n in sorted(zip(ks, ns), key=lambda q: -q[1])))
    bad = (kinds != 0); found += int(bad.sum())
    if bad.any():
        iy, ix = np.where(bad); print(f"   POINTS NOT SKIN: {int(bad.sum())}; the first at ({x + ix[0] / 256:.5f}, {y + iy[0] / 256:.5f}) {PN[int(kinds[iy[0], ix[0]])]} triangle {int(tid[iy[0], ix[0]])}; by kind " + ", ".join(f"{PN[int(k)]} {int(n)}" for k, n in zip(*np.unique(kinds[bad], return_counts=True))))
    print(f"   at the usual 4 points: " + ", ".join(f"({i}/16, {k}/16) {PN[int(kinds[k * 16, i * 16])]} tri {int(tid[k * 16, i * 16])}" for i, k in MS))
    by = {}
    for t in np.unique(tid[tid >= 0]): by[int(t)] = (PN[int(tp[t])], int((tid == t).sum()), [int(part[r]) for r in T[t]])
    print(f"   covering triangles (kind, points, the three rows' parts): {by}")
    # mended 1:56 PM: the first run had the sign turned, so 'behind' found nothing; apart.out of B6428 showed it
    # what lies behind: at each point the nearest triangle of the stills' part among those facing the eye, and how far behind the cover
    zp = np.full((256, 256), np.inf); sx = (x * 256 + np.arange(256))[None, :]; sy = (y * 256 + np.arange(256))[:, None]; zp_any = np.full((256, 256), np.inf)
    for t, d in cand:
        if tp[t] != p: continue
        a, b_, c_ = T[t]; E = []; ins = np.ones((256, 256), bool); sg = -1 if d < 0 else 1
        if d == 0: continue
        for q0, q1 in ((b_, c_), (c_, a), (a, b_)):
            dx, dy = int(XI[q1] - XI[q0]), int(YI[q1] - YI[q0]); e = (dx * (sy - YI[q0]) - dy * (sx - XI[q0])) * sg; E.append(e.astype(float)); ins &= e >= 0
        if not ins.any(): continue
        s = E[0] + E[1] + E[2]; s = np.where(s == 0, 1, s); zz = np.where(ins, 1.0 / (E[0] / s / Zv[a] + E[1] / s / Zv[b_] + E[2] / s / Zv[c_]), np.inf)
        zp_any = np.minimum(zp_any, zz)
        if d < 0: zp = np.minimum(zp, zz)
    for nm, zq in (("facing the eye", zp), ("of either facing", zp_any)):
        has = np.isfinite(zq) & np.isfinite(best)
        print(f"   the stills' {PN[p]} behind the cover, {nm}: under {int(has.sum())} of 65,536 points" + (f"; behind the cover by {((zq - best)[has].min()) * 1000:.3f} to {((zq - best)[has].max()) * 1000:.3f} mm" if has.any() else ""))
print(f"\nSUM: points of the 5 px where the nearest facing triangle in 32-bit snapped is not skin: {found}; triangles whose facing changed: {flips_all}; my own 32-bit pose used: {own}; near {NEAR} m and far {FAR} m are mine (STATED; they do not move a corner)")
print(f"seconds {time.time() - t0:.1f}")
