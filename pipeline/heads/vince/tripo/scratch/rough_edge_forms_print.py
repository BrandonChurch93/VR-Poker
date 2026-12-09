#!/usr/bin/env python3
"""scratch print: what forms of rough's lower lip at the left quarter bring its upper edge to film's in the laugh, by
the files' points alone (no still drawn, no head file written).
   python3 -B scratch/rough_edge_forms_print.py <pair folder> <json with "world": the page's place of the head> <cam "fx,fy,fz,ax,ay,az,fov">          (run from pipeline/heads/vince/tripo)
The lead's B4681 names one trial: one new point on rough's side of points 1756 and 1782, standing where film's edge
stands and carrying film's rows there; its bar: rough's lower lip's upper edge over film's by at most 3 px in every
column between those two points' columns in the laugh's still (lowlip_quarter_print.py read it over 3 px in 339 of 424,
at the most 6.55). This print lays each form in the file's points BEFORE any file is written and reads that bar on it
by lowlip_quarter_print.py's own rule (each tier laid with the faces' own laugh of the merge 6ec74b97, seen from the
still's eye; the showing skin laid in cells of 0.1 px; the opening is the piece of free cells between the lips' two
lines; its lowest cell in a column is the lower lip's upper edge).
A form is: new points (each on a side of rough, cutting the two triangles on that side in two; it stands at a place on
film's skin given by film's points and weights and carries film's rest place and film's rows of every shape there by
the same weights), points moved (a point of rough takes a place and rows of film's the same way), and sides turned (the
two triangles on a side become the two on the other diagonal). Printed per form: the bar; the least (rough under film);
the greatest turn between two showing triangles that share a side where one of them is new or changed, at rest and in
the laugh (a triangle that lies folded back over its neighbour reads near 180); the least area of a changed triangle at
rest; the counts. First: film's and rough's showing edge there point by point, and what holds rough's edge as it
stands."""
import json, subprocess, sys, numpy as np
from collections import defaultdict
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair = sys.argv[1]; SPEC = json.load(open(sys.argv[2])); CAM = sys.argv[3]; MERGE = "6ec74b974c6ceaba3aa2c74bb70cccab3ba83b76"; CELL = 0.1; BACK = 30.0; PA, PB, PC = 1756, 1781, 1782
src = subprocess.check_output(["git", "-C", HERE, "show", MERGE + ":src/faces/live.ts"]).decode(); blk = src[src.index("LAUGH_MIX_BY_MAN"):]; blk = blk[blk.index("  Vince: {"):]; blk = blk[:blk.index("\n  },") + 5]
LAUGH = {}
for ln in blk.split("\n"):
    ln = ln.split("//")[0].strip().rstrip(",")
    if ":" in ln and not ln.endswith("{"):
        k, v = ln.split(":"); LAUGH[k.strip()] = LAUGH.get(k.strip(), 0) + float(v)
LAUGH = {k: v for k, v in LAUGH.items() if v}
def cover(Q, tri, x0, y0, nx, ny, CELL):
    M = np.zeros((ny, nx), bool)
    for a, b, c in Q[tri][:, :, :2]:
        lo = np.floor((np.minimum(np.minimum(a, b), c) - (x0, y0)) / CELL).astype(int); hi = np.ceil((np.maximum(np.maximum(a, b), c) - (x0, y0)) / CELL).astype(int)
        if hi[0] < 0 or hi[1] < 0 or lo[0] >= nx or lo[1] >= ny: continue
        lo = np.maximum(lo, 0); hi = np.minimum(hi, (nx - 1, ny - 1)); xs = x0 + (np.arange(lo[0], hi[0] + 1) + 0.5) * CELL; ys = y0 + (np.arange(lo[1], hi[1] + 1) + 0.5) * CELL; X, Y = np.meshgrid(xs, ys)
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-12: continue
        u = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; v = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d
        M[lo[1]:hi[1] + 1, lo[0]:hi[0] + 1] |= (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9)
    return M
