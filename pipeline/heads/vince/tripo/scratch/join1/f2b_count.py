# f2b_count.py -- tool 2 of the one more by-file read of the lead's B7256 (1): the count in the boxes marked by hand. Its rule and
# forecast are f2b_words.txt (3d5887ce); the marks are f2b_marks.txt (d907d365), both pushed before this file was written. It reads
# the marks file, a copy of the approved sheet (its only word; made by cp into /dev/shm/join1/f2b, deleted after) and my three held
# seat stills; it opens nothing under references/approved and nothing under /tmp/vh/game. It writes no file; it prints counts only,
# no px of the sheet. The film file, 9,989,532 B (spare 10,468 B), is not read.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/f2b_count.py /dev/shm/join1/f2b/F2.png        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, itertools
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("f2b_count.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
P = sys.argv[1]; OUT = "/dev/shm/join1/f2b"; rp = os.path.realpath(P)
if "references/approved" in rp or rp.startswith("/tmp/vh/game") or not rp.startswith(OUT + "/"): print("NOT RUN: the word given does not lie in %s." % OUT); sys.exit(4)
MF = "/dev/shm/join1/f2b_marks.txt"; raw = open(MF, "rb").read()
print("the marks: %s | %d B | git blob %s (C2: to be compared with the push's line by me)" % (MF, len(raw), hashlib.sha1(b"blob %d\0" % len(raw) + raw).hexdigest()))
marks = {}; slack = {}
for ln in raw.decode().split("\n"):
    w = ln.split()
    if w[:1] == ["MARK"]: marks[w[1]] = tuple(int(x) for x in w[2:6])
    if w[:1] == ["SLACK"]: slack = dict((w[i], int(w[i + 1])) for i in range(1, len(w), 2))
PIC = {"F2": (P, (2400, 1792)), "rough": ("/dev/shm/join1/lining_stills/rough_placed/vince_rough_seat_laugh_t60.png", (1280, 720)), "film": ("/dev/shm/join1/gt3_stills/film_placed/vince_film_seat_laugh_t60.png", (1280, 720)), "nocast": ("/dev/shm/join1/gt3_stills/film_nocast/vince_film_seat_laugh_t60.png", (1280, 720))}
if sorted(marks) != sorted(PIC) or sorted(slack) != sorted(PIC): print("NOT RUN: the marks file does not hold the four MARK lines and the SLACK line."); sys.exit(5)
def luma(a): return 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
def cnt(L): return (int(L.size), int((L < 12).sum()), int((L < 32).sum()))
def row(c): return "%d px | under luma 12: %d (%.1f of 100) | under luma 32: %d (%.1f of 100)" % (c[0], c[1], 100.0 * c[1] / c[0], c[2], 100.0 * c[2] / c[0])
sh12 = {}; sh32 = {}; ims = {}
for nm in ("F2", "rough", "film", "nocast"):
    path, size = PIC[nm]; im = Image.open(path).convert("RGB"); ims[nm] = im; xL, xR, yU, yD = marks[nm]; s = slack[nm]
    print("%s: %s | %d B | sha256 %s | %d by %d px | C1 (%d by %d): %s" % (nm, path, os.path.getsize(path), hashlib.sha256(open(path, "rb").read()).hexdigest(), im.width, im.height, size[0], size[1], "HELD" if im.size == size else "NOT HELD"))
    print("   the marks: xL %d, xR %d, yU %d, yD %d | the box %d columns by %d rows | the slack %d row(s)" % (xL, xR, yU, yD, xR - xL + 1, yD - yU + 1, s))
    for tag, d in (("AS MARKED", 0), ("taller by the slack", s), ("shorter by the slack", -s)):
        c = cnt(luma(np.asarray(im.crop((xL, yU - d, xR + 1, yD + d + 1))).astype(np.float64)))
        print("   %-22s %s" % (tag + ":", row(c)))
        if nm != "F2": sh12.setdefault(nm, []).append(100.0 * c[1] / c[0]); sh32.setdefault(nm, []).append(100.0 * c[2] / c[0])
        else: sh12.setdefault("F2sheet", []).append(100.0 * c[1] / c[0]); sh32.setdefault("F2sheet", []).append(100.0 * c[2] / c[0])
fw = marks["film"][1] - marks["film"][0] + 1; xL, xR, yU, yD = marks["F2"]; s = slack["F2"]; k = float(fw) / (xR - xL + 1)
print("F2 BROUGHT TO THE SEAT'S SIZE: its box's width made film's box's width, %d px (the factor %.4f), bytes averaged (PIL BOX):" % (fw, k))
for tag, d in (("AS MARKED", 0), ("taller by the slack", s), ("shorter by the slack", -s)):
    cr = ims["F2"].crop((xL, yU - d, xR + 1, yD + d + 1)); h2 = max(int(round(cr.height * k)), 1); c = cnt(luma(np.asarray(cr.resize((fw, h2), Image.BOX)).astype(np.float64)))
    print("   %-22s the box %d by %d px: %s" % (tag + ":", fw, h2, row(c))); sh12.setdefault("F2seat", []).append(100.0 * c[1] / c[0]); sh32.setdefault("F2seat", []).append(100.0 * c[2] / c[0])
def nearer(f, r, m):
    a = abs(r - f); b = abs(m - f)
    return "NOT TOLD" if abs(a - b) < 0.1 else ("rough" if a < b else "film")
print("THE LINE FOR NEARER, as written before (F2's row at the seat's size decides; the sheet's size must not put the other tier nearer):")
for name, sh in (("under luma 12", sh12), ("under luma 32", sh32)):
    seat = nearer(sh["F2seat"][0], sh["rough"][0], sh["film"][0]); sheet = nearer(sh["F2sheet"][0], sh["rough"][0], sh["film"][0]); line = seat if seat == sheet else "NOT TOLD"
    mix = set(nearer(f, r, m) for f, r, m in itertools.product(sh["F2seat"], sh["rough"], sh["film"]))
    print("   %s, shares of 100: F2 at the seat's size %.1f | F2 at the sheet's size %.1f | rough %.1f | film %.1f | nocast %.1f | by the seat's size: %s; by the sheet's size: %s | THE LINE: %s | over all 27 mixes of the slack rows (F2 at the seat's size, rough, film): %s" % (name, sh["F2seat"][0], sh["F2sheet"][0], sh["rough"][0], sh["film"][0], sh["nocast"][0], seat, sheet, line if line == "NOT TOLD" else "%s nearer F2" % line, ", ".join(sorted(mix))))
    if name == "under luma 12": print("      film's share over F2's: %s at the seat's size, %s at the sheet's size | rough's over F2's: %s and %s" % tuple(("%.2f times" % (a / b)) if b > 0 else "no ratio (F2's share is 0)" for a, b in ((sh["film"][0], sh["F2seat"][0]), (sh["film"][0], sh["F2sheet"][0]), (sh["rough"][0], sh["F2seat"][0]), (sh["rough"][0], sh["F2sheet"][0]))))
print("ended in %.1f s. No file was written; nothing was made or drawn; no px of the copy is printed." % (time.time() - t00))
