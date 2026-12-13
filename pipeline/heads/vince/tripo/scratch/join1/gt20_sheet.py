"""gt20_sheet.py -- the blind sheet granted by the lead's B7502 (3)(4), form A of gt20_sheet_paper.txt (0c54fc96). Words, the reader's
words, forecast S1-S5 and bound: gt20_sheet_words.txt (877554a2), pushed before this tool existed. Reads the EIGHT rough stills of
/dev/shm/join1/gt20_stills/rough_placed and rough_copy and rough_placed/weights.jsonl, and nothing else: no head file, no approved picture,
no file of record, no film still. Writes (a) /dev/shm/join1/gt20_sheet.png, for the blind readers, 5 bands at drawn size, the sides set by
lot band by band, one band the same cut twice, the bands in an order drawn by lot; (b) /dev/shm/join1/gt20_sheet.KEY.txt, the key, never
pushed and in no print. The lot is the machine's own (random.SystemRandom): no seed stands here. The print holds counts of px and no word
of the lot. most24_sheet.py's own lines, with the strip left out.
use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt20_sheet.py        (cwd = the clone)"""
import sys, os, hashlib, shutil, time, resource, random, json, signal
sys.dont_write_bytecode = True
BOUND = 10; t0 = time.time()
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
free0 = shutil.disk_usage("/").free // (1024 * 1024); mem0 = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
print("gt20_sheet.py | the bound %d s | root free at the start: %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free0, mem0, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free0 < 1640 or mem0 < 1640: print("NOT RUN: root or memory reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image, ImageDraw, ImageFont
O = "/dev/shm/join1"; S = O + "/gt20_stills"
SIDES = ("placed", "copy"); VIEWS = ("close", "seat"); FACES = ("laugh_t60", "speak_t14")
CUT = {"close": (240, 879, 320, 719), "seat": (531, 730, 230, 429)}; HB = 20   # x0, x1, y0, y1, both ends in; the box about 1776 is 2 * HB + 1 px a side
path = lambda s, v, f: "%s/rough_%s/vince_rough_%s_%s.png" % (S, s, v, f)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
FONT = None
for fp in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
    if os.path.exists(fp): FONT = ImageFont.truetype(fp, 15); break
if FONT is None: FONT = ImageFont.load_default()
print("the font of the sheet's words: %s" % (getattr(FONT, "path", "PIL's own default")))

# ---- (0) the stills
A = {}; n = 0; ok1 = True
print("######## (0) THE STILLS READ (%s; the film's four are not read)" % S)
for s in SIDES:
    for v in VIEWS:
        for f in FACES:
            p = path(s, v, f); im = Image.open(p); a = np.asarray(im.convert("RGB")); A[(s, v, f)] = a; n += 1
            if a.shape != (720, 1280, 3): ok1 = False
            print("   rough_%s/%s | %d B | sha256 %s | %d x %d px, mode %s" % (s, os.path.basename(p), os.path.getsize(p), sha(p), a.shape[1], a.shape[0], im.mode))
print("S1 (8 stills read, each 1280 x 720): %d read : %s" % (n, "HELD" if n == 8 and ok1 else "FELL"))
AT = {}
for ln in open(S + "/rough_placed/weights.jsonl"):
    j = json.loads(ln); nm = os.path.basename(j["cell"]); q = j["foldRead"]["fourPx"]["1776"]; AT[nm] = (int(round(q[0])), int(round(q[1])))
cut = lambda a, v: a[CUT[v][2]:CUT[v][3] + 1, CUT[v][0]:CUT[v][1] + 1]
PAIRS = [(v, f) for v in VIEWS for f in FACES]

# ---- (1) the counts
print("######## (1) THE COUNTS, pair by pair: px that differ between the placed rough's still and the copy's (any channel, any amount). The cut: close x %d..%d, y %d..%d; seat x %d..%d, y %d..%d. The box: %d by %d px about 1776's place of run 1 (rough_placed/weights.jsonl, rounded). THIS PRINT GOES TO NO READER."
      % (CUT["close"] + CUT["seat"] + (2 * HB + 1, 2 * HB + 1)))
zero = []; nobox = []; outs = []; cnt = {}
for (v, f) in PAIRS:
    a = A[("placed", v, f)].astype(int); b = A[("copy", v, f)].astype(int); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d)
    x0, x1, y0, y1 = CUT[v]; inc = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    cx, cy = AT["vince_rough_%s_%s.png" % (v, f)]; inb = (np.abs(xs - cx) <= HB) & (np.abs(ys - cy) <= HB)
    line = "   %-5s %-9s: differ in the whole still %6d of %d px; in the cut %6d of %d px; outside the cut %d; in the box about (%d, %d) %d of %d px; the greatest difference %3d levels" % (
        v, f, len(xs), d.size, int(inc.sum()), (x1 - x0 + 1) * (y1 - y0 + 1), int((~inc).sum()), cx, cy, int(inb.sum()), (2 * HB + 1) ** 2, int(d.max()))
    if len(xs): line += "; they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())
    if int(inc.sum()) == 0: zero.append((v, f))
    if int(inb.sum()) == 0: nobox.append((v, f))
    if int((~inc).sum()) > 0: outs.append((v, f))
    cnt[(v, f)] = int(inc.sum()); print(line)