def edge(g):
    pt = A.parts(g); Qm = A.lay(g, LAUGH); part, tri = g["part"], g["tri"]; p = A.proj(Qm, SPEC["world"], CAM); Q = np.stack([p[:, 0], -p[:, 1], -p[:, 2] * 1000], 1); C = CELL
    show = (part == 0) & ~pt["sb"]; ts = tri[show[tri].all(1)]; L = Q[pt["line"]]; up = Q[pt["upLine"]]; lo = Q[pt["loLine"]]; pad = 14
    x0, x1 = L[:, 0].min() - pad, L[:, 0].max() + pad; y0, y1 = L[:, 1].min() - 3 * pad, L[:, 1].max() + 3 * pad; nx = int((x1 - x0) / C); ny = int((y1 - y0) / C)
    keep = (Q[ts][:, :, 0].max(1) > x0) & (Q[ts][:, :, 0].min(1) < x1) & (Q[ts][:, :, 1].max(1) > y0) & (Q[ts][:, :, 1].min(1) < y1) & (Q[ts][:, :, 2].min(1) > L[:, 2].min() - BACK); M = cover(Q, ts[keep], x0, y0, nx, ny, C)
    xm = (L[:, 0].min() + L[:, 0].max()) / 2; um = up[np.argmin(abs(up[:, 0] - xm))]; lm = lo[np.argmin(abs(lo[:, 0] - xm))]; seed = (int(((um[1] + lm[1]) / 2 - y0) / C), int((xm - x0) / C))
    free = ~M; piece = np.zeros_like(free); st = [seed]; assert free[seed], "the middle between the lines is covered"
    piece[seed] = True
    while st:
        r, c = st.pop()
        for rr, cc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= rr < ny and 0 <= cc < nx and free[rr, cc] and not piece[rr, cc]: piece[rr, cc] = True; st.append((rr, cc))
    cols = np.nonzero(piece.any(0))[0]; assert not piece[0].any() and not piece[-1].any() and not piece[:, 0].any() and not piece[:, -1].any(), "the opening runs out of the box"
    xs = x0 + (cols + 0.5) * C; low = np.array([y0 + np.nonzero(piece[:, c])[0].min() * C for c in cols]); return xs, low, Q, Qm, show
def sides(tri):
    S = defaultdict(list)
    for i, q in enumerate(tri):
        for j in range(3): S[tuple(sorted((int(q[j]), int(q[(j + 1) % 3]))))].append(i)
    return S
def bound(g, Q, show, box):
    S = sides(g["tri"]); sh = show[g["tri"]].all(1); B = [s for s, ts in S.items() if sum(sh[t] for t in ts) == 1 and show[s[0]] and show[s[1]]]
    return sorted([s for s in B if all(box[0] < Q[i, 0] < box[1] and box[2] < Q[i, 1] < box[3] for i in s)], key=lambda s: Q[s[0], 0] + Q[s[1], 0])
gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); fx, fl, FQ, FQm, fshow = edge(gf); rx, rl, RQ, RQm, rshow = edge(gr); XA, XB = sorted((RQ[PA, 0], RQ[PC, 0]))
print("the faces' own laugh: %s" % json.dumps(LAUGH)); print("the head's place (the dump's \"world\", tick %s, line %s): %s; the eye %s; cells of %.1f px; px of 1280 by 720, rows written with a minus so that + is up" % (SPEC.get("state", {}).get("tick"), SPEC.get("state", {}).get("lineId"), json.dumps(SPEC["world"]), CAM, CELL))
print("the bar (lead's B4681): rough's lower lip's upper edge over film's by at most 3 px in every column between the columns of rough's points %d and %d (x %.1f to %.1f)" % (PA, PC, XA, XB))
print("\nFILM's showing edge of the lower lip there (the sides between a showing triangle and one behind the lips), point by point: the still's px; rest mm")
for s in bound(gf, FQ, fshow, (XA - 10, XB + 40, -565, -495)): print("  %d - %d: (%.1f, %.1f) to (%.1f, %.1f); at rest %s, %s" % (s[0], s[1], FQ[s[0], 0], FQ[s[0], 1], FQ[s[1], 0], FQ[s[1], 1], np.round(gf["P"][s[0]] * 1000, 2).tolist(), np.round(gf["P"][s[1]] * 1000, 2).tolist()))
print("ROUGH's showing edge there:")
for s in bound(gr, RQ, rshow, (XA - 10, XB + 40, -565, -495)): print("  %d - %d: (%.1f, %.1f) to (%.1f, %.1f); film's edge at those two columns %.1f, %.1f (rough's point over it %+.1f, %+.1f px); at rest %s, %s" % (s[0], s[1], RQ[s[0], 0], RQ[s[0], 1], RQ[s[1], 0], RQ[s[1], 1], np.interp(RQ[s[0], 0], fx, fl), np.interp(RQ[s[1], 0], fx, fl), RQ[s[0], 1] - np.interp(RQ[s[0], 0], fx, fl), RQ[s[1], 1] - np.interp(RQ[s[1], 0], fx, fl), np.round(gr["P"][s[0]] * 1000, 2).tolist(), np.round(gr["P"][s[1]] * 1000, 2).tolist()))
print("rough's point %d (%.1f, %.1f) is no point of that edge: it stands %.1f px under the edge's side of %d and %d at its column" % (PC, RQ[PC, 0], RQ[PC, 1], RQ[PB, 1] + (RQ[PC, 0] - RQ[PB, 0]) * (RQ[1767, 1] - RQ[PB, 1]) / (RQ[1767, 0] - RQ[PB, 0]) - RQ[PC, 1], PB, 1767))
for p in (PA, PB, PC, 1767):
    dd = np.linalg.norm(gf["P"] - gr["P"][p], axis=1); dd[~fshow] = 9; i = int(dd.argmin()); rows = sorted(((k, float(w * (gr["T"][k][p, 1] - gf["T"][k][i, 1]) * 1000)) for k, w in LAUGH.items() if k in gr["T"]), key=lambda kv: -abs(kv[1]))[:3]
    print("  rough's %d: film's nearest showing point at rest %d, %.2f mm off; in the laugh's still rough's stands (%+.1f, %+.1f) px from it; the laugh's rows that differ most there (rough less film, mm up, at the laugh's weight): %s" % (p, i, dd[i] * 1000, RQ[p, 0] - FQ[i, 0], RQ[p, 1] - FQ[i, 1], ", ".join("%s %+.2f" % kv for kv in rows)))
def nrm(P, q): return np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])
def turn(P, q1, q2):
    a, b = nrm(P, q1), nrm(P, q2); return float(np.degrees(np.arccos(np.clip(a @ b / max(np.linalg.norm(a) * np.linalg.norm(b), 1e-30), -1, 1))))
