#!/usr/bin/env python3
"""scratch print and trial step (lead's B4554 (2)): the lips' closing at rest moves into the pair. The first mouth's fit
closed the lips' edge at rest itself (close_rest_lips); the lips' edge is the head's (B4318), so the same points are
laid at the same closed places in the pair's own rest skin and his fit's closing goes off.
   python3 lips_close.py <pair folder> <closetable json>                               the print, writes nothing
   python3 lips_close.py <pair folder> <closetable json> <out folder> [out json]       the trial's pair, rough copied as it is
The table is the first mouth's (agent/mouth-inside-trials 08b4bd8e, pipeline/mouth/trials/b4553/closetable.vt69.json):
a line a place, the rows of pair x's film that stand there, where they stand and where they stand closed, and jawOpen's
move on those rows before and after. Per row of film: its rest place goes by the table's move (along y alone), and its
move in jawOpen goes by minus the move over 0.5, so that with jawOpen at 0.5 the point stands where it stood (his fit's
own rule). No point is added, no triangle, no stored normal and no other shape changes; the file keeps its length.
Print: every row beside the table (the file's place against the table's, the file's jawOpen move against the table's),
the slit between the lips' edges before and after by the table's own rows, and what the trial's file reads back."""
import hashlib, json, os, shutil, struct, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT
pair, tablef = sys.argv[1:3]; table = json.load(open(tablef)); src = "%s/vince-head.film.glb" % pair; g = LT.load(src); P, J = g["P"], g["T"]["jawOpen"]
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}
print("film %s: %d B, %d points; the table: %d lines naming %d rows of the file, a row once here however often it is named" % (src, os.path.getsize(src), len(P), len(table["points"]), len({r for p in table["points"] for r in p["pairXRows"]})))
plan = []; worstP = worstJ = 0.0; seen = {}
for p in table["points"]:
    mv = np.array(p["moveMm"]) / 1000; assert mv[0] == 0 and mv[2] == 0, "the table moves along y alone"
    for r in p["pairXRows"]:
        dP = float(np.abs(P[r] * 1000 - np.array(p["pairXMm"])).max()); dJ = float(np.abs(J[r] * 1000 - np.array(p["jawOpenDeltaPairXMm"])).max()); worstP = max(worstP, dP); worstJ = max(worstJ, dJ)
        newP = (P[r] + mv).astype("<f4"); newJ = (J[r] - mv / 0.5).astype("<f4")
        offP = float(np.abs(newP.astype(float) * 1000 - np.array(p["closedMm"])).max()); offJ = float(np.abs(newJ.astype(float) * 1000 - np.array(p["jawOpenDeltaClosedMm"])).max())
        assert g["part"][r] == p["part"] == 0
        if r in seen: assert seen[r] == p["moveMm"][1], "a row named twice with two moves"; continue
        seen[r] = p["moveMm"][1]; plan.append((int(r), newP, newJ))
        print("  row %5d at (%.4f, %.4f, %.4f) mm (the table's place %.4f mm off): y %+.4f mm to %.4f (the table's closed place %.4f mm off); jawOpen's move y %.4f to %.4f mm (the table's %.4f mm off)"
              % (r, *(P[r] * 1000), dP, mv[1] * 1000, newP[1] * 1000, offP, J[r][1] * 1000, newJ[1] * 1000, offJ))
print("the file beside the table: places within %.4f mm, jawOpen's moves within %.4f mm; %d rows to move, %d up and %d down, %.3f to %.3f mm" % (worstP, worstJ, len(plan), sum(1 for v in seen.values() if v > 0),
      sum(1 for v in seen.values() if v < 0), min(abs(v) for v in seen.values()), max(abs(v) for v in seen.values())))
assert worstP < 2e-4 and worstJ < 2e-3, "the table is not this file's"
if len(sys.argv) < 4: sys.exit(0)
out = sys.argv[3]; os.makedirs(out, exist_ok=True); raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
def put(ac, row, v):
    """one row of an accessor of three floats, dense or sparse, in place"""
    if "bufferView" in ac:
        assert "sparse" not in ac; bv = G["bufferViews"][ac["bufferView"]]; st = bv.get("byteStride", 12); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0) + st * row
    else:
        sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int); at = np.nonzero(ix == row)[0]
        assert len(at) == 1, "row %d is not among the shape's stored rows" % row; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + 12 * int(at[0])
    raw[o:o + 12] = np.asarray(v, "<f4").tobytes()
acP = G["accessors"][pr["attributes"]["POSITION"]]; acJ = G["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]
for r, newP, newJ in plan: put(acP, r, newP); put(acJ, r, newJ)
dst = "%s/vince-head.film.glb" % out; open(dst, "wb").write(bytes(raw)); shutil.copyfile("%s/vince-head.rough.glb" % pair, "%s/vince-head.rough.glb" % out); g2 = LT.load(dst)
for nm, ac, X in (("the rest places", acP, g2["P"]), ("jawOpen's moves", acJ, g2["T"]["jawOpen"])):
    lo, hi = np.array(ac["min"]), np.array(ac["max"]); assert (X.min(0) >= lo - 1e-9).all() and (X.max(0) <= hi + 1e-9).all(), "%s leave the file's stated bounds" % nm
blob = lambda p: subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip(); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
movedP = np.nonzero((g2["P"] != P).any(1))[0]; changed = sorted(k for k in g["T"] if not np.array_equal(g2["T"][k], g["T"][k])); movedJ = np.nonzero((g2["T"]["jawOpen"] != J).any(1))[0]
half = float(np.abs((g2["P"] + 0.5 * g2["T"]["jawOpen"]) - (P + 0.5 * J)).max()) * 1000
rec = {"what": "the trial pair of lips_close.py: film's lip edge laid at its closed places at rest (lead's B4554 (2)), rough copied as it is", "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes",
       "headMirrored": False, "table": {"file": os.path.basename(tablef), "sha256": hashlib.sha256(open(tablef, "rb").read()).hexdigest(), "places": len(table["points"])},
       "film": {"bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [blob(src), blob(dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest(), "points": int(len(g2["P"])),
                "restPlacesMoved": [int(i) for i in movedP], "greatestRestMoveMm": float(np.abs(g2["P"] - P).max()) * 1000, "shapesWhoseMovesChanged": changed, "rowsWhoseJawOpenMoveChanged": [int(i) for i in movedJ],
                "greatestMoveOfAPlaceWithJawOpenAtHalfMm": half, "trianglesChanged": int((g2["tri"] != g["tri"]).any(1).sum())},
       "rough": {"bytes": os.path.getsize("%s/vince-head.rough.glb" % out), "gitBlob": blob("%s/vince-head.rough.glb" % out), "sameAsBefore": blob("%s/vince-head.rough.glb" % out) == blob("%s/vince-head.rough.glb" % pair)}}
print("written, read back from the file: %d B before, %d B after; %d rest places moved (the greatest %.4f mm); shapes whose moves changed: %s (%d rows); with jawOpen at 0.5 no place stands over %.5f mm from where it stood; triangles changed %d"
      % (os.path.getsize(src), os.path.getsize(dst), len(movedP), rec["film"]["greatestRestMoveMm"], ", ".join(changed), len(movedJ), half, rec["film"]["trianglesChanged"]))
if len(sys.argv) > 4: json.dump(rec, open(sys.argv[4], "w"), indent=1)
print(json.dumps(rec))
