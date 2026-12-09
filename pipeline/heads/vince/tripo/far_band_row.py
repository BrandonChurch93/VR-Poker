#!/usr/bin/env python3
"""far_band_row.py <work of far_frame.sh on a pair> <folder with the pair> <the game's commit the stills were drawn on> <out json>

The dark band between the upper lip and the upper teeth at the far frame (lead's B3382 (2), B3422 (3)): the engine's
night, seed 2, tick 3,998 (Vince speaks line D5.08, his face turned to Donnie), from the seat's eye at 13.3 degrees,
1280 by 720, as far_frame.sh draws it lit and with lip_crest_paint.py's flat colours by part.

In every column of the still that holds px of the upper row of teeth (red in the paint), the px from the row's top px
up to the first px of the head's skin before the line that stands over seamLumOver (the lip showing), upMostPx up at
the most. The px of that run are named by the paint: the head's own (its skin before the line, standing dark; its skin
behind the lips; its skin on the mouth's loop; its skin seen from behind), the first mouth's pieces (gums, tongue,
lining, lower teeth), and px the paint gives to no part (the mixed px of an edge).
THE ROW: the columns that hold any px of the head's own in the run. The bar is 0 columns on each tier (the copy holds
no dark between lip and teeth in its side rows: STATED by the lead's two readers, not read here). Beside it, printed
with no bar: how tall the head's own px stand in a column against the teeth's own height, the px by part, the columns
that hold px of the first mouth's pieces, and the mixed px.
Writes "zero +changes" only when git status is empty.

A fifth word (lead's B3451) reads the same band on other stills of the same pair instead of the far frame: a JSON list of
{"name", "lit", "paint", "says"}, lit and paint being paths under <work> with %s where the tier stands. Each still's
rows go under "stills" by name with the same bar of 0 columns; beside them, with no bar, the px by part within upMostPx
of the upper row's own px and, of the head's skin behind the lips there, the px at or under seamLumOver (the dark px
behind the lip's edge). A still may name "paintSkin", the colour its paint lays the skin before the line in
(holes.mjs's paint lays it at 188, 188, 188, far_frame.sh's at whose_px.py's own); without it a reader that knows the
other colour never finds the lip and reads no column. A tier whose reader reads 0 columns is NOT MET by name: a row
that read nothing is not met.

THE DARK PX'S BAR (lead's B3606 (4), written before the trial it is read on): with FAR_BAND_COPY=<the copy of F2's
laughing face, png> the same count is read on the copy by the same steps (upper_lip_row.py's cut for the copy's upper
row of teeth, in its box; the copy holds no paint, so every px that is not of the row is taken as skin): in every column
of the copy's upper row, the px from the row's top px up to the first px over seamLumOver, upMostPx up at the most. The
bar is the copy's own share of its columns that hold such a px; a tier is met when the share of its read columns that
hold a px of the head's own at or under seamLumOver is no greater. Without the copy the count is printed with no bar.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import whose_px as W
K = {"seamLumOver": W.K["seamLumOver"], "upMostPx": W.K["upMostPx"], "barColumns": 0, "fovDeg": 13.3, "seed": 2, "tick": 3998, "line": "D5.08"}
HEADS = ("theHeadsSkinBeforeTheLine", "theHeadsSkinBehindTheLips", "theHeadsSkinOnTheMouthsLoop", "theHeadsSkinSeenFromBehind")


def tier(work, t, lit="lit/vince_%s_cam13.3.png", paint="paint/vince_%s_cam13.3.png", whole=False, skin=None):
    A = np.asarray(Image.open(os.path.join(work, lit % t)).convert("RGB")).astype(float); P = np.asarray(Image.open(os.path.join(work, paint % t)).convert("RGB")).astype(int)
    L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]; old = W.K["paintSkin"]; W.K["paintSkin"] = skin or old; k = W.classes(P); W.K["paintSkin"] = old; up = W.NAMES.index("upperTeeth"); heads = [W.NAMES.index(n) for n in HEADS]
    cols = np.nonzero((k == up).any(0))[0]; by = {}; own = []; teeth = []; his = 0; mixed = 0; read = 0; at = []; dk = {}; dcols = 0; lums = []
    for x in cols:
        ys = np.nonzero(k[:, x] == up)[0]; t0 = int(ys.min()); y = t0 - 1; run = []
        while y >= 0 and t0 - y <= K["upMostPx"] and not (k[y, x] == 0 and L[y, x] > K["seamLumOver"]):
            run.append(y); y -= 1
        if t0 - y > K["upMostPx"]: continue
        read += 1; h = [yy for yy in run if k[yy, x] in heads]; o = [yy for yy in run if k[yy, x] >= 0 and k[yy, x] not in heads]; m = [yy for yy in run if k[yy, x] < 0]
        for yy in run: nm = W.NAMES[k[yy, x]] if k[yy, x] >= 0 else "mixed"; by[nm] = by.get(nm, 0) + 1
        if h: own.append(len(h)); teeth.append(len(ys)); at.append(int(x))
        d = [yy for yy in h if L[yy, x] <= K["seamLumOver"]]; dcols += 1 if d else 0; lums += [float(L[yy, x]) for yy in h]
        for yy in d: dk[W.NAMES[k[yy, x]]] = dk.get(W.NAMES[k[yy, x]], 0) + 1
        his += 1 if o else 0; mixed += len(m)
    out = {"columnsWithTheUpperRow": int(len(cols)), "columnsRead": read, "columnsThatHoldPxOfTheHeadsOwn": len(own), "fromXToX": [min(at), max(at)] if at else None,
            "theHeadsOwnPx": int(sum(own)), "tallMeanPx": round(float(np.mean(own)), 2) if own else 0.0, "tallGreatestPx": int(max(own)) if own else 0, "theTeethsOwnHeightInThoseColumnsMeanPx": round(float(np.mean(teeth)), 2) if teeth else 0.0,
            "pxByPart": by, "columnsThatHoldPxOfTheFirstMouthsPieces": his, "mixedPx": mixed,
            "ofTheHeadsOwnPxThoseAtOrUnderSeamLumOver": {"says": "the row counts the skin behind the lips by part, lit or not; this says how many of the row's px stand dark on the lit still. Its bar is the copy's own share of columns where FAR_BAND_COPY names the copy; else it is printed with no bar", "px": int(sum(dk.values())), "columnsThatHoldOne": dcols, "pxByPart": dk, "lumOfTheHeadsOwnPxQuartiles": [round(float(v), 1) for v in np.percentile(lums, [25, 50, 75])] if lums else None}}
    if whole:
        ys, xs = np.nonzero(k == up); m = K["upMostPx"]
        if len(xs):
            y0, y1, x0, x1 = max(0, int(ys.min()) - m), int(ys.max()) + m + 1, max(0, int(xs.min()) - m), int(xs.max()) + m + 1; kk = k[y0:y1, x0:x1]; sb = kk == W.NAMES.index("theHeadsSkinBehindTheLips")
            out["withinUpMostPxOfTheUpperRow"] = {"boxPx": [x0, y0, x1, y1], "pxByPart": {n: int((kk == i).sum()) for i, n in enumerate(W.NAMES) if n != "theHeadsSkinBeforeTheLine"}, "theHeadsSkinBehindTheLipsPxAtOrUnderSeamLumOver": int((sb & (L[y0:y1, x0:x1] <= K["seamLumOver"])).sum())}
    return out


def copy(png):
    import upper_lip_row as U
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = U.K["copyUpperRowBox"]; L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]
    teeth = (A[..., 0] - A[..., 2] < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); row = np.zeros(teeth.shape, bool); row[y0:y1, x0:x1] = teeth[y0:y1, x0:x1]
    cols = np.nonzero(row.any(0))[0]; read = 0; dcols = 0; px = 0; least = []
    for x in cols:
        t0 = int(np.nonzero(row[:, x])[0].min()); y = t0 - 1; run = []
        while y >= 0 and t0 - y <= K["upMostPx"] and not L[y, x] > K["seamLumOver"]:
            run.append(y); y -= 1
        if t0 - y > K["upMostPx"]: continue
        read += 1; dcols += 1 if run else 0; px += len(run); least.append(float(L[max(t0 - 6, 0):t0, x].min()))
    return {"box": U.K["copyUpperRowBox"], "columnsWithTheUpperRow": int(len(cols)), "columnsRead": read, "columnsThatHoldAPxAtOrUnderSeamLumOver": dcols, "px": px,
            "shareOfTheColumns": round(dcols / max(read, 1), 4), "leastLumInThe6PxOverTheTeeth": round(min(least), 1) if least else None}


def main():
    work, pair, game, outp = sys.argv[1:5]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    blob = lambda t: subprocess.run(["git", "-C", HERE, "hash-object", "%s/vince-head.%s.glb" % (pair, t)], capture_output=True, text=True).stdout.strip()
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
           "theGamesCommitTheStillsWereDrawnOn": game, "pair": {t: {"blob": blob(t), "bytes": os.path.getsize("%s/vince-head.%s.glb" % (pair, t))} for t in ("film", "rough")}, "reads": K, "theCopy": "0 columns: STATED by the lead's two readers (B3382 (2)), not read here"}
    bad = []; stills = json.loads(sys.argv[5]) if len(sys.argv) > 5 else None; cp = copy(os.environ["FAR_BAND_COPY"]) if os.environ.get("FAR_BAND_COPY") else None
    if cp: rec["theCopysDarkPx"] = cp; rec["darkPxBar"] = "the share of a tier's read columns that hold a px of the head's own at or under seamLumOver is no greater than the copy's %.4f (%d of %d columns)" % (cp["shareOfTheColumns"], cp["columnsThatHoldAPxAtOrUnderSeamLumOver"], cp["columnsRead"])
    if stills:
        rec["reads"] = {k: v for k, v in K.items() if k not in ("fovDeg", "seed", "tick", "line")}; rec["stills"] = {}
    for st in (stills or [None]):
      for t in ("film", "rough"):
        if st: r = tier(work, t, st["lit"], st["paint"], True, st.get("paintSkin")); rec["stills"].setdefault(st["name"], {"says": st.get("says", ""), "lit": st["lit"], "paint": st["paint"], **({"paintSkin": st["paintSkin"]} if st.get("paintSkin") else {})})[t] = r; t = st["name"] + " " + t
        else: r = rec[t] = tier(work, t)
        if r["columnsRead"] == 0: bad.append("%s: the reader read 0 of %d columns of the upper row: the row is not read" % (t, r["columnsWithTheUpperRow"]))
        if r["columnsThatHoldPxOfTheHeadsOwn"] > K["barColumns"]:
            bad.append("%s: %d of %d columns of the upper row hold dark px of the head's own between the teeth's top and the lip showing (%.2f px tall on the mean, %d at the most, against teeth %.2f px tall) against 0" % (t, r["columnsThatHoldPxOfTheHeadsOwn"], r["columnsRead"], r["tallMeanPx"], r["tallGreatestPx"], r["theTeethsOwnHeightInThoseColumnsMeanPx"]))
        dk = r["ofTheHeadsOwnPxThoseAtOrUnderSeamLumOver"]; dk["shareOfTheColumnsRead"] = round(dk["columnsThatHoldOne"] / max(r["columnsRead"], 1), 4)
        if cp and dk["shareOfTheColumnsRead"] > cp["shareOfTheColumns"]:
            bad.append("%s: %d of %d columns of the upper row (%.4f) hold a px of the head's own at or under Lum %g between the teeth's top and the lip showing, %d px, against the copy's %d of %d columns (%.4f)" % (t, dk["columnsThatHoldOne"], r["columnsRead"], dk["shareOfTheColumnsRead"], K["seamLumOver"], dk["px"], cp["columnsThatHoldAPxAtOrUnderSeamLumOver"], cp["columnsRead"], cp["shareOfTheColumns"]))
    sh = {}
    for t in ("film", "rough"):
        f = os.path.join(work, "lit", "%s.back.json" % t); sh[t] = json.load(open(f)).get("shadows", "on") if os.path.exists(f) else "on"
    rec["theLampsShadowsInTheStills"] = sh
    ct = {}
    for t in ("film", "rough"):
        f = os.path.join(work, "lit", "%s.back.json" % t); ct[t] = json.load(open(f)).get("cut", "none") if os.path.exists(f) else "none"
    if set(ct.values()) != {"none"}: rec["theCutInTheStills"] = ct; rec["says"] = "drawn with far_frame.mjs's cut of the head's material in the page alone (lead's B3575 (4): flat, the light that leaves each px of the head's mesh is its own paint; oneSided, twoSided, the material's side): a print beside the row as the page draws it, and no pair is met by it"
    if "off" in sh.values(): rec["says"] = "drawn with the lamps' shadows off (far_frame.mjs turns the shadow pass of the page's own drawer off before the stills; every light keeps its place, colour and strength, no file of the tree is touched): a print beside the row with the shadows on, and no pair is met by it"
    rec["bar"] = "0 columns on each tier"; rec["met"] = (not bad) and "off" not in sh.values() and set(ct.values()) == {"none"}; rec["notMet"] = bad; json.dump(rec, open(outp, "w"), indent=1)
    if stills:
        for n, v in rec["stills"].items():
            for t in ("film", "rough"): print("far_band_row", n, t, json.dumps(v[t]))
    else:
        for t in ("film", "rough"): print("far_band_row", t, json.dumps(rec[t]))
    print("far_band_row: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)))


if __name__ == "__main__": main()
