# gt6_fore.py -- the ONE read-only reader granted by the lead's B7315; its rule, what the rule takes as given, the two strengths and
# its check on itself are gt6_words.txt (288132c6), pushed before this file existed. Its lines down to the function read() are
# gt5_px.py's (ddb2e689) letter for letter but for the tool's name in its first print. It reads my two held seat stills with their
# geo.json, f2b_marks.txt and the placed film file, all for reading only; it writes no file, makes nothing, draws nothing; it
# prints. Its counts are a FORECAST (a sum from two stills made linear), not a measure of film. No list is cut.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt6_fore.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt6_fore.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
W, H = 1280, 720
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def lay(tris, ndc, side, det, zbuf, own, code):
    """tris (n,3) point numbers, ndc (m,3): every triangle laid on the px grid, the nearest at a px's middle wins; returns the count laid, dropped for its back, dropped for a point outside the depth's range"""
    X = (ndc[:, 0] + 1) * (W / 2); Y = (1 - ndc[:, 1]) * (H / 2); Z = ndc[:, 2]; laid = back = out = 0
    a = ndc[tris]; area = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 2, 0] - a[:, 0, 0]) * (a[:, 1, 1] - a[:, 0, 1]); front = area * det > 0
    okz = np.isfinite(a).all(axis=(1, 2)) & (np.abs(a[:, :, 2]) <= 1).all(axis=1)
    for k in range(len(tris)):
        if not okz[k]: out += 1; continue
        if area[k] == 0 or (side == 0 and not front[k]) or (side == 1 and front[k]): back += 1; continue
        i0, i1, i2 = tris[k]; x0, y0, x1, y1, x2, y2 = X[i0], Y[i0], X[i1], Y[i1], X[i2], Y[i2]
        ja = max(int(np.ceil(min(x0, x1, x2) - 0.5)), 0); jb = min(int(np.floor(max(x0, x1, x2) - 0.5)), W - 1); ia = max(int(np.ceil(min(y0, y1, y2) - 0.5)), 0); ib = min(int(np.floor(max(y0, y1, y2) - 0.5)), H - 1)
        if ja > jb or ia > ib: continue
        px = np.arange(ja, jb + 1) + 0.5; py = (np.arange(ia, ib + 1) + 0.5)[:, None]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if d == 0: continue
        w1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / d; w2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / d; w0 = 1 - w1 - w2
        z = w0 * Z[i0] + w1 * Z[i1] + w2 * Z[i2]; zb = zbuf[ia:ib + 1, ja:jb + 1]; hit = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z < zb)
        if hit.any(): zb[hit] = z[hit]; own[ia:ib + 1, ja:jb + 1][hit] = code[k]; laid += 1
    return laid, back, out
def counts(m, L):
    n = int(m.sum()); v = L[m]
    return (n, int((v < 16).sum()), int(((v >= 16) & (v < 32)).sum()), int(((v >= 32) & (v < 48)).sum()), int((v >= 48).sum()), float(v.mean()) if n else float("nan"))
FMT = "%d px | under 16: %d | 16 to under 32: %d | 32 to under 48: %d | 48 and over: %d | mean of the sum %.2f"
ORDER = ("0+5", "1", "2", "3", "3+4", "4", "5")
def read(tier, glb, still):
    """one still by openwho.py's rule: returns its opening's counts, its rows by kind, the map of kinds (px by px, -1 outside the opening), the picture, or None where the map is not read"""
    g = M.load(glb); h = g["head"]; nd = h["node"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); tp = part[T]
    name_of = dict((int(v), k) for k, v in nd["extras"]["partNumbers"].items())
    inner = ((tp >= 1) & (tp <= 5)).any(axis=1); kinds = []; code = np.ones(len(T), np.int16)
    for k in np.nonzero(inner)[0]:
        nm = "+".join(str(x) for x in sorted(set(int(x) for x in tp[k])))
        if nm not in kinds: kinds.append(nm)
        code[k] = 100 + kinds.index(nm)
    print("  STILL %s | %d B | sha256 %s" % (still, os.path.getsize(still), sha(still)))
    print("    its head file: %s | %d B | sha256 %s | %d points, %d triangles | kinds: %s" % (glb, os.path.getsize(glb), sha(glb), len(part), len(T), "; ".join("%s: %d" % (nm, int((code == 100 + i).sum())) for i, nm in sorted(enumerate(kinds), key=lambda e: e[1]))))
    geo = json.load(open(still + ".geo.json")); hm = [m for m in geo["meshes"] if m["name"] == "head"]
    same = len(hm) == 1 and hm[0]["points"] == len(part) and hm[0]["indexCount"] == T.size and hm[0]["indexSum"] == int(T.sum())
    print("    the page's head mesh is the file's by its points' count, its triangle list's length and sum: %s" % ("YES" if same else "NO"))
    if not same: print("    THE MAP IS NOT READ for this still."); return None
    zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int16)
    for mi, m in enumerate(geo["meshes"]):
        ndc = np.array(m["ndc"], float).reshape(-1, 3)
        if m["name"] == "head": tris = T; cd = code
        else: tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); cd = np.full(len(tris), 50 + mi, np.int16)
        if not m.get("visible", True): continue
        side = m["side"] if m["side"] in (0, 1, 2) else 2; lay(tris, ndc, side, m["det"], zbuf, own, cd)
    img = np.asarray(Image.open(still).convert("RGB")).astype(np.int16); L = 0.2126 * img[:, :, 0] + 0.7152 * img[:, :, 1] + 0.0722 * img[:, :, 2]
    opening = own >= 100; c = counts(opening, L); rows = {}; kmap = np.full((H, W), -1, np.int16); tot = 0
    print("    THE OPENING: " + FMT % c + " | under 32 in all: %d" % (c[1] + c[2]))
    for nm in ORDER:
        if nm in kinds: mk = own == 100 + kinds.index(nm)
        else: mk = np.zeros((H, W), bool)
        ck = counts(mk, L); rows[nm] = ck; tot += ck[0]; kmap[mk] = ORDER.index(nm)
        print("      kind %-5s (%s): " % (nm, " + ".join(name_of.get(int(x), "no name") for x in nm.split("+"))) + FMT % ck + " | under 32: %d" % (ck[1] + ck[2]))
    extra = [nm for nm in kinds if nm not in ORDER]
    print("      the kinds' px add to %d; the opening's px %d: %s%s" % (tot, c[0], "equal" if tot == c[0] else "NOT EQUAL", "" if not extra else " | KINDS NOT IN MY LIST: %s" % ", ".join(extra)))
    return c, rows, kmap, img
