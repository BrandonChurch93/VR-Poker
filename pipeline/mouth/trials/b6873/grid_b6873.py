#!/usr/bin/env python3
# grid_b6873.py (B6873 (1)): by sum. No page, no draw, no make. WORDS_S_b6873.md is pushed with it, before its one start.
# The lay is px5_b6832.py's own lines, taken by content from the pushed file (from `import json, struct, math, numpy as np` to the line
# before `yn = lambda b:`) and run as they stand there: the head's file, the page's own matrix and weights at frame 46 and frame 20, the eyes.
# For each of the four named triangles (frame 46), with its corners as the lay holds them and moved to the nearest 1/16 px:
#   - over a fine grid of the px (64 by 64 places, the middles of 1/64 px squares): which places the triangle covers, where they lie in the
#     px, the triangle's depth there (1/depth carried straight across the px, as a rasteriser does) against the lay's nearest facing skin there,
#     and where that is read A's mm;
#   - its plane carried over the whole px (covering or not) against the skin, and where that is read A's mm;
#   - the same at nine places: the px's middle, the four MADE sample places, and the four MADE places mirrored top to bottom (x, 1 - y);
#   - a map of the px, 16 by 16 squares of 1/16 px, the first row the top of the px as the still shows it.
# For each of the five px: the facing faces of the px's own part whose outline holds the px's middle or comes within 1 px of it, read together.
# STATED limits: the page's own sample places are not read (the four are MADE); the fill rule on a shared side is not modelled (a place on a
# side counts as covered); the skin's depth is the lay's exact one; a moved corner keeps its own depth.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); P5 = os.path.join(here, "..", "b6832", "px5_b6832.py"); SRC = open(P5, encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
np.seterr(all="ignore")
def say(s): print("grid_b6873.py | " + s)
say(f"the lay: px5_b6832.py (sha {hashlib.sha256(SRC.encode()).hexdigest()[:16]}), its characters {i0} to {i1}")
N = 64; g1 = (np.arange(N) + .5) / N; GX, GY = np.meshgrid(g1, g1); GRID = np.stack([GX.ravel(), GY.ravel()], 1)
MADE = [("a", .375, .125), ("b", .875, .375), ("c", .125, .625), ("d", .625, .875)]
NINE = [("the px's middle", .5, .5)] + [("MADE " + n, x, y) for n, x, y in MADE] + [("mirrored " + n, x, 1 - y) for n, x, y in MADE]
VARS = [("as the lay holds them", None), ("moved to 1/16 px", 16)]
AMM = {9462: (12.25, ""), 8765: (15.07, ""), 8772: (15.85, " or more"), 11358: (13.19, "")}
CH = ".123456789abcdefg"
say(f"the grid: {N} by {N} places a px ({N * N}), the middles of 1/{N} px squares; x to the right, y down, as the still; "
    "the nine places: " + "; ".join(f"{n} ({x:.3f}, {y:.3f})" for n, x, y in NINE))
area2 = lambda q: float((q[1] - q[0])[0] * (q[2] - q[0])[1] - (q[1] - q[0])[1] * (q[2] - q[0])[0])
def cover(q, z, P):
    # q (m, 3, 2) corners in px, z (m, 3) their depths, P (n, 2) places -> covered (n, m), depth of the face's plane there (n, m)
    x0, y0, x1, y1, x2, y2 = q[:, 0, 0], q[:, 0, 1], q[:, 1, 0], q[:, 1, 1], q[:, 2, 0], q[:, 2, 1]
    den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); ok = np.abs(den) > 1e-30; dn = np.where(ok, den, 1.0)
    X = P[:, 0][:, None]; Y = P[:, 1][:, None]
    l0 = ((y1 - y2) * (X - x2) + (x2 - x1) * (Y - y2)) / dn; l1 = ((y2 - y0) * (X - x2) + (x0 - x2) * (Y - y2)) / dn; l2 = 1 - l0 - l1
    iz = l0 / z[:, 0] + l1 / z[:, 1] + l2 / z[:, 2]; dep = np.where(ok & (iz > 0), 1 / np.where(iz > 0, iz, 1.0), np.nan)
    return ok & (np.minimum(np.minimum(l0, l1), l2) >= -1e-12), dep
