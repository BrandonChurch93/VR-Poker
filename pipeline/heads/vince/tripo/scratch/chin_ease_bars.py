#!/usr/bin/env python3
"""chin_ease_bars.py <the copy of F2's laughing face, png> <scratch folder> <name>=<lit folder>,<paint folder> ...
                     [forecast=<px weights folder>,<plain lit folder>,<nonormals lit folder>,<paint folder>]
                                                                                   (run from pipeline/heads/vince/tripo)
A print, no picture kept in the repo: the bars of the chin's ONE next trial (lead's B4738 and B4793 (3): the normals'
picture eased in a box under the lower lip), read the same way on every still named, at the laugh's close still
(1280 by 720, vince_<tier>_cam_laugh.png in each folder). It writes only under <scratch folder>.

THE FIVE BARS (B4738), and how each is read here:
 (a) "no rise and fall of 10 Lum or more within 5 px under the lip (the line)": line px, as chin_line_print.py and
     laugh_cut_print.py count them: a px of showing skin (the paint's grey) in the box x 400-880 y 540-700 whose Lum
     stands 10 or more over a px above it and 10 or more over a px under it, the two no more than 5 px apart. Counted
     in the place of the chin's trial's pale line (film x 578-598, rough x 582-604; y 594-604): the bar is 0 there; and
     under the lip over the reader's own columns (chin_line_row.py's, -0.17 to 0.17 of the width beside the middle),
     in each column from its dark floor under the lip (chin_line_row.py's own floor row of that column: the lip's own
     face lies over it and is not counted) down to 0.45 of the width under the opening: the bar is 0 there too.
 (b) "the band's lower edge with no more jumps of 3 px or more than pair x has": no tool read this before. Here: in
     each column from -0.33 to 0.17 of the width beside the middle (half the width; the stick's side is left out past
     0.17 as chin_line_row.py leaves it), chin_line_row.py's own floor and chin's light of that column; the edge is the
     first row from the floor down where the smoothed Lum stands half-way up the climb. A jump: two neighbouring
     columns, both read, whose edge rows differ by 3 px or more. The bar: no more jumps than pair x's still has.
 (c) "rough's step at most 32.0": chin_line_row.py's theSteepestStep, both tiers (B4205 (2)).
 (d) "the light's coming-on at least 0.08 of the mouth's width": chin_line_row.py's theClimbsRowsOverTheWidth (my
     reading of the words); B4205 (2)'s own bar of 0.0612 stands beside it.
 (e) "0 px over 8 outside the cut": each still against the first one named, px that differ by more than 8 in any
     channel outside x 400-880 y 330-690.
THE FORECAST (not a draw; a sum of two stills that were drawn): each px of the plain still goes the share w of its way
to the same px of the still drawn with the normals' picture at no weight, w being the weight of the texel that px
reads (chin_normals_ease.py's w.<tier>.npy). It says where the box's reach ends in the still; the light is not a
straight sum of the two, so the trial's own draw is read after it and stands over it."""
import json, os, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import chin_line_row as CR, lower_lip_row as LL, upper_lip_row as U
copy, scratch = sys.argv[1:3]; WLUM = np.array([0.2126, 0.7152, 0.0722]); BOX = (400, 540, 880, 700); CUT = U.K["cut"]; PLACE = {"film": (578, 598), "rough": (582, 604)}; EDGE = {"fromShare": -0.33, "toShare": 0.17, "jumpPx": 3}
git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip(); rgb = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(float)
print("chin_ease_bars.py at %s, %s, headMirrored false; the copy %s; the edge's reading %s; the cut %s" % (git("rev-parse", "HEAD"), "zero +changes" if not git("status", "--porcelain") else "+changes", copy, json.dumps(EDGE), CUT))
SETS = []
for a in sys.argv[3:]:
    name, v = a.split("=", 1); v = v.split(",")
    if name == "forecast":
        out = "%s/forecast/lit" % scratch; os.makedirs(out, exist_ok=True)
        for tier in ("film", "rough"):
            w = np.load("%s/w.%s.npy" % (v[0], tier))[..., None]; A = rgb("%s/vince_%s_cam_laugh.png" % (v[1], tier)); B = rgb("%s/vince_%s_cam_laugh.png" % (v[2], tier)); Image.fromarray(np.clip(np.rint(A * (1 - w) + B * w), 0, 255).astype(np.uint8), "RGB").save("%s/vince_%s_cam_laugh.png" % (out, tier))
        SETS.append(("forecast", out, v[3]))
    else: SETS.append((name, v[0], v[1]))
def ridge(L, mask):
    out = np.zeros(L.shape, bool)
    for up in range(1, 5):
        for dn in range(1, 6 - up):
            a = np.full(L.shape, np.inf); a[up:] = L[:-up]; b = np.full(L.shape, np.inf); b[:-dn] = L[dn:]; out |= (L - a >= 10) & (L - b >= 10)
    box = np.zeros(L.shape, bool); box[BOX[1]:BOX[3], BOX[0]:BOX[2]] = True; return out & mask & box
