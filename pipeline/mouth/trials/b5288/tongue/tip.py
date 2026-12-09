#!/usr/bin/env python3
# tip.py: a sum on STORED colour alone (exact; no light in it; no draw, no build): were the tongue's own colours on film times a number that runs
# from 1 at rest depth z <= F mm to g at z >= T mm (smoothstep, the tongueDown run's own shape), what the tongue's px would stand on at the widest
# speech (the block's 127 px and the rest) and at the laugh's peak. Beside it the twin's own rule, MEASURED in PROBE_t: on the carried file 127
# of the 133 px on stored red 90 or more read under 0.25 and 0 of the 126 px under 90 do; in Ps the block's lines on stored red 82 or under read 0.25 or over.
import numpy as np, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("s4", "/dev/shm/mi/roof/sum4.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
CF, PF = s.glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); z = PF[:, 2] * 1000
D = {}
for p, fn in (("laugh", "laugh"), ("wide", "aaWidest")):
    C = np.load(f"/dev/shm/mi/roof/{p}.film.cells.npy"); m = np.load(f"/dev/shm/mi/roof/{p}.film.npz"); sh = m["share"]; x0, y0, x1, y1 = [int(v) for v in m["box"]]
    A = np.asarray(Image.open(f"/dev/shm/mi/lit/fitted/vince_film_cam_{fn}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8); sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
    xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; g = (C[:, 2] == 8) & tg[yy, xx]; D[p] = (tg, sat, xx[g], yy[g], C[g, 3:6].astype(int), C[g, 6:9])
    r = np.unique(D[p][4]); print(f"film | {p}: the tongue {int(tg.sum())} px; rows that carry them {len(r)}; the rows' own rest depth: least {z[r].min():.1f}, greatest {z[r].max():.1f} mm; rows at 10 mm or more: {int((z[r] >= 10).sum())}, at 5 or more: {int((z[r] >= 5).sum())}, at 0 or more: {int((z[r] >= 0).sum())}")
def pxmean(p, val):
    tg, sat, xx, yy, rows, wq = D[p]; a = np.zeros(tg.shape); c = np.zeros(tg.shape); np.add.at(a, (yy, xx), val); np.add.at(c, (yy, xx), 1); return a / np.maximum(c, 1)
tgw, satw = D["wide"][0], D["wide"][1]; blk = tgw & (satw < 0.25); tgl = D["laugh"][0]
red0w = pxmean("wide", (D["wide"][5] * CF[D["wide"][4]][:, :, 0]).sum(1)); red0l = pxmean("laugh", (D["laugh"][5] * CF[D["laugh"][4]][:, :, 0]).sum(1))
zb = pxmean("wide", (D["wide"][5] * z[D["wide"][4]]).sum(1))
print(f"the block's 127 px by rest depth: under 0 mm {int((blk & (zb < 0)).sum())}; 0 to 5: {int((blk & (zb >= 0) & (zb < 5)).sum())}; 5 to 10: {int((blk & (zb >= 5) & (zb < 10)).sum())}; 10 to 16: {int((blk & (zb >= 10) & (zb < 16)).sum())}; 16 or more: {int((blk & (zb >= 16)).sum())}; stored red under the block: least {red0w[blk].min():.0f}, middle {np.median(red0w[blk]):.0f}, greatest {red0w[blk].max():.0f}")
print(f"now: widest speech px on stored red 90 or more: {int((tgw & (red0w >= 90)).sum())} (block {int((blk & (red0w >= 90)).sum())}); laugh px on stored red 90 or more: {int((tgl & (red0w[:0].sum() == 0) & (red0l >= 90)).sum())}, 60 or more: {int((tgl & (red0l >= 60)).sum())}")
for F, T, g_ in ((10, 20, 0.5), (5, 16, 0.5), (0, 16, 0.5), (0, 12, 0.5), (-5, 10, 0.5), (0, 12, 0.6), (0, 12, 0.4)):
    t = np.clip((z - F) / (T - F), 0, 1); t = t * t * (3 - 2 * t); k = 1 + (g_ - 1) * t
    rw = pxmean("wide", (D["wide"][5] * (CF[:, 0] * k)[D["wide"][4]]).sum(1)); rl = pxmean("laugh", (D["laugh"][5] * (CF[:, 0] * k)[D["laugh"][4]]).sum(1))
    ch = tgl & (np.abs(rl - red0l) > 0.5); rat = np.where(red0l > 0, rl / np.maximum(red0l, 1e-9), 1)
    print(f"F {F:3d}, T {T:3d}, g {g_}: widest speech: the block's stored red least {rw[blk].min():.0f}, middle {np.median(rw[blk]):.0f}, greatest {rw[blk].max():.0f}; block px still on 90 or more: {int((blk & (rw >= 90)).sum())}, on 82 or more: {int((blk & (rw >= 82)).sum())}; all tongue px on 90 or more: {int((tgw & (rw >= 90)).sum())} | the laugh: px whose stored red moves by more than half a level: {int(ch.sum())} of {int(tgl.sum())}; the least ratio {rat[tgl].min():.3f}; the laugh's stored red middle {np.median(red0l[tgl]):.1f} -> {np.median(rl[tgl]):.1f}; rows of the tongue changed: {int(((k < 0.999) & (np.arange(len(z)) >= 24087) & (np.arange(len(z)) <= 24208)).sum())}")
