# gt20_film.py -- the ONE read by file of row A on the placed FILM at the 13 faces, granted by the lead's B7480 (3); words, forecast
# and bound in gt20_words.txt (48b8a01f), pushed before this file existed. A read alone: no make, no copy written; nothing is
# written but the print. The functions unit, band, sides, cross, ang, lay and the faces of the list are gt18_three.py's own lines.
# The film file, 9,989,532 B (spare 10,468 B), is opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt20_film.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json, resource
sys.dont_write_bytecode = True
BOUND = 25; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no further reading" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt20_film.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640:
    print("STOP: root or memory under 1,640 MB"); sys.exit(96)
import numpy as np
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
src = "public/assets/men/vince-head.film.glb"; specf = "pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json"; W = json.load(open(specf))["shapes"]
FILM = "29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843"
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb, pt
def sides(tri, inb, grp):
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    return np.array([v for v in ed.values() if len(v) == 2])
def cross(X, tri): return np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]])
def ang(X, tri, prs): f = unit(cross(X, tri)); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
def lay(P, T, w):
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
raw = open(src, "rb").read(); sh = hashlib.sha256(raw).hexdigest(); nraw = len(raw); del raw
print("######## (0) THE FILE: film %s, %d B, sha256 %s (%s) | the fold's laugh's shapes %s, %d shapes named" % (src, nraw, sh, "the placed film" if sh == FILM else "NOT the placed film", specf, len(W)))
if sh != FILM or nraw != 9989532:
    print("STOP: the film file is not the placed one."); print("   R1: FELL"); sys.exit(5)
g = LT.load(src); P = np.asarray(g["P"], dtype=np.float64); T = g["T"]; tri = g["tri"]; inb, pt = band(g); grp = pt["grp"]
prs = sides(tri, inb, grp)
print("   the film as lip_teeth_row lays it: %d points (part 0: %d), %d triangles, %d shapes | the line: %d points (upper %d, lower %d) | THE BAND: %d points, %d triangles wholly in it, %d sides between two of them"
      % (len(P), int((g["part"] == 0).sum()), len(tri), len(T), int(pt["line"].sum()), int(pt["upLine"].sum()), int(pt["loLine"].sum()), int(inb.sum()), int(inb[tri].all(1).sum()), len(prs)))
if len(prs) == 0:
    print("   THE BAND HOLDS NO SIDE: nothing to read at the faces")
# ---- the faces of the list (gt18_three.py's own lines)
def shapes_of(v):
    if isinstance(v, dict) and isinstance(v.get("shapes"), dict): v = v["shapes"]
    if not isinstance(v, dict): return None
    return {k: float(x) for k, x in v.items() if isinstance(x, (int, float)) and not isinstance(x, bool)}
FACES = [("the fold's laugh (the spec)", dict(W))]
def add_face(name, fn):
    try:
        v = shapes_of(fn())
    except Exception as e:
        v = None; name += " [%s]" % type(e).__name__
    FACES.append((name, v))
PREF = "pipeline/heads/vince/presets.json"
for nm_ in ("rest", "laugh", "scowl", "sideEye"): add_face("presets.json faces." + nm_, lambda nm_=nm_: json.load(open(PREF))["faces"][nm_])
add_face("presets.json more.smile", lambda: json.load(open(PREF))["more"]["smile"])
def gt11():
    ns = {}; exec("".join(open("/dev/shm/join1/gt11_rows.py").read().splitlines(True)[24:28]), ns); return ns
add_face("row 585's shapes (jawOpen 0.50; gt11_rows.py LJ050)", lambda: gt11()["LJ050"]); add_face("the faces' own laugh (gt11_rows.py OWN)", lambda: gt11()["OWN"])
add_face("the page's laugh at tick 60 (/tmp/vh/pw/laugh.film.json)", lambda: json.load(open("/tmp/vh/pw/laugh.film.json")))
add_face("the page's rest still (/tmp/vh/joinrest/L_C_film/restb.film.json)", lambda: json.load(open("/tmp/vh/joinrest/L_C_film/restb.film.json")))
def dec9(tag):
    for ln in open("/tmp/vh/foldpoint/draw/make_rough/weights.jsonl"):
        j_ = json.loads(ln)
        if tag in j_.get("cell", ""): return j_
    raise KeyError(tag)
for tag in ("close_rest", "close_laugh", "close_speak_t14"): add_face("Dec 9's draw, rough %s (weights.jsonl; its shapes laid on the film)" % tag, lambda tag=tag: dec9(tag))
READ = [(name, v) for name, v in FACES if v is not None]
notin = sorted({k for name, v in READ for k in v if k not in T})
print("   faces read %d of %d%s | shape names of the faces that the film does not carry (laid as 0): %s" % (len(READ), len(FACES), "".join(" | NOT READ: " + n for n, v in FACES if v is None), ", ".join(notin) or "none"))
a0 = ang(P, tri, prs) if len(prs) else np.zeros(0)
def say(a):
    o = np.argsort(-a)[:3]; return "sides over 90: %d | the three greatest: %s" % (int((a > 90).sum()), "; ".join("%.1f (triangles %d, %d)" % (a[q], prs[q][0], prs[q][1]) for q in o))
print("######## (1) ROW A ON THE PLACED FILM (the band's sides; summed in 8-byte floats)")
if len(prs):
    print("   no shape laid (the file's own points) | %s" % say(a0)); tot = 0; over = []
    for name, v in READ:
        a = ang(lay(P, T, v), tri, prs); n = int((a > 90).sum()); tot += n
        if n: over.append("%s: %d" % (name, n))
        print("   %s | jawOpen %.4f | %s" % (name, float(v.get("jawOpen", 0.0)), say(a)))
        if n: print("      every side over 90 there: %s" % "; ".join("%.1f (triangles %d, %d: points %s and %s)" % (a[q], prs[q][0], prs[q][1], tri[prs[q][0]].tolist(), tri[prs[q][1]].tolist()) for q in np.argsort(-a) if a[q] > 90))
    print("   IN ALL: faces with a side over 90: %d of %d%s" % (len(over), len(READ), (" (" + "; ".join(over) + ")") if over else ""))
print("######## THE FORECAST (gt20_words.txt, not reworded):")
print("   R1 (the file is 9,989,532 B with the placed film's sha256): HELD (above).")
print("   R2 (13 of 13 faces are read): %d of %d : %s" % (len(READ), len(FACES), "HELD" if len(READ) == 13 and len(FACES) == 13 else "FELL"))
signal.alarm(0); el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free2 = shutil.disk_usage("/").free // (1024 * 1024)
sh2 = hashlib.sha256(open(src, "rb").read()).hexdigest()
print("   R3 (exit 0 in 0.5 to 20 s; peak under 700 MB; root's free MB unchanged): %.2f s, %d MB, root %d MB then %d MB : %s (the exit is the guard's line below)" % (el, pk, free, free2, "HELD" if 0.5 <= el <= 20.0 and pk < 700 and free == free2 else "FELL"))
print("######## ended in %.2f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, memory available %d MB | the film file's sha256 after: %s | nothing was written but this print" % (el, BOUND, pk, free2, [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0], "as before" if sh2 == sh else "NOT as before"))
