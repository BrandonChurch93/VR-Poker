"""under_rise_read.py -- the read of under_rise_words.txt (pushed before this tool existed): on the rows UNDER the lips' line of the kept lit
still, the band by the row's own rule and the rise of q by row, on the lit still and on three made pictures (the model's px; the px's own paint
under the column's skin light; the column's skin paint under the px's own light), each run forward through the page's curve and colour step as
the files write them. A read by files and kept stills alone; it writes nothing; it rules nothing, moves no bar, calls no row met. Usage:
under_rise_read.py close|seat rough|film (one view and one tier a run). No line is cut."""
import sys
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "XL, okc = uncurve(np.clip(C1, 0.0, 1.0))" in PREP and "SECOND FORM" in S0 and "def forward(x, use_curve, use_gain):" in PREP
assert "while g < LIM_DN and Q[y1 + 1 + g, x] >= sl + 2.0: g += 1" in S0 and "sl = float(np.mean(Q[y1 + SK_DN[0]:y1 + SK_DN[1], x]))" in S0      # part (b)'s rule for the band under the line, as that tool writes it
LT = open("/tmp/vh/tip/src/world/lights.ts").read(); assert LT.count("grade: [0.38, 0.84, 1.11],") >= 1
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines (it prints its head line and its (a) line again)
np = g["np"]; view = g["view"]; tier = g["tier"]; A = g["A"]; U = g["U"]; Y1 = g["Y1"]; XA = g["XA"]; YA_ = g["YA_"]; NC = g["NC"]; XL = g["XL"]; whole = g["whole"]; qof = g["qof"]; un_srgb = g["un_srgb"]; forward = g["forward"]; SK_DN = g["SK_DN"]; LIM_DN = g["LIM_DN"]; med = g["med"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
LAMP = un_srgb(np.array([0xff, 0xe6, 0xc2], float) / 255.0); GR = np.array([0.38, 0.84, 1.11]); LW = np.array([0.2126, 0.7152, 0.0722]); T = LAMP * GR; Q = qof(A)
rows = np.arange(1, SK_DN[1]); N = len(rows); SK = slice(SK_DN[0] - 1, SK_DN[1] - 1); yy = np.array(Y1)[:, None] + rows[None, :]; ii = np.arange(NC)[:, None] + 0 * rows[None, :]
X = XL[yy, ii]; a = un_srgb(U[yy - YA_, ii] / 255.0); ok = whole[yy, ii] & (a > 1e-4).all(-1) & (X > 0).all(-1)
print("under_rise_read.py %s %s | lamp x grade (linear): %.4f, %.4f, %.4f | columns %d | rows under the line 1 to %d; the skin rows %d to %d | the rule's reach %d px | px %d, read whole %d" % (view, tier, T[0], T[1], T[2], NC, rows[-1], rows[SK][0], rows[SK][-1], LIM_DN, ok.size, int(ok.sum())))
if not ok.all(): print("px not read whole: %d; the tool stops here and gives no number" % int((~ok).sum())); sys.exit(3)
P = a * T; LP = P @ LW; k = (X @ LW) / LP; ks = k[:, SK].mean(1); a_s = a[:, SK].mean(1); Ps = a_s * T; LPs = Ps @ LW
PIC = (("BOTH", forward(k[..., None] * P, True, True)), ("PAINT", forward(ks[:, None, None] * P, True, True)), ("LIGHT", forward(k[..., None] * Ps[:, None, :], True, True)))
def band(Qm):
    out = []
    for i in range(NC):
        sl = float(np.mean(Qm[i, SK])); h = 0
        while h < LIM_DN and Qm[i, h] >= sl + 2.0: h += 1
        out.append(h)
    return np.array(out)
QM = {"LIT": Q[yy, XA + ii]}
for name, F in PIC: QM[name] = qof(F)
HM = {}
print("(1) THE BAND UNDER THE LINE by the rule, %s %s: picture | height by column: middle, least, greatest, columns with 0 | the skin q under the line, middle over the columns" % (view, tier))
for name in ("LIT", "BOTH", "PAINT", "LIGHT"):
    h = band(QM[name]); HM[name] = med(h)
    print("    on %-5s | middle %.1f px, least %d, greatest %d, columns with 0: %d of %d | %.1f" % (name, med(h), h.min(), h.max(), int((h == 0).sum()), NC, med(QM[name][:, SK].mean(1))))
kr = k / ks[:, None]; pr = LP / LPs[:, None]; RISE = {n: QM[n] - QM[n][:, SK].mean(1)[:, None] for n in QM}
print("(2) BY ROW from the line, %s %s: row | k / k_s middle over the columns | the paint's Lum against the column's skin, middle | the rise of q over the column's skin q, middle: lit still | BOTH | PAINT | LIGHT" % (view, tier))
for j in range(N):
    if view == "close" and rows[j] > 40: continue
    print("    row %4d | %.3f | %.3f | %5.1f | %5.1f | %5.1f | %5.1f" % (rows[j], med(kr[:, j]), med(pr[:, j]), med(RISE["LIT"][:, j]), med(RISE["BOTH"][:, j]), med(RISE["PAINT"][:, j]), med(RISE["LIGHT"][:, j])))
if view == "close":
    H = HM["LIT"]; b = HM["BOTH"]; p = HM["PAINT"]; l = HM["LIGHT"]
    if abs(b - H) > 1.0: u = "U0: the model does not give the lower band back (BOTH %.1f px against %.1f px); U1 to U3 are not read: UNKNOWN" % (b, H)
    elif p >= 20.0 and b <= p / 2: u = "U1: THE LIGHT UNDER THE LINE, THROUGH THE PAGE'S CURVE, CAN BE WRITTEN AS NARROWING THE LOWER BAND from what the paint alone would show under an even light"
    elif abs(p - b) <= 1.0: u = "U2: the light does NOT narrow it; an even light gives the same band"
    else: u = "U3: BETWEEN: UNKNOWN"
    print("U %s %s: the lit still %.1f px | BOTH %.1f px | PAINT (the light held even) %.1f px | LIGHT (the paint held even) %.1f px | %s" % (view, tier, H, b, p, l, u))
else: print("U %s %s: not read at the seat view" % (view, tier))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