def skin_at(eye, f, r, u, F, PX, PY, P):
    idx = np.where(SKIN & F)[0]; qa, za = proj(eye, f, r, u, A[idx]); qb, zb = proj(eye, f, r, u, B[idx]); qc, zc = proj(eye, f, r, u, C[idx])
    q = np.stack([qa, qb, qc], 1); z = np.stack([za, zb, zc], 1); lo = q.min(1); hi = q.max(1)
    keep = (z.min(1) > NEAR) & (hi[:, 0] >= PX - .5) & (lo[:, 0] <= PX + 1.5) & (hi[:, 1] >= PY - .5) & (lo[:, 1] <= PY + 1.5)
    if not keep.any(): return np.full(len(P), np.nan), 0
    ins, dep = cover(q[keep], z[keep], P); zz = np.where(ins, dep, np.inf).min(1)
    return np.where(np.isfinite(zz), zz, np.nan), int(keep.sum())
def nearA(mmv, t):
    a, more = AMM[t]; hit = np.abs(mmv - a) <= 1.0
    return (hit | (mmv >= a)) if more else hit
def side(x): return "no number" if not np.isfinite(x) else f"{abs(x):.2f} mm {'before' if x > 0 else 'behind'}"
def rng(v):
    v = v[np.isfinite(v)]
    return "none" if len(v) == 0 else f"{side(float(v.min()))} to {side(float(v.max()))}"
def box(Pm, PX, PY):
    return "none" if len(Pm) == 0 else f"x {Pm[:, 0].min() - PX:.3f} to {Pm[:, 0].max() - PX:.3f}, y {Pm[:, 1].min() - PY:.3f} to {Pm[:, 1].max() - PY:.3f}"
