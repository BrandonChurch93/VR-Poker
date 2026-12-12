#!/usr/bin/env python3
# eread_b6973.py (B6973 (2), read C3): a reader, by file, no page, no draw. Pushed before it runs. It prints rows (E1) to (E3) of
# WORDS_C3_b6973.md, each with what was forecast and what came. It judges nothing past the rows and names no cause.
# The lay comes from lay_b6973.py. The still: the plain still of b6956's run (under /dev/shm, unpushed), its sha256 set beside the print's.
# The lay's grid: 4 by 4 places a px, the place (i + 0.5) / 4, over the px 424 to 519 across and 487 to 582 down (96 by 96 px about (472, 535)).
# A kind: the part of the nearest face drawn at the place (0 to 7 as px5_b6832.py names them, mixed), or no face of the head.
# A move (dx, dy) of the lay: the lay's picture at a place p is the lay at p - (dx, dy). The inner 80 by 80 px: 432 to 511 across, 495 to 574 down.
# An edge in a px: the step to the px to the right and the step to the px under it (sizes added); the lay's is summed over the kinds' shares.
import time, shutil, hashlib, json, os
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
import lay_b6973 as L
from PIL import Image
np = L.np
say = lambda s: print("eread_b6973.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
PX, PY = 472, 535; X0, Y0, NPXW, SUB = PX - 48, PY - 48, 96, 4; IN0, INN = 8, 80
SF = L.CELL["plain"]; raw = open(SF, "rb").read(); im = Image.open(SF); A = np.asarray(im.convert("RGB")).astype(float); LUM = A.mean(2)
say(f"the still {SF}: {len(raw)} bytes, sha256 begins {hashlib.sha256(raw).hexdigest()[:16]}, the print's {L.CELL['plainSha256'][:16]}: {hashlib.sha256(raw).hexdigest() == L.CELL['plainSha256']}; size {im.size}, mode {im.mode}")
say(f"the lay: sread_b6921.py (sha256 begins {L.SREAD_SHA[:16]}) on b6956's print; its lines said {len(L.SAID)}, word for word in b6956's out/cread.out: {L.SAID_SAME}")
# ---- the lay's kinds on the grid ----
n = NPXW * SUB; g = (np.arange(n) + 0.5) / SUB; KD = np.full((n, n), -1, np.int64); band = 8 * SUB
for r0 in range(0, n, band):
    yy = Y0 + g[r0:r0 + band]; P = np.stack(np.meshgrid(X0 + g, yy), -1).reshape(-1, 2); Z, F, N = L.depth_at(P)
    KD[r0:r0 + band] = np.where(F >= 0, np.where(L.tp[np.maximum(F, 0)] >= 0, L.tp[np.maximum(F, 0)], 8), 9).reshape(len(yy), n)
NAMES = [L.PN.get(k, str(k)) for k in range(8)] + ["mixed", "no face of the head"]; cnts = np.bincount(KD.reshape(-1), minlength=10)
say(f"the lay's grid: {n} by {n} places over px {X0} to {X0 + NPXW - 1} across, {Y0} to {Y0 + NPXW - 1} down; places by kind: " + ", ".join(f"{NAMES[k]} {int(cnts[k])}" for k in range(10) if cnts[k]))
ONE = np.stack([(KD == k) for k in range(10) if cnts[k]]).astype(float)
def lay_edge(dx, dy):
    ix = int(round(dx * SUB)); iy = int(round(dy * SUB)); a = IN0 * SUB - iy; b = IN0 * SUB - ix; m = (INN + 1) * SUB
    S = ONE[:, a:a + m, b:b + m].reshape(len(ONE), INN + 1, SUB, INN + 1, SUB).mean((2, 4))
    return (np.abs(S[:, :-1, 1:] - S[:, :-1, :-1]) + np.abs(S[:, 1:, :-1] - S[:, :-1, :-1])).sum(0)
yl, xl = Y0 + IN0, X0 + IN0; SL = LUM[yl:yl + INN + 1, xl:xl + INN + 1]; ES = np.abs(SL[:-1, 1:] - SL[:-1, :-1]) + np.abs(SL[1:, :-1] - SL[:-1, :-1])
def rr(a, b):
    a = a.reshape(-1) - a.mean(); b = b.reshape(-1) - b.mean(); d = np.sqrt((a * a).sum() * (b * b).sum()); return float((a * b).sum() / d) if d > 0 else float("nan")
d = np.arange(-4, 4 + 1e-9, 0.25); MV = [(dx, dy) for dy in d for dx in d]; R = np.array([rr(lay_edge(dx, dy), ES) for dx, dy in MV]); LEN = np.array([np.hypot(dx, dy) for dx, dy in MV])
k0 = MV.index((0.0, 0.0)); kb = int(np.nanargmax(R)); order = np.argsort(-R)[:6]; E0 = lay_edge(0, 0)
say(f"the inner {INN} by {INN} px ({xl} to {xl + INN - 1} across, {yl} to {yl + INN - 1} down): px with a lay's edge over 0: {int((E0 > 0).sum())} of {E0.size}; the still's edge, mean {ES.mean():.2f}, greatest {ES.max():.0f} (brightness 0 to 255); the still's brightness there {SL.min():.0f} to {SL.max():.0f}")
row("E2", R[k0] >= 0.20 and R[kb] - np.nanmedian(R) >= 0.05, "an edge to read: r at no move 0.20 or more; r at the best move at least 0.05 over the median of all moves",
    f"r at no move {R[k0]:.4f}; at the best move {R[kb]:.4f}; the median of the {len(MV)} moves {np.nanmedian(R):.4f}, the least {np.nanmin(R):.4f}")
row("E3", LEN[kb] <= 0.5, "the move with the greatest r is 0.5 px long or less",
    f"the best move ({MV[kb][0]:+.2f}, {MV[kb][1]:+.2f}) px, length {LEN[kb]:.3f}; the six greatest r [dx, dy, r]: " + "; ".join(f"[{MV[k][0]:+.2f}, {MV[k][1]:+.2f}, {R[k]:.4f}]" for k in order))
RM = R.reshape(len(d), len(d)); c = len(d) // 2
say("  r along dx at dy 0, dx from -4 to +4 by 1/2 px: " + ", ".join(f"{v:.3f}" for v in RM[c, ::2]))
say("  r along dy at dx 0, dy from -4 to +4 by 1/2 px: " + ", ".join(f"{v:.3f}" for v in RM[::2, c]))
say(f"  moves whose r is within 0.01 of the greatest: {int((R >= R[kb] - 0.01).sum())}; the longest of them {LEN[R >= R[kb] - 0.01].max():.3f} px; the greatest r among moves 1 px long or more: {np.nanmax(R[LEN >= 1]):.4f}; among moves 2 px or more: {np.nanmax(R[LEN >= 2]):.4f}")
# ---- beside: the inner 40 by 40 px about the px ----
def r_in(dx, dy, h=20): E = lay_edge(dx, dy); q = INN // 2; return rr(E[q - h:q + h, q - h:q + h], ES[q - h:q + h, q - h:q + h])
R4 = np.array([r_in(dx, dy) for dx, dy in MV]); k4 = int(np.nanargmax(R4))
say(f"  beside, the inner 40 by 40 px alone: r at no move {R4[k0]:.4f}; the best move ({MV[k4][0]:+.2f}, {MV[k4][1]:+.2f}) px, length {LEN[k4]:.3f}, r {R4[k4]:.4f}; the median {np.nanmedian(R4):.4f}")
# ---- beside, of C2: the x-mirrored table and the page's table read in the other order ----
same = sum(1 for k in range(L.NS) if abs((1 - L.SX[k]) - L.SX[L.NS - 1 - k]) < 1e-12 and abs((1 - L.SYU[k]) - L.SYU[L.NS - 1 - k]) < 1e-12)
say(f"  beside, of C2, by sum on the page's table of sample places: (1 - x, 1 - y up) of sample k is (x, y up) of sample {L.NS + 1} - k for {same} of {L.NS} samples. The table: {[(float(a), float(b)) for a, b in zip(L.SX, L.SYU)]}")
secs = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("E1", secs < 60 and R0_ == R1_, "exit 0 in under 60 s; no page; root the same before and after", f"{secs:.1f} s by this reader's clock to this line; root {R0_} MB before, {R1_} MB after (rounded down); the exit is in out/eread.exit")
