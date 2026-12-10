#!/usr/bin/env python3
"""line_paint4.py <folder with the placed vince-head.{film,rough}.glb> <out folder> <record json> <line_paint3.py's record json> <the third make's rough file> <line_box_look.py's print box.out> <the sum's less.json>
The ONE make of the trial "line paint 4" (the lead's B5972 (4)); its rule, numbered 1 to 9, and its bars: line_paint_4.bars.txt, committed before
this file. ROUGH: the points painted by rules 1 to 8 are read from the third make's record (168), the 35 of rule 9 from line_box_look.py's print
("rough Q by number"); the 133 left take lip_shade.py's dark on the PLACED file (COLOR_0's three colours times tripo.json's fit.lipShade.factor,
rounded as lip_shade.py rounds), as line_paint2.py and line_paint3.py write it. Checked and printed: the 35 are all among the 168; the 133 are
the sum's 133 (line_less_sum.py's less.json); the byte check (f) against the placed file; and against the third make's rough file: the bytes that
differ lie in the 35 points' rows of COLOR_0 alone, and in those rows the made file holds the placed file's bytes. FILM: no rule is run: the placed
film file is copied byte for byte; both sha256 are printed. No raster is run here; nothing is drawn; nothing is summed. Run from the clone under
ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, json, struct, hashlib, subprocess, numpy as np
sys.dont_write_bytecode = True
src, dst, rec, rec3p, third, boxout, lessp = sys.argv[1:8]; assert "references/approved" not in src + dst; os.makedirs(dst, exist_ok=True)
CW = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}; CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
FACTOR = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip(); sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
print("line_paint4.py: factor %s (tripo.json, blob %s); this tool's blob %s" % (FACTOR, blob("pipeline/heads/vince/tripo/tripo.json"), blob(os.path.abspath(__file__))))
out = {"factor": FACTOR}
# ROUGH
glb = os.path.join(src, "vince-head.rough.glb"); made = os.path.join(dst, "vince-head.rough.glb"); R3 = json.load(open(rec3p))["rough"]; p3 = sorted(R3["painted"]); Q = None
for l in open(boxout):
    if l.startswith("rough Q by number:"): Q = sorted(int(v) for v in l.split(":")[1].split())
LESS = json.load(open(lessp)); paint = np.array(sorted(set(p3) - set(Q)), int)
print("===== rough: the placed file %s, %d B, blob %s; the third make's file %s, %d B, blob %s (by its record %s)" % (glb, os.path.getsize(glb), blob(glb), third, os.path.getsize(third), blob(third), R3["made"]["blob"]))
print("rough: rules 1 to 8 by the third make's record: %d points; rule 9, the 35 by line_box_look.py's print: %d points, all of them among the %d: %s; POINTS PAINTED %d; against the sum's (less.json): its taken %d the same points: %s; its left %d the same points: %s" % (
    len(p3), len(Q), len(p3), "YES" if set(Q) <= set(p3) else "NO", len(paint), len(LESS["taken"]), "YES" if sorted(LESS["taken"]) == Q else "NO", len(LESS["left"]), "YES" if sorted(LESS["left"]) == paint.tolist() else "NO"))
assert set(Q) <= set(p3) and len(Q) == 35 and sorted(LESS["taken"]) == Q and sorted(LESS["left"]) == paint.tolist() and blob(third) == R3["made"]["blob"]
print("rough: the 133 of rules 1 to 7: %d, of the ring: %d; the 35 taken out by number: %s" % (len(set(paint.tolist()) & set(R3["rules1to7"])), len(set(paint.tolist()) & set(R3["ring"])), " ".join(str(v) for v in Q)))
raw = bytearray(open(glb, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [nd for nd in g["nodes"] if nd.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]
def rng(i):
    ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert not bv.get("byteStride"); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); return o, o + ac["count"] * CW[ac["type"]] * CS[ac["componentType"]], ac
o, e, ac = rng(pr["attributes"]["COLOR_0"]); n = ac["count"]; assert "sparse" not in ac and ac["componentType"] == 5121 and ac["type"] == "VEC4" and n == g["accessors"][pr["attributes"]["POSITION"]]["count"]
col = np.frombuffer(bytes(raw), "u1", n * 4, o).reshape(-1, 4).copy(); Craw = col[:, :3].astype(int); f = np.ones(n); f[paint] = FACTOR
print("rough: the points painted, their colours in the placed file: least %s, greatest %s; at 255, 255, 255: %d; at 157, 52, 44: %d; dark already (three colours at 20 or under): %d" % (Craw[paint].min(0).tolist(), Craw[paint].max(0).tolist(), int((Craw[paint] == 255).all(1).sum()), int((Craw[paint] == np.array([157, 52, 44])).all(1).sum()), int((Craw[paint] <= 20).all(1).sum())))
col[:, :3] = np.round(col[:, :3] * f[:, None]).astype(np.uint8); raw[o:o + n * 4] = col.tobytes(); open(made, "wb").write(bytes(raw))
A = np.frombuffer(open(glb, "rb").read(), "u1"); Bm = np.frombuffer(open(made, "rb").read(), "u1"); same_len = len(A) == len(Bm); d = np.nonzero(A != Bm)[0] if same_len else np.zeros(0, int)
inside = bool(len(d) == 0 or (d.min() >= o and d.max() < e)); rowsd = np.unique((d - o) // 4) if inside else np.zeros(0, int); fourth = int(((d - o) % 4 == 3).sum()) if inside else -1
users = [i for i, a_ in enumerate(g["accessors"]) if a_.get("bufferView") == ac["bufferView"]] + [i for i, a_ in enumerate(g["accessors"]) if "sparse" in a_ and ac["bufferView"] in (a_["sparse"]["indices"]["bufferView"], a_["sparse"]["values"]["bufferView"])]
def same(i):
    a_ = g["accessors"][i]; ok = True
    if "bufferView" in a_: s_, e_, _ = rng(i); ok = ok and bool((A[s_:e_] == Bm[s_:e_]).all())
    if "sparse" in a_:
        for part_, w_ in ((a_["sparse"]["indices"], CS[a_["sparse"]["indices"]["componentType"]]), (a_["sparse"]["values"], CW[a_["type"]] * CS[a_["componentType"]])):
            bv = g["bufferViews"][part_["bufferView"]]; s_ = b0 + bv.get("byteOffset", 0) + part_.get("byteOffset", 0); e_ = s_ + a_["sparse"]["count"] * w_; ok = ok and bool((A[s_:e_] == Bm[s_:e_]).all())
    return ok
tg = pr["targets"]; tdiff = sum(1 for t in tg if not all(same(i) for i in t.values())); gm = json.loads(bytes(Bm[20:20 + jl]))
F = {"lengthSame": same_len, "bytes": [int(len(A)), int(len(Bm))], "bytesThatDiffer": int(len(d)), "allInsideColor0Rows": inside, "rowsThatDiffer": int(len(rowsd)), "rowsThatDifferNotPainted": int(len(set(rowsd.tolist()) - set(paint.tolist()))), "paintedRowsThatDoNotDiffer": int(len(set(paint.tolist()) - set(rowsd.tolist()))),
     "fourthNumbersThatDiffer": fourth, "wordsAtTheHeadSame": bool((A[:b0] == Bm[:b0]).all()), "positionSame": same(pr["attributes"]["POSITION"]), "trianglesSame": same(pr["indices"]), "points": [g["accessors"][pr["attributes"]["POSITION"]]["count"], gm["accessors"][pr["attributes"]["POSITION"]]["count"]],
     "triangles": [g["accessors"][pr["indices"]]["count"] // 3, gm["accessors"][pr["indices"]]["count"] // 3], "targets": len(tg), "targetsThatDiffer": tdiff, "accessorsThatShareColor0sPart": users}
print("rough (f): the made file %s, %d B (placed %d B; added %d B), blob %s, sha256 %s" % (made, len(Bm), len(A), len(Bm) - len(A), blob(made), sha(made)))
print("rough (f): bytes that differ %d; all inside the rows of COLOR_0 of the head's draw: %s; rows that differ %d; of them not a painted point's %d; painted points whose row does not differ %d; fourth numbers that differ %d" % (F["bytesThatDiffer"], "YES" if inside else "NO", F["rowsThatDiffer"], F["rowsThatDifferNotPainted"], F["paintedRowsThatDoNotDiffer"], fourth))
print("rough (f): points %d and %d, POSITION's bytes the same: %s (points moved %s); triangles %d and %d, the list's bytes the same: %s (triangles added %d); shape targets %d, differing in any byte of any of their rows %d; the words at the file's head the same bytes: %s; accessors that lie in COLOR_0's part of the file: %s (COLOR_0 is accessor %d)" % (
    F["points"][0], F["points"][1], "YES" if F["positionSame"] else "NO", "0" if F["positionSame"] else "NOT 0", F["triangles"][0], F["triangles"][1], "YES" if F["trianglesSame"] else "NO", F["triangles"][1] - F["triangles"][0], len(tg), tdiff, "YES" if F["wordsAtTheHeadSame"] else "NO", users, pr["attributes"]["COLOR_0"]))
okf = same_len and inside and F["rowsThatDifferNotPainted"] == 0 and fourth == 0 and F["positionSame"] and F["trianglesSame"] and tdiff == 0 and F["wordsAtTheHeadSame"] and F["points"][0] == F["points"][1] and F["triangles"][0] == F["triangles"][1]
print("rough (f): points moved 0, triangles added 0, targets differing 0, by the byte check: %s" % ("MET" if okf else "NOT MET"))
T3 = np.frombuffer(open(third, "rb").read(), "u1"); d3 = np.nonzero(T3 != Bm)[0] if len(T3) == len(Bm) else np.zeros(0, int); in3 = bool(len(T3) == len(Bm) and (len(d3) == 0 or (d3.min() >= o and d3.max() < e))); r3 = np.unique((d3 - o) // 4) if in3 else np.zeros(0, int)
qa = np.array(Q, int); asplaced = bool((Bm[o:e].reshape(-1, 4)[qa] == A[o:e].reshape(-1, 4)[qa]).all()); ok3 = in3 and set(r3.tolist()) <= set(Q) and asplaced
print("rough, against the THIRD MAKE's file: the lengths the same: %s; bytes that differ %d; all inside the rows of COLOR_0: %s; rows that differ %d; of them not one of the 35: %d; of the 35, rows that do not differ: %d; in the 35 points' rows the made file holds the placed file's bytes: %s. THE THIRD MAKE'S FILE LESS THE 35, NOTHING ELSE CHANGED: %s" % (
    "YES" if len(T3) == len(Bm) else "NO", len(d3), "YES" if in3 else "NO", len(r3), len(set(r3.tolist()) - set(Q)), len(set(Q) - set(r3.tolist())), "YES" if asplaced else "NO", "YES" if ok3 else "NO"))
out["rough"] = {"placed": {"bytes": os.path.getsize(glb), "blob": blob(glb)}, "made": {"bytes": int(len(Bm)), "blob": blob(made), "sha256": sha(made)}, "painted": [int(v) for v in paint], "takenOut": Q, "f": F, "fMet": bool(okf), "theThirdMakesFileLessThe35": bool(ok3)}
# FILM
glb = os.path.join(src, "vince-head.film.glb"); made = os.path.join(dst, "vince-head.film.glb"); open(made, "wb").write(open(glb, "rb").read()); samef = open(made, "rb").read() == open(glb, "rb").read()
print("===== film: no rule is run. The placed file %s, %d B, blob %s, sha256 %s" % (glb, os.path.getsize(glb), blob(glb), sha(glb)))
print("film: the copy %s, %d B (added %d B), blob %s, sha256 %s; the same byte for byte: %s; points painted 0" % (made, os.path.getsize(made), os.path.getsize(made) - os.path.getsize(glb), blob(made), sha(made), "YES" if samef else "NO"))
out["film"] = {"placed": {"bytes": os.path.getsize(glb), "blob": blob(glb), "sha256": sha(glb)}, "made": {"bytes": os.path.getsize(made), "blob": blob(made), "sha256": sha(made)}, "painted": [], "sameAsThePlacedFile": bool(samef)}
json.dump(out, open(rec, "w"), indent=1)
