"""before_curve_read.py -- the read named in Report 284. SECOND FORM: (3) added (the words' second form says why and when); no other sum changed. THIRD FORM: (4) added (the words' third form says why and when); no other sum changed. ITS WORDS ARE before_curve_words.txt, pushed before this tool existed: what it takes in, what
it gives out, and what would count as explaining (F1, F2). A read by files and kept stills alone; it writes nothing; it rules nothing, moves no bar,
calls no row met. Usage: before_curve_read.py close|seat rough|film   (one view and one tier a run). No line is cut."""
import sys
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "XL, okc = uncurve(np.clip(C1, 0.0, 1.0))" in PREP and "SECOND FORM" in S0
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines: the steps, the still, the unlit colour, the sets' rows, the px taken back (it prints its head line and its (a) line again)
np = g["np"]; view = g["view"]; tier = g["tier"]; A = g["A"]; U = g["U"]; KC = g["KC"]; Y1 = g["Y1"]; XA = g["XA"]; YA_ = g["YA_"]; NC = g["NC"]; XL = g["XL"]; whole = g["whole"]; lum = g["lum"]; qof = g["qof"]; un_srgb = g["un_srgb"]; RO = g["RO"]; RU = g["RU"]; BEH = g["BEH"]; med = g["med"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]; L = g["L"]
LAMP = un_srgb(np.array([0xff, 0xe6, 0xc2], float) / 255.0); WHITE = np.array([1.0, 1.0, 1.0]); LW = np.array([0.2126, 0.7152, 0.0722])
print("before_curve_read.py %s %s | white: G/R 1.000, B/R 1.000 | the lamp's #ffe6c2 made linear: %.4f %.4f %.4f; its G/R %.3f, B/R %.3f" % (view, tier, LAMP[0], LAMP[1], LAMP[2], LAMP[1] / LAMP[0], LAMP[2] / LAMP[0]))
def fit2(X, a, W):
    b = a * W; w = np.broadcast_to(W, X.shape); bb = (b * b).sum(1); bw = (b * w).sum(1); ww = (w * w).sum(1); bx = (b * X).sum(1); wx = (w * X).sum(1); det = bb * ww - bw * bw; det = np.where(np.abs(det) < 1e-18, 1e-18, det)
    k = (bx * ww - wx * bw) / det; s = (wx * bb - bx * bw) / det; r = X - k[:, None] * b - s[:, None] * w; LX = np.maximum(X @ LW, 1e-9); return k, s, s * (W @ LW) / LX, np.sqrt((r * r).mean(1)) / LX
