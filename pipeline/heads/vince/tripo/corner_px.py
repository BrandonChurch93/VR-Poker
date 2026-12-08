#!/usr/bin/env python3
"""corner_px.py <folder of the pair before's stills> <folder of the pair's stills> <out json> <commit> <changes> <the game tree's commit>

Counts, at the laugh's peak from the seat and from the front on both tiers, the px inside the mouth's opening at its two
corners that the pair before draws as a tooth, the gums, the tongue or the mouth's hollow and the pair under the row
draws as skin (lead's B1886 (3)). Both are read in the pictures holes.mjs drew with face.probeParts (corner_px.sh): a
mouth's part is blue over 127 with red and green under 8; skin is red over 127 with blue under 8 (the skin behind the
lips is drawn yellow and counts as skin). The opening is the pair before's blue px; its corners are the outer thirds of
its width in the picture (his right is the picture's left). The pair before's own count is 0 by the making of the mask,
so the bar of corner_px.json is that many px in each view, both corners together. Writes the rows and ends 1 where a
view shows more.
"""
import json, os, sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "corner_px.json")))
before, folder, out, commit, changes, game = sys.argv[1:7]; bar = C["bar"]["pxOverThePairBeforeInEachView"]
name = "at%s" % str(C["uprightDeg"]).replace(".", "p")
rows = {"commit": commit, "changes": int(changes), "drawnOnTheGamesCommit": game, "headMirrored": False, "placeM": C["place"], "uprightDeg": C["uprightDeg"], "px": C["px"],
        "startTick": None, "blink": False, "pairBefore": C["bar"]["pairBefore"], "barPxInEachView": bar, "views": {}}
over = 0
def read(d, tier, face):
    return np.asarray(Image.open(os.path.join(d, tier, "%s.%s.%s.probe.png" % (tier, face, name))).convert("RGB")).astype(int)
for tier in ("film", "rough"):
    for face in C["faces"]:
        a = read(before, tier, face); b = read(folder, tier, face)
        mouth = (a[..., 2] > 127) & (a[..., 0] < 8) & (a[..., 1] < 8); skin = (b[..., 0] > 127) & (b[..., 2] < 8)
        xs = np.nonzero(mouth.any(0))[0]; x0, x1 = int(xs.min()), int(xs.max()); w = x1 - x0 + 1
        col = np.arange(a.shape[1])[None, :]; hit = mouth & skin
        right = int((hit & (col < x0 + w / 3.0)).sum()); left = int((hit & (col > x1 - w / 3.0)).sum()); mid = int(hit.sum()) - left - right
        n = left + right; more = n > bar; over += more
        rows["views"]["%s.%s" % (tier, face)] = {"theOpeningOfThePairBeforePx": int(mouth.sum()), "itsColumns": [x0, x1], "skinAtHisRightCornerPx": right, "skinAtHisLeftCornerPx": left,
                                               "bothCornersPx": n, "skinInTheMiddleThirdPx": mid, "more": bool(more)}
        print("%s %s: skin over the pair before's opening at his right corner %d px, at his left %d px, both %d (bar %d); in the middle third %d%s" % (tier, face, right, left, n, bar, mid, "  MORE" if more else ""))
rows["viewsWithMore"] = int(over)
with open(out, "w") as f:
    json.dump(rows, f, indent=1); f.write("\n")
sys.exit(1 if over else 0)
