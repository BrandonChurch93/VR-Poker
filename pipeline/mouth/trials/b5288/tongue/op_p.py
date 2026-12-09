#!/usr/bin/env python3
# op_p.py: a sum on the probe's stills (MEASURED pairs; the forecast is STATED): each tongue px gives a pair (its lit colour in the twin, its lit colour
# in Ps, where the stored colour is times 0.714). If the tongue's px lie on one line of light (one stored hue, one light's colour), the pair is one
# rule "times 0.714" on the lit colour, whatever the px. Its own check: px of like twin colour must give like Ps colour (the spread is printed).
# The rule laid twice forecasts the block with its stored colour times 0.51; three times, times 0.364.
import numpy as np
from PIL import Image
LIT = "/dev/shm/mi/lit"; a = np.load(f"{LIT}/shares_cull/wide.film.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in a["box"]]; sh = a["share"]
S = {k: np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1] for k, d in (("twin", "pt_twin"), ("Pk", "pt_Pk"), ("Ps", "pt_Ps"))}
tg = (sh[:, :, 8] == 64); T = S["twin"][tg]; P = S["Ps"][tg]
def sat(A): return (A.max(-1) - A.min(-1)) / np.maximum(A.max(-1), 1)
print(f"the tongue's px that are tongue in all 64 sub-px: {int(tg.sum())}")
def rule(c, n=6):
    d = np.abs(T - c).sum(1); i = np.argsort(d)[:n]; return np.median(P[i], 0), d[i].max(), np.abs(P[i] - np.median(P[i], 0)).max()
# the check: leave one out: each px's Ps colour against the rule made of the other px
err = []
for i in range(len(T)):
    d = np.abs(T - T[i]).sum(1); d[i] = 1e9; k = np.argsort(d)[:6]
    if d[k].max() <= 12: err.append(np.abs(np.median(P[k], 0) - P[i]).max())
err = np.array(err); print(f"the rule's own check (each px left out, its 6 nearest by twin colour within 12 levels in sum): px tested {len(err)} of {len(T)}; misfit of a channel: middle {np.median(err):.1f}, 90th centile {np.percentile(err, 90):.1f}, greatest {err.max():.1f} levels")
blk = tg & (sat(S["twin"]) < 0.25); B1 = S["Ps"][blk]; print(f"the block: {int(blk.sum())} px; twin middle {tuple(int(v) for v in np.median(S['twin'][blk], 0))} the number {np.median(sat(S['twin'][blk])):.2f}; Ps (times 0.714, MEASURED) middle {tuple(int(v) for v in np.median(B1, 0))}, the number {np.median(sat(B1)):.2f}, under 0.25: {int((sat(B1) < 0.25).sum())}")
cur = B1
for k, nm in ((2, "0.510"), (3, "0.364")):
    nxt = []; far = 0
    for c in cur:
        r, dmax, sp = rule(c); nxt.append(r); far += dmax > 12
    cur = np.array(nxt); W = np.array([0.2126, 0.7152, 0.0722])
    print(f"STATED forecast, the rule laid {k} times (stored colour times {nm}): the block's middle {tuple(int(v) for v in np.median(cur, 0))}, middle luma {np.median(cur @ W):.1f}, the number's middle {np.median(sat(cur)):.2f}, px under 0.25: {int((sat(cur) < 0.25).sum())} of {len(cur)}; px whose nearest twin colours lay over 12 levels off: {far}")
