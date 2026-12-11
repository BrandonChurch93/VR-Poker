# line8_decimal_read.py -- the read of line8_decimal_words.txt (pushed before this tool). NOT RUN without the lead's word.
# Runs the pushed line8_by_shape.py whole (no line changed) with the word "film", then lays the made film's two shapes
# (read out of /dev/shm/fold2/vince-head.film.glb) in the port's own moves. Prints row B's five numbers and the greatest to four
# decimals, as placed and with the made moves. By the port, not by the row's own code. Writes no file. No line is cut.
import sys, io, os, contextlib, resource, time, json, hashlib
import numpy as np
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time(); LP = "/tmp/vh/excess/line8_by_shape.py"; MADE = "/dev/shm/fold2/vince-head.film.glb"; NAMES2 = ("mouthStretchLeft", "mouthStretchRight")
def gblob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
ns = {"__name__": "carried"}; buf = io.StringIO(); old = sys.argv; sys.argv = ["x", "film"]
with contextlib.redirect_stdout(buf): exec(compile(open(LP).read(), LP, "exec"), ns)
sys.argv = old; ol = buf.getvalue().splitlines()
print("line8_decimal_read.py | carried whole: %s blob %s with the word film; it printed %d lines, of which its first two, whole:" % (LP, gblob(open(LP, "rb").read()), len(ol)))
for l in ol[:2]: print("   | " + l)
off, said, still, D, band = (ns[k] for k in "off said still D band".split())
def tell(what):
    v = off(still); i = int(np.argmax(v)); s = np.sort(v)[::-1]
    print("== %s: row B by the port (points, median, over 10, over 20, greatest): %s | the greatest to four decimals: %.4f degrees, at band point %d | the next two: %.4f, %.4f | over 75.0: %s" % (what, said(v), float(v.max()), int(band[i]), float(s[1]), float(s[2]), bool(v.max() > 75.0)))
tell("AS PLACED (the clone's film, blob %s)" % gblob(open("public/assets/men/vince-head.film.glb", "rb").read()))
b = open(MADE, "rb").read(); n = int(np.frombuffer(b, "<u4", 1, 12)[0]); j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
node = [x for x in j["nodes"] if x.get("name") == "head"]; m = j["meshes"][node[0]["mesh"]]; p = m["primitives"][0]; tn = m["extras"]["targetNames"]; DT = {5121: "u1", 5123: "<u2", 5125: "<u4"}
for name in NAMES2:
    a = j["accessors"][p["targets"][tn.index(name)]["POSITION"]]; s = a["sparse"]; bi = j["bufferViews"][s["indices"]["bufferView"]]; bv = j["bufferViews"][s["values"]["bufferView"]]
    idx = np.frombuffer(b, DT[s["indices"]["componentType"]], s["count"], bin0 + bi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)).astype(np.int64)
    dense = np.zeros((a["count"], 3), "<f4"); dense[idx] = np.frombuffer(b, "<f4", 3 * s["count"], bin0 + bv.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, 3)
    was = np.asarray(D[name]); dif = np.nonzero((dense != was).any(1))[0]
    print("   %s read out of the made film: %d points; points whose move is not the port's own as placed: %d; their greatest change in y: %.4f mm down" % (name, len(dense), len(dif), float((was[dif, 1] - dense[dif, 1]).max()) * 1000 if len(dif) else 0.0))
    D[name] = dense.astype(was.dtype)
tell("WITH THE MADE MOVES (%s, %d B, sha256 %s)" % (MADE, len(b), hashlib.sha256(b).hexdigest()))
print("== this process's peak: %d MB | %.1f s | no file written" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t0))
