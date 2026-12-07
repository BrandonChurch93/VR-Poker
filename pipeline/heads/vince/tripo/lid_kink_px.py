#!/usr/bin/env python3
"""lid_kink_px.py <folder of the stills> <out json> <commit> <changes> <the game tree's commit> <film blob> <rough blob>

Reads the flat-colour pictures lid_cards_px.sh drew and writes the row of the near lower lid's kink at its lowest point
(lead's B2030 (4)); lid_kink_px.json says what is read. The bar is the film tier's turn at the same face plus the floor;
ends 1 where rough stands over it.
"""
import json, os, sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_kink_px.json")))
folder, out, commit, changes, game, fblob, rblob = sys.argv[1:8]


def edge(p):                                                           # the lower edge of the near eye's opening, column by column
    a = np.asarray(Image.open(p).convert("RGB")).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    eye = ((g > 250) & (b > 250) & (r < 5)) | ((r > 250) & (b > 250) & (g < 5)); eye[:, C["nearEyeLeftOfPx"]:] = False
    cols = np.nonzero(eye.any(0))[0]; xs = np.arange(cols.min(), cols.max() + 1)
    return xs, np.array([np.nonzero(eye[:, x])[0].max() if eye[:, x].any() else -1 for x in xs])


def turn(xs, ys, i, L):                                                # degrees between the chord before column i and the chord after it
    if i - L < 0 or i + L >= len(xs) or min(ys[i - L], ys[i], ys[i + L]) < 0:
        return None
    return round(float(np.degrees(np.arctan2(ys[i] - ys[i - L], L)) - np.degrees(np.arctan2(ys[i + L] - ys[i], L))), 2)


def read(d, tier, face):
    xs, ys = edge(os.path.join(folder, d, "%s.%s.at13p3.probe.png" % (tier, face))); j = int(np.argmax(ys)); L = C["chordPx"]
    all_ = [(turn(xs, ys, i, L), i) for i in range(len(xs))]; all_ = [(t, i) for t, i in all_ if t is not None]; t_, i_ = max(all_)
    return {"openingsColumnsPx": [int(xs[0]), int(xs[-1])], "lowestPxAtColumnAndRow": [int(xs[j]), int(ys[j])], "turnAtTheLowestPxDeg": turn(xs, ys, j, L),
            "turnAtTheLowestPxDegByOtherChords": {str(l_): turn(xs, ys, j, l_) for l_ in C["chordPxAlsoTold"]},
            "largestTurnAlongTheEdgeDeg": t_, "largestTurnAtColumnAndRow": [int(xs[i_]), int(ys[i_])]}


rows = {t: {f: read(t, t, f) for f in C["faces"]} for t in ("film", "rough")}; again = {f: read("again", "rough", f) for f in C["faces"]}
floor = max(abs(rows["rough"][f]["turnAtTheLowestPxDeg"] - again[f]["turnAtTheLowestPxDeg"]) for f in C["faces"])
not_met = []
for f in C["faces"]:
    bar = round(rows["film"][f]["turnAtTheLowestPxDeg"] + floor, 2); got = rows["rough"][f]["turnAtTheLowestPxDeg"]; rows["rough"][f]["barDeg"] = bar; rows["rough"][f]["met"] = bool(got <= bar)
    if got > bar:
        not_met.append("rough %s: the lower edge turns %.2f degrees at its lowest px, bar %.2f (film's)" % (f, got, bar))
json.dump({"what": C["what"], "drawnFromCommit": commit, "changesInTheTree": int(changes), "gameTreesCommit": game, "headMirrored": False,
           "pair": {"pipeline/heads/vince/tripo/built/vince-head.film.glb": fblob, "pipeline/heads/vince/tripo/built/vince-head.rough.glb": rblob},
           "chordPx": C["chordPx"], "floorDegBetweenTwoRunsOnOneTree": round(float(floor), 2), "rows": rows, "roughDrawnAgain": again, "notMet": not_met}, open(out, "w"), indent=1)
print(json.dumps({t: {f: [r["turnAtTheLowestPxDeg"], r["largestTurnAlongTheEdgeDeg"]] for f, r in rows[t].items()} for t in rows})); print("floor", floor); print("\n".join(not_met) or "all met")
sys.exit(1 if not_met else 0)
