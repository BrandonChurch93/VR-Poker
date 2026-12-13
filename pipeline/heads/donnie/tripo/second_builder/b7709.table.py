# B7709 7: b7709.boxes.py's own rule, and TWO things more: XOR=a:b,... counts the px of each set that two chains do not share
# (F13), and MASKS=<npz> keeps each chain's ridden sets for the sheet's outlines. Pushed BEFORE it is run.
# B7709 5 (i): THE BOXES WHERE HIS HEAD HAS TIPPED. A reading of kept px; NO read of the copy. Pushed BEFORE it is run.
# RULE: the marks are SIFT points (cv2) of the drawn picture on and around his head at rest (the fit's skin px grown by GROW px:
# hair's edge, ear, eye, brow, nose, moustache). They are matched to the next still (ratio 0.75) and ONE similarity (turn, scale,
# shift; cv2.estimateAffinePartial2D, RANSAC at 2 px) is kept: the greatest set of marks that move as one, his skull. PATCH and
# CHEEK (b7610's sets, lines 14 to 41) ride that similarity, nearest px. The box rides his SKULL, not his skin: where a laugh
# lifts the cheek's skin the box holds its place on the skull. Chains: NAME=still>still>still; the sets start on the first
# (film's rest px) and are read on the last. A chain to another still AT REST must give the sets back: px not given back counted.
# usage: python3 -B b7709.boxes.py <fit.npz> <out.json> A=<A still> GROW=<px> NAME=<p1>><p2>[><p3>] ...
import os, sys, json, math
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
import cv2
GROW = int(arg.pop("GROW", "25")); arg.pop("A"); XOR = arg.pop("XOR", ""); MASKS = arg.pop("MASKS", ""); kept = {}
sift = cv2.SIFT_create()
def gray(p): return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2GRAY)
def hop(p1, p2, head):
    g1, g2 = gray(p1), gray(p2)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * GROW + 1, 2 * GROW + 1))
    m1 = cv2.dilate(head.astype(np.uint8) * 255, k)
    ys, xs = np.nonzero(m1); m2 = np.zeros_like(m1); m2[max(0, ys.min() - 150):ys.max() + 150, max(0, xs.min() - 150):xs.max() + 150] = 255
    k1, d1 = sift.detectAndCompute(g1, m1); k2, d2 = sift.detectAndCompute(g2, m2)
    mm = [a for a, b in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < 0.75 * b.distance]
    s = np.float32([k1[a.queryIdx].pt for a in mm]); d = np.float32([k2[a.trainIdx].pt for a in mm])
    M, inl = cv2.estimateAffinePartial2D(s, d, method=cv2.RANSAC, ransacReprojThreshold=2.0, maxIters=5000, confidence=0.999)
    inl = inl.ravel().astype(bool); r = np.linalg.norm(s[inl] @ M[:, :2].T + M[:, 2] - d[inl], axis=1)
    info = {"marks at rest": len(k1), "matched": len(mm), "moving as one": int(inl.sum()), "their miss, median px": round(float(np.median(r)), 2),
            "turn deg": round(math.degrees(math.atan2(M[1, 0], M[0, 0])), 2), "scale": round(float(np.hypot(M[0, 0], M[1, 0])), 4),
            "shift px (x, y) of the head box's middle": [round(float(v), 1) for v in (M @ np.array([996.0, 534.0, 1.0]) - np.array([996.0, 534.0]))]}
    return M, info
def warp(m, M): return cv2.warpAffine(m.astype(np.uint8), M, (m.shape[1], m.shape[0]), flags=cv2.INTER_NEAREST) > 0
out = {"what": "B7709 5 (i): PATCH and CHEEK riding ONE similarity of his head's marks, still to still; kept px; the copy not opened", "grow px": GROW,
       "sets at rest, px": {k: int(m.sum()) for k, m in sets.items()}, "chains": {}}
for name, chain in arg.items():
    ps = chain.split(">"); cur = {k: m.copy() for k, m in sets.items()}; head = skin.copy(); o = {"stills": ps, "hops": []}
    for p1, p2 in zip(ps[:-1], ps[1:]):
        M, info = hop(p1, p2, head); o["hops"].append(info); cur = {k: warp(m, M) for k, m in cur.items()}; head = warp(head, M)
    S = rd(ps[-1]); o["skin clipped under the head's mask"] = int(((S >= 254).any(2) & head).sum())
    for k, m in cur.items():
        a = S[m]; pre = backl(lin(a)).mean(0)
        o[k] = {"px": int(len(a)), "clipped": int((a >= 254).any(1).sum()), "level": round(float(pre @ W), 4),
                "px not given back (in one set and not the other, against the rest's)": int((m ^ sets[k]).sum())}
    o["patch over cheek"] = round(o["PATCH"]["level"] / o["CHEEK"]["level"], 3)
    out["chains"][name] = o; kept[name] = cur; print(name, json.dumps(o))
out["px two chains do not share"] = {}
for pr in [p for p in XOR.split(",") if p]:
    a, b = pr.split(":"); out["px two chains do not share"][pr] = {k: int((kept[a][k] ^ kept[b][k]).sum()) for k in sets}; print("XOR", pr, out["px two chains do not share"][pr])
if MASKS: np.savez_compressed(MASKS, **{n + "." + k: m for n, c in kept.items() for k, m in c.items()})
json.dump(out, open(fout, "w"), indent=1)
