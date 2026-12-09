#!/usr/bin/env python3
"""chin_strip.py <pair folder> <work of lip_crest_lit.sh on that pair> <spec json> <k for film,k for rough> [<out folder> [json]]

The chin strip's trial (lead's B4205 (3)), print first. The line at which the chin's light begins at the laugh's still
is held by one row of thin triangles (scratch/chin_line_tris.py): across it the stored normals of its two point rows
differ by about 31 degrees over about 7 px, and under it lies a patch whose normals hardly differ (one Lum for many
rows). The trial: in jawOpen alone, the strip's lower row of points slides down along the patch under it, so that at the
laugh's still (jawOpen 0.36) the strip stands k times as tall in each column; the same normals then turn over k times
the rows. No rest place moves, no normal, no triangle, no other shape; each changed point already has its place in
jawOpen's list, so no byte is added to either file.

Printed for each tier, before and after, by the triangles alone (the stored normal at each px of a column, taken from
the front triangle of the skin that holds the px): the strip's height in px; the greatest turn of the normal between
two rows on the way down from the strip's top (degrees a row); the rows the normal takes from a tenth to nine tenths
of its whole turn, over the opening's width as chin_line_row.py takes it; and the flat patch under the strip: the
longest run of rows in which the normal turns under 0.25 degrees a row. Beside them from the pair's own still (before
only; after comes with the draw): the steepest climb of Lum between two rows and the longest run of rows under it
whose Lum stays within 1.0 of the run's first row. Then the points moved with their jawOpen moves in mm, the share of
the way to the points under them at jawOpen 0.36 and at 1, whether any triangle turns its face at the laugh or at
jawOpen alone at 1, and whether any moved point lies in the band of the test's rows A and B.
With <out folder> the pair is written there and read back."""
import hashlib, json, os, shutil, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}
pair, work, specf = sys.argv[1], sys.argv[2], sys.argv[3]; KS = dict(zip(("film", "rough"), (float(v) for v in sys.argv[4].split(",")))); out = sys.argv[5] if len(sys.argv) > 5 else None; recp = sys.argv[6] if len(sys.argv) > 6 else None
spec = json.load(open(specf)); W = spec["shapes"]; JAW = W["jawOpen"]; X0, X1, Y0, Y1 = 430, 600, 570, 640; TCAP = 0.20
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def normals(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; ac = g["accessors"][g["meshes"][head["mesh"]]["primitives"][0]["attributes"]["NORMAL"]]; bv = g["bufferViews"][ac["bufferView"]]
    return unit(np.frombuffer(raw, "<f4", ac["count"] * 3, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, 3).astype(float))
def front(p, tri, part):
    T = tri[(part[tri] == 0).all(1)]; q = p[T]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]); return T[ar < 0]
