"""grade_share_read.py -- the read of grade_share_words.txt (pushed before this tool existed): the share m of the page's skin grade that each px
of the kept lit still shows, by row from the lips' line, the mask's first parts run on the unlit colour, and the red band's own px. A read by files
and kept stills alone; it writes nothing; it rules nothing, moves no bar, calls no row met. Usage: grade_share_read.py close|seat rough|film
(one view and one tier a run). No line is cut."""
import sys
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/u1/page_steps_read.py"; S0 = open(SRCP).read(); PREP = S0[S0.index("import sys, os, json"):S0.index("\n# ---- (b) the row's own count")]; assert "XL, okc = uncurve(np.clip(C1, 0.0, 1.0))" in PREP and "SECOND FORM" in S0
assert "while h < LIM_UP and Q[y1 - 1 - h, x] >= su + 2.0: h += 1" in S0 and "su = float(np.mean(Q[y1 - SK_UP[0]:y1 - SK_UP[1], x]))" in S0      # part (b)'s rule for the band over the line, as that tool writes it
LT = open("/tmp/vh/tip/src/world/lights.ts").read()
for s in ("grade: [0.38, 0.84, 1.11],", "float sgOrigMask = smoothstep(0.14, 0.26, sgL) * smoothstep(0.03, 0.09, diffuseColor.r - diffuseColor.b);", "float sgCreaseMask = smoothstep(0.004, 0.014, sgL) * smoothstep(0.04, 0.14, (diffuseColor.r - diffuseColor.b) / max(diffuseColor.r, 0.001));", "float sgMask = max(sgOrigMask, sgCreaseMask) * (1.0 - sgMouthKeep);", "float sgL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));"): assert LT.count(s) >= 1, s
g = {"__name__": "psr"}; exec(PREP, g)          # page_steps_read.py's own lines (it prints its head line and its (a) line again)
np = g["np"]; view = g["view"]; tier = g["tier"]; A = g["A"]; U = g["U"]; KC = g["KC"]; Y1 = g["Y1"]; XA = g["XA"]; XB = g["XB"]; YA_ = g["YA_"]; NC = g["NC"]; XL = g["XL"]; whole = g["whole"]; qof = g["qof"]; un_srgb = g["un_srgb"]; RO = g["RO"]; ROWS = g["ROWS"]; SK_UP = g["SK_UP"]; LIM_UP = g["LIM_UP"]; med = g["med"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
LAMP = un_srgb(np.array([0xff, 0xe6, 0xc2], float) / 255.0); LG = LAMP[1] / LAMP[0]; LB = LAMP[2] / LAMP[0]; GR = np.array([0.38, 0.84, 1.11]); LW = np.array([0.2126, 0.7152, 0.0722]); Q = qof(A)
def sm(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0); return t * t * (3.0 - 2.0 * t)
print("grade_share_read.py %s %s | the lamp's G/R %.4f, B/R %.4f | grade %s | whole grade under the lamp: G/R %.3f, B/R %.3f | none: G/R %.3f, B/R %.3f" % (view, tier, LG, LB, GR.tolist(), LG * GR[1] / GR[0], LB * GR[2] / GR[0], LG, LB))
# ---- every px of the columns' rows: m_g, m_b, O, M
ii = np.repeat(np.arange(NC), len(ROWS)); kk = np.tile(np.array(list(ROWS)), NC); yy = np.array(Y1)[ii] + kk
X = XL[yy, ii]; a = un_srgb(U[yy - YA_, ii] / 255.0); ok = whole[yy, ii] & (a > 1e-4).all(1) & (X > 0).all(1)
with np.errstate(divide="ignore", invalid="ignore"):
    rt = X / a; r = rt[:, 1] / rt[:, 0]; s = rt[:, 2] / rt[:, 0]
    mg = (r - LG) / ((1 - GR[0]) * r - (1 - GR[1]) * LG); mb = (s - LB) / ((1 - GR[0]) * s + (GR[2] - 1) * LB)
Y = a @ LW; O = sm(0.14, 0.26, Y) * sm(0.03, 0.09, a[:, 0] - a[:, 2]); C = sm(0.004, 0.014, Y) * sm(0.04, 0.14, (a[:, 0] - a[:, 2]) / np.maximum(a[:, 0], 0.001)); M = np.maximum(O, C); ql = Q[yy, XA + ii]
t1 = np.array([[0.02, 0.01, 0.005]]); assert abs(float(sm(0.14, 0.26, np.array([0.20]))[0]) - 0.5) < 1e-12        # smoothstep's middle
print("px of the columns' rows: %d | read (taken back whole, no channel of a or of X at nothing): %d | over all read px: the middle of m_g %.3f, of m_b %.3f, of O %.3f, of M %.3f | px with m_g under 0.90: %d; under 0.50: %d; over 1.10: %d" % (len(ii), int(ok.sum()), med(mg[ok]), med(mb[ok]), med(O[ok]), med(M[ok]), int((mg[ok] < 0.90).sum()), int((mg[ok] < 0.50).sum()), int((mg[ok] > 1.10).sum())))
print("(1) and (2) BY ROW from each column's own line px, %s %s (%d columns): row | px read | m_g middle | m_b middle | columns with m_g under 0.5 | lit q middle | a's Lum middle | O middle | M middle" % (view, tier, NC))
for k in ROWS:
    m = ok & (kk == k)
    if not m.any(): print("   row %4d | 0 px read" % k); continue
    print("   row %4d | %4d | %6.3f | %6.3f | %4d | %6.1f | %.4f | %.3f | %.3f" % (k, int(m.sum()), med(mg[m]), med(mb[m]), int((mg[m] < 0.5).sum()), med(ql[m]), med(Y[m]), med(O[m]), med(M[m])))
# ---- (3) the band on the lit still, by part (b)'s rule, and its px
hh = []
for i, x in enumerate(range(XA, XB + 1)):
    y1 = Y1[i]; su = float(np.mean(Q[y1 - SK_UP[0]:y1 - SK_UP[1], x])); h = 0
    while h < LIM_UP and Q[y1 - 1 - h, x] >= su + 2.0: h += 1
    hh.append(h)
hh = np.array(hh); print("(3) THE BAND over the line on the lit still, %s %s, by part (b)'s rule: its height by column: middle %.1f px, least %d, greatest %d, columns with 0: %d of %d" % (view, tier, med(hh), hh.min(), hh.max(), int((hh == 0).sum()), NC))
over = ok & (kk < 0) & (kk >= RO[0]); skin = KC[1, yy - YA_, ii] == 64; inb = over & (-kk <= hh[ii]); outb = over & (-kk > hh[ii]); MID = {}
for name, m in (("IN THE BAND", inb), ("OVER THE BAND", outb)):
    if not m.any(): print("   %s: 0 px read" % name); continue
    MID[name] = (med(mg[m]), med(M[m])); print("   %s: px read %d | the middle of m_g %.3f, of m_b %.3f, of O %.3f, of M %.3f | px with m_g under 0.90: %d of %d (share %.3f) | the middle of the lit q %.1f, of a's Lum %.4f" % (name, int(m.sum()), med(mg[m]), med(mb[m]), med(O[m]), med(M[m]), int((mg[m] < 0.90).sum()), int(m.sum()), float((mg[m] < 0.90).mean()), med(ql[m]), med(Y[m])))
    ms = m & skin; print("      of them wholly showing skin of its own paint: %d | the middle of m_g over those %s; px of those with m_g under 0.90: %d" % (int(ms.sum()), ("%.3f" % med(mg[ms])) if ms.any() else "none", int((mg[ms] < 0.90).sum())))
if view == "close" and "IN THE BAND" in MID and "OVER THE BAND" in MID:
    bi = MID["IN THE BAND"][0]; bo = MID["OVER THE BAND"][0]
    h1 = "SO: the band's px show less of the page's skin grade than the skin over them" if (bi < 0.90 and bo >= 0.95) else ("NOT so: the band does not stand where the grade falls, by this read" if bi >= 0.95 else "BETWEEN: UNKNOWN")
    print("H1 %s %s: the middle of m_g IN THE BAND %.3f (asked under 0.90), OVER THE BAND %.3f (asked 0.95 or more): %s" % (view, tier, bi, bo, h1))
    if h1.startswith("SO"): print("H2 %s %s: the middle of M IN THE BAND %.3f against the middle of m_g there %.3f: within 0.10: %s" % (view, tier, MID["IN THE BAND"][1], bi, "YES: the mask's Lum and redness parts on my unlit colour can be written as giving that fall" if abs(MID["IN THE BAND"][1] - bi) <= 0.10 else "NO: what gives it is UNKNOWN"))
    else: print("H2 %s %s: not read (H1 is not so)" % (view, tier))
else: print("H1 %s %s: not read (the seat view, or a group without px): UNKNOWN" % (view, tier))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
