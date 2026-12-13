"""gt11_make.py -- THE ONE MAKE granted by the lead's B7378 (4) (gt11_words.txt, pushed before this tool existed): under /dev/shm/join1/gt11/
one copy of each placed head file with the toothpick's outer end drawn back 8.0 mm: the 24 rows of the two rings nearest the outer end moved
8.0 mm along the stick's own middle line toward the inner end, in the toothpick's own POSITION view, and that accessor's min and max written
in the placed text's length. The placed files are opened for reading only. Nothing is committed, placed, named, offered or laid. Ends itself
at 60 s. It does not write over a made file that is there."""
import sys, os, json, struct, hashlib, shutil, time, signal, resource
sys.dont_write_bytecode = True
t00 = time.time(); BOUND = 60; BACK = 0.008
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s)." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
mb = lambda p: shutil.disk_usage(p).free // (1024 * 1024)
avail = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
root0 = mb("/"); shm0 = mb("/dev/shm")
print("gt11_make.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, root0, avail, shm0))
if root0 < 1640 or avail < 1640: print("NOT RUN: root or memory reads under 1,640 MB."); sys.exit(3)
import numpy as np
OUT = "/dev/shm/join1/gt11"; FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
if os.path.exists(OUT) and os.listdir(OUT): print("NOT RUN: %s holds a file already; the ONE make is not made twice." % OUT); sys.exit(4)
os.makedirs(OUT, exist_ok=True)
sha = lambda b: hashlib.sha256(b).hexdigest()
def rings(P, d, mid0, tmax_old):
    t = (P - mid0) @ d; back = (tmax_old - t) * 1000; rad = np.linalg.norm((P - mid0) - t[:, None] * d, axis=1) * 1000; out = {}
    for k in range(len(P)): out.setdefault(round(float(back[k]), 1), []).append(float(rad[k]))
    return ["%.1f: %d rows, radius %.3f to %.3f" % (b, len(out[b]), min(out[b]), max(out[b])) for b in sorted(out)], float(t.max() - t.min()) * 1000
made = []; ok_all = True
for tier, path in FILES:
    raw = open(path, "rb").read(); magic, ver, total = struct.unpack_from("<III", raw, 0); jlen, jtype = struct.unpack_from("<II", raw, 12)
    jtxt = raw[20:20 + jlen]; blen, btype = struct.unpack_from("<II", raw, 20 + jlen); b0 = 28 + jlen; j = json.loads(jtxt)
    print("######## %s: %s | %d B | sha256 %s | JSON chunk %d B, BIN chunk %d B from byte %d" % (tier, path, len(raw), sha(raw), jlen, blen, b0))
    if magic != 0x46546C67 or jtype != 0x4E4F534A or btype != 0x004E4942 or total != len(raw): print("   STOP: the file's header does not read as a glb of one JSON and one BIN chunk. Nothing is written."); ok_all = False; break
    nodes = [n for n in j["nodes"] if n.get("name") == "toothpick"]
    if len(nodes) != 1: print("   STOP: nodes named toothpick: %d. Nothing is written." % len(nodes)); ok_all = False; break
    prims = j["meshes"][nodes[0]["mesh"]]["primitives"]
    if len(prims) != 1 or "targets" in prims[0]: print("   STOP: the toothpick's mesh has %d primitives or carries shapes. Nothing is written." % len(prims)); ok_all = False; break
    ai = prims[0]["attributes"]["POSITION"]; a = j["accessors"][ai]; bv = j["bufferViews"][a["bufferView"]]
    users = [k for k, x in enumerate(j["accessors"]) if x.get("bufferView") == a["bufferView"]]
    if a["componentType"] != 5126 or a["type"] != "VEC3" or bv.get("byteStride") or users != [ai]: print("   STOP: the POSITION accessor is not float32 VEC3 alone in its view. Nothing is written."); ok_all = False; break
    off = b0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0); n = a["count"]; P32 = np.frombuffer(raw, dtype="<f4", count=n * 3, offset=off).reshape(n, 3).copy(); P = P32.astype(np.float64)
    mid = P.mean(0); V = P - mid; d = np.array([0.6, -0.5, 0.6])
    for it in range(30):
        nx = ((V @ d)[:, None] * V).sum(0); d = nx / np.linalg.norm(nx)
    if mid @ d < 0: d = -d
    t = V @ d; tmax = float(t.max()); back = (tmax - t) * 1000; move = back < 4.5
    r0, len0 = rings(P, d, mid, tmax)
    print("   the toothpick: accessor %d, view %d, %d rows, its places from byte %d of the file (%d B) | its middle line's way (%.3f, %.3f, %.3f) | length %.2f mm | THE RINGS, mm back from the outer end: %s" % (ai, a["bufferView"], n, off, n * 12, d[0], d[1], d[2], len0, " | ".join(r0)))
    if int(move.sum()) != 24 or n != 60: print("   STOP: rows within 4.5 mm of the outer end: %d (24 looked for) of %d (60). Nothing is written." % (int(move.sum()), n)); ok_all = False; break
    Q = P.copy(); Q[move] -= BACK * d; Q32 = Q.astype("<f4"); r1, len1 = rings(Q32.astype(np.float64), d, mid, tmax)
    print("   MADE: 24 rows moved %.1f mm along that line toward the inner end | length %.2f mm | THE RINGS, mm back from the OLD outer end: %s" % (BACK * 1000, len1, " | ".join(r1)))
    omin = list(a["min"]); omax = list(a["max"]); nmin = [float(x) for x in Q32.min(0)]; nmax = [float(x) for x in Q32.max(0)]
    old_txt = ('"min":[' + ",".join(repr(x) for x in omin) + '],"max":[' + ",".join(repr(x) for x in omax) + "]").encode()
    if jtxt.count(old_txt) != 1: print("   STOP: the placed min and max text is found %d times in the JSON chunk (1 looked for). Nothing is written." % jtxt.count(old_txt)); ok_all = False; break
    def text(new, old, short):
        out = []
        for x, o in zip(new, old):
            if np.float32(o) == np.float32(x): out.append(repr(o))
            else: out.append(np.format_float_positional(np.float32(x), unique=True, trim="-") if short else repr(x))
        return out
    how = "the double's own text of each float32"
    tm, tx = text(nmin, omin, False), text(nmax, omax, False); new_txt = ('"min":[' + ",".join(tm) + '],"max":[' + ",".join(tx) + "]").encode()
    if len(new_txt) > len(old_txt):
        how = "the shortest text that reads back the same float32 (the double's own text was %d B longer than the placed text)" % (len(new_txt) - len(old_txt))
        tm, tx = text(nmin, omin, True), text(nmax, omax, True); new_txt = ('"min":[' + ",".join(tm) + '],"max":[' + ",".join(tx) + "]").encode()
    if len(new_txt) > len(old_txt): print("   STOP: the new min and max text cannot be written in the placed length (%d against %d B). Nothing is written." % (len(new_txt), len(old_txt))); ok_all = False; break
    back32 = all(np.float32(float(s)) == np.float32(x) for s, x in zip(tm + tx, nmin + nmax))
    fill = len(old_txt) - len(new_txt); new_txt = new_txt + b" " * fill; at = jtxt.index(old_txt); jnew = jtxt[:at] + new_txt + jtxt[at + len(old_txt):]
    j2 = json.loads(jnew); j1 = json.loads(jtxt); j1["accessors"][ai]["min"] = j2["accessors"][ai]["min"]; j1["accessors"][ai]["max"] = j2["accessors"][ai]["max"]; same_else = (j1 == j2)
    out = bytearray(raw); out[20:20 + jlen] = jnew; out[off:off + n * 12] = Q32.tobytes(); out = bytes(out)
    print("   min and max: placed %s | made %s | written as %s, filled with %d space(s) | every number reads back its float32: %s | the JSON chunk but for these two fields the same: %s"
          % (old_txt.decode(), new_txt.decode().rstrip(), how, fill, "YES" if back32 else "NO", "YES" if same_else else "NO"))
    if not (back32 and same_else and len(out) == len(raw)): print("   STOP: the made bytes do not read back as laid. Nothing is written."); ok_all = False; break
    diff = np.nonzero(np.frombuffer(raw, np.uint8) != np.frombuffer(out, np.uint8))[0]
    inpos = int(((diff >= off) & (diff < off + n * 12)).sum()); injs = int(((diff >= 20 + at) & (diff < 20 + at + len(old_txt))).sum()); other = len(diff) - inpos - injs
    made.append((tier, out, len(raw), len(diff), inpos, injs, other))
if ok_all and len(made) == 2:
    for tier, out, n0, nd, inpos, injs, other in made:
        p = "%s/vince-head.%s.glb" % (OUT, tier); open(p, "wb").write(out)
        print("######## WRITTEN %s | %d B (placed %d B: %s) | sha256 %s | bytes that differ from the placed file: %d, of them in the toothpick's POSITION view %d, in its accessor's min and max text %d, elsewhere %d"
              % (p, len(out), n0, "the same length" if len(out) == n0 else "NOT the same length", sha(out), nd, inpos, injs, other))
    print("the film file: %d B, the limit 10,000,000 B, the spare %d B" % (len(made[0][1]), 10000000 - len(made[0][1])))
else:
    print("######## NOTHING WAS WRITTEN.")
signal.alarm(0)
print("ended in %.1f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB (at the start %d), /dev/shm %d MB (at the start %d) | not committed; nothing placed, named, offered or laid"
      % (time.time() - t00, BOUND, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, mb("/"), root0, mb("/dev/shm"), shm0))
