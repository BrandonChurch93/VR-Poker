#!/usr/bin/env python3
"""pick_radii.py <folder with the pair> <folder to write> <out json> [<mm the stick is to read at the middle of its length, 3.82> [<share of the barrel's lost radius its middle line is let down by, 0>]]

A trial on a pair that is already built (lead's B3730 (4)): the toothpick's form alone. The stick's own points (the same
60, the same triangles) are drawn in toward its own middle line by one share, the same for every ring, so that its width
at the middle of its length (read as pick_width_row.py reads it: twice the ring's radius, straight between two rings)
is the mm named. Each ring keeps its place along the stick; the normals lean by the same share. The node's rest place
and extras.rideM are not touched: where the stick rides is not this tool's (lead's B3730 (4): the faces' owner's
trial). Nothing else of the file is written: no point, shape, colour, triangle or picture of the head, no other node.
The file's JSON is written as it was (compact); POSITION's min and max change, so its length may change by their
digits: where it comes out shorter it is filled with spaces to the old length (the bytes stay), where longer the
record says by how many.
The fifth word (a trial beside the first, for the lead to choose): a thinner stick about the same middle line stands
off the lower lip by what its barrel's radius lost. With a share over 0 the stick's own points are let down, square to
its line and toward the lower lip (pick_seat.py's own way down: the room's up made square to the stick), by that share
of the lost radius; at 1 its underside stands where it stood in every face. The node's rest place and the rides are
still not written; the stick's inner end then stands lower by the same mm in every face, said in the record."""
import json, os, struct, subprocess, sys
import numpy as np
src, dst, outp = sys.argv[1:4]; want = float(sys.argv[4]) * 1e-3 if len(sys.argv) > 4 else 0.00382; down = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
os.makedirs(dst, exist_ok=True); blob = lambda p: subprocess.check_output(["git", "hash-object", p], text=True).strip(); rec = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "widthAtTheMiddleAskedMm": round(want * 1e3, 3), "tiers": {}}
for t in ("film", "rough"):
    p = os.path.join(src, "vince-head.%s.glb" % t); raw = open(p, "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; txt = raw[20:20 + jl]; j = json.loads(txt); bin_ = bytearray(raw[20 + jl + 8:])
    assert json.dumps(j, separators=(",", ":")).encode() == txt.rstrip(b" "), "the file's JSON is not written compact: not this tool's to write back"
    n = [x for x in j["nodes"] if x.get("name") == "toothpick"][0]; pr = j["meshes"][n["mesh"]]["primitives"][0]; aP = j["accessors"][pr["attributes"]["POSITION"]]; aN = j["accessors"][pr["attributes"]["NORMAL"]]
    off = lambda a: j["bufferViews"][a["bufferView"]].get("byteOffset", 0) + a.get("byteOffset", 0)
    P = np.frombuffer(bytes(bin_), "<f4", aP["count"] * 3, off(aP)).reshape(-1, 3).astype(float); N = np.frombuffer(bytes(bin_), "<f4", aN["count"] * 3, off(aN)).reshape(-1, 3).astype(float)
    m0 = P.mean(0); c = P - m0; ax = np.linalg.svd(c, full_matrices=False)[2][0]; s = c @ ax; key = np.round(s, 5); rings = [np.where(key == k)[0] for k in np.unique(key)]
    cen = np.array([P[r].mean(0) for r in rings]); o = cen[0]; ax = cen[-1] - cen[0]; ax /= np.linalg.norm(ax)          # the middle line: through the end rings' own middles
    s = (P - o) @ ax; rad = (P - o) - np.outer(s, ax); xs = np.array([s[r].mean() for r in rings]); ws = np.array([2 * np.linalg.norm(rad[r], axis=1).mean() for r in rings]); order = np.argsort(xs)
    mid = float(np.interp((xs.min() + xs.max()) / 2, xs[order], ws[order])); share = want / mid; Q = o + np.outer(s, ax) + rad * share
    up = np.array([0.0, 1.0, 0.0]); nn = up - (up @ ax) * ax; nn /= np.linalg.norm(nn); lost = float(ws.max() / 2 * (1 - share)); Q = Q - nn * lost * down
    a = N @ ax; rr = N - np.outer(a, ax); ln = np.linalg.norm(rr, axis=1); M = N.copy(); k = ln > 1e-6; M[k] = rr[k] / ln[k, None] + np.outer(a[k] / ln[k] * share, ax); M[k] /= np.linalg.norm(M[k], axis=1)[:, None]
    q32 = Q.astype("<f4"); bin_[off(aP):off(aP) + q32.nbytes] = q32.tobytes(); m32 = M.astype("<f4"); bin_[off(aN):off(aN) + m32.nbytes] = m32.tobytes()
    aP["min"] = [float(x) for x in q32.min(0)]; aP["max"] = [float(x) for x in q32.max(0)]
    new = json.dumps(j, separators=(",", ":")).encode(); bare = len(new); new += b" " * max(jl - len(new), -len(new) % 4)
    outb = raw[:8] + struct.pack("<I", 12 + 8 + len(new) + 8 + len(bin_)) + struct.pack("<I", len(new)) + b"JSON" + new + struct.pack("<I", len(bin_)) + b"BIN\x00" + bytes(bin_); f = os.path.join(dst, "vince-head.%s.glb" % t); open(f, "wb").write(outb)
    rec["tiers"][t] = {"gitBlobBeforeAndAfter": [blob(p), blob(f)], "bytesBeforeAndAfter": [len(raw), len(outb)], "jsonBytesBeforeAndAfter": [jl, len(new)], "jsonBytesWithoutTheSpacesAtItsEnd": [len(txt.rstrip(b" ")), bare], "theSticksPoints": int(len(P)), "rings": len(rings),
                       "share": round(share, 5), "widthAtTheMiddleBeforeAndAfterMm": [round(mid * 1e3, 3), round(mid * share * 1e3, 3)], "theSticksPointsMovedAtMostMm": round(float(np.linalg.norm(Q - P, axis=1).max()) * 1e3, 3),
                       "ringsMiddlesMovedAtMostMm": round(float(max(np.linalg.norm(Q[r].mean(0) - P[r].mean(0)) for r in rings)) * 1e3, 4), "theBarrelsRadiusLostMm": round(lost * 1e3, 3), "theSticksMiddleLineLetDownMm": round(lost * down * 1e3, 3), "restPlaceAndRides": "as they were (not written)",
                       "bytesOfTheBinaryPartThatDiffer": int(sum(x != y for x, y in zip(raw[20 + jl + 8:], bytes(bin_)))), "bytesOfTheBinaryPartThatHoldTheSticksPointsAndNormals": int(q32.nbytes + m32.nbytes)}
    print(t, json.dumps(rec["tiers"][t]))
json.dump(rec, open(outp, "w"), indent=1)
