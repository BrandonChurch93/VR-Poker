#!/usr/bin/env python3
"""lid_dome.py <folder with a pair> <Brandon's file, outside the tree> <out json> <commit> <changes>

The upper lid's dome against his file (lead's B2710 (3)); lid_dome.json says what is read. Files only. The lenses, the
boxes, the band and the laying are lid_steps.py's own: that file's functions are run from its text up to its rows."""
import sys, os, json, subprocess
sys.dont_write_bytecode = True
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(here, "lid_dome.json")))
folder, src, out, commit, changes = sys.argv[1:6]
A = {"__file__": os.path.join(here, "lid_steps.py")}; text = open(os.path.join(here, "lid_steps.py")).read(); argv = sys.argv
sys.argv = ["lid_steps.py", folder, src, out, commit, changes]; exec(compile(text[:text.index("rows = {}; not_met")], "lid_steps.py", "exec"), A); sys.argv = argv
mr, px_of, laid, nearest, band_of, C, DS, quat, SKIN, EYE, P0, K = (A[k] for k in ("mr", "px_of", "laid", "nearest", "band_of", "C", "DS", "quat", "SKIN", "EYE", "P0", "K"))


def line(lab, dist):
    """per column: THE DOME'S TOP LINE, going up from the lid's px nearest the lens toward the fold's deepest px, the first px
    that stands shareOfTheFoldsDepth of the fold's depth farther from the lens than that nearest px; and, read beside it, the
    px that stands deepest behind both the lid under it and the brow over it (lid_steps' crease)"""
    band, top = band_of(lab); dist = np.where(np.isfinite(dist), dist, np.nan); rim = np.full(lab.shape[1], np.nan); deep = rim.copy()
    for x in np.nonzero(band.any(0))[0]:
        r = np.nonzero(band[:, x])[0]
        if len(r) < C["leastBandPx"] or r[-1] - r[0] + 1 != len(r):
            continue
        col = dist[r, x]; d = np.minimum(col - np.minimum.accumulate(col[::-1])[::-1], col - np.minimum.accumulate(col)); deep[x] = r[int(np.argmax(d))]
        k = int(np.argmax(d)); n = k + int(np.argmin(col[k:])); fold = col[k] - col[n]
        if np.isfinite(fold) and fold >= D["leastFoldM"]:
            up = np.nonzero(col[k:n + 1] >= col[n] + D["shareOfTheFoldsDepth"] * fold)[0]
            rim[x] = r[k + int(up.max())]
    return rim, top, deep


