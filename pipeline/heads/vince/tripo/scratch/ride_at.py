#!/usr/bin/env python3
"""ride_at.py <folder with the pair> <page weights json>...   (scratch; files only)
Where the stick stands at the weights the page lays (page_weights.mjs's json, its "shapes"): the node's rest place plus the
linear rides of extras.rideM, read by pick_seat.py's own row_of(). Prints, per tier named in the json, the stick's surface
against the upper row, the lower row, both lips' showing skin and the tongue (mm; under 0 = in it)."""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import pick_seat
pair = sys.argv[1]; heads = {}
for w in sys.argv[2:]:
    d = json.load(open(w)); t = d["tier"]
    if t not in heads:
        head, g = pick_seat.load(os.path.join(pair, "vince-head.%s.glb" % t)); n = [x for x in g["json"]["nodes"] if x.get("name") == "toothpick"][0]; SP = np.asarray(g["toothpick"]["P"], float)
        c = SP - SP.mean(0); ax = np.linalg.svd(c, full_matrices=False)[2][0]; s = c @ ax; r = np.linalg.norm(c - np.outer(s, ax), axis=1)
        if ax[2] < 0: ax = -ax; s = -s
        heads[t] = (head, n, ax, float(s.max() - s.min()), float(r.max()))
    head, n, ax, L, rad = heads[t]; W = {k: v for k, v in d["shapes"].items() if k in head.shapes}; ride = n["extras"]["rideM"]; t0 = np.array(n["translation"], float)
    at = t0 + sum(np.array(ride[k]) * v for k, v in W.items() if k in ride); row = pick_seat.row_of(head, W, at, t0, ax, np.arange(0.0, L + 1e-9, 0.0005), rad)
    print(os.path.basename(w), t, "radius %.2f mm" % (rad * 1e3), json.dumps({k: row[k] for k in ("upperTeeth", "lowerTeeth", "upperShowing", "lowerShowing", "tongue", "hiddenFromTheSeat", "moveMm", "crossesTheLipsAtMm", "inSkinPastTheLipsForMm")}))
