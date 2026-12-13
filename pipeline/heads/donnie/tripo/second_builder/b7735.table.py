# B7735 5 (i), 6: ONE table of readings of kept px and sums; it starts nothing and does NOT read the copy (the copy's own
# numbers are the kept ones of b7673_measure.reads.json). Pushed BEFORE it is run.
# CELLS=<json>: a list of [state, tier, pose, how, still, mask key, grade to, grade from]. how "kept": the still's own px in
# the sets PATCH and CHEEK that b7709.table.py rode to that still (MASKS=<npz>,...). how "sum": the still's px taken back
# before tone (b7610's backl), each channel times (grade to / grade from), toned again (fwd): b7729_sum.py's sum, whose check
# on X1 landed within 0.002 in red. Per cell: his cheek's level over the copy's, his cheek's red (red over green) over the
# copy's, patch over cheek (levels before tone), the patch's red over the copy's, clipped px in the two sets.
# ONE=<still of the reach alone>: the grade's RED NUMBER ALONE lowered from the page's 1.92 in steps of 0.001, green and blue
# the page's, by the same sum, until his cheek's red is 1.066 of the copy's or less; and the four mouth-tone readings there
# by b7724_sum.py's one chin paint per tier (the prints typed below are B7718's run under X1).
# usage: python3 -B b7735.table.py <fit.npz> <out.json> A=<A still> READS=<json> MASKS=<npz>[,<npz>] CELLS=<json> [ONE=<still>]
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
p3 = json.load(open(arg["READS"]))["P3's own"]; MK = {}
for f in arg["MASKS"].split(","):
    z_ = np.load(f); MK.update({k: z_[k] for k in z_.files})
PAGE = np.array([1.92, 2.48, 2.28]); X1G = np.array([1.728, 2.678, 2.462])
def reads(l):
    o = {}
    for k in ("PATCH", "CHEEK"):
        mm = l[k].mean(0); pre = backl(l[k]).mean(0)
        o[k] = {"level": round(float(pre @ W), 4), "level over the copy's": round(float(pre @ W) / p3[k]["level"], 3), "red over the copy's": round(float(mm[0] / mm[1]) / p3[k]["red over green"], 3)}
    o["patch over cheek"] = round(o["PATCH"]["level"] / o["CHEEK"]["level"], 3); return o
out = {"what": "B7735: one table; kept px and sums; the copy not opened", "cells": []}
for state, tier, pose, how, still, key, gto, gfrom in json.load(open(arg["CELLS"])):
    S = rd(still); px = {k: S[MK[key + "." + k]] for k in ("PATCH", "CHEEK")}
    l = {k: lin(a) for k, a in px.items()} if how == "kept" else {k: fwd(backl(lin(a)) * (np.array(gto) / np.array(gfrom))) for k, a in px.items()}
    o = reads(l); o.update({"state": state, "tier": tier, "pose": pose, "how": "MEASURED from a kept still" if how == "kept" else "BY SUM from a kept still", "still": still, "sets": key,
                            "clipped px in the two sets (the still's own)": int(sum((a >= 254).any(1).sum() for a in px.values()))})
    out["cells"].append(o); print("%-12s %-5s %-5s %-4s  cheek level %.3f  cheek red %.3f  patch over cheek %.3f  patch red %.3f  clipped %d  %s" % (state, tier, pose, how, o["CHEEK"]["level over the copy's"], o["CHEEK"]["red over the copy's"], o["patch over cheek"], o["PATCH"]["red over the copy's"], o["clipped px in the two sets (the still's own)"], os.path.basename(still)))
if "ONE" in arg:
    PR = {"rough": dict(paint=0.3966, drawn=0.9131, pic=238.7, upper=225.6, lower=237.0), "film": dict(paint=0.396, drawn=0.9117, pic=238.7, upper=232.2, lower=244.3)}
    def picture(c):
        c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    def piclum(p, g): return float(picture(p * g) @ W) * 255
    def solve(pr):
        best = None
        for r in np.arange(0.30, 0.95, 0.0001):
            g, b = np.linalg.solve(np.array([[W[1], W[2]], [W[1] * X1G[1], W[2] * X1G[2]]]), np.array([pr["paint"] - W[0] * r, pr["drawn"] - W[0] * X1G[0] * r]))
            if g <= 0 or b <= 0: continue
            p = np.array([r, g, b]); miss = abs(piclum(p, X1G) - pr["pic"])
            if best is None or miss < best[0]: best = (miss, p)
        return best[1]
    paint = {t: solve(pr) for t, pr in PR.items()}
    def four(g): return {f"{t} {row}": round(PR[t][row] / piclum(paint[t], np.array(g)), 4) for t in ("rough", "film") for row in ("upper", "lower")}
    S = rd(arg["ONE"]); px = {k: S[MK["x1FilmRest." + k]] for k in ("PATCH", "CHEEK")}; hit = None; steps = {}
    for r in np.arange(1.92, 0.999, -0.001):
        g = np.array([round(float(r), 3), 2.48, 2.28]); o = reads({k: fwd(backl(lin(a)) * (g / PAGE)) for k, a in px.items()})
        if abs(r * 100 - round(r * 100)) < 1e-6 and round(r * 100) % 10 == 0: steps["%.2f" % r] = [o["CHEEK"]["red over the copy's"], o["CHEEK"]["level over the copy's"], o["patch over cheek"]]
        if o["CHEEK"]["red over the copy's"] <= 1.066: hit = (g, o); break
    out["the grade's red alone, by sum from the reach alone on film at rest"] = {"by tenths: red number -> cheek's red, cheek's level, patch over cheek": steps,
        "first red number that holds 1.066": None if hit is None else {"grade": [float(v) for v in hit[0]], "cheek's red over the copy's": hit[1]["CHEEK"]["red over the copy's"], "cheek's level over the copy's": hit[1]["CHEEK"]["level over the copy's"],
            "patch's red over the copy's": hit[1]["PATCH"]["red over the copy's"], "patch's level over the copy's": hit[1]["PATCH"]["level over the copy's"], "patch over cheek": hit[1]["patch over cheek"], "mouth-tone by sum": four(hit[0]),
            "red is cut at 1 on his chin's paint down to a grade of (rough, film)": [round(float(1 / paint["rough"][0]), 3), round(float(1 / paint["film"][0]), 3)]},
        "mouth-tone by sum under kept trial grades": {"R1 = X1's (1.728, 2.678, 2.462)": four(X1G), "R2 (1.536, 2.852, 2.622)": four([1.536, 2.852, 2.622]), "G5, the older X2 of B7678 (1.584, 2.728, 2.964)": four([1.584, 2.728, 2.964])}}
    print(json.dumps(out["the grade's red alone, by sum from the reach alone on film at rest"]))
json.dump(out, open(fout, "w"), indent=1)
