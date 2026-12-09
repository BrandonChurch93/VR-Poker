#!/usr/bin/env python3
"""chin_line_row.py <work of lip_crest_lit.sh on a pair> <the copy of F2's laughing face, png> <out json>

The climb from the dark under the lower lip to the chin's light at the laugh's still against the copy's (the readers of
the laugh's sheet m279, both: "the chin's light band begins at a sharp line ... about 0.50 of W long. In the copy the
chin's light comes on softly with no line"; and MEASURED there at the middle: the climb takes 0.068 of the width in the
copy, 0.043 to 0.053 in the cells).

The opening, the width and the middle column are read as lower_lip_row.py reads them, on the pair's paint and on the
copy. In each column from "fromShare" to "toShare" of the width beside the middle (the stick's side is left out past
"toShare"), from the row under the opening's lowest px, the Lum of "rowsShareOfTheWidth" of the width's rows downward,
smoothed over 3 rows: the dark floor is the least within "floorWithinShare" of the width after "skipRows", the chin's
light the greatest after it; a column whose climb between the two is under "leastClimbLum" is left out. Read in each
column: the rows the climb takes from a tenth to nine tenths of its way, over the width (theClimbsRows); and the
steepest step between two rows of the still's own Lum (not smoothed) on that way, as a share of the climb, times the
width (theSteepestStep: how many times the whole climb would fit into the width at that step). The row gives the median
over the columns. Bars (lead's B4205 (2)): the copy's two figures with a fifth of room on the far side: theClimbsRows
over the width at least 0.0612 (the copy 0.0765) and theSteepestStep at most 32.0 (the copy 26.7). The copy is read
here the same way and its own two figures stand at the row's head. Writes "zero +changes" only when git status is empty.
"""
import json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import upper_lip_row as U
import lower_lip_row as LL
K = {"fromShare": -0.17, "toShare": 0.17, "rowsShareOfTheWidth": 0.45, "floorWithinShare": 0.3, "skipRows": 3, "leastClimbLum": 20}


def read(op, row, A):
    op = LL.piece(op, row)
    if op is None: return None
    cols = np.nonzero(op.any(0))[0]; w = len(cols); rc = np.nonzero(row.any(0))[0]; mid = int((rc.min() + rc.max()) // 2); n = int(round(K["rowsShareOfTheWidth"] * w)); L = U.lum(A); out = []; s = K["skipRows"]
    for x in range(mid + int(round(K["fromShare"] * w)), mid + int(round(K["toShare"] * w)) + 1):
        ys = np.nonzero(op[:, x])[0]
        if len(ys) == 0 or ys.max() + 1 + n > L.shape[0]: continue
        raw = L[ys.max() + 1:ys.max() + 1 + n, x]; m = np.convolve(np.pad(raw, 1, mode="edge"), np.ones(3) / 3, mode="valid")
        d = s + int(np.argmin(m[s:int(round(K["floorWithinShare"] * w))])); t = d + int(np.argmax(m[d:])); c = float(m[t] - m[d])
        if c < K["leastClimbLum"] or t - d < 2: continue
        lo = d + int(np.nonzero(m[d:t + 1] <= m[d] + 0.1 * c)[0].max()); hi = lo + int(np.argmax(m[lo:t + 1] >= m[d] + 0.9 * c)); step = float(np.diff(raw[d:t + 1]).max())
        out.append((x, int(ys.max() + 1 + d), int(ys.max() + 1 + t), c, hi - lo, step))
    if not out: return None
    o = np.array(out, float)
    return {"widthPx": w, "middleColumn": mid, "columnsRead": len(out), "theClimbLumMedian": round(float(np.median(o[:, 3])), 1), "theClimbsRowsPxMedian": float(np.median(o[:, 4])), "theClimbsRowsOverTheWidth": round(float(np.median(o[:, 4])) / w, 4),
            "theSteepestStepLumMedian": round(float(np.median(o[:, 5])), 1), "theSteepestStepLumGreatest": round(float(o[:, 5].max()), 1), "theSteepestStep": round(float(np.median(o[:, 5] / o[:, 3])) * w, 1),
            "theFloorsRowMedian": float(np.median(o[:, 1])), "theChinsLightRowMedian": float(np.median(o[:, 2])), "byColumn": [[int(a), int(b), int(c), round(d, 1), int(e), round(f, 1)] for a, b, c, d, e, f in out[::5]]}


def both(work, png):
    keep = LL.read; LL.read = read
    try: return LL.copy(png), {t: LL.pair(work, t) for t in ("film", "rough")}
    finally: LL.read = keep

BARS = {"theClimbsRowsOverTheWidthAtLeast": 0.0612, "theSteepestStepAtMost": 32.0, "ruledBy": "the lead's B4205 (2): the copy's 0.0765 and 26.7 with a fifth of room on the far side"}

if __name__ == "__main__":
    work, png, outp = sys.argv[1:4]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip(); cp, tiers = both(work, png)
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "reads": K, "theCopy": cp, "tiers": tiers}
    rec["bars"] = dict(BARS); rec["theCopysOwn"] = None if cp is None else {"theClimbsRowsOverTheWidth": cp["theClimbsRowsOverTheWidth"], "theSteepestStep": cp["theSteepestStep"]}
    rec["met"] = {t: bool(x and x["theClimbsRowsOverTheWidth"] >= BARS["theClimbsRowsOverTheWidthAtLeast"] and x["theSteepestStep"] <= BARS["theSteepestStepAtMost"]) for t, x in tiers.items()}
    json.dump(rec, open(outp, "w"), indent=1)
    print("chin_line_row: the copy's own", json.dumps(rec["theCopysOwn"]), "; bars", json.dumps(BARS))
    for k in ("film", "rough"): print("chin_line_row", k, "MET" if rec["met"][k] else "NOT MET", json.dumps({a: b for a, b in (tiers[k] or {}).items() if a != "byColumn"}))
    print("chin_line_row the copy", json.dumps({a: b for a, b in (cp or {}).items() if a != "byColumn"})); print("chin_line_row the copy by column [x, floor row, light row, climb, rows, step]", json.dumps((cp or {}).get("byColumn")))
    sys.exit(0 if all(rec["met"].values()) else 1)
