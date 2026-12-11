"""band_dark_read.py -- the read of band_dark_words.txt (pushed before this tool existed): the red band over the lips' line on the kept lit still,
set beside three made pictures (the model's px; the px's own paint under the column's skin light; the column's skin paint under the px's own
light), each run forward through the page's curve and colour step as the files write them. A read by files and kept stills alone; it writes
nothing; it rules nothing, moves no bar, calls no row met. Usage: band_dark_read.py close|seat rough|film (one view and one tier a run). No line
is cut."""
import sys
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "XL, okc = uncurve(np.clip(C1, 0.0, 1.0))" in PREP and "SECOND FORM" in S0 and "def forward(x, use_curve, use_gain):" in PREP
assert "while h < LIM_UP and Q[y1 - 1 - h, x] >= su + 2.0: h += 1" in S0 and "su = float(np.mean(Q[y1 - SK_UP[0]:y1 - SK_UP[1], x]))" in S0      # part (b)'s rule for the band over the line, as that tool writes it
LT = open("/tmp/vh/tip/src/world/lights.ts").read(); assert LT.count("grade: [0.38, 0.84, 1.11],") >= 1
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines (it prints its head line and its (a) line again)
np = g["np"]; view = g["view"]; tier = g["tier"]; A = g["A"]; U = g["U"]; Y1 = g["Y1"]; XA = g["XA"]; YA_ = g["YA_"]; NC = g["NC"]; XL = g["XL"]; whole = g["whole"]; qof = g["qof"]; un_srgb = g["un_srgb"]; forward = g["forward"]; SK_UP = g["SK_UP"]; LIM_UP = g["LIM_UP"]; med = g["med"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
LAMP = un_srgb(np.array([0xff, 0xe6, 0xc2], float) / 255.0); GR = np.array([0.38, 0.84, 1.11]); LW = np.array([0.2126, 0.7152, 0.0722]); T = LAMP * GR; Q = qof(A)
N0 = SK_UP[0]; NS = SK_UP[0] - SK_UP[1]; rows = np.arange(-N0, 0); yy = np.array(Y1)[:, None] + rows[None, :]; ii = np.arange(NC)[:, None] + 0 * rows[None, :]
X = XL[yy, ii]; a = un_srgb(U[yy - YA_, ii] / 255.0); ok = whole[yy, ii] & (a > 1e-4).all(-1) & (X > 0).all(-1)
print("band_dark_read.py %s %s | lamp x grade (linear): %.4f, %.4f, %.4f | columns %d | rows over the line %d to -1; the skin rows %d to %d | px %d, read whole %d" % (view, tier, T[0], T[1], T[2], NC, -N0, -N0, -N0 + NS - 1, ok.size, int(ok.sum())))
if not ok.all(): print("px not read whole: %d; the tool stops here and gives no number" % int((~ok).sum())); sys.exit(3)
P = a * T; LP = P @ LW; k = (X @ LW) / LP; ks = k[:, :NS].mean(1); a_s = a[:, :NS].mean(1); Ps = a_s * T; LPs = Ps @ LW
PIC = (("BOTH", forward(k[..., None] * P, True, True)), ("PAINT", forward(ks[:, None, None] * P, True, True)), ("LIGHT", forward(k[..., None] * Ps[:, None, :], True, True)))
def band(Qm):
    out = []
    for i in range(NC):
        su = float(np.mean(Qm[i, :NS])); h = 0
        while h < LIM_UP and Qm[i, N0 - 1 - h] >= su + 2.0: h += 1
        out.append(h)
    return np.array(out)
QL = Q[yy, XA + ii]; hh = band(QL); H = med(hh); HM = {}; QM = {}
print("(1) THE BAND by the rule, %s %s: on the LIT STILL as this tool counts it: middle %.1f px, least %d, greatest %d, columns with 0: %d of %d | the skin q, middle over the columns %.1f" % (view, tier, H, hh.min(), hh.max(), int((hh == 0).sum()), NC, med(QL[:, :NS].mean(1))))
for name, F in PIC:
    Qm = qof(F); QM[name] = Qm; h = band(Qm); HM[name] = med(h)
    print("    on %-5s: middle %.1f px, least %d, greatest %d, columns with 0: %d of %d | the skin q, middle over the columns %.1f | q of the px next over the line, middle %.1f" % (name, med(h), h.min(), h.max(), int((h == 0).sum()), NC, med(Qm[:, :NS].mean(1)), med(Qm[:, N0 - 1])))
kr = k / ks[:, None]; pr = LP / LPs[:, None]; inb = (-rows[None, :] <= hh[:, None]); outb = ~inb
print("(2) TWO GROUPS OF PX by the lit still's band, %s %s: group | px | k / k_s middle | paint's Lum against the column's skin, middle | q middle: lit still, BOTH, PAINT, LIGHT" % (view, tier))
for name, m in (("IN THE BAND", inb), ("OVER THE BAND", outb)):
    if not m.any(): print("    %s: 0 px" % name); continue
    print("    %s | %d | %.3f | %.3f | %.1f, %.1f, %.1f, %.1f" % (name, int(m.sum()), med(kr[m]), med(pr[m]), med(QL[m]), med(QM["BOTH"][m]), med(QM["PAINT"][m]), med(QM["LIGHT"][m])))
print("(3) BY ROW from the line, %s %s: row | k / k_s middle over the columns | the paint's Lum against the column's skin, middle" % (view, tier))
for j in range(N0):
    if view == "close" and rows[j] < -30: continue
    print("    row %4d | %.3f | %.3f" % (rows[j], med(kr[:, j]), med(pr[:, j])))
if view == "close":
    b = HM["BOTH"]; p = HM["PAINT"]; l = HM["LIGHT"]
    if abs(b - H) > 1.0: d = "D0: the model does not give the band back (BOTH %.1f px against %.1f px); D1 to D4 are not read: UNKNOWN" % (b, H)
    elif p <= 1.0 and l >= H / 2: d = "D1: THE LIGHT'S FALL TOWARD THE LINE, THROUGH THE PAGE'S CURVE, CAN BE WRITTEN AS GIVING THE BAND; the paint's own darkness and colour alone do not"
    elif l <= 1.0 and p >= H / 2: d = "D2: THE PAINT'S OWN DARKNESS AND COLOUR, THROUGH THE CURVE, CAN BE WRITTEN AS GIVING THE BAND; the light's fall alone does not"
    elif p >= H / 2 and l >= H / 2: d = "D3: EITHER ALONE gives a band of half or more"
    elif p <= 1.0 and l <= 1.0: d = "D4: ONLY THE TWO TOGETHER give it"
    else: d = "BETWEEN: UNKNOWN"
    print("D %s %s: H %.1f px (half %.2f) | BOTH %.1f px | PAINT (the light held even) %.1f px | LIGHT (the paint held even) %.1f px | %s" % (view, tier, H, H / 2, b, p, l, d))
else: print("D %s %s: not read at the seat view (the lit band's middle is %.1f px)" % (view, tier, H))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
