#!/usr/bin/env python3
"""lid_top_drawn.py <the work folder no_look.sh and fold_plain.sh drew into> <folder with the pair> <Brandon's file, outside the tree> <out json> <commit> <changes> <the heads' commit drawn on> [<overlay folder>]

The upper lid's top line AS IT IS DRAWN, against his file's still (lead's B2710 (3): the top line broken, tabs, holes, a
13 px step; the dome lower and flatter). lid_top_drawn.json says what is read and holds the bars. Reads the stills alone
(plain/<tier>.<player|cards>.png and .json, his/rough.<player|cards>.png and .json); where his opening is comes from his
file through the still's own lens, and that laying is lid_fold_drawn.py's own: that file's functions are run from its
text up to its rows. With an overlay folder (a trial, outside the tree) each eye is written again there with the line's px
green. STILLS_DRAWN_AT in the environment says which commit drew the stills when that is an earlier one holding the same pair."""
import sys, os, json, subprocess
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter
here = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(here, "lid_top_drawn.json")))
work, folder, src, out, commit, changes, gamec = sys.argv[1:8]; over = sys.argv[8] if len(sys.argv) > 8 else None
A = {"__file__": os.path.join(here, "lid_fold_drawn.py")}; text = open(os.path.join(here, "lid_fold_drawn.py")).read(); argv = sys.argv
sys.argv = ["lid_fold_drawn.py", work, folder, src, out, commit, changes, gamec]; exec(compile(text[:text.index("rows = {}; not_met")], "lid_fold_drawn.py", "exec"), A); sys.argv = argv
lay, luma, balls, C, K = (A[k] for k in ("lay", "luma", "balls", "C", "K"))


def line(l, top, cols):
    """per column of his opening: going up from the lid's brightest px, the first px darker than midway between it and the darkest px over it"""
    row = np.full(l.shape[1], np.nan)
    for x in cols:
        t = int(top[x]); a = t - D["lidToPx"]; b = t - D["lidFromPx"]; u = t - D["upToPx"]
        if u < 0:
            continue
        yb = a + int(np.argmax(l[a:b + 1, x])); hi = l[yb, x]; lo = l[u:yb, x].min()
        if hi - lo < D["leastContrast"]:
            continue
        under = np.nonzero(l[u:yb, x] < (hi + lo) / 2)[0]
        row[x] = u + int(under.max()) + 1
    return row


