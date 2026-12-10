"""film_smile_fit.py -- Vince's head, FILM: the px outside the mouth box at the drawer's SMILE, BY SUM. No make, no draw, no page run, no head file
written; it rules nothing and was asked by no one (done while the lead rules). Usage: film_smile_fit.py <the placed film file> <scratch folder>.
WHY: film_band_sum.py and film_rule_sum.py left the smile UNKNOWN on film: the drawer's smile is the laugh's action at tick 1,260 with no line, and no
print holds the head's place in the room at that still; under the laugh's place the draw's five named points stood 5.09 px off from the seat and 30.61
from close, under the rest's 12.05 and 72.46. This tool FITS the head's place to the draw's own print of those five points (weights.jsonl of the placed
pair's draw, /tmp/vh/lower4/drawB: points 5798, 5810, 5886, 5887, 5888 in px from the seat and from close, printed to 0.01 px) with the draw's own
shapes of the smile, and then counts by the raster, as film_band_sum.py counts the laugh.
THE BARS, written here before any number:
 (0) the tool's own sum of where a point stands is tried first on the laugh and on the bare rest, whose head places ARE printed: each of the five
     points within 0.05 px of the draw's print in both views, else the tool stops and the smile stays UNKNOWN.
 (1) FIT A, one number: the head's place taken on the one path from the rest's place to the laugh's place (the turn between them taken in parts, the
     shift in the same parts; the part may be under 0 or over 1), fitted to the SEAT's five points alone. It HOLDS if, by the raster's own sum, every
     named point is within 1.0 px of the draw's print in BOTH views; close is then a check the fit did not see.
 (2) FIT B, six numbers: a turn about the five points' middle and a shift, begun at fit A, fitted to both views together. It HOLDS by the same 1.0 px in
     both views; but it is fitted to the points it is checked on, and four of the five points stand within 1.2 px of one another from close, so the
     print does not hold every turn of the head. That is measured, not waved off: from the place that holds (A if A holds, else B) the head is turned
     about the five points' middle, about each of the head's own three axes, both ways, by 4, 2 and 1 degrees (4 degrees is over the 3.79 degrees
     that the laugh's place is turned from the rest's); for each axis and way the widest turn that still keeps the five points within 1.0 px in both
     views is counted too.
 (3) THE SMILE'S ROW for a set and a view is READ only if a fit holds AND the count is the same at the fit and at every turned place that holds; if
     the counts differ the row prints the least and the greatest and stays UNKNOWN between them; if no fit holds the smile stays UNKNOWN.
THE SETS (of the second make's 197 painted film points): the band of 96 (Report 248); FB of film_rule_sum.py (the LOWER side that is not the line's
own OUT and the 34 OUT: 110 painted); the 197 less the 34; the 197. Mouth box: seat x 606..680, y 350..396; close x 380..815, y 375..655.
The raster holds the head and its two balls, not the toothpick. A sum is not a draw. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, math, gc, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T0_ = time.time()
SB = open("/tmp/vh/film8/film_band_sum.py").read(); buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(SB[SB.index("import sys, os, io, json"):SB.index("agree = True; nw = 0")])
exec(SB[SB.index("def outside("):SB.index('print("===== THE LAUGH')])
print("film_smile_fit.py: film_band_sum.py's model run as it stands (%d lines of its print held back); the placed film file %s, blob %s, %d B" % (len(buf.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
FBm = ~((side == "LOWER") & ~own) & ~inQ; assert FBm.sum() == 110 and BAND.sum() == 96
SETS = (("THE BAND OF 96", BAND), ("FB (110)", FBm), ("the 197 less the 34 (163)", ~inQ), ("the 197", np.ones(NP_, bool)))
del M; gc.collect()
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rt
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as MR
g = MR.load(glb); WJ = "/tmp/vh/lower4/drawB/weights.jsonl"; ROWS = [json.loads(l) for l in open(WJ)]; VIEWS = ("seat", "close")
row = lambda v, st: [r_ for r_ in ROWS if r_["cell"].endswith("vince_film_%s_%s.png" % (v, st))][0]
LAUGH = "/tmp/vh/pw/laugh.film.json"; REST = "/tmp/vh/pw/restb.film.json"
world = lambda p: np.array(json.load(open(p))["world"], float).reshape(4, 4).T
Wl = world(LAUGH); Wr = world(REST)


def proj(Pw, cam):
    cv = [float(v) for v in cam.split(",")]; eye = np.array(cv[:3]); f = np.array(cv[3:6]) - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    t = math.tan(math.radians(cv[6]) / 2); v = Pw - eye; Z = v @ f; return np.c_[(v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280, (1 - v @ u / Z / t) / 2 * 720]


def far(Pl, W, tgt, views=VIEWS):
    return {v: float(np.hypot(*(proj(Pl @ W[:3, :3].T + W[:3, 3], CAMS[v]) - tgt[v]).T).max()) for v in views}


def target(st):
    t = {v: named(WJ, "vince_film_%s_%s.png" % (v, st)) for v in VIEWS}; ks = sorted(t["seat"]); assert ks == sorted(t["close"]) and len(ks) == 5, ks
    return ks, {v: np.array([t[v][k] for k in ks], float) for v in VIEWS}, t


print("===== (0) THE TOOL'S OWN SUM TRIED where the head's place is printed (bar: each of the five points within 0.05 px in both views)")
ok0 = True
for st, W in (("laugh", Wl), ("rest", Wr)):
    ks, tg, _ = target(st); sh = row("seat", st)["shapes"]; assert sh == row("close", st)["shapes"]; fa = far(MR.posed(g, sh)[ks], W, tg)
    print("   %s under its printed place: the five points' greatest distance from the draw's print: seat %.3f px, close %.3f px (%s)" % (st, fa["seat"], fa["close"], "inside" if max(fa.values()) <= 0.05 else "OVER 0.05 px"))
    ok0 &= max(fa.values()) <= 0.05
if not ok0:
    print("THE TOOL STOPS: its own sum does not stand within 0.05 px where the place is printed. THE SMILE STAYS UNKNOWN."); sys.exit(0)
KS, TG, TGD = target("smile"); SH = row("seat", "smile")["shapes"]; assert SH == row("close", "smile")["shapes"]; PL = MR.posed(g, SH)[KS]
print("the smile's shapes as the draw printed them (%d): %s" % (len(SH), " ".join("%s %.4f" % kv for kv in SH.items())))
print("the five named points by number: %s; the draw's print, seat: %s; close: %s" % (" ".join(str(k) for k in KS), " ".join("(%.2f, %.2f)" % tuple(p) for p in TG["seat"]), " ".join("(%.2f, %.2f)" % tuple(p) for p in TG["close"])))
fl = far(PL, Wl, TG); fr = far(PL, Wr, TG); print("   the smile's shapes under the laugh's printed place: seat %.2f px, close %.2f px; under the rest's: seat %.2f px, close %.2f px" % (fl["seat"], fl["close"], fr["seat"], fr["close"]))
RV = Rt.from_matrix(Wr[:3, :3].T @ Wl[:3, :3]).as_rotvec(); print("   the laugh's place is turned %.2f degrees from the rest's and shifted %.1f mm" % (math.degrees(np.linalg.norm(RV)), 1000 * np.linalg.norm(Wl[:3, 3] - Wr[:3, 3])))


def WA(s):
    W = np.eye(4); W[:3, :3] = Wr[:3, :3] @ Rt.from_rotvec(s * RV).as_matrix(); W[:3, 3] = (1 - s) * Wr[:3, 3] + s * Wl[:3, 3]; return W


def turned(W0, c, rv, shift=(0, 0, 0)):
    R = Rt.from_rotvec(rv).as_matrix(); W = np.eye(4); W[:3, :3] = R @ W0[:3, :3]; W[:3, 3] = R @ (W0[:3, 3] - c) + c + np.array(shift, float); return W


res = lambda W, views: np.concatenate([(proj(PL @ W[:3, :3].T + W[:3, 3], CAMS[v]) - TG[v]).ravel() for v in views])
print("===== (1) FIT A: one number, the part of the path from the rest's place to the laugh's place; fitted to the SEAT's five points alone")
a = least_squares(lambda p: res(WA(p[0]), ("seat",)), [1.0]); sA = float(a.x[0]); W_A = WA(sA); fA = far(PL, W_A, TG)
print("   the part fitted: %.4f (0 is the rest's place, 1 the laugh's); by the tool's sum the five points stand within: seat %.2f px, close %.2f px" % (sA, fA["seat"], fA["close"]))
print("===== (2) FIT B: six numbers (a turn about the five points' middle and a shift), begun at fit A; fitted to both views together")
cA = (PL @ W_A[:3, :3].T + W_A[:3, 3]).mean(0); SC = np.array([0.01, 0.01, 0.01, 0.001, 0.001, 0.001])
b = least_squares(lambda p: res(turned(W_A, cA, p[:3] * SC[:3], p[3:] * SC[3:]), VIEWS), np.zeros(6)); W_B = turned(W_A, cA, b.x[:3] * SC[:3], b.x[3:] * SC[3:]); fB = far(PL, W_B, TG)
sv = np.linalg.svd(b.jac, compute_uv=False)
print("   fit B is turned %.2f degrees and shifted %.2f mm from fit A; by the tool's sum the five points stand within: seat %.2f px, close %.2f px" % (math.degrees(np.linalg.norm(b.x[:3] * SC[:3])), 1000 * np.linalg.norm(b.x[3:] * SC[3:]), fB["seat"], fB["close"]))
print("   how firmly the print holds the six numbers (px of the 20 printed numbers per 0.01 of a turn in radians or per mm of shift, the six in order, greatest first): %s" % " ".join("%.3f" % v for v in sv))
for nm_, W_ in (("fit A", W_A), ("fit B", W_B)):
    Rr = Rt.from_matrix(W_[:3, :3] @ Wr[:3, :3].T).as_rotvec(); Rl = Rt.from_matrix(W_[:3, :3] @ Wl[:3, :3].T).as_rotvec()
    print("   %s: turned %.2f degrees from the rest's place and %.2f from the laugh's; its own place in the room (m) %s" % (nm_, math.degrees(np.linalg.norm(Rr)), math.degrees(np.linalg.norm(Rl)), " ".join("%.5f" % v for v in W_[:3, 3])))


def count(W, tag):
    d_ = json.load(open(LAUGH)); d_["shapes"] = SH; d_["world"] = [float(x) for x in W.T.flatten()]; d_.pop("balls", None); d_.pop("toothpick", None)
    pose_ = os.path.join(out, "smile_fit.json"); json.dump(d_, open(pose_, "w")); got = {}
    for v in VIEWS:
        ns = raster(glb, pose_, CAMS[v]); fa = far_of(ns, TGD[v]); got[v] = {"far": fa}
        for nm_, m_ in SETS:
            pm = np.zeros(len(idx), bool); pm[PTS[m_]] = True; c, mar = outside(ns, pm, v); got[v][nm_] = (c, mar)
        del ns; gc.collect()
    print("   %s: by the raster's own sum the five points stand within: seat %.2f px, close %.2f px (%s)" % (tag, got["seat"]["far"], got["close"]["far"], "HOLDS" if max(got["seat"]["far"], got["close"]["far"]) <= 1.0 else "over 1.0 px: DOES NOT HOLD"))
    for v in VIEWS:
        for nm_, _ in SETS:
            c, mar = got[v][nm_]; print("      smile %s, %s: px outside the mouth box: %d; the nearest such px inside stands from the box's left %d px, right %d, top %d, bottom %d" % (v, nm_, c, mar[0], mar[1], mar[2], mar[3]))
    return got


print("===== THE FITS BY THE RASTER (the check that rules whether a fit holds) and the px outside the mouth box under each")
GA = count(W_A, "fit A"); GB = count(W_B, "fit B"); holds = lambda G: max(G["seat"]["far"], G["close"]["far"]) <= 1.0
if not holds(GA) and not holds(GB):
    print("NO FIT HOLDS. THE SMILE STAYS UNKNOWN on film by this sum; the counts above are of places that do not hold and are no read.")
    print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)); sys.exit(0)
W_H, G_H, nmH = (W_A, GA, "fit A") if holds(GA) else (W_B, GB, "fit B"); cH = (PL @ W_H[:3, :3].T + W_H[:3, 3]).mean(0); ALL = [(nmH, G_H)]
print("===== (2, the turns) from %s, which holds: the head turned about the five points' middle, about each of the head's own axes, both ways" % nmH)
for ai, an in enumerate(("the head's own x (ear to ear)", "the head's own y (up)", "the head's own z (forward)")):
    for sg in (1, -1):
        used = None
        for deg in (4, 2, 1):
            Wt = turned(W_H, cH, sg * math.radians(deg) * W_H[:3, ai]); ft = far(PL, Wt, TG)
            print("   about %s by %+d degrees: by the tool's sum the five points stand within: seat %.2f px, close %.2f px (%s)" % (an, sg * deg, ft["seat"], ft["close"], "inside 1.0 px" if max(ft.values()) <= 1.0 else "over 1.0 px"))
            if max(ft.values()) <= 1.0: used = (deg, Wt); break
        if used is None: print("   about %s, way %+d: no turn of 1 degree or more keeps the five points within 1.0 px; none counted" % (an, sg)); continue
        Gt = count(used[1], "turned %+d degrees about %s" % (sg * used[0], an))
        if holds(Gt): ALL.append(("%+d deg about %s" % (sg * used[0], an), Gt))
print("===== (3) THE SMILE'S ROWS: the count at %s and the least and greatest over the %d places that hold (the fit and %d turned places)" % (nmH, len(ALL), len(ALL) - 1))
for v in VIEWS:
    for nm_, _ in SETS:
        cs = [G[v][nm_][0] for _, G in ALL]; c0 = G_H[v][nm_][0]
        print("   smile %s, %s: at the fit %d px outside; over the places that hold: least %d, greatest %d: %s" % (v, nm_, c0, min(cs), max(cs), "READ %d" % c0 if min(cs) == max(cs) else "UNKNOWN between %d and %d" % (min(cs), max(cs))))
print("%s; the turned places that hold: %s" % ("fit A holds: close is a check the fit did not see" if holds(GA) else "fit A does NOT hold; fit B holds, fitted to the points it is checked on", "; ".join(n for n, _ in ALL[1:]) or "none"))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
