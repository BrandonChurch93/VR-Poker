#!/usr/bin/env python3
"""line_paint5.py <folder with the placed vince-head.{film,rough}.glb> <out folder> <record json> <line_paint4.py's record json> <the fourth make's rough file or ->
The ONE make of the trial "line paint 5", the fifth and last make of the line's paint (the lead's B5985); its bars: line_paint_5.bars.txt, committed
before this file. ROUGH: the set K4 on the PLACED file: the fourth make's 133 painted points are read from line_paint4.py's record ("painted"); of
them 1689, 1875, 1782 and 1748 are left OUT (the placed file's bytes), 1863 is LIGHT 0.5 (COLOR_0's three colours times 0.5), the other 128 are DARK
(times tripo.json's fit.lipShade.factor); each rounded as lip_shade.py rounds (numpy's round on the product), as line_paint2.py to line_paint4.py
write it. Checked and printed: the five are among the 133; the byte check (bar (6)) against the placed file. FILM: no rule is run and NO FILE IS
WRITTEN: the make's film file is the placed file itself; its sha256 is printed beside the sha256 the bars name. No raster is run here; nothing is
drawn; nothing is summed. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, json, struct, hashlib, subprocess, numpy as np
sys.dont_write_bytecode = True
src, dst, rec, rec4p = sys.argv[1:5]; assert "references/approved" not in src + dst; os.makedirs(dst, exist_ok=True)
CW = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}; CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
FACTOR = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]; OUT = [1689, 1748, 1782, 1875]; LIGHT = [1863]; LF = 0.5
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip(); sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
print("line_paint5.py: factor %s (tripo.json, blob %s); LIGHT's factor %s; this tool's blob %s" % (FACTOR, blob("pipeline/heads/vince/tripo/tripo.json"), LF, blob(os.path.abspath(__file__))))
out = {"factor": FACTOR, "lightFactor": LF}
glb = os.path.join(src, "vince-head.rough.glb"); made = os.path.join(dst, "vince-head.rough.glb"); R4 = json.load(open(rec4p))["rough"]; p4 = sorted(R4["painted"])
assert len(p4) == 133 and set(OUT) <= set(p4) and set(LIGHT) <= set(p4) and not set(OUT) & set(LIGHT)
dark = np.array(sorted(set(p4) - set(OUT) - set(LIGHT)), int); light = np.array(LIGHT, int); paint = np.array(sorted(dark.tolist() + LIGHT), int)
print("===== rough: the placed file %s, %d B, blob %s; the fourth make's 133 by its record (its made blob %s)" % (glb, os.path.getsize(glb), blob(glb), R4["made"]["blob"]))
print("rough: K4: of the 133, OUT %d (%s), LIGHT 0.5 %d (%s), DARK %d; points whose colour is written %d; the five are all among the 133: YES" % (len(OUT), " ".join(str(v) for v in OUT), len(LIGHT), " ".join(str(v) for v in LIGHT), len(dark), len(paint)))
assert len(dark) == 128 and len(paint) == 129
raw = bytearray(open(glb, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [nd for nd in g["nodes"] if nd.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]
def rng(i):
    ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert not bv.get("byteStride"); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); return o, o + ac["count"] * CW[ac["type"]] * CS[ac["componentType"]], ac
o, e, ac = rng(pr["attributes"]["COLOR_0"]); n = ac["count"]; assert "sparse" not in ac and ac["componentType"] == 5121 and ac["type"] == "VEC4" and n == g["accessors"][pr["attributes"]["POSITION"]]["count"]
col = np.frombuffer(bytes(raw), "u1", n * 4, o).reshape(-1, 4).copy(); Craw = col[:, :3].astype(int); f = np.ones(n); f[dark] = FACTOR; f[light] = LF
print("rough: the points written, their colours in the placed file: least %s, greatest %s; at 255, 255, 255: %d; at 157, 52, 44: %d; dark already (three colours at 20 or under): %d; 1863 in the placed file %s, written %s" % (Craw[paint].min(0).tolist(), Craw[paint].max(0).tolist(), int((Craw[paint] == 255).all(1).sum()), int((Craw[paint] == np.array([157, 52, 44])).all(1).sum()), int((Craw[paint] <= 20).all(1).sum()), Craw[1863].tolist(), np.round(Craw[1863] * LF).astype(int).tolist()))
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
tg = pr["targets"]; tdiff = sum(1 for t in tg if not all(same(i) for i in t.values())); gm = json.loads(bytes(Bm[20:20 + jl])); outrows = bool((Bm[o:e].reshape(-1, 4)[np.array(OUT)] == A[o:e].reshape(-1, 4)[np.array(OUT)]).all())
F = {"lengthSame": same_len, "bytes": [int(len(A)), int(len(Bm))], "bytesThatDiffer": int(len(d)), "allInsideColor0Rows": inside, "rowsThatDiffer": int(len(rowsd)), "rowsThatDifferNotWritten": int(len(set(rowsd.tolist()) - set(paint.tolist()))), "writtenRowsThatDoNotDiffer": int(len(set(paint.tolist()) - set(rowsd.tolist()))),
     "fourthNumbersThatDiffer": fourth, "wordsAtTheHeadSame": bool((A[:b0] == Bm[:b0]).all()), "positionSame": same(pr["attributes"]["POSITION"]), "trianglesSame": same(pr["indices"]), "points": [g["accessors"][pr["attributes"]["POSITION"]]["count"], gm["accessors"][pr["attributes"]["POSITION"]]["count"]],
     "triangles": [g["accessors"][pr["indices"]]["count"] // 3, gm["accessors"][pr["indices"]]["count"] // 3], "targets": len(tg), "targetsThatDiffer": tdiff, "accessorsThatShareColor0sPart": users, "theFourOutHoldThePlacedBytes": outrows}
print("rough (6): the made file %s, %d B (placed %d B; added %d B), blob %s, sha256 %s" % (made, len(Bm), len(A), len(Bm) - len(A), blob(made), sha(made)))
print("rough (6): bytes that differ %d; all inside the rows of COLOR_0 of the head's draw: %s; rows that differ %d; of them not a written point's %d; written points whose row does not differ %d; fourth numbers that differ %d; the four OUT points' rows hold the placed file's bytes: %s" % (F["bytesThatDiffer"], "YES" if inside else "NO", F["rowsThatDiffer"], F["rowsThatDifferNotWritten"], F["writtenRowsThatDoNotDiffer"], fourth, "YES" if outrows else "NO"))
print("rough (6): points %d and %d, POSITION's bytes the same: %s (points moved %s); triangles %d and %d, the list's bytes the same: %s (triangles added %d); shape targets %d, differing in any byte of any of their rows %d; the words at the file's head the same bytes: %s; accessors that lie in COLOR_0's part of the file: %s (COLOR_0 is accessor %d)" % (
    F["points"][0], F["points"][1], "YES" if F["positionSame"] else "NO", "0" if F["positionSame"] else "NOT 0", F["triangles"][0], F["triangles"][1], "YES" if F["trianglesSame"] else "NO", F["triangles"][1] - F["triangles"][0], len(tg), tdiff, "YES" if F["wordsAtTheHeadSame"] else "NO", users, pr["attributes"]["COLOR_0"]))
okf = same_len and inside and F["rowsThatDifferNotWritten"] == 0 and fourth == 0 and F["positionSame"] and F["trianglesSame"] and tdiff == 0 and F["wordsAtTheHeadSame"] and F["points"][0] == F["points"][1] and F["triangles"][0] == F["triangles"][1] and outrows
print("rough (6): points moved 0, triangles added 0, targets differing 0, by the byte check: %s" % ("MET" if okf else "NOT MET"))
if len(sys.argv) > 5 and sys.argv[5] != "-" and os.path.exists(sys.argv[5]):
    T4 = np.frombuffer(open(sys.argv[5], "rb").read(), "u1"); d4 = np.nonzero(T4 != Bm)[0] if len(T4) == len(Bm) else np.zeros(0, int); r4 = np.unique((d4 - o) // 4) if len(d4) and d4.min() >= o and d4.max() < e else np.zeros(0, int)
    print("rough, against the FOURTH MAKE's file (%s, blob %s): bytes that differ %d; rows of COLOR_0 that differ %d: %s" % (sys.argv[5], blob(sys.argv[5]), len(d4), len(r4), " ".join(str(int(v)) for v in r4)))
else: print("rough, against the fourth make's file: not read (the file is not held)")
out["rough"] = {"placed": {"bytes": os.path.getsize(glb), "blob": blob(glb)}, "made": {"bytes": int(len(Bm)), "blob": blob(made), "sha256": sha(made)}, "dark": [int(v) for v in dark], "light05": LIGHT, "out": OUT, "f": F, "fMet": bool(okf)}
glb = os.path.join(src, "vince-head.film.glb"); NAMED = [l.split("from the clone: ")[1].split()[0] for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "line_paint_5.bars.txt")) if "from the clone: " in l][0]
print("===== film: no rule is run and no file is written. The make's film file is the placed file %s, %d B (0 B added; spare 10,468 B), blob %s, sha256 %s; the sha256 the bars name: %s; the same: %s" % (glb, os.path.getsize(glb), blob(glb), sha(glb), NAMED, "YES" if sha(glb) == NAMED else "NO"))
out["film"] = {"placed": {"bytes": os.path.getsize(glb), "blob": blob(glb), "sha256": sha(glb)}, "written": False, "sameAsTheBarsSha256": bool(sha(glb) == NAMED)}
json.dump(out, open(rec, "w"), indent=1)
