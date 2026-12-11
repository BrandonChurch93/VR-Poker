# fold2c_make.py <the pushed list> -- THE MAKE of ONE scratch build of form C (fold2c_build_words.txt, pushed before this tool; the
# lead's B6296 (4)). It is fold2_make.py (blob 4b22daec, which stays as pushed) with these changes and no other: the out file is
# /dev/shm/fold2c/vince-head.film.glb; the pushed list fold2_formC_points_list.txt is read; the 77 of its part (1) take the carried
# sum's own drop DOWN (it stops unless each reads to 3 places as the list has it, and unless the 77 with the 21 of part (2) are the
# sum's 98); the 21 are not moved; the six of part (3) take the list's rise UP; a line with the 21's and the 13's heights is added.
# Film alone. Reads the placed film from commit 85a2bb58 itself (git show), finds the form again by running the pushed
# way2_forecast.py up to its line "def wf(face):" (no line of it changed), and writes, at each of the 83 points, into the
# sparse value rows of mouthStretchLeft and mouthStretchRight and NOWHERE ELSE: y takes (the point's mm / 0.90), float32.
# It writes ONE file and only if every condition holds; else it prints NOT MADE with the cause and writes nothing. No file of the
# tree is written. The pin files are read, not written. Run through fold2_capped.sh. No line of its print is cut.
import sys, io, os, contextlib, resource, time, json, hashlib, subprocess, shutil, re
import numpy as np
sys.dont_write_bytecode = True
C = "85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7"; REPO = "/home/user/workspace/VR-Poker"; FILM = "public/assets/men/vince-head.film.glb"
OUT = "/dev/shm/fold2c/vince-head.film.glb"; E = "/tmp/vh/excess/"; NAMES2 = ("mouthStretchLeft", "mouthStretchRight")
LF = os.path.abspath(sys.argv[1]); os.chdir(REPO); t0 = time.time()
def gblob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
def stop(why): print("NOT MADE: %s. Nothing is written." % why); sys.exit(3)
free = shutil.disk_usage("/").free // (1024 * 1024); print("fold2c_make.py | root free at the start: %d MB (no make under 1,645 MB)" % free)
if free < 1645: stop("root's free disk reads under 1,645 MB")
b = subprocess.run(["git", "show", C + ":" + FILM], capture_output=True, check=True).stdout; said = subprocess.run(["git", "rev-parse", C + ":" + FILM], capture_output=True, check=True).stdout.decode().strip()
wt = open(FILM, "rb").read()
print("== the placed film, by git show of %s:%s: %d B | blob by my own sum %s | the commit's own word %s | equal: %s | sha256 %s | the clone's working file the same bytes: %s" % (C, FILM, len(b), gblob(b), said, gblob(b) == said, hashlib.sha256(b).hexdigest(), wt == b))
if gblob(b) != said or wt != b: stop("the placed film is not read as the commit has it")
# the form, found again (carried as p1_form_points_read.py carried it)
def carry_part(path, cut, argv):
    src = open(path).read(); assert src.count(cut) == 1, (path, cut, src.count(cut)); ns = {"__name__": "carried"}; buf = io.StringIO(); old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(buf): exec(compile(src[:src.index(cut)], path, "exec"), ns)
    sys.argv = old; return ns, buf.getvalue().splitlines()
