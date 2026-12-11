#!/usr/bin/env python3
# face_b6554.py (B6554 (3)): by sum, no draw, for the forecast of the second trace draw of c3. At the instant of the first trace draw (the page's own
# printed weights and matrixWorld, pushed at ba2de7b9e) and the MADE eye (setCamera's arguments; made, not read):
#  1. triangles 1535, 3985, 1559: front or back toward the eye (three's rule: counter-clockwise is the front).
#  2. along the eye's line through each px's middle: every face of the head's draws (head, eyeballs, toothpick) the line meets, in order, in mm.
#  3. the same over 64 x 64 cells of each px: the first face of any side, the first FRONT face, and how far behind it lining and lower teeth lie.
# Reads files; lays nothing; writes nothing but its print.
import json, struct, math, numpy as np
S = "/dev/shm/mi/b6537"; GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080; PXS = [(497, 527, "lining"), (528, 556, "lower teeth")]
PN = {-2: "seam", 0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
rec = json.load(open(f"{S}/draw/print.json")); pr = json.load(open(f"{S}/draw/probe.json"))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a: sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0)); out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
V = []; TR = []; KIND = []; TID = []; off = 0
for d in pr["draws"]:
    if d["name"].startswith("b6537_"): continue
    m = [x for x in j["meshes"] if x.get("name") == d["name"]][0]; p = m["primitives"][0]; R0 = acc(p["attributes"]["POSITION"], 3).astype(float); T = acc(p["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
    assert len(R0) == d["points"], (d["name"], len(R0), d["points"]); M = np.array(d["matrixWorld"], float).reshape(4, 4).T
    if d["name"] == "head":
        names = m["extras"]["targetNames"]; used = 0
        for k, tg in enumerate(p["targets"]):
            w = float(d["weights"].get(names[k], 0.0))
            if w != 0: R0 = R0 + acc(tg["POSITION"], 3).astype(float) * w; used += 1
        part = np.rint(acc(p["attributes"]["_PART"], 1).ravel()).astype(int); tp = np.where((part[T[:, 0]] == part[T[:, 1]]) & (part[T[:, 1]] == part[T[:, 2]]), part[T[:, 0]], -2); kinds = [PN[int(k)] for k in tp]; detM = np.linalg.det(M[:3, :3])
    else: kinds = [d["name"]] * len(T)
    V.append(R0 @ M[:3, :3].T + M[:3, 3]); TR.append(T + off); KIND += kinds; TID += [f"{'' if d['name'] == 'head' else d['name'] + ' '}{i}" for i in range(len(T))]; off += len(R0)
    print(f"face_b6554.py | draw {d['name']}: {len(R0):,} rows, {len(T):,} triangles" + (f", {used} shapes with a weight, the determinant of its matrixWorld {detM:+.6f}" if d["name"] == "head" else ""))
V = np.vstack(V); TR = np.vstack(TR); KIND = np.array(KIND); TID = np.array(TID); A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]; N = np.cross(B - A, C - A)
eye = np.array(rec["cells"][0]["eye"], float); aim = np.array(rec["setup"]["aim"], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
vv = V - eye; Z = vv @ f; X = (vv @ r / Z / t + 1) / 2 * W; Y = (1 - vv @ u / Z / t) / 2 * W
print(f"the eye {eye.tolist()}, the aim {aim.tolist()}, 70 degrees, MADE from setCamera's arguments (not read from the page)")
# ---- 1. the three triangles
for ti in (1535, 3985, 1559):
    cen = (A[ti] + B[ti] + C[ti]) / 3; to = eye - cen; ang = math.degrees(math.acos(N[ti] @ to / np.linalg.norm(N[ti]) / np.linalg.norm(to)))
    sa = 0.5 * ((X[TR[ti, 1]] - X[TR[ti, 0]]) * (Y[TR[ti, 2]] - Y[TR[ti, 0]]) - (X[TR[ti, 2]] - X[TR[ti, 0]]) * (Y[TR[ti, 1]] - Y[TR[ti, 0]]))
    print(f"1. triangle {ti} ({KIND[ti]}): its normal stands {ang:.2f} degrees off the line to the eye -> its {'FRONT' if ang < 90 else 'BACK'} is toward the eye; its area in the still {abs(sa):.2f} px2, signed {sa:+.2f} (y down: minus is counter-clockwise as seen, the front); {np.linalg.norm(to) * 1000:.1f} mm from the eye; its corners in px {[(round(float(X[i]), 2), round(float(Y[i]), 2)) for i in TR[ti]]}")
# ---- 2, 3. the eye's line
def hits(dirs, cand):
    # Moller-Trumbore, every side; dirs (n, 3) unit, cand triangle ids -> list of (n, len(cand)) distance or nan
    a = A[cand]; e1 = B[cand] - a; e2 = C[cand] - a; out = np.full((len(dirs), len(cand)), np.nan)
    for k, dv in enumerate(dirs):
        h = np.cross(dv, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1.0 / np.where(ok, det, 1), 0); s = eye - a; uu = (s * h).sum(1) * inv; q = np.cross(s, e1); vq = (q @ dv) * inv; tt = (e2 * q).sum(1) * inv
        good = ok & (uu >= 0) & (vq >= 0) & (uu + vq <= 1) & (tt > 0.05); out[k, good] = tt[good]
    return out
def ray(px, py): dv = f + (2 * px / W - 1) * t * r + (1 - 2 * py / W) * t * u; return dv / np.linalg.norm(dv)
tx = X[TR]; ty = Y[TR]
for (x, y, pn) in PXS:
    cand = np.where((tx.max(1) >= x - 1) & (tx.min(1) <= x + 2) & (ty.max(1) >= y - 1) & (ty.min(1) <= y + 2) & (Z[TR].min(1) > 0.05))[0]
    d0 = ray(x + 0.5, y + 0.5); h = hits(d0[None], cand)[0]; order = np.argsort(h); order = order[~np.isnan(h[order])]; first = h[order[0]]
    print(f"2. c3 ({x}, {y}), the count's {pn}: along the eye's line through the px's middle, {len(order)} faces met (of {len(cand)} near it), nearest first:")
    for o in order:
        ti = cand[o]; front = (N[ti] @ d0) < 0
        print(f"      {h[o] * 1000:9.3f} mm from the eye, {(h[o] - first) * 1000:8.3f} mm behind the first: {KIND[ti]}, triangle {TID[ti]}, its {'FRONT' if front else 'BACK'} toward the eye")
    g = (np.arange(64) + 0.5) / 64; dirs = np.array([ray(x + gx, y + gy) for gy in g for gx in g]); H = hits(dirs, cand); fr = (N[cand] @ dirs.T).T < 0
    anyk = {}; frk = {}; gaps = {"lining": [], "lower teeth": [], "seam": []}; backfirst = 0; none = 0
    for k in range(len(dirs)):
        hk = H[k]; idx = np.where(~np.isnan(hk))[0]
        if not len(idx): none += 1; continue
        i0 = idx[np.argmin(hk[idx])]; key = f"{KIND[cand[i0]]} {'front' if fr[k, i0] else 'BACK'}"; anyk[key] = anyk.get(key, 0) + 1; backfirst += (not fr[k, i0])
        fi = idx[fr[k, idx]]
        if len(fi):
            i1 = fi[np.argmin(hk[fi])]; frk[KIND[cand[i1]]] = frk.get(KIND[cand[i1]], 0) + 1
            for nm in gaps:
                gi = fi[KIND[cand[fi]] == nm]
                if len(gi): gaps[nm].append((hk[gi].min() - hk[i1]) * 1000)
    print(f"3. c3 ({x}, {y}), 64 x 64 lines through the px: the first face of ANY side {anyk}; lines whose first face shows its back {backfirst}; lines meeting nothing {none}; the first FRONT face {frk}")
    for nm, gl in gaps.items():
        print(f"      {nm} with its front toward the eye, behind the first front face: on {len(gl)} of 4,096 lines" + (f", {min(gl):.2f} to {max(gl):.2f} mm behind (middle {float(np.median(gl)):.2f})" if gl else ""))
