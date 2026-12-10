"""film_band_sum.py <placed film head file> <scratch folder in /tmp or /dev/shm>
A SUM FOR FILM (the lead's B5975 (8)), no make, no draw, no head file written; it rules nothing. THE BAND OF 96: the second make's 197 painted film
points (line_paint2.py's record) less F, the 74 that feed the px under the line's row in the 14 columns of film's U4 that rose at the bare rest
(film_u4_feed.out, "F by number"), and less the 34 whose triangles show outside the mouth box at the laugh (box.out, "film Q by number"); 7 are in
both, 96 are left. Asked: how film's rows read with the band at both rests (the join's rest C and the bare rest), U4 by its middle and its greatest
among them, and the px outside the mouth box at the laugh and the smile.

THE SUM (line_set_search2.py's lines, shade_sum.py's raster, 8 x 8 cells a px, the light and the stick not drawn): the placed film file is laid in
the page's pose and rastered from the seat; a px's unlit colour is the texel times the points' COLOR_0 over its cells. A point of the band has the
SECOND make's colour of it (read from the second make's film file), every other point the placed file's. Over the seat's mouth box x 606..680,
y 350..396, at each rest, three pictures of the seat's rest still:
  A  the held still of the PLACED pair, each px's three colours changed in linear light by the ratio of its unlit colour with the band to its unlit
     colour with no paint;
  B  the DRAWN still of the SECOND make's film (197 dark: at C /tmp/vh/linepaint2/J_C_film, at the bare rest /tmp/vh/linepaint3/B_film, whose film
     file is the second make's), changed by the ratio of its unlit colour with the band to its unlit colour with the 197;
  I  each px between those two DRAWN stills, in linear light, by the share t = (unlit with no paint less unlit with the band) / (unlit with no
     paint less unlit with the 197), the three colours' sum.
No third film make was drawn, so picture I has NO TRIAL on film; on rough its trials (line_set_search.print.txt) stood within 0.5 px of U4's middle
for a set 35 points from a drawn end and 2.0 px from it for a set 93 points from the nearer end. The band stands 96 points from one end and 101 from
the other. So these are sums, not draws, and where the three pictures part I say so.
Each picture is read by lips_line_rest.py's and lips_rest_outline.py's recipes written again here (R1, R2, U1 to U4), and the written pictures by
the tree's own readers, the two readings said to agree or not. Marks, by the bars in force (upper_lip_red_rest.bars.txt and the join's): R1 no less
than 0.51 at C and no less than film's 0.583 at the bare rest (U5); R2 no more than 20; U1 no more than 4; U2 2.0 to 4.0; U3 no more than 2 with
none and middle no less than 1.0; U4 middle 1.0 and greatest no more than 9. Beside each mark: green or red with the placed pair's held still.
Also summed, beside the band and for the lead's eye alone: the 197 less the 34 (163 points) and the 197 less F (123 points).
CHECK before any sum: the drawer's named points of each drawn still against this raster's place; over 1.0 px the pose is NOT READ.
THE LAUGH: the placed film file in the page's laugh pose (/tmp/vh/pw/laugh.film.json), seat and close: px outside the mouth box (seat x 606..680,
y 350..396; close x 380..815, y 375..655) that show a triangle with a corner of the band. THE SMILE: line_box_look.py could not lay film in the
drawer's smile (its named points stood 5.09 and 12.05 px off from the seat); this tool tries the same two head places again (the draw's own shapes of the
smile from weights.jsonl under the head's place of the laugh's file, then of the rest's) and, if neither is within 1.0 px, prints the smile UNKNOWN.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, time, contextlib, subprocess, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
glb, out = sys.argv[1:3]; T_START = time.time()
assert "references/approved" not in glb and os.path.abspath(out).startswith(("/tmp/", "/dev/shm/")); os.makedirs(out, exist_ok=True)
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
RIM = open("/tmp/vh/linepaint2/line_rim_look.py").read(); exec(RIM[RIM.index("def cells("):RIM.index("def unlit(")])
FEEDSRC = open("/tmp/vh/boxlook/rough_u4_feed.py").read(); exec(FEEDSRC[FEEDSRC.index("def divide("):FEEDSRC.index("def feed(")])
S2 = open("/tmp/vh/fifth/line_set_search2.py").read(); exec(S2[S2.index("def rows_of("):S2.index("def wrong_of(")])
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; MB = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}
BX0, BY0, BX1, BY1 = MB["seat"]; SECOND = "/tmp/vh/linepaint2/pair/vince-head.film.glb"; R1BAR = {"C": 0.51, "bare": 0.583}
# pose name, pose file, placed still, the second make's still, a rough still for the tree's readers' other side, the draws' weights (placed, second)
POSES = [("C", "/tmp/vh/joinrest/L_C_film/restb.film.json", "/tmp/vh/joinrest/L_C_film/vince_film_seat_rest.png", "/tmp/vh/linepaint2/J_C_film/vince_film_seat_rest.png", "/tmp/vh/joinrest/L_C_rough/vince_rough_seat_rest.png", "/tmp/vh/joinrest/L_C_film/weights.jsonl", "/tmp/vh/linepaint2/J_C_film/weights.jsonl"),
         ("bare", "/tmp/vh/pw/restb.film.json", "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/linepaint3/B_film/vince_film_seat_rest.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/lower4/drawB/weights.jsonl", "/tmp/vh/linepaint3/B_film/weights.jsonl")]
REC = json.load(open("/tmp/vh/linepaint2/line_paint2.record.json"))["film"]; PTS = np.array(sorted(REC["painted"]), int); NP_ = len(PTS); assert NP_ == 197
def nums(path, tag):
    ls = [l for l in open(path) if l.startswith(tag)]; assert len(ls) == 1, (path, tag, len(ls)); return set(int(v) for v in ls[0][len(tag):].split())
F = nums("/tmp/vh/boxlook/film_u4_feed.out", "F by number:"); Q = nums("/tmp/vh/boxlook/box.out", "film Q by number:"); PS = set(int(v) for v in PTS); assert len(F) == 74 and len(Q) == 34 and F <= PS and Q <= PS
inF = np.array([int(v) in F for v in PTS]); inQ = np.array([int(v) in Q for v in PTS]); BAND = ~inF & ~inQ; assert BAND.sum() == 96
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()


def raster(g, pose, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", g, pose, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def named(wj, cellname):
    r = [json.loads(l) for l in open(wj)]; r = [v for v in r if v["cell"].endswith(cellname)]
    return {int(k): v for k, v in r[0]["foldRead"].get("fourPx", {}).items()} if r else {}


def far_of(ns, px):
    S = ns["S"]; n = ns["nHead"]; Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S
    return max(float(np.hypot(Xp[k] - v[0], Yp[k] - v[1])) for k, v in px.items()) if px else float("nan")


def green(r, N):
    return {"R1": r["R1"] >= R1BAR[N], "R2": r["R2"] <= 20, "U1": r["U1"] <= 4, "U2": 2.0 <= r["U2"] <= 4.0, "U3": r["U3n"] <= 2 and r["U3m"] >= 1.0, "U4": r["U4m"] == 1.0 and r["U4g"] <= 9}


def fmt(r, N, need=None):
    g = green(r, N); m = lambda k: ("MET" if g[k] else "NOT MET") + ("" if need is None else (" (green with the placed pair)" if need[k] else " (red with the placed pair)"))
    return "row y %d | R1 %.3f %s (bar %s) | R2 %.1f %s | U1 %d %s | U2 %.1f %s | U3 %d and %.1f %s | U4 %.1f and %d %s" % (r["row"], r["R1"], m("R1"), R1BAR[N], r["R2"], m("R2"), r["U1"], m("U1"), r["U2"], m("U2"), r["U3n"], r["U3m"], m("U3"), r["U4m"], r["U4g"], m("U4"))


print("film_band_sum.py: the placed film file %s, blob %s, %d B; the second make's film file %s, blob %s; the 197 by line_paint2.py's record; F %d, the 34 %d, in both %d; the band %d" % (glb, blob(glb), os.path.getsize(glb), SECOND, blob(SECOND), len(F), len(Q), len(F & Q), int(BAND.sum())))
n2 = raster(SECOND, POSES[1][1], CAMS["seat"]); C2 = np.asarray(n2["Craw"]).astype(int).copy(); del n2
WX0, WY0, WX1, WY1 = 600, 340, 690, 400; M = {}; idx = None; COL = None
for N, pose, held, drawn, rough, wjA, wjB in POSES:
    ns = raster(glb, pose, CAMS["seat"]); S = ns["S"]; UV = ns["UV"]; img = ns["img"]; lin = ns["lin"]; enc = ns["enc"]; Craw = np.asarray(ns["Craw"]).astype(int)
    fa = far_of(ns, named(wjA, "vince_film_seat_rest.png")); fb = far_of(ns, named(wjB, "vince_film_seat_rest.png"))
    print("CHECK %s: the drawer's named points against this raster: the placed pair's draw %.2f px, the second make's draw %.2f px (%s)" % (N, fa, fb, "read" if fa <= 1.0 and fb <= 1.0 else "over 1.0 px: NOT READ"))
    if not (fa <= 1.0 and fb <= 1.0): continue
    if idx is None:
        assert Craw.shape == C2.shape; dif = np.nonzero((Craw != C2).any(1))[0]; idx = np.full(len(Craw), -1); idx[PTS] = np.arange(NP_); COL = np.stack([Craw[PTS], C2[PTS]]) / 255.0; skin, ownm, upper, lower = divide(ns)
        side = np.array(["UPPER" if upper[v] else "LOWER" if lower[v] else "neither" for v in PTS]); own = np.array([bool(ns["line"][v]) for v in PTS])
        print("the two files' COLOR_0: points that differ %d, of them among the 197: %d; of the 197 that differ: %d; of the 197 whose second colour is round(placed x 0.08): %d" % (len(dif), int(np.isin(dif, PTS).sum()), int((Craw[PTS] != C2[PTS]).any(1).sum()), int((np.round(Craw[PTS] * 0.08) == C2[PTS]).all(1).sum())))
        for tag, m_ in (("THE BAND", BAND), ("the 197 less the 34", ~inQ), ("the 197 less F", ~inF), ("the 197", np.ones(NP_, bool))):
            print("   %s: %d points; UPPER %d, LOWER %d, neither %d; the line's own %d" % (tag, int(m_.sum()), int((m_ & (side == "UPPER")).sum()), int((m_ & (side == "LOWER")).sum()), int((m_ & (side == "neither")).sum()), int((m_ & own).sum())))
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
    for nm, p, st0 in (("A", held, np.zeros(NP_, int)), ("B", drawn, np.ones(NP_, int))):
        Wd = np.asarray(Image.open(p).convert("RGB")).astype(float)[WY0:WY1 + 1, WX0:WX1 + 1].copy(); U0 = Uf + (Mm * COL[st0, np.arange(NP_)][None]).sum(1); base[nm] = (Wd, lin(Wd[ry_, rx_]), U0, p)
    M[N] = {"Uf": Uf, "M": Mm, "ry": ry_, "rx": rx_, "base": base, "rough": rough}
    del ns
print("the model: px of the box fed by one of the 197, by pose: %s; peak memory so far %d MB" % (", ".join("%s %d" % (N, len(M[N]["ry"])) for N in M), resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
lin = lambda c: np.where(c / 255.0 <= 0.04045, c / 255.0 / 12.92, ((c / 255.0 + 0.055) / 1.055) ** 2.4)
enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0


def window(N, nm, st):
    d = M[N]; Wd, lin0, U0, _ = d["base"][nm]; U = d["Uf"] + (d["M"] * COL[st, np.arange(NP_)][None]).sum(1)
    ch = ~np.isclose(U0, U).all(1); ok = U0 > 1e-9; v = Wd[d["ry"], d["rx"]].copy(); new = np.clip(np.round(enc(lin0 * np.where(ok, U / np.where(ok, U0, 1), 1))), 0, 255); v = np.where(ok & ch[:, None], new, v)
    Wn = Wd.copy(); Wn[d["ry"], d["rx"]] = v; return Wn


def window_I(N, st):
    d = M[N]; Wd, l0, U0, _ = d["base"]["A"]; Wf, l1, U1, _ = d["base"]["B"]; U = d["Uf"] + (d["M"] * COL[st, np.arange(NP_)][None]).sum(1); den = (U0 - U1).sum(1); ok = np.abs(den) > 1e-9
    t = np.clip(np.where(ok, (U0 - U).sum(1) / np.where(ok, den, 1), 0), 0, 1); Wn = Wd.copy(); Wn[d["ry"], d["rx"]] = np.clip(np.round(enc(l0 + (l1 - l0) * t[:, None])), 0, 255); return Wn


def tree_read(p, rough, name):
    r = {}
    for tool, key in (("/tmp/vh/lipline/lips_line_rest.py", "L"), ("/tmp/vh/ulrow/upper_lip_red_row.py", "U")):
        j = os.path.join(out, "%s.%s.json" % (name, key)); subprocess.run([sys.executable, "-B", tool, p, rough, j, "sum_" + name, "0"], capture_output=True, text=True); r[key] = json.load(open(j))["rows"]["film"]
    Lr, Uu = r["L"], r["U"]
    return {"row": Lr["theLinesRowY"], "R1": Lr["R1_shareOverThe11MiddleColumns"], "R2": Lr["R2_greatestOverTheMiddleValueOnTheLinesRow"], "U1": Uu["U1_columnsWithNoUpperLipOfThe28"], "U2": Uu["U2_upperLipsMiddlePxHighOverThe28"], "U3n": Uu["U3_columnsWithNoUpperLipOfThe11Middle"],
            "U3m": Uu["U3_middlePxHighOverThe11Middle"], "U4m": Uu["U4_lowerLipsMiddlePxHighOverThe28"], "U4g": Uu["U4_lowerLipsGreatestOverThe28"]}


NEED = {}; ALL = np.ones(NP_, int); NONE = np.zeros(NP_, int)
print("===== THE STILLS AS DRAWN, by this tool's own lines of the two recipes")
for N in M:
    pl = rows_of(M[N]["base"]["A"][0], WX0, WY0); se = rows_of(M[N]["base"]["B"][0], WX0, WY0); NEED[N] = green(pl, N); print("   %-4s the placed pair's film:        %s" % (N, fmt(pl, N))); print("   %-4s the second make's film (197): %s" % (N, fmt(se, N)))
print("===== CHECKS OF THE SUM (no gate): each end summed from the other end's still")
for N in M:
    print("   %-4s the placed still summed to the 197 (A):            %s" % (N, fmt(rows_of(window(N, "A", ALL), WX0, WY0), N))); print("   %-4s the second make's still summed to no paint (B):    %s" % (N, fmt(rows_of(window(N, "B", NONE), WX0, WY0), N)))
agree = True; nw = 0
for tag, m_ in (("THE BAND OF 96", BAND), ("the 197 less the 34 (163)", ~inQ), ("the 197 less F (123)", ~inF)):
    st = m_.astype(int); print("===== %s: %d points painted as the second make painted them, the other %d of the 197 as the placed file has them" % (tag, int(st.sum()), int(NP_ - st.sum())))
    if m_ is BAND: print("   by number: " + " ".join(str(int(v)) for v in PTS[m_]))
    for N in M:
        rs = {}
        for pn in ("I", "A", "B"):
            Wn = window_I(N, st) if pn == "I" else window(N, pn, st); r = rows_of(Wn, WX0, WY0); rs[pn] = r; same = True
            if m_ is BAND:
                full = np.asarray(Image.open(M[N]["base"]["A" if pn == "I" else pn][3]).convert("RGB")).copy(); full[WY0:WY1 + 1, WX0:WX1 + 1] = Wn.astype(np.uint8); p = os.path.join(out, "band_%s_%s.png" % (N, pn)); Image.fromarray(full).save(p); nw += 1
                t = tree_read(p, M[N]["rough"], "band_%s_%s" % (N, pn)); same = t["row"] == r["row"] and abs(t["R1"] - r["R1"]) < 0.0006 and abs(t["R2"] - r["R2"]) < 0.06 and all(t[k] == r[k] for k in ("U1", "U2", "U3n", "U3m", "U4m", "U4g")); agree = agree and same
            print("   %-4s %s: %s%s" % (N, pn, fmt(r, N, NEED[N]), "" if same else " || THE TREE'S READERS READ OTHERWISE: %s" % json.dumps(t)))
        if m_ is BAND: print("   %-4s the lower lip's px high by column x 624..651, picture I: %s | A: %s | B: %s" % (N, " ".join(str(int(v)) for v in rs["I"]["lo"]), " ".join(str(int(v)) for v in rs["A"]["lo"]), " ".join(str(int(v)) for v in rs["B"]["lo"])))
print("   the tree's own readers on the %d written pictures of the band read the same numbers: %s" % (nw, "YES" if agree else "NO"))


def outside(ns, pm, view):
    S = ns["S"]; T0 = ns["T0"]; tid = ns["tid"]; ok = (tid >= 0) & (tid < len(T0)); hit = np.zeros(tid.shape, bool); hit[ok] = pm[T0[tid[ok]]].any(1)
    ry, cx = np.nonzero(hit); py = (ry + ns["y0b"]) // S; px = (cx + ns["x0b"]) // S; x0, y0, x1, y1 = MB[view]; o = (px < x0) | (px > x1) | (py < y0) | (py > y1)
    return len(set(zip(py[o].tolist(), px[o].tolist()))), (int(px.min()) - x0, x1 - int(px.max()), int(py.min()) - y0, y1 - int(py.max()))


print("===== THE LAUGH AND THE SMILE: px outside the mouth box that show a triangle with a corner of the set (the placed film file in the page's pose)")
for still, poses in (("laugh", ("/tmp/vh/pw/laugh.film.json",)), ("smile", ("/tmp/vh/pw/laugh.film.json", "/tmp/vh/pw/restb.film.json"))):
    for v in ("seat", "close"):
        px = named("/tmp/vh/lower4/drawB/weights.jsonl", "vince_film_%s_%s.png" % (v, still)); got = False
        for pose in poses:
            if still == "smile":
                rw = [json.loads(l) for l in open("/tmp/vh/lower4/drawB/weights.jsonl")]; rw = [r_ for r_ in rw if r_["cell"].endswith("vince_film_%s_smile.png" % v)][0]; d_ = json.load(open(pose)); d_["shapes"] = rw["shapes"]
                pose_ = os.path.join(out, "smile_%s_%s.json" % (os.path.basename(pose), v)); json.dump(d_, open(pose_, "w"))
            else: pose_ = pose
            ns = raster(glb, pose_, CAMS[v]); fa = far_of(ns, px)
            print("   %s %s under the head's place of %s: CHECK the drawer's %d named points (the placed pair's draw): %.2f px (%s)" % (still, v, os.path.basename(pose), len(px), fa, "read" if fa <= 1.0 else "over 1.0 px: NOT READ"))
            if fa <= 1.0:
                for tag, m_ in (("THE BAND OF 96", BAND), ("the 197 less the 34 (163)", ~inQ), ("the 197 less F (123)", ~inF), ("the 197", np.ones(NP_, bool))):
                    pm = np.zeros(len(idx), bool); pm[PTS[m_]] = True; c, mar = outside(ns, pm, v)
                    print("      %s %s, %s: px outside the mouth box: %d; the nearest such px inside stands from the box's left %d px, right %d, top %d, bottom %d" % (still, v, tag, c, mar[0], mar[1], mar[2], mar[3]))
                got = True
            del ns
            if got: break
        if not got: print("   %s %s: UNKNOWN by this sum (no head place within 1.0 px of the draw's print)" % (still, v))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T_START, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
