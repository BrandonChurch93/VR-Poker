"""most24_sheet.py -- the strip and the sheet of the lead's B6990 (4), from the 24 stills of the start of most24_words.txt. Words, forecast
S1-S6 and bound: most24_sheet_words.txt (pushed before this tool existed). Reads the 24 stills of /dev/shm/join1/most24 and nothing else: no
head file, no approved picture. Writes (a) /dev/shm/join1/most24_strip.png, for the lead, the pairs named, the placed pair above and the
scratch pair below; (b) /dev/shm/join1/most24_sheet.png, for the blind readers, 13 bands at drawn size, the sides set by lot band by band,
one band the same cut twice, the bands in an order drawn by lot; (c) /dev/shm/join1/most24_sheet.KEY.txt, the key, never pushed and in no
print. The lot is the machine's own (random.SystemRandom): no seed stands here. The print holds counts of px and no word of the lot."""
import sys, os, hashlib, shutil, time, resource, random
sys.dont_write_bytecode = True
t0 = time.time()
free0 = shutil.disk_usage("/").free // (1024 * 1024)
print("most24_sheet.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free0, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free0 < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image, ImageDraw, ImageFont
O = "/dev/shm/join1"; S = O + "/most24"
TIERS = ("film", "rough"); SIDES = ("placed", "scratch"); VIEWS = ("close", "seat"); FACES = ("rest", "smile_t60", "laugh_t60")
CUT = {"close": (240, 879, 320, 719), "seat": (531, 730, 230, 429)}; BOX = (599, 663, 355, 382)   # x0, x1, y0, y1, both ends in
SIDE_WORD = {"placed": "PLACED PAIR (standing, agent/head-vince 85a2bb58)", "scratch": "SCRATCH PAIR (made, B: s 4.50, g -1.50; /dev/shm/join1/most)"}
path = lambda t, s, v, f: "%s/%s_%s/vince_%s_%s_%s.png" % (S, t, s, t, v, f)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
FONT = None
for fp in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
    if os.path.exists(fp): FONT = ImageFont.truetype(fp, 15); break
if FONT is None: FONT = ImageFont.load_default()
print("the font of the pictures' words: %s" % (getattr(FONT, "path", "PIL's own default")))

# ---- (0) the stills
A = {}; n = 0; ok1 = True
print("######## (0) THE STILLS READ (%s)" % S)
for t in TIERS:
    for s in SIDES:
        for v in VIEWS:
            for f in FACES:
                p = path(t, s, v, f); im = Image.open(p); a = np.asarray(im.convert("RGB")); A[(t, s, v, f)] = a; n += 1
                if a.shape != (720, 1280, 3): ok1 = False
                print("   %s_%s/%s | %d B | sha256 %s | %d x %d px, mode %s" % (t, s, os.path.basename(p), os.path.getsize(p), sha(p), a.shape[1], a.shape[0], im.mode))
print("S1 (24 stills read, each 1280 x 720): %d read : %s" % (n, "HELD" if n == 24 and ok1 else "NOT HELD"))
cut = lambda a, v: a[CUT[v][2]:CUT[v][3] + 1, CUT[v][0]:CUT[v][1] + 1]
PAIRS = [(t, v, f) for t in TIERS for v in VIEWS for f in FACES]

# ---- (1) the counts
print("######## (1) THE COUNTS, pair by pair: px that differ between the placed and the scratch still (any channel, any amount). The cut: close x %d..%d, y %d..%d; seat x %d..%d, y %d..%d. The mouth's box (seat stills alone): x %d..%d, y %d..%d, the box of the film's seat laugh still, used for both tiers and all three faces (a limit)."
      % (CUT["close"] + CUT["seat"] + BOX))
zero = []
for (t, v, f) in PAIRS:
    a = A[(t, "placed", v, f)].astype(int); b = A[(t, "scratch", v, f)].astype(int); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d)
    x0, x1, y0, y1 = CUT[v]; inc = (xs >= x0) & (xs <= x1) & (ys >= y0) & (ys <= y1)
    line = "   %-5s %-5s %-9s: differ in the whole still %6d of %d px; in the cut %6d of %d px (outside the cut %d); the greatest difference %3d levels" % (t, v, f, len(xs), d.size, int(inc.sum()), (x1 - x0 + 1) * (y1 - y0 + 1), int((~inc).sum()), int(d.max()))
    if len(xs): line += "; they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())
    if int(inc.sum()) == 0: zero.append((t, v, f))
    if v == "seat":
        bx0, bx1, by0, by1 = BOX; inb = (xs >= bx0) & (xs <= bx1) & (ys >= by0) & (ys <= by1)
        lum = (b.sum(2) - a.sum(2))[ys[inb], xs[inb]]
        line += " | INSIDE the mouth's box (%d px): %d differ, of them %d lighter on the scratch still, %d darker, %d the same sum; the greatest difference inside %d levels" % (
            (bx1 - bx0 + 1) * (by1 - by0 + 1), int(inb.sum()), int((lum > 0).sum()), int((lum < 0).sum()), int((lum == 0).sum()), int(d[ys[inb], xs[inb]].max()) if inb.any() else 0)
    print(line)