def form(name, new=(), moves=(), turns=()):
    P = gr["P"].copy(); T = {k: v.copy() for k, v in gr["T"].items()}; part = gr["part"].copy(); tri = [q.tolist() for q in gr["tri"]]; changed = set(); said = []
    for p, ids, wt in moves:
        ids = list(ids); wt = np.array(wt, float); old = P[p].copy(); P[p] = wt @ gf["P"][ids]; said.append("point %d takes film's %s by %s (%.2f mm from where it stood at rest)" % (p, ids, np.round(wt, 2).tolist(), np.linalg.norm(P[p] - old) * 1000))
        for k in T: T[k][p] = wt @ gf["T"][k][ids]
        changed |= {i for i, q in enumerate(tri) if p in q}
    chg = [tri[i] for i in sorted(changed)]
    for (a, b), ids, wt in new:
        ids = list(ids); wt = np.array(wt, float); n = len(P); P = np.vstack([P, wt @ gf["P"][ids]]); part = np.append(part, 0); T = {k: np.vstack([v, wt @ gf["T"][k][ids]]) for k, v in T.items()}; out = []; cut = 0
        for q in tri:
            if a in q and b in q:
                k = [j for j in range(3) if {q[j], q[(j + 1) % 3]} == {a, b}][0]; p0, p1, p2 = q[k], q[(k + 1) % 3], q[(k + 2) % 3]; out += [[p0, n, p2], [n, p1, p2]]; cut += 1
            else: out.append(q)
        assert cut == 2, cut
        tri = out; c = (P[a] + P[b]) / 2; said.append("new point %d on the side %d - %d at film's %s by %s (%.2f mm from the side at rest)" % (n, a, b, ids, np.round(wt, 2).tolist(), np.linalg.norm(np.cross(P[n] - P[a], P[b] - P[a])) / np.linalg.norm(P[b] - P[a]) * 1000))
    for a, b in turns:
        a = len(gr["P"]) + int(a[1:]) if isinstance(a, str) else a; b = len(gr["P"]) + int(b[1:]) if isinstance(b, str) else b; two = [q for q in tri if a in q and b in q]; assert len(two) == 2, two; (q1, q2) = two
        k = [j for j in range(3) if q1[j] not in (a, b)][0]; c1 = q1[k]; s0, s1 = q1[(k + 1) % 3], q1[(k + 2) % 3]; c2 = [v for v in q2 if v not in (a, b)][0]; tri = [q for q in tri if q is not q1 and q is not q2] + [[c1, s0, c2], [c1, c2, s1]]; said.append("the side %d - %d turned to %d - %d" % (a, b, c1, c2))
    g2 = {"P": P, "part": part, "T": T, "extras": gr["extras"], "tri": np.array(tri)}; x2, l2, Q2, Qm2, show2 = edge(g2); m = (x2 >= XA) & (x2 <= XB); d = l2[m] - np.interp(x2[m], fx, fl); xs = x2[m]
    old = {tuple(q) for q in gr["tri"].tolist()}; fresh = [i for i, q in enumerate(tri) if tuple(q) not in old or any(p == mv[0] for mv in moves for p in q)]; S = sides(tri); shown = show2[g2["tri"]].all(1); tr = tl = 0.0; fr = set(fresh)
    for s, ts in S.items():
        if len(ts) == 2 and (ts[0] in fr or ts[1] in fr) and shown[ts[0]] and shown[ts[1]]: tr = max(tr, turn(P, tri[ts[0]], tri[ts[1]])); tl = max(tl, turn(Qm2, tri[ts[0]], tri[ts[1]]))
    area = min(np.linalg.norm(nrm(P * 1000, tri[i])) / 2 for i in fresh) if fresh else float("nan"); ov = d > 3
    print("\n%s\n   %s\n   points %d, triangles %d; the bar: over 3 px in %d of %d columns%s, at the most %+.2f at x %.1f: %s; the least %+.2f at x %.1f (rough under film by 3 px or more in %d columns); median %+.2f\n   the greatest turn between two showing triangles on a side, one of them new or changed: %.1f at rest, %.1f in the laugh; the least area of a new or changed triangle at rest %.2f mm2 (%d such triangles)" % (name, "; ".join(said) if said else "nothing changed", len(P), len(tri), ov.sum(), len(d), " (x %.1f to %.1f)" % (xs[ov][0], xs[ov][-1]) if ov.any() else "", d.max(), xs[d.argmax()], "RED" if ov.any() else "met", d.min(), xs[d.argmin()], (d <= -3).sum(), np.median(d), tr, tl, area, len(fresh)), flush=True)
    return g2, d
