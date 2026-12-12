#!/usr/bin/env python3
# wread_b6907.py (B6907 (1)): the reader of b6889 widened from the lay to the GLB's other meshes, each by the name the scene carries.
# By sum; no page, no draw. Pushed before it runs. Words and forecast: WORDS_b6907.md, step 2.
# The lay: px5_b6832.py's own lines taken by content; cover and skin_at: grid_b6873.py's own lines taken by content (as dread_b6889.py takes them).
# A thing's place at frame 46 is its matrixWorld of the probe (b6537). Its place at frame 20 is held by no file. STATED rule: carried rigid with
# the head: matrix = head(20) x inverse head(46) x thing(46). The page's other drawn things (body, hands, table, chair, room) are in no file.
# The row rule and the sample places are dread_b6889.py's way 1: the window's row is H - 1 - the still's row; a sample's height mirrored.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); P5 = os.path.join(here, "..", "b6832", "px5_b6832.py"); SRC = open(P5, encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
G7 = os.path.join(here, "..", "b6873", "grid_b6873.py"); GSRC = open(G7, encoding="utf-8").read()
assert GSRC.count("area2 = lambda q:") == 1 and GSRC.count("def nearA(mmv, t):") == 1
g0 = GSRC.index("area2 = lambda q:"); g1 = GSRC.index("def nearA(mmv, t):"); assert 0 < g0 < g1
exec(GSRC[g0:g1], globals())
np.seterr(all="ignore")
def say(s): print("wread_b6907.py | " + s)
sha = lambda x: hashlib.sha256(x).hexdigest()[:16]; hf = lambda ok: "HELD" if ok else "FELL"
PRINT = os.path.join(here, "..", "b6889", "out", "print.json"); RAW = open(PRINT, "rb").read(); DOC = json.loads(RAW); CELL = DOC["w6"][0]; O = CELL["depthRead"]["out"]
say(f"the print: b6889/out/print.json (sha {sha(RAW)}); the lay: px5_b6832.py (sha {sha(SRC.encode())}); cover and skin_at: grid_b6873.py (sha {sha(GSRC.encode())})")
# ---- the things ----
HEAD46 = M46.copy(); REL20 = M20 @ np.linalg.inv(HEAD46); THINGS = []
for mesh in j["meshes"]:
    nm = mesh.get("name")
    if nm == "head": continue
    pp = mesh["primitives"]; assert len(pp) == 1; P0 = acc(pp[0]["attributes"]["POSITION"], 3).astype(float); T = acc(pp[0]["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
    dr = [x for x in pr["draws"] if x["name"] == nm]; assert len(dr) == 1 and dr[0]["points"] == len(P0); Mt = np.array(dr[0]["matrixWorld"], float).reshape(4, 4).T
    THINGS.append((nm, P0, T, Mt))
    say(f"the thing {nm!r}: points {len(P0)}, triangles {len(T)}; in the probe (frame 46): under {dr[0].get('under')!r}, visible {dr[0].get('visible')}, bones {dr[0].get('bones')}, shapes {dr[0].get('shapes')}, "
        f"targets in the GLB {len(pp[0].get('targets', []))}; its matrix's determinant {float(np.linalg.det(Mt[:3, :3])):.6f}")
say(f"things read: {len(THINGS)}: " + ", ".join(t[0] for t in THINGS) + "; STATED: at frame 20 each is carried rigid with the head; at frame 46 each is as the probe holds it")
def laid(th, fr):
    nm, P0, T, Mt = th; Mx = Mt if fr == 46 else REL20 @ Mt; V = P0 @ Mx[:3, :3].T + Mx[:3, 3]; return V[T[:, 0]], V[T[:, 1]], V[T[:, 2]], (1.0 if np.linalg.det(Mx[:3, :3]) > 0 else -1.0)
def thing_at(eye, f, r, u, L, PX, PY, PP):
    a, b_, c, sg = L; qa, za = proj(eye, f, r, u, a); qb, zb = proj(eye, f, r, u, b_); qc, zc = proj(eye, f, r, u, c)
    Q = np.stack([qa, qb, qc], 1); Z = np.stack([za, zb, zc], 1); lo = Q.min(1); hi = Q.max(1); Fc = ((np.cross(b_ - a, c - a) * (eye - a)).sum(1) * sg) > 0
    keep = np.where((Z.min(1) > NEAR) & (hi[:, 0] >= PX - 1) & (lo[:, 0] <= PX + 2) & (hi[:, 1] >= PY - 1) & (lo[:, 1] <= PY + 2))[0]
    ok = Z.min(1) > NEAR; box = [float(lo[ok, 0].min()), float(hi[ok, 0].max()), float(lo[ok, 1].min()), float(hi[ok, 1].max()), float(Z[ok].min()), float(Z[ok].max())] if ok.any() else None
    if not len(keep): return keep, np.zeros((len(PP), 0), bool), np.zeros((len(PP), 0)), Q, Fc, box
    ins, dep = cover(Q[keep], Z[keep], PP); return keep, ins, dep, Q, Fc, box
# ---- frame 20, c1 ----
ent = [e for e in PXS if e[5] == 20]; assert len(ent) == 1; cell, PX0, PY0, tri0, pc0, fr0 = ent[0]; assert [PX0, PY0] == list(CELL["px"][0]) and cell == CELL["cell"]
setlay(20); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
PRJ = O["cameraProjection"]; HH = O["pages"]["size"][1]; met = lambda dd: PRJ[14] / (2 * dd - 1 + PRJ[10]); DP = O["depth"]; PXL = DP["px"]; BS = DP["bySample"]; assert len(PXL) == 18 and len(BS) == 4
L20 = [(t[0], laid(t, 20)) for t in THINGS]
for nm, L in L20:
    keep, ins, dep, Q, Fc, box = thing_at(eye, f, r, u, L, PX0, PY0, np.array([[PX0 + .5, PY0 + .5]]))
    say(f"frame 20, {cell}: the thing {nm!r} lies in px x {box[0]:.2f} to {box[1]:.2f}, y {box[2]:.2f} to {box[3]:.2f}, {box[4]:.6f} to {box[5]:.6f} m before the eye; faces whose box comes within 1 px of the px ({PX0}, {PY0}): {len(keep)}")
near_eye = {nm: len(thing_at(eye, f, r, u, L, PX0, PY0, np.array([[PX0 + .5, PY0 + .5]]))[0]) for nm, L in L20}
tot = {nm: {"cov1": 0, "cov": 0, "plane1": 0} for nm, _ in L20}; skin1 = 0; ns = 0; at4 = {}; cov123 = 0
for n in range(9):
    xw, yw = PXL[n]; X = int(xw); Y = int(HH - 1 - yw); PP = np.array([[X + s["x"], Y + (1 - s["yUp"])] for s in BS], float); ZS, _ = skin_at(eye, f, r, u, F, X, Y, PP); st = np.array([met(s["hi"][n]) for s in BS])
    mid = (X, Y) == (PX0, PY0); ns += len(BS); skin1 += int((np.abs(ZS - st) * 1000 <= 1).sum())
    if mid:
        TAB = (ZS[None, :] - st[:, None]) * 1000
        say(f"the px ({X}, {Y}): the lay's skin at place j less the stored depth of sample i, mm (rows i = 1 to 4, columns j = 1 to 4): " + "; ".join("[" + ", ".join(f"{TAB[i_, j_]:+.2f}" for j_ in range(4)) + "]" for i_ in range(4)))
    for nm, L in L20:
        keep, ins, dep, Q, Fc, box = thing_at(eye, f, r, u, L, X, Y, PP)
        for k_ in range(len(BS)):
            cov = sorted((float(dep[k_, i_]), int(keep[i_])) for i_ in range(len(keep)) if ins[k_, i_] and np.isfinite(dep[k_, i_]))
            c1 = [v for v in cov if abs(v[0] - st[k_]) * 1000 <= 1]
            pl = sorted((float(segd(PP[k_:k_ + 1], Q[keep[i_]], Q[keep[i_]][[1, 2, 0]]).min()) if not ins[k_, i_] else 0.0, int(keep[i_]), abs(float(dep[k_, i_]) - st[k_]) * 1000) for i_ in range(len(keep)) if np.isfinite(dep[k_, i_]) and abs(float(dep[k_, i_]) - st[k_]) * 1000 <= 1)
            if not mid: tot[nm]["cov"] += 1 if cov else 0; tot[nm]["cov1"] += 1 if c1 else 0; tot[nm]["plane1"] += 1 if pl else 0
            if mid:
                at4[(nm, k_)] = (len(cov), len(c1), len(pl))
                say(f"  the px ({X}, {Y}), sample {k_ + 1} at ({BS[k_]['x']:.3f}, {1 - BS[k_]['yUp']:.3f}), stored {st[k_]:.6f} m, the lay's skin {ZS[k_]:.6f} m; the thing {nm!r}: faces covering the place {len(cov)}"
                    + (": " + "; ".join(f"{t_}{'' if Fc[t_] else ' (turned away)'} {z_:.6f} m ({(z_ - st[k_]) * 1000:+.2f} mm from the stored, {(ZS[k_] - z_) * 1000:+.2f} mm before the skin)" for z_, t_ in cov[:6]) if cov else "")
                    + f"; covering faces within 1 mm of the stored: {len(c1)}; faces within 1 px whose plane holds the stored within 1 mm: {len(pl)}"
                    + (": " + "; ".join(f"{t_} {dm_:.2f} mm off, {'covers the place' if ds_ == 0 else f'its outline {ds_:.3f} px from the place'}" for ds_, t_, dm_ in pl[:6]) if pl else ""))
for k_ in range(4):
    say(f"the px ({PX0}, {PY0}), sample {k_ + 1}: things with a covering face within 1 mm of the stored depth: " + (", ".join(nm for nm, _ in L20 if at4[(nm, k_)][1]) or "none")
        + "; things with a face within 1 px whose plane holds the stored depth within 1 mm: " + (", ".join(nm for nm, _ in L20 if at4[(nm, k_)][2]) or "none"))
r2 = at4[("toothpick", 3)][1] > 0; say(f"(R2) sample 4: the toothpick's covering faces within 1 mm of the stored depth: {at4[('toothpick', 3)][1]}; its faces covering the place: {at4[('toothpick', 3)][0]}: {hf(r2)}")
n3 = sum(1 for k_ in range(3) if any(at4[(nm, k_)][0] for nm, _ in L20)); say(f"(R3) samples 1, 2, 3 with a thing's face covering the place: {n3} of 3; forecast 0: {hf(n3 == 0)}")
say(f"(R4) faces within 1 px of the px: eyeball_L {near_eye['eyeball_L']}, eyeball_R {near_eye['eyeball_R']}; forecast 0 and 0: {hf(near_eye['eyeball_L'] == 0 and near_eye['eyeball_R'] == 0)}")
n5 = sum(tot[nm]["cov1"] for nm, _ in L20)
say(f"(R5) the 8 neighbours, {ns - 4} samples: " + "; ".join(f"{nm}: a face covers the place at {tot[nm]['cov']}, a covering face within 1 mm of the stored at {tot[nm]['cov1']}, a plane within 1 mm at {tot[nm]['plane1']}" for nm, _ in L20)
    + f"; the lay's skin within 1 mm of the stored over the nine px: {skin1} of {ns}; forecast 0 of 32 for the things: {hf(n5 == 0 and ns - 4 == 32)}")
# ---- frame 46: the four px ----
setlay(46); n6 = 0; n46 = 0; MIRR = [(s["x"], 1 - s["yUp"]) for s in BS]
for cell, PX, PY, tri, pc, fr in [e for e in PXS if e[5] == 46]:
    eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0; PP = np.array([[PX + x_, PY + y_] for x_, y_ in MIRR], float); ZS, _ = skin_at(eye, f, r, u, F, PX, PY, PP); n46 += len(PP)
    for th in THINGS:
        keep, ins, dep, Q, Fc, box = thing_at(eye, f, r, u, laid(th, 46), PX, PY, PP); cv = []
        for k_ in range(len(PP)):
            cov = sorted(float(dep[k_, i_]) for i_ in range(len(keep)) if ins[k_, i_] and np.isfinite(dep[k_, i_])); cv.append(cov); n6 += 1 if cov else 0
        say(f"frame 46, {cell}, px ({PX}, {PY}): the thing {th[0]!r} lies in px x {box[0]:.2f} to {box[1]:.2f}, y {box[2]:.2f} to {box[3]:.2f}; faces within 1 px of the px {len(keep)}; by sample place, covering faces and the nearest's depth against the lay's skin: "
            + "; ".join(f"({MIRR[k_][0]:.3f}, {MIRR[k_][1]:.3f}): {len(cv[k_])}" + (f", {(ZS[k_] - cv[k_][0]) * 1000:+.2f} mm before the skin" if cv[k_] else "") for k_ in range(len(PP))))
say(f"(R6) frame 46, the four px: sample places covered by a thing {n6} of {n46 * len(THINGS)} (places {n46}, things {len(THINGS)}); forecast 0: {hf(n6 == 0)}; no stored depth by sample is on hand at frame 46: NOT READ")
