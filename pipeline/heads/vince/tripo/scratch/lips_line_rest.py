"""lips_line_rest.py <film still.png> <rough still.png> <out record json> <commit> <changes>
The row of the lips' line at rest (lead's B5247 (4), B5270): bars R1 and R2 of scratch/lips_line_rest.bars.txt, both tiers.
Red (exit 1) while a count is on the wrong side of its bar.

The still: the page's lit still at rest from seat1, ONE draw a tier, nothing beside it:
  node pipeline/mouth/proofb29.mjs --man Vince --tiers <tier> --faces rest --views cam --preset hand.before-draw
       --cam 0,1.25,0.898,-0.859,1.23,0,70 --w 1280 --h 720 --head <vince-head.<tier>.glb> --out <folder>
The recipe is lit_line.py's, written before any lit px was read (Report 37, 12:17 PM MT, Dec 9, 2026):
  the picture's px are its 8 bit values, Rec. 709 luma; the 40 columns are x 624..663, the 11 middle x 637..647;
  the line's row is the row of y 363..369 whose mean luma over the 11 middle columns is least;
  in each column the line's px is the px of least luma within 2 rows of that row (the upper one at a tie);
  the lips beside it are the px 2 rows over and 2 rows under the line's px (their mean).
R1 (by share): the middle value over the 11 middle columns of 1 - line / lips beside is no less than 0.51 (the copy of
  F2's rest face brought to the same px read 0.56). Read beside it with NO bar: the same over the columns free of the
  stick, x 624..651 (the stick stands in x 652..663).
R2: on the line's row no px of the 11 middle columns reads more than 20 levels over the middle value of those 11 px.
The bars were written before this tool (c94f893c); no picture inside references/approved/ is ever named to it.
"""
import sys, json, hashlib, numpy as np
from PIL import Image
film, rough, outp, commit, changes = sys.argv[1:6]
X0, YLO, YHI, R1, R2 = 624, 363, 369, 0.51, 20
rows = {}; red = []
for tier, path in (("film", film), ("rough", rough)):
    assert "references/approved" not in path
    raw = open(path, "rb").read(); im = Image.open(path).convert("RGB"); assert im.size == (1280, 720), im.size
    A = np.asarray(im).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
    mid = list(range(X0 + 13, X0 + 24)); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]
    ln = []; lp = []
    for x in range(X0, X0 + 40):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; ln.append(L[y1, x]); lp.append((L[y1 - 2, x] + L[y1 + 2, x]) / 2)
    ln = np.array(ln); lp = np.array(lp); sh = 1 - ln / lp; r = L[row, mid]
    share = float(np.median(sh[13:24])); free = float(np.median(sh[:28])); over = float(r.max() - np.median(r)); at = mid[int(np.argmax(r))]
    rows[tier] = {"still": {"sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}, "theLinesRowY": row,
                  "R1_shareOverThe11MiddleColumns": round(share, 3), "R1_bar": "no less than %.2f" % R1, "R1": "MET" if share >= R1 else "NOT MET",
                  "shareOverTheColumnsFreeOfTheStick_noBar": round(free, 3), "theLinesLuma11Middle": round(float(np.median(ln[13:24])), 1), "theLipsBeside11Middle": round(float(np.median(lp[13:24])), 1),
                  "R2_greatestOverTheMiddleValueOnTheLinesRow": round(over, 1), "R2_atPx": [at, row], "R2_bar": "no more than %d" % R2, "R2": "MET" if over <= R2 else "NOT MET",
                  "theLinesRow11Middle": [round(float(v)) for v in r]}
    for k in ("R1", "R2"):
        if rows[tier][k] != "MET": red.append("%s %s" % (tier, k))
    print("lips_line_rest", tier, "row y", row, "| R1 share", "%.3f" % share, "against no less than", R1, rows[tier]["R1"], "| free of the stick", "%.3f" % free, "(no bar) | R2", "%.0f" % over, "at x", at, "against no more than", R2, rows[tier]["R2"])
json.dump({"what": __doc__.split("\n", 1)[1].strip().replace("\n", " "), "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "rows": rows, "notMet": red}, open(outp, "w"), indent=1)
print("NOT MET:", "; ".join(red) if red else "none")
sys.exit(1 if red else 0)
