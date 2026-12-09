# The print before the ONE trial after the eye's (the lead's B5275 (4)): which of the head rows that differ between
# two head files lie on the lip loop the mouth's fit reads, on which half of it, and what the fit's lower row
# would step by in the named shapes. Reads only; writes one JSON. No head file is written, nothing is built.
#
#   python3 -B lip_loop_rows_of_two_heads_and_their_steps.py --tree <tree with pipeline/mouth> --tier film \
#       --a <standing head.glb> --b <trial head.glb> --out <json>
#
# The lip loop is found by the fit's OWN code: fit_mouth.main() of the tree is run on --a up to its call of
# loop_turns() and stopped there (nothing is written by it: its --out is /dev/null and it never gets that far).
# Then, for both files:
#   - the rows that differ in any shape, split into: on the loop's upper half (turn < 0.5), on its lower half
#     (turn >= 0.5), off the loop over the loop's middle line at that x (upper lip side), off it under (lower side);
#   - per shape that differs: the most a row moves, on each of the four groups;
#   - the fit's reading of the lower half in the shapes named in fit/<man>.json lowerRowBowsWithLipIn, as the fit
#     does it (the step beyond the jaw is NOT taken off here: both files share the jaw, so the difference b - a is
#     the same), smoothed over 5 points: y of the lip's edge at the loop's lower middle, a, b, b - a, in mm;
#   - at each pose of --poses: the opening between the loop's halves (upper y less lower y at 41 places across,
#     mm) for a, for b, and for two FORECASTS made of a and b in memory: b's steps on the upper side alone, b's
#     steps on the lower side alone. A forecast is a sum of points, not a drawn picture.
import sys, os, json, argparse, hashlib
import numpy as np


class Stop(Exception):
    pass


def loop_of(tree, man, tier, src):
    sys.path.insert(0, os.path.join(tree, "pipeline", "mouth"))
    import fit_mouth
    got = {}
    split0, turns0 = fit_mouth.split_and_loop, fit_mouth.loop_turns

    def split(*a, **k):
        r = split0(*a, **k); got["rows"] = [int(x) for x in r[2]]; got["closed"] = bool(r[3]); return r

    def turns(Q):
        r = turns0(Q); got["turn"] = np.array(r[0], float); raise Stop()

    fit_mouth.split_and_loop, fit_mouth.loop_turns = split, turns
    argv = sys.argv
    sys.argv = ["fit_mouth.py", "--man", man, "--tier", tier, "--in", src, "--out", os.devnull]
    try:
        fit_mouth.main()
    except Stop:
        pass
    finally:
        sys.argv = argv
        fit_mouth.split_and_loop, fit_mouth.loop_turns = split0, turns0
    assert "turn" in got, "the fit's code did not reach its loop"
    return fit_mouth, got


def read(glbio, path, node):
    g, b = glbio.load(path)
    d = glbio.read_draw(g, b, node)
    P = np.array(d["attrs"]["POSITION"], float)
    return P, list(d["names"]), [np.array(s, float) for s in d["targets"]]


def pose(P, names, shapes, w, keep=None, src=None):
    X = P.copy()
    for nm, v in w.items():
        if nm in names:
            X += v * shapes[names.index(nm)]
    return X


