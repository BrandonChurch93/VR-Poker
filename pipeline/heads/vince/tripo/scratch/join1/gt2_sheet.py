# gt2_sheet.py -- the sheet of the lead's B7206 (4) and B7217 (d), for the lead alone (not the clerk, not a reader); its rule is
# gt2_words.txt (da9a677e) as its note 1 (8ee63192), item 5, words it; pushed before the start. It reads three seat stills with their
# geo.json and the head files they were drawn from, for reading only, and writes ONE picture, /dev/shm/join1/gt2_sheet.png: three panels
# left to right, rough as placed, film as placed, film with the copy r95; the upper row at drawn size (a cut of 320 by 240 px about the
# middle of the box), the lower row the box at eight times (each px 8 by 8, no smoothing). The box is the least box that holds the
# opening's px of all three stills, grown by 8 px each way. No mark, no letter, no line; a plain ground. No approved picture is read.
# The function lay is lining_px.py's own (76f057b0), line for line. The film file, 9,989,532 B (spare 10,468 B), is read only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt2_sheet.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt2_sheet.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
W, H = 1280, 720; OUT = "/dev/shm/join1/gt2_sheet.png"; GROUND = (96, 96, 96); GAP = 16; TIMES = 8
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
def opening(glb, still):
    g = M.load(glb); h = g["head"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); tp = part[T]
    code = np.where(((tp >= 1) & (tp <= 5)).any(axis=1), 100, 1).astype(np.int16)
    geo = json.load(open(still + ".geo.json")); hm = [m for m in geo["meshes"] if m["name"] == "head"]
    same = len(hm) == 1 and hm[0]["points"] == len(part) and hm[0]["indexCount"] == T.size and hm[0]["indexSum"] == int(T.sum())
    if not same: return None
    zbuf = np.full((H, W), np.inf); own = np.zeros((H, W), np.int16)
    for mi, m in enumerate(geo["meshes"]):
        ndc = np.array(m["ndc"], float).reshape(-1, 3)
        if m["name"] == "head": tris = T; cd = code
        else: tris = np.array(m["index"] or [], np.int64).reshape(-1, 3); cd = np.full(len(tris), 50 + mi, np.int16)
        if not m.get("visible", True): continue
        side = m["side"] if m["side"] in (0, 1, 2) else 2; lay(tris, ndc, side, m["det"], zbuf, own, cd)
    return own >= 100
PANELS = (("rough as placed", "public/assets/men/vince-head.rough.glb", "/dev/shm/join1/lining_stills/rough_placed/vince_rough_seat_laugh_t60.png"),
          ("film as placed", "public/assets/men/vince-head.film.glb", "/dev/shm/join1/gt2_stills/film_placed/vince_film_seat_laugh_t60.png"),
          ("film with the copy r95", "/dev/shm/join1/gt2/vince-head.film.r95.glb", "/dev/shm/join1/gt2_stills/film_r95/vince_film_seat_laugh_t60.png"))
imgs = []; x0 = y0 = 10 ** 9; x1 = y1 = -1
for i, (nm, glb, still) in enumerate(PANELS):
    op = opening(glb, still)
    if op is None or not op.any(): print("PANEL %d (%s): the opening is NOT READ in %s; no sheet is written." % (i + 1, nm, still)); sys.exit(5)
    ys, xs = np.nonzero(op); im = Image.open(still).convert("RGB")
    print("PANEL %d, counted from the left: %s | still %s | %d B | sha256 %s | %d x %d px | drawn from %s (sha256 %s) | its opening: %d px, x %d to %d, y %d to %d" % (i + 1, nm, still, os.path.getsize(still), sha(still), im.size[0], im.size[1], glb, sha(glb), int(op.sum()), xs.min(), xs.max(), ys.min(), ys.max()))
    if im.size != (W, H): print("   the still is not 1280 by 720; no sheet is written."); sys.exit(5)
    x0 = min(x0, int(xs.min())); x1 = max(x1, int(xs.max())); y0 = min(y0, int(ys.min())); y1 = max(y1, int(ys.max())); imgs.append(im)
bx0 = max(x0 - 8, 0); by0 = max(y0 - 8, 0); bx1 = min(x1 + 8, W - 1); by1 = min(y1 + 8, H - 1); bw = bx1 - bx0 + 1; bh = by1 - by0 + 1
cx = (bx0 + bx1 + 1) // 2; cy = (by0 + by1 + 1) // 2; ux0 = min(max(cx - 160, 0), W - 320); uy0 = min(max(cy - 120, 0), H - 240)
print("THE BOX (the least box of the three openings, grown by 8 px each way): x %d to %d, y %d to %d: %d by %d px | the upper row's cut: x %d to %d, y %d to %d (320 by 240 px, one px of the still is one px of the sheet) | the lower row: the box at %d times, %d by %d px a panel" % (bx0, bx1, by0, by1, bw, bh, ux0, ux0 + 319, uy0, uy0 + 239, TIMES, bw * TIMES, bh * TIMES))
pw = max(320, bw * TIMES); SW = GAP + 3 * (pw + GAP); SH = GAP + 240 + GAP + bh * TIMES + GAP; sheet = Image.new("RGB", (SW, SH), GROUND)
for i, im in enumerate(imgs):
    px0 = GAP + i * (pw + GAP)
    sheet.paste(im.crop((ux0, uy0, ux0 + 320, uy0 + 240)), (px0 + (pw - 320) // 2, GAP))
    sheet.paste(im.crop((bx0, by0, bx1 + 1, by1 + 1)).resize((bw * TIMES, bh * TIMES), Image.NEAREST), (px0 + (pw - bw * TIMES) // 2, GAP + 240 + GAP))
sheet.save(OUT, format="PNG", optimize=True); back = Image.open(OUT)
print("THE SHEET: %s | %d B | sha256 %s | %d x %d px | ground %s, gaps %d px | no mark, no letter, no line is drawn on it by this tool" % (OUT, os.path.getsize(OUT), sha(OUT), back.size[0], back.size[1], GROUND, GAP))
print("THE KEY (in this print and my paper, not on the picture): left to right: 1 rough as placed, 2 film as placed, 3 film with the copy r95 (roughness 95/255 at the gums' and tongue's points); the upper row at drawn size, the lower row at eight times; from the seat; the game's own face code, action laugh, line C6.21, tick 60.")
print("ended in %.1f s. ONE file was written, the sheet; it is not committed; it goes to the lead alone." % (time.time() - t00))
