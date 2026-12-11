"""own_picture_close.py -- Vince's head, THE PLACED PAIR: a read beside line 11 by files and kept stills alone, following own_picture_read.py (addendum P,
part 2) at the CLOSE view, where 1 seat px is about 6 close px: how high over the lips' line does the HEAD'S OWN PICTURE (the head file's base colour,
no point colour, no light) stay redder than the skin over it. No make, no draw, no build; it writes nothing; it rules nothing and HAS NO BAR.
Usage: own_picture_close.py rough|film   (one tier a run; rough first, as the size of film).
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ:
 the step: the join's C rest; the pose /tmp/vh/joinrest/L_C_<tier>/restb.<tier>.json; the lit still beside it, vince_<tier>_close_rest.png; the camera
   the close one, 0,1.25,0.898,-0.827,1.26,0,13.3; the head's own picture made as black_skin_read.py's own_picture makes it (its lines copied here with
   the camera and the box as arguments; shade_sum.py's raster, 8 x 8 samples a px; showing-skin samples take their texel), over x 488..657, y 340..600.
 the close view's px as black_close_read.py has them: the 170 columns x 488..657; in each column the line's px y1 = the px of least Lum of the LIT still
   in rows y 440..510, the upper at a tie; the skin rows over are y1 - 84 .. y1 - 73, under y1 + 67 .. y1 + 78; q = 100 (R - G) / (R + G + B).
 THE RED BAND over the line in a column: the count of px going up from y1 - 1 whose q stays at or over (the skin's q over + 2.0) without a break
   (never past y1 - 72); under the line likewise going down from y1 + 1 against the skin's q under (never past y1 + 66). The 2.0 is the reader's own
   least step of a peak over the skin (lips_rest_outline.py). Counted on the own picture and, beside it, on the lit still.
 PRINTED: for each of the two pictures the band's height over and under (middle, least, greatest over the 170 columns; columns with 0), in close px
   and in the file's thousandths (by the px size the tool prints); the skin's q and the greatest q within 48 px, middle over the columns; and q by row
   from each column's own line px, -84 to +78, the middle over the 170 columns (every row, one line a picture).
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; D = "/tmp/vh/joinrest/L_C_%s" % tier; pose = D + "/restb.%s.json" % tier; still = D + "/vince_%s_close_rest.png" % tier; CAM = "0,1.25,0.898,-0.827,1.26,0,13.3"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; assert "tid[ya:yb + 1, xa:xb + 1][ok] = ti" in PRE
XA, XB, YA_, YB_ = 488, 657, 340, 600
def own_picture():
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + CAM]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; S = ns["S"]; tid = ns["tid"]; T = ns["T"]; X = ns["X"]; Y = ns["Y"]; Z = ns["Z"]; kind = ns["kind"]; UV = ns["UV"]; img = ns["img"]; Hh = ns["Hh"]; Ww = ns["Ww"]; x0b = ns["x0b"]; y0b = ns["y0b"]
    r0 = YA_ * S - y0b; r1 = (YB_ + 1) * S - y0b; c0 = XA * S - x0b; c1 = (XB + 1) * S - x0b; assert r0 >= 0 and c0 >= 0 and r1 <= tid.shape[0] and c1 <= tid.shape[1], (r0, r1, c0, c1, tid.shape)
    sub = tid[r0:r1, c0:c1]; py, px = np.mgrid[r0:r1, c0:c1]; px = px + 0.5; py = py + 0.5; ok = sub >= 0; t = np.where(ok, sub, 0); show = ok & np.isin(kind[t], (1, 2)); t = np.where(show, t, 0); a = T[t, 0]; b = T[t, 1]; c = T[t, 2]
    den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); den = np.where(np.abs(den) < 1e-12, 1.0, den)
    la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    wa = la / Z[a]; wb = lb / Z[b]; wc = lc / Z[c]; ws = wa + wb + wc; ws = np.where(ws == 0, 1.0, ws); a = np.where(show, a, 0); b = np.where(show, b, 0); c = np.where(show, c, 0)
    uv = (wa[..., None] * UV[a] + wb[..., None] * UV[b] + wc[..., None] * UV[c]) / ws[..., None]
    tex = img[np.clip((uv[..., 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[..., 0] * Ww).astype(int), 0, Ww - 1)]; tex = np.where(show[..., None], tex, 0.0)
    h = (r1 - r0) // S; w = (c1 - c0) // S; cnt = show.reshape(h, S, w, S).sum((1, 3)); sm = tex.reshape(h, S, w, S, 3).sum((1, 3)); own = np.where(cnt[..., None] > 0, sm / np.maximum(cnt, 1)[..., None], 0.0)
    O = np.zeros((720, 1280, 3)); O[YA_:YA_ + h, XA:XA + w] = own; N = np.zeros((720, 1280), int); N[YA_:YA_ + h, XA:XA + w] = cnt; return O, N, (Hh, Ww), ns["mmpx"]
def qof(A): S = A.sum(2); return np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0)
med = lambda v: float(np.median(v)) if len(v) else float("nan")
A = np.asarray(Image.open(still).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
O, N, tex, mm = own_picture(); Y1 = [440 + int(np.argmin(L[440:511, x])) for x in range(XA, XB + 1)]
print("own_picture_close.py %s: %s, %d bytes | the still %s | the pose %s | the head's picture %d x %d texels | 1 close px is %.3f thousandths at the lips | the line's px y1 over the 170 columns: least %d, middle %.0f, greatest %d | px of x 488..657, y 356..588 mostly showing skin %d of %d, with no showing sample %d | raster and picture %.1f s" % (tier, glb, os.path.getsize(glb), still, pose, tex[1], tex[0], mm, min(Y1), med(Y1), max(Y1), int((N[356:589, XA:XB + 1] >= 32).sum()), 233 * 170, int((N[356:589, XA:XB + 1] == 0).sum()), time.time() - t0))
for name, Q in (("the head's OWN PICTURE", qof(O)), ("the LIT STILL", qof(A))):
    up = []; dn = []; sku = []; skl = []; pku = []; pkl = []
    for i, x in enumerate(range(XA, XB + 1)):
        y1 = Y1[i]; su = float(np.mean(Q[y1 - 84:y1 - 72, x])); sl = float(np.mean(Q[y1 + 67:y1 + 79, x])); h = 0
        while h < 71 and Q[y1 - 1 - h, x] >= su + 2.0: h += 1
        g = 0
        while g < 65 and Q[y1 + 1 + g, x] >= sl + 2.0: g += 1
        up.append(h); dn.append(g); sku.append(su); skl.append(sl); pku.append(float(Q[y1 - 48:y1, x].max())); pkl.append(float(Q[y1 + 1:y1 + 49, x].max()))
    up = np.array(up); dn = np.array(dn)
    print("===== %s, %s: THE RED BAND over the line: middle %.1f px (%.2f thousandths), least %d, greatest %d, columns with 0: %d of 170 | under the line: middle %.1f px (%.2f thousandths), least %d, greatest %d, columns with 0: %d | q, middle over the 170 columns: the skin over %.1f, the greatest within 48 px over %.1f, the skin under %.1f, the greatest within 48 px under %.1f" % (tier, name, med(up), med(up) * mm, up.min(), up.max(), int((up == 0).sum()), med(dn), med(dn) * mm, dn.min(), dn.max(), int((dn == 0).sum()), med(sku), med(pku), med(skl), med(pkl)))
    print("   q by row from each column's own line px, -84 to +78, the middle over the 170 columns: " + " ".join("%.1f" % med([Q[Y1[i] + k, XA + i] for i in range(170)]) for k in range(-84, 79)))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