def shape(row):
    n = len(row); f = max(1, n // 5); mid = row[(n - f) // 2:(n - f) // 2 + f]; ends = np.concatenate([row[:f], row[-f:]])
    return float(np.median(mid)), float(np.mean(ends)) - float(np.median(mid)), int(np.abs(np.diff(row)).max())


rows = {}; not_met = []; blobs = {}; B = D["bar"]; hisline = {}
for tier in ("film", "rough"):
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", os.path.join(folder, "vince-head.%s.glb" % tier)]).decode().strip(); rows[tier] = {}
    for name in ("player", "cards"):
        hj = os.path.join(work, "his", "rough.%s.json" % name); pj = os.path.join(work, "plain", "%s.%s.json" % (tier, name))
        if not (os.path.exists(hj) and os.path.exists(pj)):
            not_met.append("%s %s is not read: the work folder holds no plain/ still or no still of his file" % (tier, name)); continue
        jh = json.load(open(hj)); js = json.load(open(pj)); lp = uniform_filter(luma(pj[:-5] + ".png"), D["smoothPx"])
        assert js["noLook"]["asDrawn"]["largestShapeValueLeftOnTheHeadsMeshes"] == 0, "a shape stands in the still"
        assert js["plain"]["afterTheLastDraw"]["stillTheMaterialsMadeHere"] and not js["plain"]["afterTheLastDraw"]["anyCarriesAShaderChange"], "the plain material did not stay plain"
        assert np.allclose(js["lens"]["viewProjection"], jh["lens"]["viewProjection"], atol=1e-6) and np.allclose(js["lens"]["headInTheRoom"], jh["lens"]["headInTheRoom"], atol=1e-6), "his file's still has another lens or another place of the head"
        if name not in hisline:
            lh = uniform_filter(luma(hj[:-5] + ".png"), D["smoothPx"]); has, fold, plain, eye, M, VP, PX, eyek, skink, disck = lay(jh); yy, xx = np.mgrid[0:PX, 0:PX]
            dist = {side: np.hypot(xx - jh["balls"][side]["middlePx"][0], yy - jh["balls"][side]["middlePx"][1]) for side in balls}; hisline[name] = {}
            for side in balls:
                other = [s_ for s_ in balls if s_ != side][0]; O = eyek & (dist[side] < C["openWithinPx"]) & (dist[side] <= dist[other]); cols = np.nonzero(O.sum(0) >= D["leastOpeningPx"])[0]
                top = np.where(O.any(0), O.argmax(0), -1); hisline[name][side] = (top, cols, line(lh, top, cols))
        r = {"tick": js["tick"], "look": js["vince"]["lookAt"], "uprightDeg": js["uprightDeg"], "pxOfAStill": js["px"], "eyes": {}}
        for side in balls:
            top, cols, hrow = hisline[name][side]; mrow = line(lp, top, cols); xs = np.nonzero(np.isfinite(hrow) & np.isfinite(mrow))[0]
            e = {"bound": False, "columnsOfHisOpening": int(len(cols)), "columnsWithHisLine": int(np.isfinite(hrow).sum()), "columnsWithThisHeadsLine": int(np.isfinite(mrow).sum()), "columns": int(len(xs))}
            if len(xs) >= D["leastColumns"]:
                cut = int(len(cols) * D["endsLeftOut"]); xs = xs[(xs >= cols[cut]) & (xs <= cols[-1 - cut])]; whole = bool(len(xs) == xs[-1] - xs[0] + 1)
                hm, hr, hs = shape(hrow[xs]); mm, mr_, ms = shape(mrow[xs]); e["bound"] = bool(e["columnsWithHisLine"] >= D["leastShareOfColumnsToBind"] * len(cols) and hs <= D["hisOwnStepAtMostToBindPx"]); n = len(xs); f = max(1, n // 5); dlt = mrow[xs] - hrow[xs]; low = float(np.median(dlt[(n - f) // 2:(n - f) // 2 + f]))
                at = int(xs[int(np.abs(np.diff(mrow[xs])).argmax())])
                e.update({"columns": int(n), "noColumnBetweenThemWithoutALine": whole, "columnsOfHisLineWhereThisHeadHasNone": int((np.isfinite(hrow) & ~np.isfinite(mrow))[cols[cut]:cols[-1 - cut] + 1].sum()),
                          "theHeadsLineLowerThanHisAtTheMiddlePx": round(low, 1), "lowerOverAllColumnsPx": {"mean": round(float(dlt.mean()), 1), "most": int(dlt.max()), "least": int(dlt.min())},
                          "theDomesRisePx": {"his": round(hr, 1), "thisHeads": round(mr_, 1), "ofHis": round(mr_ / hr, 3) if hr > 0 else None},
                          "theTopLinesGreatestStepPx": {"his": hs, "thisHeads": ms, "bar": hs + B["greatestStepOverHisPx"], "thisHeadsAtColumnPx": at},
                          "columnsWhereTheLineStepsMoreThanHisGreatest": int((np.abs(np.diff(mrow[xs])) > hs).sum())})
                fails = [] if not e["bound"] else ([] if low <= B["lowerAtTheMiddleAtMostPx"] else ["the top line as drawn %.1f px lower than his at the lid's middle against %.1f" % (low, B["lowerAtTheMiddleAtMostPx"])]) + \
                    ([] if -low <= B["higherAtTheMiddleAtMostPx"] else ["the top line as drawn %.1f px higher than his at the lid's middle against %.1f" % (-low, B["higherAtTheMiddleAtMostPx"])]) + \
                    ([] if hr <= 0 or mr_ / hr >= B["riseAtLeastOfHis"] else ["the dome's rise as drawn %.3f of his against %.1f" % (mr_ / hr, B["riseAtLeastOfHis"])]) + \
                    ([] if ms <= hs + B["greatestStepOverHisPx"] else ["the top line as drawn steps %d px between two neighbouring columns against %d (at column %d of the still)" % (ms, hs + B["greatestStepOverHisPx"], at)]) + \
                    ([] if e["columnsOfHisLineWhereThisHeadHasNone"] <= B["columnsWithoutALineAtMost"] else ["%d columns of his line where this head draws none against %d" % (e["columnsOfHisLineWhereThisHeadHasNone"], B["columnsWithoutALineAtMost"])])
                e["notMet"] = fails; not_met += ["%s, %s (tick %d), his %s eye: %s" % (tier, name, js["tick"], side, f_) for f_ in fails]
            r["eyes"][side] = e
            if over:
                os.makedirs(over, exist_ok=True); cx, cy = js["balls"][side]["middlePx"]
                for tag, pth, rw in (("pair." + tier, pj[:-5] + ".png", mrow), ("his", hj[:-5] + ".png", hrow)):
                    a = np.asarray(Image.open(pth).convert("RGB")).copy()
                    for x in np.nonzero(np.isfinite(rw))[0]:
                        a[int(rw[x]), x] = (0, 255, 0)
                    Image.fromarray(a).crop((int(cx - 330), int(cy - 380), int(cx + 330), int(cy + 60))).save(os.path.join(over, "%s.%s.%s.png" % (tag, name, side)))
        rows[tier][name] = r
res = {"what": D["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False,
       "ran": "python3 -B pipeline/heads/vince/tripo/lid_top_drawn.py <the work folder no_look.sh and fold_plain.sh drew into> <folder with the pair> <Brandon's file> <out json> <commit> <changes> <the heads' commit drawn on>",
       "theHeadsCommitDrawnOn": gamec, "theStillsDrawnAt": os.environ.get("STILLS_DRAWN_AT", "the commit named here"), "theDrawer": D["theDrawer"], "brandonsFile": {"sha256": K["sha256"], "inGit": False}, "pair": blobs,
       "numbers": {k: D[k] for k in ("lidFromPx", "lidToPx", "upToPx", "leastContrast", "smoothPx", "leastOpeningPx", "endsLeftOut", "leastColumns", "leastShareOfColumnsToBind", "hisOwnStepAtMostToBindPx")}, "bar": D["bar"], "barNote": D["barNote"], "rows": rows, "met": not not_met, "notMet": not_met}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for name in rows[tier]:
        for side, e in rows[tier][name]["eyes"].items():
            print("%-5s %-6s %-5s %s | columns %s (his opening %s, his line %s, this head's %s, his without this head's %s) | lower at the middle %s px (all: %s) | rise %s | greatest step %s | steps over his greatest %s" % (
                tier, name, side, "bound" if e["bound"] else "read ", e["columns"], e["columnsOfHisOpening"], e["columnsWithHisLine"], e["columnsWithThisHeadsLine"], e.get("columnsOfHisLineWhereThisHeadHasNone"), e.get("theHeadsLineLowerThanHisAtTheMiddlePx"), e.get("lowerOverAllColumnsPx"), e.get("theDomesRisePx"), e.get("theTopLinesGreatestStepPx"), e.get("columnsWhereTheLineStepsMoreThanHisGreatest")))
for l in not_met:
    print("NOT MET:", l)
print("lid_top_drawn: " + ("met" if not not_met else "NOT MET in %d" % len(not_met)))
sys.exit(0 if not not_met else 1)
