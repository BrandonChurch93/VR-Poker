#!/usr/bin/env python3
"""line_meet_look.py <tier> <placed head file> <record json of line_paint.py>
A read for the lead's ruling on a second make of the trial "line paint" (Reports 231, 232). It MAKES NOTHING and moves no file.
The fault of the first make's rule: "lower" was told by jawOpen's move (over 4 mm down), which on film also holds the upper lip's sides.
Here "upper" and "lower" are told by the file at rest, which no shape moves:
  the rim = lip_shade.py's line's own points (skin), as they stand in the file at rest; its two ends = its least and greatest x;
  in bins of 3 mm of x between the ends, the slit's middle = half way between the rim's greatest and least y of that bin (a bin with under 2 rim
  points takes its neighbours' by a straight line); a skin point between the ends is UPPER if it stands above the slit's middle at its x, else LOWER;
  a skin point outside the ends is neither.
With that, by shade_sum.py's own raster at the join's rest (step C's page pose), seat and close view: rule 3 and 4 of line_paint.bars.txt unchanged
(the line's px of a px column = the ONE px row holding most of the meeting cells), the places on the line's px (rule 5), and how they stand against
the px that lips_line_rest.py itself takes for the line on the held still of the placed pair (least luma within 2 rows of its row).
Then a SUM, no bar: the held seat still times the raster's unlit change px by px over x 615..670, y 354..378, read by lips_line_rest.py's whole
recipe (its row chosen anew). The sum is printed first for the FIRST make's paint beside what was drawn of it (Report 232), so that it is known how
far the sum may be trusted, then for the paint this rule would lay. No line is cut."""
import sys, io, json, contextlib, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier, glb, recp = sys.argv[1:4]; assert "references/approved" not in glb
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAMS = (("seat", "0,1.25,0.898,-0.859,1.23,0,70", 3), ("close", "0,1.25,0.898,-0.827,1.26,0,13.3", 18)); W709 = np.array([0.2126, 0.7152, 0.0722])
POSE = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); HELD = "/tmp/vh/joinrest/L_C_%s/vince_%s_seat_rest.png" % (tier, tier); DRAWN = "/tmp/vh/linepaint/J_C_%s/vince_%s_seat_rest.png" % (tier, tier)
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
        xa, xb = float(P0[own, 0].min()), float(P0[own, 0].max()); nb = int(np.ceil((xb - xa) / 0.003)); ed = np.linspace(xa, xb, nb + 1); cen = (ed[:-1] + ed[1:]) / 2; bi = np.clip(np.searchsorted(ed, P0[own, 0], side="right") - 1, 0, nb - 1); mids = np.full(nb, np.nan); tab = []
        for k in range(nb):
            y = P0[own, 1][bi == k]
            if len(y) >= 2: mids[k] = (y.max() + y.min()) / 2
            tab.append("%.1f:%d:%s" % (cen[k] * 1000, len(y), ("%.1f/%.1f" % (y.min() * 1000, y.max() * 1000)) if len(y) else "-"))
        okb = ~np.isnan(mids); midf = lambda x: np.interp(x, cen[okb], mids[okb]); inx = skin & (P0[:, 0] >= xa) & (P0[:, 0] <= xb); upper = inx & (P0[:, 1] > midf(P0[:, 0])); lower = inx & ~upper
        Jy = ns["Jm"][:, 1]; oldlow = skin & (Jy < -0.004)
        print("===== %s, %s, the pose %s" % (tier, glb, POSE))
        print("%s: the rim: %d points; its ends in the file at rest x %.1f and %.1f mm; %d bins of %.2f mm, with 2 rim points or more: %d" % (tier, int(own.sum()), xa * 1000, xb * 1000, nb, (xb - xa) / nb * 1000, int(okb.sum())))
        print("%s: by bin, middle x mm : rim points : least y / greatest y mm: %s" % (tier, " ".join(tab)))
        print("%s: skin points between the ends: UPPER %d, LOWER %d; outside the ends (neither) %d. Of the rim's points: UPPER %d, LOWER %d. Against the first make's rule: UPPER here that it called lower %d; LOWER here that it called upper %d" % (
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
    del ns
ns = keep; n = ns["nHead"]; pid = ns["pid"]; cls = ns["cls"]; Craw = np.asarray(ns["Craw"]).astype(int); both = picked["seat"] | picked["close"]; grp = set(int(pid[v]) for v in both); assert -1 not in grp
allc = np.nonzero(np.isin(pid, list(grp)) & (pid >= 0))[0]; shaded = (Craw[allc] <= 20).all(1); paint = allc[~shaded]; P0 = ns["h"]["P"]
print("%s: places on a line's px: from the seat %d, from the close view %d, from both %d, either %d; with their copies across a seam %d points; shaded today and left %d; POINTS THIS RULE WOULD PAINT %d (UPPER %d, LOWER %d)" % (
    tier, len(picked["seat"]), len(picked["close"]), len(picked["seat"] & picked["close"]), len(both), len(allc), int(shaded.sum()), len(paint), int(upper[paint].sum()), int(lower[paint].sum())))
print("%s: of them by lip_shade.py's kinds: %s; they stand in the file at rest x %.1f .. %.1f mm, y %.1f .. %.1f mm" % (tier, "; ".join("%s %d" % (ns["CN"][k], int((cls[paint] == k).sum())) for k in range(6)), P0[paint, 0].min() * 1000, P0[paint, 0].max() * 1000, P0[paint, 1].min() * 1000, P0[paint, 1].max() * 1000))
first = np.array(json.load(open(recp))[tier]["painted"], int); print("%s: the first make painted %d points; in both paints %d; in the first alone %d; in this rule's alone %d" % (tier, len(first), len(set(first.tolist()) & set(paint.tolist())), len(set(first.tolist()) - set(paint.tolist())), len(set(paint.tolist()) - set(first.tolist()))))
c0 = Craw.astype(float) / 255.0; lin = ns["lin"]; enc = ns["enc"]; L0 = luma(HELD)


def summed(pts):
    c1 = c0.copy(); c1[pts] = np.round(Craw[pts] * FACTOR) / 255.0; Lf = L0.copy()
    for y in range(354, 379):
        for x in range(615, 671):
            u0 = unlit(ns, c0, x, y)
            if u0 == u0 and u0 > 0: Lf[y, x] = float(enc(lin(np.array(L0[y, x])) * (unlit(ns, c1, x, y) / u0)))
    return reader(Lf)


print(say("%s the held still of the placed pair, by the reader" % tier, reader(L0)))
print(say("%s THE FIRST MAKE as DRAWN (Report 232), by the reader" % tier, reader(luma(DRAWN))))
print(say("%s THE FIRST MAKE by the SUM" % tier, summed(first)))
print(say("%s THIS RULE'S PAINT by the SUM (no bar; nothing is made)" % tier, summed(paint)))
