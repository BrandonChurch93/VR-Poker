#!/usr/bin/env python3
"""trough_bars.py <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <pair before> <pair after>
                  <a COPY of F2's rest> <work folder> <out print txt> <out record json>

The rows of the trough's trial's bars (Report 246, lead's B4793 (6)): read, drawn and counted in one run from one
commit. It writes no head file and places nothing; it never opens a file inside references/approved.
FORM, read back from the two pairs' own files (trough_form.py's reader, chord and side walls, the same words; the side
easing 12 mm names which columns held the whole share): (a) bytes and points, every shape's rows, triangles, parts,
the other points' places, the moved points' across and up; (b) the deepest depth in the columns with the whole share,
before and after, each from its own file's chord; (c) the greatest sideways slope at the nose's side, the ear's side
and in the columns with the whole share; (d) the moved points with y over -14 mm in the file's own space (the print's
columns count y from there; each eyeball's own y is printed) and whether every move is forward alone.
LIT: both pairs drawn by proofb29.mjs (Vince, line C6.21, preset hand.before-draw, 1280 by 720, the eye 0,1.25,0.898
aimed at -0.827,1.26,0, 13.3 degrees), film and rough, at rest and at the laugh 60 ticks after its start; at most
two draws at a time. Rows (e), (f), (g) by trough_lit.py on the rest stills and the copy; row (h): the px that differ
by more than 8 in any channel between the two pairs' stills outside the cut [280, 150, 920, 420], and inside it."""
import hashlib, json, os, re, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT
game, drawer, before, after, copy, work, outp, outr = sys.argv[1:9]; assert "references/approved" not in os.path.realpath(copy); EASE = 12.0; CUT = (280, 150, 920, 420)
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
lines = []
def say(s): print(s); lines.append(s)
blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
say("trough_bars.py at %s, %s, headMirrored false; before: %s; after: %s" % (now, "zero +changes" if ch == 0 else "+%d changes" % ch, before, after))
YS = np.arange(-4.0, -50.01, -0.5); DS = np.arange(-12, 20.01, 1.0)
def hull(y, z):
    keep = []
    for i in range(len(y)):
        while len(keep) >= 2:
            a, b = keep[-2], keep[-1]
            if (z[b] - z[a]) * (y[i] - y[a]) - (z[i] - z[a]) * (y[b] - y[a]) >= 0: keep.pop()
            else: break
        keep.append(i)
    return np.interp(-y, -y[keep], z[keep])
