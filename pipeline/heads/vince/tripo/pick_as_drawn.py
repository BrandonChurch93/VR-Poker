#!/usr/bin/env python3
"""pick_as_drawn.py <page_weights.sh's work> <folder with the pair> <out json> <commit> <changes> <the game's commit> <the game's tree>

Where the page holds Vince's toothpick, against where the file's own ride would lay it.

page_weights.mjs reads, from the page's own scene at the laugh's still and at the far frame, every shape's weight that is
not 0, the head's place in the room and the place of the node `toothpick` under the node `head`. The head file is laid
with those weights (files only) and the stick is read twice: at the place the page holds it, and at the node's rest place
plus the sum of weight times the file's extras.rideM (src/faces/head.ts lays that for a man whose thing src/faces/names.ts
names in OWN_THING). Read each time: the least distance from the stick's surface to the lower lip's showing skin, to the
other skin, to the upper row and to the lower row, and from the stick's inner end to the upper row. Printed, with no bar
of its own: the bar is pick_hold.json's (1.0 mm against the upper row at every pose).
"""
import json, os, re, struct, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT


def dense(Q, T, k=3):
    a, b, c = Q[T[:, 0]], Q[T[:, 1]], Q[T[:, 2]]; out = []
    for i in range(k + 1):
        for j in range(k + 1 - i): out.append(a * (i / k) + b * (j / k) + c * (1 - i / k - j / k))
    return np.concatenate(out)


def tier(pair, work, t):
    f = "%s/vince-head.%s.glb" % (pair, t); b = open(f, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    nd = [x for x in J["nodes"] if x.get("name") == "toothpick"][0]; pr = J["meshes"][nd["mesh"]]["primitives"][0]; ac = J["accessors"][pr["attributes"]["POSITION"]]; bv = J["bufferViews"][ac["bufferView"]]
    off = bin0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); st = bv.get("byteStride", 12); SP = np.array([struct.unpack_from("<3f", b, off + i * st) for i in range(ac["count"])])
    hd = [x for x in J["nodes"] if x.get("name") == "head"][0]; nums = J["meshes"][hd["mesh"]].get("extras", {}).get("partNumbers") or hd.get("extras", {}).get("partNumbers")
    g = LT.load(f); pt = A.parts(g); part = g["part"]; tri = g["tri"]; sb = pt["sb"]; step = np.linalg.norm(g["T"]["jawOpen"], axis=1); most = step.max()
    sk = (part[tri] == nums["skin"]).all(1); low = sk & (step[tri] >= 0.5 * most).all(1); shows = ~sb[tri].any(1)
    K = {"theLowerLipsShowingSkin": tri[low & shows], "theOtherSkin": tri[sk & ~low], "theUpperRow": tri[(part[tri] == nums["teeth_upper"]).all(1)], "theLowerRow": tri[(part[tri] == nums["teeth_lower"]).all(1)]}
    rest = np.array(nd["translation"]); rm = nd["extras"]["rideM"]; mm = lambda v: round(float(v) * 1000, 2); out = {"file": subprocess.run(["git", "hash-object", f], capture_output=True, text=True).stdout.strip(), "theNodesRestPlaceM": [round(float(v), 6) for v in rest], "shapesTheFilesRideNames": len(rm)}
    for mode in ("laugh", "far"):
        r = json.load(open("%s/%s.%s.json" % (work, mode, t))); sh = r["shapes"]; Q = A.lay(g, sh); TR = {k: cKDTree(dense(Q, v)) for k, v in K.items()}
        ride = sum((v * np.array(rm[k]) for k, v in sh.items() if k in rm), np.zeros(3)); held = np.array(r["toothpick"]["local"][12:15]); row = {"says": r["what"], "state": r["state"], "shapes": sh, "headsPlaceInTheRoom": r["world"],
               "thePageHoldsTheNodeAtM": [round(float(v), 6) for v in held], "thatIsFromItsRestPlaceMm": mm(np.linalg.norm(held - rest)), "theFilesRideAtTheseWeightsMm": {"long": mm(np.linalg.norm(ride)), "xyz": [mm(v) for v in ride]},
               "thePageMovesTheStickByTheFilesRide": bool(np.linalg.norm(held - rest - ride) < 1e-5), "theStick": {}}
        for name, at in (("whereThePageHoldsIt", held), ("whereTheFilesRideWouldLayIt", rest + ride)):
            S = SP + at; c = S.mean(0); ax = np.linalg.svd(S - c)[2][0]; tt = (S - c) @ ax; e0 = c + ax * tt.min(); e1 = c + ax * tt.max(); inner, outer = (e0, e1) if abs(e0[0]) < abs(e1[0]) else (e1, e0); d = outer - inner; L = np.linalg.norm(d); d /= L
            rad = np.linalg.norm((S - c) - np.outer((S - c) @ ax, ax), axis=1).max(); al = np.arange(0, L + 1e-9, 0.0005); M = inner + np.outer(al, d); q = {}
            for k in TR: dd = TR[k].query(M)[0]; i = int(dd.argmin()); q[k] = {"clearMm": mm(dd[i] - rad), "atMmAlongFromTheInnerEnd": mm(al[i])}
            q["theInnerEndFromTheUpperRowMm"] = mm(TR["theUpperRow"].query(inner)[0]); q["theInnerEndFromTheLowerRowMm"] = mm(TR["theLowerRow"].query(inner)[0]); row["theStick"][name] = q
        out[mode] = row
    return out


def main():
    work, pair, outp, commit, changes, gamec, game = sys.argv[1:8]; names = open(os.path.join(game, "src/faces/names.ts")).read(); own = [l.strip() for l in names.split("\n") if "OWN_THING" in l and "=" in l]
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": commit, "changes": "zero +changes" if changes == "0" else "+%s changes" % changes, "headMirrored": False, "theGamesCommit": gamec,
           "theTreesLineThatNamesTheMensOwnThings": own, "itNamesVince": bool(re.search(r"Vince\s*:", " ".join(own))), "reader": {"file": "pipeline/heads/vince/tripo/page_weights.mjs, copied into the scratch worktree's pipeline/mouth", "gitBlob": subprocess.run(["git", "hash-object", os.path.join(HERE, "page_weights.mjs")], capture_output=True, text=True).stdout.strip()},
           "bar": "none of its own; pick_hold.json's stands (1.0 mm against the upper row at every pose)", "tiers": {t: tier(pair, work, t) for t in ("film", "rough")}}
    json.dump(rec, open(outp, "w"), indent=1)
    for t in ("film", "rough"):
        for m in ("laugh", "far"):
            r = rec["tiers"][t][m]; a = r["theStick"]["whereThePageHoldsIt"]; b = r["theStick"]["whereTheFilesRideWouldLayIt"]
            print("pick_as_drawn %s %s jawOpen %s: the page holds the stick %.2f mm from its rest place (the file's ride there: %.2f mm; moved by it: %s) | as held: lower lip %.2f mm clear, upper row %.2f, inner end %.2f from the upper row | by the ride: lower lip %.2f, upper row %.2f, inner end %.2f" % (
                t, m, r["shapes"].get("jawOpen"), r["thatIsFromItsRestPlaceMm"], r["theFilesRideAtTheseWeightsMm"]["long"], r["thePageMovesTheStickByTheFilesRide"], a["theLowerLipsShowingSkin"]["clearMm"], a["theUpperRow"]["clearMm"], a["theInnerEndFromTheUpperRowMm"], b["theLowerLipsShowingSkin"]["clearMm"], b["theUpperRow"]["clearMm"], b["theInnerEndFromTheUpperRowMm"]))


if __name__ == "__main__":
    main()
