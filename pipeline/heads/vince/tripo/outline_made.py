"""outline_made.py <work of lip_crest_lit.sh> <scratch folder> <out json> <commit> <changes> <json list of boxes> <json of bars inside the boxes>

The made case of outline_px's cut and boxes cut again by the face's own place (lead's B3669 (1): "shown red on a made
case before its reading counts"). The work's own paints are read against themselves moved whole across the picture:
  0 px   both outlines of both tiers must read 0 and MET;
  3 px   both outlines must read over the bar of 2.0 outside the boxes (NOT MET), and the second outline inside the
         boxes must stand at or under its 6.0;
  7 px   the second outline must read over its 6.0 inside the boxes too.
Read by outline_px.py itself with OUTLINE_BY_FACE=1. A line reads red on the made case when all three hold; a tier whose
cut holds no px of an outline (shiftPx null) has no reading on this still and is written so by name. Exit 0 when the
three cases were read, whatever they say. The made paints stand in the scratch folder and go nowhere else.
With OUTLINE_BAND_ON_BEFORE=1 (lead's B3730 (2): the made cases read again under the band's rule) the FIRST outline is
read on made paints in which the band's px (band_px.py) are painted as the upper row, the made picture of a step that
takes the band away, moved 0, 3 and 7 px; the SECOND outline, which the rule does not touch, is read as before on the
work's own paints moved, with the rule off. Beside them, with no bar: what the first outline reads at 0 px with the
band left standing in the made paint, which is what the rule takes out of the reading."""
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); work, scratch, outp, commit, changes, boxes, inbar = sys.argv[1:8]; out = {}; ascut = None
BAND = os.environ.get("OUTLINE_BAND_ON_BEFORE") == "1"; left = None
if BAND: sys.dont_write_bytecode = True; sys.path.insert(0, HERE); import band_px as BP


def read(d, band):
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "outline_px.py"), work, d, d + "/record.json", commit, changes, boxes, inbar], env={**os.environ, "OUTLINE_BY_FACE": "1", "OUTLINE_BAND_ON_BEFORE": "1" if band else "0"}, capture_output=True, text=True); return json.load(open(d + "/record.json"))


for px in (0, 3, 7):
    d = os.path.join(scratch, "moved%d" % px); shutil.rmtree(d, ignore_errors=True); os.makedirs(d + "/paint")
    for t in ("film", "rough"): Image.fromarray(np.roll(np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, t)).convert("RGB")), px, axis=1)).save("%s/paint/vince_%s_cam_laugh.png" % (d, t))
    rec = read(d, False)
    if BAND:
        e = os.path.join(scratch, "noband%d" % px); shutil.rmtree(e, ignore_errors=True); os.makedirs(e + "/paint")
        for t in ("film", "rough"):
            A = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, t)).convert("RGB")).copy(); A[BP.band("%s/paint/vince_%s_cam_laugh.png" % (work, t))] = (255, 0, 0); Image.fromarray(np.roll(A, px, axis=1)).save("%s/paint/vince_%s_cam_laugh.png" % (e, t))
        r2 = read(e, True); k1 = "allTheSkinAgainstTheMouthsParts"
        for t in ("film", "rough"): rec["rows"][t][k1] = r2["rows"][t][k1]
        rec["notMet"] = [x for x in rec["notMet"] if k1 not in x] + [x for x in r2["notMet"] if k1 in x]
        if px == 0: r3 = read(d, True); left = {t: {"firstOutlinesShiftPxWithTheBandLeftStandingInTheMadePaint": r3["rows"][t][k1]["shiftPx"], **r3["theBandOnTheStillOfThePairBeforeCountedIntoTheFirstOutlinesOpening"][t]} for t in ("film", "rough")}
    ascut = rec["theCutAndTheBoxesCutAgainByTheFacesOwnPlaceOnTheStillOfThePairBefore"]; out["moved %d px" % px] = {"rows": {t: {k: {q: v.get(q) for q in ("shiftPx", "shiftPxInsideTheBoxes", "shiftPxOfTheWholeOutline")} for k, v in rec["rows"][t].items()} for t in rec["rows"]}, "notMet": rec["notMet"]}
red = {}; no = []
for t in ("film", "rough"):
    red[t] = {}
    for k in out["moved 0 px"]["rows"][t]:
        z, a, b = (out["moved %d px" % px]["rows"][t][k] for px in (0, 3, 7)); ins = "shiftPxInsideTheBoxes" in json.loads(inbar) or k in json.loads(inbar)
        ok = z["shiftPx"] == 0 and a["shiftPx"] is not None and a["shiftPx"] > 2.0 and (not ins or (a["shiftPxInsideTheBoxes"] is not None and a["shiftPxInsideTheBoxes"] <= json.loads(inbar)[k] < b["shiftPxInsideTheBoxes"]))
        red[t][k] = bool(ok)
        if not ok: no.append("%s %s" % (t, k))
json.dump({"what": __doc__, "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False, "work": work, "theCutAndTheBoxesCutAgain": ascut, "cases": out, **({"underTheBandsRule": {"why": "lead's B3730 (2)", "theFirstOutlineIsReadOn": "made paints with the band's px painted as the upper row", "theSecondOutlineIsReadOn": "the work's own paints moved, the rule off", "withTheBandLeftStanding": left}} if BAND else {}), "readsRedOnTheMadeCase": red, "linesWithNoReadingOnThisStill": no}, open(outp, "w"), indent=1)
print("outline_made:", "both lines of both tiers read red on the made case and 0 on the still against itself" if not no else "NO READING ON THIS STILL: " + "; ".join(no))