def shape(row):
    n = len(row); f = max(1, n // 5); mid = row[(n - f) // 2:(n - f) // 2 + f]; ends = np.concatenate([row[:f], row[-f:]])
    return float(np.median(mid)), float(np.mean(ends)) - float(np.median(mid)), int(np.abs(np.diff(row)).max())


rows = {}; not_met = []; blobs = {}; his_cache = {}; B = D["bar"]
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; T = h["T"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip(); rows[tier] = {}
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        b = g[nm]; c = np.array(b["node"]["translation"], float); BP = b["P"] @ quat(b["node"].get("rotation", [0, 0, 0, 1])).T + c; BT = b["T"]; rows[tier][side] = {}
        for tick, lens in DS["lenses"].items():
            bx, by, bd = px_of(c[None], lens); box = [int(bx[0]) - C["boxPx"][0], int(by[0]) - C["boxPx"][1], int(bx[0]) + C["boxPx"][2], int(by[0]) + C["boxPx"][3]]; far = float(bd[0]) + C["farBeyondTheBallM"]
            if (side, tick) not in his_cache:
                hl, hd = nearest([laid(P0, A["HIS_SKIN"], lens, box, far) + (SKIN,), laid(P0, A["HIS_EYE"], lens, box, far) + (EYE,)], box)
                his_cache[(side, tick)] = line(hl, hd) + (int(A["read"](hl, hd)[0]["columnsWithAStep"]),)
            hrow, htop, hdeep, hsteps = his_cache[(side, tick)]; mrow, mtop, mdeep = line(*nearest([laid(P, T, lens, box, far) + (SKIN,), laid(BP, BT, lens, box, far) + (EYE,)], box))
            bound = hsteps <= C["hisOwnColumnsAtMostToBind"]; xs = np.nonzero(np.isfinite(hrow) & np.isfinite(mrow))[0]; e = {"tick": int(tick), "look": lens["look"], "bound": bool(bound), "columns": int(len(xs))}
            if len(xs) >= C["leastColumns"]:
                xs = xs[len(xs) // 10:len(xs) - len(xs) // 10]; hm, hr, hs = shape(hrow[xs]); mm, mr_, ms = shape(mrow[xs]); dx = np.nonzero(np.isfinite(hdeep) & np.isfinite(mdeep))[0]; n = len(xs); f = max(1, n // 5); low = float(np.median((mrow[xs] - hrow[xs])[(n - f) // 2:(n - f) // 2 + f]))
                e.update({"columns": int(n), "theHeadsLineLowerThanHisAtTheMiddlePx": round(low, 1), "lowerOverAllColumnsPx": {"mean": round(float((mrow[xs] - hrow[xs]).mean()), 1), "most": int((mrow[xs] - hrow[xs]).max()), "least": int((mrow[xs] - hrow[xs]).min())},
                          "theDomesRisePx": {"his": round(hr, 1), "thisHeads": round(mr_, 1), "ofHis": round(mr_ / hr, 3) if hr > 0 else None},
                          "theTopLinesGreatestStepPx": {"his": hs, "thisHeads": ms, "bar": hs + B["greatestStepOverHisPx"]},
                          "theDeepestPxOfTheFoldLowerThanHis_readBesidePx": None if not len(dx) else round(float(np.median((mdeep - hdeep)[dx])), 1), "theOpeningsTopAtTheMiddleLowerThanHisPx": round(float(np.median((mtop[xs] - htop[xs])[(n - f) // 2:(n - f) // 2 + f])), 1)})
                fails = [] if not bound else ([] if low <= B["lowerAtTheMiddleAtMostPx"] else ["the dome's top line %.1f px lower than his at the lid's middle against %.1f" % (low, B["lowerAtTheMiddleAtMostPx"])]) + \
                    ([] if -low <= B["higherAtTheMiddleAtMostPx"] else ["the dome's top line %.1f px higher than his at the lid's middle against %.1f" % (-low, B["higherAtTheMiddleAtMostPx"])]) + \
                    ([] if hr <= 0 or mr_ / hr >= B["riseAtLeastOfHis"] else ["the dome's rise %.3f of his against %.1f" % (mr_ / hr, B["riseAtLeastOfHis"])]) + \
                    ([] if ms <= hs + B["greatestStepOverHisPx"] else ["the top line's greatest step %d px against %d" % (ms, hs + B["greatestStepOverHisPx"])])
                e["notMet"] = fails; not_met += ["%s %s %s: %s" % (tier, side, lens["look"], f_) for f_ in fails]
            else:
                e["notRead"] = True; e["notMet"] = ["NOT READ: no top line is found in %d columns or more (%d)" % (C["leastColumns"], len(xs))]; not_met.append("%s %s %s: %s" % (tier, side, lens["look"], e["notMet"][0]))
            rows[tier][side][tick] = e
res = {"what": D["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False,
       "ran": "python3 -B pipeline/heads/vince/tripo/lid_dome.py <folder with the pair> <Brandon's file> <out json> <commit> <changes>", "brandonsFile": {"sha256": K["sha256"], "inGit": False}, "pair": blobs, "lensesFrom": DS["lensesFrom"],
       "noClockRuns": "files only: no tick is run and no blink can stand in it; the two lenses are those of ticks " + " and ".join(DS["lenses"]), "bar": D["bar"], "barNote": D["barNote"], "rows": rows, "met": not not_met, "notMet": not_met}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for side in rows[tier]:
        for tick, e in rows[tier][side].items():
            print("%-5s %-5s %-20s %s | lower at the middle %s px (all columns: %s) | rise %s | greatest step %s | the deepest px of the fold lower %s | the opening's top lower %s" % (tier, side, e["look"], "bound" if e["bound"] else "read ", e.get("theHeadsLineLowerThanHisAtTheMiddlePx"), e.get("lowerOverAllColumnsPx"), e.get("theDomesRisePx"), e.get("theTopLinesGreatestStepPx"), e.get("theDeepestPxOfTheFoldLowerThanHis_readBesidePx"), e.get("theOpeningsTopAtTheMiddleLowerThanHisPx")))
print("lid_dome: " + ("met" if not not_met else "NOT MET in %d" % len(not_met)))
sys.exit(0 if not not_met else 1)
