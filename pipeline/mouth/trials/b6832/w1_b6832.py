#!/usr/bin/env python3
# w1_b6832.py (B6837 (3)): W1 by sum. No page, no draw. The lay is px5_b6832.py's own lines, taken by content from the pushed file (from
# `import json, struct` to the line before `yn = lambda b:`) and run as they stand there.
# For each of the five px, the faces of the px's own part that face the eye and whose outline holds the px's centre or comes within 1 px of
# it (the named triangle among them, said by name): with their corners as the lay holds them, moved to the nearest 1/16 px, and moved to the
# nearest 1/256 px, which of the centre and the four sample places the face covers and its depth there (1/depth carried straight across the
# px, as a rasteriser does), beside the lay's skin at that place and beside read A's mm. Also whether the moved face still winds as it did.
# STATED limits: the page's own grid and its sample places are not read; the fill rule on a shared side is not modelled (a place on a side
# counts as covered); the skin's depth is the lay's exact one.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); SRC = open(os.path.join(here, "px5_b6832.py"), encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
def say(s): print("w1_b6832.py | " + s)
say(f"the lay: px5_b6832.py (sha {hashlib.sha256(SRC.encode()).hexdigest()[:16]}), its characters {i0} to {i1}")
GRIDS = [("as the lay holds them", None), ("moved to 1/16 px", 16), ("moved to 1/256 px", 256)]
AMM = {9462: (12.25, ""), 8765: (15.07, ""), 8772: (15.85, " or more"), 11358: (13.19, "")}
def bary(q, X, Y):
    (x0, y0), (x1, y1), (x2, y2) = q; den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
    if abs(den) < 1e-30: return None
    l0 = ((y1 - y2) * (X - x2) + (x2 - x1) * (Y - y2)) / den; l1 = ((y2 - y0) * (X - x2) + (x0 - x2) * (Y - y2)) / den; return l0, l1, 1 - l0 - l1
area2 = lambda q: float((q[1] - q[0])[0] * (q[2] - q[0])[1] - (q[1] - q[0])[1] * (q[2] - q[0])[0])
def read(q, z, X, Y):
    l = bary(q, X, Y)
    if l is None: return False, float("nan")
    iz = l[0] / z[0] + l[1] / z[1] + l[2] / z[2]; return (min(l) >= -1e-12), (1 / iz if iz > 0 else float("nan"))
tot = {g: {"named_before": 0, "named_A": 0, "any_before": 0, "px_any_before": 0} for _, g in GRIDS}; chk = 0.0; ncand = 0
for cell, PX, PY, tri, pc, fr in PXS:
    setlay(fr); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
    ZS = {}
    for nm, sx, sy in SUB:
        hh, s = hits(eye, ray(f, r, u, PX + sx, PY + sy)); skF = np.where(hh & SKIN & F)[0]; ZS[nm] = float(s[skF].min()) if len(skF) else float("nan")
    cand = []
    for t in np.where(F & (tp == pc))[0]:
        q, z = proj(eye, f, r, u, np.stack([A[t], B[t], C[t]]))
        if z.min() <= NEAR: continue
        l = bary(q, PX + .5, PY + .5); ins = l is not None and min(l) >= 0; dist = float(segd(np.array([[PX + .5, PY + .5]]), q, q[[1, 2, 0]]).min())
        if ins or dist <= 1.0: cand.append((int(t), q, z, dist, ins))
    if tri is not None and tri not in [c[0] for c in cand]:
        q, z = proj(eye, f, r, u, np.stack([A[tri], B[tri], C[tri]])); cand.append((tri, q, z, float(segd(np.array([[PX + .5, PY + .5]]), q, q[[1, 2, 0]]).min()), False))
    ncand += len(cand)
    say(f"PX ({PX}, {PY}) at {cell.split('_')[0]}, frame {fr}, its part: {PN[pc]}; the lay's skin at the centre, a, b, c, d: " + ", ".join(f"{ZS[nm]:.6f}" for nm, _, _ in SUB) +
        f" m; facing {PN[pc]} faces whose outline holds the centre or comes within 1 px of it: {len(cand)}" + (f"; the named triangle {tri}; read A: {AMM[tri][0]} mm{AMM[tri][1]} before the lay's skin" if tri is not None else "; no named triangle"))
    pxb = {g: False for _, g in GRIDS}
    for t, q, z, dist, ins in sorted(cand, key=lambda c: (c[0] != tri, c[3])):
        named = t == tri; a0 = area2(q); side = np.linalg.norm(q - q[[1, 2, 0]], axis=1)
        if named:
            say(f"  the named triangle {t}: outline {dist:.3f} px from the centre; least height {abs(a0) / float(side.max()):.4f} px, longest side {float(side.max()):.2f} px")
        for gname, g in GRIDS:
            qq = q if g is None else np.round(q * g) / g; ag = area2(qq); sd = np.linalg.norm(qq - qq[[1, 2, 0]], axis=1); cov = []; out = []
            for nm, sx, sy in SUB:
                X, Y = PX + sx, PY + sy; c, zp = read(qq, z, X, Y); mm = (ZS[nm] - zp) * 1000; short = nm.replace("the px's middle", "centre").replace("place ", "")
                if g is None and named: chk = max(chk, abs(zp - plane(eye, ray(f, r, u, X, Y), t)) * 1000)
                out.append(f"{short} {'COVERED' if c else 'not covered'} {abs(mm):.2f} mm {'before' if mm > 0 else 'behind'}")
                if c and nm != "the px's middle": cov.append((short, mm))
            bef = [x for x in cov if x[1] > 0]
            if bef: tot[g]["any_before"] += 1; pxb[g] = True
            if named:
                keeps = "has no area" if ag == 0 else ("winds as before" if (ag > 0) == (a0 > 0) else "winds the OTHER way (a turned face is culled)")
                hitA = [x for x in bef if (abs(x[1] - AMM[t][0]) <= 1.0 or (AMM[t][1] and x[1] >= AMM[t][0]))]
                say(f"    corners {gname}: least height {(abs(ag) / float(sd.max()) if sd.max() > 0 else 0):.4f} px, {keeps}; the face's own depth against the lay's skin: " + "; ".join(out) +
                    f" | sample places covered {len(cov)}; covered and before the skin {len(bef)}{(': ' + ', '.join(f'{n} {v:.2f} mm' for n, v in bef)) if bef else ''}; of those within 1 mm of read A's {len(hitA)}")
                tot[g]["named_before"] += 1 if bef else 0; tot[g]["named_A"] += 1 if hitA else 0
            elif bef:
                say(f"    another facing {PN[pc]} face {t}, corners {gname}: covers and lies before the skin at " + ", ".join(f"{n} {v:.2f} mm" for n, v in bef))
    for _, g in GRIDS: tot[g]["px_any_before"] += 1 if pxb[g] else 0
say(f"check: the face's depth by 1/depth across the px against the same face's plane by the ray, corners as the lay holds them: greatest difference {chk:.6f} mm")
for gname, g in GRIDS:
    v = tot[g]
    say(f"CORNERS {gname.upper()}: of the 4 named triangles, covers a sample place and lies before the lay's skin there: {v['named_before']}; within 1 mm of read A's mm there: {v['named_A']}; "
        f"of the {ncand} faces read at the 5 px, covers a sample place before the skin: {v['any_before']}; px of 5 with such a face: {v['px_any_before']}")
