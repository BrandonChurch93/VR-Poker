# Scratch: the rim's row's wording tried on saved stills. usage: rim.py <tag> <tier> <tick> [run]
import sys, json, numpy as np
from PIL import Image
tag, tier, tick = sys.argv[1], sys.argv[2], sys.argv[3]
RUN = int(sys.argv[4]) if len(sys.argv) > 4 else 9
FELT_Y, RISE, R_FELT, R_TABLE, MOST = 0.74, 0.012, 0.517, 0.6, 1.0
ld = lambda n: np.asarray(Image.open(f"/dev/shm/edge/rim.{tag}.{tier}.{tick}.{n}.png").convert("RGB"), dtype=np.float64)
A, N, B = ld("all"), ld("nohaze"), ld("bare")
H, W, _ = A.shape
L = json.load(open(f"/dev/shm/edge/rim.{tag}.{tier}.{tick}.lens.json"))
Mw = np.array(L["world"]).reshape(4, 4).T; Mu = np.array(L["unproject"]).reshape(4, 4).T
xs, ys = np.meshgrid(np.arange(W), np.arange(H))
ndc = np.stack([(xs + 0.5) / W * 2 - 1, 1 - (ys + 0.5) / H * 2, np.full(xs.shape, 0.5), np.ones(xs.shape)], -1)
u = ndc @ Mu.T; u = u / u[..., 3:4]
p = u @ Mw.T; p = p[..., :3] / p[..., 3:4]
eye = Mw[:3, 3]; d = p - eye
with np.errstate(divide="ignore", invalid="ignore"):
    t = (FELT_Y + RISE - eye[1]) / d[..., 1]
    r = np.hypot(eye[0] + d[..., 0] * t, eye[2] + d[..., 2] * t)
ring = (d[..., 1] < 0) & (t > 0) & (r > R_FELT) & (r <= R_TABLE)
import os
nr = f"/dev/shm/edge/rim.{tag}.{tier}.{tick}.norail.png"
if os.path.exists(nr):
    NR = ld("norail"); seen = (np.abs(NR - B).max(-1) > 0)
    rail = ring & seen
    print(f"ring px {ring.sum()}, of them the rail is seen at {rail.sum()}; px outside the ring that change with the rail left out {(seen & ~ring).sum()}")
else:
    rail = ring
share = A - N
# px read: of the rail, with a px of the rail straight below, where the picture without the sheets steps by no more than the bar
below_ok = np.zeros((H, W), bool); below_ok[:-1] = rail[:-1] & rail[1:]
level = np.zeros((H, W), bool); level[:-1] = (np.abs(N[:-1] - N[1:]).max(-1) <= MOST)
read = below_ok & level
step = np.zeros((H, W, 3)); step[:-1] = share[:-1] - share[1:]
print(f"{tag} {tier} {tick}: rail px {rail.sum()}, with rail below {below_ok.sum()}, read {read.sum()}; rows {np.where(rail.any(1))[0].min()}..{np.where(rail.any(1))[0].max()}, cols {np.where(rail.any(0))[0].min()}..{np.where(rail.any(0))[0].max()}")
# runs of RUN read px side by side in a row
worst = []; runs = 0; over = 0
for y in range(H - 1):
    x = 0
    row = read[y]
    while x <= W - RUN:
        if row[x:x + RUN].all():
            m = step[y, x:x + RUN].mean(0); runs += 1
            g = np.abs(m).max()
            if g > MOST: over += 1
            worst.append((g, y, x, m))
            x += 1
        else:
            x += 1
worst.sort(key=lambda q: -q[0])
print(f"  runs of {RUN}: {runs}; over {MOST}: {over}; greatest: " + " | ".join(f"row {y}/{y+1} x {x}-{x+RUN-1} [{m[0]:+.2f} {m[1]:+.2f} {m[2]:+.2f}]" for g, y, x, m in worst[:6]))
# where the over runs lie
ov = [(y, x) for g, y, x, m in worst if g > MOST]
if ov:
    ysv = sorted(set(y for y, x in ov)); print(f"  over runs: rows {ysv[0]}..{ysv[-1]} ({len(ysv)} rows); x {min(x for y, x in ov)}..{max(x for y, x in ov) + RUN - 1}")
    left = [(y, x) for y, x in ov if x < 680]; right = [(y, x) for y, x in ov if x >= 680]
    for name, s in (("left", left), ("right", right)):
        if s: print(f"    {name}: {len(s)} runs, rows {min(y for y, x in s)}..{max(y for y, x in s)}, x {min(x for y, x in s)}..{max(x for y, x in s) + RUN - 1}")
