"""eyelook_rows_under_the_balls_by_file.py: how far the eight eyeLook shapes move the head's points under each ball, by file (numpy; no render).

    python3 -B eyelook_rows_under_the_balls_by_file.py --film F.glb --rough R.glb --out OUT.json

A read for a forecast on paper (B6356 (4)): it builds nothing, changes no file and holds nothing to a bar.
The files are read by this folder's eye_rows.load (the head's points at rest with the node's place, its shapes' POSITION rows, the two
balls' points). For each tier and each of eyeLook In, Out, Up, Down, Left and Right, with the ball of the shape's own side:
  the box        the head's points whose x lies within 1.4 radii and whose y within 1.1 radii of the ball's middle (eye_rows.eye's own box),
                 that stand UNDER the ball's middle (y less than it) and on the face's side of it (see 'front');
  front          the sign of z on which the box's points stand from the ball's middle at rest (their mean), so 'forward' is said by the file;
  moved          how many of the box's points the shape moves by 0.01 mm or more, the greatest move in mm, and the greatest move forward
                 and backward along z in mm, at the shape's whole weight 1 (the page lays at most 0.9 of it; lid_looks.py's first lines);
  whole shape    how many of the head's points it moves by 0.01 mm or more and its greatest move in mm.
'Under the ball's middle in its box' is this reader's own measure and is NOT the lower lid's list of points: it takes in the cheek's top
too. The tool says nothing of how an eye looks and calls nothing met.
"""
import argparse, hashlib, json, os, sys
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import eye_rows as er  # noqa: E402

ap = argparse.ArgumentParser()
for k in ("film", "rough", "out"):
    ap.add_argument("--" + k, required=True)
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/eyelook_rows_under_the_balls_by_file.py",
       "says": "by file, no render; at each shape's whole weight 1; 'under the ball's middle in its box' is this reader's own measure, not the lower lid's list of points; nothing is held to a bar",
       "tiers": {}}
for tier in ("film", "rough"):
    path = getattr(a, tier)
    M = er.load(path)
    H = M["head"]
    T = {"sha256": sha(path), "points": int(len(H["P"])), "shapes": {}}
    for side, word in (("L", "Left"), ("R", "Right")):
        e = M["eyeball_" + side]["P"]
        mid = (e.min(0) + e.max(0)) / 2
        R = max(e[:, 0].max() - e[:, 0].min(), e[:, 1].max() - e[:, 1].min()) / 2
        P = H["P"]
        box = (np.abs(P[:, 0] - mid[0]) <= R * 1.4) & (np.abs(P[:, 1] - mid[1]) <= R * 1.1)
        front = 1.0 if float((P[box, 2] - mid[2]).mean()) > 0 else -1.0
        under = box & (P[:, 1] < mid[1]) & ((P[:, 2] - mid[2]) * front > 0)
        for look in ("In", "Out", "Up", "Down"):
            name = "eyeLook" + look + word
            if name not in H["names"]:
                T["shapes"][name] = None
                continue
            D = H["S"][H["names"].index(name)] * 1000.0
            L = np.linalg.norm(D, axis=1)
            U = D[under]
            LU = L[under]
            fz = U[:, 2] * front
            T["shapes"][name] = {"ball": "eyeball_" + side, "ballsRadiusMm": round(float(R * 1000), 2), "frontIsZ": "+" if front > 0 else "-",
                                 "underTheBallsMiddleInItsBox": {"points": int(under.sum()), "moved": int((LU >= 0.01).sum()), "greatestMoveMm": round(float(LU.max()), 3) if len(LU) else 0.0,
                                                                 "greatestForwardMm": round(float(max(fz.max(), 0)), 3) if len(LU) else 0.0, "greatestBackwardMm": round(float(max(-fz.min(), 0)), 3) if len(LU) else 0.0,
                                                                 "greatestUpMm": round(float(max(U[:, 1].max(), 0)), 3) if len(LU) else 0.0, "greatestDownMm": round(float(max(-U[:, 1].min(), 0)), 3) if len(LU) else 0.0},
                                 "wholeShape": {"moved": int((L >= 0.01).sum()), "greatestMoveMm": round(float(L.max()), 3)}}
    out["tiers"][tier] = T
json.dump(out, open(a.out, "w"), indent=1)
for tier, T in out["tiers"].items():
    print(f"{tier} sha256 {T['sha256'][:8]}, {T['points']} points")
    for name, s in T["shapes"].items():
        if s is None:
            print(f"  {name}: not in the file")
            continue
        u, w = s["underTheBallsMiddleInItsBox"], s["wholeShape"]
        print(f"  {name:<17} under the ball: {u['moved']:>4} of {u['points']:>4} moved, most {u['greatestMoveMm']:.2f} mm, forward {u['greatestForwardMm']:.2f}, back {u['greatestBackwardMm']:.2f}, up {u['greatestUpMm']:.2f}, down {u['greatestDownMm']:.2f}; whole shape {w['moved']} moved, most {w['greatestMoveMm']:.2f} mm")