def pmap(mask, head):
    cnt = mask.reshape(16, N // 16, 16, N // 16).sum((1, 3))
    say(f"      {head} (each sign one 1/16 px square: '.' none of its {(N // 16) ** 2} grid places, 1 to 9 and a to g that many; first row the px's top):")
    for row in cnt: say("        " + "".join(CH[int(c)] for c in row))
KEYS = ("cov_before", "covA", "made_cov", "mirr_cov", "made_before", "mirr_before", "planeA_grid", "planeA_mid", "planeA_made", "planeA_mirr", "noarea")
tot = {g: {k: 0 for k in KEYS} for _, g in VARS}; uni = {g: {"px_before": 0, "px_cov": 0} for _, g in VARS}
chk = 0.0; nanmis = 0; nread = 0; u20 = {}
for cell, PX, PY, tri, pc, fr in PXS:
    setlay(fr); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
    P = GRID + np.array([PX, PY], float); P9 = np.array([[PX + x, PY + y] for _, x, y in NINE], float); MID = np.array([[PX + .5, PY + .5]])
    ZG, nsk = skin_at(eye, f, r, u, F, PX, PY, P); Z9, _ = skin_at(eye, f, r, u, F, PX, PY, P9)
    for k, (nm, x, y) in enumerate(NINE):
        hh, s = hits(eye, ray(f, r, u, PX + x, PY + y)); skF = np.where(hh & SKIN & F)[0]; zr = float(s[skF].min()) if len(skF) else float("nan"); nread += 1
        if np.isfinite(zr) and np.isfinite(Z9[k]): chk = max(chk, abs(zr - float(Z9[k])) * 1000)
        elif np.isfinite(zr) != np.isfinite(Z9[k]): nanmis += 1
    cand = []
    for t in np.where(F & (tp == pc))[0]:
        q, z = proj(eye, f, r, u, np.stack([A[t], B[t], C[t]]))
        if z.min() <= NEAR: continue
        ins1, _ = cover(q[None], z[None], MID); dist = float(segd(MID, q, q[[1, 2, 0]]).min())
        if bool(ins1[0, 0]) or dist <= 1.0: cand.append((int(t), q, z))
    if tri is not None and tri not in [c[0] for c in cand]:
        q, z = proj(eye, f, r, u, np.stack([A[tri], B[tri], C[tri]])); cand.append((tri, q, z))
    say(f"PX ({PX}, {PY}) at {cell.split('_')[0]}, frame {fr}, its part: {PN[pc]}; facing skin faces read near the px: {nsk}; grid places with no facing skin face: "
        f"{int(np.isnan(ZG).sum())} of {N * N}; the lay's skin over the grid: {float(np.nanmin(ZG)):.6f} to {float(np.nanmax(ZG)):.6f} m; facing {PN[pc]} faces whose outline holds the middle or "
        f"comes within 1 px of it: {len(cand)}" + (f"; the named triangle {tri}; read A: {AMM[tri][0]} mm{AMM[tri][1]} before the lay's skin" if tri is not None else "; no named triangle"))
    if tri is not None:
        t, q, z = [c for c in cand if c[0] == tri][0]; a0 = area2(q)
        for gname, g in VARS:
            qq = q if g is None else np.round(q * g) / g; ag = area2(qq); sd = np.linalg.norm(qq - qq[[1, 2, 0]], axis=1)
            keeps = "has no area" if ag == 0 else ("winds as before" if (ag > 0) == (a0 > 0) else "winds the OTHER way (a turned face is culled)")
            ins, dep = cover(qq[None], z[None], P); ins = ins[:, 0]; mm = (ZG - dep[:, 0]) * 1000
            i9, d9 = cover(qq[None], z[None], P9); i9 = i9[:, 0]; mm9 = (Z9 - d9[:, 0]) * 1000
            bef = ins & (mm > 0); beh = ins & (mm <= 0); cA = ins & nearA(mm, t); pA = nearA(mm, t); n = int(ins.sum())
            say(f"  the named triangle {t}, corners {gname}: corners in the px's own measure " + ", ".join(f"({c[0] - PX:.4f}, {c[1] - PY:.4f})" for c in qq) +
                f"; least height {(abs(ag) / float(sd.max()) if sd.max() > 0 else 0):.4f} px, longest side {float(sd.max()):.2f} px, {keeps}")
            say(f"    grid places covered: {n} of {N * N} ({n / (N * N):.4f} of the px); they lie in {box(P[ins], PX, PY)}; of them before the skin {int(bef.sum())}, behind the skin {int(beh.sum())}, "
                f"with no skin there {int((ins & ~np.isfinite(mm)).sum())}; the triangle against the skin over the covered places: {rng(mm[ins])}; covered places within 1 mm of read A's{AMM[t][1]}: {int(cA.sum())}")
            dm = np.linalg.norm(P[pA] - MID, axis=1) if pA.any() else np.array([])
            say(f"    the triangle's plane carried over the whole px against the skin: {rng(mm)}; grid places where the plane is within 1 mm of read A's{AMM[t][1]} before the skin: {int(pA.sum())} of {N * N}"
                + (f", lying in {box(P[pA], PX, PY)}; the nearest of them to the px's middle {float(dm.min()):.3f} px away, at ({P[pA][int(np.argmin(dm))][0] - PX:.3f}, {P[pA][int(np.argmin(dm))][1] - PY:.3f})" if pA.any() else ""))
            for k, (nm, x, y) in enumerate(NINE):
                nd = f"{float(np.linalg.norm(P[ins] - P9[k], axis=1).min()):.3f} px away" if n else "none"
                say(f"      {nm} ({x:.3f}, {y:.3f}): {'COVERED' if i9[k] else 'not covered'}; the triangle's plane there {side(float(mm9[k]))} the skin"
                    f"{'; within 1 mm of read A' + chr(39) + 's' + AMM[t][1] if bool(nearA(mm9[k:k + 1], t)[0]) else ''}; the nearest covered grid place {nd}")
            pmap(ins, "the covered grid places")
            if bef.any(): pmap(bef, "the covered grid places that lie before the skin")
            v = tot[g]; v["cov_before"] += int(bef.any()); v["covA"] += int(cA.any()); v["made_cov"] += int(i9[1:5].any()); v["mirr_cov"] += int(i9[5:9].any())
            v["made_before"] += int((i9[1:5] & (mm9[1:5] > 0)).any()); v["mirr_before"] += int((i9[5:9] & (mm9[5:9] > 0)).any()); v["noarea"] += int(ag == 0)
            v["planeA_grid"] += int(pA.any()); v["planeA_mid"] += int(nearA(mm9[0:1], t).any()); v["planeA_made"] += int(nearA(mm9[1:5], t).any()); v["planeA_mirr"] += int(nearA(mm9[5:9], t).any())
    if not cand: say(f"  no facing {PN[pc]} face within 1 px of the middle: nothing read together at this px"); continue
    qs = np.stack([c[1] for c in cand]); zs = np.stack([c[2] for c in cand]); ids = [c[0] for c in cand]
    for gname, g in VARS:
        qq = qs if g is None else np.round(qs * g) / g
        ins, dep = cover(qq, zs, P); anyc = ins.any(1); fb = ins & (dep < ZG[:, None]); befu = fb.any(1)
        i9, d9 = cover(qq, zs, P9); c9 = i9.any(1); b9 = (i9 & (d9 < Z9[:, None])).any(1)
        who = [f"{ids[k]} ({int(fb[:, k].sum())} places)" for k in range(len(ids)) if fb[:, k].any()]
        say(f"  the {len(cand)} facing {PN[pc]} faces together, corners {gname}: grid places covered by any {int(anyc.sum())} of {N * N}; covered with one of them before the skin {int(befu.sum())}"
            + (f", lying in {box(P[befu], PX, PY)}, the faces: {', '.join(who)}" if befu.any() else "") +
            f"; of the nine places, covered by any: {', '.join(NINE[k][0] for k in range(9) if c9[k]) or 'none'}; covered and before the skin: {', '.join(NINE[k][0] for k in range(9) if b9[k]) or 'none'}")
        uni[g]["px_before"] += int(befu.any()); uni[g]["px_cov"] += int(anyc.any())
        if tri is None:
            u20[g] = int(befu.sum()); pmap(anyc, f"the grid places covered by any of the {len(cand)} faces, corners {gname}")
            if befu.any(): pmap(befu, "the grid places covered with one of them before the skin")
say(f"check: the skin's depth by this tool's sum against px5's ray at the nine places of each px ({nread} reads): greatest difference {chk:.6f} mm; places where one gives a skin and the other none: {nanmis}")
for gname, g in VARS:
    v = tot[g]
    say(f"CORNERS {gname.upper()}: of the 4 named triangles: with no area {v['noarea']}; with a covered grid place before the skin {v['cov_before']}; with a covered grid place within 1 mm of read A's {v['covA']}; "
        f"covers a MADE place {v['made_cov']}, and before the skin there {v['made_before']}; covers a mirrored place {v['mirr_cov']}, and before the skin there {v['mirr_before']}; "
        f"its plane carried is within 1 mm of read A's: at some grid place {v['planeA_grid']}, at the px's middle {v['planeA_mid']}, at a MADE place {v['planeA_made']}, at a mirrored place {v['planeA_mirr']}")
    say(f"CORNERS {gname.upper()}: of the 5 px, the px's part's facing faces read together: px with a grid place covered {uni[g]['px_cov']}; px with a covered grid place before the skin {uni[g]['px_before']}; "
        f"frame 20, (472, 535): grid places covered and before the skin {u20.get(g, 'not read')}")
