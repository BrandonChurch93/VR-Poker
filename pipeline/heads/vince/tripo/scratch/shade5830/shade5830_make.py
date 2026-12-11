# shade5830_make.py -- the make of the scratch trial "shade 5830" (bars: shade5830_bars.txt; words and forecast:
# shade5830_words.txt; both pushed before this tool). It reads the film and the rough of the clone's HEAD by git show (the commit's
# own bytes; no file of the tree is opened for writing), finds point 5830's colour in the head's COLOR_0 from the file's own JSON,
# STOPS unless the place and the colour are the ones the earlier prints read, writes ONE film file under /dev/shm with those three
# bytes as the tree's own factor makes them, lays the placed rough beside it, and reads bar Q2 (byte for byte). Nothing is written
# on root; nothing is committed; no byte is added. Run through the guard, one process, not under 1,640 MB of root.
import sys, os, json, struct, subprocess, shutil, hashlib
sys.dont_write_bytecode = True
OUT = "/dev/shm/shade5830/pair"; PF = "public/assets/men/vince-head.film.glb"; PR = "public/assets/men/vince-head.rough.glb"; POINT = 5830
free = shutil.disk_usage("/").free // (1024 * 1024)
print("shade5830_make.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
git = lambda *a: subprocess.check_output(("git",) + a)
blob = lambda b: subprocess.run(["git", "hash-object", "--stdin"], input=bytes(b), stdout=subprocess.PIPE, check=True).stdout.decode().strip()
head = git("rev-parse", "HEAD").decode().strip(); raw = git("show", "HEAD:" + PF); rough = git("show", "HEAD:" + PR)
print("the clone's HEAD %s | film by git show: %d B, blob %s (the commit's own word %s) | rough: %d B, blob %s (the commit's own word %s)"
      % (head, len(raw), blob(raw), git("rev-parse", "HEAD:" + PF).decode().strip(), len(rough), blob(rough), git("rev-parse", "HEAD:" + PR).decode().strip()))
jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
node = [n for n in g["nodes"] if n.get("name") == "head"][0]; pr = g["meshes"][node["mesh"]]["primitives"][0]; ac = g["accessors"][pr["attributes"]["COLOR_0"]]; bv = g["bufferViews"][ac["bufferView"]]
assert "sparse" not in ac and not bv.get("byteStride") and ac["componentType"] == 5121 and ac["type"] == "VEC4" and POINT < ac["count"]
o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0) + POINT * 4; was = tuple(raw[o:o + 4])
fac = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]; new = tuple(int(round(c * fac)) for c in was[:3])
print("point %d of the head's COLOR_0 (%d points): its four bytes at the 1-based places %d to %d: %s | the tree's factor %s makes of the three: %s" % (POINT, ac["count"], o + 1, o + 4, was, fac, new))
if o + 1 != 1008985 or was[:3] != (157, 52, 44) or new != (13, 4, 4):
    print("STOPPED: the place, the colour or what the factor makes of it is not as the earlier prints read (1008985; 157, 52, 44; 13, 4, 4). Nothing is written."); sys.exit(2)
out = bytearray(raw); out[o:o + 3] = bytes(new)
os.makedirs(OUT, exist_ok=True); fo = os.path.join(OUT, "vince-head.film.glb"); ro = os.path.join(OUT, "vince-head.rough.glb")
open(fo, "wb").write(bytes(out)); open(ro, "wb").write(rough)
back = open(fo, "rb").read(); dif = [i + 1 for i in range(len(raw)) if i < len(back) and raw[i] != back[i]]
print("written: %s, %d B, blob %s, sha256 %s | %s, %d B, blob %s (the placed rough's bytes)" % (fo, len(back), blob(back), hashlib.sha256(back).hexdigest(), ro, os.path.getsize(ro), blob(open(ro, "rb").read())))
q2 = len(back) == len(raw) == 9989532 and dif == [1008985, 1008986, 1008987] and tuple(back[o:o + 3]) == (13, 4, 4)
print("Q2: the made film %d B against the placed film %d B (the bar: the same, 9,989,532) | bytes that differ: %d, at the 1-based places %s (the first 12 said if more) | they read %s | bytes added: %d | Q2 %s"
      % (len(back), len(raw), len(dif), dif[:12], tuple(back[i - 1] for i in dif[:12]), len(back) - len(raw), "MET" if q2 else "NOT MET"))
print("ended | root free %d MB, /dev/shm %d MB" % (shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
