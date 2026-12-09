#!/usr/bin/env python3
"""hairline_points.py <rough in> <rough out> <hairline_step.json>

Sets the rest places of the points named in hairline_step.json's "pointsMovedFirst" (the hair's builder's hs6: seven points of
the hair's edge at the front hairline, moved to Brandon's file's hairline; lead's B2063 (5)) before his hairline step runs.
Only POSITION of the head's draw is written, and the accessor's least and greatest; no facing, no texel place, no shape and no
other point changes. A point is named by its number in the head's draw and is checked first against the place it must stand
at now (to 0.001 mm), so that a head whose points are numbered otherwise stops here. "toM" is the new place in metres as the
float his own file holds (so that the file written is his hs6.moved.glb byte for byte where the head is the head he moved them
on); "toMm" is the same place as his record prints it, and the two are checked against each other.
Prints what it did as one json line.
"""
import json, struct, sys
import numpy as np

fin, fout, cfg = sys.argv[1:4]
M = json.load(open(cfg))["pointsMovedFirst"]
b = open(fin, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); body = bytearray(b[20 + n + 8:])
mesh = [m for m in j["meshes"] if m["name"] == "head"][0]; a = j["accessors"][mesh["primitives"][0]["attributes"]["POSITION"]]; v = j["bufferViews"][a["bufferView"]]
assert a["componentType"] == 5126 and a["type"] == "VEC3" and "sparse" not in a and v.get("byteStride", 12) == 12
o = v.get("byteOffset", 0) + a.get("byteOffset", 0); P = np.frombuffer(bytes(body[o:o + 12 * a["count"]]), "<f4").reshape(-1, 3).copy()
told = []
for row in M["points"]:
    i = row["point"]; was = P[i].astype(float) * 1000
    if np.abs(was - np.array(row["fromMm"])).max() > 0.001:
        sys.exit("point %d stands at %s mm, not at %s: this head's points are not the head's the move was made on" % (i, np.round(was, 3).tolist(), row["fromMm"]))
    P[i] = np.array(row["toM"], "<f8").astype("<f4")
    if np.abs(P[i].astype(float) * 1000 - np.array(row["toMm"])).max() > 0.001:
        sys.exit("point %d: toM and toMm do not say one place" % i)
    told.append({"point": i, "movedMm": round(float(np.linalg.norm(P[i].astype(float) * 1000 - was)), 2)})
body[o:o + 12 * a["count"]] = P.astype("<f4").tobytes()
a["min"] = [float(x) for x in P.min(0)]; a["max"] = [float(x) for x in P.max(0)]
js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
out = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(body)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(body)) + b"BIN\x00" + bytes(body)
open(fout, "wb").write(out)
print(json.dumps({"pointsMoved": len(told), "moved": told, "bytesIn": len(b), "bytesOut": len(out)}))
