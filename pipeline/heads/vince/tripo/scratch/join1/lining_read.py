# lining_read.py -- the read-only reader granted by the lead's B7163 (1); its rule, forecast and bound are lining_words.txt, pushed
# before this file was written. It opens the two placed head files for reading only, makes nothing, draws nothing, writes no file;
# it prints. Where it cuts a list it says so in its own text (R3). The film file is 9,989,532 B (spare 10,468 B) and is not touched.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/lining_read.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("lining_read.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
PATHS = (("rough", "public/assets/men/vince-head.rough.glb"), ("film", "public/assets/men/vince-head.film.glb"))
WANT = (10, 2, 2); KEEP = 12; HELD = {}
for tier, p in PATHS:
    raw = open(p, "rb").read(); g = M.load(p); j = g["json"]; h = g["head"]; nd = h["node"]; mesh = j["meshes"][nd["mesh"]]; pr = mesh["primitives"][0]; at = pr["attributes"]
    part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); n = len(part)
    pn = dict(nd["extras"]["partNumbers"]); name_of = dict((int(v), k) for k, v in pn.items())
    print("R1. the %s file: %s | %d B | sha256 %s | the head: %d points, %d triangles, %d primitive(s) in its mesh" % (tier, p, len(raw), hashlib.sha256(raw).hexdigest(), n, len(T), len(mesh["primitives"])))
    a = j["accessors"][at["COLOR_0"]]; v = j["bufferViews"][a["bufferView"]]
    others = [i for i, b_ in enumerate(j["accessors"]) if b_.get("bufferView") == a["bufferView"] and i != at["COLOR_0"]]
    print("    COLOR_0 as the file holds it: accessor %d, componentType %d, type %s, normalized %s, count %d, accessor byteOffset %d | its bufferView %d: byteOffset %d, byteLength %d, byteStride %s | other accessors on that bufferView: %d | sparse: %s"
          % (at["COLOR_0"], a["componentType"], a["type"], a.get("normalized"), a["count"], a.get("byteOffset", 0), a["bufferView"], v.get("byteOffset", 0), v["byteLength"], v.get("byteStride"), len(others), "sparse" in a))
    C = g["acc"](at["COLOR_0"]); k = C.shape[1]
    if a["componentType"] != 5121: print("    COLOR_0 is NOT stored at 8 bits a channel in this file; the values below are as stored, in the file's own units.")
    tp = part[T]; whole = (tp[:, 0] == tp[:, 1]) & (tp[:, 1] == tp[:, 2])
    print("    R2. triangles whole in one part: %d; mixed: %d" % (int(whole.sum()), int((~whole).sum())))
    rgb = C[:, :3]; is_want = (rgb[:, 0] == WANT[0]) & (rgb[:, 1] == WANT[1]) & (rgb[:, 2] == WANT[2])
    for q in sorted(set(int(x) for x in np.unique(part))):
        m = part == q; vals, cnt = np.unique(C[m], axis=0, return_counts=True); order = np.argsort(-cnt, kind="stable")
        said = "; ".join("%s on %d points" % (", ".join(str(x) for x in vals[i].tolist()), int(cnt[i])) for i in order[:KEEP])
        cut = "" if len(order) <= KEEP else " | CUT HERE BY THE RULE (R3): %d more distinct values on %d points are left out" % (len(order) - KEEP, int(cnt[order[KEEP:]].sum()))
        print("    R3. part %d (%s): %d points, %d triangles whole in it | %d distinct COLOR_0 values (%d channels): %s%s" % (q, name_of.get(q, "no name"), int(m.sum()), int((whole & (tp[:, 0] == q)).sum()), len(vals), k, said, cut))
    by = dict((q, int((is_want & (part == q)).sum())) for q in sorted(set(int(x) for x in np.unique(part))))
    print("    R4. points holding %d, %d, %d in their first three channels: %d in all | by part: %s" % (WANT + (int(is_want.sum()), ", ".join("%d (%s) %d" % (q, name_of.get(q, "no name"), c) for q, c in by.items()))))
    five = pn.get("mouth_interior"); m5 = part == five
    HELD[tier] = dict(all5=bool(is_want[m5].all()) and int(m5.sum()) > 0, none_else=int(is_want[~m5].sum()) == 0, pts=int(m5.sum()), tris=int((whole & (tp[:, 0] == five)).sum()))
print("R5. THE FORECAST, line by line:")
for tier in ("rough", "film"):
    print("    %s: every point of part 5 holds 10, 2, 2: %s | no point of another part holds it: %s" % (tier, "HELD" if HELD[tier]["all5"] else "NOT HELD", "HELD" if HELD[tier]["none_else"] else "NOT HELD"))
print("    the rough's part 5 has 419 points: %s (%d) | 804 triangles: %s (%d) | the film's part 5 has 4,016 triangles: %s (%d; its points %d)"
      % ("HELD" if HELD["rough"]["pts"] == 419 else "NOT HELD", HELD["rough"]["pts"], "HELD" if HELD["rough"]["tris"] == 804 else "NOT HELD", HELD["rough"]["tris"], "HELD" if HELD["film"]["tris"] == 4016 else "NOT HELD", HELD["film"]["tris"], HELD["film"]["pts"]))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
