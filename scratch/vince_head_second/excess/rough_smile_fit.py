"""rough_smile_fit.py -- Vince's head, ROUGH: the px outside the mouth box at the drawer's SMILE for the three nearest sets of Report 252, BY SUM.
No make, no draw, no page run, no head file written; it rules nothing and was asked by no one (done while the lead rules), so that the smile's row
of the lead's B5975 (6) is read before any make exists. Usage: rough_smile_fit.py <the placed rough file> <scratch folder>.
THE WAY, as film_smile_fit.py and film_smile_drawn.py went on film: no print holds the head's place at the drawer's smile; the draw's print holds
four named points (1689, 1698, 1767, 1776) in px from the seat and from close (weights.jsonl of the placed pair's smile draw,
/tmp/vh/linepaint4/S_rough_placed). The head's place is fitted to them; then the px that show a triangle with a corner of a set are counted by the
raster, inside and outside the mouth box (seat x 606..680, y 350..396; close x 380..815, y 375..655). The fourth make's smile draw
(/tmp/vh/linepaint4/S_rough, the 133 points) against the placed pair's gives the 133's DRAWN px (a px differs if any of its three colours differs by
one level or more), set px by px against the sum's.
THE BARS, written here before any number:
 (0) the tool's own sum of where a point stands, tried on the laugh and on the bare rest, whose head places ARE printed (the fourth make's draw
     /tmp/vh/linepaint4/B_rough): each named point within 0.05 px of the draw's print in both views, else the tool stops and the smile stays UNKNOWN.
 (1) FIT A (one number: the part of the path from the rest's place to the laugh's, fitted to the SEAT alone) or FIT B (six numbers: a turn about the
     named points' middle and a shift, begun at A, fitted to both views) HOLDS if by the raster's own sum every named point is within 1.0 px of the
     draw's print in both views. A is used if it holds, else B.
 (2) THE DRAWN CHECK of a place: of the px that differ between the two drawn smile stills, none stands more than 1 px (rows and columns added) from
     a px that the sum holds for the 133, in both views. A place is ALLOWED if it holds by (1) and passes (2).
 (3) THE TURNS: from the fit the head is turned about the named points' middle, about each of the head's own three axes, both ways, by 4, 2 and 1
     degrees; for each axis and way the widest turn that is ALLOWED is counted too.
 (4) A SET'S ROW at the smile is READ only if the fit is ALLOWED and the count is the same at every allowed place; if the counts differ the row
     prints the least and the greatest and stays UNKNOWN between them; if the fit is not allowed rough's smile stays UNKNOWN.
THE SETS (rough, of the fourth make's 133 painted points; by number from line_set_search.print.txt's own lines in /tmp/vh/fifth/search2.out):
 the 133 (the fourth make; SL of Report 252 paints the same 133 points, 41 of them lighter, so its px are the 133's); S132 (the 133 less 1761);
 S92 (the 41 LOWER-side points that are not the line's own OUT).
The raster holds the head and its two balls, not the toothpick. A sum is not a draw. Run from the clone under ulimit -v 3000000 with python3 -B.
No line is cut."""
import sys, os, io, json, math, gc, contextlib, resource, time, subprocess
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; T0_ = time.time()
glb, out = sys.argv[1:3]; assert "references/approved" not in glb and os.path.abspath(out).startswith(("/tmp/", "/dev/shm/")); os.makedirs(out, exist_ok=True)
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; MB = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}; VIEWS = ("seat", "close")
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rt
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as MR
g = MR.load(glb); LP4 = "/tmp/vh/linepaint4"; LAUGH = "/tmp/vh/pw/laugh.rough.json"; REST = "/tmp/vh/pw/restb.rough.json"
world = lambda p: np.array(json.load(open(p))["world"], float).reshape(4, 4).T
Wl = world(LAUGH); Wr = world(REST)
print("rough_smile_fit.py: the placed rough file %s, blob %s, %d B" % (glb, blob(glb), os.path.getsize(glb)))
REC4 = sorted(int(v) for v in json.load(open(LP4 + "/line_paint4.record.json"))["rough"]["painted"]); assert len(REC4) == 133
SO = open("/tmp/vh/fifth/search2.out").read().splitlines()


def set_of(n_set, tag):
    i = [k for k, l in enumerate(SO) if l.startswith("===== SET %d:" % n_set)]; assert len(i) == 1, (n_set, len(i))
    l = [x for x in SO[i[0] + 1:i[0] + 8] if x.startswith("   " + tag + " by number:")]; assert len(l) == 1, (n_set, tag, len(l)); return sorted(int(v) for v in l[0].split("by number:")[1].split())


