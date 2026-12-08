#!/usr/bin/env python3
"""pick_reseat.py <folder with the pair> <folder to write> <out json> [<json of numbers laid over tripo.json's toothpick>]

A trial on a pair that is already built: the toothpick alone is made and seated again (lead's B3715 (2), STATED by the
faces' owner's mail: a thinner pick is the head's builder's trial). pick_seat.py's own seat() is run on each tier's file
as it stands, with tripo.json's toothpick numbers and the trial's laid over them and the same list of faces fit_head.py
fits (presets.json's faces and more; tripo.json's toothpick.faces at each share of facesAt). Written: the stick's points
and normals (the same count; the file's own triangles are kept), its POSITION's min and max, the node's rest place and
extras.rideM. Nothing else of the file: no point, shape, colour, triangle or picture of the head, no other node. The
file's JSON is written as it was (compact); its length may change by the digits of the numbers, said in the record
with the bytes before and after. With no fourth word the stick is seated again as tripo.json has it, which says how far
the file's seat stands from what seat() gives on the file's lips today."""
import json, os, struct, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import pick_seat
src, dst, outp = sys.argv[1:4]; over = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}; K = json.load(open(os.path.join(HERE, "tripo.json"))); cfg = {**K["toothpick"], **over}
pre = json.load(open(os.path.join(HERE, "..", "presets.json"))); faces = {**{"preset " + k: v for k, v in pre["faces"].items()}, **{"preset " + k: v for k, v in pre.get("more", {}).items()}}
for k, v in cfg["faces"].items():
    for q in cfg["facesAt"]: faces["%s x%s" % (k, q)] = {n: w * q for n, w in v.items()}
os.makedirs(dst, exist_ok=True); blob = lambda p: subprocess.check_output(["git", "hash-object", p], text=True).strip(); rec = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "laidOverTripoJsonsToothpick": over, "tiers": {}}
for t in ("film", "rough"):
    p = os.path.join(src, "vince-head.%s.glb" % t); raw = open(p, "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; txt = raw[20:20 + jl]; j = json.loads(txt); bin_ = bytearray(raw[20 + jl + 8:])
    assert json.dumps(j, separators=(",", ":")).encode() == txt.rstrip(b" "), "the file's JSON is not written compact: not this tool's to write back"
    assert not K["tiers"][t].get("shapesLeftOut"), "a tier that leaves shapes out is not this tool's to seat"
    head, _ = pick_seat.load(p); SP, SN, ST, t0, ride, r5 = pick_seat.seat(head, cfg, faces)
    n = [x for x in j["nodes"] if x.get("name") == "toothpick"][0]; pr = j["meshes"][n["mesh"]]["primitives"][0]; aP = j["accessors"][pr["attributes"]["POSITION"]]; aN = j["accessors"][pr["attributes"]["NORMAL"]]; aI = j["accessors"][pr["indices"]]
    off = lambda a: j["bufferViews"][a["bufferView"]].get("byteOffset", 0) + a.get("byteOffset", 0)
    assert aP["count"] == len(SP) == aN["count"] and aI["count"] == ST.size, "the stick's counts differ: not written"
    # the triangles stay the file's own. seat()'s list may turn a triangle of the two end caps round (pick_seat.py's stick_mesh finds a cap's
    # facing from a product that is 0 but for rounding); any other difference stops the write
    was_i = np.frombuffer(bytes(bin_), "<u2", aI["count"], off(aI)).reshape(-1, 3); turned = np.where((was_i != ST).any(1))[0]; sides = (len(SP) // int(cfg["sides"]) - 1) * int(cfg["sides"]) * 2
    assert (np.sort(was_i, 1) == np.sort(ST, 1)).all() and (turned >= sides).all(), "the stick's triangles differ past a cap's facing: not written"
    wasP = np.frombuffer(bytes(bin_), "<f4", aP["count"] * 3, off(aP)).reshape(-1, 3).copy(); was_t = np.array(n["translation"], float); was_ride = n["extras"]["rideM"]
    p32 = SP.astype("<f4"); bin_[off(aP):off(aP) + p32.nbytes] = p32.tobytes(); n32 = SN.astype("<f4"); bin_[off(aN):off(aN) + n32.nbytes] = n32.tobytes()
    aP["min"] = [float(x) for x in p32.min(0)]; aP["max"] = [float(x) for x in p32.max(0)]; n["translation"] = [float(x) for x in t0]; n["extras"]["rideM"] = ride
    new = json.dumps(j, separators=(",", ":")).encode(); new += b" " * (-len(new) % 4); body = b"JSON" + new + struct.pack("<I", len(bin_)) + b"BIN\x00" + bytes(bin_)
    outb = raw[:8] + struct.pack("<I", 12 + 4 + 4 + len(new) + 8 + len(bin_)) + struct.pack("<I", len(new)) + body; q = os.path.join(dst, "vince-head.%s.glb" % t); open(q, "wb").write(outb)
    names = sorted(set(was_ride) | set(ride)); dr = [float(np.linalg.norm(np.array(ride.get(k, [0, 0, 0])) - np.array(was_ride.get(k, [0, 0, 0])))) for k in names]
    rec["tiers"][t] = {"gitBlobBeforeAndAfter": [blob(p), blob(q)], "bytesBeforeAndAfter": [len(raw), len(outb)], "jsonBytesBeforeAndAfter": [jl, len(new)], "theSticksPoints": int(len(SP)), "capTrianglesSeatWouldTurnRoundAndTheFileKeeps": int(len(turned)),
                       "theSticksPointsMovedAtMostMm": round(float(np.linalg.norm(p32 - wasP, axis=1).max()) * 1e3, 3), "restPlaceMovedMm": round(float(np.linalg.norm(t0 - was_t)) * 1e3, 3), "restPlaceMmBeforeAndAfter": [[round(float(x) * 1e3, 2) for x in was_t], [round(float(x) * 1e3, 2) for x in t0]],
                       "shapesWithARideBeforeAndAfter": [len(was_ride), len(ride)], "greatestChangeOfARideMm": round(max(dr) * 1e3, 3), "atShape": names[int(np.argmax(dr))], "seat": r5}
    print(t, json.dumps({k: v for k, v in rec["tiers"][t].items() if k != "seat"}))
json.dump(rec, open(outp, "w"), indent=1)