def column(p, T, Ns, X, ya, yb, off=0.0):
    """the stored normal at each row of column X from ya to yb: the nearest front triangle that holds the px; with it the triangle's number in T"""
    q = p[T]; m = np.nonzero((q[:, :, 0].min(1) <= X + 0.5) & (q[:, :, 0].max(1) >= X + 0.5) & (q[:, :, 1].max(1) >= ya) & (q[:, :, 1].min(1) <= yb + 1))[0]; N = np.full((yb - ya + 1, 3), np.nan); K = np.full(yb - ya + 1, -1)
    for r, y in enumerate(range(ya, yb + 1)):
        best = None; y = y + off
        for t in m:
            a, b, c = q[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(den) < 1e-12: continue
            w0 = ((b[1] - c[1]) * (X + 0.5 - c[0]) + (c[0] - b[0]) * (y + 0.5 - c[1])) / den; w1 = ((c[1] - a[1]) * (X + 0.5 - c[0]) + (a[0] - c[0]) * (y + 0.5 - c[1])) / den; w2 = 1 - w0 - w1
            if min(w0, w1, w2) < -1e-9: continue
            z = w0 * a[2] + w1 * b[2] + w2 * c[2]
            if best is None or z < best[0]: best = (z, t, (w0, w1, w2))
        if best: _, t, w = best; N[r] = unit(w[0] * Ns[T[t, 0]] + w[1] * Ns[T[t, 1]] + w[2] * Ns[T[t, 2]]); K[r] = t
    return N, K
def turn(N):
    d = np.degrees(np.arccos(np.clip((N[1:] * N[:-1]).sum(1), -1, 1))); return np.where(np.isnan(d), 0.0, d)
def longest(ok):
    best = run = 0
    for v in ok:
        run = run + 1 if v else 0; best = max(best, run)
    return best
def edges_of(T, grp):
    nb = {}
    for t in T:
        G = grp[t]
        for i, j in ((0, 1), (1, 2), (2, 0)): nb.setdefault(int(G[i]), set()).add(int(G[j])); nb.setdefault(int(G[j]), set()).add(int(G[i]))
    return nb
def patch(src, dst, new):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
    ac = G["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac; sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]
    ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
    for i, v in new.items():
        slot = np.nonzero(ix == i)[0]; assert len(slot) == 1, "point %d has no place in jawOpen's list" % i
        o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + 12 * int(slot[0]); raw[o:o + 12] = np.asarray(v, "<f4").tobytes()
    open(dst, "wb").write(bytes(raw))
def sparse_has(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"]); ac = G["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]
    if "sparse" not in ac: return None
    sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; return set(np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int).tolist())
def band(g, pt):
    P, part = g["P"], g["part"]; lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb
REC = {}
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; pt = A.parts(g); grp = pt["grp"]; Ns = normals(f); Q = A.lay(g, W); p = A.proj(Q, spec["world"], spec["cam"]); T = front(p, tri, part)
    a = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float); L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    # the line's triangles: in every second column the front triangle that holds the row of the steepest climb of Lum
    hit = {}; lineRow = {}; k = KS[tier]
    for X in range(X0, X1 + 1):
        d = L[Y0 + 1:Y1 + 1, X] - L[Y0:Y1, X]; r = Y0 + int(d.argmax()); lineRow[X] = (r, float(d.max())); N, K = column(p, T, Ns, X, r, r, 0.5)   # the edge between rows r and r + 1
        if K[0] >= 0: hit[int(K[0])] = hit.get(int(K[0]), 0) + 1
    S = sorted(t for t, n in hit.items() if n >= 3); tops = {}; bots = {}
    for t in S:
        G = grp[T[t]]; ys = p[G, 1]; tops.setdefault(int(G[ys.argmin()]), []).append(float(ys.max() - ys.min())); bots.setdefault(int(G[ys.argmax()]), []).append(float(ys.max() - ys.min()))
    sgs = {int(grp[i]) for t in S for i in T[t]}; lower = sorted(set(bots) - set(tops)); upper = sorted(set(tops) - set(bots)); mixed = sorted(sgs - set(lower) - set(upper))
    print("%s (k %.2f): %d triangles hold the line in columns %d to %d (each in 3 columns or more); they stand %.1f px tall (median, top point to lowest); their %d places: %d only ever the top of one (upper row), %d only ever the lowest (lower row), %d both or neither (not moved)" % (tier, k, len(S), X0, X1, np.median([max(p[grp[T[t]], 1]) - min(p[grp[T[t]], 1]) for t in S]), len(sgs), len(upper), len(lower), len(mixed)))
    nb = edges_of(T, grp); new = {}; rows = []; Q1 = Q.copy(); J = g["T"]["jawOpen"]; J1 = J.copy()
    for i in lower:
        h = float(np.median(bots[i])); under = [j for j in nb.get(i, ()) if j not in sgs and p[j, 1] > p[i, 1] + 1.0]
        if not under: rows.append((i, h, None)); continue
        m = (Q[under] - Q[i]).mean(0); dy = float(A.proj((Q[i] + m)[None], spec["world"], spec["cam"])[0, 1] - p[i, 1]); t = min((k - 1) * h / dy, TCAP) if dy > 0 else 0.0
        dJ = (t * m / JAW); v = (J[i] + dJ).astype("<f4")
        for q in np.nonzero(grp == i)[0]: new[int(q)] = v; J1[q] = v.astype(float); Q1[q] = Q[q] + JAW * (v.astype(float) - J[q])
        rows.append((i, h, (len(under), dy, t, t / JAW, np.linalg.norm(t * m) * 1000, J[i] * 1000, v.astype(float) * 1000, (k - 1) * h, t * dy)))
    p1 = A.proj(Q1, spec["world"], spec["cam"]); T1 = front(p1, tri, part); has = sparse_has(f); lack = [q for q in new if has is not None and q not in has]
    print("   lower row's places and their slide (the share of the way to the places under them is held at %.2f at the laugh):" % TCAP)
    for i, h, r in rows:
        if r is None: print("     %d: its triangle %.1f px tall; not moved (no place under it outside the strip)" % (i, h)); continue
        print("     %d (%d at its place): its triangle %.1f px tall; %d places under it, their middle %.1f px down; asked %.1f px, slides %.1f px = %.2f of the way at the laugh (%.2f mm), %.2f at jawOpen 1; jawOpen's move (%.2f, %.2f, %.2f) -> (%.2f, %.2f, %.2f) mm" % (i, int((grp == i).sum()), h, r[0], r[1], r[7], r[8], r[2], r[4], r[3], *r[5], *r[6]))
    print("   points changed: %d; without a place in jawOpen's list (would add bytes): %d %s" % (len(new), len(lack), lack if lack else ""))
    # columns before and after by the triangles; Lum of the still before
    cols = []; key = lambda TT, t: tuple(sorted(grp[TT[t]].tolist())); SK = {key(T, t) for t in S}
    for X in range(X0 + 5, X1 + 1, 5):
        r, c = lineRow[X]; one = {}
        for tag, pp, TT in (("before", p, T), ("after", p1, T1)):
            N, K = column(pp, TT, Ns, X, r - 8, r + 45); d = turn(N); w = d[:38]; cum = np.cumsum(w); lo, hi = 0.1 * cum[-1], 0.9 * cum[-1]; kline = key(TT, K[8]) if K[8] >= 0 else None; kline = kline if tag == "before" else one["_k"]; one["_k"] = kline
            strip = [j for j, t in enumerate(K) if t >= 0 and key(TT, t) == kline]; st = [j for j, t in enumerate(K) if t >= 0 and key(TT, t) in SK]; end = (st[-1] + 1) if st else 9
            one[tag] = {"lineTrianglePx": len(strip), "stripPx": len(st), "greatestTurnADegRow": round(float(w.max()), 2), "turnInTheLineTriangleDegRow": round(float(np.mean(d[strip[0]:strip[-1]])) if len(strip) > 1 else 0.0, 2), "rows10to90": int((cum >= hi).argmax() - (cum >= lo).argmax()), "flatRows": longest(d[end:] < 0.25), "wholeTurn": round(float(cum[-1]), 1)}
        fl = 0; y = r + 1
        while y < r + 45:
            e = y
            while e + 1 < r + 46 and abs(L[e + 1, X] - L[y, X]) <= 1.0: e += 1
            fl = max(fl, e - y + 1); y = e + 1
        one.pop("_k"); one["still"] = {"lineRow": r, "steepestClimbLum": round(c, 1), "flatRowsLum": fl}; cols.append((X, one))
    for X, o in cols[::2]:
        print("   x %d: line at row %d (climb %.0f Lum in a row; flat run under it %d rows by Lum); the line's triangle %d -> %d px tall here, the normal turns %.2f -> %.2f degrees a row in it; greatest turn in rows -8 to +30: %.2f -> %.2f; 10 to 90 of that turn in %d -> %d rows; flat patch under the strip %d -> %d rows" % (X, o["still"]["lineRow"], o["still"]["steepestClimbLum"], o["still"]["flatRowsLum"], o["before"]["lineTrianglePx"], o["after"]["lineTrianglePx"], o["before"]["turnInTheLineTriangleDegRow"], o["after"]["turnInTheLineTriangleDegRow"], o["before"]["greatestTurnADegRow"], o["after"]["greatestTurnADegRow"], o["before"]["rows10to90"], o["after"]["rows10to90"], o["before"]["flatRows"], o["after"]["flatRows"]))
    md = lambda tag, kk: float(np.median([o[tag][kk] for _, o in cols])); summ = {kk: [md("before", kk), md("after", kk)] for kk in ("lineTrianglePx", "turnInTheLineTriangleDegRow", "greatestTurnADegRow", "rows10to90", "flatRows")}; summ["stillSteepestClimbLumMedian"] = md("still", "steepestClimbLum"); summ["stillFlatRowsLumMedian"] = md("still", "flatRowsLum")
    print("   %s, medians over %d columns: the line's triangle %.1f -> %.1f px; the normal's turn in it %.2f -> %.2f degrees a row; greatest turn %.2f -> %.2f; 10 to 90 of the turn in %.1f -> %.1f rows; flat patch %.1f -> %.1f rows; from the still before: steepest climb %.1f Lum a row, flat run %.1f rows by Lum" % (tier, len(cols), *summ["lineTrianglePx"], *summ["turnInTheLineTriangleDegRow"], *summ["greatestTurnADegRow"], *summ["rows10to90"], *summ["flatRows"], summ["stillSteepestClimbLumMedian"], summ["stillFlatRowsLumMedian"]))
    # no face turned
    fnrm = lambda X_: np.cross(X_[tri[:, 1]] - X_[tri[:, 0]], X_[tri[:, 2]] - X_[tri[:, 0]]); sk = (part[tri] == 0).all(1); touched = np.isin(tri, list(new)).any(1) & sk
    def faces(wts, tag):
        A0 = P.copy(); A1 = P.copy()
        for nm, v in wts.items():
            if nm in g["T"]: A0 = A0 + v * g["T"][nm]; A1 = A1 + v * (J1 if nm == "jawOpen" else g["T"][nm])
        n0, n1 = fnrm(A0)[touched], fnrm(A1)[touched]; ang = np.degrees(np.arccos(np.clip((unit(n0) * unit(n1)).sum(1), -1, 1))); ar = np.linalg.norm(n1, axis=1) / np.maximum(np.linalg.norm(n0, axis=1), 1e-18)
        print("   %s: of %d triangles at the moved points, turned over 90 degrees from before: %d; greatest turn %.1f degrees; least area as a share of before %.2f, greatest %.2f" % (tag, int(touched.sum()), int((ang > 90).sum()), ang.max() if len(ang) else 0, ar.min() if len(ar) else 1, ar.max() if len(ar) else 1)); return int((ang > 90).sum())
    t0 = faces(W, "the laugh"); t1 = faces({"jawOpen": 1.0}, "jawOpen alone at 1"); inb = band(g, pt); print("   moved points in the band of the test's rows A and B: %d" % int(inb[list(new)].sum()))
    REC[tier] = {"lineTriangles": len(S), "k": k, "upperRowPlaces": len(upper), "lowerRowPlaces": len(lower), "pointsChanged": len(new), "pointsWithoutAPlaceInJawOpensList": len(lack), "mediansBeforeAndAfter": summ, "trianglesTurnedOver90": {"theLaugh": t0, "jawOpenAloneAt1": t1}, "movedPointsInTheBandOfRowsAAndB": int(inb[list(new)].sum())}
    if out:
        os.makedirs(out, exist_ok=True); dst = "%s/vince-head.%s.glb" % (out, tier); patch(f, dst, new); g2 = LT.load(dst); blob = lambda x: subprocess.check_output(["git", "hash-object", os.path.abspath(x)]).decode().strip(); TT_ = g["T"]
        REC[tier]["file"] = {"bytesBeforeAndAfter": [os.path.getsize(f), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [blob(f), blob(dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest(), "restPlacesMoved": int((g2["P"] != P).any(1).sum()), "shapesWhoseMovesChanged": sorted(n for n in TT_ if not np.array_equal(g2["T"][n], TT_[n])), "pointsWhoseMoveChanged": int(sum((g2["T"][n] != TT_[n]).any(1).sum() for n in TT_)), "trianglesChanged": int((g2["tri"] != tri).any(1).sum()), "readBackEqualsThePlan": bool(np.array_equal(g2["T"]["jawOpen"], J1.astype("<f4").astype(float)))}
        print("   written and read back:", json.dumps(REC[tier]["file"]))
if out and os.path.exists(pair + "/fit_head.json"): shutil.copyfile(pair + "/fit_head.json", out + "/fit_head.json")
if recp:
    git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    json.dump({"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "pairRead": pair, "k": KS, "theShareOfTheWayHeldAt": TCAP, "tiers": REC}, open(recp, "w"), indent=1)
