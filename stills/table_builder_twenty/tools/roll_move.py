# roll_move.py <dir of zz_forecast's files> <variant name> [<disc radius mm>]: the least move of the player's roll
# (a round of 33 mm lying at (-172, 292) mm, top 794 mm) that takes it off every dealt card's way on seeds 2, 3,
# 5 and 8, by sums alone: the flat is cut into squares of 0.5 mm; a square is taken when a card's outline on a
# going tick or at rest lies on it ("ways", every dealt card of every seat), when a standing thing's outline of
# things.txt lies on it ("things", the roll itself left out), when a face of a resting hand lower than the roll's
# top plus 3 mm lies over it ("hands"), or when it is farther than the felt's 517 mm from the middle ("edge").
# The roll may stand where its middle is at least its radius (plus the clearance named) from every taken square.
# Not reckoned: a hand not at rest, the men's reaches, the pot's later piles, cards thrown or gathered.
import sys, json, glob
import numpy as np
from scipy import ndimage
D, name = sys.argv[1], sys.argv[2]; R = float(sys.argv[3]) if len(sys.argv) > 3 else 33.0
X0, X1, Z0, Z1, H = -560.0, 200.0, 0.0, 560.0, 0.5
nx, nz = int((X1 - X0) / H), int((Z1 - Z0) / H)
gx = X0 + (np.arange(nx) + 0.5) * H; gz = Z0 + (np.arange(nz) + 0.5) * H
def fill(mask, poly):
    p = np.array(poly, dtype=np.float64)
    i0, i1 = max(0, int((p[:, 0].min() - X0) / H)), min(nx, int((p[:, 0].max() - X0) / H) + 1)
    k0, k1 = max(0, int((p[:, 1].min() - Z0) / H)), min(nz, int((p[:, 1].max() - Z0) / H) + 1)
    if i0 >= i1 or k0 >= k1: return
    xx, zz = np.meshgrid(gx[i0:i1], gz[k0:k1], indexing="ij")
    s = None; inn = np.ones(xx.shape, bool); n = len(p)
    area = sum(p[i, 0] * p[(i + 1) % n, 1] - p[(i + 1) % n, 0] * p[i, 1] for i in range(n))
    if abs(area) < 1e-9: return
    sg = 1 if area > 0 else -1
    for i in range(n):
        a, b = p[i], p[(i + 1) % n]
        inn &= sg * ((b[0] - a[0]) * (zz - a[1]) - (b[1] - a[1]) * (xx - a[0])) >= -1e-9
    mask[i0:i1, k0:k1] |= inn
CARD = (63.5, 89.0)
ways = np.zeros((nx, nz), bool); rest = np.zeros((nx, nz), bool); things = np.zeros((nx, nz), bool); hands = np.zeros((nx, nz), bool)
nw = 0
for seed in (2, 3, 5, 8):
    for l in open(f"{D}/fc.{name}.s{seed}.txt"):
        w = l.split()
        if len(w) < 16 or w[4] != "deal" or w[2] not in ("goes", "rest"): continue
        x, y, z, e0, e2, e8, e10 = [float(v) for v in w[5:12]]
        poly = [(x + e0 * i * CARD[0] / 2 + e8 * k * CARD[1] / 2, z + e2 * i * CARD[0] / 2 + e10 * k * CARD[1] / 2) for i, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        fill(rest if w[2] == "rest" else ways, poly); nw += 1
roll = None; names = []
for l in open(f"{D}/things.txt"):
    w = l.split()
    poly = [tuple(float(v) for v in c.split(",")) for c in w[-1].split(";")]
    if w[0] == "roll.You.0": roll = (float(w[2]), float(w[4]), float(w[6])); continue
    one = np.zeros((nx, nz), bool); fill(one, poly)
    if one.any(): things |= one; names.append(w[0])
j = json.load(open(sorted(glob.glob("/home/user/see/hand/see.scan.tick4*.a.61985a33.s2.rough.png.hand.json"))[0]))
low = roll[2] + 3.0; nh = 0
for s in ("left", "right"):
    T = np.array(j["world"][s], dtype=np.float64).reshape(-1, 3, 3) * 1000
    for t in T:
        if t[:, 1].min() < low: fill(hands, [(t[0, 0], t[0, 2]), (t[1, 0], t[1, 2]), (t[2, 0], t[2, 2])]); nh += 1
xx, zz = np.meshgrid(gx, gz, indexing="ij"); edge = np.hypot(xx, zz) > 517.0
def dist(m): return ndimage.distance_transform_edt(~m) * H
dw, dr, dt, dh, de = dist(ways), dist(rest), dist(things), dist(hands), dist(edge)
i0, k0 = int((roll[0] - X0) / H), int((roll[1] - Z0) / H)
print(f"roll at ({roll[0]:.0f}, {roll[1]:.0f}) mm, top {roll[2]:.0f} mm, radius {R:.1f} mm; {nw} card outlines of the ways and rests on four seeds; {len(names)} standing things in the cut; {nh} hand faces lower than {low:.0f} mm")
print(f"today its middle is from the nearest: way {dw[i0, k0]:.1f} mm (under {R:.0f} means the way is over it), card at rest {dr[i0, k0]:.1f}, standing thing {dt[i0, k0]:.1f}, hand face {dh[i0, k0]:.1f}, felt's edge {de[i0, k0]:.1f}")
def least(label, ok):
    d = np.where(ok, np.hypot(xx - roll[0], zz - roll[1]), 1e9); i = np.unravel_index(d.argmin(), d.shape)
    if d[i] > 1e8: print(f"{label}: no place in the cut"); return
    near = []
    for nm, m in (("way", dw), ("card at rest", dr), ("thing", dt), ("hand", dh), ("edge", de)): near.append(f"{nm} {m[i] - R:.1f}")
    print(f"{label}: {d[i]:.1f} mm, by x {gx[i[0]] - roll[0]:+.1f}, z {gz[i[1]] - roll[1]:+.1f}, to ({gx[i[0]]:.1f}, {gz[i[1]]:.1f}); the round's rim is then from the nearest: " + ", ".join(near) + " mm")
C = 3.0
least("least move off the ways alone", dw >= R)
least("least move off the ways and the cards at rest", (dw >= R) & (dr >= R))
least("least move off the ways, the cards at rest and the standing things, on the felt", (dw >= R) & (dr >= R) & (dt >= R) & (de >= R))
least("the same, 3 mm clear of each", (dw >= R + C) & (dr >= R + C) & (dt >= R + C) & (de >= R + C))
least("the same, 3 mm clear of each, and not under a resting hand's low faces", (dw >= R + C) & (dr >= R + C) & (dt >= R + C) & (de >= R + C) & (dh >= R + C))
for lab, sel in (("toward the player's left (x less)", (np.abs(zz - roll[1]) < H) & (xx < roll[0])), ("toward the middle of the row (x more)", (np.abs(zz - roll[1]) < H) & (xx > roll[0])), ("toward Sal (z less)", (np.abs(xx - roll[0]) < H) & (zz < roll[1])), ("toward the player (z more)", (np.abs(xx - roll[0]) < H) & (zz > roll[1]))):
    least(f"along one line, {lab}, 3 mm clear of ways, cards, things, edge and low hand faces", sel & (dw >= R + C) & (dr >= R + C) & (dt >= R + C) & (de >= R + C) & (dh >= R + C))
