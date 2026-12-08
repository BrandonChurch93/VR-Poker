"""outline_made.py <work of lip_crest_lit.sh> <scratch folder> <out json> <commit> <changes> <json list of boxes> <json of bars inside the boxes>

The made case of outline_px's cut and boxes cut again by the face's own place (lead's B3669 (1): "shown red on a made
case before its reading counts"). The work's own paints are read against themselves moved whole across the picture:
  0 px   both outlines of both tiers must read 0 and MET;
  3 px   both outlines must read over the bar of 2.0 outside the boxes (NOT MET), and the second outline inside the
         boxes must stand at or under its 6.0;
  7 px   the second outline must read over its 6.0 inside the boxes too.
Read by outline_px.py itself with OUTLINE_BY_FACE=1. A line reads red on the made case when all three hold; a tier whose
cut holds no px of an outline (shiftPx null) has no reading on this still and is written so by name. Exit 0 when the
three cases were read, whatever they say. The made paints stand in the scratch folder and go nowhere else."""
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); work, scratch, outp, commit, changes, boxes, inbar = sys.argv[1:8]; out = {}; ascut = None
for px in (0, 3, 7):
    d = os.path.join(scratch, "moved%d" % px); shutil.rmtree(d, ignore_errors=True); os.makedirs(d + "/paint")
    for t in ("film", "rough"): Image.fromarray(np.roll(np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, t)).convert("RGB")), px, axis=1)).save("%s/paint/vince_%s_cam_laugh.png" % (d, t))
    r = subprocess.run([sys.executable, "-B", os.path.join(HERE, "outline_px.py"), work, d, d + "/record.json", commit, changes, boxes, inbar], env={**os.environ, "OUTLINE_BY_FACE": "1"}, capture_output=True, text=True); rec = json.load(open(d + "/record.json"))
    ascut = rec["theCutAndTheBoxesCutAgainByTheFacesOwnPlaceOnTheStillOfThePairBefore"]; out["moved %d px" % px] = {"rows": {t: {k: {q: v.get(q) for q in ("shiftPx", "shiftPxInsideTheBoxes", "shiftPxOfTheWholeOutline")} for k, v in rec["rows"][t].items()} for t in rec["rows"]}, "notMet": rec["notMet"]}
red = {}; no = []
for t in ("film", "rough"):
    red[t] = {}
    for k in out["moved 0 px"]["rows"][t]:
        z, a, b = (out["moved %d px" % px]["rows"][t][k] for px in (0, 3, 7)); ins = "shiftPxInsideTheBoxes" in json.loads(inbar) or k in json.loads(inbar)
        ok = z["shiftPx"] == 0 and a["shiftPx"] is not None and a["shiftPx"] > 2.0 and (not ins or (a["shiftPxInsideTheBoxes"] is not None and a["shiftPxInsideTheBoxes"] <= json.loads(inbar)[k] < b["shiftPxInsideTheBoxes"]))
        red[t][k] = bool(ok)
        if not ok: no.append("%s %s" % (t, k))
json.dump({"what": __doc__, "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False, "work": work, "theCutAndTheBoxesCutAgain": ascut, "cases": out, "readsRedOnTheMadeCase": red, "linesWithNoReadingOnThisStill": no}, open(outp, "w"), indent=1)
print("outline_made:", "both lines of both tiers read red on the made case and 0 on the still against itself" if not no else "NO READING ON THIS STILL: " + "; ".join(no))
