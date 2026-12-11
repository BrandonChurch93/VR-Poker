"""line_kinds_close.py -- Vince's head, THE PLACED PAIR: a read beside line 11 by files and kept stills alone, following point_colour_close.py
(addendum S), whose word 7 left UNKNOWN what the px beside the lips' line show that have no showing-skin sample, and the light. No make, no draw,
no build; it writes nothing; it rules nothing and HAS NO BAR.
Usage: line_kinds_close.py rough|film   (one tier a run; rough first, as the size of film).
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ (the numbers of addenda R and S were read before it):
 the step, the pose, the still, the camera, the 170 columns x 488..657 and the line's px y1 (least Lum of the lit still in y 440..510, the upper at a
   tie): all as own_picture_close.py has them. The raster is shade_sum.py's (8 x 8 samples a px); each sample shows one KIND, by shade_sum.py's own
   names (its NAMES list, read from its text, not typed here).
 ROWS: the 25 rows from 12 px over each column's own line px to 12 px under it (row 0 is the line's px).
 PRINTED, for each of the 25 rows, over the 170 columns together (170 x 64 = 10880 samples a row): the samples by kind (every kind that has any);
   the count of the 170 px whose greater part (33 or more of 64 samples) is NOT showing skin (kinds 1 and 2);
   the LIT STILL's q and Lum, the middle over the 170 columns; and the UNLIT DRAWN COLOUR OF ALL THAT SHOWS OF THE HEAD'S MESH (every kind but
   "nothing" and "an eyeball": texel to linear light times the point colour laid over the triangle, the mean over the px's samples, back to sRGB of
   255, as shade_sum.py's text makes it), its q and Lum, the middle over the 170 columns, and the point colour's own three numbers (of 255) there.
 And, one line: the lit still's Lum by row from 84 px over to 78 px under, the middle over the 170 columns (every row), to stand beside the q rows of
   addenda R and S. q = 100 (R - G) / (R + G + B); Lum = 0.2126 R + 0.7152 G + 0.0722 B.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; D = "/tmp/vh/joinrest/L_C_%s" % tier; pose = D + "/restb.%s.json" % tier; still = D + "/vince_%s_close_rest.png" % tier; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; assert "shows[ya:yb + 1, xa:xb + 1][ok] = kind[ti]; tid[ya:yb + 1, xa:xb + 1][ok] = ti" in PRE
assert "def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)" in SRC and "def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0" in SRC
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
XA, XB, YA_, YB_ = 488, 657, 340, 600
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
L = lum(A); QA = qof(A); QU = qof(U); LU = lum(U); Y1 = [440 + int(np.argmin(L[440:511, x])) for x in range(XA, XB + 1)]; med = lambda v: float(np.median(v))
print("line_kinds_close.py %s: %s, %d bytes | the still %s | the pose %s | the head's picture %d x %d texels | 1 close px is %.3f thousandths at the lips | the line's px y1 over the 170 columns: least %d, middle %.0f, greatest %d | raster and pictures %.1f s" % (tier, glb, os.path.getsize(glb), still, pose, Ww, Hh, mm, min(Y1), med(Y1), max(Y1), time.time() - t0))
print("the kinds, by shade_sum.py's own names: " + " | ".join("%d = %s" % (k, NAMES[k]) for k in range(13)))
for k in range(-12, 13):
    ys = [Y1[i] + k for i in range(170)]; kc = np.array([[KC[n, ys[i] - YA_, i] for i in range(170)] for n in range(13)]); tot = kc.sum(1); assert int(tot.sum()) == 170 * 64
    notskin = int(((kc[1] + kc[2]) < 32).sum()); pcm = [med([P[ys[i] - YA_, i, n] for i in range(170)]) for n in range(3)]
    print("row %+3d: samples of 10880 by kind: %s | px of 170 whose greater part is not showing skin: %d | the lit still: q %.1f, Lum %.1f | the unlit drawn colour of all that shows of the head: q %.1f, Lum %.1f; the point colour there %.0f %.0f %.0f" % (k, "; ".join("%d: %d" % (n, int(tot[n])) for n in range(13) if tot[n]), notskin, med([QA[ys[i], XA + i] for i in range(170)]), med([L[ys[i], XA + i] for i in range(170)]), med([QU[ys[i] - YA_, i] for i in range(170)]), med([LU[ys[i] - YA_, i] for i in range(170)]), pcm[0], pcm[1], pcm[2]))
print("the lit still's Lum by row from each column's own line px, -84 to +78, the middle over the 170 columns: " + " ".join("%.0f" % med([L[Y1[i] + k, XA + i] for i in range(170)]) for k in range(-84, 79)))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
