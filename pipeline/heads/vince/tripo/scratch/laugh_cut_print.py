#!/usr/bin/env python3
"""laugh_cut_print.py <folder of laugh_cut.mjs's draws> <lip_crest_lit.sh's work on pair x> <the same on the chin's trial
pair> <the copy of F2's laughing face, png> <the game's worktree> <folder with pair x>

A print, no picture; it writes only links under <draws>/_work (lead's B4738 (3)): what draws the step under the lower
lip at the laugh's close still, told by the same still drawn with one part of the light switched at a time.

THE DRAWS: <draws>/<pair>/<set>/vince_<tier>_cam_laugh.png, <pair> x (the placed pair) or ct6 (the chin's trial pair),
<set> one of: plain (nothing switched), noshadow (the lamps' shadows off), nobox (the light's mouth box taken out),
nonormals (the normals' picture laid with no weight: the light reads the stored normals alone), flat (the head's own
colour with no light). <draws>/commit.txt names the commit they were drawn from and its count of changes.
THE CHECK: plain against the still the first mouth's drawer drew of the same pair (<work>/lit): px that differ at all.
THE STRIP: down the column through the middle of the pale line of the chin's trial (film x 588, rough x 593; print
chin_line.91bc887b), y 575 to 613, Lum = 0.2126 R + 0.7152 G + 0.0722 B of every set; and the greatest rise of Lum
within 3 px between y 585 and 605.
THE LINE PX, by the lead's bar ("no rise and fall of 10 Lum or more within 5 px under the lip"): as chin_line_print.py
counts them: a px of showing skin (the paint's grey, <work>/paint) in the box x 400-880 y 540-700 whose Lum stands 10
or more over a px above it and 10 or more over a px under it, the two no more than 5 px apart; counted in the whole
box and in the place of the trial's pale line (film x 578-598, rough x 582-604; y 594-604).
THE CHIN'S TWO BARS (lead's B4205 (2)), read by chin_line_row.py's own reading on each set: the climb's rows over the
width at least 0.0612, the steepest step at most 32.0; the copy's own two figures at the head.
THE MOUTH BOX: nobox against plain: px that differ at all and by more than 8, in the whole still and on the paint's
skin, and the box of the px that differ. And by the files alone: the box as the game's src/world/lights.ts writes it
for Vince (an ellipsoid in the head's rest space: middle and three half widths, m; the light reads a point as outside
from 1.15 of it and as inside up to 0.75), and how many points of pair x stand inside it, by part, and how far the
lips' line's points stand from it (the length that is 1 on the ellipsoid).
"""
import os, re, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import chin_line_row as CR, lip_teeth_row as LT, at_still as AS
draws, workx, workt, copy = [os.path.abspath(a) for a in sys.argv[1:5]]; WORK = {"x": workx, "ct6": workt}; BOX = (400, 540, 880, 700); WLUM = np.array([0.2126, 0.7152, 0.0722])
SETS = {"x": ["plain", "noshadow", "nobox", "nonormals", "flat"], "ct6": ["plain", "nonormals"]}; COL = {"film": 588, "rough": 593}; PLACE = {"film": (578, 598), "rough": (582, 604)}
rgb = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(float)
def ridge(L, mask):
    out = np.zeros(L.shape, bool)
    for up in range(1, 5):
        for dn in range(1, 6 - up):
            a = np.full(L.shape, np.inf); a[up:] = L[:-up]; b = np.full(L.shape, np.inf); b[:-dn] = L[dn:]; out |= (L - a >= 10) & (L - b >= 10)
    box = np.zeros(L.shape, bool); box[BOX[1]:BOX[3], BOX[0]:BOX[2]] = True; return out & mask & box
print("the draws: %s; the tool's sha256 %s; the game's worktree at %s" % tuple(open("%s/%s" % (draws, n)).read().strip() for n in ("commit.txt", "tool.sha256", "game.txt")))
print("the draws' exits [pair tier set exit]: %s" % "; ".join(l.strip() for l in sorted(open("%s/exits.txt" % draws))))
bars = {}
for pair, sets in SETS.items():
    for s in sets:
        if s == "flat": continue
        w = "%s/_work/%s.%s" % (draws, pair, s); os.makedirs(w, exist_ok=True)
        for k, src in (("lit", "%s/%s/%s" % (draws, pair, s)), ("paint", "%s/paint" % WORK[pair])):
            if not os.path.lexists("%s/%s" % (w, k)): os.symlink(src, "%s/%s" % (w, k))
        cp, tiers = CR.both(w, copy); bars[(pair, s)] = tiers
