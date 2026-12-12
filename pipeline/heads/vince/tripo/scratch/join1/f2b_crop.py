# f2b_crop.py -- tool 1 of the one more by-file read of the lead's B7256 (1): enlarged crops for marking by hand. Its rule is
# f2b_words.txt (3d5887ce), pushed before this file was written. It reads a copy of the approved sheet (its only word; made by cp into
# /dev/shm/join1/f2b, deleted after) and my three held seat stills; it opens nothing under references/approved and nothing under
# /tmp/vh/game. It writes four PNG into /dev/shm/join1/f2b/ only (never committed; the F2 crop holds approved px and is deleted after
# the count). It counts nothing: no luma is read here. The film file, 9,989,532 B (spare 10,468 B), is not read.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/f2b_crop.py /dev/shm/join1/f2b/F2.png        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s)." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("f2b_crop.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
from PIL import Image, ImageDraw, ImageFont
P = sys.argv[1]; OUT = "/dev/shm/join1/f2b"
rp = os.path.realpath(P)
if "references/approved" in rp or rp.startswith("/tmp/vh/game") or not rp.startswith(OUT + "/"): print("NOT RUN: the word given does not lie in %s." % OUT); sys.exit(4)
fb = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["arcProof"]["f2"]["mouthBoxPx"]
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
except Exception: font = ImageFont.load_default()
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def crop(name, path, box, k, line, label, size):
    im = Image.open(path).convert("RGB"); ok = im.size == size
    print("%s: %s | %d B | sha256 %s | %d by %d px (%s) | the crop: columns %d to %d, rows %d to %d, each px drawn %d by %d, a line at every %d px, a number at every %d px" % (name, path, os.path.getsize(path), sha(path), im.width, im.height, "as it should be" if ok else "NOT THE SIZE WRITTEN", box[0], box[2] - 1, box[1], box[3] - 1, k, k, line, label))
    c = im.crop(box); big = c.resize((c.width * k, c.height * k), Image.NEAREST); M = 44
    sheet = Image.new("RGB", (big.width + 2 * M, big.height + 2 * M), (255, 255, 255)); sheet.paste(big, (M, M)); d = ImageDraw.Draw(sheet, "RGBA")
    for x in range(box[0], box[2] + 1):
        if x % line == 0:
            X = M + (x - box[0]) * k; d.line([(X, M), (X, M + big.height)], fill=(0, 255, 255, 110), width=1); d.line([(X, M - 6), (X, M)], fill=(0, 0, 0, 255)); d.line([(X, M + big.height), (X, M + big.height + 6)], fill=(0, 0, 0, 255))
            if x % label == 0: d.text((X - 10, M - 22), str(x), fill=(0, 0, 0, 255), font=font); d.text((X - 10, M + big.height + 8), str(x), fill=(0, 0, 0, 255), font=font)
    for y in range(box[1], box[3] + 1):
        if y % line == 0:
            Y = M + (y - box[1]) * k; d.line([(M, Y), (M + big.width, Y)], fill=(0, 255, 255, 110), width=1); d.line([(M - 6, Y), (M, Y)], fill=(0, 0, 0, 255)); d.line([(M + big.width, Y), (M + big.width + 6, Y)], fill=(0, 0, 0, 255))
            if y % label == 0: d.text((4, Y - 6), str(y), fill=(0, 0, 0, 255), font=font); d.text((M + big.width + 8, Y - 6), str(y), fill=(0, 0, 0, 255), font=font)
    o = "%s/crop_%s.png" % (OUT, name); sheet.save(o); print("   written %s | %d by %d px | %d B | a line stands on the LEFT (or TOP) edge of the px whose number it bears" % (o, sheet.width, sheet.height, os.path.getsize(o)))
crop("F2", P, (fb[0], fb[1], fb[2], fb[3]), 4, 10, 20, (2400, 1792))
SB = (584, 340, 680, 396)
crop("rough", "/dev/shm/join1/lining_stills/rough_placed/vince_rough_seat_laugh_t60.png", SB, 12, 5, 5, (1280, 720))
crop("film", "/dev/shm/join1/gt3_stills/film_placed/vince_film_seat_laugh_t60.png", SB, 12, 5, 5, (1280, 720))
crop("nocast", "/dev/shm/join1/gt3_stills/film_nocast/vince_film_seat_laugh_t60.png", SB, 12, 5, 5, (1280, 720))
print("ended in %.1f s. Four PNG written into %s; nothing counted; nothing made or drawn of the page." % (time.time() - t00, OUT))
