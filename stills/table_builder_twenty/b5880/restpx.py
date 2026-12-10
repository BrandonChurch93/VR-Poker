# restpx.py <dir> <tick> <tag before or -> <tag after> <tier>: reads by picture on the takes of zz_resttake.
# (A) with both tags, bar 5 of form G: the px of the seat's still that differ between the two trees, and how many of
#     them lie outside the px the row's five cards change on either tree (a tree's still against the same still with
#     its five cards said away: the cards, their shadows and their light).
# (B) on the after tag, the lead's B5880 (3): for the seat's view and the side's, each resting hand's px (its faces as
#     the camera sees them, from the page) that lie inside the outline of the player's roll and of his glass (the
#     kind's round and height through the page's camera), and of those the px where the thing is drawn over the hand
#     (the still differs from the same still with roll and glass said away) and where the hand is drawn over the thing.
import sys, json
import numpy as np
from PIL import Image
D, T, B, A, TIER = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
f = lambda tag, view, v: f"{D}/see.rest.tick{T}.{view}.{v}.{tag}.{TIER}.png"
img = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.int16)
def fill_tris(P, W, H):
    """P: n x 3 x 2 px corners. Returns the mask of px whose middle lies in a triangle."""
    m = np.zeros((H, W), bool)
    for t in P:
        x0, x1 = int(np.floor(t[:, 0].min())), int(np.ceil(t[:, 0].max())); y0, y1 = int(np.floor(t[:, 1].min())), int(np.ceil(t[:, 1].max()))
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W - 1), min(y1, H - 1)
        if x0 > x1 or y0 > y1: continue
        xx, yy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        a, b, c = t
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12: continue
        u = ((b[1] - c[1]) * (xx - c[0]) + (c[0] - b[0]) * (yy - c[1])) / d; v = ((c[1] - a[1]) * (xx - c[0]) + (a[0] - c[0]) * (yy - c[1])) / d
        m[y0:y1 + 1, x0:x1 + 1] |= (u >= 0) & (v >= 0) & (1 - u - v >= 0)
    return m
def hull(pts):
    pts = sorted(set(map(tuple, np.round(pts, 6))))
    cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo = []
    for p in pts:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    up = []
    for p in reversed(pts):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return np.array(lo[:-1] + up[:-1])
if B != "-":
    a0, b0, a1, b1 = img(f(B, "seat", "a")), img(f(B, "seat", "b")), img(f(A, "seat", "a")), img(f(A, "seat", "b"))
    d = (a0 != a1).any(axis=2); mo = (a0 != b0).any(axis=2); mn = (a1 != b1).any(axis=2); bb = (b0 != b1).any(axis=2)
    ys, xs = np.nonzero(d)
    print(f"(A) {TIER} {a0.shape[1]}x{a0.shape[0]}, tick {T}, {B} against {A}: px that differ {int(d.sum())} of {d.size}" + (f", in the box x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}" if d.any() else "") + f"; px the row's cards change on {B}: {int(mo.sum())}, on {A}: {int(mn.sum())}; px that differ and lie outside both: {int((d & ~mo & ~mn).sum())}; with the row said away on both trees the two stills differ in {int(bb.sum())} px")
for view in ("seat", "side"):
    a, c = img(f(A, view, "a")), img(f(A, view, "c")); H, W = a.shape[:2]
    j = json.load(open(f(A, view, "a") + ".hand.json")); cam = j["cam"]
    M = np.array(cam["proj"]).reshape(4, 4).T @ np.array(cam["inv"]).reshape(4, 4).T
    def px(p3):
        q = M @ np.array([p3[0], p3[1], p3[2], 1.0]); return ((q[0] / q[3] + 1) / 2 * W, (1 - q[1] / q[3]) / 2 * H)
    take = json.load(open(f"{D}/see.rest.tick{T}.{view}.a.{A}.take.json")); things = {t["id"]: t for t in take["slices"]["things"][0][1]["list"] if t}
    diff = (a != c).any(axis=2)
    hands = {}
    for s in ("left", "right"):
        S = np.array(j["seen"][s]).reshape(-1, 3, 3); P = np.stack([(S[:, :, 0] + 1) / 2 * W, (1 - S[:, :, 1]) / 2 * H], axis=2)
        ok = (np.abs(S[:, :, 2]) <= 1).all(axis=1); hands[s] = fill_tris(P[ok], W, H)
    for tid, r, h in (("roll.You.0", 0.033, 0.054), ("glass.You", 0.039, 0.085)):
        p = things[tid]["p"]; ring = [px((p[0] + r * np.cos(k), y, p[2] + r * np.sin(k))) for y in (p[1] - h / 2, p[1] + h / 2) for k in np.linspace(0, 2 * np.pi, 96, endpoint=False)]
        hl = hull(np.array(ring)); R = fill_tris(np.array([[hl[0], hl[i], hl[i + 1]] for i in range(1, len(hl) - 1)]), W, H)
        line = f"(B) {TIER} {W}x{H} {view}, {A}, tick {T}: {tid} at ({p[0] * 1000:.0f}, {p[2] * 1000:.0f}) mm, foot {(p[1] - h / 2) * 1000:.0f}, top {(p[1] + h / 2) * 1000:.0f} mm: outline {int(R.sum())} px, drawn (differs with it said away) {int((R & diff).sum())} px"
        for s in ("left", "right"):
            n = hands[s] & R
            line += f"; {s} hand {int(hands[s].sum())} px, in the outline {int(n.sum())}, of those the thing is drawn over the hand on {int((n & diff).sum())} and the hand over the thing on {int((n & ~diff).sum())}"
        print(line)
