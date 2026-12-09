#!/usr/bin/env python3
"""behind_px.py <folder of the stills> <out json> <commit> <changes> <the game tree's commit>

Counts, in each probe picture holes.mjs drew with face.probeBehind (behind_px.sh), the px of the skin behind the lips
(green over 127, red and blue under 8) and sets them beside the bar of behind_px.json: no more px than the pair before in
any still (lead's B1855 (4)(b)); and, for speech's widest shape, the row of its own in behind_px.json's speechAaRow
(lead's B1859 (2)). Writes the rows and ends 1 where a still shows more or that row is not met.
"""
import json, os, sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "behind_px.json")))
folder, out, commit, changes, game = sys.argv[1:6]
rows = {"commit": commit, "changes": int(changes), "drawnOnTheGamesCommit": game, "headMirrored": False, "placeM": C["place"], "aimInTheHeadsFrameM": C["aimHead"],
        "uprightDeg": C["uprightDeg"], "px": C["px"], "startTick": None, "blink": False, "pairBefore": C["bar"]["pairBefore"], "stills": {}}
over = 0
for tier in ("film", "rough"):
    for face in C["faces"]:
        a = np.asarray(Image.open(os.path.join(folder, tier, "%s.%s.at26p3.probe.png" % (tier, face))).convert("RGB")).astype(int)
        n = int(((a[..., 1] > 127) & (a[..., 0] < 8) & (a[..., 2] < 8)).sum()); bar = C["bar"][tier][face]
        rows["stills"]["%s.%s" % (tier, face)] = {"px": n, "thePairBefore": bar, "more": n > bar}; over += n > bar
        print("%s %s: %d px of the skin behind the lips, the pair before %d%s" % (tier, face, n, bar, "  MORE" if n > bar else ""))
rows["stillsWithMore"] = int(over)
A = C.get("speechAaRow")                                              # speech's widest shape, a row of its own (lead's B1859 (2))
if A:
    rows["speechAaRow"] = {"draw": A["draw"], "theBarIs": "no more px than a291090d's pair shows at the laugh's peak", "tiers": {}}
    for tier in ("film", "rough"):
        n = rows["stills"]["%s.%s" % (tier, A["face"])]["px"]; bar = A["bar"][tier]
        rows["speechAaRow"]["tiers"][tier] = {"px": n, "bar": bar, "met": n <= bar}; over += n > bar
        print("%s %s, its own row: %d px of the skin behind the lips, bar %d%s" % (tier, A["face"], n, bar, "  NOT MET" if n > bar else ""))
with open(out, "w") as f:
    json.dump(rows, f, indent=1); f.write("\n")
sys.exit(1 if over else 0)
