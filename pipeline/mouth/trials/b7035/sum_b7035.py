#!/usr/bin/env python3
# sum_b7035.py (B7035 (1); WORDS_b7035.md pushed first; pushed before it runs). By file, no page, no draw. It prints rows (S1) to (S4).
# The lay is lay_b6973.py's (b6956's pushed print, b6956's with still's arrays under /dev/shm). The sum: for a sample, of every drawn face
# that covers its place of cover (X + x, Y + 1 - y up), the plane's depth at the mirrored place (X + 1 - x, Y + 1 - y up); the least.
# It names no cause past the rows.
import time, shutil, sys, os
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "b6973"))
import lay_b6973 as L
np = L.np
say = lambda s: print("sum_b7035.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
say(f"the lay: sread_b6921.py (sha256 begins {L.SREAD_SHA[:16]}) on b6956's print; faces {len(L.tr)}, facing the eye {int(L.FL.sum())}; the material's side {L.SIDE}; px {L.NPX}, samples {L.NS}")
A = L.BLOCK["A"]; PC = L.places_of(1, A, 0); PM = L.places_of(1, A, 1); S = L.STORED[A].reshape(-1)
x0, y0 = np.minimum(PC, PM).min(0) - 1; x1, y1 = np.maximum(PC, PM).max(0) + 1
near = np.where((L.ZZ.min(1) > L.NEAR) & (L.HI[:, 0] >= x0) & (L.LO[:, 0] <= x1) & (L.HI[:, 1] >= y0) & (L.LO[:, 1] <= y1))[0]
insC, depC = L.cover(L.QQ[near], L.ZZ[near], PC); insM, depM = L.cover(L.QQ[near], L.ZZ[near], PM); dr = L.DRAWN[near][None, :]
def least(use, dep):
    zz = np.where(use & np.isfinite(dep), dep, np.inf); k = zz.argmin(1); b = zz.min(1); return np.where(np.isfinite(b), b, np.nan), np.where(np.isfinite(b), near[k], -1)
zO, fO = least(insC & dr, depC)      # the older sum: the nearest drawn face at the place of cover
zM, fM = least(insM & dr, depM)      # the older mirrored sum: the nearest drawn face at the mirrored place
zN, fN = least(insC & dr, depM)      # the sum of B7035 (1): faces that cover the place of cover, their planes at the mirrored place
mm = lambda z: (z - S) * 1000; cnt = lambda d, tol: int((np.abs(np.where(np.isfinite(d), d, np.inf)) <= tol).sum())
i4 = 4 * 4 + 3; oth = np.array([i for i in range(36) if i != i4])
for nm, z, f in (("the nearest face at the place of cover", zO, fO), ("the nearest face at the mirrored place", zM, fM), ("B7035's sum", zN, fN)):
    d = mm(z); say(f"{nm}: within 0.1 mm {cnt(d, 0.1)}, within 0.2 mm {cnt(d, 0.2)}, within 1 mm {cnt(d, 1.0)} of 36; of the other 35: within 0.2 mm {cnt(d[oth], 0.2)}, within 1 mm {cnt(d[oth], 1.0)}; the dark sample: {z[i4]:.6f} m, {d[i4]:+.2f} mm from the stored {S[i4]:.6f} m, face {f[i4]} ({L.KIND[f[i4]] if f[i4] >= 0 else 'no face'})")
    say("    mm by sample, the nine px in the print's order: " + "; ".join(", ".join(f"{v:+.2f}" for v in d[n * 4:n * 4 + 4]) for n in range(9)))
dN = mm(zN)
row("S2", cnt(dN[oth], 0.2) >= 30, "the other 35 samples: 30 or more within 0.2 mm of the stored depth", f"{cnt(dN[oth], 0.2)} of 35 within 0.2 mm, {cnt(dN[oth], 0.1)} within 0.1 mm, {cnt(dN[oth], 1.0)} within 1 mm; the greatest |difference| of the 35: {np.nanmax(np.abs(dN[oth])):.2f} mm; samples of the 35 where the sum's face is not the mirrored sum's: {int((fN[oth] != fM[oth]).sum())}")
row("S3", abs(dN[i4]) <= 1.0 and fN[i4] >= 0 and L.KIND[fN[i4]] != "skin", "the dark sample: the sum within 1.0 mm of 1.108955 m, by a face that is not skin", f"{zN[i4]:.6f} m, {dN[i4]:+.2f} mm from the stored {S[i4]:.6f} m; face {fN[i4]} ({L.KIND[fN[i4]] if fN[i4] >= 0 else 'no face'}); place of cover ({PC[i4, 0]:.3f}, {PC[i4, 1]:.3f}), mirrored ({PM[i4, 0]:.3f}, {PM[i4, 1]:.3f})")
# (S4) beside: every face that covers the dark sample's place of cover
say(f"(S4) beside, not judged: the faces that cover the dark sample's place of cover ({int(insC[i4].sum())}; drawn by the material's side {int((insC[i4] & dr[0]).sum())}):")
h = 1 / 64; best16 = None
for j in np.where(insC[i4])[0]:
    q = L.QQ[near[j]][None]; z = L.ZZ[near[j]][None]; f = int(near[j]); dC = float(depC[i4, j]); dM = float(depM[i4, j])
    _, e = L.cover(q, z, np.array([[PM[i4, 0] + h, PM[i4, 1]], [PM[i4, 0] - h, PM[i4, 1]], [PM[i4, 0], PM[i4, 1] + h], [PM[i4, 0], PM[i4, 1] - h]])); e = e[:, 0]
    gx = (e[0] - e[1]) / (2 * h) * 1000; gy = (e[2] - e[3]) / (2 * h) * 1000
    # the x on the mirrored place's row at which the plane gives the stored depth (1 / depth is a straight line in px): by two places
    _, e2 = L.cover(q, z, np.array([[PM[i4, 0], PM[i4, 1]], [PM[i4, 0] + 1, PM[i4, 1]]])); i0, i1 = 1 / e2[0, 0], 1 / e2[1, 0]; xs = PM[i4, 0] + (1 / S[i4] - i0) / (i1 - i0) if i1 != i0 else float("nan")
    # the nearest place to the mirrored place, in px, at which the plane gives the stored depth: along the plane's own slope of 1 / depth
    _, e3 = L.cover(q, z, np.array([[PM[i4, 0], PM[i4, 1] + 1]])); j1 = 1 / e3[0, 0]; ax, ay = i1 - i0, j1 - i0; nrm = (ax * ax + ay * ay) ** 0.5; dist = abs(1 / S[i4] - i0) / nrm if nrm > 0 else float("nan")
    drawn = bool(L.DRAWN[f]); inM = bool(insM[i4, j])
    if drawn and np.isfinite(dist) and (best16 is None or dist < best16[0]): best16 = (dist, f)
    say(f"    face {f} ({L.KIND[f]}), drawn {drawn}, covers the mirrored place too {inM}: at the place of cover {dC:.6f} m ({(dC - S[i4]) * 1000:+.2f} mm); its plane at the mirrored place {dM:.6f} m ({(dM - S[i4]) * 1000:+.2f} mm); slope there {gx:+.2f} mm a px in x, {gy:+.2f} in y; it gives the stored depth at x {xs:.4f} on that row ({xs - PM[i4, 0]:+.4f} px from the mirrored place); the nearest such place is {dist:.4f} px off; corners px {np.round(L.QQ[f], 3).tolist()}, depths m {np.round(L.ZZ[f], 6).tolist()}")
if best16: say(f"the drawn covering face whose plane gives the stored depth nearest the mirrored place: face {best16[1]} ({L.KIND[best16[1]]}), {best16[0]:.4f} px off; 1/16 px is 0.0625")
secs = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("S1", secs < 60 and R0_ == R1_, "exit 0 in under 60 s; root the same before and after", f"{secs:.1f} s by this tool's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/sum.exit")
