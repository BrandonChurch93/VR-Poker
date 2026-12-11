"""seat_kinds_read.py -- Vince's head, THE PLACED PAIR: a read beside line 11 by files and kept stills alone: what addenda T and U read at the
close view, read again at the SEAT view (the view that decides, B5066) over line 11's own 28 columns. No make, no draw, no build; it writes
nothing; it rules nothing and HAS NO BAR. It is NOT the reader of record of line 11 and gives no number of line 11.
Usage: seat_kinds_read.py rough|film   (one tier a run; rough first, as the size of film).
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ (the numbers of addenda R, S, T and U were read before it):
 the step: the join's C rest; the pose /tmp/vh/joinrest/L_C_<tier>/restb.<tier>.json; the lit still beside it, vince_<tier>_seat_rest.png; the camera
   the seat's, 0,1.25,0.898,-0.859,1.23,0,70, 1280 x 720. The raster, the kinds (shade_sum.py's own names) and the UNLIT DRAWN COLOUR OF ALL THAT
   SHOWS OF THE HEAD'S MESH: as line_kinds_close.py makes them (its lines from its imports to its first print are taken from its own file by
   this tool's maker, with three changes alone: the still's name, the camera, and the box: x 624..651, y 340..400).
 the 28 columns x 624..651 (lips_rest_outline.py's); in each column the line's px y1 = the px of least Lum of the lit still in rows y 363..369
   (that reader's yLo..yHi), the upper at a tie. ROWS: the 28 rows from 14 px over each column's own line px to 13 px under it (row 0 the line's).
 PART 1, for each of the 28 rows over the 28 columns together (28 x 64 = 1792 samples a row): the samples by kind; the count of the 28 px whose
   greater part (33 or more of 64 samples) is not showing skin (kinds 1 and 2); the lit still's q and Lum, the middle over the 28 columns; the
   unlit drawn colour of all that shows, its q and Lum, the middle; the point colour there (of 255), the middle.
 PART 2, the lit still's q less its own unlit q by the lit still's Lum in steps of 10, in three sets of px: OVER = rows 1 to 14 px over the line's
   px, px all of whose 64 samples are kind 1; UNDER = rows 1 to 13 px under, the same; BEHIND = any of the 28 rows, px with 33 or more samples of
   kind 3 (skin behind the lips, its own paint). For each set and step that holds a px: the count and the middle of the lit q, the unlit q, the
   lit q less the unlit q, the unlit Lum; and one line a set with the count and the same middles.
 q = 100 (R - G) / (R + G + B); Lum = 0.2126 R + 0.7152 G + 0.0722 B.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; D = "/tmp/vh/joinrest/L_C_%s" % tier; pose = D + "/restb.%s.json" % tier; still = D + "/vince_%s_seat_rest.png" % tier; CAM = "0,1.25,0.898,-0.859,1.23,0,70"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; assert "shows[ya:yb + 1, xa:xb + 1][ok] = kind[ti]; tid[ya:yb + 1, xa:xb + 1][ok] = ti" in PRE
assert "def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)" in SRC and "def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0" in SRC
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
XA, XB, YA_, YB_ = 624, 651, 340, 400; NC = XB - XA + 1
ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + CAM]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
sys.argv = old; S = ns["S"]; tid = ns["tid"]; shows = ns["shows"]; NAMES = ns["NAMES"]; T = ns["T"]; X = ns["X"]; Y = ns["Y"]; Z = ns["Z"]; kind = ns["kind"]; UV = ns["UV"]; img = ns["img"]; Hh = ns["Hh"]; Ww = ns["Ww"]; x0b = ns["x0b"]; y0b = ns["y0b"]; C = ns["C"][:, :3]; mm = ns["mmpx"]
assert len(NAMES) == 13 and NAMES[0] == "nothing" and NAMES[11] == "an eyeball" and NAMES[1].startswith("showing skin") and NAMES[2].startswith("showing skin") and C.max() <= 1.0 + 1e-9
r0 = YA_ * S - y0b; r1 = (YB_ + 1) * S - y0b; c0 = XA * S - x0b; c1 = (XB + 1) * S - x0b; assert r0 >= 0 and c0 >= 0 and r1 <= tid.shape[0] and c1 <= tid.shape[1], (r0, r1, c0, c1, tid.shape)
h = (r1 - r0) // S; w = (c1 - c0) // S; K = shows[r0:r1, c0:c1]; sub = tid[r0:r1, c0:c1]; assert ((K > 0) == (sub >= 0)).all()
KC = np.stack([(K == k).reshape(h, S, w, S).sum((1, 3)) for k in range(13)])        # 13 x h x w, samples of each kind in each px
py, px = np.mgrid[r0:r1, c0:c1]; px = px + 0.5; py = py + 0.5; head = (K > 0) & (K != 11); t = np.where(head, sub, 0); a = T[t, 0]; b = T[t, 1]; c = T[t, 2]
assert max(int(a[head].max()), int(b[head].max()), int(c[head].max())) < len(C)
den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); den = np.where(np.abs(den) < 1e-12, 1.0, den)
la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
wa = la / Z[a]; wb = lb / Z[b]; wc = lc / Z[c]; ws = wa + wb + wc; ws = np.where(ws == 0, 1.0, ws)
uv = (wa[..., None] * UV[a] + wb[..., None] * UV[b] + wc[..., None] * UV[c]) / ws[..., None]
tex = img[np.clip((uv[..., 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[..., 0] * Ww).astype(int), 0, Ww - 1)]
pc = (wa[..., None] * C[a] + wb[..., None] * C[b] + wc[..., None] * C[c]) / ws[..., None]; pc = np.where(head[..., None], pc, 0.0); un = np.where(head[..., None], lin(tex) * pc, 0.0)
cnt = head.reshape(h, S, w, S).sum((1, 3)); dv = np.maximum(cnt, 1)[..., None]; has = cnt[..., None] > 0
U = np.where(has, enc(un.reshape(h, S, w, S, 3).sum((1, 3)) / dv), 0.0); P = np.where(has, pc.reshape(h, S, w, S, 3).sum((1, 3)) / dv, 0.0) * 255.0
A = np.asarray(Image.open(still).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3)
def lum(V): return 0.2126 * V[..., 0] + 0.7152 * V[..., 1] + 0.0722 * V[..., 2]
def qof(V): s = V.sum(-1); return np.where(s > 0, 100 * (V[..., 0] - V[..., 1]) / np.maximum(s, 1e-9), 0)
L = lum(A); QA = qof(A); QU = qof(U); LU = lum(U); Y1 = [363 + int(np.argmin(L[363:370, x])) for x in range(XA, XB + 1)]; med = lambda v: float(np.median(v))
print("seat_kinds_read.py %s: %s, %d bytes | the still %s | the pose %s | the head's picture %d x %d texels | 1 seat px is %.3f thousandths at the lips | the line's px y1 over the 28 columns: least %d, middle %.0f, greatest %d | raster and pictures %.1f s" % (tier, glb, os.path.getsize(glb), still, pose, Ww, Hh, mm, min(Y1), med(Y1), max(Y1), time.time() - t0))
print("the kinds, by shade_sum.py's own names: " + " | ".join("%d = %s" % (k, NAMES[k]) for k in range(13)))
for k in range(-14, 14):
    ys = [Y1[i] + k for i in range(NC)]; kc = np.array([[KC[n, ys[i] - YA_, i] for i in range(NC)] for n in range(13)]); tot = kc.sum(1); assert int(tot.sum()) == NC * 64
    notskin = int(((kc[1] + kc[2]) < 32).sum()); pcm = [med([P[ys[i] - YA_, i, n] for i in range(NC)]) for n in range(3)]
    print("row %+3d: samples of %d by kind: %s | px of %d whose greater part is not showing skin: %d | the lit still: q %.1f, Lum %.1f | the unlit drawn colour of all that shows of the head: q %.1f, Lum %.1f; the point colour there %.0f %.0f %.0f" % (k, NC * 64, "; ".join("%d: %d" % (n, int(tot[n])) for n in range(13) if tot[n]), NC, notskin, med([QA[ys[i], XA + i] for i in range(NC)]), med([L[ys[i], XA + i] for i in range(NC)]), med([QU[ys[i] - YA_, i] for i in range(NC)]), med([LU[ys[i] - YA_, i] for i in range(NC)]), pcm[0], pcm[1], pcm[2]))
SETS = (("OVER (rows 1 to 14 px over the line, px wholly showing skin of its own paint)", range(-14, 0), lambda y, i: KC[1, y - YA_, i] == 64), ("UNDER (rows 1 to 13 px under the line, px wholly showing skin of its own paint)", range(1, 14), lambda y, i: KC[1, y - YA_, i] == 64), ("BEHIND (the 28 rows, px with 33 or more samples of skin behind the lips, its own paint)", range(-14, 14), lambda y, i: KC[3, y - YA_, i] >= 33))
for name, rows, test in SETS:
    R = []
    for i in range(NC):
        for k in rows:
            y = Y1[i] + k
            if test(y, i): R.append((L[y, XA + i], QA[y, XA + i], QU[y - YA_, i], LU[y - YA_, i]))
    R = np.array(R).reshape(-1, 4)
    if not len(R): print("===== %s, %s: 0 px" % (tier, name)); continue
    print("===== %s, %s: %d px | the middle of: the lit q %.1f, the unlit q %.1f, the lit q less the unlit q %.1f, the lit Lum %.1f, the unlit Lum %.1f" % (tier, name, len(R), med(R[:, 1]), med(R[:, 2]), med(R[:, 1] - R[:, 2]), med(R[:, 0]), med(R[:, 3])))
    for b0 in range(0, 256, 10):
        m = (R[:, 0] >= b0) & (R[:, 0] < b0 + 10)
        if m.any(): print("   lit Lum %3d..%3d: %5d px | lit q %.1f | unlit q %.1f | lit less unlit %.1f | unlit Lum %.1f" % (b0, min(b0 + 9, 255), int(m.sum()), med(R[m, 1]), med(R[m, 2]), med(R[m, 1] - R[m, 2]), med(R[m, 3])))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