SETS = (("OVER", RO, lambda y, i: KC[1, y - YA_, i] == 64), ("UNDER", RU, lambda y, i: KC[1, y - YA_, i] == 64), ("BEHIND", BEH, lambda y, i: KC[3, y - YA_, i] >= 33))
FV = {}; F3 = {}; F4 = {}
for sname, rows, test in SETS:
    R = [(Y1[i] + k, i) for i in range(NC) for k in rows if test(Y1[i] + k, i)]
    if not R: print("===== %s %s, set %s: 0 px" % (view, tier, sname)); continue
    ys = np.array([r[0] for r in R]); xs = np.array([r[1] for r in R]); X = XL[ys, xs]; a = un_srgb(U[ys - YA_, xs] / 255.0); ok = whole[ys, xs] & (a > 1e-4).all(1) & (X > 0).all(1); Ll = L[ys, XA + xs]
    X = X[ok]; a = a[ok]; Ll = Ll[ok]; rt = X / a; gr = rt[:, 1] / rt[:, 0]; br = rt[:, 2] / rt[:, 0]; FW = fit2(X, a, WHITE); FL = fit2(X, a, LAMP)
    def line(m): return "the ratio X / a: R %.3f, G %.3f, B %.3f; its G/R %.3f, B/R %.3f | the fit with a white light: k %.3f, s %.4f, s's share of X's Lum %.3f, the leftover's share %.4f | the fit with the lamp's colour: k %.3f, s %.4f, s's share of X's Lum %.3f, the leftover's share %.4f" % (med(rt[m, 0]), med(rt[m, 1]), med(rt[m, 2]), med(gr[m]), med(br[m]), med(FW[0][m]), med(FW[1][m]), med(FW[2][m]), med(FW[3][m]), med(FL[0][m]), med(FL[1][m]), med(FL[2][m]), med(FL[3][m]))
    print("===== %s %s, set %s: %d px, of them read %d (left out: a px not taken back whole, or with a channel of a or of X at nothing) | all its px: %s" % (view, tier, sname, len(R), int(ok.sum()), line(np.ones(len(X), bool))))
    xg = X[:, 1] / X[:, 0]; xb = X[:, 2] / X[:, 0]; ag = a[:, 1] / a[:, 0]; ab = a[:, 2] / a[:, 0]          # (3), second form
    Pp = g["ns"]["P"][ys - YA_, xs][ok]; okp = (Pp >= 1.0).all(1); tt = a[okp] / (Pp[okp] / 255.0); rt4 = X[okp] / tt; g4 = rt4[:, 1] / rt4[:, 0]; b4 = rt4[:, 2] / rt4[:, 0]; Ll4 = Ll[okp]          # (4), third form
    print("      (4) set %s, all its px: left out for a channel of P under 1 of 255: %d | P, the px's mean of COLOR_0, the middle: R %.1f, G %.1f, B %.1f of 255 | the texel alone made linear t, the middle: R %.4f, G %.4f, B %.4f; its G/R %.3f, B/R %.3f | X / t, the middle: R %.3f, G %.3f, B %.3f; its G/R %.3f, B/R %.3f" % (sname, int((~okp).sum()), med(Pp[okp][:, 0]), med(Pp[okp][:, 1]), med(Pp[okp][:, 2]), med(tt[:, 0]), med(tt[:, 1]), med(tt[:, 2]), med(tt[:, 1] / tt[:, 0]), med(tt[:, 2] / tt[:, 0]), med(rt4[:, 0]), med(rt4[:, 1]), med(rt4[:, 2]), med(g4), med(b4)))
    print("      (3) set %s, all its px: the unlit colour made linear a, the middle: R %.4f, G %.4f, B %.4f; its G/R %.3f, B/R %.3f | X, the middle: R %.4f, G %.4f, B %.4f; X's own G/R %.3f, B/R %.3f" % (sname, med(a[:, 0]), med(a[:, 1]), med(a[:, 2]), med(ag), med(ab), med(X[:, 0]), med(X[:, 1]), med(X[:, 2]), med(xg), med(xb)))
    for b0 in range(0, 256, 10):
        m = (Ll >= b0) & (Ll < b0 + 10)
        if not m.any(): continue
        print("   lit Lum %3d..%3d: %5d px | %s" % (b0, min(b0 + 9, 255), int(m.sum()), line(m)))
        print("      (3) the same step: X's own G/R %.3f, B/R %.3f | a's G/R %.3f, B/R %.3f" % (med(xg[m]), med(xb[m]), med(ag[m]), med(ab[m])))
        if sname == "OVER" and m.sum() >= 20: F3[b0] = (med(xg[m]), med(xb[m]), med(ag[m]), med(ab[m]))
        m4 = (Ll4 >= b0) & (Ll4 < b0 + 10)
        if m4.any(): print("      (4) the same step: %d px | X / t: its G/R %.3f, B/R %.3f | P, the middle: R %.1f, G %.1f, B %.1f" % (int(m4.sum()), med(g4[m4]), med(b4[m4]), med(Pp[okp][m4][:, 0]), med(Pp[okp][m4][:, 1]), med(Pp[okp][m4][:, 2])))
        if sname == "OVER" and m4.sum() >= 20: F4[b0] = (med(g4[m4]), med(b4[m4]))
        if sname == "OVER" and m.sum() >= 20: FV[b0] = (med(gr[m]), med(br[m]), med(FW[3][m]), med(FL[3][m]), med(FW[2][m]), med(FL[2][m]))
