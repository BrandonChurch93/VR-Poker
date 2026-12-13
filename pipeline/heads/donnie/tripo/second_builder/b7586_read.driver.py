# B7586 5 (iii): b7544_read.driver.py with the CHEEK split into its px clipped in A (any channel >= 254) and the rest.
# B7544 4 (ii): ONE short read, zero starts. Kept still A and the kept fit alone. For the PATCH's and the CHEEK's px
# (sets built as b7536.driver.py builds them) it prints where they lie in the fit's x, y, z and how many lie inside
# each place gate that src/world/lights.ts writes on vHeadRestPos for Donnie's skin (weight above 0):
# forehead knee 114-119; brow band 1410; lower lid 94-108; lip knee 1424; mouth box 168.
# It ASSUMES the fit's x, y, z are the mesh's own position as the shader reads it; the paper says so.
import sys, json, time
import numpy as np
from PIL import Image
t0 = time.time(); fnpz, fout = sys.argv[1:3]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(arg["A"]); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
smp = full("samples"); skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); CHEEK = rest & (h <= q1)
X, Y, Z = full("x"), full("y"), full("z"); ax = np.abs(X)
d = np.sqrt((X / 0.036) ** 2 + ((Y + 0.084) / 0.012) ** 2 + ((Z - 0.010) / 0.018) ** 2)
gates = {
    "forehead knee, y over 0.022": Y > 0.022,
    "brow band": (Y > 0.008) & (Y < 0.048) & (Z > -0.005) & (ax < 0.102),
    "lower lid shade": (ax > 0.014) & (ax < 0.092) & (Y > -0.020) & (Y < 0.012) & (Z > -0.012),
    "lip knee": (ax < 0.064) & (Y > -0.155) & (Y < -0.064) & (Z > -0.025),
    "mouth box, under 1.15": d < 1.15,
}
out = {"what": "B7586 5 (iii), the cheek split by clipped in A; as B7544 4 (ii): the sets' px in the fit's x, y, z, and the count inside each place gate of lights.ts"}
CL = (A >= 254).any(2)
for n, m in {"PATCH": PATCH, "CHEEK clipped in A": CHEEK & CL, "CHEEK not clipped in A": CHEEK & ~CL}.items():
    o = {"px": int(m.sum())}
    for c, a in (("x", X), ("y", Y), ("z", Z)):
        o[c + " least, middle, most"] = [round(float(v), 4) for v in (a[m].min(), np.median(a[m]), a[m].max())]
    for g, gm in gates.items(): o[g] = int((m & gm).sum())
    out[n] = o
out["seconds"] = round(time.time() - t0, 1)
json.dump(out, open(fout, "w"), indent=1); print(json.dumps(out, indent=1))
