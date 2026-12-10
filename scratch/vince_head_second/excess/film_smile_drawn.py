"""film_smile_drawn.py -- Vince's head, FILM, THE SMILE: the fit of film_smile_fit.py set against two DRAWN stills. No make, no draw, no page run, no
head file written; it rules nothing and was asked by no one (done while the lead rules). Usage: film_smile_drawn.py <the placed film file> <scratch>.
WHAT IT READS: the placed pair's draw at the bare rest (/tmp/vh/lower4/drawB) and the second make's draw (/tmp/vh/linepaint3/B_film, the film file
with the 197 painted points) each hold the smile's two stills (seat, close), drawn by the same drawer. The px that differ between them are the 197's
DRAWN px at the smile. They are counted here afresh, inside and outside the mouth box (seat x 606..680, y 350..396; close x 380..815, y 375..655),
as lp_px.py counts them (a px differs if any of its three colours differs by one level or more), and set px by px against the sum's px (px that show
a triangle with a corner among the 197) under fit B of film_smile_fit.py, fitted here again by the same lines.
THE BAR, mailed in Report 256 at 3:26 PM MT before the drawn counts were read, and written here before this tool's numbers:
   the drawn count of px outside the mouth box lies inside the sum's range over the 7 places that held (seat 1 to 17, close 52 to 470), in BOTH
   views; else the fit is named NOT MET and the smile's rows of film_smile_fit.print.txt fall back to UNKNOWN.
SAID PLAINLY: after that mail and before this tool was written I found the drawn counts already standing in a pushed print of my own
(line_paint_3.step2.print.txt, lp_px.py's rows: 9 px from the seat, 281 px from close). This tool counts them afresh and adds what that print has
not: which px they are, set against the sum's own px. No bar is added here for the px-by-px rows; they are reads.
The raster holds the head and its two balls, not the toothpick. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, math, gc, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T0_ = time.time()
SB = open("/tmp/vh/film8/film_band_sum.py").read(); exec(SB[SB.index("import sys, os, io, json"):SB.index("def green(")])
SF = open("/tmp/vh/film8/film_smile_fit.py").read(); exec(SF[SF.index("from scipy.optimize"):SF.index('print("===== (0)')]); exec(SF[SF.index("def WA(s):"):SF.index('print("===== (1)')])
print("film_smile_drawn.py: the placed film file %s, blob %s, %d B" % (glb, blob(glb), os.path.getsize(glb)))
A_DIR = "/tmp/vh/lower4/drawB"; B_DIR = "/tmp/vh/linepaint3/B_film"; RANGE = {"seat": (1, 17), "close": (52, 470)}
KS, TG, TGD = target("smile"); SH = row("seat", "smile")["shapes"]; assert SH == row("close", "smile")["shapes"]; PL = MR.posed(g, SH)[KS]
RV = Rt.from_matrix(Wr[:3, :3].T @ Wl[:3, :3]).as_rotvec()
print("===== THE TWO DRAWS: are they the same still but for the paint")
RB = [json.loads(l) for l in open(os.path.join(B_DIR, "weights.jsonl"))]
for v in VIEWS:
    rb = [r_ for r_ in RB if r_["cell"].endswith("vince_film_%s_smile.png" % v)][0]; pb = {int(k): p for k, p in rb["foldRead"]["fourPx"].items()}
    dd = max(float(np.hypot(pb[k][0] - TGD[v][k][0], pb[k][1] - TGD[v][k][1])) for k in KS)
    print("   smile %s: the two draws' shapes %s; their prints of the five named points stand %.2f px apart at the most; tick %s and %s, action %s and %s" % (v, "EQUAL" if rb["shapes"] == row(v, "smile")["shapes"] else "DIFFER", dd, row(v, "smile")["tick"], rb["tick"], row(v, "smile")["action"], rb["action"]))
a = least_squares(lambda p: res(WA(p[0]), ("seat",)), [1.0]); W_A = WA(float(a.x[0])); cA = (PL @ W_A[:3, :3].T + W_A[:3, 3]).mean(0); SC = np.array([0.01, 0.01, 0.01, 0.001, 0.001, 0.001])
b = least_squares(lambda p: res(turned(W_A, cA, p[:3] * SC[:3], p[3:] * SC[3:]), VIEWS), np.zeros(6)); W_B = turned(W_A, cA, b.x[:3] * SC[:3], b.x[3:] * SC[3:]); fB = far(PL, W_B, TG)
print("===== FIT B, fitted again by film_smile_fit.py's own lines: by the tool's sum the five points stand within: seat %.2f px, close %.2f px; its place in the room (m) %s" % (fB["seat"], fB["close"], " ".join("%.5f" % x for x in W_B[:3, 3])))
d_ = json.load(open(LAUGH)); d_["shapes"] = SH; d_["world"] = [float(x) for x in W_B.T.flatten()]; d_.pop("balls", None); d_.pop("toothpick", None)
os.makedirs(out, exist_ok=True); pose_ = os.path.join(out, "smile_fit.json"); json.dump(d_, open(pose_, "w")); ok = True
span = lambda s: "none" if not s else "x %d..%d, y %d..%d" % (min(p[1] for p in s), max(p[1] for p in s), min(p[0] for p in s), max(p[0] for p in s))
print("===== THE DRAWN PX AGAINST THE SUM'S PX under fit B (a px is named by its row and column in the 1280 x 720 still)")
for v in VIEWS:
    f = "vince_film_%s_smile.png" % v; A = np.asarray(Image.open(os.path.join(A_DIR, f)).convert("RGB")).astype(int); B = np.asarray(Image.open(os.path.join(B_DIR, f)).convert("RGB")).astype(int); assert A.shape == B.shape == (720, 1280, 3)
    df = np.abs(A - B).max(2) > 0; x0, y0, x1, y1 = MB[v]; box = np.zeros(df.shape, bool); box[y0:y1 + 1, x0:x1 + 1] = True
    D_out = set(zip(*[c.tolist() for c in np.nonzero(df & ~box)])); D_in = set(zip(*[c.tolist() for c in np.nonzero(df & box)]))
    ns = raster(glb, pose_, CAMS[v]); fa = far_of(ns, TGD[v]); S = ns["S"]; T0 = ns["T0"]; tid = ns["tid"]; okm = (tid >= 0) & (tid < len(T0)); pm = np.zeros(ns["nHead"], bool); pm[PTS] = True
    hit = np.zeros(tid.shape, bool); hit[okm] = pm[T0[tid[okm]]].any(1); ry, cx = np.nonzero(hit); allp = set(zip(((ry + ns["y0b"]) // S).tolist(), ((cx + ns["x0b"]) // S).tolist()))
    S_out = {p for p in allp if not (x0 <= p[1] <= x1 and y0 <= p[0] <= y1)}; S_in = allp - S_out; del ns; gc.collect()
    lo, hi = RANGE[v]; inside = lo <= len(D_out) <= hi; ok &= inside
    print("   smile %s: fit B by the raster's own sum: the five points within %.2f px" % (v, fa))
    print("      DRAWN: px that differ outside the mouth box: %d (they span %s); inside it: %d (they span %s)" % (len(D_out), span(D_out), len(D_in), span(D_in)))
    print("      THE BAR: the drawn %d outside lies %s the sum's range %d to %d: %s" % (len(D_out), "inside" if inside else "OUTSIDE", lo, hi, "MET" if inside else "NOT MET"))
    print("      SUM under fit B: px outside the box that show a triangle with a corner among the 197: %d (they span %s); inside it: %d (they span %s)" % (len(S_out), span(S_out), len(S_in), span(S_in)))
    print("      OUTSIDE THE BOX, px by px: in both %d; drawn alone %d; the sum's alone %d" % (len(D_out & S_out), len(D_out - S_out), len(S_out - D_out)))
    print("      INSIDE THE BOX, px by px: in both %d; drawn alone %d; the sum's alone %d (a px may show a painted corner's triangle and not differ)" % (len(D_in & S_in), len(D_in - S_in), len(S_in - D_in)))
    AP = np.array(sorted(allp)); far_px = [int(np.abs(AP - np.array(p)).sum(1).min()) for p in sorted((D_out | D_in) - allp)] if allp else []
    print("      of the drawn px that the sum does not hold (%d), the farthest stands %s px (rows and columns added) from a px the sum holds; %d of them stand more than 1 px off" % (len(far_px), max(far_px) if far_px else 0, sum(1 for x in far_px if x > 1)))
    if v == "seat" or len(D_out) <= 40: print("      the drawn px outside the box (row, column): %s" % " ".join("(%d, %d)" % p for p in sorted(D_out)))
print("THE BAR IN BOTH VIEWS: %s" % ("MET: the drawn counts lie inside the sum's ranges; the fit is not named NOT MET by this read" if ok else "NOT MET: the fit is named NOT MET; the smile's rows of film_smile_fit.print.txt fall back to UNKNOWN"))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
