# f2_px.py -- the read of F2's approved laughing mouth asked by the lead's B7242, by file, no start. Its rule, forecast, controls and
# bound are f2_words.txt (ba0ac873), pushed before this file was written. It reads ONE file: a copy of the approved sheet, given as its
# only word (the copy is made by cp into /dev/shm/join1/f2copy and deleted after by the command that runs this), and the box in
# pipeline/heads/vince/tripo/tripo.json. It opens nothing under references/approved. It writes no file; it prints counts only, no px.
# The film file, 9,989,532 B (spare 10,468 B), is not read.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/f2_px.py /dev/shm/join1/f2copy/F2.png        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("f2_px.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
P = sys.argv[1]
if "references/approved" in os.path.realpath(P): print("NOT RUN: the word given lies under references/approved."); sys.exit(4)
A = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["arcProof"]["f2"]; box = A["mouthBoxPx"]
im = Image.open(P).convert("RGB")
print("the copy: %s | %d B | sha256 %s | %d by %d px | K1 (2400 by 1792): %s" % (P, os.path.getsize(P), hashlib.sha256(open(P, "rb").read()).hexdigest(), im.width, im.height, "HELD" if im.size == (2400, 1792) else "NOT HELD"))
print("the file of record names the sheet %s | the box %s | K2 ([1660, 470, 1960, 684]): %s" % (A["file"], box, "HELD" if box == [1660, 470, 1960, 684] else "NOT HELD"))
crop = im.crop(box); a = np.asarray(crop).astype(np.float64); Hh, Ww = a.shape[:2]
def luma(x): return 0.2126 * x[:, :, 0] + 0.7152 * x[:, :, 1] + 0.0722 * x[:, :, 2]
L = luma(a); mx = a.max(axis=2); mn = a.min(axis=2); chroma = (mx - mn) / np.maximum(mx, 1)
def bands(m, Lv):
    n = int(m.sum()); v = Lv[m]
    return (n, int((v < 16).sum()), int(((v >= 16) & (v < 32)).sum()), int(((v >= 32) & (v < 48)).sum()), int((v >= 48).sum()), float(v.mean()) if n else float("nan"))
FMT = "%d px | under 16: %d | 16 to under 32: %d | 32 to under 48: %d | 48 and over: %d | mean of the sum %.2f"
def largest(m):
    """the largest piece of m, px joined by a side or a corner; returns its mask and the pieces' count"""
    seen = np.zeros(m.shape, bool); best = []; pieces = 0
    for i0, j0 in zip(*np.nonzero(m)):
        if seen[i0, j0]: continue
        pieces += 1; st = [(i0, j0)]; seen[i0, j0] = True; cur = []
        while st:
            i, j = st.pop(); cur.append((i, j))
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    y = i + di; x = j + dj
                    if 0 <= y < m.shape[0] and 0 <= x < m.shape[1] and m[y, x] and not seen[y, x]: seen[y, x] = True; st.append((y, x))
        if len(cur) > len(best): best = cur
    out = np.zeros(m.shape, bool)
    for i, j in best: out[i, j] = True
    return out, pieces