print("S3 (every one of the twelve pairs differs in 1 px or more inside its cut): pairs with 0 px that differ in the cut: %d : %s" % (len(zero), "HELD" if not zero else "NOT HELD"))

# ---- (2) the strip, for the lead: the pairs named
G = 8; M = 12; HEAD = 24; LAB = 22
cols = [(v, f) for v in VIEWS for f in FACES]; cw = [CUT[v][1] - CUT[v][0] + 1 for v, f in cols]; rh = max(CUT[v][3] - CUT[v][2] + 1 for v in VIEWS)
W = 2 * M + sum(cw) + G * (len(cols) - 1); BH = HEAD + 2 * (LAB + rh) + G; H = 2 * M + 2 * BH + 30
strip = Image.new("RGB", (W, H), (28, 28, 28)); dr = ImageDraw.Draw(strip)
dr.text((M, 4), "most24_strip.png: stills of the export's page, preset hand.before-draw, the game's own rest, smile (tick 60) and laugh C6.21 (tick 60); cuts at drawn size (close 640 x 400 of x 240..879, y 320..719; seat 200 x 200 of x 531..730, y 230..429). Placed pair above, scratch pair below.", fill=(255, 255, 255), font=FONT)
y = M + 22
for t in TIERS:
    x = M
    for (v, f), w_ in zip(cols, cw): dr.text((x, y + 3), "%s | %s %s" % (t.upper(), v, f), fill=(255, 220, 120), font=FONT); x += w_ + G
    y += HEAD
    for s in SIDES:
        dr.text((M, y + 2), "%s | %s" % (t.upper(), SIDE_WORD[s]), fill=(255, 255, 255), font=FONT); y += LAB; x = M
        for (v, f), w_ in zip(cols, cw): strip.paste(Image.fromarray(cut(A[(t, s, v, f)], v)), (x, y)); x += w_ + G
        y += rh
    y += G
strip.save(O + "/most24_strip.png")

