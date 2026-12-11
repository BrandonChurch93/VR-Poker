"""line11_level_read.py -- the reads R-a and R-b of line11_level_words.txt (pushed before this tool existed). Kept stills of my own alone; no
draw, no page, no approved picture. It writes altered COPIES of my own stills under /dev/shm/vh_l11 and deletes the folder at its end. No bar
of its own. No line is cut."""
import sys, os, subprocess, shutil, json
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"; B5 = "/dev/shm/vh_w5"; T = "/dev/shm/vh_l11"; X0 = 624
def rd(p):
    assert "references/approved" not in p; return np.asarray(Image.open(p).convert("RGB")).astype(float)
def seat(w, t): return "%s/V_%s_%s/vince_%s_seat_rest.png" % (J, w, t, t)
print("######## R-a: per column of the 28 free of the stick (x 624..651), by the reader's own recipe (lips_rest_outline.py), on the kept seat stills")
print("q = 100 (R - G) / (R + G + B). 'peak less skin' is the number the reader holds against 2.0: under 2.0 the column has no upper lip read.")
for t in ("film", "rough"):
    base = None
    for w in ("asis", "k25", "k35", "s20", "boxz"):
        A = rd(seat(w, t)); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0)
        mid = list(range(X0 + 13, X0 + 24)); rows = list(range(363, 370)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya = row - 14
        y1s = []; lum = []; sk = []; pk = []; df = []; hs = []; rg = []
        for x in range(X0, X0 + 28):
            c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]
            skin = float(np.mean([Q[y, x] for y in range(ya, ya + 3)])); ys = [y1 - k for k in range(2, 9) if y1 - k >= ya]; peak = max(Q[y, x] for y in ys); thr = skin + (peak - skin) / 2; h = 0
            if peak - skin >= 2.0:
                h = 1; k = 2
                while y1 - k >= ya and Q[y1 - k, x] >= thr: h += 1; k += 1
            y1s.append(y1); lum.append(L[y1, x]); sk.append(skin); pk.append(peak); df.append(peak - skin); hs.append(h); rg.append(A[y1, x, 0] / max(A[y1, x, 1], 1))
        df = np.array(df); hs = np.array(hs); lum = np.array(lum)
        print("== %s %s | the line's row y %d | columns with no upper lip read %d of 28 (U1) | middle height %.1f (U2) | peak less skin: middle %.2f, least %.2f, greatest %.2f; columns at 2.0 or over: %d | the line's px: middle luma %.1f, middle R/G %.3f" % (
            t, w, row, int((hs == 0).sum()), float(np.median(hs)), float(np.median(df)), df.min(), df.max(), int((df >= 2.0).sum()), float(np.median(lum)), float(np.median(rg))))
        if w == "asis": base = (lum.copy(), df.copy())
        else: print("   against asis, over the 28 columns: the line's px luma moved by middle %+.1f (least %+.1f, greatest %+.1f) | peak less skin moved by middle %+.2f (least %+.2f, greatest %+.2f)" % (
            float(np.median(lum - base[0])), (lum - base[0]).min(), (lum - base[0]).max(), float(np.median(df - base[1])), (df - base[1]).min(), (df - base[1]).max()))
        print("   line px row  " + " ".join("%5d" % v for v in y1s)); print("   its luma     " + " ".join("%5.0f" % v for v in lum)); print("   skin q over  " + " ".join("%5.1f" % v for v in sk))
        print("   peak q over  " + " ".join("%5.1f" % v for v in pk)); print("   peak - skin  " + " ".join("%5.1f" % v for v in df)); print("   UPPER LIP px " + " ".join("%5d" % v for v in hs))
