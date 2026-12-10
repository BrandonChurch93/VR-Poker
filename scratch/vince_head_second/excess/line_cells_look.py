"""line_cells_look.py <made rough head file> <record json of line_paint2.py>
Step 1 of the lead's B5968 (2): a READ of the second make's rough head at the join's rest from the seat, by the raster's sub-samples. It MAKES
NOTHING, writes no file, draws nothing. The raster is shade_sum.py's own lines (8 x 8 cells a px, nearest wins; the stick, the body, the room and
the light are NOT drawn), taken from that file as line_rim_look.py takes them, with the seat's camera and the join's rest pose of step C.
For each px x 637..647 on y 365 and y 366: of its 64 cells, how many show a triangle of the head with 3, 2, 1 or 0 PAINTED points (painted = the
75 points of the record), split by the triangle's part (skin, or another part by its name), and how many show no triangle; the paint's own share
of the px (the mean over its cells of the painted points' weight in the cell: 1 = all the colour comes from painted points); the px's unlit luma
by the sum (as sRGB of 255) and the luma DRAWN in the second make's seat still. Then the points of those triangles by number: painted or not,
the colour the file holds, lip_shade.py's kind, and in how many cells of the 22 px each has a part.
Then the lead's sum (B5968 (3)): over the px x 644..647 on both rows, the share of the cells that show a triangle which lie on triangles with 3
painted points, and with 2, 1 or 0; printed also over the cells of the skin alone and beside x 637..643. No line is cut."""
import sys, io, json, contextlib
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
glb, recp = sys.argv[1:3]; assert "references/approved" not in glb; tier = "rough"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAM = "0,1.25,0.898,-0.859,1.23,0,70"; W709 = np.array([0.2126, 0.7152, 0.0722]); POSE = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier)
DRAWN = "/tmp/vh/linepaint2/J_C_%s/vince_%s_seat_rest.png" % (tier, tier); XS = list(range(637, 648)); YS = (365, 366)
ns = {}; old = sys.argv; sys.argv = ["x", glb, POSE, "t", "0,0,1279,719", "cam=" + CAM]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
sys.argv = old
S = ns["S"]; T = ns["T"]; T0 = ns["T0"]; nT0 = len(T0); X = ns["X"]; Y = ns["Y"]; Z = ns["Z"]; tid = ns["tid"]; part = ns["part"]; num = ns["num"]; pname = {v: k for k, v in num.items()}; Craw = np.asarray(ns["Craw"]).astype(int)
rec = json.load(open(recp))[tier]; painted = np.zeros(len(part), bool); painted[np.array(rec["painted"], int)] = True; cls = ns["cls"]; CN = ns["CN"]; UV = ns["UV"]; img = ns["img"]; lin = ns["lin"]; enc = ns["enc"]
LD = (np.asarray(Image.open(DRAWN).convert("RGB")).astype(float) * W709).sum(2); c01 = Craw / 255.0
print("%s, the pose %s, the seat's camera %s; 1 px is %.3f mm at the lips; painted points in the record %d; the file's triangles of the head %d" % (glb, POSE, CAM, ns["mmpx"], int(painted.sum()), nT0))
tot = {}; use = {}; seen = {}
def add(key, k, v=1): tot.setdefault(key, {}); tot[key][k] = tot[key].get(k, 0) + v
for y in YS:
    for x in XS:
        r0 = y * S - ns["y0b"]; c0 = x * S - ns["x0b"]; blk = tid[r0:r0 + S, c0:c0 + S]; assert blk.shape == (S, S); cnt = {}; share = 0.0; lum = []; nshow = 0
        for iy in range(S):
            for ix in range(S):
                ti = int(blk[iy, ix])
                if ti < 0: cnt["no triangle"] = cnt.get("no triangle", 0) + 1; continue
                if ti >= nT0: cnt["an eyeball"] = cnt.get("an eyeball", 0) + 1; continue
                a, b, c = (int(v) for v in T0[ti]); k = int(painted[[a, b, c]].sum()); pn = "skin" if (part[[a, b, c]] == num["skin"]).all() else pname.get(int(part[a]), "part %d" % int(part[a]))
                cnt[(k, pn)] = cnt.get((k, pn), 0) + 1; nshow += 1; qx = c0 + ix + 0.5; qy = r0 + iy + 0.5
                den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); la = ((Y[b] - Y[c]) * (qx - X[c]) + (X[c] - X[b]) * (qy - Y[c])) / den; lb = ((Y[c] - Y[a]) * (qx - X[c]) + (X[a] - X[c]) * (qy - Y[c])) / den
                w = np.clip(np.array([la / Z[a], lb / Z[b], (1 - la - lb) / Z[c]]), 0, None); w = w / w.sum(); share += float(w @ painted[[a, b, c]])
                uv = w @ UV[[a, b, c]]; tx = img[min(max(int(uv[1] * img.shape[0]), 0), img.shape[0] - 1), min(max(int(uv[0] * img.shape[1]), 0), img.shape[1] - 1)]; lum.append(float((lin(tx) * (w @ c01[[a, b, c]])) @ W709))
                for p_, w_ in zip((a, b, c), w): use[p_] = use.get(p_, 0.0) + float(w_); seen[p_] = seen.get(p_, 0) + 1
        by = {n_: sum(v for k_, v in cnt.items() if isinstance(k_, tuple) and k_[0] == n_) for n_ in (3, 2, 1, 0)}; sk = {n_: cnt.get((n_, "skin"), 0) for n_ in (3, 2, 1, 0)}
        other = "; ".join("%d painted, %s: %d" % (k_[0], k_[1], v) for k_, v in sorted((k_, v) for k_, v in cnt.items() if isinstance(k_, tuple) and k_[1] != "skin")) or "none"
        print("px x %d y %d: cells of 64 on triangles with 3 painted points %d, with 2: %d, with 1: %d, with 0: %d; no triangle %d; an eyeball %d | of them on the skin: 3: %d, 2: %d, 1: %d, 0: %d | on another part: %s | the paint's share of the px %.3f | unlit luma by the sum %s | DRAWN luma %.0f" % (
            x, y, by[3], by[2], by[1], by[0], cnt.get("no triangle", 0), cnt.get("an eyeball", 0), sk[3], sk[2], sk[1], sk[0], other, share / nshow if nshow else float("nan"), ("%.0f" % float(enc(np.mean(lum)))) if lum else "-", LD[y, x]))
        grp = "x 644..647" if x >= 644 else "x 637..643"
        for key in ((grp, "both rows"), (grp, "y %d" % y)):
            for n_ in (3, 2, 1, 0): add(key, "all %d" % n_, by[n_]); add(key, "skin %d" % n_, sk[n_])
            add(key, "none", cnt.get("no triangle", 0) + cnt.get("an eyeball", 0)); add(key, "share", share); add(key, "shown", nshow)
