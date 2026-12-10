#!/usr/bin/env python3
"""line_rim_look.py <tier> <placed head file> <record json of line_paint2.py>
A read for the lead's ruling on rough's thin bins (B5964 (6); Report 235). It MAKES NOTHING and moves no file. Written before his word; run on it alone.
The second make told upper from lower by the rim's least and greatest y in bins of 3 mm; on rough 8 of 28 bins hold under 2 rim points and 9 more
hold one place counted with its copy across a seam. Here the rim is counted by PLACES (a seam's copies as one) and its two sides are told by the mesh:
  the rim's places = lip_shade.py's line's own points of the skin, by spot in the file at rest; two rim places are joined where a triangle of the
  skin has an edge between them; the ends = the rim places of least and greatest x; ARC 1 = the shortest way (by length in the file at rest) from
  end to end along joined rim places; ARC 2 = the shortest way from end to end that uses no place of arc 1 but the ends; the arc that stands higher
  (mean y) is the UPPER rim, the other the LOWER rim; the slit's middle at x = half way between the two arcs' heights at x (each arc a line through
  its places in order of x). A skin point between the ends is UPPER if it stands above the slit's middle at its x, else LOWER; outside the ends
  neither. Printed: the arcs, the rim places on neither arc, and the x at which the upper arc does not stand above the lower (if any: the walk is
  not to be trusted there).
Then, as line_meet_look.py: rules 3 to 5 of the bars by shade_sum.py's raster at the join's rest, the rule's px beside the px lips_line_rest.py
takes on the held still of the placed pair, the points it would paint beside the SECOND make's, and the sum (a SUM, no bar) first for the second
make's paint beside what was drawn of it, then for this rule's paint. Last, with no rule: the luma of the second make's drawn seat still at the
join's rest, rows y 362..369, columns x 634..652. No line is cut."""
import sys, io, json, contextlib, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier, glb, recp = sys.argv[1:4]; assert "references/approved" not in glb
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAMS = (("seat", "0,1.25,0.898,-0.859,1.23,0,70", 3), ("close", "0,1.25,0.898,-0.827,1.26,0,13.3", 18)); W709 = np.array([0.2126, 0.7152, 0.0722])
POSE = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); HELD = "/tmp/vh/joinrest/L_C_%s/vince_%s_seat_rest.png" % (tier, tier); DRAWN = "/tmp/vh/linepaint2/J_C_%s/vince_%s_seat_rest.png" % (tier, tier)
FACTOR = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]; X0, YLO, YHI = 624, 363, 369


def raster(cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, POSE, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def cells(ns, r0, r1, c0, c1):
    S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; a = r0 - ns["y0b"]; b = c0 - ns["x0b"]; assert a >= 0 and b >= 0
    tid = ns["tid"][a:a + (r1 - r0), b:b + (c1 - c0)]; ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; qx = ix + b + 0.5; qy = iy + a + 0.5
    xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
    d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
    b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d
    return iy + r0, ix + c0, tr, np.clip(np.stack([b0, b1, 1 - b0 - b1], 1), 0, 1)


def unlit(ns, col01, x, y):
    S = ns["S"]; ry, cx, tr, B = cells(ns, y * S, y * S + S, x * S, x * S + S)
    if not len(tr): return float("nan")
    B = B / B.sum(1)[:, None]; uv = (ns["UV"][tr] * B[:, :, None]).sum(1); c = (col01[tr] * B[:, :, None]).sum(1); img = ns["img"]; Hh, Ww = img.shape[:2]
    tx = img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]
    return float(((ns["lin"](tx) * c) @ W709).mean())


def reader(L):
    """lips_line_rest.py's own recipe on a luma picture: row, R1, the share free of the stick, R2 and its px, the line's px row of each of the 40 columns."""
    mid = list(range(X0 + 13, X0 + 24)); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]; ln = []; lp = []; y1s = []
    for x in range(X0, X0 + 40):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; ln.append(L[y1, x]); lp.append((L[y1 - 2, x] + L[y1 + 2, x]) / 2); y1s.append(y1)
    ln = np.array(ln); lp = np.array(lp); sh = 1 - ln / lp; r = L[row, mid]
    return {"row": row, "R1": float(np.median(sh[13:24])), "free": float(np.median(sh[:28])), "R2": float(r.max() - np.median(r)), "R2x": mid[int(np.argmax(r))], "y1": y1s, "over": int((sh[13:24] >= 0.51).sum()), "over40": int((sh >= 0.51).sum()), "rowLuma": [int(round(float(v))) for v in r]}


