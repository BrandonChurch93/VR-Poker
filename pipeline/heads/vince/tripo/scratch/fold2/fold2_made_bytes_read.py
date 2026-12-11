# fold2_made_bytes_read.py -- read I of the lead's B6215 (2) (6:30 AM MT, Dec 11, 2026): the closed make's film against the placed
# film, byte for byte. By /root/vince_head_second. Both files are opened for reading alone; no file is written; nothing is made.
# Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B. The make stays closed whatever this reads.
import sys, re, json, struct, hashlib, time, resource, shutil
import numpy as np
sys.dont_write_bytecode = True; t0 = time.time()
MADE = "/tmp/vh/normals/made/vince-head.film.glb"; PLACED = "public/assets/men/vince-head.film.glb"; MAKE = "/tmp/vh/normals/under_lip_normals_make.py"
blob = lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest()
print("fold2_made_bytes_read.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
src = open(MAKE).read(); g = re.search(r"WANT = \{'film': \[([0-9, ]+)\]", src); want = [int(x) for x in g.group(1).split(",")]
print("the make's own list for film, read from %s (blob %s): %d points: %s" % (MAKE, blob(src.encode()), len(want), ", ".join(str(x) for x in want)))
a = open(PLACED, "rb").read(); b = open(MADE, "rb").read()
print("placed: %s, %d B, blob %s" % (PLACED, len(a), blob(a))); print("made:   %s, %d B, blob %s" % (MADE, len(b), blob(b)))
if len(a) != len(b): print("the two files are not of one length: %+d B; no byte table is made." % (len(b) - len(a))); sys.exit(0)
n = struct.unpack_from("<I", a, 12)[0]; j = json.loads(a[20:20 + n]); bin0 = 20 + n + 8
node = [x for x in j["nodes"] if x.get("name") == "head"]; assert len(node) == 1; att = j["meshes"][node[0]["mesh"]]["primitives"][0]["attributes"]
acc = j["accessors"][att["NORMAL"]]; bv = j["bufferViews"][acc["bufferView"]]; nAt = bin0 + bv.get("byteOffset", 0) + acc.get("byteOffset", 0); nSt = bv.get("byteStride") or 12
A = np.frombuffer(a, np.uint8); B = np.frombuffer(b, np.uint8); df = np.nonzero(A != B)[0]
inrows = (df >= nAt) & (df < nAt + acc["count"] * nSt); pt = (df - nAt) // nSt; col = (df - nAt) % nSt
inN = inrows & np.isin(pt, want) & (col < 12); pts_hit = sorted(set(int(x) for x in pt[inN]))
print("the head's NORMAL rows: %d rows of %d B from byte %d" % (acc["count"], nSt, nAt))
print("bytes that differ: %d | inside the first 12 bytes of the NORMAL rows of the make's %d points: %d (rows of %d points) | inside the NORMAL rows of other points: %d | anywhere else: %d | the JSON part equal: %s" % (len(df), len(want), int(inN.sum()), len(pts_hit), int((inrows & ~inN).sum()), int((~inrows).sum()), a[:20 + n] == b[:20 + n]))
print("points of the make's list whose NORMAL row is byte for byte the placed one: %s" % (", ".join(str(x) for x in want if x not in pts_hit) or "none"))
print("NOT READ: the made rough; a still; the head's tests on the made file; how it reads to the eye. The make stays closed (B5901 (1), B6215 (2)).")
print("ended; %.1f s; peak memory %d MB | root free at the end: %d MB, /dev/shm %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
