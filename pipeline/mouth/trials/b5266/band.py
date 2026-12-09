"""band.py: the cause of READ A's band under the lower lip on the fitted film file at the laugh (written after the lit print; a files-alone read, no draw).
From the head builder's files-alone read (lip_mid_read.py's own drawing, saved whole by one added line): for the sub-px of the band (nearest the eye the
lining, under READ A2's cut) the side of the lining's triangle the eye sees (the sign of its area on the screen, set against the showing skin's sign), and
how far in front of the placed file's nearest surface at the same sub-px it stands (the placed file there is the skin). The page draws clay_head one-sided
(doubleSided false in the file), so a triangle seen from its back is not drawn."""
import numpy as np
g = {s: np.load(f"geo/laugh.film.{s}.npz") for s in ("placed", "fitted")}
def facing(z):
    X, Y, T = z["X"], z["Y"], z["T"]; a, b, c = T[:, 0], T[:, 1], T[:, 2]; return np.sign((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]))
out = {}
for s in ("placed", "fitted"):
    z = g[s]; fa = facing(z); tid = z["tid"]; shows = z["shows"]; ok = tid >= 0
    for k, nm in ((1, "showing skin"), (3, "skin behind the lips"), (5, "upper teeth"), (6, "lower teeth"), (7, "gums"), (8, "tongue"), (9, "lining")):
        m = ok & (shows == k)
        if m.sum(): f = fa[tid[m]]; print(f"{s}: {nm}: {m.sum() / 64:.1f} px in area nearest the eye; screen sign +1: {(f > 0).mean():.3f}, -1: {(f < 0).mean():.3f}")
z = g["fitted"]; p = g["placed"]; x0b, y0b, S = [int(v) for v in z["off"]]; px0, py0, _ = [int(v) for v in p["off"]]; fa = facing(z); tid = z["tid"]; shows = z["shows"]
skin_sign = np.sign(np.median(fa[tid[(tid >= 0) & (shows == 1)]]))
a2 = np.load("shares/laugh.film.fitted.a2.npy"); sh = np.load("shares/laugh.film.fitted.npz"); bx0, by0, bx1, by1 = [int(v) for v in sh["box"]]; op = sh["share"][:, :, 8] + sh["share"][:, :, 9] >= 32
band = op & ~a2; ys, xs = np.nonzero(band); n = 0; back = 0; d = []
for y, x in zip(ys, xs):
    r0 = (by0 + y) * S - y0b; c0 = (bx0 + x) * S - x0b; pr0 = (by0 + y) * S - py0; pc0 = (bx0 + x) * S - px0
    t = tid[r0:r0 + S, c0:c0 + S]; k = shows[r0:r0 + S, c0:c0 + S]; m = (k == 9) & (t >= 0); n += int(m.sum()); back += int((fa[t[m]] != skin_sign).sum())
    dz = (p["depth"][pr0:pr0 + S, pc0:pc0 + S] - z["depth"][r0:r0 + S, c0:c0 + S])[m]; d.extend(dz[np.abs(dz) < 1].tolist())
d = np.array(d) * 1000
print(f"the band: {int(band.sum())} px (READ A's px under READ A2's cut), x {bx0 + xs.min()}..{bx0 + xs.max()}, y {by0 + ys.min()}..{by0 + ys.max()}; its lining sub-px {n} ({n / 64:.1f} px in area); seen from the back (sign unlike the showing skin's): {back} ({back / max(n, 1):.3f})")
print(f"the lining there stands in front of the placed file's nearest surface by: least {d.min():.2f} mm, middle {np.median(d):.2f} mm, greatest {d.max():.2f} mm ({len(d)} sub-px)")
m = (tid >= 0) & (shows == 9); f = fa[tid[m]]; print(f"all the fitted file's lining nearest the eye in the saved box: {m.sum() / 64:.1f} px in area; seen from the back {(f != skin_sign).sum() / 64:.1f} px, from the front {(f == skin_sign).sum() / 64:.1f} px")
