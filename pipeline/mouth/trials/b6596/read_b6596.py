#!/usr/bin/env python3
# read_b6596.py (B6596 (1)): reads the trace draw's stills; draws nothing. For each pane (A: skin alone, its own side; B: both sides): the four c3
# cells' values, and the count of px under full white inside the skin's outline. Added beyond the letter, and said so in the words: the px the
# count rule gave to a part behind the skin in b6374's c3 stills, set against pane A. Every still is 1080 x 1080, read with no scale.
import json, hashlib, sys, numpy as np
from PIL import Image
O = "/dev/shm/mi/b6596/draw"; O74 = "/dev/shm/mi/b6374/draw"; K = "c3_seat_l20"
CELLS = [(497, 527, "lining"), (502, 562, "lining"), (528, 556, "lower teeth"), (529, 526, "upper teeth, outside the count rule")]
PN = {1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining"}
def say(s): print("read_b6596.py | " + s)
def img(f): return np.array(Image.open(f).convert("RGB")).astype(int)
def sha(f): return hashlib.sha256(open(f, "rb").read()).hexdigest()
rec = json.load(open(f"{O}/print.json")); ex = open(f"{O}/exit").read().strip()
say(f"the draw: exit {ex}; {rec.get('seconds')} s; the first frame {json.dumps(rec.get('firstFrame'))}; the instant {json.dumps(rec.get('instant'))}; error {rec.get('error')}")
if rec.get("error") or not rec.get("cells"): say("THE DRAW GAVE NO CELL; nothing is read."); sys.exit(0)
st = rec["setup"]; say(f"the panes as the page made them: {json.dumps(st.get('panes'))}")
say(f"   triangles drawn in each pane {json.dumps(st.get('painted'))}; the head's side {st.get('headSide')}; the black box: {st.get('box')}; the root is the scene: {st.get('rootIsScene')}; alone: {json.dumps(rec.get('alone'))}")
plain = f"{O}/{K}.png"; p74 = f"{O74}/{K}.png"; say(f"the plain still sha256 {sha(plain)[:16]} (b6374's {sha(p74)[:16]}): the same bytes {sha(plain) == sha(p74)}; the plain taken again after the panes: {json.dumps(rec.get('plainAgain'))}; weights after the last pane the same: {rec['cells'][0].get('weightsAfterTheLastPaintTheSame')}")
def lin(v): v = np.asarray(v, float) / 255; return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
res = {}
for pane, nm in (("skinA", "PANE A (skin alone, the material's own side)"), ("skinB", "PANE B (skin alone, both sides)")):
    f = f"{O}/{K}.{pane}.png"; a = img(f); H, Wd, _ = a.shape; code = a[:, :, 0] * 65536 + a[:, :, 1] * 256 + a[:, :, 2]; vals, cnt = np.unique(code, return_counts=True); order = np.argsort(-cnt)
    black = int(vals[order[0]]); nb = code != black; v2, c2 = np.unique(code[nb], return_counts=True); full = int(v2[np.argmax(c2)]) if len(v2) else None; rgb = lambda c: (c >> 16, (c >> 8) & 255, c & 255)
    say(f"{nm}: {Wd} x {H}, sha256 {sha(f)[:16]}; distinct values {len(vals)}; black as read {rgb(black)} ({int(cnt[order[0]]):,} px); full white as read {rgb(full) if full is not None else None} ({int(c2.max()) if len(v2) else 0:,} px, the commonest value that is not the black)")
    lv = sorted(vals.tolist(), key=lambda c: sum(rgb(c))); say("   the values, darkest first (up to 12): " + "; ".join(f"{rgb(c)} {int(cnt[list(vals).index(c)]):,} px" for c in lv[:12]) + (" ..." if len(lv) > 12 else ""))
    five = len(lv) == 5 and lv[0] == black and lv[-1] == full; say(f"   five values and no more (what 4 samples of flat white on black give: 0, 1, 2, 3, 4 of 4): {five}")
    # the outline: black px joined to the picture's border by black px (4 ways) are outside; the rest is inside the skin's outline
    out = np.zeros((H, Wd), bool); stack = [(yy, xx) for yy in range(H) for xx in (0, Wd - 1) if not nb[yy, xx]] + [(yy, xx) for xx in range(Wd) for yy in (0, H - 1) if not nb[yy, xx]]
    for q in stack: out[q] = True
    while stack:
        yy, xx = stack.pop()
        for y2, x2 in ((yy - 1, xx), (yy + 1, xx), (yy, xx - 1), (yy, xx + 1)):
            if 0 <= y2 < H and 0 <= x2 < Wd and not nb[y2, x2] and not out[y2, x2]: out[y2, x2] = True; stack.append((y2, x2))
    ins = ~out; isfull = code == full; partly = nb & ~isfull; hole = ins & ~nb; pad = np.pad(out, 1, constant_values=True); nearout = np.zeros((H, Wd), bool)
    for dy in (0, 1, 2):
        for dx in (0, 1, 2): nearout |= pad[dy:dy + H, dx:dx + Wd]
    rim = partly & nearout; inner = partly & ~nearout; x0, x1, y0, y1 = 467, 560, 496, 593; bx = np.zeros((H, Wd), bool); bx[y0:y1, x0:x1] = True
    say(f"   inside the skin's outline (all px not joined to the border by black): {int(ins.sum()):,} px; full white {int((ins & isfull).sum()):,}; UNDER FULL WHITE {int((ins & ~isfull).sum()):,} = partly white on the outer rim (touching the outside) {int(rim.sum()):,} + partly white not on the outer rim {int(inner.sum()):,} + black holes closed in by skin {int(hole.sum()):,}")
    say(f"   in the mouth's box (x {x0} to {x1 - 1}, y {y0} to {y1 - 1}, 30 px about the four cells): inside {int((ins & bx).sum()):,}; full white {int((ins & isfull & bx).sum()):,}; UNDER FULL WHITE {int((ins & ~isfull & bx).sum()):,} = rim {int((rim & bx).sum()):,} + partly white {int((inner & bx).sum()):,} + black holes {int((hole & bx).sum()):,}")
    lev = {c: i for i, c in enumerate(lv)} if five else None; cells = []
    for (x, y, pn) in CELLS:
        c = int(code[y, x]); sh = (lin(rgb(c)) - lin(rgb(black))) / np.maximum(lin(rgb(full)) - lin(rgb(black)), 1e-9); under = c != full
        cells.append(under); say(f"   c3 ({x}, {y}) [{pn}]: value {rgb(c)}: {'UNDER full white' if under else 'FULL WHITE'}" + (f", {lev[c]} of 4 samples white" if five else f", share of full white in linear light R G B {np.round(sh, 3).tolist()} (rough: the grade is not known to be straight)") + f"; inside the outline {bool(ins[y, x])}; on the outer rim {bool(rim[y, x])}")
        rows = []
        for yy in range(y - 3, y + 4): rows.append("".join(("#" if code[yy, xx] == full else "." if code[yy, xx] == black else (str(lev[int(code[yy, xx])]) if five else "+")) for xx in range(x - 3, x + 4)))
        say("      7 x 7 px about it, the px in the middle, rows down ('#' full white, '.' black, a digit the samples white of 4, '+' between): " + " | ".join(rows))
    res[pane] = {"code": code, "full": full, "black": black, "isfull": isfull, "nb": nb, "ins": ins, "cells": cells, "under_box": int((ins & ~isfull & bx).sum()), "under": int((ins & ~isfull).sum()), "five": five}
A, B = res["skinA"], res["skinB"]; df = A["code"] != B["code"]; say(f"A against B: px that differ {int(df.sum()):,}; in the mouth's box {int(df[496:593, 467:560].sum()):,}; px full white in B and under it in A {int((B['isfull'] & ~A['isfull']).sum()):,}; full white in A and under it in B {int((A['isfull'] & ~B['isfull']).sum()):,}")
# added: the count rule's px of b6374's c3 stills against pane A
p0 = img(p74); tot = {"n": 0, "full": 0}
for k in (1, 2, 3, 4, 5):
    q = img(f"{O74}/{K}.part{k}.png"); rule = (q[:, :, 1] - q[:, :, 0] >= 40) & (q[:, :, 1] - q[:, :, 2] >= 40) & ~((p0[:, :, 1] - p0[:, :, 0] >= 40) & (p0[:, :, 1] - p0[:, :, 2] >= 40)); n = int(rule.sum())
    fa = int((rule & A["isfull"]).sum()); pa = int((rule & A["nb"] & ~A["isfull"]).sum()); ba = int((rule & ~A["nb"]).sum()); fb = int((rule & B["isfull"]).sum()); tot["n"] += n; tot["full"] += fa
    say(f"ADDED, the count rule's px of {PN[k]} in b6374's c3 still: {n:,}; in pane A full white {fa:,}, partly white {pa:,}, black {ba:,}; in pane B full white {fb:,}" + (f"; the px full white in A: {[(int(x), int(y)) for y, x in zip(*np.where(rule & A['isfull']))][:12]}" if fa else ""))
say(f"ADDED, all five parts: {tot['n']:,} px by the count rule, of them FULL WHITE in pane A {tot['full']:,}")
ua, ub = sum(A["cells"]), sum(B["cells"]); secs = rec.get("seconds") or 0
say(f"THE COUNT: of the four c3 cells, under full white in pane A {ua}, in pane B {ub}")
say(f"FORECAST: (z1) 4 of 4 under full white in A: {'HELD' if ua == 4 else 'FELL'} ({ua}); (z2) 2 or more of 4 under full white in B: {'HELD' if ub >= 2 else 'FELL'} ({ub}); (z3) under full white inside the outline in A, 300 to 3,000 in the picture: {'HELD' if 300 <= A['under'] <= 3000 else 'FELL'} ({A['under']:,}), 100 to 800 in the mouth's box: {'HELD' if 100 <= A['under_box'] <= 800 else 'FELL'} ({A['under_box']:,}); (z4) B under A in the mouth's box: {'HELD' if B['under_box'] < A['under_box'] else 'FELL'} ({B['under_box']:,} against {A['under_box']:,}); (z5) the run under 300 s: {'HELD' if secs < 300 else 'FELL'} ({secs} s); (z6) the plain the same bytes as b6374's: {'HELD' if sha(plain) == sha(p74) else 'FELL'}; (z7) 0 count-rule px full white in A: {'HELD' if tot['full'] == 0 else 'FELL'} ({tot['full']:,}); (z8) five values and no more in each pane: {'HELD' if A['five'] and B['five'] else 'FELL'}")
