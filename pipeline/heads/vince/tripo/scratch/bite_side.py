#!/usr/bin/env python3
"""bite_side.py <pair folder in> <pair folder out> <out record json>

ONE trial (lead's B4663 (3)(a)), placed nowhere: on ROUGH alone the row of vince_toothpickBite at point 1863 is lowered
by 0.11 mm in y, so that the side the triangles 1609 and 4110 share (points 1863 and 1871, the band under the lower
lip, on the lip's rim) stays at 90 degrees or under with the bite at 1. Film is copied byte for byte. Rough keeps its
points, its triangles, its rest places, every other shape's row and its bytes' count: 4 bytes are written where the
row's y stood. fit_head.json is copied if the folder holds one.

The print says: the bytes that differ between the two roughs and where; the row before and after; the angle across the
side with the bite alone from 0 to 1 in steps of 0.01 (the greatest, and at 1) before and after; the other sides of
the two triangles the same way; the points, the bytes and the git blobs of both tiers before and after.
"""
import json, os, shutil, struct, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT
src, dst, recp = sys.argv[1:4]; SHAPE, PT, MOVE_MM, TA, TB = "vince_toothpickBite", 1863, 0.11, 1609, 4110
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
os.makedirs(dst, exist_ok=True); blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
for name in ("vince-head.film.glb", "fit_head.json"):
    if os.path.exists(os.path.join(src, name)): shutil.copyfile(os.path.join(src, name), os.path.join(dst, name))
fi, fo = os.path.join(src, "vince-head.rough.glb"), os.path.join(dst, "vince-head.rough.glb"); raw = bytearray(open(fi, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
mesh = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]; pr = mesh["primitives"][0]; ac = G["accessors"][pr["targets"][list(mesh["extras"]["targetNames"]).index(SHAPE)]["POSITION"]]
if "sparse" in ac:
    sp = ac["sparse"]; assert "bufferView" not in ac; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]
    ix = np.frombuffer(bytes(raw), {5123: "<u2", 5125: "<u4"}[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)); k = np.nonzero(ix == PT)[0]; assert len(k) == 1, "the point is not among the row's own"
    at = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + int(k[0]) * 12; how = "sparse, value %d of %d" % (int(k[0]), sp["count"])
else:
    bv = G["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and not bv.get("byteStride"); at = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0) + PT * 12; how = "dense"
before = struct.unpack_from("<3f", raw, at); after = (before[0], float(np.float32(before[1] - MOVE_MM / 1000)), before[2]); struct.pack_into("<3f", raw, at, *after); open(fo, "wb").write(raw)
a, b = open(fi, "rb").read(), open(fo, "rb").read(); assert len(a) == len(b); diff = [i for i in range(at - 16, at + 28) if a[i] != b[i]]; assert a[:at] == b[:at] and a[at + 12:] == b[at + 12:], "bytes outside the row differ"
ga, gb = LT.load(fi), LT.load(fo); tri = ga["tri"]; assert np.array_equal(ga["P"], gb["P"]) and np.array_equal(ga["tri"], gb["tri"]) and np.array_equal(ga["part"], gb["part"])
other = [k for k in ga["T"] if not np.array_equal(ga["T"][k], gb["T"][k])]; assert other == [SHAPE], other; rows = np.nonzero(np.abs(ga["T"][SHAPE] - gb["T"][SHAPE]).max(1) > 0)[0].tolist(); assert rows == [PT], rows
unit = lambda v: v / np.linalg.norm(v); fn = lambda X, t: unit(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])); ang = lambda X, s, t: float(np.degrees(np.arccos(np.clip(fn(X, tri[s]) @ fn(X, tri[t]), -1, 1))))
sides = [(TA, TB)]; edge = lambda t: {frozenset((int(t[i]), int(t[(i + 1) % 3]))) for i in range(3)}
for s in (TA, TB):
    for e in edge(tri[s]):
        for t in np.nonzero((tri == min(e)).any(1) & (tri == max(e)).any(1))[0]:
            if t != s and tuple(sorted((s, int(t)))) not in [tuple(sorted(p)) for p in sides]: sides.append((s, int(t)))
def sweep(g, s, t):
    v = [ang(g["P"] + w / 100 * g["T"][SHAPE], s, t) for w in range(101)]; return {"atRest": round(v[0], 1), "at1": round(v[100], 1), "greatest": round(max(v), 1), "leastWeightOver90": next((w / 100 for w in range(101) if v[w] > 90), None)}
rec = {"what": "ONE trial, placed nowhere (lead's B4663 (3)(a)): on rough alone the row of %s at point %d lowered by %.2f mm in y" % (SHAPE, PT, MOVE_MM), "commit": now, "changes": "zero +changes" if ch == 0 else "+%d changes" % ch, "headMirrored": False,
       "theRow": {"shape": SHAPE, "point": PT, "stored": how, "byteAt": at, "beforeMm": [round(x * 1000, 4) for x in before], "afterMm": [round(x * 1000, 4) for x in after], "bytesThatDiffer": len(diff), "atBytes": diff},
       "sides": {"%d/%d" % (s, t): {"before": sweep(ga, s, t), "after": sweep(gb, s, t)} for s, t in sides},
       "rough": {"points": int(len(gb["P"])), "triangles": int(len(tri)), "before": {"bytes": len(a), "blob": blob(fi)}, "after": {"bytes": len(b), "blob": blob(fo)}},
       "film": {"before": {"bytes": os.path.getsize(os.path.join(src, "vince-head.film.glb")), "blob": blob(os.path.join(src, "vince-head.film.glb"))}, "after": {"bytes": os.path.getsize(os.path.join(dst, "vince-head.film.glb")), "blob": blob(os.path.join(dst, "vince-head.film.glb"))}}}
json.dump(rec, open(recp, "w"), indent=1); print(json.dumps(rec, indent=1))
