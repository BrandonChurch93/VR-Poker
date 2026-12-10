# dealhand_move.py <.hand.json of a landing tick with all five of the player's cards down> <the cards, comma'd>:
# the least move that clears all nine points of all five cards of the player's row from the faces of the seat's two
# resting hands (B5824 (3)). The hands' faces in the world come from still-file.hand.mjs (world, metres); a point
# is under a hand when it lies inside a face's outline seen from straight above (every face is above the felt).
# Roads: a raster of the hands' outlines from above at 0.25 mm a px for the search in 1 mm steps; then every found
# move is read again, exactly, face by face, at the move and at 1 mm less. Moves reckoned: the row as one (any
# way; along z alone; along x alone), the row's step (74 mm now), and each hand alone (any way; x alone; z alone).
# Not reckoned: a hand turned, a hand lifted, a hand in another pose.
import sys, json
import numpy as np
from PIL import Image, ImageDraw
j = json.load(open(sys.argv[1])); ids = sys.argv[2].split(",")
CARD = (0.0635, 0.089); R = 0.00025; X0, Z0, N = -0.6, -0.1, 4800
pts = {}
for c in ids:
    m = j["cards"][c]["m"]
    pts[c] = np.array([[m[0] * i * CARD[0] / 2 + m[8] * k * CARD[1] / 2 + m[12], m[2] * i * CARD[0] / 2 + m[10] * k * CARD[1] / 2 + m[14]] for i in (-1, 0, 1) for k in (-1, 0, 1)])
tri = {s: np.array(j["world"][s]).reshape(-1, 3, 3)[:, :, [0, 2]] for s in ("left", "right")}
def exact(P, s):
    """How many of the points P (n, 2) lie inside a face of hand s, seen from above."""
    T = tri[s]; a, b, c = T[:, 0], T[:, 1], T[:, 2]
    n = 0
    for p in P:
        d = (b[:, 1] - c[:, 1]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 1] - c[:, 1])
        ok = np.abs(d) > 1e-14
        u = ((b[:, 1] - c[:, 1]) * (p[0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (p[1] - c[:, 1])) / np.where(ok, d, 1)
        v = ((c[:, 1] - a[:, 1]) * (p[0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (p[1] - c[:, 1])) / np.where(ok, d, 1)
        n += bool(np.any(ok & (u >= 0) & (v >= 0) & (1 - u - v >= 0)))
    return n
mask = {}
for s in tri:
    im = Image.new("1", (N, N), 0); d = ImageDraw.Draw(im)
    for t in tri[s]: d.polygon([((x - X0) / R, (z - Z0) / R) for x, z in t], fill=1)
    mask[s] = np.array(im, dtype=bool)
def under(P, s):
    ix = np.clip(np.round((P[..., 0] - X0) / R).astype(int), 0, N - 1); iz = np.clip(np.round((P[..., 1] - Z0) / R).astype(int), 0, N - 1)
    return mask[s][iz, ix]
ALL = np.concatenate([pts[c] for c in ids])
print(f"MOVE tick {j['tick']}: cards {', '.join(f'{c} at ({pts[c][4][0]*1000:.1f}, {pts[c][4][1]*1000:.1f})' for c in ids)} mm; points under as they lie: left {exact(ALL, 'left')} of 45 (raster {int(under(ALL, 'left').sum())}), right {exact(ALL, 'right')} of 45 (raster {int(under(ALL, 'right').sum())})")
for s in tri: print(f"MOVE the {s} hand's faces from above: x {tri[s][:, :, 0].min()*1000:.1f} to {tri[s][:, :, 0].max()*1000:.1f}, z {tri[s][:, :, 1].min()*1000:.1f} to {tri[s][:, :, 1].max()*1000:.1f} mm")
g = np.arange(-400, 401) / 1000.0; DX, DZ = np.meshgrid(g, g, indexing="ij")
def best(ok, DX, DZ, what, check):
    """The least move among the ok ones, read again exactly at it and at 1 mm less along the same line."""
    if not ok.any(): print(f"MOVE {what}: none within 400 mm"); return
    d = np.where(ok, np.hypot(DX, DZ), 9); k = np.unravel_index(np.argmin(d), d.shape); dx, dz = DX[k], DZ[k]; L = d[k]
    at = check(dx, dz); less = check(dx * (L - 0.001) / L, dz * (L - 0.001) / L) if L > 0 else None
    print(f"MOVE {what}: {L*1000:.1f} mm (x {dx*1000:+.0f}, z {dz*1000:+.0f}); read again face by face: points under at that move {at}, at 1 mm less {less}")
def row_under(dx, dz): return exact(ALL + [dx, dz], "left") + exact(ALL + [dx, dz], "right")
def lookup(px, pz, s):
    return mask[s][np.clip(np.round((pz - Z0) / R).astype(int), 0, N - 1), np.clip(np.round((px - X0) / R).astype(int), 0, N - 1)]
ok = np.ones(DX.shape, bool); onfelt = np.ones(DX.shape, bool)
for p in ALL:
    ok &= ~(lookup(p[0] + DX, p[1] + DZ, "left") | lookup(p[0] + DX, p[1] + DZ, "right")); onfelt &= np.hypot(p[0] + DX, p[1] + DZ) <= 0.517
best(ok, DX, DZ, "the row as one, any way", row_under)
best(ok & onfelt, DX, DZ, "the row as one, any way, every point still on the felt (517 mm)", row_under)
best(ok & (DX == 0) & (DZ < 0), DX, DZ, "the row as one, toward the middle along z alone", row_under)
best(ok & (DX == 0) & (DZ > 0), DX, DZ, "the row as one, toward the player along z alone", row_under)
best(ok & (DX == 0) & (DZ > 0) & onfelt, DX, DZ, "the row as one, toward the player along z alone, on the felt", row_under)
best(ok & (DZ == 0), DX, DZ, "the row as one, along x alone", row_under)
# the row's step: card i of five at x = (i - 2) * step from the row's middle, the cards as they are turned
mid = np.mean([pts[c][4] for c in ids], axis=0); order = sorted(ids, key=lambda c: pts[c][4][0]); now = (pts[order[-1]][4][0] - pts[order[0]][4][0]) / 4
def stepped(step): return np.concatenate([pts[c] + [(i - 2) * step + mid[0] - pts[c][4][0], 0] for i, c in enumerate(order)])
res = [(st, exact(stepped(st / 1000), "left") + exact(stepped(st / 1000), "right")) for st in range(0, 201)]
clear = [st for st, n in res if n == 0]
below = [st for st in clear if st <= now * 1000 + 1e-6]; above = [st for st in clear if st > now * 1000 + 1e-6]
print(f"MOVE the row's step (now {now*1000:.1f} mm, a card is 63.5 mm wide), read face by face at every whole mm from 0 to 200: the widest step not over the one now that clears all 45 points: {str(max(below)) + ' mm (under at 1 mm more: ' + str(dict(res)[max(below) + 1]) + ')' if below else 'none'}; a wider step that clears: {str(min(above)) + ' mm' if above else 'none to 200 mm'}")
for s in tri:
    okh = np.ones(DX.shape, bool)
    for p in ALL: okh &= ~lookup(p[0] - DX, p[1] - DZ, s)
    chk = lambda dx, dz, s=s: exact(ALL - [dx, dz], s)
    best(okh, DX, DZ, f"the {s} hand alone, any way", chk)
    best(okh & (DZ == 0), DX, DZ, f"the {s} hand alone, along x alone", chk)
    best(okh & (DX == 0), DX, DZ, f"the {s} hand alone, along z alone", chk)
