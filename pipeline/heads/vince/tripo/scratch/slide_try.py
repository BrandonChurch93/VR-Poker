#!/usr/bin/env python3
"""scratch print (lead's B4060 (a), B4092 (3): the shelves, the print first): what a shape of the lower lip's slide would
do to the shelf on the lip's fall, before any pair is made or drawn.
   python3 slide_try.py <pair folder (the base the slide is laid on)> <work of lip_crest_lit.sh on that pair> <spec json: shapes, world, cam> '<json: {name: {numbers over lower_lip_full.py's own}}>'
The page shades a moved point by its facing at rest, so a slide carries each bit of skin with its own shade down the
picture. For each trial the tool's own fields (lower_lip_full.fields) are laid on the base pair with the laugh's weights,
every point is projected before and after (at_still.py), the move in px is spread over the still between the points
(straight between the three nearest that hold it; 0 where no skin point moves), and each column of the base pair's lit
still is carried down by it. lower_lip_marks.py then counts on that picture as it counts on a drawn one, the opening's
end taken where the base pair has it (so the print holds for a tier whose line does not move: film, and rough with no
rim's part). A stand-in: it knows nothing of what the move uncovers or hides. Its first row, "asTheToolWithNoNumbers",
is to be laid beside the drawn pair of the same step to say how far the stand-in is off. Under each trial: the shelf
in the fall alone (lower_lip_marks.py) in the readers' box, and every third column whose run there is over the bar,
with the run's px and its rows under the opening's end. Writes nothing."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
from scipy.interpolate import LinearNDInterpolator
import at_still as A, lip_teeth_row as LT, lower_lip_full as F, lower_lip_marks as M
M.KEEP = {}; pair, work, specf, trials = sys.argv[1:5]; spec = json.load(open(specf)); trials = json.loads(trials); C0 = dict(F.C)
for tier in ("film", "rough"):
    g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); n = len(g["P"]); num = g["extras"]["partNumbers"]; skin = g["part"] == num["skin"]
    Q0 = A.lay(g, spec["shapes"]); p0 = A.proj(Q0, spec["world"], spec["cam"]); op, row, L, c, own = M.masks(work, tier)
    H, W = L.shape; mid0 = M.tier(work, tier)["middleColumnInTheStill"] - c[0]; e0 = int(np.nonzero(op[:, mid0])[0].max()) + 1
    base = M.tier(work, tier); print("%s, the base pair as drawn, Lum down the middle from the opening's end: " % tier + " ".join("%d" % round(v) for v in L[e0:e0 + 48, mid0 - 2:mid0 + 3].mean(1))); print("%s, the base pair as drawn: shelf columns %s, kink px %s, second line %s" % (tier, json.dumps(base["theShelf"]), json.dumps(base["theCreases"]), json.dumps(base["theSecondLine"]["inTheReadersBox"])))
    for name, over in {"asTheToolWithNoNumbers": {}, **trials}.items():
        F.C.clear(); F.C.update({**C0, **over}); slide, rim = F.fields(g, tier); T = {k: np.array(v, float) for k, v in g["T"].items()}
        for nm in F.C["into"]: T[nm][:, 1] -= slide / len(F.C["into"])
        T["jawOpen"][:, 1] += rim; g2 = dict(g); g2["T"] = T; p1 = A.proj(A.lay(g2, spec["shapes"]), spec["world"], spec["cam"]); dy = p1[:, 1] - p0[:, 1]
        m = skin & (p0[:, 0] > c[0] - 40) & (p0[:, 0] < c[2] + 40) & (p0[:, 1] > c[1] - 40) & (p0[:, 1] < c[3] + 40) & (g["P"][:, 2] > F.C["frontOverZM"])
        D = LinearNDInterpolator(p0[m][:, :2], dy[m], fill_value=0.0); H, W = L.shape; yy, xx = np.mgrid[0:H, 0:W]; d = D(xx + c[0], yy + c[1]); L2 = L.copy(); ys = np.arange(H, dtype=float)
        for x in range(W):
            if np.abs(d[:, x]).max() < 0.05: continue
            to = ys + d[:, x]; o = np.argsort(to, kind="stable"); L2[:, x] = np.interp(ys, to[o], L[:, x][o])
        r = M.tier(work, tier, lum=L2); mid = r["middleColumnInTheStill"] - c[0]; e = int(np.nonzero(op[:, mid])[0].max()) + 1; col = L2[e:e + 48, mid - 2:mid + 3].mean(1)
        print("  %s %s: slide points %d (greatest %.2f mm, %.1f px at the still), rim points %d | shelf in the readers' box %s | in the fall alone, box %s | all columns %s | kink px %s | lump %s" % (tier, name, int((slide > 0).sum()), slide.max() * 1000, dy.max(), int((rim > 0).sum()), json.dumps(r["theShelf"]["inTheReadersBox"]), json.dumps({k: r["theShelf"]["inTheFallAlone"]["inTheReadersBox"][k] for k in ("shelfColumns", "longestRunPx", "medianRunPx")}), json.dumps({k: r["theShelf"]["allColumns"][k] for k in ("shelfColumns", "longestRunPx", "medianRunPx")}), json.dumps(r["theCreases"]["allColumns"]), json.dumps(r.get("theLump"))))
        print("      Lum down the middle from the opening's end: " + " ".join("%d" % round(v) for v in col))
        k = M.KEEP[tier]; bar = M.K["shelfOverShare"] * k["width"]; xs = sorted(k["fall"])
        print("      in the fall alone, by column of the still (x: run px @ rows under the opening's end; only runs over the bar %.1f px): " % bar + " ".join("%d:%d@%d" % (x + c[0], k["fall"][x][0], k["fall"][x][1] - k["ends"][x]) for x in xs if k["fall"][x][0] > bar and x % 3 == 0))
