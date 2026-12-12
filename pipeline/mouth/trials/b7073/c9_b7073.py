#!/usr/bin/env python3
# c9_b7073.py (B7073 (3), C9; WORDS_b7073.md pushed first; pushed before it runs). By file, no page, no draw. ONE run.
# The lay: lay_b6973.py's lines by content with ONE change (the folder its sread lines read is b7058's), as c8read_b7058.py. Rows (J0) to (J3).
# It names no cause.
import time, shutil, os, re
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
HERE = os.path.dirname(os.path.abspath(__file__)); B58 = os.path.normpath(os.path.join(HERE, "..", "b7058"))
LP = os.path.normpath(os.path.join(HERE, "..", "b6973", "lay_b6973.py")); LS = open(LP, encoding="utf-8").read()
old = 'PART = PART.replace(old, "here = " + repr(B56))'; assert LS.count(old) == 1
G = {"__file__": LP, "__name__": "lay_b6973_on_b7058", "B58": B58}
exec(compile(LS.replace(old, 'PART = PART.replace(old, "here = " + repr(B58))'), LP, "exec"), G)
class _L: pass
L = _L(); L.__dict__.update(G); np = L.np
say = lambda s: print("c9_b7073.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
kind = lambda f: f"{L.KIND[f]}, part {int(L.tp[f]) if int(L.tp[f]) >= 0 else 'mixed'}" if f >= 0 else "no face"
say(f"the lay: lay_b6973.py's lines on b7058's print (sread sha256 begins {L.SREAD_SHA[:16]}); the cell {L.CELL['key']}, px {L.CELL['px']}; faces {len(L.tr)}, drawn by the material's side {int(L.DRAWN.sum())}; side {L.SIDE}")
C8 = open(os.path.join(B58, "out", "c8read.out"), encoding="utf-8").read(); old8 = [(float(a), float(b)) for a, b in re.findall(r"sample 2 \(0\.875, 0\.375 up\): stored [0-9.]+ m; zO ([0-9.]+) m.*?; zN ([0-9.]+) m", C8)]
VAL = np.where((L.ZZ.min(1) > L.NEAR) & np.isfinite(L.ZZ).all(1))[0]; IZ = 1.0 / L.ZZ
def onface(f, t, P):
    # the places on face f's own surface where 1 / depth is t (a straight piece), the nearest of them to P: (px off, place) or None
    q = L.QQ[f]; iz = IZ[f]; pts = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        da, db = iz[a] - t, iz[b] - t
        if da * db <= 0 and iz[a] != iz[b]: u = (t - iz[a]) / (iz[b] - iz[a]); pts.append(q[a] + u * (q[b] - q[a]))
    if len(pts) < 2: return None
    A = pts[0]; B = max(pts[1:], key=lambda p: float(((p - A) ** 2).sum())); d = B - A; dd = float(d @ d); u = 0.0 if dd == 0 else min(1.0, max(0.0, float((P - A) @ d) / dd)); N = A + u * d
    return float(np.hypot(*(N - P))), N
j1 = []; j2 = 0; j3 = 0
for n, (name, centre) in enumerate(((("(497, 527)"), 4), (("(528, 556)"), 22))):
    X = float(L.WIN[centre, 0]); Y = float(L.HH - 1 - L.WIN[centre, 1]); s = 1; St = float(L.STORED[centre][s]); t = 1.0 / St
    PC = L.places_of(1, [centre], 0)[s]; PM = L.places_of(1, [centre], 1)[s]; PP = np.array([PC, PM, PC + [1, 0], PC + [0, 1]])
    off = lambda N: f"({N[0] - X:+.3f}, {N[1] - Y:+.3f} down) from the px's corner"
    say(f"px {name}, sample 2 ({L.SX[s]}, {L.SYU[s]} up): stored {St:.6f} m; the place of cover ({PC[0]:.3f}, {PC[1]:.3f}), the 1 - x place ({PM[0]:.3f}, {PM[1]:.3f}) in the still's px")
    ins, dep = L.cover(L.QQ[VAL], L.ZZ[VAL], PP); dr = L.DRAWN[VAL]
    zO = np.where(ins[0] & dr & np.isfinite(dep[0]), dep[0], np.inf).min(); zN = np.where(ins[0] & dr & np.isfinite(dep[1]), dep[1], np.inf).min()
    if n < len(old8): j1 += [abs(zO - old8[n][0]) <= 1e-6, abs(zN - old8[n][1]) <= 1e-6]
    say(f"  zO {zO:.6f} m, zN {zN:.6f} m; in b7058's out/c8read.out: {old8[n] if n < len(old8) else 'not found'}")
    cov = np.where(ins[0] | ins[1])[0]; say(f"  faces that cover the place of cover or the 1 - x place: {len(cov)} (the place of cover {int(ins[0].sum())}, the 1 - x place {int(ins[1].sum())}, both {int((ins[0] & ins[1]).sum())}); drawn {int(dr[cov].sum())}")
    best = None
    for j in sorted(cov, key=lambda j: float(np.nan_to_num(dep[0, j], nan=9e9))):
        f = int(VAL[j]); i0 = 1 / dep[0, j]; g = np.array([1 / dep[2, j] - i0, 1 / dep[3, j] - i0]); gg = float(g @ g)
        if not np.isfinite(gg) or gg == 0: say(f"    face {f} ({kind(f)}): its plane is not read at the place"); continue
        N = PC + g * (t - i0) / gg; dC = float(np.hypot(*(N - PC))); dM = float(np.hypot(*(N - PM))); inN = bool(L.cover(L.QQ[f][None], L.ZZ[f][None], N[None])[0][0, 0])
        sx = (1 / (i0 + g[0]) - dep[0, j]) * 1000; sy = (1 / (i0 + g[1]) - dep[0, j]) * 1000; of = onface(f, t, PC)
        if best is None or min(dC, dM) < best[0]: best = (min(dC, dM), f)
        say(f"    face {f} ({kind(f)}), drawn {bool(dr[j])}, covers the place of cover {bool(ins[0, j])}, the 1 - x place {bool(ins[1, j])}: its plane at the place of cover {dep[0, j]:.6f} m (stored - it {(St - dep[0, j]) * 1000:+.3f} mm), at the 1 - x place {dep[1, j]:.6f} m ({(St - dep[1, j]) * 1000:+.3f} mm); "
            f"slope {sx:+.2f} mm a px in x, {sy:+.2f} down; its plane gives the stored depth nearest at {off(N)}: {dC:.4f} px from the place of cover, {dM:.4f} px from the 1 - x place; that place on the face itself: {inN}; "
            f"its own surface holds the stored depth: {'no' if of is None else f'yes, nearest {of[0]:.4f} px from the place of cover at {off(of[1])}'}; depths of its corners m {np.round(L.ZZ[f], 6).tolist()}")
    if best: say(f"  of those, the face whose plane gives the stored depth nearest one of the two places: face {best[1]} ({kind(best[1])}), {best[0]:.4f} px off")
    j2 += int(best is not None and best[0] <= 1.0)
    # beside: all the head's faces whose own surface holds the stored depth
    zlo = L.ZZ[VAL].min(1); zhi = L.ZZ[VAL].max(1); cand = VAL[(zlo <= St) & (zhi >= St)]; held = []
    for f in cand:
        a = onface(int(f), t, PC); b = onface(int(f), t, PM)
        if a is not None: held.append((a[0], b[0], int(f), a[1], b[1]))
    held.sort(key=lambda h: h[0]); dC_ = np.array([h[0] for h in held]); dM_ = np.array([h[1] for h in held]); drw = np.array([bool(L.DRAWN[h[2]]) for h in held])
    say(f"  beside, not judged: faces of the head whose own surface holds the stored depth: {len(held)} of {len(L.tr)}; within 1, 2, 4, 8 px of the place of cover: {[int((dC_ <= r).sum()) for r in (1, 2, 4, 8)]} (drawn {[int(((dC_ <= r) & drw).sum()) for r in (1, 2, 4, 8)]}); of the 1 - x place: {[int((dM_ <= r).sum()) for r in (1, 2, 4, 8)]} (drawn {[int(((dM_ <= r) & drw).sum()) for r in (1, 2, 4, 8)]})")
    for h in held[:6]: say(f"    face {h[2]} ({kind(h[2])}), drawn {bool(L.DRAWN[h[2]])}: {h[0]:.4f} px from the place of cover at {off(h[3])}; {h[1]:.4f} px from the 1 - x place at {off(h[4])}; corners px {np.round(L.QQ[h[2]], 3).tolist()}, depths m {np.round(L.ZZ[h[2]], 6).tolist()}")
    dn = [h for h in held if L.DRAWN[h[2]]]; nearD = min(dn, key=lambda h: min(h[0], h[1])) if dn else None
    say(f"  the DRAWN face whose own surface holds the stored depth nearest one of the two places: " + ("none" if nearD is None else f"face {nearD[2]} ({kind(nearD[2])}), {nearD[0]:.4f} px from the place of cover at {off(nearD[3])}, {nearD[1]:.4f} px from the 1 - x place at {off(nearD[4])}"))
    j3 += int(nearD is not None and min(nearD[0], nearD[1]) <= 1.0)
row("J1", len(j1) == 4 and all(j1), "zO and zN at sample 2 of each px come again as in b7058's out/c8read.out within 0.000001 m, 4 of 4", f"{sum(j1)} of {len(j1)}")
row("J2", j2 >= 1, "at 1 or more of the 2 px, a face that covers one of the two places gives the stored depth by its plane within 1.0 px of one of them", f"{j2} of 2 px")
row("J3", j3 == 0, "at neither px does a DRAWN face of the head hold the stored depth on its own surface within 1.0 px of the place of cover or of the 1 - x place", f"{j3} of 2 px have such a face")
secs_ = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("J0", secs_ < 60 and R0_ == R1_, "exit 0 in under 60 s; root the same before and after", f"{secs_:.1f} s by this tool's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/c9.exit")
