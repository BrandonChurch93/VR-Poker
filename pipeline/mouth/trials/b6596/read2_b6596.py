#!/usr/bin/env python3
# read2_b6596.py (B6596 (1)): the reader set right; draws nothing. read_b6596.py took "full white" as the commonest value in the WHOLE picture that
# is not black; the panes hold more than the skin (a caption panel and, low right, stacks and a glass were left drawn, seen in pane A by eye), so
# that rule took the panel's dark fill (4, 1, 0) for full white and its counts are unsound. This reader reads the head's box alone
# (x 380 to 639, y 340 to 639; it says whether the box's own border is all black) and takes full white as the commonest value in the box
# that is not black. The rest as read_b6596.py. Every still is 1080 x 1080, read with no scale.
import json, hashlib, numpy as np
from PIL import Image
O = "/dev/shm/mi/b6596/draw"; O74 = "/dev/shm/mi/b6374/draw"; K = "c3_seat_l20"; X0, X1, Y0, Y1 = 380, 640, 340, 640; MX0, MX1, MY0, MY1 = 467, 560, 496, 593
CELLS = [(497, 527, "lining"), (502, 562, "lining"), (528, 556, "lower teeth"), (529, 526, "upper teeth, outside the count rule")]
PN = {1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining"}
def say(s): print("read2_b6596.py | " + s)
def img(f): return np.array(Image.open(f).convert("RGB")).astype(int)
def sha(f): return hashlib.sha256(open(f, "rb").read()).hexdigest()
def lin(v): v = np.asarray(v, float) / 255; return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
rgb = lambda c: (int(c) >> 16, (int(c) >> 8) & 255, int(c) & 255)
rec = json.load(open(f"{O}/print.json")); plain = f"{O}/{K}.png"; p74 = f"{O74}/{K}.png"; res = {}
for pane, nm in (("skinA", "PANE A (skin alone, the material's own side)"), ("skinB", "PANE B (skin alone, both sides)")):
    f = f"{O}/{K}.{pane}.png"; a = img(f); H, Wd, _ = a.shape; code = a[:, :, 0] * 65536 + a[:, :, 1] * 256 + a[:, :, 2]; inbox = np.zeros((H, Wd), bool); inbox[Y0:Y1, X0:X1] = True
    sub = code[Y0:Y1, X0:X1]; h, w = sub.shape; ring = np.concatenate([sub[0], sub[-1], sub[:, 0], sub[:, -1]]); nb = sub != 0; vals, cnt = np.unique(sub[nb], return_counts=True); full = int(vals[np.argmax(cnt)])
    say(f"{nm}: sha256 {sha(f)[:16]}; px not black in the whole picture {int((code != 0).sum()):,}, of them outside the head's box {int(((code != 0) & ~inbox).sum()):,} (things left drawn; none is read); the box's own border all black: {bool((ring == 0).all())}")
    lv = sorted(vals.tolist(), key=lambda c: sum(rgb(c))); cn = dict(zip(vals.tolist(), cnt.tolist()))
    say(f"   in the head's box (x {X0} to {X1 - 1}, y {Y0} to {Y1 - 1}): black (0, 0, 0) {int((~nb).sum()):,} px; values that are not black: {len(vals)} distinct, {int(nb.sum()):,} px; full white as read {rgb(full)} ({cn[full]:,} px, the commonest)")
    say("   the values that are not black, darkest first (up to 14): " + "; ".join(f"{rgb(c)} {cn[c]:,} px" for c in lv[:14]) + (" ..." if len(lv) > 14 else ""))
    five = len(lv) == 4 and lv[-1] == full; say(f"   five values and no more with the black (what 4 samples of flat white on black give: 0, 1, 2, 3, 4 of 4): {five}")
    out = np.zeros((h, w), bool); stack = [(yy, xx) for yy in range(h) for xx in (0, w - 1) if not nb[yy, xx]] + [(yy, xx) for xx in range(w) for yy in (0, h - 1) if not nb[yy, xx]]
    for q in stack: out[q] = True
    while stack:
        yy, xx = stack.pop()
        for y2, x2 in ((yy - 1, xx), (yy + 1, xx), (yy, xx - 1), (yy, xx + 1)):
            if 0 <= y2 < h and 0 <= x2 < w and not nb[y2, x2] and not out[y2, x2]: out[y2, x2] = True; stack.append((y2, x2))
    ins = ~out; isfull = sub == full; partly = nb & ~isfull; hole = ins & ~nb; pad = np.pad(out, 1, constant_values=True); nearout = np.zeros((h, w), bool); padh = np.pad(hole, 1, constant_values=False); nearhole = np.zeros((h, w), bool)
    for dy in (0, 1, 2):
        for dx in (0, 1, 2): nearout |= pad[dy:dy + h, dx:dx + w]; nearhole |= padh[dy:dy + h, dx:dx + w]
    rim = partly & nearout; byhole = partly & ~nearout & nearhole; lone = partly & ~nearout & ~nearhole; bx = np.zeros((h, w), bool); bx[MY0 - Y0:MY1 - Y0, MX0 - X0:MX1 - X0] = True
    def line(mask, where): return f"   {where}: inside the skin's outline {int((ins & mask).sum()):,} px; full white {int((ins & isfull & mask).sum()):,}; UNDER FULL WHITE {int((ins & ~isfull & mask).sum()):,} = partly white on the outer rim (touching the outside) {int((rim & mask).sum()):,} + partly white beside a black hole {int((byhole & mask).sum()):,} + partly white with full white or partly white all about it {int((lone & mask).sum()):,} + black holes closed in by skin {int((hole & mask).sum()):,}"
    say(line(np.ones((h, w), bool), "the head's box")); say(line(bx, f"the mouth's box (x {MX0} to {MX1 - 1}, y {MY0} to {MY1 - 1}, 30 px about the four cells)"))
    lone_px = [(int(x) + X0, int(y) + Y0) for y, x in zip(*np.where(lone))]; say(f"   the px partly white with no black beside them, in the head's box: {len(lone_px)}" + (f"; the first 16: {lone_px[:16]}" if lone_px else ""))
    lev = {c: i + 1 for i, c in enumerate(lv)} if five else None; cells = []
    for (x, y, pn) in CELLS:
        c = int(code[y, x]); under = c != full; cells.append(under); sh = lin(rgb(c)) / lin(rgb(full))
        say(f"   c3 ({x}, {y}) [{pn}]: value {rgb(c)}: {'UNDER full white' if under else 'FULL WHITE, the same bytes as the skin about it'}" + ((f", {lev[c] if c else 0} of 4 samples white" if five else f", share of full white in linear light R G B {np.round(sh, 3).tolist()} (rough)") if under else "") + f"; inside the outline {bool(ins[y - Y0, x - X0])}")
        rows = ["".join(("#" if code[yy, xx] == full else "." if code[yy, xx] == 0 else (str(lev[int(code[yy, xx])]) if five else "+")) for xx in range(x - 3, x + 4)) for yy in range(y - 3, y + 4)]
        say("      7 x 7 px about it, the px in the middle, rows down ('#' full white, '.' black, a digit the samples white of 4, '+' between): " + " | ".join(rows))
    F = np.zeros((H, Wd), bool); F[Y0:Y1, X0:X1] = isfull; N = np.zeros((H, Wd), bool); N[Y0:Y1, X0:X1] = nb
    res[pane] = {"code": code, "F": F, "N": N, "cells": cells, "under": int((ins & ~isfull).sum()), "under_box": int((ins & ~isfull & bx).sum()), "five": five, "full": full}
A, B = res["skinA"], res["skinB"]; df = (A["code"] != B["code"]) & inbox; mb = np.zeros_like(inbox); mb[MY0:MY1, MX0:MX1] = True
say(f"A against B in the head's box: px that differ {int(df.sum()):,}; in the mouth's box {int((df & mb).sum()):,}; full white in B and under it in A {int((B['F'] & ~A['F']).sum()):,}; full white in A and under it in B {int((A['F'] & ~B['F']).sum()):,}; black in A and not in B {int((inbox & ~A['N'] & B['N']).sum()):,}; of the four cells, differing {sum(1 for (x, y, _) in CELLS if df[y, x])}")
p0 = img(p74); tot = {"n": 0, "full": 0}
for k in (1, 2, 3, 4, 5):
    q = img(f"{O74}/{K}.part{k}.png"); rule = (q[:, :, 1] - q[:, :, 0] >= 40) & (q[:, :, 1] - q[:, :, 2] >= 40) & ~((p0[:, :, 1] - p0[:, :, 0] >= 40) & (p0[:, :, 1] - p0[:, :, 2] >= 40)); n = int(rule.sum())
    fa = int((rule & A["F"]).sum()); pa = int((rule & A["N"] & ~A["F"]).sum()); ba = int((rule & inbox & ~A["N"]).sum()); fb = int((rule & B["F"]).sum()); tot["n"] += n; tot["full"] += fa
    say(f"ADDED, the count rule's px of {PN[k]} in b6374's c3 still: {n:,} (outside the head's box {int((rule & ~inbox).sum())}); in pane A full white {fa:,}, partly white {pa:,}, black {ba:,}; in pane B full white {fb:,}" + (f"; the px full white in A (up to 16): {[(int(x), int(y)) for y, x in zip(*np.where(rule & A['F']))][:16]}" if fa else ""))
say(f"ADDED, all five parts: {tot['n']:,} px by the count rule, of them FULL WHITE in pane A {tot['full']:,}")
ua, ub = sum(A["cells"]), sum(B["cells"]); secs = rec.get("seconds") or 0
say(f"THE COUNT: of the four c3 cells, under full white in pane A {ua}, in pane B {ub}")
say(f"FORECAST, judged by this reader: (z1) 4 of 4 under full white in A: {'HELD' if ua == 4 else 'FELL'} ({ua}); (z2) 2 or more of 4 under full white in B: {'HELD' if ub >= 2 else 'FELL'} ({ub}); (z3) under full white inside the outline in A, 300 to 3,000 (read in the head's box): {'HELD' if 300 <= A['under'] <= 3000 else 'FELL'} ({A['under']:,}), 100 to 800 in the mouth's box: {'HELD' if 100 <= A['under_box'] <= 800 else 'FELL'} ({A['under_box']:,}); (z4) B under A in the mouth's box: {'HELD' if B['under_box'] < A['under_box'] else 'FELL'} ({B['under_box']:,} against {A['under_box']:,}); (z5) the run under 300 s: {'HELD' if secs < 300 else 'FELL'} ({secs} s); (z6) the plain the same bytes as b6374's: {'HELD' if sha(plain) == sha(p74) else 'FELL'}; (z7) 0 count-rule px full white in A: {'HELD' if tot['full'] == 0 else 'FELL'} ({tot['full']:,}); (z8) five values and no more in each pane (read in the head's box): {'HELD' if A['five'] and B['five'] else 'FELL'}")