S0 = sides(gr["tri"]); sh0 = rshow[gr["tri"]].all(1); t0 = [max(turn(Pp, gr["tri"][ts[0]], gr["tri"][ts[1]]) for s, ts in S0.items() if len(ts) == 2 and sh0[ts[0]] and sh0[ts[1]] and (set(s) & {PA, PB, PC})) for Pp in (gr["P"], RQm)]
form("AS IT STANDS (the greatest turn between two showing triangles on a side at points %d, %d, %d: %.1f at rest, %.1f in the laugh)" % (PA, PB, PC, t0[0], t0[1]))
print("\n-- B4681's form as ruled: ONE new point on the side %d - %d, standing on film's skin where it lies nearest to the side (by the rest places), at five places along the side --" % (PA, PC))
ft = gf["tri"][fshow[gf["tri"]].all(1)]
def nearest(c):
    near = np.nonzero(np.linalg.norm(gf["P"][ft].mean(1) - c, axis=1) < 0.008)[0]; best = None
    for i in near:
        a, b, cc = gf["P"][ft[i]]; ab, ac, ap = b - a, cc - a, c - a; d00, d01, d11, d1, d2 = ab @ ab, ab @ ac, ac @ ac, ab @ ap, ac @ ap; den = d00 * d11 - d01 * d01; v = (d11 * d1 - d01 * d2) / den; w = (d00 * d2 - d01 * d1) / den; u = 1 - v - w
        if min(u, v, w) < 0:
            cand = []
            for k0, k1 in ((0, 1), (1, 2), (2, 0)):
                p0, p1 = gf["P"][ft[i][k0]], gf["P"][ft[i][k1]]; e = p1 - p0; t = float(np.clip(((c - p0) @ e) / (e @ e), 0, 1)); wt = [0.0, 0.0, 0.0]; wt[k0] = 1 - t; wt[k1] = t; cand.append((np.linalg.norm(c - (p0 + t * e)), wt))
            dist, wt = min(cand, key=lambda z: z[0])
        else: wt = [u, v, w]; dist = np.linalg.norm(c - (u * a + v * b + w * cc))
        if best is None or dist < best[0]: best = (dist, ft[i].tolist(), wt)
    return best[1], best[2]
for t in (0.3, 0.5, 0.7, 0.82, 0.9):
    ids, wt = nearest((1 - t) * gr["P"][PA] + t * gr["P"][PC]); form("as ruled, at %.2f of the way from %d" % (t, PA), new=[((PA, PC), ids, wt)])
print("\n-- other forms (none of them ruled; printed so that the bar can be read on each before a word) --")
form("ONE new point on the side that holds the edge (%d - %d), at film's edge point 5952 (the notch in film's edge)" % (PA, PB), new=[((PA, PB), [5952], [1])])
form("ONE new point on %d - %d, at film's edge point 5966" % (PA, PB), new=[((PA, PB), [5966], [1])])
form("ONE new point on %d - %d at film's 5952, and the side %d - %d turned" % (PA, PB, PA, PC), new=[((PA, PB), [5952], [1])], turns=[(PA, PC)])
form("ONE new point on %d - %d at film's 5966, and the side %d - %d turned" % (PA, PB, PA, PC), new=[((PA, PB), [5966], [1])], turns=[(PA, PC)])
form("NO new point: point %d takes film's edge point 5951 (its nearest at rest), place and rows" % PB, moves=[(PB, [5951], [1])])
form("NO new point: point %d takes film's edge point 5952 (the notch), place and rows" % PB, moves=[(PB, [5952], [1])])
form("point %d takes film's 5951, and ONE new point on %d - %d at film's 5966" % (PB, PA, PB), moves=[(PB, [5951], [1])], new=[((PA, PB), [5966], [1])])
form("point %d takes film's 5951, ONE new point on %d - %d at film's 5966, and the side %d - %d turned" % (PB, PA, PB, PA, PC), moves=[(PB, [5951], [1])], new=[((PA, PB), [5966], [1])], turns=[(PA, PC)])
form("point %d takes film's 5952, ONE new point on %d - %d at film's 5966, and the side %d - %d turned" % (PB, PA, PB, PA, PC), moves=[(PB, [5952], [1])], new=[((PA, PB), [5966], [1])], turns=[(PA, PC)])
form("TWO new points: on %d - %d at film's 5966 and on %d - %d on film's skin nearest its middle" % (PA, PB, PA, PC), new=[((PA, PB), [5966], [1]), ((PA, PC),) + tuple(nearest((gr["P"][PA] + gr["P"][PC]) / 2))])
form("point %d takes film's 5951, and TWO new points as above" % PB, moves=[(PB, [5951], [1])], new=[((PA, PB), [5966], [1]), ((PA, PC),) + tuple(nearest((gr["P"][PA] + gr["P"][PC]) / 2))])
