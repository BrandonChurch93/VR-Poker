#!/usr/bin/env python3
"""scratch print: B4681's bar read on FILES: rough's lower lip's upper edge over film's, column by column between the
columns of rough's points 1756 and 1782 of the pair as placed, in the laugh's still, by the files' points alone (no
still drawn, nothing written).
   python3 -B scratch/rough_edge_bar_print.py <pair folder as placed> <trial's pair folder> <json with "world": the page's place of the head> <cam "fx,fy,fz,ax,ay,az,fov">          (run from pipeline/heads/vince/tripo)
The rule is lowlip_quarter_print.py's and rough_edge_forms_print.py's own (each tier laid with the faces' own laugh of
the merge 6ec74b97, seen from the still's eye; the showing skin laid in cells of 0.1 px; the opening is the piece of
free cells between the lips' two lines; its lowest cell in a column is the lower lip's upper edge). The columns are
those of the pair as placed, for both reads. Printed for the pair as placed and for the trial: the bar; the least; the
edge's own change (trial's rough less the placed rough) by column over the whole opening; the upper lip's lower edge
the same way (asked: it does not move); the greatest turn between two showing triangles that share a side at the
trial's new and changed triangles, at rest and in the laugh; the points and triangles."""
import json, subprocess, sys, numpy as np
from collections import defaultdict
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair, trial = sys.argv[1:3]; SPEC = json.load(open(sys.argv[3])); CAM = sys.argv[4]; MERGE = "6ec74b974c6ceaba3aa2c74bb70cccab3ba83b76"; CELL = 0.1; BACK = 30.0; PA, PB, PC = 1756, 1781, 1782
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
    xs = x0 + (cols + 0.5) * C; low = np.array([y0 + np.nonzero(piece[:, c])[0].min() * C for c in cols]); top = np.array([y0 + (np.nonzero(piece[:, c])[0].max() + 1) * C for c in cols]); return xs, low, Q, Qm, show, top
def sides(tri):
    S = defaultdict(list)
    for i, q in enumerate(tri):
        for j in range(3): S[tuple(sorted((int(q[j]), int(q[(j + 1) % 3]))))].append(i)
    return S
def bound(g, Q, show, box):
    S = sides(g["tri"]); sh = show[g["tri"]].all(1); B = [s for s, ts in S.items() if sum(sh[t] for t in ts) == 1 and show[s[0]] and show[s[1]]]
    return sorted([s for s in B if all(box[0] < Q[i, 0] < box[1] and box[2] < Q[i, 1] < box[3] for i in s)], key=lambda s: Q[s[0], 0] + Q[s[1], 0])
def nrm(P, q): return np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])
def turn(P, q1, q2):
    a, b = nrm(P, q1), nrm(P, q2); return float(np.degrees(np.arccos(np.clip(a @ b / max(np.linalg.norm(a) * np.linalg.norm(b), 1e-30), -1, 1))))
blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
gf = LT.load(pair + "/vince-head.film.glb"); gr = LT.load(pair + "/vince-head.rough.glb"); gt = LT.load(trial + "/vince-head.rough.glb"); fx, fl, FQ, FQm, fshow, ftop = edge(gf); rx, rl, RQ, RQm, rshow, rtop = edge(gr); tx, tl, TQ, TQm, tshow, ttop = edge(gt); XA, XB = sorted((RQ[PA, 0], RQ[PC, 0]))
print("the faces' own laugh: %s" % json.dumps(LAUGH)); print("the head's place (the dump's \"world\", tick %s, line %s): %s; the eye %s; cells of %.1f px; px of 1280 by 720, + is up" % (SPEC.get("state", {}).get("tick"), SPEC.get("state", {}).get("lineId"), json.dumps(SPEC["world"]), CAM, CELL))
print("film (the placed pair's; the trial's film is %s): blob %s; rough as placed: blob %s, %d points, %d triangles; the trial's rough: blob %s, %d points, %d triangles" % ("the same file" if blob(pair + "/vince-head.film.glb") == blob(trial + "/vince-head.film.glb") else "ANOTHER FILE", blob(pair + "/vince-head.film.glb"), blob(pair + "/vince-head.rough.glb"), len(gr["P"]), len(gr["tri"]), blob(trial + "/vince-head.rough.glb"), len(gt["P"]), len(gt["tri"])))
print("the bar (lead's B4681): rough's lower lip's upper edge over film's by at most 3 px in every column between the columns of the placed rough's points %d and %d (x %.1f to %.1f)" % (PA, PC, XA, XB))
for nm, x2, l2 in (("rough as placed", rx, rl), ("the trial's rough", tx, tl)):
    m = (x2 >= XA) & (x2 <= XB); d = l2[m] - np.interp(x2[m], fx, fl); xs = x2[m]; ov = d > 3
    print("  %s: over 3 px in %d of %d columns%s, at the most %+.2f at x %.1f: %s; the least %+.2f at x %.1f (rough under film by 3 px or more in %d columns); median %+.2f" % (nm, ov.sum(), len(d), " (x %.1f to %.1f)" % (xs[ov][0], xs[ov][-1]) if ov.any() else "", d.max(), xs[d.argmax()], "RED" if ov.any() else "met", d.min(), xs[d.argmin()], (d <= -3).sum(), np.median(d)))