# ---- F1 and F2, by the words pushed before this tool
if FV:
    lg, lb = LAMP[1] / LAMP[0], LAMP[2] / LAMP[0]; ks = sorted(FV); f1w = all(abs(FV[k][0] - 1) <= 0.05 and abs(FV[k][1] - 1) <= 0.05 for k in ks); f1l = all(abs(FV[k][0] - lg) <= 0.05 and abs(FV[k][1] - lb) <= 0.05 for k in ks)
    print("F1 %s %s, set OVER, %d steps of 20 px or more: the ratio's G/R from %.3f to %.3f, its B/R from %.3f to %.3f (least and greatest of the steps' middles) | within 0.05 of white's in every step: %s | within 0.05 of the lamp's in every step: %s" % (view, tier, len(ks), min(FV[k][0] for k in ks), max(FV[k][0] for k in ks), min(FV[k][1] for k in ks), max(FV[k][1] for k in ks), "YES" if f1w else "NO", "YES" if f1l else "NO"))
    if f1w or f1l: print("F2 %s %s: not read, F1 holds" % (view, tier))
    else:
        f2w = all(FV[k][2] < 0.02 for k in ks); f2l = all(FV[k][3] < 0.02 for k in ks)
        print("F2 %s %s: the leftover's share of X's Lum, greatest of the steps' middles: white %.4f, the lamp's colour %.4f | under 0.02 in every step: white %s, the lamp's colour %s | s's share of X's Lum, least and greatest of the steps' middles: white %.3f to %.3f, the lamp's colour %.3f to %.3f | by the words: %s" % (view, tier, max(FV[k][2] for k in ks), max(FV[k][3] for k in ks), "YES" if f2w else "NO", "YES" if f2l else "NO", min(FV[k][4] for k in ks), max(FV[k][4] for k in ks), min(FV[k][5] for k in ks), max(FV[k][5] for k in ks), ("the px READS AS ITS UNLIT COLOUR TIMES A LIGHT PLUS A PART OF THE LIGHT'S OWN COLOUR (" + " and ".join(n for n, f in (("white", f2w), ("the lamp's colour", f2l)) if f) + "); what that part is in the page: UNKNOWN") if (f2w or f2l) else "NEITHER: UNKNOWN"))
else: print("F1 %s %s: no step of 20 px or more in set OVER: UNKNOWN" % (view, tier))
if F3: k3 = sorted(F3); print("(3) %s %s, set OVER, %d steps of 20 px or more, least and greatest of the steps' middles: X's own G/R %.3f to %.3f, B/R %.3f to %.3f | a's G/R %.3f to %.3f, B/R %.3f to %.3f | the lamp's G/R %.3f, B/R %.3f; white's 1.000, 1.000" % (view, tier, len(k3), min(F3[k][0] for k in k3), max(F3[k][0] for k in k3), min(F3[k][1] for k in k3), max(F3[k][1] for k in k3), min(F3[k][2] for k in k3), max(F3[k][2] for k in k3), min(F3[k][3] for k in k3), max(F3[k][3] for k in k3), LAMP[1] / LAMP[0], LAMP[2] / LAMP[0]))
if F4: k4 = sorted(F4); lg = LAMP[1] / LAMP[0]; lb = LAMP[2] / LAMP[0]; print("(4) %s %s, set OVER, %d steps of 20 px or more, least and greatest of the steps' middles: X / t's G/R %.3f to %.3f, B/R %.3f to %.3f | the lamp's G/R %.3f, B/R %.3f | both within 0.05 of the lamp's in every step: %s" % (view, tier, len(k4), min(F4[k][0] for k in k4), max(F4[k][0] for k in k4), min(F4[k][1] for k in k4), max(F4[k][1] for k in k4), lg, lb, "YES" if all(abs(F4[k][0] - lg) <= 0.05 and abs(F4[k][1] - lb) <= 0.05 for k in k4) else "NO"))
print("ended; %.1f s; peak memory %d MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
