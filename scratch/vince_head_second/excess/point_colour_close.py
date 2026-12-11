"""point_colour_close.py -- Vince's head, THE PLACED PAIR: a read beside line 11 by files and kept stills alone, following own_picture_close.py
(addendum R), whose word 5 left UNKNOWN where the lit still's red band over the lips' line comes from. This read lays the same rule on a third
picture between the two: THE UNLIT DRAWN COLOUR = the head's own picture times the head file's POINT COLOUR (COLOR_0), no light, made as
shade_sum.py's own text makes it (texel to linear light, times the point colour laid over the triangle, the mean over the px's showing-skin
samples, back to sRGB of 255). No make, no draw, no build; it writes nothing; it rules nothing and HAS NO BAR.
Usage: point_colour_close.py rough|film   (one tier a run; rough first, as the size of film).
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ (addendum R's numbers WERE read before it, and its word 6 is why count B is here):
 the step, the pose, the still, the camera, the 170 columns x 488..657, the line's px y1 (least Lum of the lit still in y 440..510, upper at a tie),
   the skin rows (y1 - 84 .. y1 - 73 over, y1 + 67 .. y1 + 78 under), q = 100 (R - G) / (R + G + B): all as own_picture_close.py has them.
 COUNT A, addendum R's rule unchanged: the px going up from y1 - 1 whose q stays at or over (the skin's q over + 2.0) without a break (never past
   y1 - 72); under the line likewise from y1 + 1 against the skin under (never past y1 + 66).
 COUNT B, new here: the same count, but begun at the first px over the line's px (looked for from y1 - 1 up to y1 - 8) that has any showing-skin
   sample in the raster; if there is none in those 8 px the count is 0 and the column is told as "no start". Under the line likewise from y1 + 1 down
   to y1 + 8. The start px of a column is one and the same px for the three pictures. Never past y1 - 72 / y1 + 66.
 THREE PICTURES by both counts: the OWN PICTURE (must give addendum R's numbers again by count A: the tool's check on itself), the UNLIT DRAWN
   COLOUR, the LIT STILL.
 PRINTED: for each picture and count the band over and under (middle, least, greatest over the 170 columns; columns with 0; for count B the columns
   with no start), in close px and in the file's thousandths; the skin's q and the greatest q within 48 px, middle over the columns; q by row from
   each column's own line px, -84 to +78, the middle over the 170 columns (every row); and for the POINT COLOUR alone (the mean over the px's
   showing-skin samples, as numbers of 255) two rows of the same 163: its q, and the mean of its three numbers.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; D = "/tmp/vh/joinrest/L_C_%s" % tier; pose = D + "/restb.%s.json" % tier; still = D + "/vince_%s_close_rest.png" % tier; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; assert "tid[ya:yb + 1, xa:xb + 1][ok] = ti" in PRE
assert "def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)" in SRC and "def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0" in SRC
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
XA, XB, YA_, YB_ = 488, 657, 340, 600
def pictures():
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + CAM]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; S = ns["S"]; tid = ns["tid"]; T = ns["T"]; X = ns["X"]; Y = ns["Y"]; Z = ns["Z"]; kind = ns["kind"]; UV = ns["UV"]; img = ns["img"]; Hh = ns["Hh"]; Ww = ns["Ww"]; x0b = ns["x0b"]; y0b = ns["y0b"]; C = ns["C"][:, :3]; assert C.max() <= 1.0 + 1e-9 and C.min() >= 0
    r0 = YA_ * S - y0b; r1 = (YB_ + 1) * S - y0b; c0 = XA * S - x0b; c1 = (XB + 1) * S - x0b; assert r0 >= 0 and c0 >= 0 and r1 <= tid.shape[0] and c1 <= tid.shape[1], (r0, r1, c0, c1, tid.shape)
    sub = tid[r0:r1, c0:c1]; py, px = np.mgrid[r0:r1, c0:c1]; px = px + 0.5; py = py + 0.5; ok = sub >= 0; t = np.where(ok, sub, 0); show = ok & np.isin(kind[t], (1, 2)); t = np.where(show, t, 0); a = T[t, 0]; b = T[t, 1]; c = T[t, 2]
    assert max(int(a[show].max()), int(b[show].max()), int(c[show].max())) < len(C)
    den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); den = np.where(np.abs(den) < 1e-12, 1.0, den)
    la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    wa = la / Z[a]; wb = lb / Z[b]; wc = lc / Z[c]; ws = wa + wb + wc; ws = np.where(ws == 0, 1.0, ws); a = np.where(show, a, 0); b = np.where(show, b, 0); c = np.where(show, c, 0)
    uv = (wa[..., None] * UV[a] + wb[..., None] * UV[b] + wc[..., None] * UV[c]) / ws[..., None]
    tex = img[np.clip((uv[..., 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[..., 0] * Ww).astype(int), 0, Ww - 1)]; tex = np.where(show[..., None], tex, 0.0)
    pc = (wa[..., None] * C[a] + wb[..., None] * C[b] + wc[..., None] * C[c]) / ws[..., None]; pc = np.where(show[..., None], pc, 0.0); un = lin(tex) * pc; un = np.where(show[..., None], un, 0.0)
    h = (r1 - r0) // S; w = (c1 - c0) // S; cnt = show.reshape(h, S, w, S).sum((1, 3)); dv = np.maximum(cnt, 1)[..., None]; has = cnt[..., None] > 0
    def pxm(v): return np.where(has, v.reshape(h, S, w, S, 3).sum((1, 3)) / dv, 0.0)
    def full(v): F = np.zeros((720, 1280, 3)); F[YA_:YA_ + h, XA:XA + w] = v; return F
    N = np.zeros((720, 1280), int); N[YA_:YA_ + h, XA:XA + w] = cnt
    return full(pxm(tex)), full(np.where(has, enc(pxm(un)), 0.0)), full(pxm(pc) * 255.0), N, (Hh, Ww), ns["mmpx"]
def qof(A): S = A.sum(2); return np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1e-9), 0)
med = lambda v: float(np.median(v)) if len(v) else float("nan")
A = np.asarray(Image.open(still).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
O, U, P, N, tex, mm = pictures(); Y1 = [440 + int(np.argmin(L[440:511, x])) for x in range(XA, XB + 1)]
print("point_colour_close.py %s: %s, %d bytes | the still %s | the pose %s | the head's picture %d x %d texels | 1 close px is %.3f thousandths at the lips | the line's px y1 over the 170 columns: least %d, middle %.0f, greatest %d | px of x 488..657, y 356..588 mostly showing skin %d of %d, with no showing sample %d | raster and pictures %.1f s" % (tier, glb, os.path.getsize(glb), still, pose, tex[1], tex[0], mm, min(Y1), med(Y1), max(Y1), int((N[356:589, XA:XB + 1] >= 32).sum()), 233 * 170, int((N[356:589, XA:XB + 1] == 0).sum()), time.time() - t0))
SU = []; SD = []
for i, x in enumerate(range(XA, XB + 1)):
    y1 = Y1[i]; u = [k for k in range(1, 9) if N[y1 - k, x] > 0]; d = [k for k in range(1, 9) if N[y1 + k, x] > 0]; SU.append(u[0] if u else 0); SD.append(d[0] if d else 0)
SU = np.array(SU); SD = np.array(SD)
print("count B's start px over the line (px over y1; 0 = no start within 8): columns by start " + ", ".join("%d: %d" % (k, int((SU == k).sum())) for k in range(0, 9)) + " | under the line: " + ", ".join("%d: %d" % (k, int((SD == k).sum())) for k in range(0, 9)))
for name, Q in (("the head's OWN PICTURE", qof(O)), ("the UNLIT DRAWN COLOUR (own picture times point colour)", qof(U)), ("the LIT STILL", qof(A))):
    for cname in ("COUNT A (addendum R's rule)", "COUNT B (begun at the first px with a showing-skin sample)"):
        up = []; dn = []; sku = []; skl = []; pku = []; pkl = []
        for i, x in enumerate(range(XA, XB + 1)):
            y1 = Y1[i]; su = float(np.mean(Q[y1 - 84:y1 - 72, x])); sl = float(np.mean(Q[y1 + 67:y1 + 79, x])); fu = 1 if cname.startswith("COUNT A") else int(SU[i]); fd = 1 if cname.startswith("COUNT A") else int(SD[i]); h = 0; g = 0
            if fu:
                while fu + h <= 71 and Q[y1 - fu - h, x] >= su + 2.0: h += 1
            if fd:
                while fd + g <= 65 and Q[y1 + fd + g, x] >= sl + 2.0: g += 1
            up.append(h); dn.append(g); sku.append(su); skl.append(sl); pku.append(float(Q[y1 - 48:y1, x].max())); pkl.append(float(Q[y1 + 1:y1 + 49, x].max()))
        up = np.array(up); dn = np.array(dn)
        print("===== %s, %s, %s: THE RED BAND over the line: middle %.1f px (%.2f thousandths), least %d, greatest %d, columns with 0: %d of 170 | under the line: middle %.1f px (%.2f thousandths), least %d, greatest %d, columns with 0: %d | q, middle over the 170 columns: the skin over %.1f, the greatest within 48 px over %.1f, the skin under %.1f, the greatest within 48 px under %.1f" % (tier, name, cname, med(up), med(up) * mm, up.min(), up.max(), int((up == 0).sum()), med(dn), med(dn) * mm, dn.min(), dn.max(), int((dn == 0).sum()), med(sku), med(pku), med(skl), med(pkl)))
    print("   %s, %s: q by row from each column's own line px, -84 to +78, the middle over the 170 columns: " % (tier, name) + " ".join("%.1f" % med([Q[Y1[i] + k, XA + i] for i in range(170)]) for k in range(-84, 79)))
QP = qof(P); MP = P.mean(2)
print("   %s, the POINT COLOUR alone, its q by row, -84 to +78, the middle over the 170 columns: " % tier + " ".join("%.1f" % med([QP[Y1[i] + k, XA + i] for i in range(170)]) for k in range(-84, 79)))
print("   %s, the POINT COLOUR alone, the mean of its three numbers (of 255) by row, -84 to +78, the middle over the 170 columns: " % tier + " ".join("%.0f" % med([MP[Y1[i] + k, XA + i] for i in range(170)]) for k in range(-84, 79)))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