lo_, hi_ = max(rx[0], tx[0]), min(rx[-1], tx[-1]); xs = rx[(rx >= lo_) & (rx <= hi_)]; dl = np.interp(xs, tx, tl) - np.interp(xs, rx, rl); dt = np.interp(xs, tx, ttop) - np.interp(xs, rx, rtop); mv = np.abs(dl) > 0.15
print("the trial's rough against rough as placed over the whole opening (x %.1f to %.1f, %d columns): the lower lip's upper edge moves by more than 0.15 px in %d columns%s, at the most %+.2f px at x %.1f (under 0 is down); the upper lip's lower edge moves by at the most %.2f px; the opening's ends: placed x %.1f to %.1f, trial x %.1f to %.1f" % (xs[0], xs[-1], len(xs), mv.sum(), " (x %.1f to %.1f)" % (xs[mv][0], xs[mv][-1]) if mv.any() else "", dl[np.abs(dl).argmax()], xs[np.abs(dl).argmax()], np.abs(dt).max(), rx[0], rx[-1], tx[0], tx[-1]))
old = {tuple(q) for q in gr["tri"].tolist()}; n0 = len(gr["P"]); movedp = [i for i in range(n0) if not np.array_equal(gr["P"][i], gt["P"][i]) or any(not np.array_equal(gr["T"][k][i], gt["T"][k][i]) for k in gr["T"])]; tri = gt["tri"].tolist()
fresh = {i for i, q in enumerate(tri) if tuple(q) not in old or any(p in movedp for p in q)}; S = defaultdict(list)
for i, q in enumerate(tri):
    for j in range(3): S[tuple(sorted((q[j], q[(j + 1) % 3])))].append(i)
shown = tshow[gt["tri"]].all(1); tr = tl_ = 0.0; wr = wl = None
for s, ts in S.items():
    if len(ts) == 2 and (ts[0] in fresh or ts[1] in fresh) and shown[ts[0]] and shown[ts[1]]:
        a = turn(gt["P"], tri[ts[0]], tri[ts[1]]); b = turn(TQm, tri[ts[0]], tri[ts[1]])
        if a > tr: tr, wr = a, s
        if b > tl_: tl_, wl = b, s
S0 = defaultdict(list)
for i, q in enumerate(gr["tri"].tolist()):
    for j in range(3): S0[tuple(sorted((q[j], q[(j + 1) % 3])))].append(i)
sh0 = rshow[gr["tri"]].all(1); t0 = [max(turn(Pp, gr["tri"][ts[0]], gr["tri"][ts[1]]) for s, ts in S0.items() if len(ts) == 2 and sh0[ts[0]] and sh0[ts[1]] and (set(s) & {PA, PB, PC})) for Pp in (gr["P"], RQm)]
print("the trial's points that stand or move otherwise than the placed rough's: %s; new points: %s; triangles new or changed: %d" % (movedp, list(range(n0, len(gt["P"]))), len(fresh)))
print("the greatest turn between two showing triangles on a side, one of them new or changed: %.1f at rest (the side %s), %.1f in the laugh (the side %s; in the still it runs (%.1f, %.1f) to (%.1f, %.1f)); as placed at points %d, %d, %d: %.1f at rest, %.1f in the laugh" % (tr, list(wr), tl_, list(wl), TQ[wl[0], 0], TQ[wl[0], 1], TQ[wl[1], 0], TQ[wl[1], 1], PA, PB, PC, t0[0], t0[1]))
