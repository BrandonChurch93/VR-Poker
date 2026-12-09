"""topfactor.py: B5288 (3): by the rough fitted file's own points, files alone: what hollowShade's `top` alone (1.0 now, `bottom` 3.6, fromMm -146, toMm -100,
eased) would make of each of the hollow's own points' colour: the factor (bottom + (top' - bottom) * e) / (bottom + (1.0 - bottom) * e), e the eased
run of the point's height at rest. It leaves out hollowSides' cap (laid after the shade) and clipping. A sum, not a build."""
import sys, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
g = M.load(sys.argv[1]); h = g["head"]; j = g["json"]; m = j["meshes"][h["node"]["mesh"]]; at = m["primitives"][0]["attributes"]
P = g["acc"](at["POSITION"]).astype(float); C = g["acc"](at["COLOR_0"]).astype(float); C = C / (65535.0 if C.max() > 255 else 255.0 if C.max() > 1.5 else 1.0)
part = h["part"]; num = h["node"]["extras"]["partNumbers"]; r = np.nonzero(part == num["mouth_interior"])[0]; loop = m["extras"]["mouthInside"]["loopPoints"]
own = r[r < len(P) - loop]
print(f"the hollow's rows {len(r)}, of which its own {len(own)} (the file's last {loop} rows are the lip loop's copies and are not shaded); height at rest (y) of the hollow's points: least {P[own, 1].min() * 1000:.1f} mm, greatest {P[own, 1].max() * 1000:.1f} mm")
y = P[own, 1]; e = np.clip((y + 0.146) / 0.046, 0, 1); e = e * e * (3 - 2 * e); old = 3.6 + (1.0 - 3.6) * e
lum = C[own, :3] @ np.array([0.2126, 0.7152, 0.0722])
for t in (1.5, 2.0, 2.5, 3.0):
    f = (3.6 + (t - 3.6) * e) / old; newc = C[own, :3] * f[:, None]
    dk = lum <= np.percentile(lum, 50)
    print(f"top {t}: the factor over the hollow's points: least {f.min():.2f}, middle {np.median(f):.2f}, greatest {f.max():.2f}; over the darker half of them (stored luma): least {f[dk].min():.2f}, middle {np.median(f[dk]):.2f}; points at the full top (e = 1): {int((e >= 1).sum())}, at the full bottom (e = 0): {int((e <= 0).sum())}; points that would pass 1.0 in a channel: {int((newc > 1).any(1).sum())}")