rng_ok = all((10 <= cnt[(v, f)] <= 800) if v == "close" else (1 <= cnt[(v, f)] <= 60) for (v, f) in PAIRS)
print("S3 (each pair differs in 1 px or more in its cut and in its box; none outside its cut; close pairs 10 to 800 px, seat pairs 1 to 60 px): pairs with 0 px in the cut: %d; with 0 px in the box: %d; with a px outside the cut: %d; the counts in the ranges: %s : %s"
      % (len(zero), len(nobox), len(outs), "YES" if rng_ok else "NO", "HELD" if not zero and not nobox and not outs and rng_ok else "FELL"))

# ---- (2) the sheet, for the blind readers: the lot
rng = random.SystemRandom()
same_pair = rng.choice(PAIRS); same_side = rng.choice(SIDES)
bands = [("pair", p, rng.choice(SIDES)) for p in PAIRS] + [("same", same_pair, same_side)]
rng.shuffle(bands)
BM = 20; BHEAD = 26; BLR = 20; BG = 14
SW = 3 * BM + 2 * 640; SH = BM + sum(BHEAD + BLR + (CUT[b[1][0]][3] - CUT[b[1][0]][2] + 1) + BG for b in bands) + BM
sheet = Image.new("RGB", (SW, SH), (28, 28, 28)); ds = ImageDraw.Draw(sheet); y = BM; where = []; key = []
for i, (kind, (v, f), s) in enumerate(bands, 1):
    w_ = CUT[v][1] - CUT[v][0] + 1; h_ = CUT[v][3] - CUT[v][2] + 1
    left = s; right = s if kind == "same" else [q for q in SIDES if q != s][0]
    ds.text((BM, y + 4), "BAND %d" % i, fill=(255, 220, 120), font=FONT); y += BHEAD
    ds.text((BM, y + 2), "L", fill=(255, 255, 255), font=FONT); ds.text((BM + w_ + BM, y + 2), "R", fill=(255, 255, 255), font=FONT); y += BLR
    sheet.paste(Image.fromarray(cut(A[(left, v, f)], v)), (BM, y)); sheet.paste(Image.fromarray(cut(A[(right, v, f)], v)), (BM + w_ + BM, y))
    where.append((i, BM, BM + w_ + BM, y, w_, h_)); y += h_ + BG
    key.append("band %d: %-5s %-9s | L = %-6s | R = %-6s%s" % (i, v, f, left, right, " | THE SAME-PICTURE BAND (the %s cut twice)" % s if kind == "same" else ""))
sheet.save(O + "/gt20_sheet.png")
back = np.asarray(Image.open(O + "/gt20_sheet.png").convert("RGB")); eq = []
for (i, xl, xr, yy, w_, h_) in where:
    if np.array_equal(back[yy:yy + h_, xl:xl + w_], back[yy:yy + h_, xr:xr + w_]): eq.append(i)
same_i = [i for i, b in enumerate(bands, 1) if b[0] == "same"][0]
with open(O + "/gt20_sheet.KEY.txt", "w") as fh:
    fh.write("THE KEY of gt20_sheet.png (sha256 %s). NEVER PUSHED. For the lead alone.\n" % sha(O + "/gt20_sheet.png"))
    fh.write("placed = the placed rough, served by --head, sha256 cf2fda54...; copy = the copy of gt19 (1776's jawOpen entry 3.000 mm), served by --head, sha256 446df41e...\n")
    fh.write("\n".join(key) + "\n")
    fh.write("bands whose two cuts read the same px for px on the sheet as written: %s\n" % (", ".join(str(i) for i in eq) if eq else "none"))
    fh.write("pairs with 0 px that differ inside their cut (a second same-picture band in fact): %s\n" % ("; ".join("%s %s" % z for z in zero) if zero else "none"))
print("######## (2) THE SHEET")
p = O + "/gt20_sheet.png"; im = Image.open(p); ss = os.path.getsize(p)
print("   %s | %d B | sha256 %s | %d x %d px" % (p, ss, sha(p), im.size[0], im.size[1]))
print("   the sheet: %d bands; bands whose two cuts read the same px for px on the sheet as written: %d; the same-picture band is one of them: %s" % (len(bands), len(eq), "YES" if same_i in eq else "NO"))
s2 = len(bands) == 5 and same_i in eq and im.size[0] == 1340 and im.size[1] in (1740, 1940) and 550000 <= ss <= 2000000
print("S2 (the sheet written; 5 bands; the same-picture band's two cuts the same px for px; 1340 px wide, 1740 or 1940 px high; 550,000 to 2,000,000 B): %s" % ("HELD" if s2 else "FELL"))
print("S4 (the print holds no line of the lot): the key is written to %s (%d lines), which is never pushed; no band's number stands in this print beside a pair's name : HELD by the tool's text (every print line of this file is in sections (0), (1), (2))" % (O + "/gt20_sheet.KEY.txt", len(key) + 4))
signal.alarm(0); peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free1 = shutil.disk_usage("/").free // (1024 * 1024); el = time.time() - t0
print("S5 (exit 0 in 0.4 to 8 s, peak under 400 MB, root's free MB after as before): %.2f s, peak %d MB, root %d to %d MB : %s (the exit is the guard's line below)" % (el, peak, free0, free1, "HELD" if 0.4 <= el <= 8 and peak < 400 and free1 == free0 else "FELL"))