def reader(P, part, tri):
    ti = np.nonzero((part[tri] == 0).all(1))[0]; Aa, B, C = P[tri[ti, 0]], P[tri[ti, 1]], P[tri[ti, 2]]; fr = np.cross(B - Aa, C - Aa)[:, 2] > 0; ti, Aa, B, C = ti[fr], Aa[fr], B[fr], C[fr]
    den = (B[:, 1] - C[:, 1]) * (Aa[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (Aa[:, 1] - C[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1); lo = np.minimum(np.minimum(Aa, B), C); hi = np.maximum(np.maximum(Aa, B), C)
    def column(x):
        c = np.nonzero(ok & (lo[:, 0] <= x) & (hi[:, 0] >= x) & (hi[:, 1] >= YS.min()) & (lo[:, 1] <= YS.max()))[0]; z = np.full(len(YS), np.nan)
        for j, y in enumerate(YS):
            la = ((B[c, 1] - C[c, 1]) * (x - C[c, 0]) + (C[c, 0] - B[c, 0]) * (y - C[c, 1])) / den[c]; lb = ((C[c, 1] - Aa[c, 1]) * (x - C[c, 0]) + (Aa[c, 0] - C[c, 0]) * (y - C[c, 1])) / den[c]; lc = 1 - la - lb; m = (la >= 0) & (lb >= 0) & (lc >= 0)
            if m.any(): z[j] = (la[m] * Aa[c[m], 2] + lb[m] * B[c[m], 2] + lc[m] * C[c[m], 2]).max()
        return z
    return column
def chord(z, ex_z):
    good = ~np.isnan(z) & (z > ex_z); up = good & (YS <= -4) & (YS >= -20); dn = good & (YS <= -34) & (YS >= -50)
    if not up.any() or not dn.any(): return np.full(len(YS), np.nan)
    a = np.nonzero(up)[0][np.argmax(z[up])]; b = np.nonzero(dn)[0][np.argmax(z[dn])]; s = np.arange(a, b + 1); s = s[good[s]]; o = np.full(len(YS), np.nan); o[s] = hull(YS[s], z[s]); return o
def grid(P, part, tri, e, side):
    column = reader(P, part, tri); xs = e[0] + DS * side; Z = np.array([column(x) for x in xs]); CH = np.array([chord(z, e[2]) for z in Z]); return Z, CH - Z
def walls(Z, D0, cols):
    best = 0.0
    for k in cols:
        if k + 1 >= len(Z): continue
        m = (np.nan_to_num(D0[k]) > 0.5) & (np.nan_to_num(D0[k + 1]) > 0.5) & ~np.isnan(Z[k]) & ~np.isnan(Z[k + 1])
        if m.any(): best = max(best, float(np.degrees(np.arctan(np.abs(Z[k + 1][m] - Z[k][m]))).max()))
    return best
rec = {"what": "the rows of the trough's trial's bars; nothing placed", "commit": now, "changes": "zero +changes" if ch == 0 else "+%d changes" % ch, "headMirrored": False, "sideEasingMm": EASE, "cutPx": list(CUT), "form": {}, "lit": {}, "px": {}, "bars": {}}
ease = np.clip(np.minimum(DS - DS.min(), DS.max() - DS) / EASE, 0, 1); full = np.nonzero(ease >= 1)[0]; nose = np.nonzero((ease < 1) & (DS < 4))[0]; ear = np.nonzero((ease < 1) & (DS > 4))[0]; ear = ear[ear < len(DS) - 1]
okA = okB = okC = okD = True; say("\nFORM, read back from the files")
for tier, bytes_, pts in (("film", 9990576, 28273), ("rough", 3540812, 7439)):
    fb, fa = "%s/vince-head.%s.glb" % (before, tier), "%s/vince-head.%s.glb" % (after, tier); gb, ga = LT.load(fb), LT.load(fa); raw = open(fa, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl])
    eyes = {n["name"]: np.array(n["translation"]) * 1000 for n in G["nodes"] if n.get("name", "").startswith("eyeball_")}; Pb, Pa = gb["P"] * 1000, ga["P"] * 1000; part, tri = gb["part"], gb["tri"]; moved = (ga["P"] != gb["P"]).any(1); dz = Pa[:, 2] - Pb[:, 2]
    same = {"everyShapesRows": set(ga["T"]) == set(gb["T"]) and all(np.array_equal(ga["T"][k], gb["T"][k]) for k in gb["T"]), "triangles": bool(np.array_equal(ga["tri"], gb["tri"])), "parts": bool(np.array_equal(ga["part"], gb["part"])), "acrossAndUpOfTheMoved": bool(np.array_equal(ga["P"][moved][:, :2], gb["P"][moved][:, :2]))}
    a_ok = os.path.getsize(fa) == bytes_ and os.path.getsize(fb) == bytes_ and len(Pa) == pts and all(same.values()); okA &= a_ok; hi = moved & (Pb[:, 1] > -14); fwd = bool((dz[moved] > 0).all()); d_ok = fwd and (not hi.any() or dz[hi].max() <= 0.5); okD &= d_ok
    r = {"blobBefore": blob(fb), "blobAfter": blob(fa), "bytesBeforeAndAfter": [os.path.getsize(fb), os.path.getsize(fa)], "points": int(len(Pa)), "pointsMoved": int(moved.sum()), "greatestMoveMm": round(float(dz.max()), 3), "readBackTheSame": same, "movedWithYOverMinus14": int(hi.sum()), "theirGreatestMoveMm": round(float(dz[hi].max()), 3) if hi.any() else 0, "everyMoveForwardAlone": fwd, "eyes": {}}
    say("== %s: before blob %s (%d B), after blob %s (%d B), %d points; %d points moved, greatest %.3f mm; read back the same: %s -> (a) %s" % (tier, r["blobBefore"], r["bytesBeforeAndAfter"][0], r["blobAfter"], r["bytesBeforeAndAfter"][1], len(Pa), moved.sum(), dz.max(), json.dumps(same), "MET" if a_ok else "NOT MET"))
    say("   (d) moved points with y over -14 mm: %d, their greatest move %.3f mm (bar 0.5); every move forward alone: %s -> %s" % (hi.sum(), r["theirGreatestMoveMm"], fwd, "MET" if d_ok else "NOT MET"))
    for name, e in sorted(eyes.items()):
        side = 1 if e[0] > 0 else -1; Z, D = grid(Pb, part, tri, e, side); Z2, D2 = grid(Pa, part, tri, e, side); b0, b1 = float(np.nanmax(D[full])), float(np.nanmax(D2[full])); w = {"theNosesSide": [walls(Z, D, nose), walls(Z2, D, nose)], "theEarsSide": [walls(Z, D, ear), walls(Z2, D, ear)], "theColumnsWithTheWholeShare": [walls(Z, D, full[:-1]), walls(Z2, D, full[:-1])]}
        b_ok = b0 - b1 >= 2.5; c_ok = all(v[1] - v[0] <= 4.0 for v in w.values()); okB &= b_ok; okC &= c_ok
        r["eyes"][name] = {"eyeballsMiddleMm": [round(float(v), 2) for v in e], "deepestMmInTheColumnsWithTheWholeShare": [round(b0, 2), round(b1, 2)], "deepestMmOverAllColumns": [round(float(np.nanmax(D)), 2), round(float(np.nanmax(D2)), 2)], "sideWallDeg": {k: [round(v[0], 1), round(v[1], 1)] for k, v in w.items()}}
        say("   %s (its middle at x %.1f, y %.1f, z %.1f mm): (b) deepest in the columns with the whole share %.2f -> %.2f mm, falls %.2f (bar 2.5) -> %s; over all columns %.2f -> %.2f; (c) sideways slope, nose's side %.1f -> %.1f, ear's side %.1f -> %.1f, whole share %.1f -> %.1f deg, greatest rise %+.1f (bar 4.0) -> %s" % (name, e[0], e[1], e[2], b0, b1, b0 - b1, "MET" if b_ok else "NOT MET", np.nanmax(D), np.nanmax(D2), w["theNosesSide"][0], w["theNosesSide"][1], w["theEarsSide"][0], w["theEarsSide"][1], w["theColumnsWithTheWholeShare"][0], w["theColumnsWithTheWholeShare"][1], max(v[1] - v[0] for v in w.values()), "MET" if c_ok else "NOT MET"))
    rec["form"][tier] = r
# the draws
os.makedirs(work, exist_ok=True); subprocess.check_call(["cp", os.path.realpath(drawer), os.path.join(game, "pipeline/mouth/proofb29.mjs")]); rec["drawer"] = {"file": "the mouth's builder's proofb29.mjs, not in this tree", "sha256": hashlib.sha256(open(drawer, "rb").read()).hexdigest()}; rec["gamesCommit"] = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=game, text=True).strip()
jobs = [(lot, pair, tier, face) for face in ("rest", "laugh") for lot, pair in (("before", before), ("after", after)) for tier in ("film", "rough")]; still = {}
for i in range(0, len(jobs), 2):
    procs = []
    for lot, pair, tier, face in jobs[i:i + 2]:
        o = os.path.join(work, "%s.%s" % (lot, face)); os.makedirs(o, exist_ok=True); a = ["node", "pipeline/mouth/proofb29.mjs", "--man", "Vince", "--tiers", tier, "--views", "cam", "--line", "C6.21", "--head", os.path.abspath("%s/vince-head.%s.glb" % (pair, tier)), "--preset", "hand.before-draw", "--w", "1280", "--h", "720", "--cam", "0,1.25,0.898,-0.827,1.26,0,13.3", "--out", o] + (["--faces", "rest"] if face == "rest" else ["--faces", "laugh", "--ticks", "60"])
        procs.append(subprocess.Popen(a, cwd=game, stdout=open(os.path.join(work, "%s.%s.%s.log" % (lot, face, tier)), "w"), stderr=subprocess.STDOUT)); still[(lot, tier, face)] = os.path.join(o, "vince_%s_cam_%s.png" % (tier, "rest" if face == "rest" else "laugh_t60"))
    for q in procs: assert q.wait() == 0, "a draw fell over: no row goes out"
for k, f in still.items(): assert os.path.getsize(f) > 0, f
rec["stills"] = {"%s.%s.%s" % k: {"file": f, "bytes": os.path.getsize(f), "sha256": hashlib.sha256(open(f, "rb").read()).hexdigest()} for k, f in still.items()}
# lit
say("\nLIT, trough_lit.py on the rest stills at 13.3 degrees and on the copy (sha256 %s)" % hashlib.sha256(open(copy, "rb").read()).hexdigest())
args = ["%s.%s=%s:game" % (lot, tier, still[(lot, tier, "rest")]) for tier in ("film", "rough") for lot in ("before", "after")] + ["copy=%s:copy" % copy]
txt = subprocess.check_output([sys.executable, "-B", os.path.join(HERE, "scratch/trough_lit.py")] + args, text=True); cur = None; N = {}
for l in txt.splitlines():
    say("   " + l)
    if not l.startswith("  "): cur = l.split(":")[0]; continue
    eye = "left" if "picture's left" in l else "right"; g = lambda p: float(re.search(p, l).group(1))
    N[(cur, eye)] = {"1": g(r"\(1\) the darkest row over the ridge ([0-9.]+)"), "2": g(r"\(2\) the mean between rim and ridge over the ridge ([0-9.]+)"), "3": g(r"\(3\) the share of those rows under half the ridge ([0-9.]+)"), "5": g(r"\(5\) the greatest step between neighbouring rows from the rim to the darkest row ([0-9.]+)")}
okE = okF = okG = True
for tier in ("film", "rough"):
    for eye in ("left", "right"):
        b, a, c = N[("before." + tier, eye)], N[("after." + tier, eye)], N[("copy", eye)]; e_ok = a["2"] - b["2"] >= 0.10 and a["2"] <= c["2"]; f_ok = a["3"] < b["3"]; g_ok = a["1"] >= b["1"] and a["5"] <= b["5"] + 0.02; okE &= e_ok; okF &= f_ok; okG &= g_ok
        rec["lit"]["%s.%s" % (tier, eye)] = {"before": b, "after": a, "copy": c, "e": e_ok, "f": f_ok, "g": g_ok}
        say("%s, the picture's %s eye: (e) number (2) %.3f -> %.3f, rises %+.3f (bar 0.10), the copy's %.3f -> %s; (f) number (3) %.2f -> %.2f -> %s; (g) number (1) %.3f -> %.3f, number (5) %.3f -> %.3f (bar: not over %.3f) -> %s" % (tier, eye, b["2"], a["2"], a["2"] - b["2"], c["2"], "MET" if e_ok else "NOT MET", b["3"], a["3"], "MET" if f_ok else "NOT MET", b["1"], a["1"], b["5"], a["5"], b["5"] + 0.02, "MET" if g_ok else "NOT MET"))
# px
say("\nPX, the two pairs' stills against each other, more than 8 in any channel; the cut [%d, %d, %d, %d]" % CUT); okH = True
for face in ("rest", "laugh"):
    for tier in ("film", "rough"):
        A_ = np.asarray(Image.open(still[("before", tier, face)]).convert("RGB")).astype(int); B_ = np.asarray(Image.open(still[("after", tier, face)]).convert("RGB")).astype(int); d = np.abs(A_ - B_).max(2) > 8; inside = np.zeros_like(d); inside[CUT[1]:CUT[3], CUT[0]:CUT[2]] = True; o_ = int((d & ~inside).sum()); i_ = int((d & inside).sum()); okH &= o_ == 0
        ys, xs = np.nonzero(d); box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if d.any() else None; rec["px"]["%s.%s" % (face, tier)] = {"outsideTheCut": o_, "insideTheCut": i_, "boxOfAllThatDiffer": box}
        say("%s, %s: outside the cut %d px, inside %d px; the box of all that differ %s" % (face, tier, o_, i_, box))
say("(h) -> %s" % ("MET" if okH else "NOT MET"))
rec["bars"] = {"a": bool(okA), "b": bool(okB), "c": bool(okC), "d": bool(okD), "e": bool(okE), "f": bool(okF), "g": bool(okG), "h": bool(okH), "i": "the gate, read elsewhere"}
say("\nTHE BARS: " + ", ".join("(%s) %s" % (k, "MET" if v else "NOT MET") for k, v in rec["bars"].items() if k != "i") + "; (i) is the gate's and is not read here")
open(outp, "w").write("\n".join(lines) + "\n"); json.dump(rec, open(outr, "w"), indent=1)
