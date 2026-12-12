#!/usr/bin/env python3
# w4_b6832.py (B6837 (2)): W4 by sum. No page, no draw. The lay is px5_b6832.py's own lines, taken by content from the pushed file (from
# `import json, struct` to the line before `yn = lambda b:`) and run as they stand there.
# FIRST, the four places under 0.05 px from their skin face's outline: the side nearest the place, whether another face holds that side by the
# same two rows, by other rows standing at the same place (within 1 mm; how far apart), or none (a rim); the mate's kind and facing; and what
# the lay holds 0.02 px past that side.
# THEN, for each of the five px: every side of a skin face that comes within 1 px of the px's square (taken as within 0.5*sqrt(2) + 1 px of
# its centre, which holds all of those and some more), sorted the same way.
import hashlib, os
from collections import defaultdict
from scipy.spatial import cKDTree
here = os.path.dirname(os.path.abspath(__file__)); SRC = open(os.path.join(here, "px5_b6832.py"), encoding="utf-8").read()
i0 = SRC.index("import json, struct, math, numpy as np"); i1 = SRC.index("yn = lambda b:"); assert 0 < i0 < i1
exec(SRC[i0:i1], globals())
def say(s): print("w4_b6832.py | " + s)
say(f"the lay: px5_b6832.py (sha {hashlib.sha256(SRC.encode()).hexdigest()[:16]}), its characters {i0} to {i1}")
RADIUS = 0.5 * 2 ** 0.5 + 1.0; DUP = 0.001; SUBD = {nm: (sx, sy) for nm, sx, sy in SUB}; yn = lambda v: "yes" if v else "no"
ED = defaultdict(list)
for t in range(len(TR)):
    for e in range(3):
        i, k = int(TR[t, e]), int(TR[t, (e + 1) % 3]); ED[(min(i, k), max(i, k))].append(t)
cnt = defaultdict(int)
for ts in ED.values(): cnt[len(ts)] += 1
say(f"the head's one list: triangles {len(TR)}, sides by the two rows that end them {len(ED)}; held by 1 face {cnt[1]}, by 2 faces {cnt[2]}, by 3 or more {sum(v for k, v in cnt.items() if k > 2)}")
def klass(i, k, own, tree, eye, f, r, u):
    ts = [t for t in ED[(min(i, k), max(i, k))] if t != own]
    if ts: return "shared by the same rows", ts, 0.0, 0.0
    Di = [x for x in tree.query_ball_point(V[i], DUP) if x != i]; Dk = [x for x in tree.query_ball_point(V[k], DUP) if x != k]; best = None
    for a_ in [i] + Di:
        for b_ in [k] + Dk:
            if (a_, b_) == (i, k) or a_ == b_: continue
            kk = (min(a_, b_), max(a_, b_))
            if kk in ED:
                gap = max(float(np.linalg.norm(V[a_] - V[i])), float(np.linalg.norm(V[b_] - V[k]))) * 1000
                q, _ = proj(eye, f, r, u, np.stack([V[i], V[a_], V[k], V[b_]])); gpx = max(float(np.linalg.norm(q[0] - q[1])), float(np.linalg.norm(q[2] - q[3])))
                if best is None or gap < best[2]: best = ("shared by OTHER rows at the same place", [t for t in ED[kk] if t != own], gap, gpx)
    return best or ("a RIM (one face only)", [], float("nan"), float("nan"))
def mates(ts, F): return "; ".join(f"face {t} ({KIND[t]}, facing the eye: {yn(F[t])})" for t in ts) if ts else "none"