def opening(X, rows, turn, n=41):
    up = rows[turn < 0.5]; lo = rows[turn >= 0.5]
    ou = np.argsort(X[up, 0]); ol = np.argsort(X[lo, 0])
    x0 = max(X[up, 0].min(), X[lo, 0].min()); x1 = min(X[up, 0].max(), X[lo, 0].max())
    xs = np.linspace(x0, x1, n)
    gap = np.interp(xs, X[up][ou, 0], X[up][ou, 1]) - np.interp(xs, X[lo][ol, 0], X[lo][ol, 1])
    pos = np.clip(gap, 0, None)
    return {"mostMm": round(float(gap.max()) * 1000, 3), "leastMm": round(float(gap.min()) * 1000, 3),
            "meanOfTheOpenPartMm": round(float(pos.mean()) * 1000, 3),
            "placesOpenBy0.2MmOrMoreOf41": int((gap >= 2e-4).sum()),
            "areaMm2": round(float((0.5 * (pos[1:] + pos[:-1]) * np.diff(xs)).sum()) * 1e6, 3)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tree", required=True); ap.add_argument("--man", default="donnie"); ap.add_argument("--tier", required=True)
    ap.add_argument("--a", required=True); ap.add_argument("--b", required=True); ap.add_argument("--poses", default=None)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    fm, got = loop_of(a.tree, a.man, a.tier, a.a)
    fit = json.load(open(os.path.join(a.tree, "pipeline", "mouth", "fit", a.man + ".json")))
    fit = {**fit, **fit.get(a.tier, {})}
    node = fit.get("headNode", "head")
    Pa, na, Sa = read(fm.glbio, a.a, node); Pb, nb, Sb = read(fm.glbio, a.b, node)
    assert na == nb and Pa.shape == Pb.shape, "the two files do not share rows and shapes"
    rows = np.array(got["rows"]); turn = got["turn"]
    on_loop = np.zeros(len(Pa), bool); on_loop[rows] = True
    turn_of = np.full(len(Pa), np.nan); turn_of[rows] = turn
    # points welded to a loop point count as loop points (same place at rest)
    from scipy.spatial import cKDTree
    d, j = cKDTree(Pa[rows]).query(Pa)
    welded = d < 1e-7
    turn_of[welded] = turn[j[welded]]
    # the loop's middle line by x, for the rows off the loop
    up = rows[turn < 0.5]; lo = rows[turn >= 0.5]
    ou = np.argsort(Pa[up, 0]); ol = np.argsort(Pa[lo, 0])
    mid = lambda x: 0.5 * (np.interp(x, Pa[up][ou, 0], Pa[up][ou, 1]) + np.interp(x, Pa[lo][ol, 0], Pa[lo][ol, 1]))
    D = [Sb[i] - Sa[i] for i in range(len(na))]
    moved = np.zeros(len(Pa), bool)
    for x in D:
        moved |= np.abs(x).max(1) > 1e-7
    rest_moved = int((np.abs(Pb - Pa).max(1) > 1e-7).sum())
    grp = np.empty(len(Pa), object)
    grp[:] = ""
    grp[welded & (turn_of < 0.5)] = "onTheLoopUpperHalf"
    grp[welded & (turn_of >= 0.5)] = "onTheLoopLowerHalf"
    off = ~welded
    over = Pa[:, 1] > mid(Pa[:, 0])
    grp[off & over] = "offTheLoopUpperSide"
    grp[off & ~over] = "offTheLoopLowerSide"
    G = ["onTheLoopUpperHalf", "onTheLoopLowerHalf", "offTheLoopUpperSide", "offTheLoopLowerSide"]
    out = {"tool": os.path.basename(__file__), "toolSha256": hashlib.sha256(open(__file__, "rb").read()).hexdigest(),
           "tree": a.tree, "tier": a.tier,
           "a": {"file": os.path.basename(a.a), "sha256": hashlib.sha256(open(a.a, "rb").read()).hexdigest()},
           "b": {"file": os.path.basename(a.b), "sha256": hashlib.sha256(open(a.b, "rb").read()).hexdigest()},
           "says": "MEASURED on the two files' points. The loop is the fit's own (its code run to loop_turns). "
                   "The forecasts are sums of points in memory, not pictures; no file is written but this one.",
           "lipLoop": {"points": int(len(rows)), "closed": got["closed"], "upperHalf": int((turn < 0.5).sum()), "lowerHalf": int((turn >= 0.5).sum()),
                       "rowsWeldedToALoopPoint": int(welded.sum())},
           "restPointsThatDiffer": rest_moved,
           "rowsThatDifferInAnyShape": {"all": int(moved.sum()), **{k: int((moved & (grp == k)).sum()) for k in G}},
           "rowsOfTheLoopThatDiffer": {"upperHalfOf": [int((moved[up]).sum()), int(len(up))], "lowerHalfOf": [int((moved[lo]).sum()), int(len(lo))]},
           "shapesThatDiffer": {}}
    for i, nm in enumerate(na):
        m = np.abs(D[i]).max(1) > 1e-7
        if not m.any():
            continue
        e = {"rows": int(m.sum())}
        for k in G:
            s = m & (grp == k)
            if s.any():
                e[k] = {"rows": int(s.sum()), "mostMm": round(float(np.linalg.norm(D[i][s], axis=1).max()) * 1000, 3),
                        "yMm": [round(float(D[i][s, 1].min()) * 1000, 3), round(float(D[i][s, 1].max()) * 1000, 3)],
                        "zMm": [round(float(D[i][s, 2].min()) * 1000, 3), round(float(D[i][s, 2].max()) * 1000, 3)]}
        out["shapesThatDiffer"][nm] = e
    # the fit's reading of the loop's lower half in its named shapes
    k_ = np.ones(5) / 5.0
    o_ = np.argsort(Pa[lo][:, 0]); xs_ = Pa[lo][o_, 0]
    sm = lambda v: np.convolve(np.pad(v, 2, mode="edge"), k_, mode="valid")
    rd = {}
    for nm in fit.get("lowerRowBowsWithLipIn", {}):
        i = na.index(nm)
        ya, yb = sm(Sa[i][lo][o_, 1]), sm(Sb[i][lo][o_, 1])
        za, zb = sm(Sa[i][lo][o_, 2]), sm(Sb[i][lo][o_, 2])
        c = len(xs_) // 2
        rd[nm] = {"share": float(fit["lowerRowBowsWithLipIn"][nm]),
                  "lipsEdgeYAtTheLowerHalfsMiddlePointMm": {"a": round(float(ya[c]) * 1000, 3), "b": round(float(yb[c]) * 1000, 3), "bLessA": round(float(yb[c] - ya[c]) * 1000, 3)},
                  "lipsEdgeYMostDownMm": {"a": round(float(ya.min()) * 1000, 3), "b": round(float(yb.min()) * 1000, 3)},
                  "bLessAAcrossTheLowerHalfYMm": [round(float((yb - ya).min()) * 1000, 3), round(float((yb - ya).max()) * 1000, 3)],
                  "bLessAAcrossTheLowerHalfZMm": [round(float((zb - za).min()) * 1000, 3), round(float((zb - za).max()) * 1000, 3)],
                  "pointsOfTheLowerHalfWhereBDiffers": int((np.abs(Sb[i][lo] - Sa[i][lo]).max(1) > 1e-7).sum())}
    out["theFitsReadingOfTheLoopsLowerHalf"] = rd
    if a.poses:
        poses = json.load(open(a.poses))
        upper_side = np.isin(grp, ["onTheLoopUpperHalf", "offTheLoopUpperSide"])
        Su = [np.where(upper_side[:, None], Sb[i], Sa[i]) for i in range(len(na))]
        Sl = [np.where(upper_side[:, None], Sa[i], Sb[i]) for i in range(len(na))]
        op = {}
        for pn, w in poses.items():
            if not isinstance(w, dict):
                continue
            op[pn] = {"a": opening(pose(Pa, na, Sa, w), rows, turn), "b": opening(pose(Pb, nb, Sb, w), rows, turn),
                      "FORECAST bsStepsOnTheUpperSideAlone": opening(pose(Pa, na, Su, w), rows, turn),
                      "FORECAST bsStepsOnTheLowerSideAlone": opening(pose(Pa, na, Sl, w), rows, turn)}
        out["openingBetweenTheLoopsHalvesAtPoses"] = op
    json.dump(out, open(a.out, "w"), indent=1)
    print(json.dumps({k: out[k] for k in ("lipLoop", "restPointsThatDiffer", "rowsThatDifferInAnyShape", "rowsOfTheLoopThatDiffer")}))


if __name__ == "__main__":
    main()
