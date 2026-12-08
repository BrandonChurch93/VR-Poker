#!/usr/bin/env python3
"""A print from a /tmp copy of the approved H5 (never the file in references/approved): the five cards' left long
edges fitted on the picture, the fan's pivot and half a card's width from them, the feet, and where up each card the
thumb's skin stands before its face. usage: feet_print.py COPY.png [OUT.png]"""
import sys, numpy as np, cv2
im = cv2.imread(sys.argv[1]); assert im is not None and im.shape[1] == 2720, im.shape
g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.2)
# read by eye on a 20 px grid: two points on each card's left long edge, from its top end down (the front card's
# is its upper-left long edge, from its top corner)
EYE = [((577, 965), (615, 1150)), ((658, 947), (651, 1150)), ((760, 947), (685, 1137)), ((847, 990), (735, 1122)), ((945, 1055), (780, 1137))]
def fit(a, b):
    # the by-eye line itself: a fit of the luma's steepest step along it was tried and dropped (it took the cards'
    # printed art for the edge: rms up to 6 px, the front card's lean 11 degrees off both long edges read by eye)
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a)
    return (a + b) / 2, d, 0.0, 2
edges = [fit(a, b) for a, b in EYE]
lean = [float(np.degrees(np.arctan2(-d[0], d[1]))) for m, d, r, n in edges]
print("left long edges by eye: lean from upright " + ", ".join(f"{l:+.1f}" for l in lean) + " degrees")
# the front card's long side: its upper-left long edge's top corner to the corner at its foot, read by eye
TOP5, FOOT5B, TOPR5 = np.array([945., 1055.]), np.array([795., 1375.]), np.array([1040., 1215.])
L5 = float(np.linalg.norm(FOOT5B - TOPR5)); W5 = float(np.linalg.norm(TOPR5 - TOP5))
print(f"the front card by eye: its lower long edge {L5:.1f} px, its top short edge {W5:.1f} px (long over short {L5/W5:.2f}; a card 1.40)")
W = W5; h = W / 2; L = 1.402 * W
# the pivot: the point nearest the five cards' middle lines (each its left edge moved half a width right)
A, B = [], []
for m, d, r, n in edges:
    right = np.array([d[1], -d[0]]); A.append(right); B.append(right @ m + h)
P = np.linalg.lstsq(np.array(A), np.array(B), rcond=None)[0]
miss = np.array(A) @ P - np.array(B)
print(f"the point nearest the five middle lines ({P[0]:.1f}, {P[1]:.1f}); they miss it by " + ", ".join(f"{x:+.1f}" for x in miss) + " px")
for name, LL in (("a card's long side as 1.402 of the front card's short edge", L), ("the front card's long edge by eye", L5)):
    tops = []
    # each card's top end: where the fitted edge's top was read by eye (the first point of EYE), put on the fitted line
    feet = []
    for (a, b), (m, d, r, n) in zip(EYE, edges):
        a = np.array(a, float); tl = m + d * ((a - m) @ d); right = np.array([d[1], -d[0]])
        feet.append(tl + d * LL + right * h)
    feet = np.array(feet)
    far = float(np.linalg.norm(feet[0] - feet[-1])); nb = [float(np.linalg.norm(feet[i + 1] - feet[i])) for i in range(4)]
    rp = [float(np.linalg.norm(f - P)) for f in feet]
    print(f"with {name} ({LL:.1f} px): feet's middles " + " ".join(f"({f[0]:.0f}, {f[1]:.0f})" for f in feet) + f"; first to last {far:.1f} px = {far/W:.2f} of a card's width; neighbours " + ", ".join(f"{x/W:.2f}" for x in nb) + "; from the pivot " + ", ".join(f"{x/W:.2f}" for x in rp))
# the thumb: skin before the faces. A face is the card's rectangle from its fitted edge; the nearest card at a point
# is the last card whose rectangle holds it.
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hh, ss, vv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
skin = (((hh <= 25) | (hh >= 172)) & (ss >= 60) & (ss <= 190) & (vv >= 70)).astype(np.uint8)
skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
nl, lab = cv2.connectedComponents(skin, connectivity=8); skin = (lab == lab[1175, 740]).astype(np.uint8)  # the piece the thumb's pad is in
ys, xs = np.mgrid[880:1420, 540:1080]
pt = np.stack([xs, ys], -1).astype(float)
for name, LL in (("1.402 of the front card's short edge", L), ("the front card's long edge by eye", L5)):
    card = np.zeros(xs.shape, np.uint8); up = np.zeros(xs.shape, np.float32)
    for i, ((a, b), (m, d, r, n)) in enumerate(zip(EYE, edges)):
        a = np.array(a, float); tl = m + d * ((a - m) @ d); right = np.array([d[1], -d[0]])
        al = (pt - tl) @ d; ac = (pt - tl) @ right
        inside = (al >= 0) & (al <= LL) & (ac >= 0) & (ac <= W)
        card[inside] = i + 1; up[inside] = (1 - al / LL)[inside]
    sk = skin[880:1420, 540:1080] > 0
    out = []
    for c in range(1, 6):
        sel = sk & (card == c); k = int(sel.sum()); tot = int((card == c).sum())
        out.append(f"card {c}: {k} px of {tot}" + (f", {np.percentile(up[sel], 5):.2f} to {np.percentile(up[sel], 95):.2f} (5th to 95th), mean {up[sel].mean():.2f}" if k > 50 else ""))
    print(f"skin before the faces, how far up the card (0 the foot, 1 the top), a card's long side {name}: " + "; ".join(out))
if len(sys.argv) > 2:
    o = im[880:1420, 540:1080].copy()
    for (a, b), (m, d, r, n) in zip(EYE, edges):
        a = np.array(a, float); tl = m + d * ((a - m) @ d); right = np.array([d[1], -d[0]])
        q = np.array([tl, tl + right * W, tl + right * W + d * L, tl + d * L]) - [540, 880]
        cv2.polylines(o, [q.astype(np.int32)], True, (0, 0, 255), 1)
    cv2.circle(o, (int(P[0] - 540), int(P[1] - 880)), 5, (255, 0, 0), -1)
    o[skin[880:1420, 540:1080] > 0] = (0.5 * o[skin[880:1420, 540:1080] > 0] + [0, 127, 0]).astype(np.uint8)
    cv2.imwrite(sys.argv[2], cv2.resize(o, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4))
