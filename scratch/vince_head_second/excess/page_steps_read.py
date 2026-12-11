"""page_steps_read.py -- the sum the lead asked in B6014 (2). SECOND FORM: (d) added (the words' second form says why and when); no other sum changed. ITS WORDS ARE page_steps_words.txt, pushed before this tool existed: what it takes in,
what it gives out, what is not run backward, and what would count as explaining (E1, E2). A read by files and kept stills alone; it writes nothing;
it rules nothing, moves no bar, calls no row met. Usage: page_steps_read.py close|seat rough|film   (one view and one tier a run).
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, json, resource, time
import numpy as np
sys.dont_write_bytecode = True
view, tier = sys.argv[1], sys.argv[2]; assert view in ("close", "seat") and tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); T0 = time.time()
# ---- the page's steps, as the files write them (read, not changed)
SM = open("src/core/sampler.ts").read(); LK = json.load(open("config/look.json"))
for s in ("vec3 a = v * (v + 0.0245786) - 0.000090537;", "vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;", "const mat3 inputMat = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));",
          "const mat3 outputMat = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));", "color *= exposure / 0.6;", "color = inputMat * color;", "color = RRTAndODTFit(color);", "color = outputMat * color;",
          "return clamp(color, 0.0, 1.0);", "return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));", "c = curve == 1 ? aces(c) : clamp(c * exposure, 0.0, 1.0);", "c = c * gain + lift;",
          "float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));", "c = mix(vec3(luma), c, saturation);", "gl_FragColor = vec4(toSrgb(clamp(c, 0.0, 1.0)), 1.0);"): assert SM.count(s) == 1, s
EXPO = float(LK["exposure"]); GAIN = np.array(LK["grade"]["gain"], float); LIFT = np.array(LK["grade"]["lift"], float); SAT = float(LK["grade"]["saturation"]); assert LK["toneCurve"] == "aces" and SAT > 0 and (GAIN > 0).all()
MIN = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]); MOUT = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])   # GLSL mat3 takes columns
IMIN = np.linalg.inv(MIN); IMOUT = np.linalg.inv(MOUT); LW = np.array([0.2126, 0.7152, 0.0722])
fa, fb, fc, fd, fe = 0.0245786, 0.000090537, 0.983729, 0.4329510, 0.238081
def fit(v): return (v * (v + fa) - fb) / (v * (fc * v + fd) + fe)
def unfit(y):                                   # the root of (1 - fc y) v^2 + (fa - fd y) v - (fb + fe y) = 0 that is not negative; ok says whether y is in the fit's reach
    A2 = 1 - fc * y; B2 = fa - fd * y; C2 = -(fb + fe * y); ok = (A2 > 1e-9) & (y >= fit(0.0)); A2 = np.where(ok, A2, 1.0); disc = np.maximum(B2 * B2 - 4 * A2 * C2, 0.0); return np.where(ok, (-B2 + np.sqrt(disc)) / (2 * A2), 0.0), ok
def to_srgb(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
def un_srgb(s): return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
def curve(x): return np.clip(fit((x * (EXPO / 0.6)) @ MIN.T) @ MOUT.T, 0.0, 1.0)
def grade(c, gain): c = c * gain + LIFT; l = (c @ LW)[..., None]; return l + (c - l) * SAT
def forward(x, use_curve, use_gain): c = curve(x) if use_curve else np.clip(x * EXPO, 0.0, 1.0); c = grade(c, GAIN) if use_gain else c; return to_srgb(np.clip(c, 0.0, 1.0)) * 255.0
def ungrade(s255):                               # the colour step alone taken back: the values after the curve
    c = un_srgb(s255 / 255.0); l = (c @ LW)[..., None]; c = l + (c - l) / SAT; return (c - LIFT) / GAIN
def uncurve(c1): w = c1 @ IMOUT.T; v, ok = unfit(w); return (v @ IMIN.T) * (0.6 / EXPO), ok.all(-1) & (c1 >= 0).all(-1) & (c1 <= 1).all(-1)
# self-check of the two directions on a ladder of greys and colours (no still): forward then backward gives the same numbers
tst = np.array([[0.02, 0.01, 0.01], [0.2, 0.12, 0.1], [0.5, 0.3, 0.25], [0.8, 0.6, 0.5], [0.05, 0.05, 0.05]]); bk, okb = uncurve(ungrade(forward(tst, True, True))); assert okb.all() and np.abs(bk - tst).max() < 1e-6, np.abs(bk - tst).max()
# ---- the still, the unlit drawn colour, the kinds, the columns and the line's px: the earlier tool's own lines, from its imports to its first print
SRCF = "/tmp/vh/u1/lit_shift_close.py" if view == "close" else "/tmp/vh/u1/seat_kinds_read.py"; S2 = open(SRCF).read(); PRE2 = S2[S2.index("import sys, os, io"):S2.index("\nprint(")]; assert "Y1 = [" in PRE2 and "QU = qof(U)" in PRE2
ns = {}; old = sys.argv; sys.argv = [SRCF, tier]; exec(PRE2, ns); sys.argv = old
A = ns["A"]; U = ns["U"]; KC = ns["KC"]; Y1 = ns["Y1"]; XA = ns["XA"]; XB = ns["XB"]; YA_ = ns["YA_"]; L = ns["L"]; lum = ns["lum"]; qof = ns["qof"]; mm = ns["mm"]; NC = XB - XA + 1; med = lambda v: float(np.median(v)) if len(v) else float("nan")
if view == "close": SK_UP, SK_DN, LIM_UP, LIM_DN, RO, RU, ROWS = (84, 72), (67, 79), 71, 65, range(-84, 0), range(13, 79), range(-84, 79); BEH = range(-12, 13)
else: SK_UP, SK_DN, LIM_UP, LIM_DN, RO, RU, ROWS = (14, 11), (11, 14), 10, 9, range(-14, 0), range(1, 14), range(-14, 14); BEH = range(-14, 14)
print("page_steps_read.py %s %s: the still %s | %d columns x %d..%d | the line's px y1: least %d, middle %.0f, greatest %d | 1 px is %.3f thousandths at the lips | look.json: exposure %s, toneCurve %s, gain %s, lift %s, saturation %s | sampler.ts: %d bytes, the 15 lines of its last pass each found once; the words bloom and glow in it: %d | the earlier tool's lines from %s | raster and pictures %.1f s" % (view, tier, ns["still"], NC, XA, XB, min(Y1), med(Y1), max(Y1), mm, LK["exposure"], LK["toneCurve"], LK["grade"]["gain"], LK["grade"]["lift"], LK["grade"]["saturation"], len(SM), SM.lower().count("bloom") + SM.lower().count("glow"), SRCF, time.time() - T0))
# ---- (a) the px taken back
y_lo = min(Y1) + ROWS[0]; y_hi = max(Y1) + ROWS[-1]; assert y_lo >= YA_ and y_hi < YA_ + U.shape[0], (y_lo, y_hi, YA_, U.shape)
W_ = A[:, XA:XB + 1]; C1 = ungrade(W_); XL, okc = uncurve(np.clip(C1, 0.0, 1.0)); edge = ((W_ <= 0) | (W_ >= 255)).any(-1); out1 = ((C1 < 0) | (C1 > 1)).any(-1); whole = okc & ~edge & ~out1
PG = np.zeros_like(A); PG[:, XA:XB + 1] = to_srgb(np.clip(C1, 0.0, None)) * 255.0; PGC = np.zeros_like(A); PGC[:, XA:XB + 1] = to_srgb(np.clip(XL, 0.0, None)) * 255.0; PL = np.zeros_like(A); PL[:, XA:XB + 1] = np.clip(XL, 0.0, None) * 255.0
PU = np.zeros_like(A); PU[YA_:YA_ + U.shape[0], XA:XB + 1] = U
rowmask = np.zeros(A.shape[:2], bool)
for i in range(NC):
    for k in ROWS: rowmask[Y1[i] + k, XA + i] = True
nrow = int(rowmask.sum()); sub = rowmask[:, XA:XB + 1]
print("(a) THE PX TAKEN BACK, %s %s: px of the columns' rows %d | with a channel at 0 or 255 in the still: %d | leaving 0..1 after the colour step is taken back: %d | outside the curve's reach: %d | taken back whole: %d | of the whole px, linear numbers after both steps (x 255): Lum least %.1f, middle %.1f, greatest %.1f; the lit still's Lum there: least %.1f, middle %.1f, greatest %.1f" % (view, tier, nrow, int((edge & sub).sum()), int((out1 & sub).sum()), int((~okc & sub).sum()), int((whole & sub).sum()), lum(PL[:, XA:XB + 1])[whole & sub].min(), med(lum(PL[:, XA:XB + 1])[whole & sub]), lum(PL[:, XA:XB + 1])[whole & sub].max(), L[:, XA:XB + 1][whole & sub].min(), med(L[:, XA:XB + 1][whole & sub]), L[:, XA:XB + 1][whole & sub].max()))
# ---- (b) the row's own count on each picture
BAND = {}
for key, name, P in (("lit", "the LIT STILL as it stands", A), ("G", "G, the colour step taken back", PG), ("GC", "GC, the colour step and the curve taken back, written with toSrgb", PGC), ("GClin", "GC-lin, the same px as linear numbers", PL), ("unlit", "the UNLIT DRAWN COLOUR of all that shows of the head", PU)):
    Q = qof(P); up = []; dn = []; sku = []; skl = []
    for i, x in enumerate(range(XA, XB + 1)):
        y1 = Y1[i]; su = float(np.mean(Q[y1 - SK_UP[0]:y1 - SK_UP[1], x])); sl = float(np.mean(Q[y1 + SK_DN[0]:y1 + SK_DN[1], x])); h = 0
        while h < LIM_UP and Q[y1 - 1 - h, x] >= su + 2.0: h += 1
        g = 0
        while g < LIM_DN and Q[y1 + 1 + g, x] >= sl + 2.0: g += 1
        up.append(h); dn.append(g); sku.append(su); skl.append(sl)
    up = np.array(up); dn = np.array(dn); BAND[key] = med(up)
    print("(b) %s %s, %s: THE RED BAND over the line: middle %.1f px (%.2f thousandths), least %d, greatest %d, columns with 0: %d of %d | under the line: middle %.1f px, least %d, greatest %d, columns with 0: %d | the skin's q, middle over the columns: over %.1f, under %.1f" % (view, tier, name, med(up), med(up) * mm, up.min(), up.max(), int((up == 0).sum()), NC, med(dn), dn.min(), dn.max(), int((dn == 0).sum()), med(sku), med(skl)))
    print("      q by row from each column's own line px, %d to %d, the middle over the columns: " % (ROWS[0], ROWS[-1]) + " ".join("%.1f" % med([Q[Y1[i] + k, XA + i] for i in range(NC)]) for k in ROWS))

# ---- (c) the same rules forward on the kept unlit values, at the lit still's own brightness, px by px
def lin255(c): return un_srgb(np.asarray(c, float) / 255.0)
LAMP = lin255([0xff, 0xe6, 0xc2]); assert LK["lightGroups"]["lamp"]["colour"] == "#ffe6c2"
LIGHTS = (("WHITE", np.array([1.0, 1.0, 1.0])), ("LAMP #ffe6c2", LAMP)); VARS = (("FULL", True, True), ("CURVE ALONE", True, False), ("GAIN ALONE", False, True), ("NEITHER", False, False))
def model(a_lin, Wc, uc, ug, target):          # k by halving in the log, 60 times, so that the Lum of what comes out equals the lit px's Lum
    lo = np.full(len(a_lin), -14.0); hi = np.full(len(a_lin), 10.0); base = a_lin * Wc
    for _ in range(60):
        mid = (lo + hi) / 2; o = lum(forward(base * np.exp(mid)[:, None], uc, ug)); up_ = o < target; lo = np.where(up_, mid, lo); hi = np.where(up_, hi, mid)
    o = forward(base * np.exp((lo + hi) / 2)[:, None], uc, ug); return o, np.abs(lum(o) - target) < 0.05
SETS = (("OVER", RO, lambda y, i: KC[1, y - YA_, i] == 64), ("UNDER", RU, lambda y, i: KC[1, y - YA_, i] == 64), ("BEHIND", BEH, lambda y, i: KC[3, y - YA_, i] >= 33))
E1 = {}
for sname, rows, test in SETS:
    R = [(Y1[i] + k, i) for i in range(NC) for k in rows if test(Y1[i] + k, i)]
    if not R: print("(c) %s %s, set %s: 0 px" % (view, tier, sname)); continue
    ys = np.array([r[0] for r in R]); xs = np.array([r[1] for r in R]); lit = A[ys, XA + xs]; un = U[ys - YA_, xs]; Ll = lum(lit); ql = qof(lit); qu = qof(un); al = lin255(un); D = {}; OKM = {}
    for ln, Wc in LIGHTS:
        for vn, uc, ug in VARS: o, okm = model(al, Wc, uc, ug, Ll); D[ln, vn] = qof(o) - qu; OKM[ln, vn] = okm
    dG = qof(PG[ys, XA + xs]) - qu; dGC = qof(PGC[ys, XA + xs]) - qu          # (d), second form
    print("(c) %s %s, set %s: %d px | px whose k could not be found (left out of that variant's middles): %s" % (view, tier, sname, len(R), "; ".join("%s %s %d" % (ln, vn, int((~OKM[ln, vn]).sum())) for ln, _ in LIGHTS for vn, _, _ in VARS)))
    steps = []
    for b0 in range(0, 256, 10):
        m = (Ll >= b0) & (Ll < b0 + 10)
        if not m.any(): continue
        meas = med((ql - qu)[m]); row = {"n": int(m.sum()), "meas": meas}
        for key in D: mk = m & OKM[key]; row[key] = med(D[key][mk]) if mk.any() else float("nan")
        row["dG"] = med(dG[m]); row["dGC"] = med(dGC[m])
        steps.append((b0, row))
        print("   lit Lum %3d..%3d: %5d px | MEASURED lit q less unlit q %.1f | the model's q less the unlit q: %s" % (b0, min(b0 + 9, 255), row["n"], meas, " | ".join("%s: %s" % (ln, ", ".join("%s %.1f" % (vn, row[ln, vn]) for vn, _, _ in VARS)) for ln, _ in LIGHTS)))
        print("      (d) the same step, taken back: G's q less the unlit q %.1f | GC's q less the unlit q %.1f" % (row["dG"], row["dGC"]))
    if sname == "OVER": E1["steps"] = [s for s in steps if s[1]["n"] >= 20]
# ---- E1 and E2, by the words pushed before this tool
st = E1.get("steps", [])
if len(st) >= 2:
    (b_lo, r_lo), (b_hi, r_hi) = st[0], st[-1]; mf = r_hi["meas"] - r_lo["meas"]
    print("E1 %s %s, set OVER, steps of 20 px or more: %d, from lit Lum %d..%d to %d..%d | the MEASURED fall %.1f (from %.1f to %.1f); half of it %.2f" % (view, tier, len(st), b_lo, b_lo + 9, b_hi, min(b_hi + 9, 255), mf, r_lo["meas"], r_hi["meas"], mf / 2))
    for ln, _ in LIGHTS:
        for vn, _, _ in VARS:
            f = r_hi[ln, vn] - r_lo[ln, vn]; far = max(abs(r[ln, vn] - r["meas"]) for _, r in st); gives = (mf < 0 and f <= mf / 2) or (mf > 0 and f >= mf / 2)
            print("   E1 %s %s, light %s, %s: its fall %.1f (from %.1f to %.1f): %s the fall | its greatest distance from the measured over those steps %.1f%s" % (view, tier, ln, vn, f, r_lo[ln, vn], r_hi[ln, vn], "GIVES" if gives else "does not give", far, (": within 1.0 in every step, EXPLAINS THE READ by E1's words" if far <= 1.0 else ": not within 1.0 in every step") if vn == "FULL" else ""))
    fg = r_hi["dG"] - r_lo["dG"]; fgc = r_hi["dGC"] - r_lo["dGC"]; half = abs(fgc) >= abs(mf) / 2 and fgc * mf > 0; halfg = abs(fg) >= abs(mf) / 2 and fg * mf > 0
    print("(d) %s %s, set OVER, the same two steps: the fall of the MEASURED lit q less unlit q %.1f (from %.1f to %.1f) | of G's q less the unlit q %.1f (from %.1f to %.1f) | of GC's q less the unlit q %.1f (from %.1f to %.1f) | by (d)'s words: %s; %s" % (view, tier, mf, r_lo["meas"], r_hi["meas"], fg, r_lo["dG"], r_hi["dG"], fgc, r_lo["dGC"], r_hi["dGC"], "GC's fall is at least half the measured: at least half the fall stands before the two steps" if half else "GC's fall is under half the measured: the two steps together carry at least half the fall", "G's fall is at least half the measured" if halfg else "G's fall is under half the measured"))
else: print("E1 %s %s: fewer than two steps of 20 px or more in set OVER; E1 is not read here: UNKNOWN" % (view, tier))
bl, bg, bgc = BAND["lit"], BAND["G"], BAND["GC"]
if bl <= 0: print("E2 %s %s: the lit still's own band has a middle of %.1f px by this rule; E2 is not read here: UNKNOWN" % (view, tier, bl))
else: print("E2 %s %s: the band's middle: the lit still %.1f px; G (the colour step taken back) %.1f px; GC (both taken back) %.1f px; half the lit still's %.2f | by E2's words: %s" % (view, tier, bl, bg, bgc, bl / 2, "the band STANDS BEFORE the two steps" if bgc >= bl / 2 else ("the band COMES WITH the steps: with the colour step" if bg < bl / 2 else "the band COMES WITH the steps: with the curve")))
print("ended; %.1f s; peak memory %d MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