print("######## R-b: the forecast's own test on copies in memory: the px that the rung k35 changed are multiplied by one factor in R, G and B and rounded")
shutil.rmtree(T, ignore_errors=True); os.makedirs(T)
for f in (1.00, 0.85, 0.70):
    paths = {}
    for t in ("film", "rough"):
        A = rd(seat("asis", t)); K = rd(seat("k35", t)); m = np.abs(A - K).max(2) > 0; ys, xs = np.nonzero(m); Bc = A.copy(); Bc[m] = np.rint(A[m] * f)
        p = "%s/seat_%s_%03d.png" % (T, t, int(round(f * 100))); Image.fromarray(Bc.astype(np.uint8), "RGB").save(p); paths[t] = p
        back = rd(p); a = A[m]; b = back[m]
        print("   seat %s factor %.2f: px changed by k35 %d (x %d..%d, y %d..%d) | their mean R, G, B before %.1f, %.1f, %.1f and after %.1f, %.1f, %.1f | px of the copy that differ from asis %d" % (
            t, f, int(m.sum()), xs.min(), xs.max(), ys.min(), ys.max(), a[:, 0].mean(), a[:, 1].mean(), a[:, 2].mean(), b[:, 0].mean(), b[:, 1].mean(), b[:, 2].mean(), int((np.abs(back - A).max(2) > 0).sum())))
    r = subprocess.run([sys.executable, "-B", "/tmp/vh/ulrow/upper_lip_red_row.py", paths["film"], paths["rough"], "%s/ulrow_%03d.json" % (T, int(round(f * 100))), "l11_f%03d" % int(round(f * 100)), "0"], capture_output=True, text=True)
    print("   THE TOOL OF RECORD at factor %.2f (exit %d; stderr %d B):" % (f, r.returncode, len(r.stderr)))
    for ln in r.stdout.rstrip("\n").split("\n"): print("      " + ln)
print("== the row's own kept stills (rung asis, 960 x 540): faceRedPx = px of x 340..619, y 100..439 with R over 40 and R/G over 2.2; mouthRedPx = px of x 420..539, y 300..379 with R over 40 and R/G over 2.0 (the row's lines 182 to 197)")
want = {("rough", "rest"): (168, 4), ("rough", "f11"): (107, 3), ("film", "rest"): (169, 7), ("film", "f11"): (136, 6)}
for t in ("film", "rough"):
    for pose in ("rest", "f11"):
        A = rd("%s/B_asis_%s/b4816_%s_%s.png" % (B5, t, t, pose)); K = rd("%s/B_k35_%s/b4816_%s_%s.png" % (B5, t, t, pose)); assert A.shape == (540, 960, 3), A.shape
        m = np.abs(A - K).max(2) > 0; ys, xs = np.nonzero(m); fb = np.zeros((540, 960), bool); fb[100:440, 340:620] = True; mb = np.zeros((540, 960), bool); mb[300:380, 420:540] = True
        print("   %s %s: px changed by k35 %d (x %d..%d, y %d..%d); of them inside the face box %d, inside the mouth box %d" % (t, pose, int(m.sum()), xs.min(), xs.max(), ys.min(), ys.max(), int((m & fb).sum()), int((m & mb).sum())))
        for f in (1.00, 0.85, 0.70):
            Bc = A.copy(); Bc[m] = np.rint(A[m] * f); r = Bc[:, :, 0]; g = np.maximum(Bc[:, :, 1], 1)
            face = (r > 40) & (r / g > 2.2) & fb; mouth = (r > 40) & (r / g > 2.0) & mb
            s = "      factor %.2f: faceRedPx %d (margin %d against 500; of them among the px changed %d) | mouthRedPx %d (margin %d against 20)" % (f, int(face.sum()), 500 - int(face.sum()), int((face & m).sum()), int(mouth.sum()), 20 - int(mouth.sum()))
            if f == 1.00: s += " | CONTROL against the row's own numbers %d and %d: %s" % (want[(t, pose)][0], want[(t, pose)][1], "the same" if (int(face.sum()), int(mouth.sum())) == want[(t, pose)] else "NOT THE SAME")
            print(s)
shutil.rmtree(T, ignore_errors=True); print("the folder %s is deleted: %s" % (T, "yes" if not os.path.exists(T) else "NO")); print("lipsRG is not read here (it needs the head's points under the page's camera): it stays a forecast."); print("ended")