S132 = set_of(2, "DARK (132)"); S92 = set_of(3, "DARK (92)"); O41 = set_of(3, "OUT (41)"); assert len(S132) == 132 and len(S92) == 92 and len(O41) == 41
assert set(S132) <= set(REC4) and set(REC4) - set(S132) == {1761} and set(S92) | set(O41) == set(REC4) and not set(S92) & set(O41)
SETS = (("the 133 (the fourth make; SL)", REC4), ("S132", S132), ("S92", S92))


def rows(wj): return [json.loads(l) for l in open(wj)]
def row(rs, v, st): return [r_ for r_ in rs if r_["cell"].endswith("vince_rough_%s_%s.png" % (v, st))][0]
def proj(Pw, cam):
    cv = [float(v) for v in cam.split(",")]; eye = np.array(cv[:3]); f = np.array(cv[3:6]) - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    t = math.tan(math.radians(cv[6]) / 2); v = Pw - eye; Z = v @ f; return np.c_[(v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280, (1 - v @ u / Z / t) / 2 * 720]


def target(rs, st):
    t = {v: {int(k): p for k, p in row(rs, v, st)["foldRead"]["fourPx"].items()} for v in VIEWS}; ks = sorted(t["seat"]); assert ks == sorted(t["close"]) and len(ks) == 4, ks
    return ks, {v: np.array([t[v][k] for k in ks], float) for v in VIEWS}, t


def far(Pl, W, tgt): return {v: float(np.hypot(*(proj(Pl @ W[:3, :3].T + W[:3, 3], CAMS[v]) - tgt[v]).T).max()) for v in VIEWS}
def raster(pose, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


print("===== (0) THE TOOL'S OWN SUM TRIED where the head's place is printed (bar: each named point within 0.05 px in both views)")
RB = rows(LP4 + "/B_rough/weights.jsonl"); ok0 = True
for st, W in (("laugh", Wl), ("rest", Wr)):
    ks, tg, _ = target(RB, st); sh = row(RB, "seat", st)["shapes"]; assert sh == row(RB, "close", st)["shapes"]; fa = far(MR.posed(g, sh)[ks], W, tg)
    print("   %s under its printed place: the four points' greatest distance from the draw's print: seat %.3f px, close %.3f px (%s)" % (st, fa["seat"], fa["close"], "inside" if max(fa.values()) <= 0.05 else "OVER 0.05 px")); ok0 &= max(fa.values()) <= 0.05
if not ok0:
    print("THE TOOL STOPS: its own sum does not stand within 0.05 px where the place is printed. ROUGH'S SMILE STAYS UNKNOWN."); sys.exit(0)
RP = rows(LP4 + "/S_rough_placed/weights.jsonl"); RM = rows(LP4 + "/S_rough/weights.jsonl"); KS, TG, TGD = target(RP, "smile"); _, TGm, _ = target(RM, "smile"); SH = row(RP, "seat", "smile")["shapes"]
assert SH == row(RP, "close", "smile")["shapes"]; PL = MR.posed(g, SH)[KS]
print("the two draws (the placed pair's, the fourth make's): shapes %s; their prints of the four named points stand %.2f px apart at the most; tick %s and %s, action %s and %s" % ("EQUAL" if SH == row(RM, "seat", "smile")["shapes"] == row(RM, "close", "smile")["shapes"] else "DIFFER", max(float(np.hypot(*(TG[v] - TGm[v]).T).max()) for v in VIEWS), row(RP, "seat", "smile")["tick"], row(RM, "seat", "smile")["tick"], row(RP, "seat", "smile")["action"], row(RM, "seat", "smile")["action"]))
print("the four named points by number: %s; the draw's print, seat: %s; close: %s" % (" ".join(str(k) for k in KS), " ".join("(%.2f, %.2f)" % tuple(p) for p in TG["seat"]), " ".join("(%.2f, %.2f)" % tuple(p) for p in TG["close"])))
fl = far(PL, Wl, TG); fr = far(PL, Wr, TG); print("   the smile's shapes under the laugh's printed place: seat %.2f px, close %.2f px; under the rest's: seat %.2f px, close %.2f px" % (fl["seat"], fl["close"], fr["seat"], fr["close"]))
RV = Rt.from_matrix(Wr[:3, :3].T @ Wl[:3, :3]).as_rotvec()


def WA(s):
    W = np.eye(4); W[:3, :3] = Wr[:3, :3] @ Rt.from_rotvec(s * RV).as_matrix(); W[:3, 3] = (1 - s) * Wr[:3, 3] + s * Wl[:3, 3]; return W


def turned(W0, c, rv, shift=(0, 0, 0)):
    R = Rt.from_rotvec(rv).as_matrix(); W = np.eye(4); W[:3, :3] = R @ W0[:3, :3]; W[:3, 3] = R @ (W0[:3, 3] - c) + c + np.array(shift, float); return W


res = lambda W, views: np.concatenate([(proj(PL @ W[:3, :3].T + W[:3, 3], CAMS[v]) - TG[v]).ravel() for v in views])
a = least_squares(lambda p: res(WA(p[0]), ("seat",)), [1.0]); sA = float(a.x[0]); W_A = WA(sA); fA = far(PL, W_A, TG)
print("===== (1) FIT A: the part fitted %.4f (0 is the rest's place, 1 the laugh's); by the tool's sum the four points stand within: seat %.2f px, close %.2f px" % (sA, fA["seat"], fA["close"]))
cA = (PL @ W_A[:3, :3].T + W_A[:3, 3]).mean(0); SC = np.array([0.01, 0.01, 0.01, 0.001, 0.001, 0.001])
b = least_squares(lambda p: res(turned(W_A, cA, p[:3] * SC[:3], p[3:] * SC[3:]), VIEWS), np.zeros(6)); W_B = turned(W_A, cA, b.x[:3] * SC[:3], b.x[3:] * SC[3:]); fB = far(PL, W_B, TG)
print("===== (1) FIT B: turned %.2f degrees and shifted %.2f mm from fit A; by the tool's sum the four points stand within: seat %.2f px, close %.2f px" % (math.degrees(np.linalg.norm(b.x[:3] * SC[:3])), 1000 * np.linalg.norm(b.x[3:] * SC[3:]), fB["seat"], fB["close"]))
print("   how firmly the print holds the six numbers (px of the 16 printed numbers per 0.01 of a turn in radians or per mm of shift, the six in order, greatest first): %s" % " ".join("%.3f" % v for v in np.linalg.svd(b.jac, compute_uv=False)))
DRAWN = {}
for v in VIEWS:
    f = "vince_rough_%s_smile.png" % v; A = np.asarray(Image.open(LP4 + "/S_rough_placed/" + f).convert("RGB")).astype(int); B = np.asarray(Image.open(LP4 + "/S_rough/" + f).convert("RGB")).astype(int); assert A.shape == B.shape == (720, 1280, 3)
    DRAWN[v] = set(zip(*[c.tolist() for c in np.nonzero(np.abs(A - B).max(2) > 0)]))
inbox = lambda p, v: MB[v][0] <= p[1] <= MB[v][2] and MB[v][1] <= p[0] <= MB[v][3]
span = lambda s: "none" if not s else "x %d..%d, y %d..%d" % (min(p[1] for p in s), max(p[1] for p in s), min(p[0] for p in s), max(p[0] for p in s))
print("===== THE DRAWN PX (the fourth make's smile still against the placed pair's, the 133)")
for v in VIEWS: print("   smile %s: px that differ outside the mouth box: %d; inside it: %d; they span %s" % (v, sum(1 for p in DRAWN[v] if not inbox(p, v)), sum(1 for p in DRAWN[v] if inbox(p, v)), span(DRAWN[v])))


def count(W, tag):
    d_ = json.load(open(LAUGH)); d_["shapes"] = SH; d_["world"] = [float(x) for x in W.T.flatten()]; d_.pop("balls", None); d_.pop("toothpick", None)
    pose_ = os.path.join(out, "smile_fit.json"); json.dump(d_, open(pose_, "w")); got = {}
    for v in VIEWS:
        ns = raster(pose_, CAMS[v]); S = ns["S"]; n = ns["nHead"]; Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S
        fa = max(float(np.hypot(Xp[k] - p[0], Yp[k] - p[1])) for k, p in TGD[v].items()); T0 = ns["T0"]; tid = ns["tid"]; okm = (tid >= 0) & (tid < len(T0)); got[v] = {"far": fa}
        for nm_, pts in SETS:
            pm = np.zeros(n, bool); pm[pts] = True; hit = np.zeros(tid.shape, bool); hit[okm] = pm[T0[tid[okm]]].any(1); ry, cx = np.nonzero(hit)
            allp = set(zip(((ry + ns["y0b"]) // S).tolist(), ((cx + ns["x0b"]) // S).tolist())); o = {p for p in allp if not inbox(p, v)}; x0, y0, x1, y1 = MB[v]
            got[v][nm_] = (len(o), len(allp) - len(o), (min(p[1] for p in allp) - x0, x1 - max(p[1] for p in allp), min(p[0] for p in allp) - y0, y1 - max(p[0] for p in allp)))
            if pts is REC4:
                AP = np.array(sorted(allp)); off = [int(np.abs(AP - np.array(p)).sum(1).min()) for p in sorted(DRAWN[v] - allp)]
                got[v]["drawn"] = (len(DRAWN[v] & allp), len(DRAWN[v] - allp), len(allp - DRAWN[v]), max(off) if off else 0, sum(1 for x in off if x > 1))
        del ns; gc.collect()
    h1 = max(got["seat"]["far"], got["close"]["far"]) <= 1.0; h2 = got["seat"]["drawn"][4] == 0 and got["close"]["drawn"][4] == 0; got["allowed"] = h1 and h2
    print("   %s: (1) by the raster's own sum the four points stand within: seat %.2f px, close %.2f px (%s)" % (tag, got["seat"]["far"], got["close"]["far"], "HOLDS" if h1 else "over 1.0 px: DOES NOT HOLD"))
    for v in VIEWS:
        d = got[v]["drawn"]; print("      (2) smile %s, the 133, drawn px against the sum's px: in both %d; drawn alone %d; the sum's alone %d; of the drawn alone the farthest stands %d px from a px of the sum; %d stand more than 1 px off (%s)" % (v, d[0], d[1], d[2], d[3], d[4], "passes" if d[4] == 0 else "DOES NOT PASS"))
    for v in VIEWS:
        for nm_, _ in SETS:
            c, ci, mar = got[v][nm_]; print("      smile %s, %s: px outside the mouth box: %d; inside it: %d; the nearest such px inside stands from the box's left %d px, right %d, top %d, bottom %d" % (v, nm_, c, ci, mar[0], mar[1], mar[2], mar[3]))
    print("      this place is %s" % ("ALLOWED" if got["allowed"] else "NOT ALLOWED")); return got


print("===== THE FITS BY THE RASTER")
GA = count(W_A, "fit A"); hA = max(GA["seat"]["far"], GA["close"]["far"]) <= 1.0
if hA: W_H, G_H, nmH = W_A, GA, "fit A"
else: W_H, G_H, nmH = W_B, count(W_B, "fit B"), "fit B"
if not G_H["allowed"]:
    print("THE FIT (%s) IS NOT ALLOWED. ROUGH'S SMILE STAYS UNKNOWN by this sum; the counts above are no read." % nmH)
    print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024)); sys.exit(0)
cH = (PL @ W_H[:3, :3].T + W_H[:3, 3]).mean(0); ALL = [(nmH, G_H)]
print("===== (3) THE TURNS from %s: the head turned about the four points' middle, about each of the head's own axes, both ways" % nmH)
for ai, an in enumerate(("the head's own x (ear to ear)", "the head's own y (up)", "the head's own z (forward)")):
    for sg in (1, -1):
        for deg in (4, 2, 1):
            Wt = turned(W_H, cH, sg * math.radians(deg) * W_H[:3, ai]); ft = far(PL, Wt, TG)
            if max(ft.values()) > 1.0: print("   about %s by %+d degrees: by the tool's sum the four points stand within: seat %.2f px, close %.2f px (over 1.0 px; not counted)" % (an, sg * deg, ft["seat"], ft["close"])); continue
            Gt = count(Wt, "turned %+d degrees about %s" % (sg * deg, an))
            if Gt["allowed"]: ALL.append(("%+d deg about %s" % (sg * deg, an), Gt)); break
        else: print("   about %s, way %+d: no turn of 1 degree or more is allowed" % (an, sg))
print("===== (4) THE SMILE'S ROWS ON ROUGH: the count at %s and the least and greatest over the %d allowed places (the fit and %d turned places)" % (nmH, len(ALL), len(ALL) - 1))
for v in VIEWS:
    for nm_, _ in SETS:
        cs = [G[v][nm_][0] for _, G in ALL]; c0 = G_H[v][nm_][0]; ml = min(G[v][nm_][2][0] for _, G in ALL); mt = min(G[v][nm_][2][2] for _, G in ALL); mr = min(G[v][nm_][2][1] for _, G in ALL); mb = min(G[v][nm_][2][3] for _, G in ALL)
        print("   smile %s, %s: at the fit %d px outside; over the allowed places: least %d, greatest %d: %s; the nearest inside over them stands from the box's left %d px, right %d, top %d, bottom %d" % (v, nm_, c0, min(cs), max(cs), "READ %d" % c0 if min(cs) == max(cs) else "UNKNOWN between %d and %d" % (min(cs), max(cs)), ml, mr, mt, mb))
print("the allowed places: %s; %s" % ("; ".join(n for n, _ in ALL), "fit A holds: close is a check the fit did not see" if hA else "fit A does not hold; fit B is fitted to the points it is checked on, and the drawn px are the check it did not see"))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