print("the chin's two bars: the climb's rows over the width at least %s, the steepest step at most %s; the copy's own %s and %s" % (CR.BARS["theClimbsRowsOverTheWidthAtLeast"], CR.BARS["theSteepestStepAtMost"], cp["theClimbsRowsOverTheWidth"], cp["theSteepestStep"]))
src = open("%s/src/world/lights.ts" % sys.argv[5]).read(); mb = [float(v) for v in re.search(r"mouthBox:\s*\[([^\]]+)\]", src[src.index("\n  vince: {"):]).group(1).split(",")]
for tier in ("film", "rough"):
    print("== %s ==" % tier); cx = COL[tier]; skin = {}
    g = LT.load("%s/vince-head.%s.glb" % (sys.argv[6], tier)); pt = AS.parts(g); ln = np.linalg.norm((g["P"] - np.array(mb[:3])) / np.array(mb[3:]), axis=1); names = {v: k for k, v in g["extras"]["partNumbers"].items()} if isinstance(g["extras"].get("partNumbers"), dict) else {}
    print("the mouth box by the file, pair x: middle %s m, half widths %s m: points inside 1.15: %d of %d (by part: %s); inside 0.75: %d; skin points inside 1.15: %d; the lips' line's %d points stand at %.2f to %.2f of it" % (mb[:3], mb[3:], (ln < 1.15).sum(), len(ln), ", ".join("%s %d" % (names.get(int(k), int(k)), ((ln < 1.15) & (g["part"] == k)).sum()) for k in np.unique(g["part"]) if ((ln < 1.15) & (g["part"] == k)).any()), (ln < 0.75).sum(), ((ln < 1.15) & (g["part"] == 0)).sum(), pt["line"].sum() if pt["line"].dtype == bool else len(pt["line"]), ln[pt["line"]].min(), ln[pt["line"]].max()))
    for pair in SETS:
        p = rgb("%s/paint/vince_%s_cam_laugh.png" % (WORK[pair], tier)).astype(int); r_, g_, b_ = p[:, :, 0], p[:, :, 1], p[:, :, 2]; skin[pair] = (abs(r_ - g_) < 44) & (abs(g_ - b_) < 16) & (r_ > 150) & (r_ < 236) & (g_ < 215)
        d = np.abs(rgb("%s/%s/plain/vince_%s_cam_laugh.png" % (draws, pair, tier)) - rgb("%s/lit/vince_%s_cam_laugh.png" % (WORK[pair], tier))).max(2); print("the check, pair %s: plain against the first mouth's drawer's still of the same pair: %d px differ at all (greatest %d)" % (pair, (d > 0).sum(), d.max()))
    for pair, sets in SETS.items():
        for s in sets:
            A = rgb("%s/%s/%s/vince_%s_cam_laugh.png" % (draws, pair, s, tier)); L = A @ WLUM; strip = L[575:614, cx]; seg = L[585:606, cx]; rise = max(seg[i + k] - seg[i] for k in (1, 2, 3) for i in range(len(seg) - k))
            row = "pair %-3s %-9s: the strip x %d y 575-613: %s\n      the greatest rise within 3 px between y 585 and 605: %.0f Lum" % (pair, s, cx, " ".join("%.0f" % v for v in strip), rise)
            if s != "flat":
                rd = ridge(L, skin[pair]); x0, x1 = PLACE[tier]; b = bars[(pair, s)][tier]
                row += "; line px in the box %d, in the place of the trial's pale line (x %d-%d y 594-604) %d" % (rd.sum(), x0, x1, rd[594:605, x0:x1 + 1].sum())
                row += "\n      the chin's bars: " + ("not read" if b is None else "the climb's rows over the width %.4f (%s), the steepest step %.1f (%s); the climb %.1f Lum over %.0f px, %d columns read" % (b["theClimbsRowsOverTheWidth"], "met" if b["theClimbsRowsOverTheWidth"] >= CR.BARS["theClimbsRowsOverTheWidthAtLeast"] else "RED", b["theSteepestStep"], "met" if b["theSteepestStep"] <= CR.BARS["theSteepestStepAtMost"] else "RED", b["theClimbLumMedian"], b["theClimbsRowsPxMedian"], b["columnsRead"]))
            print(row)
    a, b = rgb("%s/x/plain/vince_%s_cam_laugh.png" % (draws, tier)), rgb("%s/x/nobox/vince_%s_cam_laugh.png" % (draws, tier)); d = np.abs(a - b).max(2); ys, xs = np.nonzero(d > 0)
    print("the mouth box, pair x: nobox against plain: %d px differ at all, %d by more than 8 (greatest %d)%s; on the paint's skin: %d differ at all, %d by more than 8" % ((d > 0).sum(), (d > 8).sum(), d.max(), "; they lie in x %d-%d y %d-%d" % (xs.min(), xs.max(), ys.min(), ys.max()) if len(ys) else "", ((d > 0) & skin["x"]).sum(), ((d > 8) & skin["x"]).sum()))