WP = E + "way2_forecast.py"; ARGV = ["x", "film", E + "own_peak_fold_eased.py", E + "jaw050_rows_faces.py", E + "line10_seat_faces.py", E + "line10_rim_more.py", E + "line10_rim_sum.py", E + "line10_rims.py", "/tmp/vh/lower4/drawB/weights.jsonl", "/tmp/vh/game/src/faces/names.ts", E + "line8_by_shape.py", "58"]
W2, wl = carry_part(WP, "\ndef wf(face):", ARGV)
print("== carried: %s blob %s up to its line 'def wf(face):'; it printed %d lines, here whole:" % (WP, gblob(open(WP, "rb").read()), len(wl)))
for l in wl: print("   | " + l)
kept = [l for l in open(E + "way2.film.out").read().splitlines() if l.strip().startswith("THE FORM found again")]; now = [l for l in wl if l.strip().startswith("THE FORM found again")]
same_form = len(kept) == 1 and len(now) == 1 and kept[0] == now[0]
print("== the line 'THE FORM found again' against Dec 10's kept line in %sway2.film.out: one and the same, character for character: %s (%.1f s so far)" % (E, same_form, time.time() - t0))
if not same_form: stop("the form's line is not Dec 10's kept line")
A, B, line, page, LAUGH = (W2[k] for k in "A B line page LAUGH".split())
moved, drop, inv = np.asarray(W2["moved"], bool), np.asarray(W2["drop"], float), np.asarray(W2["inv"]); mv98 = np.nonzero(moved)[0]; dropP = drop[inv]
print("== the carried form: %d points move; drops: greatest %.4f mm, least %.4f mm, sum %.2f mm" % (len(mv98), dropP[mv98].max() * 1000, dropP[mv98].min() * 1000, dropP[mv98].sum() * 1000))
# the pushed list: its three parts
txt = open(LF).read(); cuts = ["\n(1) ", "\n(2) ", "\n(3) ", "\nPoints that move"]
if any(txt.count(c) != 1 for c in cuts): stop("the list's parts are not found once each")
def part(k):
    seg = txt[txt.index(cuts[k]) + 1:txt.index(cuts[k + 1])]; return [(int(a_), b_) for a_, b_ in re.findall(r"(\d+) (\d+\.\d+)", seg[seg.index("\n") + 1:])]
L77, L21, L6 = part(0), part(1), part(2); s77, s21, s6 = set(i for i, _ in L77), set(i for i, _ in L21), set(i for i, _ in L6); s98 = set(int(i) for i in mv98)
asl = all("%.3f" % (dropP[i] * 1000) == v for i, v in L77 + L21)
print("== the pushed list %s (blob %s): part (1) %d points, part (2) %d, part (3) %d | (1) with (2) are the carried form's %d points, one for one: %s; (1) and (2) share: %d | each of them reads to 3 places as the list has it: %s | of the six among the 98: %d" % (LF, gblob(open(LF, "rb").read()), len(L77), len(L21), len(L6), len(s98), (s77 | s21) == s98, len(s77 & s21), asl, len(s6 & s98)))
if not (len(L77) == len(s77) == 77 and len(L21) == len(s21) == 21 and len(L6) == len(s6) == 6 and (s77 | s21) == s98 and not (s77 & s21) and asl and not (s6 & s98)): stop("the pushed list is not the carried form's 98 with six more")
addm = np.zeros(len(dropP))
for i, _ in L77: addm[i] = -dropP[i]
for i, v in L6: addm[i] = float(v) / 1000
mv = np.array(sorted(s77 | s6), np.int64)
print("== form C: %d points move: %d DOWN by the carried sum's own drop (greatest %.4f mm, least %.4f mm, sum %.2f mm), %d UP by the list's rise (greatest %.4f mm, least %.4f mm) | each shape takes mm / 0.90: greatest down %.4f mm, greatest up %.4f mm" % (len(mv), len(s77), -addm[mv].min() * 1000, -addm[sorted(s77)].max() * 1000, -addm[sorted(s77)].sum() * 1000, len(s6), addm[mv].max() * 1000, addm[sorted(s6)].min() * 1000, -addm[mv].min() / 0.9 * 1000, addm[mv].max() / 0.9 * 1000))
print("   the points and their mm in y at the peak (down is minus): " + ", ".join("%d %+.4f" % (i, addm[i] * 1000) for i in mv))
print("   the 21 not moved: " + ", ".join(str(i) for i, _ in L21))
# the file's own rows
n = int(np.frombuffer(b, "<u4", 1, 12)[0]); j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
node = [x for x in j["nodes"] if x.get("name") == "head"]; assert len(node) == 1; m = j["meshes"][node[0]["mesh"]]; assert len(m["primitives"]) == 1; p = m["primitives"][0]; tn = m["extras"]["targetNames"]
uses = {}
for mm in j["meshes"]:
    for pr in mm["primitives"]:
        for t in pr.get("targets", []):
            for ai in t.values(): uses[ai] = uses.get(ai, 0) + 1
