"""black_skin_read.py -- Vince's head, ROUGH, the fifth make of the line's paint (CLOSED, NOT MET by name): a read on the lead's B6003 (2), which of
the make's black px stand on lip and which on skin, where addenda L, M and N said UNKNOWN for want of a mask. By files and kept stills alone: no make,
no draw, no build; it writes nothing; it rules nothing and HAS NO BAR. Usage: black_skin_read.py <step> [<step> ...] of C bare P10 P00 P20 B25 B00.
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ:
 BLACK: a px of a kept seat rest still whose Lum (Rec. 709 of its 8 bit values) is under 30 (reader x2's rule on sheet m520, STATED by x2).
 BLACK ONLY IN THE MAKE: black in the make's still and not black in the placed rough's still of the same step.
 THE HEAD'S OWN PICTURE at a step: the placed rough file in the tree (the make has its points, triangles and picture; it differs in point colours
   alone, STATED by line_paint5.record.json's f) is laid at the step's kept pose under the seat's camera by /tmp/vh/seam/shade_sum.py's own lines up
   to the end of its raster (8 x 8 samples a px). Each sample that lies on SHOWING skin (that tool's kinds 1 and 2: skin not behind the lips) takes
   the texel of the head file's base colour picture at its own place on its triangle (perspective-right, nearest texel, as that tool reads texels),
   with NO point colour and NO light. A px's own colour is the mean of its showing samples; a px with none has 0. A px is MOSTLY SHOWING SKIN when
   32 or more of its 64 samples are showing skin.
 THE MASK: the reader of record's rule (lips_rest_outline.py as upper_lip_red_row.py uses it: x0 624, yLo 363, yHi 369, the 28 columns x 624..651,
   the 28 rows), its lines copied from black_lip_read.py, with ONE change said here: the line's row and each column's line px come from the Lum of
   the PLACED rough's lit still of the same step, and the redness q comes from THE HEAD'S OWN PICTURE in place of the lit still. So it is NOT the
   reader of record; it is his rule laid on the head's own picture. In a column: LINE the line's px; UPPER LIP the px the rule counts upward;
   SKIN OVER the px of the 28 rows over the upper lip's top; where the rule reads no upper lip in a column, all px over the line's px are NO LIP
   READ (unknown, not skin). LOWER LIP, SKIN UNDER and NO LIP READ under the line likewise.
 PRINTED for each step: the rule's lip heights on the head's own picture (middle, least, greatest, columns with none); then for each class its px,
   of them black in the make, black only in the make, and not mostly showing skin; the same once more with the line's px taken from the MAKE's still.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time(); STEPS = sys.argv[1:]; assert STEPS and all(s in ("C", "bare", "P10", "P00", "P20", "B25", "B00") for s in STEPS)
glb = "public/assets/men/vince-head.rough.glb"; LP = "/tmp/vh/linepaint5"; JR = "/tmp/vh/joinrest"; X0, YLO, YHI = 624, 363, 369; CAM = "0,1.25,0.898,-0.859,1.23,0,70"
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("\nCq = json.load(open(")]; assert "tid[ya:yb + 1, xa:xb + 1][ok] = ti" in PRE
def made(s): return LP + ("/B_rough" if s == "bare" else "/J_%s_rough" % s) + "/vince_rough_seat_rest.png"
def placed(s): return ("/tmp/vh/normals/draw1_rough_placed" if s == "bare" else JR + "/L_%s_rough" % s) + "/vince_rough_seat_rest.png"
def pose(s): return "/tmp/vh/pw/restb.rough.json" if s == "bare" else JR + "/L_%s_rough/restb.rough.json" % s
def rd(p):
    A = np.asarray(Image.open(p).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3), (p, A.shape); return 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
def reader(L, Q):
    mid = list(range(X0 + 13, X0 + 24)); rows = list(range(YLO, YHI + 1)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 28):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; rec = {"x": x, "y1": y1}
        for side, sgn, skinrows in (("u", -1, range(ya, ya + 3)), ("l", 1, range(yb - 2, yb + 1))):
            skin = float(np.mean([Q[y, x] for y in skinrows])); ys = [y1 + sgn * k for k in range(2, 9) if ya <= y1 + sgn * k <= yb]
            peak = max(Q[y, x] for y in ys); thr = skin + (peak - skin) / 2; h = 0
            if peak - skin >= 2.0:
                h = 1; k = 2
                while ya <= y1 + sgn * k <= yb and Q[y1 + sgn * k, x] >= thr: h += 1; k += 1
            rec[side] = h; rec[side + "skin"] = skin; rec[side + "peak"] = peak
        out.append(rec)
    return row, ya, yb, out
def own_picture(s):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose(s), "t", "0,0,1279,719", "cam=" + CAM]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; S = ns["S"]; tid = ns["tid"]; T = ns["T"]; X = ns["X"]; Y = ns["Y"]; Z = ns["Z"]; kind = ns["kind"]; UV = ns["UV"]; img = ns["img"]; Hh = ns["Hh"]; Ww = ns["Ww"]; x0b = ns["x0b"]; y0b = ns["y0b"]
    xa, xb, ya_, yb_ = 606, 680, 345, 400; r0 = ya_ * S - y0b; r1 = (yb_ + 1) * S - y0b; c0 = xa * S - x0b; c1 = (xb + 1) * S - x0b; assert r0 >= 0 and c0 >= 0 and r1 <= tid.shape[0] and c1 <= tid.shape[1], (r0, r1, c0, c1, tid.shape)
    sub = tid[r0:r1, c0:c1]; py, px = np.mgrid[r0:r1, c0:c1]; px = px + 0.5; py = py + 0.5; ok = sub >= 0; t = np.where(ok, sub, 0); show = ok & np.isin(kind[t], (1, 2)); t = np.where(show, t, 0); a = T[t, 0]; b = T[t, 1]; c = T[t, 2]
    den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); den = np.where(np.abs(den) < 1e-12, 1.0, den)
    la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
    wa = la / Z[a]; wb = lb / Z[b]; wc = lc / Z[c]; ws = wa + wb + wc; ws = np.where(ws == 0, 1.0, ws); a = np.where(show, a, 0); b = np.where(show, b, 0); c = np.where(show, c, 0)
    uv = (wa[..., None] * UV[a] + wb[..., None] * UV[b] + wc[..., None] * UV[c]) / ws[..., None]
    tex = img[np.clip((uv[..., 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[..., 0] * Ww).astype(int), 0, Ww - 1)]; tex = np.where(show[..., None], tex, 0.0)
    h = (r1 - r0) // S; w = (c1 - c0) // S; cnt = show.reshape(h, S, w, S).sum((1, 3)); sm = tex.reshape(h, S, w, S, 3).sum((1, 3)); own = np.where(cnt[..., None] > 0, sm / np.maximum(cnt, 1)[..., None], 0.0)
    O = np.zeros((720, 1280, 3)); O[ya_:ya_ + h, xa:xa + w] = own; N = np.zeros((720, 1280), int); N[ya_:ya_ + h, xa:xa + w] = cnt; return O, N, (Hh, Ww), len(ns["h"]["T"])
med = lambda v: float(np.median(v)) if len(v) else float("nan")
def classes(row, ya, yb, cols, bM, only, N, title):
    K = ["UPPER LIP", "SKIN OVER", "NO LIP READ over", "LINE", "LOWER LIP", "SKIN UNDER", "NO LIP READ under"]; tot = {k: [0, 0, 0, 0] for k in K}
    for c in cols:
        x = c["x"]; y1 = c["y1"]
        for y in range(ya, yb + 1):
            if y == y1: k = "LINE"
            elif y < y1: k = "NO LIP READ over" if c["u"] == 0 else ("UPPER LIP" if y1 - y <= c["u"] else "SKIN OVER")
            else: k = "NO LIP READ under" if c["l"] == 0 else ("LOWER LIP" if y - y1 <= c["l"] else "SKIN UNDER")
            v = tot[k]; v[0] += 1; v[1] += int(bM[y, x]); v[2] += int(only[y, x]); v[3] += int(N[y, x] < 32)
    hu = np.array([c["u"] for c in cols]); hl = np.array([c["l"] for c in cols])
    print("   %s: the line's row y %d, the 28 rows y %d..%d | the rule on the head's own picture: upper lip px high: middle %.1f, least %d, greatest %d, columns with none %d; lower lip: middle %.1f, least %d, greatest %d, columns with none %d | q of the own picture, middle over the 28 columns: the skin over %.1f, the peak over %.1f, the skin under %.1f, the peak under %.1f" % (title, row, ya, yb, med(hu), hu.min(), hu.max(), int((hu == 0).sum()), med(hl), hl.min(), hl.max(), int((hl == 0).sum()), med([c["uskin"] for c in cols]), med([c["upeak"] for c in cols]), med([c["lskin"] for c in cols]), med([c["lpeak"] for c in cols])))
    for k in K: print("      %-18s px %3d | black in the make %3d | black only in the make %3d | not mostly showing skin %3d" % ((k,) + tuple(tot[k])))
    print("      all 784 px: black in the make %d, black only in the make %d" % (sum(v[1] for v in tot.values()), sum(v[2] for v in tot.values())))
print("black_skin_read.py: BLACK = Lum under 30; the fifth make's rough seat rest stills against the placed rough's; the mask by the reader's rule on the head's own picture; steps %s" % " ".join(STEPS))
for s in STEPS:
    ts = time.time(); LM = rd(made(s)); LPl = rd(placed(s)); bM = LM < 30; only = bM & ~(LPl < 30); O, N, tex, nT = own_picture(s); So = O.sum(2); Qo = np.where(So > 0, 100 * (O[:, :, 0] - O[:, :, 1]) / np.maximum(So, 1), 0)
    print("===== the %s rest, seat: the make %s | the placed %s | the pose %s | the head's picture %d x %d texels, %d triangles; in x 624..651, y 349..382 px mostly showing skin %d of %d, with no showing sample %d (%.1f s)" % ("join's " + s if s != "bare" else s, made(s), placed(s), pose(s), tex[1], tex[0], nT, int((N[349:383, 624:652] >= 32).sum()), 34 * 28, int((N[349:383, 624:652] == 0).sum()), time.time() - ts))
    row, ya, yb, cols = reader(LPl, Qo); classes(row, ya, yb, cols, bM, only, N, "the line's px from the PLACED still")
    row, ya, yb, cols = reader(LM, Qo); classes(row, ya, yb, cols, bM, only, N, "the line's px from the MAKE's still")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
