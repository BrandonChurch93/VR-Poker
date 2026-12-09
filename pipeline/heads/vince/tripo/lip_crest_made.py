"""lip_crest_made.py <work of lip_crest_lit.sh> <scratch folder> <out json> <commit> <changes> <game's commit>

The made case of lip_crest_lit's four boxes cut again by the face's own place (lead's B3669 (1): each box "is shown red
on a made case before its reading counts"). On the work's own paints, with the boxes cut by LIP_CREST_BY_FACE=1:
  white   the lit still is made all white: every px a box counts as the head's skin is lit over lumOver, so each of the
          four rows must read NOT MET with litOverLum equal to its skinPx, and skinPx over 0;
  black   the lit still is made all black: each of the four rows must read 0.
Both are read by lip_crest_lit.py itself. A row reads red on the made case when both hold; a row whose box holds no px
it counts on this still (skinPx 0) cannot read red, has no reading on this still, and is written so by name. Exit 0
when the two cases were read, whatever they say; the rows that did not read red are printed.
The made stills stand in the scratch folder and go nowhere else; the work is not written to."""
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); work, scratch, outp, commit, changes, gamec = sys.argv[1:7]; out = {}
for case, v in (("white", 255), ("black", 0)):
    d = os.path.join(scratch, case); shutil.rmtree(d, ignore_errors=True); os.makedirs(d + "/lit"); os.makedirs(d + "/paint")
    for t in ("film", "rough"):
        shutil.copy("%s/paint/vince_%s_cam_laugh.png" % (work, t), "%s/paint/vince_%s_cam_laugh.png" % (d, t)); w, h = Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, t)).size
        Image.fromarray(np.full((h, w, 3), v, np.uint8)).save("%s/lit/vince_%s_cam_laugh.png" % (d, t))
    r = subprocess.run([sys.executable, "-B", os.path.join(HERE, "lip_crest_lit.py"), d, d + "/record.json", commit, changes, gamec, "made case: no drawer"], env={**os.environ, "LIP_CREST_BY_FACE": "1"}, capture_output=True, text=True)
    rec = json.load(open(d + "/record.json")); cutb = rec["theBoxesCutAgainByTheFacesOwnPlaceOnTheStillRead"]; out[case] = {"exit": r.returncode, "rows": {t: {n: {k: rec["rows"][t][n][k] for k in ("skinPx", "litOverLum", "met")} for n in rec["rows"][t]} for t in rec["rows"]}}
red = {t: {n: bool(w["skinPx"] > 0 and w["litOverLum"] == w["skinPx"] and not w["met"] and out["black"]["rows"][t][n]["litOverLum"] == 0) for n, w in out["white"]["rows"][t].items()} for t in out["white"]["rows"]}
no = ["%s %s" % (t, n) for t in red for n in red[t] if not red[t][n]]
json.dump({"what": __doc__, "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False, "gamesCommit": gamec, "work": work, "theBoxesCutAgain": cutb, "cases": out, "readsRedOnTheMadeCase": red, "rowsWithNoReadingOnThisStill": no}, open(outp, "w"), indent=1)
print("lip_crest_made:", "every box reads red on the white case and 0 on the black" if not no else "NO READING ON THIS STILL: " + "; ".join(no))