def one(dark_at, tooth_at, main):
    dark = L < dark_at; tooth = (L >= 120) & (chroma <= tooth_at); seed, pieces = largest(dark | tooth); op = np.zeros(seed.shape, bool)
    for j in range(Ww):
        r = np.nonzero(seed[:, j])[0]
        if len(r): op[r[0]:r[-1] + 1, j] = True
    n = int(op.sum()); cols = np.nonzero(op.any(axis=0))[0]; rows = np.nonzero(op.any(axis=1))[0]
    print("%s DARK under %d, TOOTH chroma at or under %.2f:" % ("THE MAIN RULE," if main else "  sensitivity,", dark_at, tooth_at))
    print("    at the sheet's size: DARK %d px, TOOTH %d px of the box's %d | pieces of the two together %d | the seed %d px (DARK %d, TOOTH %d) | the opening %d px, columns %s to %s, rows %s to %s of the box | touches the box's edge: %s" % (int(dark.sum()), int(tooth.sum()), Hh * Ww, pieces, int(seed.sum()), int((seed & dark).sum()), int((seed & tooth).sum()), n, cols[0] if n else "-", cols[-1] if n else "-", rows[0] if n else "-", rows[-1] if n else "-", "YES" if n and (op[0].any() or op[-1].any() or op[:, 0].any() or op[:, -1].any()) else "NO"))
    if not n: print("    NO OPENING by this rule: NOT READ"); return None
    b = bands(op, L); print("    the opening at the sheet's size: " + FMT % b + " | under 32 in all: %d (%.1f of 100)" % (b[1] + b[2], 100.0 * (b[1] + b[2]) / b[0]))
    print("    DARK px of the box outside the opening: %d | px under 32 of the box outside the opening: %d" % (int((dark & ~op).sum()), int(((L < 32) & ~op).sum())))
    res = {}
    for target in (480, 495):
        s = (float(target) / n) ** 0.5; w2 = max(int(round(Ww * s)), 1); h2 = max(int(round(Hh * s)), 1)
        small = np.asarray(crop.resize((w2, h2), Image.BOX)).astype(np.float64); cov = np.asarray(Image.fromarray((op * 255).astype(np.uint8)).resize((w2, h2), Image.BOX)).astype(np.float64) / 255.0
        m2 = cov >= 0.5; b2 = bands(m2, luma(small)); res[target] = b2
        print("    brought to %d px (s = %.4f; the box %d by %d px): the opening " % (target, s, w2, h2) + FMT % b2 + " | under 32 in all: %d (%.1f of 100)" % (b2[1] + b2[2], 100.0 * (b2[1] + b2[2]) / max(b2[0], 1)))
    return n, int((dark & ~op).sum()), res
main = one(48, 0.30, True); side = [one(32, 0.30, False), one(64, 0.30, False), one(48, 0.25, False), one(48, 0.35, False)]
print("BESIDE (MEASURED before, gt3_px.print.txt): rough as placed 79 of 495 px (16.0 of 100) | film as placed 242 of 480 px (50.4 of 100) | film with the head casting nothing 64 of 480 px (13.3 of 100)")
if main is None: print("THE LINE: NOT READ (no opening by the main rule). THE FORECAST: NOT READ.")
else:
    n, outside, res = main; N = res[480][1] + res[480][2]; R = res[495][1] + res[495][2]; near = lambda v: "rough" if v <= 160 else "film"
    others = [(x[2][480][1] + x[2][480][2]) if x is not None else None for x in side]
    print("F2's mouth by the main rule: under 32 at 480 px: %d of %d px | at 495 px: %d of %d px | the four sensitivity rows at 480 px: %s" % (N, res[480][0], R, res[495][0], others))
    told = all(o is not None and near(o) == near(N) for o in others)
    print("THE LINE FOR WHICH TIER STANDS NEARER, as written before: %s" % (("N = %d: nearer %s by the count (N less 79 = %d; 242 less N = %d)" % (N, near(N), N - 79, 242 - N)) if told else ("N = %d by the main rule (%s's side of 160), but a sensitivity row falls on the other side or is not read: NOT TOLD by this rule" % (N, near(N)))))
    print("THE FORECAST, line by line: G1 (the opening 6,000 to 30,000 px): %s (%d) | G2 (N 160 or fewer): %s (%d) | G3 (DARK outside the opening under 2,000): %s (%d)" % ("HELD" if 6000 <= n <= 30000 else "NOT HELD", n, "HELD" if N <= 160 else "NOT HELD", N, "HELD" if outside < 2000 else "NOT HELD", outside))
print("ended in %.1f s (G4: inside 30 s). No file was written; nothing was made or drawn; no px of the copy is printed." % (time.time() - t00))