# ---- first: the four places under 0.05 px ----
FIRST = [((504, 545), "place b"), ((472, 535), "the px's middle"), ((472, 535), "place a"), ((472, 535), "place d")]
first = []
for (qx, qy), nm in FIRST:
    cell, PX, PY, tri, pc, fr = [x for x in PXS if (x[1], x[2]) == (qx, qy)][0]
    setlay(fr); tree = cKDTree(V); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
    X, Y = PX + SUBD[nm][0], PY + SUBD[nm][1]; hh, s = hits(eye, ray(f, r, u, X, Y)); skF = np.where(hh & SKIN & F)[0]; t = int(skF[np.argmin(s[skF])])
    q, _ = proj(eye, f, r, u, np.stack([A[t], B[t], C[t]])); pt = np.array([[X, Y]]); dd = segd(pt, q, q[[1, 2, 0]]); e = int(np.argmin(dd)); i, k = int(TR[t, e]), int(TR[t, (e + 1) % 3])
    kl, ts, gap, gpx = klass(i, k, t, tree, eye, f, r, u)
    ab = q[(e + 1) % 3] - q[e]; tt = float(np.clip(((pt[0] - q[e]) * ab).sum() / max(float((ab * ab).sum()), 1e-30), 0, 1)); foot = q[e] + ab * tt; dr = foot - pt[0]; dn = float(np.linalg.norm(dr))
    P2 = foot + dr / max(dn, 1e-12) * 0.02; h2, s2 = hits(eye, ray(f, r, u, float(P2[0]), float(P2[1]))); al = np.where(h2 & F)[0]; sk2 = np.where(h2 & SKIN & F)[0]
    past = "no facing face of any kind holds it" if not len(al) else (lambda tn: f"the nearest facing face that holds it: {tn} ({KIND[tn]}) at {s2[tn]:.6f} m, {abs(float(s[t]) - float(s2[tn])) * 1000:.2f} mm {'behind' if s2[tn] > s[t] else 'before'} the skin face {t} at the place; facing skin faces that hold it {len(sk2)}")(int(al[np.argmin(s2[al])]))
    say(f"FIRST ({PX}, {PY}) {nm} ({X:.3f}, {Y:.3f}), frame {fr}: its skin face {t}; the nearest side is rows {i} and {k}, {float(dd[e]):.3f} px from the place; that side: {kl}" +
        (f" ({gap:.4f} mm, {gpx:.4f} px apart)" if kl.startswith("shared by OTHER") else "") + f"; the mate: {mates(ts, F)}; 0.02 px past the side ({float(P2[0]):.3f}, {float(P2[1]):.3f}): {past}")
    first.append((kl, [KIND[x] for x in ts], [bool(F[x]) for x in ts], len(sk2) > 0))
say(f"OF THE 4 PLACES UNDER 0.05 PX: the nearest side is shared by the same rows at {sum(x[0].startswith('shared by the same') for x in first)}, by other rows at {sum(x[0].startswith('shared by OTHER') for x in first)}, a rim at {sum(x[0].startswith('a RIM') for x in first)}; "
    f"the mate is a skin face that faces the eye at {sum(any(kd == 'skin' and fc for kd, fc in zip(x[1], x[2])) for x in first)}; a facing skin face holds the place 0.02 px past the side at {sum(x[3] for x in first)}")

# ---- then: every skin side by each of the five px ----
allr = {"same": 0, "other": 0, "rim": 0, "n": 0}
for cell, PX, PY, tri, pc, fr in PXS:
    setlay(fr); tree = cKDTree(V); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
    QA, ZA = proj(eye, f, r, u, V); cen = np.array([[PX + .5, PY + .5]]); ST = np.where(SKIN)[0]; got = {}
    for e in range(3):
        ia, ib = TR[ST, e], TR[ST, (e + 1) % 3]; dist = segd(cen, QA[ia], QA[ib]); ok = (dist <= RADIUS) & (ZA[ia] > NEAR) & (ZA[ib] > NEAR)
        for n in np.where(ok)[0]:
            key = (int(min(ia[n], ib[n])), int(max(ia[n], ib[n])))
            if key not in got: got[key] = (int(ST[n]), int(ia[n]), int(ib[n]), float(dist[n]))
    same = other = rim = 0; mk = defaultdict(int); fc = defaultdict(int); lines = []; gmax = 0.0; gpmax = 0.0
    for key, (t, i, k, dist) in sorted(got.items(), key=lambda x: x[1][3]):
        kl, ts, gap, gpx = klass(i, k, t, tree, eye, f, r, u)
        if kl.startswith("shared by the same"):
            same += 1
            for x in ts: mk[KIND[x]] += 1
            fc[("both face the eye" if all(F[x] for x in ts) and F[t] else "one faces the eye, one not" if (F[t] or any(F[x] for x in ts)) else "none faces the eye")] += 1
        elif kl.startswith("shared by OTHER"):
            other += 1; gmax = max(gmax, gap); gpmax = max(gpmax, gpx); lines.append(f"rows {i} and {k} of skin face {t}, {dist:.3f} px from the centre: {kl}, {gap:.4f} mm and {gpx:.4f} px apart; the mate: {mates(ts, F)}")
        else:
            rim += 1; lines.append(f"rows {i} and {k} of skin face {t} (facing the eye: {yn(F[t])}), {dist:.3f} px from the centre: {kl}")
    say(f"PX ({PX}, {PY}) at {cell.split('_')[0]}, frame {fr}: sides of skin faces within {RADIUS:.3f} px of the centre: {len(got)}; shared by the same rows {same} (the mates by kind {dict(mk)}; {dict(fc)}); "
        f"shared by other rows at the same place {other}" + (f" (greatest {gmax:.4f} mm, {gpmax:.4f} px apart)" if other else "") + f"; a rim {rim}")
    for l in lines[:12]: say("    " + l)
    if len(lines) > 12: say(f"    and {len(lines) - 12} more, not printed")
    allr["same"] += same; allr["other"] += other; allr["rim"] += rim; allr["n"] += len(got)
say(f"OF THE 5 PX: skin sides read {allr['n']}; shared by the same rows {allr['same']}; shared by other rows at the same place {allr['other']}; a rim {allr['rim']}")
