#!/usr/bin/env python3
"""hairline_px.py --cfg hairline_px.json --his DIR --heads name=DIR[,name=DIR..] --dent dent_glint_row.py --half edge_half_dark_mo2.py --x5 x5.jpg --work DIR --json out.json

The rows of the front hairline on the rough head (lead's B2063 (5), B2091 (2), B2101 (4)). A reading: nothing is made but
--json and scratch in --work. Each DIR holds the four stills of one head drawn by hairline_px.sh: x3.png and x1.png (at rest,
26.3 and 70 degrees upright from the seat, the hair's builder's game_three_views.mjs) and bt26.png and bt70.png (the game's
bone turn of 30 degrees, 26.3 and 70 degrees upright, holes.mjs). --his is Brandon's file drawn the same way.

ROW GD (B2091 (2)): the hair's builder's own rule GD, read by his own reader (--dent; dark hair lum under 40, skin lum over 105
and red over 150, a between px is neither) in his boxes. Counted in each view: the between px of the box (his GD2) and the
largest body of between px (his GD1), each at most Brandon's file's own count in the same box of the same view plus addPx.

ROW MO2 (B2101 (4)): reader mo2's crumb rule in mo2's boxes. A cell is cut from each still as sheet x5's cells were cut
(cells in the cfg), laid on a sheet of x5's size at x5's places and saved as x5 was saved
(JPEG, quality and subsampling in the cfg), then read back: a crumb px is a px of the box with max(R,G,B) - min(R,G,B) under
30 and lum over 75 and under 230, counted over the whole box. Counted in each row of x5: at most his file's count on sheet x5
itself (read here from --x5 with the same rule; it must be the cfg's hisOnX5, or the reading stops) plus addPx.
ONE SHEET A HEAD, his file in the first cell and the head in the cell beside it: the JPEG's count depends on where on the sheet a
cell lies (the first run, 803c3f6a, laid all heads on one sheet: the hs5 pair's rough twice over, as `pair` and as `hs5`, alike
on the stills, read 8 and 7, 4 and 1, 76 and 71, 10 and 13 crumb px in the four rows), so every head is read at one and the
same place.
Told beside, no bar (B2101 (4): mo2 names its weak point himself): the edge's mean distance from his file's edge (hair = lum
under 60, the largest 4-joined blob in the box, its lowest px in each column; mean of the absolute difference over all columns
of the box), his file's own crumb count on the sheet made here, and every count on the still before the JPEG.

ROW HD (B2141, B2209 (5)): reader mo2's half-dark count on the stills, read by the hair's builder's own reader (--half): the px
of lum 60 to 139 in the 8 px straight under the hair's edge, summed over mo2's box. Counted in the bone turn's view at 26.3
degrees: between the cfg's give times his file's own count in the same box. The other three views are told beside, no bar.
Exit 1 if a counted reading is not met.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ap = argparse.ArgumentParser()
for k in ("cfg", "his", "heads", "dent", "half", "x5", "work", "json"): ap.add_argument("--" + k, required=True)
a = ap.parse_args(); C = json.load(open(a.cfg)); os.makedirs(a.work, exist_ok=True)
heads = [s.split("=", 1) for s in a.heads.split(",")]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
out = {"what": C["what"], "stills": {n: {v: sha(f"{d}/{v}.png") for v in C["views"]} for n, d in [["his", a.his]] + heads}, "GD": {}, "MO2": {}, "HD": {}, "notMet": []}

# ---- row GD, his reader
G = C["GD"]
for v, V in C["views"].items():
    j = f"{a.work}/gd.{v}.json"
    r = subprocess.run([sys.executable, "-B", a.dent, "--his", f"{a.his}/{v}.png", "--stills", ",".join(f"{n}={d}/{v}.png" for n, d in heads), "--box", ",".join(str(x) for x in V["gdBox"]),
                        "--json", j, "--dark", str(G["dark"]), "--skinLum", str(G["skinLum"]), "--skinRed", str(G["skinRed"])], capture_output=True, text=True)
    if not os.path.exists(j): sys.exit("his reader gave no json for %s: %s" % (v, r.stderr[-400:]))
    R = json.load(open(j)); his = R["his"]; row = {"box": V["gdBox"], "hisFile": {"betweenPx": his["betweenPx"], "largestBodyPx": his["largestBodyPx"]},
                                                   "bar": {"betweenPx": his["betweenPx"] + G["addPx"], "largestBodyPx": his["largestBodyPx"] + G["addPx"]},
                                                   "hisFileAsTheHairsBuilderStated": V.get("hisStated"), "heads": {}}
    for n, _ in heads:
        e = R["stills"][n]; met = {k: bool(e[k] <= row["bar"][k]) for k in ("betweenPx", "largestBodyPx")}
        row["heads"][n] = {"betweenPx": e["betweenPx"], "largestBodyPx": e["largestBodyPx"], "bodies": e["bodies"], "met": met}
        for k in met:
            if not met[k]: out["notMet"].append(f"GD {v} {n}: {k} {e[k]} over {row['bar'][k]} (his file {his[k]} plus {G['addPx']})")
    out["GD"][v] = row

# ---- row MO2, mo2's rule on a sheet made as x5 was made
M = C["MO2"]; names = ["his"] + [n for n, _ in heads]; dirs = dict([["his", a.his]] + heads)
lum = lambda A: 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]
def read(A, row, i):
    R = M["rows"][row]; ox, oy = R["cellAt"][0] + i * R["cellStep"], R["cellAt"][1]; w, h = R["readSize"]; x0, y0, x1, y1 = R["boxInCell"]   # x1, y1 not included
    c = A[oy:oy + h, ox:ox + w][y0:y1, x0:x1]; L = lum(c); chroma = c.max(2) - c.min(2)
    lab, k = ndimage.label(L < M["hairLumUnder"]); sz = np.bincount(lab.ravel()); sz[0] = 0; blob = lab == sz.argmax()
    edge = np.array([np.where(blob[:, x])[0].max() if blob[:, x].any() else -1 for x in range(x1 - x0)], float) + y0
    grey = (chroma < M["chromaUnder"]) & (L > M["lumOver"]) & (L < M["lumUnder"])
    return {"crumbPx": int(grey.sum()), "edge": edge, "columnsWithoutHair": int((edge < y0).sum())}
X = np.asarray(Image.open(a.x5).convert("RGB")).astype(float)
if sha(a.x5) != M["x5Sha256"]: sys.exit("the sheet handed in is not x5 (sha256 %s)" % sha(a.x5))
onx5 = {row: read(X, row, 0)["crumbPx"] for row in M["rows"]}
if any(onx5[row] != M["rows"][row]["hisOnX5"] for row in M["rows"]): sys.exit("his file's crumb px on x5 read %s here, not the cfg's" % onx5)
def sheet_of(pair):                                                                                     # his file in the first cell, one head in the cell beside it
    S = Image.new("RGB", tuple(M["sheetSize"]), tuple(M["sheetGround"]))
    for row, R in M["rows"].items():
        for i, n in enumerate(pair):
            im = Image.open(f"{dirs[n]}/{R['view']}.png").convert("RGB"); x, y = R["cutAt"]; w, h = R["cutSize"]
            S.paste(im.crop((x, y, x + w, y + h)), (R["cellAt"][0] + i * R["cellStep"], R["cellAt"][1]))
    f = f"{a.work}/mo2.sheet.{pair[1]}.jpg"; S.save(f, "JPEG", quality=M["jpegQuality"], subsampling=M["jpegSubsampling"])
    return np.asarray(Image.open(f).convert("RGB")).astype(float), np.asarray(S).astype(float)             # the sheet read back, and the same before it is saved as a JPEG
sheets = {n: sheet_of(["his", n]) for n in names[1:]}
for row, R in M["rows"].items():
    A, PNG = sheets[names[1]]; his = read(A, row, 0); bar = R["hisOnX5"] + M["addPx"]
    e = {"view": R["view"], "boxInCell": R["boxInCell"], "hisFileOnX5": R["hisOnX5"], "bar": bar, "hisFileOnTheSheetMadeHere": his["crumbPx"], "hisFileOnTheStillBeforeTheJpeg": read(PNG, row, 0)["crumbPx"], "heads": {}}
    for n in names[1:]:
        A, PNG = sheets[n]; r = read(A, row, 1); dd = r["edge"] - read(A, row, 0)["edge"]
        e["heads"][n] = {"crumbPx": r["crumbPx"], "met": bool(r["crumbPx"] <= bar), "crumbPxOnTheStillBeforeTheJpeg_noBar": read(PNG, row, 1)["crumbPx"], "edgesMeanDistanceFromHisFilesPx_noBar": round(float(np.abs(dd).mean()), 2), "edgesLargestDistancePx_noBar": int(np.abs(dd).max()), "columnsWithoutHair": r["columnsWithoutHair"]}
        if r["crumbPx"] > bar: out["notMet"].append(f"MO2 row {row} ({R['view']}) {n}: {r['crumbPx']} crumb px over {bar} (his file on x5 {R['hisOnX5']} plus {M['addPx']})")
    out["MO2"][row] = e
# ---- row HD, his reader of mo2's half-dark count
D = C["HD"]
for v, hv in D["views"].items():
    j = f"{a.work}/hd.{v}.json"; barred = v == D["barView"]
    r = subprocess.run([sys.executable, "-B", a.half, "--view", hv, "--his", f"{a.his}/{v}.png", "--stills", ",".join(f"{n}={d}/{v}.png" for n, d in heads), "--json", j, "--bar", ",".join(str(x) for x in D["give"])], capture_output=True, text=True)
    if not os.path.exists(j): sys.exit("his reader gave no json for HD %s: %s" % (v, r.stderr[-400:]))
    R = json.load(open(j)); his = R["his"]; lo, hi = D["give"][0] * his["halfDarkPx"], D["give"][1] * his["halfDarkPx"]
    row = {"hisView": hv, "boxInTheStill": his["boxInTheStill"], "hisFile": {k: his[k] for k in ("halfDarkPx", "columnsWithHalfDark", "columns", "hairPx", "steps2")}, "heads": {}}
    if barred: row["bar"] = {"timesHisFiles": D["give"], "px": [round(lo, 1), round(hi, 1)]}
    for n, _ in heads:
        e = R["kinds"][n]; row["heads"][n] = {k: e[k] for k in ("halfDarkPx", "columnsWithHalfDark", "hairPx", "steps2", "ofHis", "edgeMeanDistanceFromHisPx", "columnsWithoutHair")}
        if barred:
            row["heads"][n]["met"] = bool(lo <= e["halfDarkPx"] <= hi)
            if not row["heads"][n]["met"]: out["notMet"].append(f"HD {v} {n}: {e['halfDarkPx']} half-dark px, not within {lo:.1f} to {hi:.1f} (his file {his['halfDarkPx']} times {D['give'][0]} to {D['give'][1]})")
    out["HD"][v] = row
# ---- lead's B2091 (3): the bone-turn views against the hook's counts, where the hs5 pair's rough was handed in as hs5
K = C.get("boneTurnCheck")
if K and "hs5" in dirs:
    chk = {v: {k: {"here": out["GD"][v]["heads"]["hs5"][k], "theHooks": K["hookStated"][v][k]} for k in ("betweenPx", "largestBodyPx")} for v in K["hookStated"]}
    worst = max(abs(e["here"] - e["theHooks"]) for r in chk.values() for e in r.values())
    out["boneTurnCheck"] = {"counts": chk, "largestDifferencePx": int(worst), "withinPx": K["withinPx"], "met": bool(worst <= K["withinPx"])}
    if worst > K["withinPx"]: out["notMet"].append(f"the bone-turn views give GD counts {worst} px off the hook's on hs5 (within {K['withinPx']} asked)")
out["met"] = not out["notMet"]
json.dump(out, open(a.json, "w"), indent=1); open(a.json, "a").write("\n")
for v, r in out["GD"].items(): print(f"GD {v} box {r['box']}: his file {r['hisFile']['betweenPx']}/{r['hisFile']['largestBodyPx']} (between px / largest body), bar {r['bar']['betweenPx']}/{r['bar']['largestBodyPx']}; " + "; ".join(f"{n} {h['betweenPx']}/{h['largestBodyPx']}" for n, h in r["heads"].items()))
for v, r in out["MO2"].items(): print(f"MO2 row {v} ({r['view']}): his file on x5 {r['hisFileOnX5']}, here {r['hisFileOnTheSheetMadeHere']} ({r['hisFileOnTheStillBeforeTheJpeg']} on the still), bar {r['bar']}; " + "; ".join(f"{n} {h['crumbPx']} px ({h['crumbPxOnTheStillBeforeTheJpeg_noBar']} on the still), edge {h['edgesMeanDistanceFromHisFilesPx_noBar']} px from his" for n, h in r["heads"].items()))
for v, r in out["HD"].items(): print(f"HD {v} ({r['hisView']}): his file {r['hisFile']['halfDarkPx']} half-dark px in {r['hisFile']['columnsWithHalfDark']} of {r['hisFile']['columns']} columns" + (f", bar {r['bar']['px'][0]} to {r['bar']['px'][1]}" if "bar" in r else ", no bar") + "; " + "; ".join(f"{n} {h['halfDarkPx']} px in {h['columnsWithHalfDark']} columns" for n, h in r["heads"].items()))
print("NOT MET: " + " | ".join(out["notMet"]) if out["notMet"] else "all counted readings met")
sys.exit(0 if out["met"] else 1)