DT = {5121: "u1", 5123: "<u2", 5125: "<u4"}; rows = {}; nb = bytearray(b); allowed = np.zeros(len(b), bool); ok = True; why = ""
for name in NAMES2:
    ai = p["targets"][tn.index(name)]["POSITION"]; a = j["accessors"][ai]; s = a["sparse"]; assert "bufferView" not in a and a["componentType"] == 5126 and a["type"] == "VEC3"
    bi = j["bufferViews"][s["indices"]["bufferView"]]; bv = j["bufferViews"][s["values"]["bufferView"]]; assert bv.get("byteStride") is None
    io_ = bin0 + bi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0); vo = bin0 + bv.get("byteOffset", 0) + s["values"].get("byteOffset", 0); cnt = s["count"]
    idx = np.frombuffer(b, DT[s["indices"]["componentType"]], cnt, io_).astype(np.int64); vals = np.frombuffer(b, "<f4", 3 * cnt, vo).reshape(-1, 3)
    dense = np.zeros((a["count"], 3), "<f4"); dense[idx] = vals; same_d = dense.shape == A["D"][name].shape and bool(np.array_equal(dense, A["D"][name])) and bool(np.array_equal(dense, B["D"][name]))
    look = np.full(a["count"], -1, np.int64); look[idx] = np.arange(cnt); k = look[mv]; named = int((k >= 0).sum())
    add = (addm[mv] / 0.9).astype("<f4"); new = vals.copy(); new[k[k >= 0], 1] = (vals[k[k >= 0], 1] + add[k >= 0]).astype("<f4")
    nd = np.zeros((a["count"], 3), "<f4"); nd[idx] = new
    st_min, st_max = np.array(a["min"], "<f4"), np.array(a["max"], "<f4")
    e = dict(sb=(vals.min(0), vals.max(0)), db=(dense.min(0), dense.max(0)), sa=(new.min(0), new.max(0)), da=(nd.min(0), nd.max(0)))
    eq = lambda x, y: bool(np.array_equal(x[0], y[0]) and np.array_equal(x[1], y[1]))
    print("== %s: target %d, accessor %d (used by %d target in the file), %d points, %d named in its sparse rows (indices at byte %d, values at byte %d to %d) | read out dense it is the carried sum's own moves, number for number, in both carried loads: %s" % (name, tn.index(name), ai, uses.get(ai, 0), a["count"], cnt, io_, vo, vo + 12 * cnt - 1, same_d))
    print("   of the form's %d points named in its rows: %d | y of those rows before: least %.4f mm, greatest %.4f mm; after: least %.4f mm, greatest %.4f mm" % (len(mv), named, vals[k[k >= 0], 1].min() * 1000, vals[k[k >= 0], 1].max() * 1000, new[k[k >= 0], 1].min() * 1000, new[k[k >= 0], 1].max() * 1000))
    print("   the JSON part's min %s max %s | as float32 they are the least and greatest of: the named rows as placed %s, the dense moves as placed %s | after the write: the named rows %s, the dense moves %s | the least and greatest after are those before: named rows %s, dense %s" % (a["min"], a["max"], eq((st_min, st_max), e["sb"]), eq((st_min, st_max), e["db"]), eq((st_min, st_max), e["sa"]), eq((st_min, st_max), e["da"]), eq(e["sb"], e["sa"]), eq(e["db"], e["da"])))
    if not same_d: ok = False; why = why or "%s read out of the file is not the carried sum's own moves" % name
    if named != len(mv): ok = False; why = why or "%s does not name all %d points in its sparse rows (%d)" % (name, len(mv), named)
    if not (eq(e["sb"], e["sa"]) and eq(e["db"], e["da"])): ok = False; why = why or "%s's least or greatest move would change, so the JSON part's min or max would no longer be its own" % name
    if uses.get(ai, 0) != 1: ok = False; why = why or "%s's accessor is used by more than one target" % name
    rows[name] = (vo, cnt, new, nd, k)
    for kk in k[k >= 0]: allowed[vo + 12 * int(kk) + 4: vo + 12 * int(kk) + 8] = True
if not ok: stop(why)
for name in NAMES2:
    vo, cnt, new, nd, k = rows[name]; nb[vo: vo + 12 * cnt] = new.tobytes()
