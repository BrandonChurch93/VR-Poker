#!/usr/bin/env python3
"""shape_pins.py <folder with a pair> <the pair's commit> [shape a mend names ...]

Writes shape_pins.json: for each tier of that pair, the head's draw's count of points and, for every shape, the sha256 of its
moves (three little-endian float32 a point, every point of the draw, showing and hidden, as the file's accessor reads out
dense). tests/faces.head.vince.test.ts asks of the pair that follows that every shape but the ones the mend names moves
every point as this pair moves it (lead's B1855 (4)(a)): a mend of one shape may not move another unseen.

Run after a pair is named, on that pair, with the names of the shapes the next mend is to change.
"""
import hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr


def pins(glb):
    g = mr.load(glb); h = g["head"]; out = {}
    for k, tg in zip(h["names"], h["targets"]):
        out[k] = hashlib.sha256(np.ascontiguousarray(g["acc"](tg["POSITION"]), "<f4").tobytes()).hexdigest()
    return {"points": int(len(h["P"])), "shapes": out}


if __name__ == "__main__":
    folder, commit, names = sys.argv[1], sys.argv[2], sys.argv[3:]
    rec = {"what": "the moves of every shape of the pair before, by sha256 of its float32 moves point by point; written by shape_pins.py",
           "pairBefore": commit, "theMendNames": names}
    for tier in ("film", "rough"):
        rec[tier] = pins(os.path.join(folder, "vince-head.%s.glb" % tier))
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "shape_pins.json"), "w") as f:
        json.dump(rec, f, indent=1); f.write("\n")
    print(json.dumps({"pairBefore": commit, "theMendNames": names, "film": [rec["film"]["points"], len(rec["film"]["shapes"])], "rough": [rec["rough"]["points"], len(rec["rough"]["shapes"])]}))
