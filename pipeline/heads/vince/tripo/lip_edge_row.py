#!/usr/bin/env python3
"""lip_edge_row.py <work of lip_crest_lit.sh on a pair> <the copy of F2's laughing face, png> <out json>

The upper lip's lower edge over the upper teeth at the laugh's still, as one curve (lead's B3312, from a reader's words
on m171: a trial's "lip's edge is stepped, with an angular notch", the copy's "one curve", 3 steps in 117 columns by his
count; lead's B3316 (2)).

Read on the paint of the laugh's still (lip_crest_lit.sh's, the seat's eye, 13.3 degrees upright, 1280 by 720), both
tiers: in every column that holds px of the upper row of teeth, going down from 2 band heights over the teeth's top px
(the band as upper_lip_row.py's), the edge is the last px of the head's skin before the line that stands over the first
px that is not. The paint is the head's own parts in flat colours, so this is the outline of the lip's skin itself,
whatever the light does on it.

In the copy there is no paint, and a cut by one level of colour flickers there (the lip runs into the teeth over 6 to 10
px; read at red less blue under 35, 45, 55, 65 and 75 the count of steps was 16, 11, 5, 21 and 17). The copy's edge is
read by the steepest fall instead, which takes no level: in every column of the upper row (upper_lip_row.py's cut for
the teeth, in its box), from fallWindowUpPx over the teeth's top px to 2 px under it, the edge is the px under which red
less blue falls most (the mean of fallOverPx px above less the mean of fallOverPx px below).

Two counts, each read twice: on the edge as it is read column by column, and on the edge with every column's height
replaced by the median of medianAcrossColumns neighbouring columns' (a lone column's spike goes; a notch wider than
half of that stays). The copy's column-by-column read is printed and carries no bar: its lone spikes are columns where a
gap between two teeth falls more steeply than the lip's edge. (1) STEPS: neighbouring columns whose edge differs by
stepPx px or more, a 100 columns. (2) OFF ONE CURVE: the greatest distance in px of the edge from one cubic fitted to it
over the row.

The bars are the copy's own, by the median read: a tier is met when its steps a 100 columns are no more than the
copy's and its greatest distance off one curve, AS A SHARE OF THE ROW'S WIDTH (the columns read), is no more than the
copy's. The lead's B3337 (2) rules that share as the bar, both figures printed: the copy's row is 132 columns wide and
the still's about 270, so the px are each picture's own; by that ruling's numbers the copy reads 0.0164, trial q's film
0.0153 (met) and its rough 0.0174 (NOT MET). Before that ruling the tool held the px themselves as the bar (the records
of a623004f). Writes "zero +changes" only when git status is empty.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upper_lip_row as U
K = {"stepPx": 2, "medianAcrossColumns": 5, "fallOverPx": 3, "fallWindowUpPx": 12}
HERE = os.path.dirname(os.path.abspath(__file__))


def counts(xs, ys):
    xs = np.asarray(xs); ys = np.asarray(ys, float); n = len(xs); nb = np.diff(xs) == 1
    st = [[int(xs[i + 1]), int(ys[i + 1] - ys[i])] for i in np.nonzero(nb & (np.abs(np.diff(ys)) >= K["stepPx"]))[0]]
    u = (xs - xs.mean()) / xs.std(); dev = ys - np.polyval(np.polyfit(u, ys, 3), u); w = int(np.argmax(np.abs(dev)))
    return {"columns": int(n), "steps": len(st), "stepsA100Columns": round(100.0 * len(st) / n, 2), "theStepsAtXAndPx": st[:40], "offOneCurveGreatestPx": round(float(np.abs(dev).max()), 1), "offOneCurveGreatestAtX": int(xs[w]),
            "offOneCurveGreatestAsAShareOfTheColumns": round(float(np.abs(dev).max()) / n, 4)}


def both(xs, ys):
    xs = np.asarray(xs); ys = np.asarray(ys, float); h = K["medianAcrossColumns"] // 2
    med = np.array([np.median(ys[max(i - h, 0):i + h + 1]) for i in range(len(ys))])
    return {"columnByColumn": counts(xs, ys), "medianAcross": counts(xs, med)}


def pair(work, tier):
    c = U.K["cut"]; P = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]; r, g, b = P[..., 0], P[..., 1], P[..., 2]
    tint = (b - r > 16) & (b - g > 8); mag = (r > 150) & (b > 150) & (g < 110) & ~tint; red = (r - g > 110) & (r - b > 110) & ~mag; green = (g - r > 40) & (g - b > 60)
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    skin = (abs(r - U.K["paintSkin"][0]) <= 6) & (abs(g - U.K["paintSkin"][1]) <= 6) & (abs(b - U.K["paintSkin"][2]) <= 6) & ~(tint | mag | red | green | yel | white)
    cols = np.nonzero(red.any(0))[0]
    if len(cols) == 0: return None
    width = int(cols.max() - cols.min() + 1); H = max(int(round(U.K["bandShareOfTheRowsWidth"] * width)), 3); xs = []; ys = []
    for x in cols:
        t = int(np.nonzero(red[:, x])[0].min()); y = max(t - 2 * H, 0)
        while y <= t + H and not skin[y, x]: y += 1
        if not skin[y, x]: continue                                      # no skin before the line over this column
        while y + 1 < skin.shape[0] and skin[y + 1, x]: y += 1
        xs.append(int(x) + c[0]); ys.append(y + c[1])
    return {"theUpperRowsWidthPx": width, **both(xs, ys)}


def copy(png):
    A = np.asarray(Image.open(png).convert("RGB")).astype(float); x0, y0, x1, y1 = U.K["copyUpperRowBox"]; m = A[..., 0] - A[..., 2]; k = K["fallOverPx"]
    teeth = (m < U.K["teethRedLessBlueUnder"]) & (A.min(-1) > U.K["teethLeastOver"]); xs = []; ys = []
    for x in range(x0, x1):
        t = np.nonzero(teeth[y0:y1, x])[0]
        if len(t) == 0: continue
        ty = y0 + int(t.min()); f = [(m[y - k + 1:y + 1, x].mean() - m[y + 1:y + 1 + k, x].mean(), -y) for y in range(ty - K["fallWindowUpPx"], ty + 3)]
        xs.append(x); ys.append(-max(f)[1])
    return {"theUpperRowsWidthPx": int(max(xs) - min(xs) + 1), **both(xs, ys)}


if __name__ == "__main__":
    work, png, outp = sys.argv[1:4]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    C = copy(png); bar = C["medianAcross"]
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
           "still": "Vince, line C6.21, face laugh, preset hand.before-draw, the seat's eye, 13.3 degrees upright, 1280 by 720; the laugh starts at tick 1,200 and the still stands 60 ticks on; whether a blink stands in it: UNKNOWN",
           "reads": {**K, "ofUpperLipRow": U.K}, "work": os.path.relpath(os.path.abspath(work), git("rev-parse", "--show-toplevel")), "theCopy": C,
           "barStepsA100Columns": bar["stepsA100Columns"], "barOffOneCurveGreatestAsAShareOfTheColumns": bar["offOneCurveGreatestAsAShareOfTheColumns"], "theCopysOffOneCurveGreatestPxNoBar": bar["offOneCurveGreatestPx"], "tiers": {}}
    bad = []
    for tier in ("film", "rough"):
        R = pair(work, tier); rec["tiers"][tier] = R; M = None if R is None else R["medianAcross"]
        if M is None or M["stepsA100Columns"] > bar["stepsA100Columns"]: bad.append("%s: %s steps of %d px or more a 100 columns of the lip's lower edge against the copy's %s" % (tier, "no read" if M is None else M["stepsA100Columns"], K["stepPx"], bar["stepsA100Columns"]))
        if M is None or M["offOneCurveGreatestAsAShareOfTheColumns"] > bar["offOneCurveGreatestAsAShareOfTheColumns"]: bad.append("%s: the lip's lower edge stands %s of the row's width off one curve at the most (%s px) against the copy's %s (%s px)" % (tier, "no read" if M is None else M["offOneCurveGreatestAsAShareOfTheColumns"], "no read" if M is None else M["offOneCurveGreatestPx"], bar["offOneCurveGreatestAsAShareOfTheColumns"], bar["offOneCurveGreatestPx"]))
        print("lip_edge_row", tier, json.dumps({k: {a: v[a] for a in ("columns", "steps", "stepsA100Columns", "offOneCurveGreatestPx", "offOneCurveGreatestAtX", "offOneCurveGreatestAsAShareOfTheColumns")} for k, v in R.items() if isinstance(v, dict)}) if R else None)
    print("lip_edge_row the copy", json.dumps({k: {a: v[a] for a in ("columns", "steps", "stepsA100Columns", "offOneCurveGreatestPx", "offOneCurveGreatestAtX", "offOneCurveGreatestAsAShareOfTheColumns")} for k, v in C.items() if isinstance(v, dict)}))
    rec["met"] = not bad; rec["notMet"] = bad
    json.dump(rec, open(outp, "w"), indent=1)
    print("lip_edge_row: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)))
