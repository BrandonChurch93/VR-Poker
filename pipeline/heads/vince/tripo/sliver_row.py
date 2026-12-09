#!/usr/bin/env python3
"""sliver_row.py (lead's B4116): whose px the black slivers between the upper lip and the upper teeth are, at the
laugh's still.
   python3 sliver_row.py <pair folder> <work of lip_crest_lit.sh on that pair (lit/)> <spec json: shapes, world, cam> [share of the lip's Lum, 0.4] [x0,x1,y0,y1 of the still, 440,720,430,500] [out json]
Reader ka7 on sheet m290 (STATED there): in the rough's close cell 49 px in 29 columns at the junction of lip and teeth
under 0.4 of the lip's Lum, least Lum 2, seen as two short black dashes; the copy 0 px.
The paint's colours run into each other from point to point and mix at edges, so it cannot own a sliver two px tall.
Here the pair's own file is laid with the weights the page laid and seen by the still's eye (at_still.py), and every
triangle that faces the eye is drawn into the box, nearest first: each px gets the one triangle in front at its middle.
A triangle is: skin before the line (no point of extras.skinBehindTheLips), skin at the line (some points behind, some
not), skin behind the lips (all three behind), or a part of the mouth's piece by the file's own part numbers.
The reader's rule on that picture: in every column that holds upper teeth, the tooth's top is the first upper-teeth px
from above; the lip's edge is the last px of skin before or at the line above it; the junction runs from one row over
the lip's edge to one row under the tooth's top; the lip's Lum is the median Lum (lit still) of the 6 px of the lip
over the edge. A junction px under the share of the lip's Lum is a sliver px, given to its triangle's kind.
Then, with the skin taken away (the mouth's piece drawn alone): how many rows of the tooth's own top the lip's edge
hides, in the columns with a sliver and in those without, and what the piece shows in the 6 px over the tooth's top
in the sliver's columns (gums, or its dark inside).
Last, the triangles that own the px between the lip's edge and the tooth's top, point by point: what each point is,
where it stands at the still, how far the laugh lifts it and how much of that is jawOpen's.
With a sixth word (an out json) the row is written: 0 px a tier is the bar (the copy's count by the reader).
First line a tier: how many px of the box the drawing here and the page's paint agree on (teeth or not), which says how
far this drawing is off the page."""
import sys, json, os, subprocess, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
pair, work, specf = sys.argv[1:4]; share = float(sys.argv[4]) if len(sys.argv) > 4 else 0.4; x0, x1, y0, y1 = [int(v) for v in (sys.argv[5] if len(sys.argv) > 5 else "440,720,430,500").split(",")]; spec = json.load(open(specf))
outf = sys.argv[6] if len(sys.argv) > 6 else None; REC = {}
for tier in ("film", "rough"):
    g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); part, tri = g["part"], g["tri"]; num = g["extras"]["partNumbers"]; names = {v: k for k, v in num.items()}; pt = A.parts(g); sb = pt["sb"]
    p = A.proj(A.lay(g, spec["shapes"]), spec["world"], spec["cam"]); a, b, c = p[tri[:, 0]], p[tri[:, 1]], p[tri[:, 2]]
    area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    box = (np.minimum(np.minimum(a[:, 0], b[:, 0]), c[:, 0]) < x1) & (np.maximum(np.maximum(a[:, 0], b[:, 0]), c[:, 0]) > x0) & (np.minimum(np.minimum(a[:, 1], b[:, 1]), c[:, 1]) < y1) & (np.maximum(np.maximum(a[:, 1], b[:, 1]), c[:, 1]) > y0)
    sk = (part[tri] == num["skin"]).all(1); front = area * np.sign(np.median(area[sk & (g["P"][tri].mean(1)[:, 2] > 0.05)])) > 0   # the skin of the face's front faces the eye
    H, W = y1 - y0, x1 - x0; zb = np.full((H, W), np.inf); own = np.full((H, W), -1); zp = np.full((H, W), np.inf); ownP = np.full((H, W), -1); ownF = np.full((H, W), -1); yy, xx = np.mgrid[0:H, 0:W]; X = xx + x0 + 0.5; Y = yy + y0 + 0.5
    KIND = ["skin before the line", "skin at the line (its edge triangles)", "skin behind the lips"]
    for f in np.nonzero(box & front)[0]:
        A0, B0, C0 = a[f], b[f], c[f]; d = area[f]
        if abs(d) < 1e-9: continue
        w1 = ((X - A0[0]) * (C0[1] - A0[1]) - (Y - A0[1]) * (C0[0] - A0[0])) / d; w2 = ((B0[0] - A0[0]) * (Y - A0[1]) - (B0[1] - A0[1]) * (X - A0[0])) / d; w0 = 1 - w1 - w2
        m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not m.any(): continue
        z = 1 / (w0 / A0[2] + w1 / B0[2] + w2 / C0[2])
        if sk[f]: k = 2 if sb[tri[f]].all() else 1 if sb[tri[f]].any() else 0
        else: k = 10 + int(part[tri[f]].max()); mp = m & (z < zp); zp[mp] = z[mp]; ownP[mp] = k   # the mouth's piece drawn alone, the skin taken away
        m &= z < zb; zb[m] = z[m]; own[m] = k; ownF[m] = f
    lit = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float)[y0:y1, x0:x1]; L = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
    pa = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[y0:y1, x0:x1]; red = (pa[..., 0] - pa[..., 1] > 110) & (pa[..., 0] - pa[..., 2] > 110); ut = own == 10 + num["teeth_upper"]
    print("%s: box x %d to %d, y %d to %d; upper teeth px here %d, in the page's paint %d, both %d (%.3f of either)" % (tier, x0, x1, y0, y1, int(ut.sum()), int(red.sum()), int((ut & red).sum()), (ut & red).sum() / max((ut | red).sum(), 1)))
    Q = A.lay(g, spec["shapes"]); tris = set(); cnt = {}; cols = 0; scol = 0; least = 255.0; xs = []; ys = []; between = {}; cover = {True: [], False: []}; over = {}; utp = ownP == 10 + num["teeth_upper"]
    for x in range(W):
        t = np.nonzero(ut[:, x])[0]
        if not len(t): continue
        top = int(t.min()); lip = np.nonzero(own[:top, x] <= 1)[0]; lip = lip[own[lip, x] >= 0]
        if not len(lip) or top - lip.max() > 30: continue
        e = int(lip.max()); lr = float(np.median(L[max(e - 5, 0):e + 1, x])); cols += 1; zr = np.arange(max(e - 1, 0), min(top + 2, H)); d = zr[L[zr, x] < share * lr]; scol += bool(len(d))
        for y in range(e + 1, top): between[own[y, x]] = between.get(own[y, x], 0) + 1; tris.add(int(ownF[y, x]))
        tp = int(np.nonzero(utp[:, x])[0].min()); cover[bool(len(d))].append(e - tp + 1)
        if len(d):
            for y in range(max(tp - 6, 0), tp): over[ownP[y, x]] = over.get(ownP[y, x], 0) + 1
        for y in d: cnt[own[y, x]] = cnt.get(own[y, x], 0) + 1; least = min(least, L[y, x]); xs.append(x + x0); ys.append(int(y) + y0)
    nm = lambda k: KIND[k] if 0 <= k < 3 else "nothing of the head's file" if k < 0 else "the mouth's piece: %s (part %d)" % (names.get(k - 10, "?"), k - 10)
    n = sum(cnt.values()); print("   columns with upper teeth under the lip %d; sliver px (junction px under %.2f of the lip's Lum) %d in %d columns%s" % (cols, share, n, scol, "" if not n else "; least Lum %.1f; x %d to %d, y %d to %d of the still" % (least, min(xs), max(xs), min(ys), max(ys))))
    for k in sorted(cnt, key=lambda k: -cnt[k]): print("      %-46s %4d px (%.3f)" % (nm(k), cnt[k], cnt[k] / n))
    for b_ in (True, False):
        if cover[b_]: v = np.array(cover[b_]); print("   rows of the tooth's own top that the lip hides (the lip's edge less the tooth's top with the skin taken away; under 1 = the top stands free) in the %d columns %s a sliver: median %.1f, least %d, greatest %d; columns under 1: %d" % (len(v), "with" if b_ else "without", float(np.median(v)), v.min(), v.max(), int((v < 1).sum())))
    if over: print("   with the skin taken away, the 6 px over the tooth's top in the sliver's columns, by kind: " + "; ".join("%s %d" % (nm(k), v) for k, v in sorted(over.items(), key=lambda v: -v[1])))
    held = []
    for f in sorted(tris):
        print("   triangle %d of those px: " % f + "; ".join("point %d (%s) at px (%.0f, %.0f), up by %.2f mm at the laugh, of that jawOpen %.2f mm" % (i, "skin behind the lips" if part[i] == num["skin"] and sb[i] else names.get(int(part[i]), "?"), p[i, 0], p[i, 1], (Q[i, 1] - g["P"][i, 1]) * 1000, spec["shapes"].get("jawOpen", 0) * g["T"]["jawOpen"][i, 1] * 1000) for i in tri[f]))
        held.append({"triangle": int(f), "points": [{"point": int(i), "kind": "skin behind the lips" if part[i] == num["skin"] and sb[i] else names.get(int(part[i]), "?"), "px": [round(float(p[i, 0]), 1), round(float(p[i, 1]), 1)], "upAtTheLaughMm": round(float(Q[i, 1] - g["P"][i, 1]) * 1000, 2), "ofThatJawOpenMm": round(float(spec["shapes"].get("jawOpen", 0) * g["T"]["jawOpen"][i, 1]) * 1000, 2)} for i in tri[f]]})
    REC[tier] = {"columnsWithUpperTeethUnderTheLip": cols, "sliverPx": n, "sliverColumns": scol, "leastLum": None if not n else round(float(least), 1), "sliverPxByKind": {nm(k): v for k, v in cnt.items()}, "pxBetweenTheLipsEdgeAndTheToothsTopByKind": {nm(k): v for k, v in between.items()},
                 "rowsOfTheToothsTopTheLipHides": {("withASliver" if b_ else "without"): {"columns": len(cover[b_]), "median": float(np.median(cover[b_])), "least": int(min(cover[b_]))} for b_ in (True, False) if cover[b_]}, "theTrianglesOfThePxBetween": held,
                 "upperTeethPxHere": int(ut.sum()), "inThePagesPaint": int(red.sum()), "both": int((ut & red).sum()), "barPx": 0, "met": n == 0}
    print("   px that stand between the lip's edge and the tooth's top in those columns, by kind: " + ("none" if not between else "; ".join("%s %d" % (nm(k), v) for k, v in sorted(between.items(), key=lambda v: -v[1]))))
