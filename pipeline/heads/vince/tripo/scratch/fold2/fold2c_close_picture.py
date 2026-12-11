# fold2c_close_picture.py <base stills' folder> <form C stills' folder> <out PNG> -- the SECOND picture of the lead's B6319 (3): the
# close camera's stills that exist, ticks 18, 60, 70; no draw, no make. Words and forecast: fold2c_close_words.txt, pushed first.
# Three rows (the ticks), three cells a row: base | form C | the px that differ marked on form C's cut in grey. Each cell is the cut
# x 320..719, y 400..599 of the 1280 x 720 still at DRAWN SIZE. In the first two cells no px of a still is changed; marks stand in
# the margins. The places of 5982 and the six are typed from the pushed print fold2c_picture.print.txt (close camera, the laugh's
# record) and are marked in the tick 60 row alone (at 18 and 70 their places are UNKNOWN; no mark).
import sys, os, shutil, resource, time, hashlib
import numpy as np
from PIL import Image, ImageDraw
t0 = time.time(); BASE, FORM, OUT = (os.path.abspath(x) for x in sys.argv[1:4]); CUT = (320, 719, 400, 599)
P8B, P8F = (479.51, 539.73), (479.51, 539.73)
SIXB = {5880: (506.70, 548.57), 5938: (522.74, 546.82), 6009: (491.76, 547.99), 6455: (613.30, 529.94), 6456: (614.91, 532.13), 6470: (625.61, 523.82)}
SIXF = {5880: (506.64, 546.23), 5938: (522.72, 546.12), 6009: (491.70, 545.64), 6455: (613.29, 529.71), 6456: (614.87, 530.90), 6470: (625.58, 522.60)}
free = lambda p: shutil.disk_usage(p).free // (1024 * 1024)
print("fold2c_close_picture.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | base %s | form C %s | the cut x %d..%d, y %d..%d at drawn size" % ((free("/"), free("/dev/shm"), BASE, FORM) + CUT))
if free("/") < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
def still(folder, t): return np.asarray(Image.open("%s/vince_film_close_laugh_t%d.png" % (folder, t)).convert("RGB"), np.int16)
cw, ch = CUT[1] - CUT[0] + 1, CUT[3] - CUT[2] + 1; G = 30; TOP = 26; W_ = G + 3 * (cw + G); H_ = 3 * (TOP + ch + 14) + 34
img = Image.new("RGB", (W_, H_), (40, 40, 40)); dr = ImageDraw.Draw(img)
for row, t in enumerate((18, 60, 70)):
    A, B = still(BASE, t), still(FORM, t); assert A.shape == (720, 1280, 3) == B.shape; d = np.abs(A - B).max(2); sA, sB = A.sum(2), B.sum(2); big = d > 8
    ys, xs = np.nonzero(d); out_ = int(((xs < CUT[0]) | (xs > CUT[1]) | (ys < CUT[2]) | (ys > CUT[3])).sum()); by, bx = np.nonzero(big)
    dark, light = big & (sB < sA), big & (sB > sA); cols = sorted(set(bx.tolist())); span = [int(by[bx == c].max() - by[bx == c].min() + 1) for c in cols]
    def ridge(S): r = np.zeros(S.shape, bool); r[1:-1] = (S[1:-1] < S[:-2] - 8) & (S[1:-1] < S[2:] - 8); return r
    rB, rA = ridge(sB), ridge(sA); new_r = big & rB & ~rA; gone_r = big & rA & ~rB; gy, gx = np.unravel_index(int(np.argmax(d)), d.shape)
    print("== close, tick %d | px that differ %d, of them outside the cut %d | a step over 8: %d px (darker in form C %d, lighter %d, equal sum %d) in %d columns x %d..%d, rows y %d..%d | columns in which they span 4 rows or fewer: %d of %d; the greatest span %d rows"
          % (t, len(xs), out_, int(big.sum()), int(dark.sum()), int(light.sum()), int(big.sum() - dark.sum() - light.sum()), len(cols), min(cols), max(cols), by.min(), by.max(), sum(1 for s in span if s <= 4), len(cols), max(span)))
    print("   the greatest step %d of 255 at px (%d, %d): base %s, form C %s%s" % (int(d.max()), gx, gy, "%d.%d.%d" % tuple(A[gy, gx]), "%d.%d.%d" % tuple(B[gy, gx]),
          (" | from 5982's place %.1f px, from 6009's (form C) %.1f px" % (np.hypot(gx - P8F[0], gy - P8F[1]), np.hypot(gx - SIXF[6009][0], gy - SIXF[6009][1]))) if t == 60 else ""))
    print("   px over 8 at which the px is darker than BOTH the px above and the px below it by more than 8 (sum of channels) in form C and not in the base: %d | in the base and not in form C: %d | such px in the whole cut: base %d, form C %d"
          % (int(new_r.sum()), int(gone_r.sum()), int(rA[CUT[2]:CUT[3] + 1, CUT[0]:CUT[1] + 1].sum()), int(rB[CUT[2]:CUT[3] + 1, CUT[0]:CUT[1] + 1].sum())))
    if t == 60:
        k8 = (int(P8F[1]), int(P8F[0])); print("   the px that holds 5982 (%d, %d): base %s, form C %s; the 3 x 3 px about it, greatest step of each, row by row: %s" % (k8[1], k8[0], "%d.%d.%d" % tuple(A[k8]), "%d.%d.%d" % tuple(B[k8]), " / ".join(" ".join("%d" % d[k8[0] + dy, k8[1] + dx] for dx in (-1, 0, 1)) for dy in (-1, 0, 1))))
    y0 = row * (TOP + ch + 14) + TOP; sl = (slice(CUT[2], CUT[3] + 1), slice(CUT[0], CUT[1] + 1))
    grey = np.repeat((B[sl].sum(2) // 3)[:, :, None], 3, 2).astype(np.uint8); grey[(d[sl] > 0) & ~big[sl]] = (60, 110, 255); grey[dark[sl]] = (255, 40, 40); grey[light[sl]] = (40, 230, 40)
    cells = ((A[sl].astype(np.uint8), "BASE (placed film)", P8B, SIXB), (B[sl].astype(np.uint8), "FORM C (scratch file)", P8F, SIXF), (grey, "PX THAT DIFFER, on form C in grey (colours: foot)", P8F, SIXF))
    for k, (arr, name, p8, six) in enumerate(cells):
        x0 = G + k * (cw + G); img.paste(Image.fromarray(arr), (x0, y0)); dr.text((x0, y0 - 24), "%s | close, tick %d | x %d..%d, y %d..%d" % ((name, t) + CUT) if k < 2 else "%s | tick %d" % (name, t), fill=(255, 255, 255))
        if t == 60:
            for q, (qx, qy) in six.items(): xx = x0 + int(round(qx - CUT[0])); dr.line([(xx, y0 - 7), (xx, y0 - 3)], fill=(255, 255, 0))
            xx, yy = x0 + int(round(p8[0] - CUT[0])), y0 + int(round(p8[1] - CUT[2])); dr.line([(xx, y0 - 12), (xx, y0 - 3)], fill=(0, 255, 255)); dr.line([(x0 - 14, yy), (x0 - 3, yy)], fill=(0, 255, 255))
dr.text((G, H_ - 30), "tick 60 row: cyan ticks above and at the left = point 5982's column and row (line 8's greatest); short yellow ticks = the six raised rim points' columns. Ticks 18 and 70: places UNKNOWN, no mark.", fill=(200, 200, 200))
dr.text((G, H_ - 16), "third cell, full words: red = greatest channel step over 8 and the three channels' sum lower in form C; green = over 8 and higher; blue = a step of 1 to 8; grey = form C's own px, no step.", fill=(200, 200, 200))
img.save(OUT); raw = open(OUT, "rb").read()
print("== THE PNG: %s | %d B | sha256 %s | %d x %d px | cells one and two: no px of a still changed; cell three is a map" % (OUT, len(raw), hashlib.sha256(raw).hexdigest(), W_, H_))
print("== root free at the end: %d MB | this process's peak: %d MB | %.1f s" % (free("/"), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t0))