nb = bytes(nb); d = np.nonzero(np.frombuffer(b, "u1") != np.frombuffer(nb, "u1"))[0]
print("== the write, in memory: %d B against %d B (%+d B) | bytes that differ: %d, from byte %d to byte %d | every one of them in the y of a row of one of the %d points in one of the two shapes (%d such bytes): %s | the JSON part (bytes 0 to %d) equal: %s | the first 20 + JSON bytes and every byte outside the two shapes' value rows equal: %s" % (len(nb), len(b), len(nb) - len(b), len(d), d.min() if len(d) else -1, d.max() if len(d) else -1, len(mv), int(allowed.sum()), bool(allowed[d].all()), bin0 - 9, nb[:bin0 - 8] == b[:bin0 - 8], bool(allowed[d].all()) and nb[:bin0] == b[:bin0]))
if len(nb) != len(b) or not allowed[d].all() or nb[:bin0] != b[:bin0]: stop("the write is not as the words say")
# the carried sum with the made moves (read back out of the made bytes), before any file is written; no bar here
print("== the carried sum's row at 405, as placed, the page's own peak: %s" % line(dict(page))[1])
for name in NAMES2:
    vo, cnt, new, nd, k = rows[name]; a = j["accessors"][p["targets"][tn.index(name)]["POSITION"]]; s = a["sparse"]; bi = j["bufferViews"][s["indices"]["bufferView"]]
    idx = np.frombuffer(nb, DT[s["indices"]["componentType"]], cnt, bin0 + bi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)).astype(np.int64); back = np.zeros((a["count"], 3), "<f4"); back[idx] = np.frombuffer(nb, "<f4", 3 * cnt, vo).reshape(-1, 3)
    for ns in (A, B): ns["D"][name] = back; ns["D"]["_fix"] = np.zeros_like(ns["D"]["_fix"])
print("   with the made moves, the page's own peak: %s" % line(dict(page))[1])
print("   with the made moves, the row's face (jawOpen 0.50): %s" % line(dict(LAUGH))[1])
hs = W2["stands"](dict(page)); R13 = [i for i, _ in L21 if hs.get(i, -1) > 0.0005]
print("   with the made moves, the 21 points' mm over the rim at the page's own peak (stands()): %s | of them over 0.5 mm: %d: %s | the greatest of the 21: %.4f mm" % (", ".join("%d %s" % (i, "%.4f" % (hs[i] * 1000) if i in hs else "not read") for i, _ in L21), len(R13), ", ".join(str(i) for i in R13) or "none", max(hs[i] for i, _ in L21 if i in hs) * 1000))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "wb") as f: f.write(nb)
r = open(OUT, "rb").read()
print("== MADE: %s | %d B (the placed film 9,989,532 B: %+d B; spare against 10,000,000 B: %d B) | blob %s | sha256 %s | read back the same bytes: %s" % (OUT, len(r), len(r) - 9989532, 10000000 - len(r), gblob(r), hashlib.sha256(r).hexdigest(), r == nb))
# the pin tool's own function over the made file and over the placed file, against the pin file as it stands (read only)
sys.path.insert(0, REPO + "/pipeline/heads/vince/tripo"); import shape_pins
PJ = "pipeline/heads/vince/tripo/shape_pins.json"; pj = json.load(open(PJ)); pb = gblob(open(PJ, "rb").read())
for what, path in (("the placed film", FILM), ("the made film", OUT)):
    pm = shape_pins.pins(path); dif = [k_ for k_, v in pj["film"]["shapes"].items() if pm["shapes"].get(k_) != v]
    print("== shape_pins.py's own pins() over %s against %s (blob %s, pairBefore %s, theMendNames %s): points %d against %d | shapes %d | the same hash: %d of %d | not the same: %s" % (what, PJ, pb, pj["pairBefore"][:8], pj["theMendNames"], pm["points"], pj["film"]["points"], len(pm["shapes"]), len(pj["film"]["shapes"]) - len(dif), len(pj["film"]["shapes"]), ", ".join(dif) or "none"))
print("== the pin file after: blob %s (not written by this tool) | root free at the end: %d MB | this process's peak: %d MB | %.1f s" % (gblob(open(PJ, "rb").read()), shutil.disk_usage("/").free // (1024 * 1024), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t0))