if outf:
    here = os.path.dirname(os.path.abspath(__file__)); git = lambda *a: subprocess.run(["git", "-C", here, *a], capture_output=True, text=True).stdout.strip(); ch = git("status", "--porcelain")
    blob = lambda t: subprocess.run(["git", "hash-object", "%s/vince-head.%s.glb" % (pair, t)], capture_output=True, text=True).stdout.strip()
    json.dump({"what": "The black slivers between the upper lip and the upper teeth at the laugh's still (reader ka7 on sheet m290; lead's B4116), counted by the reader's rule and given to the triangle in front at each px; see the tool's own text.", "theRow": "0 px under %.2f of the lip's Lum at the junction of lip and teeth at this frame, both tiers" % share,
               "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not ch else "%d +changes" % len(ch.splitlines()), "headMirrored": False, "thePair": {t: {"blob": blob(t), "bytes": os.path.getsize("%s/vince-head.%s.glb" % (pair, t))} for t in ("film", "rough")},
               "still": {"spec": os.path.basename(specf), "boxOfTheStill": [x0, x1, y0, y1], "w": 1280, "h": 720}, "tiers": REC, "met": {t: REC[t]["met"] for t in REC}, "notMet": [t for t in REC if not REC[t]["met"]]}, open(outf, "w"), indent=1)
    print("wrote", outf, "| NOT MET:", [t for t in REC if not REC[t]["met"]])
