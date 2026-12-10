"""line_set_search2.py <placed rough head file> <scratch folder in /tmp or /dev/shm> [seconds for the search, default 420]
THE SECOND WRITING of line_set_search.py, after that tool's first try (search_try1.out, 1 second of search, kept and pushed). What the first try
read, and why this writing: its CHECKS OF THE SUM showed that a picture summed from ONE drawn end is poor at the far end: the fourth make's still
summed back to no paint reads R1 0.604 at C where the placed pair's own still reads 0.467, and U4 4.0 and 7 where the placed still reads 1.0 and
10; the placed still summed to the 133 dark reads R1 0.584 and U4 6.0 where the fourth make's own still reads 0.793 and 3.0. So a THIRD picture is
added, between BOTH drawn ends, and the search is steered by it:
  I  each px fed by one of the 133 is set between the placed pair's held still (no paint) and the fourth make's drawn still (133 dark), in linear
     light, by the share t = (its unlit colour with no paint less its unlit colour with the set) / (its unlit colour with no paint less its unlit
     colour with the 133 dark), the three colours' sum; t is 0 for no paint and 1 for the 133 dark, so I is the drawn still itself at both ends.
  TRIALS OF I, printed before the search, on makes that WERE DRAWN: from the placed still and the THIRD make's drawn still (168 dark) the picture I
     of the fourth make's set (133) at C and at the bare rest, beside the fourth make's drawn rows; and of the second make's set (75) at C, beside
     the second make's drawn rows. They are no gate; they say how far I stood from a draw.
Pictures A and B and the pass rule below stay AS FIRST WRITTEN and are printed for every set printed; beside them is printed whether the set reads
so by picture I. If I and (A and B) part, I say so; by the rule as first written that is not a pass, and nothing is made without the lead's word.
What follows is the first writing's text, its lines unchanged but for the search's steering (by I) and the points' count (the model is laid over
the third make's 168 points, of which the 35 taken out by the fourth make stay OUT in every set).

THE SEARCH BY RASTER SUM of the lead's B5975 (5), for a FIFTH make on ROUGH: a set made from the FOURTH make's 133 painted points. It MAKES NO HEAD,
draws nothing and changes no head file; it writes summed pictures of the seat's rest still (png) and the readers' records into the scratch folder.
Film is not read here: its file would be 85a2bb58's own, byte for byte; film's side of the readers is the held still of the placed pair.

WHAT A SET IS: each of the 133 points has one of four states: OUT (the placed file's colour, factor 1), DARK (lip_shade.py's dark as the fourth make
has it, factor 0.08), LIGHT 0.25 or LIGHT 0.5 (the placed colour times 0.25 or 0.5, rounded as lip_shade.py rounds). No point is moved (a point's
place is not changed by any set here, so POSITION stays the placed file's) and no point outside the 133 is painted.

THE SUM (line_less_sum.py's, shade_sum.py's raster, 8 x 8 cells a px, the light and the stick not drawn): a px of a still is changed, each of its
three colours in linear light, by the ratio of its unlit colour with the set's paint to its unlit colour with the paint the still was drawn with,
over the seat's mouth box x 606..680, y 350..396. At EACH of SEVEN poses (the six ladder steps C, P20, P10, P00, B25, B00; C is the join's rest;
and the bare rest) two pictures:
  A  the held still of the PLACED pair, changed from the placed paint to the set;
  B  the DRAWN still of the FOURTH make, changed from the 133 dark to the set.
Each picture is read by lips_line_rest.py's and lips_rest_outline.py's own recipes, written again here for speed (R1, R2, U1 to U4); for the sets
printed at the end the pictures are written as png and read by the tree's own readers, and the two readings are said to agree or not.

A SET PASSES, written here before any number of the search (B5975 (5) (a) to (e), and (6): no row green on 85a2bb58 goes red):
  (a) 0 px outside the mouth box at the laugh's peak on rough in both views that show a triangle with a painted corner: every set here is part of
      the 133, whose count is 0 and 0 by line_less_sum.py's G1 (a triangle with a painted corner of a part has a painted corner of the whole); the
      raster's count is run again here on the sets printed;
  (b) R1 no less than 0.51 at the join's rest (C) and no less than 0.484 at the bare rest;
  (c) R2 no more than 20 at both rests;
  (d) U4 at both rests and at each of the six steps: every one green with the placed pair's held still (middle 1.0 and greatest no more than 9)
      still green;
  (e) U1, U2, U3 by number at all seven; and, as (6) will bar it, every other row (R2 at the steps, U1, U2, U3 anywhere) that is green with the
      placed pair's held still is still green.
  A set PASSES only if picture A and picture B both read so at every pose. If the two pictures part, I say so; that is not a pass.
THE SEARCH: (1) sets by rule, each summed once; (2) from the best of them and from the 133 dark, steps of one point's state at a time, each step
taken where the count of what is wrong (below, "wrong") falls most, with restarts by chance (seed 5975), until the seconds given are spent.
"wrong" of a set = the sum over the seven poses, in picture I, of: R1 under its bar at C and at the bare rest, in hundredths; R2 over 20, in
levels; for U4 where green with the placed pair: the px over 1 of the 15 lowest of the 28 columns, plus 1 if the 14th lowest is 0, plus the px of the
greatest over 9; 1 for each of U1, U2, U3 green with the placed pair and red with the set. It steers the search alone; whether a set PASSES is
read from the rows themselves, as written above.
Printed: the checks of the sum, the sets by rule, the search's best sets, and for each set printed its rows at the seven poses in both pictures, by
rule and by count. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, time, contextlib, subprocess, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
glb, out = sys.argv[1:3]; SECS = float(sys.argv[3]) if len(sys.argv) > 3 else 420.0; T_START = time.time()
assert "references/approved" not in glb and os.path.abspath(out).startswith(("/tmp/", "/dev/shm/")); os.makedirs(out, exist_ok=True)
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
RIM = open("/tmp/vh/linepaint2/line_rim_look.py").read(); exec(RIM[RIM.index("def cells("):RIM.index("def unlit(")])
FEEDSRC = open("/tmp/vh/boxlook/rough_u4_feed.py").read(); exec(FEEDSRC[FEEDSRC.index("def divide("):FEEDSRC.index("def feed(")])
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; MB = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}
BX0, BY0, BX1, BY1 = MB["seat"]; LP4 = "/tmp/vh/linepaint4"; JR = "/tmp/vh/joinrest"
POSES = [(N, "%s/L_%s_rough/restb.rough.json" % (JR, N), "%s/L_%s_rough/vince_rough_seat_rest.png" % (JR, N), "%s/J_%s_rough/vince_rough_seat_rest.png" % (LP4, N), "%s/L_%s_film/vince_film_seat_rest.png" % (JR, N)) for N in ("C", "P20", "P10", "P00", "B25", "B00")]
POSES.append(("bare", "/tmp/vh/pw/restb.rough.json", "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", LP4 + "/B_rough/vince_rough_seat_rest.png", "/tmp/vh/lower4/drawB/vince_film_seat_rest.png"))
R1BAR = {"C": 0.51, "bare": 0.484}; FACT = [1.0, 0.08, 0.25, 0.5]; SN = ["OUT", "DARK", "LIGHT 0.25", "LIGHT 0.5"]
assert json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"] == FACT[1]
REC4 = json.load(open(LP4 + "/line_paint4.record.json"))["rough"]; R3 = json.load(open("/tmp/vh/linepaint3/line_paint3.record.json"))["rough"]; R17 = set(R3["rules1to7"]); RING = set(R3["ring"])
PTS = np.array(sorted(R3["painted"]), int); NP_ = len(PTS); assert NP_ == 168; IN4 = np.array([int(v) in set(REC4["painted"]) for v in PTS]); assert IN4.sum() == 133; J4 = np.nonzero(IN4)[0]
REC2 = json.load(open("/tmp/vh/linepaint2/line_paint2.record.json"))["rough"]; IN2 = np.array([int(v) in set(REC2["painted"]) for v in PTS]); assert IN2.sum() == 75
THIRD = {"C": "/tmp/vh/linepaint3/J_C_rough/vince_rough_seat_rest.png", "bare": "/tmp/vh/linepaint3/B_rough/vince_rough_seat_rest.png"}; SECOND = {"C": "/tmp/vh/linepaint2/J_C_rough/vince_rough_seat_rest.png"}
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()


def raster(pose, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def rows_of(A, ox=0, oy=0):
    """lips_line_rest.py's and lips_rest_outline.py's recipes (x0 624, y 363..369) on a float picture A whose px (0, 0) is the still's (ox, oy)."""
    L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S_ = A.sum(2); Q = np.where(S_ > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S_, 1), 0)
    X0 = 624 - ox; mid = list(range(X0 + 13, X0 + 24)); ys = list(range(363 - oy, 369 - oy + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]; ya, yb = row - 14, row + 13
    ln = []; lp = []; up = []; lo = []
    for x in range(X0, X0 + 40):
        y1 = row - 2 + int(np.argmin(L[row - 2:row + 3, x])); ln.append(L[y1, x]); lp.append((L[y1 - 2, x] + L[y1 + 2, x]) / 2)
        for side, sgn, skinrows in (("u", -1, range(ya, ya + 3)), ("l", 1, range(yb - 2, yb + 1))):
            skin = float(np.mean([Q[y, x] for y in skinrows])); yy = [y1 + sgn * k for k in range(2, 9) if ya <= y1 + sgn * k <= yb]; peak = max(Q[y, x] for y in yy); thr = skin + (peak - skin) / 2; h = 0
            if peak - skin >= 2.0:
                h = 1; k = 2
                while ya <= y1 + sgn * k <= yb and Q[y1 + sgn * k, x] >= thr: h += 1; k += 1
            (up if side == "u" else lo).append(h)
    ln = np.array(ln); lp = np.array(lp); sh = 1 - ln / lp; r = L[row, mid]; up = np.array(up); lo = np.array(lo)
    return {"row": row + oy, "R1": float(np.median(sh[13:24])), "R2": float(r.max() - np.median(r)), "U1": int((up[:28] == 0).sum()), "U2": float(np.median(up[:28])), "U3n": int((up[13:24] == 0).sum()), "U3m": float(np.median(up[13:24])),
            "U4m": float(np.median(lo[:28])), "U4g": int(lo[:28].max()), "lo": lo[:28].copy()}


def green(r, N):
    g = {"R2": r["R2"] <= 20, "U1": r["U1"] <= 4, "U2": 2.0 <= r["U2"] <= 4.0, "U3": r["U3n"] <= 2 and r["U3m"] >= 1.0, "U4": r["U4m"] == 1.0 and r["U4g"] <= 9}
    if N in R1BAR: g["R1"] = r["R1"] >= R1BAR[N]
    return g


def wrong_of(r, N, need):
    w = 0.0
    if N in R1BAR: w += max(0.0, R1BAR[N] - r["R1"]) * 100
    if need["R2"]: w += max(0.0, r["R2"] - 20)
    if need["U4"]:
        s = np.sort(r["lo"]); w += float(np.maximum(s[:15] - 1, 0).sum()) + (1 if s[13] < 1 else 0) + max(0, r["U4g"] - 9)
    g = green(r, N)
    for k in ("U1", "U2", "U3"):
        if need[k] and not g[k]: w += 1
    return w


def fmt(r, N, need=None):
    g = green(r, N); m = lambda k: ("MET" if g[k] else "NOT MET") + ("" if need is None or k not in need else (" (green with the placed pair)" if need[k] else " (red with the placed pair)"))
    return "row y %d | R1 %.3f%s | R2 %.1f %s | U1 %d %s | U2 %.1f %s | U3 %d and %.1f %s | U4 %.1f and %d %s" % (r["row"], r["R1"], (" " + ("MET" if g["R1"] else "NOT MET") + " (bar %s)" % R1BAR[N]) if N in R1BAR else " (no bar here)", r["R2"], m("R2"), r["U1"], m("U1"), r["U2"], m("U2"), r["U3n"], r["U3m"], m("U3"), r["U4m"], r["U4g"], m("U4"))


# ---- the model: one raster a pose; for each px of the box its unlit colour as a sum over the 133 points' colours
print("line_set_search.py: the placed rough file %s, blob %s; the 133 by line_paint4.py's record (made blob %s); factors %s; seconds for the search %.0f" % (glb, blob(glb), REC4["made"]["blob"], FACT, SECS))
WX0, WY0, WX1, WY1 = 600, 340, 690, 400; M = {}; idx = None; COL = None; side = None; own = None
for N, pose, held, drawn, film in POSES:
    ns = raster(pose, CAMS["seat"]); S = ns["S"]; UV = ns["UV"]; img = ns["img"]; lin = ns["lin"]; enc = ns["enc"]; Craw = np.asarray(ns["Craw"]).astype(int)
    if idx is None:
        n = ns["nHead"]; idx = np.full(len(Craw), -1); idx[PTS] = np.arange(NP_); COL = np.stack([np.round(Craw[PTS] * f) / 255.0 for f in FACT]); skin, ownm, upper, lower = divide(ns)
        side = np.array(["UPPER" if upper[v] else "LOWER" if lower[v] else "neither" for v in PTS]); own = np.array([bool(ns["line"][v]) for v in PTS]); P0 = ns["h"]["P"]; X_REST = P0[PTS, 0] * 1000
    cP = Craw / 255.0; pxs = []; Uf = []; Mm = []
    for y in range(BY0, BY1 + 1):
        for x in range(BX0, BX1 + 1):
            ry, cx, tr, B = cells(ns, y * S, y * S + S, x * S, x * S + S)
            if not len(tr): continue
            B = B / B.sum(1)[:, None]; uv = (UV[tr] * B[:, :, None]).sum(1); tx = lin(img[np.clip((uv[:, 1] * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((uv[:, 0] * img.shape[1]).astype(int), 0, img.shape[1] - 1)])
            j = idx[tr]; w = tx[:, None, :] * B[:, :, None] / len(tr); fixed = (w * cP[tr] * (j < 0)[:, :, None]).sum((0, 1)); m = np.zeros((NP_, 3))
            if (j >= 0).any(): np.add.at(m, j[j >= 0], w[j >= 0])
            if not m.any(): continue
            pxs.append((x, y)); Uf.append(fixed); Mm.append(m)
    pxs = np.array(pxs); Uf = np.array(Uf); Mm = np.array(Mm); ry_ = pxs[:, 1] - WY0; rx_ = pxs[:, 0] - WX0; base = {}
    for nm, p, st0 in [("A", held, np.zeros(NP_, int)), ("B", drawn, IN4.astype(int))] + ([("T", THIRD[N], np.ones(NP_, int))] if N in THIRD else []) + ([("S", SECOND[N], IN2.astype(int))] if N in SECOND else []):
        Wd = np.asarray(Image.open(p).convert("RGB")).astype(float)[WY0:WY1 + 1, WX0:WX1 + 1].copy(); U0 = Uf + (Mm * COL[st0, np.arange(NP_)][None]).sum(1); base[nm] = (Wd, lin(Wd[ry_, rx_]), U0, p)
    M[N] = {"Uf": Uf, "M": Mm, "ry": ry_, "rx": rx_, "base": base, "film": film, "pose": pose}
    del ns
print("the model: px of the box fed by one of the 168, by pose: %s; peak memory so far %d MB" % (", ".join("%s %d" % (N, len(M[N]["ry"])) for N in M), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
lin = lambda c: np.where(c / 255.0 <= 0.04045, c / 255.0 / 12.92, ((c / 255.0 + 0.055) / 1.055) ** 2.4)
enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0


def window(N, nm, st):
    """Picture nm (A or B) of pose N with the set st (133 states), as the window of the still."""
    d = M[N]; Wd, lin0, U0, _ = d["base"][nm]; U = d["Uf"] + (d["M"] * COL[st, np.arange(NP_)][None]).sum(1)
    ch = ~np.isclose(U0, U).all(1); ok = U0 > 1e-9; v = Wd[d["ry"], d["rx"]].copy(); new = np.clip(np.round(enc(lin0 * np.where(ok, U / np.where(ok, U0, 1), 1))), 0, 255); v = np.where(ok & ch[:, None], new, v)
    Wn = Wd.copy(); Wn[d["ry"], d["rx"]] = v; return Wn


def window_I(N, st, far="B"):
    """Picture I of pose N with the set st: between the placed still and the still named far (B the fourth make's, T the third make's)."""
    d = M[N]; Wd, l0, U0, _ = d["base"]["A"]; Wf, l1, U1, _ = d["base"][far]; U = d["Uf"] + (d["M"] * COL[st, np.arange(NP_)][None]).sum(1); den = (U0 - U1).sum(1); ok = np.abs(den) > 1e-9
    t = np.clip(np.where(ok, (U0 - U).sum(1) / np.where(ok, den, 1), 0), 0, 1); Wn = Wd.copy(); Wn[d["ry"], d["rx"]] = np.clip(np.round(enc(l0 + (l1 - l0) * t[:, None])), 0, 255); return Wn


NEED = {}; PLACED = {}; FOURTH = {}
for N in M:
    PLACED[N] = rows_of(M[N]["base"]["A"][0], WX0, WY0); FOURTH[N] = rows_of(M[N]["base"]["B"][0], WX0, WY0); NEED[N] = green(PLACED[N], N)


def passes(rr, pics=("A", "B")): return all(all(g for k, g in green(rr[(N, nm)], N).items() if k == "R1" or NEED[N][k]) for N in M for nm in pics)


def wrong(st, detail=False):
    tot = 0.0; rr = {}
    for N in M:
        r = rows_of(window_I(N, st), WX0, WY0); tot += wrong_of(r, N, NEED[N]); rr[(N, "I")] = r
        if detail:
            for nm in ("A", "B"): rr[(N, nm)] = rows_of(window(N, nm, st), WX0, WY0)
    return (tot, rr) if detail else tot


ALL = IN4.astype(int); NONE = np.zeros(NP_, int)
print("===== THE STILLS AS DRAWN, by this tool's own lines of the two recipes (the held stills of the placed pair; the fourth make's)")
for N in M: print("   %-4s placed: %s" % (N, fmt(PLACED[N], N))); print("   %-4s fourth: %s" % (N, fmt(FOURTH[N], N)))
print("   rows green with the placed pair, which a set must keep: " + "; ".join("%s: %s" % (N, " ".join(k for k in ("R2", "U1", "U2", "U3", "U4") if NEED[N][k]) or "none") for N in M))
print("===== CHECKS OF THE SUM (no gate): each end summed from the other end's still")
for N in M:
    print("   %-4s the placed still summed to the 133 dark (A): %s" % (N, fmt(rows_of(window(N, "A", ALL), WX0, WY0), N))); print("   %-4s the fourth make's still summed to no paint (B): %s" % (N, fmt(rows_of(window(N, "B", NONE), WX0, WY0), N)))
print("   line_less_sum.py printed for picture A of the 133 at C: R1 0.584, R2 6.1, U1 15, U2 0.0, U3 10 and 0.0, U4 6.0 and 8; at the bare rest: R1 0.627, R2 4.2, U1 9, U2 2.0, U3 4, U4 1.0 and 8")

print("===== TRIALS OF PICTURE I on makes that were drawn (no gate): from the placed still and the THIRD make's drawn still (168 dark)")
for N in ("C", "bare"):
    print("   %-4s the fourth make's set (133), picture I:  %s" % (N, fmt(rows_of(window_I(N, IN4.astype(int), "T"), WX0, WY0), N))); print("   %-4s the fourth make's still as DRAWN:        %s" % (N, fmt(FOURTH[N], N)))
print("   C    the second make's set (75), picture I:   %s" % fmt(rows_of(window_I("C", IN2.astype(int), "T"), WX0, WY0), "C")); print("   C    the second make's still as DRAWN:        %s" % fmt(rows_of(M["C"]["base"]["S"][0], WX0, WY0), "C"))
print("   C    the third make's still as DRAWN:         %s" % fmt(rows_of(M["C"]["base"]["T"][0], WX0, WY0), "C")); print("   bare the third make's still as DRAWN:         %s" % fmt(rows_of(M["bare"]["base"]["T"][0], WX0, WY0), "bare"))
if IN2[~IN4].sum() == 0: print("   C    the second make's set, picture I from the placed still and the FOURTH make's still: %s" % fmt(rows_of(window_I("C", IN2.astype(int)), WX0, WY0), "C"))
else: print("   (the second make's 75 are not all among the 133: %d are not; no picture I of it from the fourth make's still)" % int(IN2[~IN4].sum()))

# ---- the sets by rule
r17 = np.array([int(v) in R17 for v in PTS]); ring = np.array([int(v) in RING for v in PTS]); up_ = side == "UPPER"; lo_ = side == "LOWER"
def st_of(dark, l25=None, l50=None):
    s = np.zeros(NP_, int); s[dark & IN4] = 1
    if l25 is not None: s[l25 & IN4] = 2
    if l50 is not None: s[l50 & IN4] = 3
    return s
RULES = [("133 dark (the fourth make)", ALL.copy()), ("the line's own alone dark", st_of(own)), ("the line's own and the UPPER side dark, the rest out", st_of(own | up_)), ("the LOWER side that is not the line's own out, the rest dark", st_of(~(lo_ & ~own))),
         ("the LOWER side that is not the line's own LIGHT 0.5, the rest dark", st_of(~(lo_ & ~own), l50=lo_ & ~own)), ("the LOWER side that is not the line's own LIGHT 0.25, the rest dark", st_of(~(lo_ & ~own), l25=lo_ & ~own)),
         ("the ring out, rules 1 to 7 dark", st_of(r17 & ~ring)), ("the ring's LOWER side out, the rest dark", st_of(~(ring & lo_ & ~own))), ("the ring LIGHT 0.5, rules 1 to 7 dark", st_of(r17 & ~ring, l50=ring & ~r17)),
         ("the line's own dark, every other point LIGHT 0.5", st_of(own, l50=~own)), ("the line's own dark, every other point LIGHT 0.25", st_of(own, l25=~own)), ("the line's own dark, UPPER LIGHT 0.25, LOWER out", st_of(own, l25=up_ & ~own))]
def counts(st):
    return "DARK %d, LIGHT 0.25 %d, LIGHT 0.5 %d, OUT %d | dark or light by rule: rules 1 to 7 %d of %d, the ring %d of %d | by side: UPPER %d of %d, LOWER %d of %d, neither %d of %d | the line's own %d of %d" % (
        int((st == 1).sum()), int((st == 2).sum()), int((st == 3).sum()), int(((st == 0) & IN4).sum()), int((r17 & (st > 0)).sum()), int(r17.sum()), int((ring & (st > 0)).sum()), int(ring.sum()), int((up_ & (st > 0)).sum()), int(up_.sum()), int((lo_ & (st > 0)).sum()), int(lo_.sum()),
        int((nei_ & (st > 0)).sum()), int(nei_.sum()), int((own & (st > 0)).sum()), int(own.sum()))
r17 &= IN4; ring &= IN4; up_ &= IN4; lo_ &= IN4; own &= IN4; nei_ = (side == "neither") & IN4
print("===== THE 133: rules 1 to 7 %d, the ring %d; UPPER %d, LOWER %d, neither %d; the line's own %d" % (int(r17.sum()), int(ring.sum()), int(up_.sum()), int(lo_.sum()), int(nei_.sum()), int(own.sum())))
print("===== (1) THE SETS BY RULE, by picture I (wrong steers the search; passes by I: every row a set must keep reads green in picture I at all seven poses)"); found = []
def brief(rr): return " ; ".join("%s I: R1 %.3f R2 %.0f U1 %d U2 %.1f U3 %d,%.1f U4 %.1f,%d" % (N, rr[(N, "I")]["R1"], rr[(N, "I")]["R2"], rr[(N, "I")]["U1"], rr[(N, "I")]["U2"], rr[(N, "I")]["U3n"], rr[(N, "I")]["U3m"], rr[(N, "I")]["U4m"], rr[(N, "I")]["U4g"]) for N in M)
for nm, st in RULES:
    w, rr = wrong(st, True); found.append((w, nm, st.copy())); print("   wrong %6.1f | passes by I: %s; by A and B: %s | %s | %s" % (w, "YES" if passes(rr, ("I",)) else "NO", "YES" if passes(rr) else "NO", nm, counts(st))); print("        " + brief(rr))

# ---- the search: steps of one point's state
rng = np.random.default_rng(5975); best = sorted(found, key=lambda t: t[0])[:2] + [found[0]]; tried = 0; npass = []
def descend(st, w, label, deadline):
    global tried
    while time.time() < deadline and w > 0:
        bw, bj, bs = w, -1, -1
        for j in rng.permutation(J4):
            for s in range(4):
                if s == st[j]: continue
                st2 = st.copy(); st2[j] = s; w2 = wrong(st2); tried += 1
                if w2 < bw - 1e-9: bw, bj, bs = w2, j, s
            if time.time() > deadline: break
        if bj < 0: break
        st[bj] = bs; w = bw
    return st, w
print("===== (2) THE SEARCH: steps of one point's state, the step that lowers wrong most; restarts by chance, seed 5975")
starts = [(t[1], t[2].copy(), t[0]) for t in best]; k = 0
while time.time() - T_START < SECS:
    if k < len(starts): label, st, w = starts[k]
    else:
        src = min(found, key=lambda t: t[0]); st = src[2].copy(); flip = rng.choice(J4, size=int(rng.integers(3, 12)), replace=False); st[flip] = rng.integers(0, 4, size=len(flip)); w = wrong(st); label = "the best so far with %d points' states changed by chance" % len(flip)
    st, w = descend(st, w, label, T_START + SECS); k += 1; found.append((w, "search %d, from: %s" % (k, label), st.copy())); print("   search %d from [%s]: wrong %.1f | %s | sets summed so far %d | %.0f s" % (k, label, w, counts(st), tried, time.time() - T_START))
    if passes(wrong(st, True)[1], ("I",)): npass.append(st.copy())
    if len(npass) >= 3: break
print("   sets summed in the search: %d; sets found by it that pass by picture I: %d" % (tried, len(npass)))

# ---- the sets printed: the three of least wrong (different sets), by the tree's own readers on written pictures
uniq = []
for w, nm, st in sorted(found, key=lambda t: (t[0], int((t[2] == 0).sum()))):
    if not any((st == u[2]).all() for u in uniq): uniq.append((w, nm, st))
    if len(uniq) == 3: break
def tree_read(p, film, name):
    r = {}
    for tool, key in (("/tmp/vh/lipline/lips_line_rest.py", "L"), ("/tmp/vh/ulrow/upper_lip_red_row.py", "U")):
        j = os.path.join(out, "%s.%s.json" % (name, key)); subprocess.run([sys.executable, "-B", tool, film, p, j, "sum_" + name, "0"], capture_output=True, text=True); r[key] = json.load(open(j))["rows"]["rough"]
    Lr, Uu = r["L"], r["U"]
    return {"row": Lr["theLinesRowY"], "R1": Lr["R1_shareOverThe11MiddleColumns"], "R2": Lr["R2_greatestOverTheMiddleValueOnTheLinesRow"], "U1": Uu["U1_columnsWithNoUpperLipOfThe28"], "U2": Uu["U2_upperLipsMiddlePxHighOverThe28"], "U3n": Uu["U3_columnsWithNoUpperLipOfThe11Middle"],
            "U3m": Uu["U3_middlePxHighOverThe11Middle"], "U4m": Uu["U4_lowerLipsMiddlePxHighOverThe28"], "U4g": Uu["U4_lowerLipsGreatestOverThe28"]}
def outside(ns, pm, view):
    S = ns["S"]; T0 = ns["T0"]; tid = ns["tid"]; ok = (tid >= 0) & (tid < len(T0)); hit = np.zeros(tid.shape, bool); hit[ok] = pm[T0[tid[ok]]].any(1)
    ry, cx = np.nonzero(hit); py = (ry + ns["y0b"]) // S; px = (cx + ns["x0b"]) // S; x0, y0, x1, y1 = MB[view]; o = (px < x0) | (px > x1) | (py < y0) | (py > y1)
    return len(set(zip(py[o].tolist(), px[o].tolist()))), (int(px.min()) - x0, x1 - int(px.max()), int(py.min()) - y0, y1 - int(py.max()))
LAUGH = {v: raster("/tmp/vh/pw/laugh.rough.json", CAMS[v]) for v in ("seat", "close")}; saved = []
for i, (w, nm, st) in enumerate(uniq):
    rr0 = wrong(st, True)[1]; pI = passes(rr0, ("I",)); pAB = passes(rr0)
    print("===== SET %d: wrong %.1f | by picture I (every row a set must keep green at all seven poses): %s | by pictures A and B, the rule as first written: %s | %s | from: %s" % (i + 1, w, "PASSES" if pI else "DOES NOT PASS", "PASSES" if pAB else "DOES NOT PASS",
        "ALL THREE PASS" if pI and pAB else "THE PICTURES PART: not a pass by the rule as first written" if pI != pAB else "NO PICTURE PASSES", nm)); print("   " + counts(st))
    for s in (1, 2, 3, 0): print("   %s (%d) by number: %s" % (SN[s], int(((st == s) & IN4).sum()), " ".join(str(int(v)) for v in PTS[(st == s) & IN4])))
    pm = np.zeros(len(idx), bool); pm[PTS[st > 0]] = True
    for v in ("seat", "close"):
        c, mar = outside(LAUGH[v], pm, v); print("   (a) the laugh's peak, %s: px outside the mouth box that show a triangle with a dark or light corner: %d; the nearest such px inside stands from the box's left %d px, right %d, top %d, bottom %d" % (v, c, mar[0], mar[1], mar[2], mar[3]))
    agree = True
    for N in M:
        for pn in ("I", "A", "B"):
            Wn = window_I(N, st) if pn == "I" else window(N, pn, st); r = rows_of(Wn, WX0, WY0); full = np.asarray(Image.open(M[N]["base"]["A" if pn == "I" else pn][3]).convert("RGB")).copy(); full[WY0:WY1 + 1, WX0:WX1 + 1] = Wn.astype(np.uint8); p = os.path.join(out, "set%d_%s_%s.png" % (i + 1, N, pn)); Image.fromarray(full).save(p)
            t = tree_read(p, M[N]["film"], "set%d_%s_%s" % (i + 1, N, pn)); same = t["row"] == r["row"] and abs(t["R1"] - r["R1"]) < 0.0006 and abs(t["R2"] - r["R2"]) < 0.06 and all(t[k] == r[k] for k in ("U1", "U2", "U3n", "U3m", "U4m", "U4g")); agree = agree and same
            print("   %-4s %s: %s%s" % (N, pn, fmt(r, N, NEED[N]), "" if same else " || THE TREE'S READERS READ OTHERWISE: %s" % json.dumps(t)))
    print("   the tree's own readers on the 21 written pictures read the same numbers: %s" % ("YES" if agree else "NO"))
    saved.append({"wrong": w, "from": nm, "passesByI": bool(pI), "passesByAandB": bool(pAB), "states": {SN[s]: [int(v) for v in PTS[(st == s) & IN4]] for s in range(4)}})
json.dump({"factors": dict(zip(SN, FACT)), "sets": saved}, open(os.path.join(out, "sets.json"), "w"), indent=1)
print("ended after %.0f s; peak memory %d MB" % (time.time() - T_START, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