# ---- (3) the sheet, for the blind readers: the lot
rng = random.SystemRandom()
same_pair = rng.choice(PAIRS); same_side = rng.choice(SIDES)
bands = [("pair", p, rng.choice(SIDES)) for p in PAIRS] + [("same", same_pair, same_side)]
rng.shuffle(bands)
BM = 20; BHEAD = 26; BLR = 20; BG = 14
SW = 3 * BM + 2 * 640; SH = BM + sum(BHEAD + BLR + (CUT[b[1][1]][3] - CUT[b[1][1]][2] + 1) + BG for b in bands) + BM
sheet = Image.new("RGB", (SW, SH), (28, 28, 28)); ds = ImageDraw.Draw(sheet); y = BM; where = []; key = []
for i, (kind, (t, v, f), s) in enumerate(bands, 1):
    w_ = CUT[v][1] - CUT[v][0] + 1; h_ = CUT[v][3] - CUT[v][2] + 1
    left = s; right = s if kind == "same" else [q for q in SIDES if q != s][0]
    ds.text((BM, y + 4), "BAND %d" % i, fill=(255, 220, 120), font=FONT); y += BHEAD
    ds.text((BM, y + 2), "L", fill=(255, 255, 255), font=FONT); ds.text((BM + w_ + BM, y + 2), "R", fill=(255, 255, 255), font=FONT); y += BLR
    sheet.paste(Image.fromarray(cut(A[(t, left, v, f)], v)), (BM, y)); sheet.paste(Image.fromarray(cut(A[(t, right, v, f)], v)), (BM + w_ + BM, y))
    where.append((i, BM, BM + w_ + BM, y, w_, h_)); y += h_ + BG
    key.append("band %2d: %-5s %-5s %-9s | L = %-7s | R = %-7s%s" % (i, t, v, f, left, right, " | THE SAME-PICTURE BAND (the %s cut twice)" % s if kind == "same" else ""))
sheet.save(O + "/most24_sheet.png")
back = np.asarray(Image.open(O + "/most24_sheet.png").convert("RGB")); eq = []
for (i, xl, xr, yy, w_, h_) in where:
    if np.array_equal(back[yy:yy + h_, xl:xl + w_], back[yy:yy + h_, xr:xr + w_]): eq.append(i)
same_i = [i for i, b in enumerate(bands, 1) if b[0] == "same"][0]
with open(O + "/most24_sheet.KEY.txt", "w") as fh:
    fh.write("THE KEY of most24_sheet.png (sha256 %s). NEVER PUSHED. For the lead alone.\n" % sha(O + "/most24_sheet.png"))
    fh.write("placed = the placed (standing) pair, agent/head-vince 85a2bb58; scratch = the made pair B (s 4.50, g -1.50), /dev/shm/join1/most.\n")
    fh.write("\n".join(key) + "\n")
    fh.write("bands whose two cuts read the same px for px on the sheet as written: %s\n" % (", ".join(str(i) for i in eq) if eq else "none"))
    fh.write("pairs with 0 px that differ inside their cut (a second same-picture band in fact): %s\n" % ("; ".join("%s %s %s" % z for z in zero) if zero else "none"))
print("######## (2) THE TWO PICTURES")
for nm in ("most24_strip.png", "most24_sheet.png"):
    p = O + "/" + nm; im = Image.open(p); print("   %s | %d B | sha256 %s | %d x %d px" % (p, os.path.getsize(p), sha(p), im.size[0], im.size[1]))
print("   the sheet: %d bands; bands whose two cuts read the same px for px on the sheet as written: %d; the same-picture band is one of them: %s" % (len(bands), len(eq), "YES" if same_i in eq else "NO"))
print("S2 (strip and sheet written; 13 bands; the same-picture band's two cuts the same px for px): %s" % ("HELD" if len(bands) == 13 and same_i in eq and os.path.getsize(O + "/most24_strip.png") > 0 else "NOT HELD"))
print("S4 (the print holds no line of the lot): the key is written to %s (%d lines), which is never pushed; no band's number stands in this print beside a pair's name : HELD by the tool's text (every print line of this file is in sections (0), (1), (2))" % (O + "/most24_sheet.KEY.txt", len(key) + 4))
peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free1 = shutil.disk_usage("/").free // (1024 * 1024); el = time.time() - t0
print("S5 (inside 60 s, peak under 1,000 MB, root's free MB after as before): %.1f s, peak %d MB, root %d to %d MB : %s" % (el, peak, free0, free1, "HELD" if el < 60 and peak < 1000 and free1 == free0 else "NOT HELD"))
ss = os.path.getsize(O + "/most24_sheet.png"); st = os.path.getsize(O + "/most24_strip.png")
print("S6 (sizes, no bar: each under 8,000,000 B): the sheet %d B, the strip %d B : %s" % (ss, st, "HELD" if ss < 8000000 and st < 8000000 else "NOT HELD"))