def say(tag, R): return "%s: the line's row y %d | R1 %.3f (columns of the 11 at 0.51 or over: %d; of the 40: %d) | free of the stick %.3f | R2 %.1f at x %d | the row over the 11 middle: %s" % (tag, R["row"], R["R1"], R["over"], R["over40"], R["free"], R["R2"], R["R2x"], " ".join(str(v) for v in R["rowLuma"]))


def luma(p): return (np.asarray(Image.open(p).convert("RGB")).astype(float) * W709).sum(2)


picked = {}; keep = None
for vn, cam, margin in CAMS:
    ns = raster(cam); S = ns["S"]; n = ns["nHead"]; part = ns["part"]; skin = part == ns["num"]["skin"]; P0 = ns["h"]["P"]; own = ns["line"] & skin
    if vn == "seat":
        import heapq
        pid = ns["pid"]; T0 = ns["T0"]; spots = sorted(set(int(v) for v in pid[own])); pos = {}; assert -1 not in spots, "a rim point without a place"
        for v in np.nonzero(own)[0]: pos.setdefault(int(pid[v]), P0[v])
        adj = {q: {} for q in spots}; tri = T0[skin[T0].all(1)]
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            u = tri[:, a_]; w = tri[:, b_]; m = own[u] & own[w]
            for q, r in zip(pid[u[m]].tolist(), pid[w[m]].tolist()):
                if q != r: d = float(np.linalg.norm(pos[q] - pos[r])); adj[q][r] = d; adj[r][q] = d
        A = min(spots, key=lambda q: pos[q][0]); B = max(spots, key=lambda q: pos[q][0])
        def way(ban):
            dist = {A: 0.0}; prev = {}; hq = [(0.0, A)]
            while hq:
                d, q = heapq.heappop(hq)
                if q == B: break
                if d > dist.get(q, 1e9): continue
                for r, l in adj[q].items():
                    if r in ban: continue
                    if d + l < dist.get(r, 1e9): dist[r] = d + l; prev[r] = q; heapq.heappush(hq, (d + l, r))
            if B not in dist: return None, float("nan")
            p = [B]
            while p[-1] != A: p.append(prev[p[-1]])
            return p[::-1], dist[B]
        a1, l1 = way(set()); assert a1 is not None, "the rim's ends are not joined along the rim"
        a2, l2 = way(set(a1[1:-1])); assert a2 is not None, "no second way from end to end along the rim: the walk cannot tell two arcs"
        my = lambda p: float(np.mean([pos[q][1] for q in p])); up_, lo_ = (a1, a2) if my(a1) > my(a2) else (a2, a1)
        def curve(p):
            xy = np.array(sorted((float(pos[q][0]), float(pos[q][1])) for q in p)); return lambda x: np.interp(x, xy[:, 0], xy[:, 1])
        cu, cl = curve(up_), curve(lo_); xa, xb = float(pos[A][0]), float(pos[B][0]); xs_ = np.linspace(xa, xb, 201); bad = xs_[cu(xs_) < cl(xs_) - 1e-9]
        midf = lambda x: (cu(x) + cl(x)) / 2; inx = skin & (P0[:, 0] >= xa) & (P0[:, 0] <= xb); upper = inx & (P0[:, 1] > midf(P0[:, 0])); lower = inx & ~upper
        stray = [q for q in spots if q not in set(a1) | set(a2)]; deg = [len(adj[q]) for q in spots]
        print("===== %s, %s, the pose %s" % (tier, glb, POSE))
        print("%s: the rim: %d points, %d places; joins between rim places %d; places with 0, 1, 2, 3 or more joins: %d, %d, %d, %d; the ends in the file at rest x %.1f and %.1f mm" % (
            tier, int(own.sum()), len(spots), sum(deg) // 2, deg.count(0), deg.count(1), deg.count(2), sum(1 for v in deg if v >= 3), xa * 1000, xb * 1000))
        print("%s: the UPPER arc: %d places, %.1f mm long, mean y %.1f mm; the LOWER arc: %d places, %.1f mm long, mean y %.1f mm; rim places on neither arc: %d; of 201 x between the ends, the upper arc stands under the lower at %d%s" % (
            tier, len(up_), (l1 if up_ is a1 else l2) * 1000, my(up_) * 1000, len(lo_), (l2 if up_ is a1 else l1) * 1000, my(lo_) * 1000, len(stray), len(bad), (" (x %.1f .. %.1f mm)" % (bad.min() * 1000, bad.max() * 1000)) if len(bad) else ""))
        print("%s: the slit's opening in the file at rest (upper arc less lower arc), mm, at 11 x from end to end: %s" % (tier, " ".join("%.1f:%.2f" % (x * 1000, (cu(x) - cl(x)) * 1000) for x in np.linspace(xa, xb, 11))))
        xa2, xb2 = float(P0[own, 0].min()), float(P0[own, 0].max()); nb = int(np.ceil((xb2 - xa2) / 0.003)); ed = np.linspace(xa2, xb2, nb + 1); cen = (ed[:-1] + ed[1:]) / 2; bi = np.clip(np.searchsorted(ed, P0[own, 0], side="right") - 1, 0, nb - 1); mids = np.full(nb, np.nan)
        for k in range(nb):
            y = P0[own, 1][bi == k]
            if len(y) >= 2: mids[k] = (y.max() + y.min()) / 2
        okb = ~np.isnan(mids); up2 = inx & (P0[:, 1] > np.interp(P0[:, 0], cen[okb], mids[okb])); oldlow = inx & ~up2
        print("%s: skin points between the ends: UPPER %d, LOWER %d; outside the ends (neither) %d. Of the rim's points: UPPER %d, LOWER %d. Against the second make's rule: UPPER here that it called lower %d; LOWER here that it called upper %d" % (
            tier, int(upper.sum()), int(lower.sum()), int((skin & ~inx).sum()), int((own & upper).sum()), int((own & lower).sum()), int((upper & oldlow).sum()), int((lower & ~oldlow).sum())))
    Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S
    ca, cb = int(np.floor(Xp[own].min())), int(np.floor(Xp[own].max())); ra, rb = int(np.floor(Yp[own].min())) - margin, int(np.floor(Yp[own].max())) + margin; lpx = {}; none = []; got = set(); votesof = {}
    for c in range(ca, cb + 1):
        ry, cx, tr, B = cells(ns, ra * S, (rb + 1) * S, c * S, c * S + S); near = tr[np.arange(len(tr)), np.argmax(B, 1)] if len(tr) else np.zeros(0, int)
        code = np.zeros(((rb + 1 - ra) * S, S), int); code[ry[upper[near]] - ra * S, cx[upper[near]] - c * S] = 1; code[ry[lower[near]] - ra * S, cx[lower[near]] - c * S] = 2; votes = {}
        for k in range(S):
            lo = np.nonzero(code[:, k] == 2)[0]
            if not len(lo): continue
            up = np.nonzero(code[:lo[0], k] == 1)[0]
            if not len(up): continue
            for i in (up[-1], lo[0]): votes[ra + int(i) // S] = votes.get(ra + int(i) // S, 0) + 1
        if not votes: none.append(c); continue
        best = max(votes.values()); lpx[c] = min(r for r, v in votes.items() if v == best); votesof[c] = best
    for c, r in lpx.items():
        ry, cx, tr, B = cells(ns, r * S, r * S + S, c * S, c * S + S)
        if len(tr): near = tr[np.arange(len(tr)), np.argmax(B, 1)]; got.update(int(v) for v in near[skin[near]])
    picked[vn] = got; rows = sorted(set(lpx.values())) or [-1]
    print("%s %s: 1 px is %.3f mm at the lips; columns x %d..%d (%d), rows searched y %d..%d; columns with a line's px %d, with no meeting %d %s; the line's px rows y %d..%d; places on the line's px %d (UPPER %d, LOWER %d, neither %d)" % (
        tier, vn, ns["mmpx"], ca, cb, cb - ca + 1, ra, rb, len(lpx), len(none), none, rows[0], rows[-1], len(got), sum(1 for v in got if upper[v]), sum(1 for v in got if lower[v]), sum(1 for v in got if not upper[v] and not lower[v])))
    print("   %s %s, the line's px row by column: %s" % (tier, vn, " ".join("%d:%d" % (c, r) for c, r in sorted(lpx.items()))))
    if vn == "seat":
        keep = ns; L0 = luma(HELD); R0 = reader(L0); dif = [(lpx[x] - R0["y1"][x - X0]) if x in lpx else None for x in range(X0, X0 + 40)]
        print("%s seat, against the px lips_line_rest.py takes for the line on the held still (its row y %d), columns x 624..663: the rule's row less the reader's row: %s (- = no meeting); the same row in %d of 40, within 1 row in %d, no meeting in %d" % (
            tier, R0["row"], " ".join("-" if d is None else "%+d" % d for d in dif), sum(1 for d in dif if d == 0), sum(1 for d in dif if d is not None and abs(d) <= 1), sum(1 for d in dif if d is None)))
        print("%s seat, columns x 637..647 (the lead's B5967 (2)): the rule's px lie on the reader's own row in %d of 11 columns; within 1 row in %d; no meeting in %d; on the one row the reader takes for the line (y %d) in %d of 11; the rule's row by column: %s; the reader's row by column: %s" % (
            tier, sum(1 for x in range(637, 648) if x in lpx and lpx[x] == R0["y1"][x - X0]), sum(1 for x in range(637, 648) if x in lpx and abs(lpx[x] - R0["y1"][x - X0]) <= 1), sum(1 for x in range(637, 648) if x not in lpx), R0["row"], sum(1 for x in range(637, 648) if lpx.get(x) == R0["row"]),
            " ".join(str(lpx[x]) if x in lpx else "-" for x in range(637, 648)), " ".join(str(R0["y1"][x - X0]) for x in range(637, 648))))
    del ns
ns = keep; n = ns["nHead"]; pid = ns["pid"]; cls = ns["cls"]; Craw = np.asarray(ns["Craw"]).astype(int); both = picked["seat"] | picked["close"]; grp = set(int(pid[v]) for v in both); assert -1 not in grp
allc = np.nonzero(np.isin(pid, list(grp)) & (pid >= 0))[0]; shaded = (Craw[allc] <= 20).all(1); paint = allc[~shaded]; P0 = ns["h"]["P"]
print("%s: places on a line's px: from the seat %d, from the close view %d, from both %d, either %d; with their copies across a seam %d points; shaded today and left %d; POINTS THIS RULE WOULD PAINT %d (UPPER %d, LOWER %d)" % (
    tier, len(picked["seat"]), len(picked["close"]), len(picked["seat"] & picked["close"]), len(both), len(allc), int(shaded.sum()), len(paint), int(upper[paint].sum()), int(lower[paint].sum())))
print("%s: of them by lip_shade.py's kinds: %s; they stand in the file at rest x %.1f .. %.1f mm, y %.1f .. %.1f mm" % (tier, "; ".join("%s %d" % (ns["CN"][k], int((cls[paint] == k).sum())) for k in range(6)), P0[paint, 0].min() * 1000, P0[paint, 0].max() * 1000, P0[paint, 1].min() * 1000, P0[paint, 1].max() * 1000))
first = np.array(json.load(open(recp))[tier]["painted"], int); print("%s: the second make painted %d points; in both paints %d; in the second make's alone %d; in this rule's alone %d" % (tier, len(first), len(set(first.tolist()) & set(paint.tolist())), len(set(first.tolist()) - set(paint.tolist())), len(set(paint.tolist()) - set(first.tolist()))))
c0 = Craw.astype(float) / 255.0; lin = ns["lin"]; enc = ns["enc"]; L0 = luma(HELD)


def summed(pts):
    c1 = c0.copy(); c1[pts] = np.round(Craw[pts] * FACTOR) / 255.0; Lf = L0.copy()
    for y in range(354, 379):
        for x in range(615, 671):
            u0 = unlit(ns, c0, x, y)
            if u0 == u0 and u0 > 0: Lf[y, x] = float(enc(lin(np.array(L0[y, x])) * (unlit(ns, c1, x, y) / u0)))
    return reader(Lf)


print(say("%s the held still of the placed pair, by the reader" % tier, reader(L0)))
print(say("%s THE SECOND MAKE as DRAWN (Report 235), by the reader" % tier, reader(luma(DRAWN))))
print(say("%s THE SECOND MAKE by the SUM" % tier, summed(first)))
print(say("%s THIS RULE'S PAINT by the SUM (no bar; nothing is made)" % tier, summed(paint)))
LD = luma(DRAWN); print("%s, the second make's drawn seat still at the join's rest, luma by px; columns x 634..652:" % tier)
for y in range(362, 370): print("   y %d: %s" % (y, " ".join("%3.0f" % LD[y, x] for x in range(634, 653))))
