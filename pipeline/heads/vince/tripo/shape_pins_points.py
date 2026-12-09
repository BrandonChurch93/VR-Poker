#!/usr/bin/env python3
"""shape_pins_points.py <folder with the pinned pair's follower> <that pair's commit>

Writes shape_pins.points.json beside shape_pins.json (lead's B4483 (2)(a)). shape_pins.json holds each shape's moves as one
sha256 over the points in their order, so it can only be asked of a file that keeps the points' numbers. A mouth fitted
over the head (pipeline/mouth/fit_mouth.py, mark: the head's mesh extras.mouthInside) takes points out and lays points in,
and the points left are renumbered. For such a file tests/faces.head.vince.test.ts matches the points it still holds by
rest place and asks of each that it moves as the pinned point at its place moves. This file gives it, for each tier and
each of the first <points of shape_pins.json> points of the pair: the rest place (three little-endian float32) and the
first 8 bytes of the sha256 of its moves (three little-endian float32, -0 written as 0) in every shape the mend does not
name, in the order of "shapes".

Before it writes it asks of the pair that every shape the mend does not name reads the sha256 of shape_pins.json over
those points: so the moves written here are the pair before's, not only this pair's. It changes no bar and no pin.
"""
import base64, hashlib, json, os, sys
import numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import mouth_read as mr

if __name__ == "__main__":
    folder, commit = sys.argv[1:3]; pf = os.path.join(HERE, "shape_pins.json"); pins = json.load(open(pf)); named = set(pins["theMendNames"])
    rec = {"what": "for a head with a mouth fitted over it: the rest place of every pinned point of the pair the mouth is fitted over and a short sha256 of its moves in every shape the mend does not name; written by shape_pins_points.py",
           "pairOf": commit, "pairBefore": pins["pairBefore"], "shapePinsSha256": hashlib.sha256(open(pf, "rb").read()).hexdigest(), "withinM": 0.00001}
    for tier in ("film", "rough"):
        glb = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(glb); h = g["head"]; n = pins[tier]["points"]; assert len(h["P"]) >= n
        names = [k for k in pins[tier]["shapes"] if k not in named]; rec.setdefault("shapes", names); assert rec["shapes"] == names
        moves = {k: np.ascontiguousarray(g["acc"](tg["POSITION"]), "<f4") for k, tg in zip(h["names"], h["targets"])}
        for k in names: assert hashlib.sha256(moves[k].tobytes()[:12 * n]).hexdigest() == pins[tier]["shapes"][k], "%s %s does not read the pin" % (tier, k)
        M = np.ascontiguousarray(np.stack([moves[k][:n] for k in names], 1) + np.float32(0), "<f4")
        short = b"".join(hashlib.sha256(M[i].tobytes()).digest()[:8] for i in range(n))
        rec[tier] = {"points": n, "blob": __import__("subprocess").run(["git", "hash-object", glb], capture_output=True, text=True).stdout.strip(),
                     "rest": base64.b64encode(np.ascontiguousarray(h["P"][:n], "<f4").tobytes()).decode(), "moves": base64.b64encode(short).decode()}
    out = os.path.join(HERE, "shape_pins.points.json")
    with open(out, "w") as f: json.dump(rec, f, indent=1); f.write("\n")
    print(json.dumps({"pairOf": commit, "shapes": len(rec["shapes"]), "film": [rec["film"]["points"], rec["film"]["blob"]], "rough": [rec["rough"]["points"], rec["rough"]["blob"]], "bytes": os.path.getsize(out)}))