print("THE POINTS of the triangles those 22 px show, by number: painted | the file's colour | lip_shade.py's kind | cells in which it has a part | its weight in px of area")
for p_ in sorted(seen): print("   point %d: %s | %s | %s | %d | %.3f" % (p_, "PAINTED" if painted[p_] else "not painted", tuple(int(v) for v in Craw[p_]), CN[int(cls[p_])] if part[p_] == num["skin"] else pname.get(int(part[p_]), "part %d" % int(part[p_])), seen[p_], use[p_] / 64))
print("THE LEAD'S SUM (B5968 (3)): of the cells that show a triangle, the share on triangles with 3 painted points, and with 2, 1 or 0:")
for key in sorted(tot):
    t = tot[key]; sh = t["shown"]; a3 = t["all 3"]; rest = t["all 2"] + t["all 1"] + t["all 0"]; s3 = t["skin 3"]; srest = t["skin 2"] + t["skin 1"] + t["skin 0"]; ssum = s3 + srest
    print("   %s, %s: cells that show a triangle %d (no triangle or an eyeball %d); with 3 painted %d = %.3f; with 2, 1 or 0 painted %d = %.3f (2: %d, 1: %d, 0: %d) | the skin's cells alone %d: with 3 painted %d = %.3f; with 2, 1 or 0: %d = %.3f | the paint's share of those px, mean %.3f" % (
        key[0], key[1], sh, t["none"], a3, a3 / sh if sh else float("nan"), rest, rest / sh if sh else float("nan"), t["all 2"], t["all 1"], t["all 0"], ssum, s3, s3 / ssum if ssum else float("nan"), srest, srest / ssum if ssum else float("nan"), t["share"] / sh if sh else float("nan")))