def edge(op, row, A):
    """chin_line_row.py's read of a column, over the edge's columns: [x, the edge's row in the cut, the reader's own columns' span, the opening's lowest row + 1]"""
    op = LL.piece(op, row)
    if op is None: return None
    K = CR.K; cols = np.nonzero(op.any(0))[0]; w = len(cols); rc = np.nonzero(row.any(0))[0]; mid = int((rc.min() + rc.max()) // 2); n = int(round(K["rowsShareOfTheWidth"] * w)); L = U.lum(A); out = []; s = K["skipRows"]; under = {}; floor = {}
    for x in range(mid + int(round(EDGE["fromShare"] * w)), mid + int(round(EDGE["toShare"] * w)) + 1):
        ys = np.nonzero(op[:, x])[0]
        if len(ys) == 0 or ys.max() + 1 + n > L.shape[0]: continue
        under[x] = int(ys.max() + 1); raw = L[ys.max() + 1:ys.max() + 1 + n, x]; m = np.convolve(np.pad(raw, 1, mode="edge"), np.ones(3) / 3, mode="valid")
        d = s + int(np.argmin(m[s:int(round(K["floorWithinShare"] * w))])); t = d + int(np.argmax(m[d:])); c = float(m[t] - m[d])
        if c < K["leastClimbLum"] or t - d < 2: continue
        out.append((x, int(ys.max() + 1 + d + int(np.argmax(m[d:t + 1] >= m[d] + 0.5 * c))))); floor[x] = int(ys.max() + 1 + d)
    return {"w": w, "mid": mid, "n": n, "rows": out, "under": under, "floor": floor, "span": (mid + int(round(K["fromShare"] * w)), mid + int(round(K["toShare"] * w)))}
def edges(work):
    keep = LL.read; LL.read = edge
    try: return {t: LL.pair(work, t) for t in ("film", "rough")}
    finally: LL.read = keep
ROWS = {}; first = None
for name, lit, paint in SETS:
    w = "%s/_work/%s" % (scratch, name); os.makedirs(w, exist_ok=True)
    for k, src in (("lit", lit), ("paint", paint)):
        if os.path.lexists("%s/%s" % (w, k)): os.remove("%s/%s" % (w, k))
        os.symlink(os.path.abspath(src), "%s/%s" % (w, k))
    cp, tiers = CR.both(w, copy); ed = edges(w)
    for tier in ("film", "rough"):
        A = rgb("%s/vince_%s_cam_laugh.png" % (lit, tier)); L = A @ WLUM; p = rgb("%s/vince_%s_cam_laugh.png" % (paint, tier)).astype(int); r_, g_, b_ = p[:, :, 0], p[:, :, 1], p[:, :, 2]; skin = (abs(r_ - g_) < 44) & (abs(g_ - b_) < 16) & (r_ > 150) & (r_ < 236) & (g_ < 215)
        rd = ridge(L, skin); x0, x1 = PLACE[tier]; e = ed[tier]; b = tiers[tier]; under = 0; where = []
        if e:
            for x in range(e["span"][0], e["span"][1] + 1):
                if x in e["floor"]:
                    ys = np.nonzero(rd[CUT[1] + e["floor"][x]:CUT[1] + e["under"][x] + e["n"], CUT[0] + x])[0]; under += len(ys); where += [(CUT[0] + x, CUT[1] + e["floor"][x] + int(y)) for y in ys]
        rows = e["rows"] if e else []; jumps = [(CUT[0] + a[0], CUT[1] + a[1], CUT[1] + c[1]) for a, c in zip(rows[:-1], rows[1:]) if c[0] == a[0] + 1 and abs(c[1] - a[1]) >= EDGE["jumpPx"]]
        if first is None: over = None
        else:
            d = np.abs(A - first[tier]).max(2); d[CUT[1]:CUT[3], CUT[0]:CUT[2]] = 0; over = int((d > 8).sum())
        ROWS[(name, tier)] = {"linePlace": int(rd[594:605, x0:x1 + 1].sum()), "lineUnder": under, "where": where, "lineBox": int(rd.sum()), "jumps": len(jumps), "jumpsAt": jumps, "edgeColumns": len(rows), "step": None if b is None else b["theSteepestStep"], "climb": None if b is None else b["theClimbsRowsOverTheWidth"], "lum": None if b is None else b["theClimbLumMedian"], "cols": None if b is None else b["columnsRead"], "over8": over,
                               "edgeRows": [CUT[1] + a[1] for a in rows], "edgeFrom": CUT[0] + rows[0][0] if rows else None}
    if first is None: first = {t: rgb("%s/vince_%s_cam_laugh.png" % (lit, t)) for t in ("film", "rough")}
print("the copy's own by chin_line_row.py: the climb's rows over the width %s, the steepest step %s" % (cp["theClimbsRowsOverTheWidth"], cp["theSteepestStep"]))
for tier in ("film", "rough"):
    print("== %s ==" % tier)
    for name, lit, paint in SETS:
        r = ROWS[(name, tier)]
        print("%-10s (a) line px in the place x %d-%d y 594-604: %d; under the lip over the reader's columns: %d; in the whole box: %d | (b) the edge: %d jumps of %d px or more over %d columns read%s | (c) the steepest step %s | (d) the climb's rows over the width %s (the climb %s Lum, %s columns) | (e) px over 8 outside the cut against the first still named: %s" % (
            name, PLACE[tier][0], PLACE[tier][1], r["linePlace"], r["lineUnder"], r["lineBox"], r["jumps"], EDGE["jumpPx"], r["edgeColumns"], (" (at x, row, next row: %s)" % "; ".join("%d %d %d" % j for j in r["jumpsAt"][:12])) if r["jumps"] else "", r["step"], r["climb"], r["lum"], r["cols"], "-" if r["over8"] is None else r["over8"]))
        if r["where"]: print("           the line px under the lip lie in x %d-%d y %d-%d" % (min(a[0] for a in r["where"]), max(a[0] for a in r["where"]), min(a[1] for a in r["where"]), max(a[1] for a in r["where"])))
        print("           the edge's rows from x %s: %s" % (r["edgeFrom"], " ".join(str(v) for v in r["edgeRows"])))
