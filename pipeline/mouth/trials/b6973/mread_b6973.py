#!/usr/bin/env python3
# mread_b6973.py (B6973 (1), read C2): a reader, by file, no page, no draw. Pushed before it runs. It prints rows (M1) to (M5) of
# WORDS_C2_b6973.md, each with what was forecast and what came. It judges nothing past the rows and names no cause.
# The lay and the stored depths come from lay_b6973.py (see its head). A move (dx, dy) is added to every sample place of a block; dx and dy
# each run from -4 to +4 px in steps of 1/8 px (4,225 moves). "Within" is |the lay's depth - the stored depth|; a place with no face counts
# as not within. (M1) is judged on this reader's own clock and on root's free MB read before and after; its exit is in out/mread.exit.
# (M4) "not one move" is judged: the count of moves under 1 px that hold 8 or more of 9 for all four samples at once is 0.
import time, shutil, sys
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
import lay_b6973 as L
np = L.np
say = lambda s: print("mread_b6973.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
say(f"the lay: sread_b6921.py (sha256 begins {L.SREAD_SHA[:16]}) on b6956's print; its lines said {len(L.SAID)}, of them word for word in b6956's out/cread.out: {L.SAID_SAME}; faces {len(L.tr)}, facing the eye {int(L.FL.sum())}; the material's side {L.SIDE}; px of the depth read {L.NPX}, samples {L.NS}, stored depths {L.STORED.size}")
z4, f4, _ = L.depth_at(L.places_of(1, [4])); say(f"depth_at against sread's lines at px {L.WIN[4].tolist()} (window), way 1: " + "; ".join(f"[{z4[s]:.6f} m, {(z4[s] - L.STORED[4, s]) * 1000:+.2f} mm, face {f4[s]}]" for s in range(4)) + f"; sread's own: {[l for l in L.SAID if 'ALL of the page' in l][0].split(': ', 2)[-1]}")
d = np.arange(-4, 4 + 1e-9, 0.125); MV = np.array([(dx, dy) for dy in d for dx in d]); LEN = np.sqrt((MV ** 2).sum(1)); ZERO = int(np.where((MV == 0).all(1))[0][0])
def diffs(way, blk, table=0, moves=MV):
    P0 = L.places_of(way, L.BLOCK[blk], table); S = L.STORED[L.BLOCK[blk]].reshape(-1)
    P = (P0[None, :, :] + moves[:, None, :]).reshape(-1, 2); Z, F, N = L.depth_at(P)
    return (Z.reshape(len(moves), -1) - S[None, :]) * 1000, F.reshape(len(moves), -1), P0, S
cnt = lambda D, tol: (np.abs(np.where(np.isfinite(D), D, np.inf)) <= tol).sum(-1)
def best(c, sel=None):
    cc = c if sel is None else np.where(sel, c, -1); top = int(cc.max()); who = np.where(cc == top)[0]; k = who[np.argmin(LEN[who])]; return top, len(who), int(k)
mvs = lambda k: f"({MV[k, 0]:+.3f}, {MV[k, 1]:+.3f}) px, length {LEN[k]:.3f}"
DA, FA, PA0, SA = diffs(1, "A"); cA = cnt(DA, 0.2); band = (LEN >= 1.5) & (LEN <= 2.5)
tb, nb, kb = best(cA, band); ta, na, ka = best(cA)
row("M2", tb >= 30, "the paper's, as written: one move of length 1.5 to 2.5 px gives 30 or more of 36 within 0.2 mm (block A, way 1)",
    f"the most within 0.2 mm at a move of that length: {tb} of 36 ({nb} moves of {int(band.sum())}; the shortest {mvs(kb)}); at any of the {len(MV)} moves: {ta} of 36 ({na} moves; the shortest {mvs(ka)}); moves holding 30 or more: {int((cA >= 30).sum())}")
z1 = int(cnt(DA[ZERO], 1.0)); z01 = int(cnt(DA[ZERO], 0.1)); z02 = int(cnt(DA[ZERO], 0.2))
row("M3", z1 == 17 and z01 == 0, "at no move, block A, way 1: within 1 mm 17 of 36, within 0.1 mm 0 of 36", f"within 1 mm {z1}, within 0.2 mm {z02}, within 0.1 mm {z01} of {DA.shape[1]}")
for way, blk in ((1, "A"), (2, "B"), (1, "B"), (2, "A")):
    D, _, P0, _ = diffs(way, blk); c = cnt(D, 0.2); t_, n_, k_ = best(c); c1 = cnt(D, 1.0); t1, n1, k1 = best(c1)
    say(f"  way {way}, block {blk} (still px about ({P0[:, 0].mean() - 0.5:.0f}, {P0[:, 1].mean() - 0.5:.0f})): with a face at no move {int(np.isfinite(D[ZERO]).sum())} of 36; within 0.2 mm at no move {int(c[ZERO])}, the most at one move {t_} ({n_} moves; the shortest {mvs(k_)}); within 1 mm at no move {int(c1[ZERO])}, the most {t1} ({n1} moves; the shortest {mvs(k1)})")
# ---- (M4) by sample ----
under1 = LEN < 1; per = []; allfour = np.ones(len(MV), bool)
for s in range(4):
    cs = cnt(DA[:, s::4], 0.2); t_, n_, k_ = best(cs, under1); per.append((t_, n_, k_)); allfour &= (cs >= 8)
    w = np.where(under1 & (cs == t_))[0]
    say(f"  sample {s + 1} alone (its 9 stored depths, block A, way 1): within 0.2 mm at no move {int(cs[ZERO])} of 9; the most at a move under 1 px: {t_} of 9 ({n_} moves; the shortest {mvs(k_)}; dx from {MV[w, 0].min():+.3f} to {MV[w, 0].max():+.3f}, dy from {MV[w, 1].min():+.3f} to {MV[w, 1].max():+.3f}); at any move: {int(cs.max())} of 9")
one = int((allfour & under1).sum())
row("M4", all(p[0] >= 8 for p in per) and one == 0, "by sample, a move under 1 px holds 8 or more of its 9 within 0.2 mm, for each of the four; and the four moves are not one move",
    f"the most of 9 by sample: {[p[0] for p in per]}; the shortest such moves: {'; '.join(mvs(p[2]) for p in per)}; moves under 1 px that hold 8 or more of 9 for all four samples at once: {one}")
# ---- (M5) the sample's place taken four ways, no move ----
NAMES = ["(x, 1 - y up), as the readers have had it", "(1 - x, 1 - y up), x mirrored", "(x, y up), the height mirrored", "(1 - x, y up), the half turn"]; res = []
Z0 = np.zeros((1, 2))
for t in range(4):
    D, F, P0, S = diffs(1, "A", t, Z0); D = D[0]; F = F[0]; i4 = 4 * 4 + 3; res.append((int(cnt(D, 0.2)), int(cnt(D, 1.0)), float(D[i4])))
    say(f"  table {t}, {NAMES[t]}: within 0.1 mm {int(cnt(D, 0.1))}, within 0.2 mm {int(cnt(D, 0.2))}, within 1 mm {int(cnt(D, 1.0))} of 36; greatest |difference| {np.nanmax(np.abs(D)):.2f} mm; sample 4 of px (472, 535) at ({P0[i4, 0]:.3f}, {P0[i4, 1]:.3f}): the lay {S[i4] + D[i4] / 1000:.6f} m, face {F[i4]} ({L.KIND[F[i4]] if F[i4] >= 0 else 'no face'}), {D[i4]:+.2f} mm from the stored {S[i4]:.6f} m")
    say(f"    mm by sample, the nine px in the print's order: " + "; ".join(", ".join(f"{v:+.2f}" for v in D[n * 4:n * 4 + 4]) for n in range(9)))
row("M5", res[3][0] >= 30 and abs(res[3][2]) <= 1.0, "the half turn gives 30 or more of 36 within 0.2 mm (block A, way 1) and holds sample 4 of px (472, 535) within 1 mm",
    f"the half turn: within 0.2 mm {res[3][0]} of 36, within 1 mm {res[3][1]}; sample 4 of (472, 535) {res[3][2]:+.2f} mm; the four tables' counts within 0.2 mm: {[r[0] for r in res]}, within 1 mm: {[r[1] for r in res]}")
for t in range(4):
    D, F, P0, S = diffs(2, "B", t, Z0); D = D[0]; say(f"  beside, way 2, block B, table {t}: within 0.2 mm {int(cnt(D, 0.2))}, within 1 mm {int(cnt(D, 1.0))} of 36; greatest |difference| {np.nanmax(np.abs(D)):.2f} mm")
secs = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("M1", secs < 60 and R0_ == R1_, "exit 0 in under 60 s; no page; root before and after 1,976 MB", f"{secs:.1f} s by this reader's clock to this line; root {R0_} MB before, {R1_} MB after; the exit is in out/mread.exit")
