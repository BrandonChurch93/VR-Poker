#!/usr/bin/env python3
# Bar 4 by the triangles: for every shape a fitted head carries, at the largest weight the game uses (the faces'
# owner's list; 1.0 where he named none; see flesh.py), and for the whole faces in fit/<man>.json, how many
# points of the teeth, tongue and gums lie in the flesh, counted as tests/faces.head.vince.test.ts counts them (a ray
# to the front crosses the skin and the hollow an odd number of times, and one of two rays tilted 4 degrees does too),
# and how deep the deepest lies under the nearest soft triangle; and how many places of the hollow's own wall
# (its triangles off the lip loop, 12 places each) lie outside the head's skin.
#   python3 pipeline/mouth/sweep.py --man sal --tier film --glb public/assets/men/sal-head.film.glb [--out file.json]
import argparse, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
from flesh import LARGEST, DEEPER_MM, through, sweep_faces, wall_out

HERE = os.path.dirname(os.path.abspath(__file__))
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--man", required=True); ap.add_argument("--tier", required=True); ap.add_argument("--glb", required=True); ap.add_argument("--out", default=None)
    a = ap.parse_args()
    fit = json.load(open(os.path.join(HERE, "fit", f"{a.man}.json")))
    fit = {**fit, **fit.get(a.tier, {})}      # a tier's own settings, as fit_mouth.py reads them
    import flesh as _flesh
    _flesh.ONE_SHEET = bool(fit.get("oneSheet"))
    _flesh.STEEP_RAYS = bool(fit.get("steepRays"))
    g, b = glbio.load(a.glb); draw = glbio.read_draw(g, b, fit.get("headNode", "head"))
    P0 = draw["attrs"]["POSITION"].astype(float); F = draw["idx"].astype(np.int64); names = draw["names"]
    part = np.round(draw["attrs"]["_PART"][:, 0]).astype(int)
    soft = F[np.isin(part[F[:, 0]], (0, 5))]
    hard = np.nonzero(np.isin(part, (1, 2, 3, 4)))[0]
    faces = sweep_faces(names, fit)
    loose = sweep_faces(names, fit, driven=False)
    res, worst = {}, {"points": 0, "deeper": 0, "deepestMm": 0.0}
    idle = {}
    wall_res = {}; n_loop = draw["mesh"]["extras"]["mouthInside"]["loopPoints"]
    for nm, f in {**faces, **{"(not driven) " + k: v for k, v in loose.items()}}.items():
        P = P0.copy()
        for sh, wgt in f.items():
            if sh in names:
                P += wgt * draw["targets"][names.index(sh)]
        thr, depth = through(P, soft, hard)
        if not nm.startswith("(not driven) "):
            _, places = wall_out(P, F, part, n_loop)
            if places.sum():
                wall_res[nm] = {"triangles": int((places > 0).sum()), "places": int(places.sum())}
        if len(thr) and nm.startswith("(not driven) "):
            idle[nm[13:]] = {"points": int(len(thr)), "deepestMm": round(float(depth.max()), 2), "byPart": {str(p): int((part[thr] == p).sum()) for p in (1, 2, 3, 4)}}
        elif len(thr):
            res[nm] = {"points": int(len(thr)), "deeperThan0.2mm": int((depth > DEEPER_MM).sum()), "deepestMm": round(float(depth.max()), 2),
                       "byPart": {str(p): int((part[thr] == p).sum()) for p in (1, 2, 3, 4)}}
            worst = {"points": max(worst["points"], len(thr)), "deeper": max(worst["deeper"], int((depth > DEEPER_MM).sum())), "deepestMm": max(worst["deepestMm"], round(float(depth.max()), 2))}
    out = {"man": a.man, "tier": a.tier, "facesTried": len(faces), "facesWithAPointInTheFlesh": len(res), "worst": worst, "byFace": res,
           "hollowsWall": {"note": "the hollow's triangles off the lip loop, 12 places a triangle: places outside the head's skin", "facesWithAPlaceOutside": len(wall_res),
                           "places": int(sum(v["places"] for v in wall_res.values())), "byFace": wall_res},
           "shapesTheGameDoesNotDrive": {"note": "each at 1.0; outside bar 4, listed so that nobody is surprised", "byShape": idle}}
    if a.out:
        json.dump(out, open(a.out, "w"), indent=1)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
