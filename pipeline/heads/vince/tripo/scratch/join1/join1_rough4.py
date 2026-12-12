"""join1_rough4.py -- ONE READ BY FILE (join1_rough4_words.txt, pushed before this tool existed; the lead's B6790 (1) on B6780): are
the triangles 9462, 8765, 8772, 11358 of the standing rough head's index among the 64 that the trial's first make wrote with no
area. It reads the standing rough head (twice) and the first trial rough file in /dev/shm/join1/pair/. Controls first; if one falls
it stops. No make, no draw. It writes nothing but its print. Ends itself at 60 s by its own alarm."""
import sys, os, glob, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
print("join1_rough4.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
glb = "public/assets/men/vince-head.rough.glb"; built = "pipeline/heads/vince/tripo/built/vince-head.rough.glb"; OUT = "/dev/shm/join1/pair"; FOURT = [9462, 8765, 8772, 11358]
gbb = lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest(); gb = lambda p: gbb(open(p, "rb").read())
g = M.load(glb); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
num = h["node"]["extras"]["partNumbers"]; sk = num["skin"]; mi = num["mouth_interior"]; inv = dict((v_, k_) for k_, v_ in num.items())
ga = M.load(glb)["head"]; T0b = np.asarray(ga["T"]).astype(np.int64).reshape(-1, 3)
withidx = [(m_.get("name"), len(m_["primitives"]), sum(1 for p_ in m_["primitives"] if "indices" in p_)) for m_ in j["meshes"]]
found = sorted(glob.glob(OUT + "/*.vince-head.rough.glb")); bl = gb(glb); blb = gb(built); size0 = os.path.getsize(glb)
print("######## (0) THE FILES: the standing rough head %s blob %s, %d B | %s blob %s: the same blob: %s | the blob begins b8de1b3f and the length is 3539896 B (B6780): %s | meshes of the file (name, primitives, of them with an index): %s | \"head\": rows %d, triangles %d (%d whole numbers) | files in %s whose name ends .vince-head.rough.glb: %d"
      % (glb, bl, size0, built, blb, "YES" if bl == blb else "NO", "YES" if bl.startswith("b8de1b3f") and size0 == 3539896 else "NO", "; ".join("%s %d %d" % w_ for w_ in withidx), len(P0), len(T0), T0.size, OUT, len(found)))
if len(found) != 1 or bl != blb or not bl.startswith("b8de1b3f") or size0 != 3539896: print("STOP: a control of the files fell. Nothing is read."); sys.exit(4)
path = found[0]; raw2 = open(path, "rb").read(); sha2 = hashlib.sha256(raw2).hexdigest(); nameok = os.path.basename(path).split(".")[0] == sha2
gm = M.load(path)["head"]; P2 = np.asarray(gm["P"], float); T2 = np.asarray(gm["T"]).astype(np.int64).reshape(-1, 3)
shapeok = T2.shape == T0.shape and T0b.shape == T0.shape and P2.shape == P0.shape; samePts = shapeok and bool((P2 == P0).all()); sameA2 = shapeok and bool((T0b == T0).all())
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1)
dif = (T2 != T0).any(1) if shapeok else np.zeros(len(T0), bool); dead2 = ((T2[:, 0] == T2[:, 1]) | (T2[:, 1] == T2[:, 2]) | (T2[:, 0] == T2[:, 2])) if shapeok else dif
ent = int((T2 != T0).sum()) if shapeok else -1
okc = nameok and shapeok and samePts and sameA2 and len(raw2) == size0 and int(dif.sum()) == 64 and int(JM.sum()) == 64 and bool((dif == JM).all()) and bool((dead2 == dif).all())
print("   the trial file %s | %d B (the standing's length: %s) | blob %s | the sha256 of its bytes is its name: %s | lists of one size: %s | its points are the standing file's: %s | the standing head read a second time gives the same list: %s"
      % (path, len(raw2), "YES" if len(raw2) == size0 else "NO", gbb(raw2), "YES" if nameok else "NO", "YES" if shapeok else "NO", "YES" if samePts else "NO", "YES" if sameA2 else "NO"))
print("   the parked picture place %.4f, %.4f holds %d rows (skin %d) | THE JOINING TRIANGLES by the rule: %d (the make's print: 64) | triangles whose rows differ between the two files: %d (index entries that differ: %d; the make's print: 64) | they are the joining triangles, one for one: %s | triangles with a row named twice on the trial file: %d, the same triangles: %s | on the standing file: %d | THE CONTROLS: %s"
      % (top[0], top[1], int(parked.sum()), int(hid.sum()), int(JM.sum()), int(dif.sum()), ent, "YES" if shapeok and bool((dif == JM).all()) else "NO", int(dead2.sum()), "YES" if shapeok and bool((dead2 == dif).all()) else "NO",
         int(((T0[:, 0] == T0[:, 1]) | (T0[:, 1] == T0[:, 2]) | (T0[:, 0] == T0[:, 2])).sum()), "HOLD" if okc else "DO NOT HOLD"))
if not okc: print("THE CONTROLS DO NOT HOLD. The tool stops here; nothing of the four is printed. | %.1f s" % (time.time() - t00)); sys.exit(10)
rowname = lambda r_: "hidden skin" if hid[r_] else str(inv.get(int(part[r_]), int(part[r_])))
print("######## (1) THE FOUR TRIANGLES OF B6780, each by its number in the list of \"head\" (the list has %d triangles)" % len(T0))
for k_ in FOURT:
    if not 0 <= k_ < len(T0): print("   %d: NOT A TRIANGLE OF THIS LIST" % k_); continue
    print("   %d: rows on the standing list %s | by row: %s | a joining triangle by the rule: %s | AMONG THE 64: %s | rows on the trial list %s: the same three rows: %s"
          % (k_, T0[k_].tolist(), ", ".join(rowname(r_) for r_ in T0[k_]), "YES" if JM[k_] else "NO", "YES" if dif[k_] else "NO", T2[k_].tolist(), "YES" if bool((T2[k_] == T0[k_]).all()) else "NO"))
print("   of the four, among the 64: %d | the 64 by number: %s" % (sum(1 for k_ in FOURT if 0 <= k_ < len(T0) and dif[k_]), ", ".join(str(k_) for k_ in np.nonzero(dif)[0].tolist())))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
