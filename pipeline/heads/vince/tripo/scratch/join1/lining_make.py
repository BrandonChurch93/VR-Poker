# lining_make.py -- the make of the lead's B7163 (2), a TRIAL on scratch; its rule, bars, forecast and bound are lining_make_words.txt,
# pushed before this file was written. It opens the two placed head files for reading only and writes four copies under
# /dev/shm/join1/lining, in each of which the first three channels of COLOR_0 of part 5's points are set to one rung. Nothing else is
# written; nothing is placed; the copies are not committed. The film file is 9,989,532 B (spare 10,468 B); its copies keep its length.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/lining_make.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, struct, json, subprocess
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("lining_make.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
OUT = "/dev/shm/join1/lining"; os.makedirs(OUT, exist_ok=True)
PATHS = (("rough", "public/assets/men/vince-head.rough.glb", 3539896, 419), ("film", "public/assets/men/vince-head.film.glb", 9989532, 2105))
RUNGS = (("lining29", (29, 7, 7)), ("lining57", (57, 14, 14)))
sha = lambda b: hashlib.sha256(b).hexdigest()
before = dict((t, sha(open(p, "rb").read())) for t, p, _, _ in PATHS); allmet = True
for tier, p, want_len, want_pts in PATHS:
    raw = open(p, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); g = M.load(p); h = g["head"]; nd = h["node"]
    pr = j["meshes"][nd["mesh"]]["primitives"][0]; a = j["accessors"][pr["attributes"]["COLOR_0"]]; v = j["bufferViews"][a["bufferView"]]
    five = int(nd["extras"]["partNumbers"]["mouth_interior"]); part = np.asarray(h["part"]); idx = np.nonzero(part == five)[0]
    ok_form = a["componentType"] == 5121 and a["type"] == "VEC4" and "sparse" not in a and v.get("byteStride") in (None, 4) and a["count"] == len(part)
    base = 20 + n + 8 + v.get("byteOffset", 0) + a.get("byteOffset", 0)
    print("the %s file: %s | %d B | sha256 %s | part 5: %d points | COLOR_0 at 8 bits, 4 channels, a point after a point: %s | its first byte in the file: %d" % (tier, p, len(raw), before[tier], len(idx), "YES" if ok_form else "NO", base))
    if not ok_form: print("   STOP: COLOR_0 is not held as the words say; nothing is made of this file."); allmet = False; continue
    C0 = g["acc"](pr["attributes"]["COLOR_0"]); allowed = np.zeros(len(raw), bool)
    for c in range(3): allowed[base + 4 * idx + c] = True
    R0 = np.frombuffer(raw, np.uint8)
    for name, rung in RUNGS:
        buf = bytearray(raw)
        for i in idx.tolist():
            o = base + 4 * i; buf[o] = rung[0]; buf[o + 1] = rung[1]; buf[o + 2] = rung[2]
        q = "%s/vince-head.%s.%s.glb" % (OUT, tier, name)
        with open(q, "wb") as fh: fh.write(bytes(buf))
        back = open(q, "rb").read(); R1 = np.frombuffer(back, np.uint8)
        m1 = len(back) == len(raw) == want_len
        if len(back) == len(raw):
            d = R0 != R1; nd_ = int(d.sum()); inside = int((d & allowed).sum()); outside = int((d & ~allowed).sum())
        else: nd_ = inside = outside = -1
        m2 = len(back) == len(raw) and nd_ == 3 * len(idx) and len(idx) == want_pts and outside == 0 and inside == nd_
        g2 = M.load(q); h2 = g2["head"]; pr2 = g2["json"]["meshes"][h2["node"]["mesh"]]["primitives"][0]; C1 = g2["acc"](pr2["attributes"]["COLOR_0"])
        five_all = bool((C1[idx, :3] == np.array(rung, C1.dtype)).all()) and bool((C1[idx, 3] == C0[idx, 3]).all()); rest = np.ones(len(part), bool); rest[idx] = False
        others = bool((C1[rest] == C0[rest]).all()); same = bool(np.array_equal(h2["P"], h["P"])) and bool(np.array_equal(h2["T"], h["T"])) and bool(np.array_equal(h2["part"], h["part"])) and h2.get("names") == h.get("names")
        m3 = five_all and others and same; allmet = allmet and m1 and m2 and m3
        print("   %s : %d, %d, %d | %s | %d B | sha256 %s" % (name, rung[0], rung[1], rung[2], q, len(back), sha(back)))
        print("      M1 (the placed file's length, %d B): %s" % (want_len, "MET" if m1 else "NOT MET"))
        print("      M2 (bytes that differ: %d; wanted 3 x %d = %d; inside part 5's three channels of COLOR_0: %d; anywhere else: %d): %s" % (nd_, want_pts, 3 * want_pts, inside, outside, "MET" if m2 else "NOT MET"))
        print("      M3 (by the files' own reader: every point of part 5 holds the rung and its fourth channel as placed: %s; every other point's COLOR_0 as placed: %s; points, triangles, parts and shapes' names as placed: %s): %s" % ("YES" if five_all else "NO", "YES" if others else "NO", "YES" if same else "NO", "MET" if m3 else "NOT MET"))
after = dict((t, sha(open(p, "rb").read())) for t, p, _, _ in PATHS)
st = subprocess.run(["git", "status", "--short"], capture_output=True, text=True).stdout.count("\n")
m4 = after == before and st == 0; allmet = allmet and m4
print("M4 (after: the placed files' sha256 as before: rough %s, film %s; the clone's status lines: %d): %s" % ("YES" if after["rough"] == before["rough"] else "NO", "YES" if after["film"] == before["film"] else "NO", st, "MET" if m4 else "NOT MET"))
print("ALL BARS ON ALL FOUR COPIES: %s | /dev/shm/join1/lining holds %d files, %d B together" % ("MET" if allmet else "NOT MET", len(os.listdir(OUT)), sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))))
print("ended in %.1f s. The copies are not committed; nothing is placed." % (time.time() - t00))