PL = "public/assets/men/vince-head.film.glb"
PA = "/dev/shm/join1/gt4_stills/film_placed/vince_film_seat_laugh_t60.png"; PB = "/dev/shm/join1/gt5_stills/film_vinceoff/vince_film_seat_laugh_t60.png"
MF = "/dev/shm/join1/f2b_marks.txt"; raw = open(MF, "rb").read(); BOX = None
for ln in raw.decode().split("\n"):
    w = ln.split()
    if w[:2] == ["MARK", "film"]: BOX = tuple(int(x) for x in w[2:6])
print("the film box's marks: %s | git blob %s | xL xR yU yD = %s" % (MF, hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest(), BOX))
print("STILL A, film as it stands (Vince's own top light's shadow 0.55):"); A = read("film", PL, PA)
print("STILL B, Vince's own top light's shadow off (0):"); B = read("film", PL, PB)
if A is None or B is None: print("A STILL IS NOT READ: no forecast."); sys.exit(4)
samemap = bool(np.array_equal(A[2], B[2])); print("the two maps of kinds are the same px for px: %s" % ("YES" if samemap else "NO"))
if not samemap: print("THE MAPS DIFFER: no forecast."); sys.exit(4)
kmap = A[2]; opening = kmap >= 0
def dec(v):
    c = v.astype(np.float64) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(l):
    l = np.clip(l, 0.0, 1.0); x = np.where(l <= 0.0031308, l * 12.92, 1.055 * np.power(l, 1 / 2.4) - 0.055); return np.clip(np.rint(x * 255.0), 0, 255)
LA = dec(A[3]); LB = dec(B[3])
print("the curve's own turn: bytes of A made linear and brought back are A's bytes: %s; B's: %s" % ("YES" if np.array_equal(enc(LA), A[3]) else "NO", "YES" if np.array_equal(enc(LB), B[3]) else "NO"))
u32 = lambda L, mk: int(((L < 32) & mk).sum())
def at(s):
    im = enc(LB + (s / 0.55) * (LA - LB)); L = 0.2126 * im[:, :, 0] + 0.7152 * im[:, :, 1] + 0.0722 * im[:, :, 2]
    c = counts(opening, L); xL, xR, yU, yD = BOX; Lb = L[yU:yD + 1, xL:xR + 1]; bp = int(Lb.size); bn = int((Lb < 32).sum())
    part = lambda nm: u32(L, kmap == ORDER.index(nm))
    return c, bp, bn, (part("4"), part("3+4"), part("5"), part("3"))
RES = {}
for s in (0.55, 0.35, 0.15, 0.0):
    c, bp, bn, pp = at(s); RES[s] = (c[1] + c[2], bn, bp)
    print("  strength %.2f: (a) the opening %d px, under 16: %d, under 32: %d | by part: gums %d, tongue and gums %d, lining %d, tongue %d | (b) my marked film box: %d px, under luma 32: %d (%.1f of 100)" % (s, c[0], c[1], c[1] + c[2], pp[0], pp[1], pp[2], pp[3], bp, bn, 100.0 * bn / bp))
ok = RES[0.55][0] == 242 and RES[0.0][0] == 64
print("THE READER'S CHECK ON ITSELF (at 0.55: 242; with the shadow off: 64): it gives %d and %d: %s" % (RES[0.55][0], RES[0.0][0], "HELD" if ok else "NOT HELD: NO FORECAST IS GIVEN FROM THIS READER"))
if ok:
    print("THE FORECAST (a sum from two stills made linear; not a measure of film; it takes as given that a px's light goes with the strength in a straight line between the two stills, and that the bytes are the sRGB curve of the light):")
    for s in (0.35, 0.15): print("    Vince's own top light's shadow at %.2f: %d px under luma 32 in the opening of 480; the box %.1f of 100" % (s, RES[s][0], 100.0 * RES[s][1] / RES[s][2]))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
