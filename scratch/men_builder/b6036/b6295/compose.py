# B6307 (5): the sheet. Base's row above, the trial's below, each cell at drawn size (1 px of the frame = 1 px here).
import json, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops
S = "/dev/shm/men_builder-b6106/"
base = json.load(open(S + "b6307.base.page.json")); trial = json.load(open(S + "b6307.trial.page.json"))
rb = Image.open(S + "b6307.base.row.png").convert("RGB"); rt = Image.open(S + "b6307.trial.row.png").convert("RGB")
whole = Image.open(S + "b6307.base.whole.png").convert("RGB")
title = json.load(open(sys.argv[1]))  # {"lines": [...], "baseName": "...", "trialName": "..."}
assert base["crop"] == trial["crop"], (base["crop"], trial["crop"])
cx, cy, cw, ch = base["crop"]
kb = [c for c in base["cells"] if c["kept"]]; kt = [c for c in trial["cells"] if c["kept"]]
assert len(kb) == len(kt) and rb.size == rt.size == (cw * len(kb), ch)
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"; FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f30 = ImageFont.truetype(F, 30); f22 = ImageFont.truetype(F, 22); f24b = ImageFont.truetype(FB, 24); f28b = ImageFont.truetype(FB, 28)
PAD, GAP, LAB, TITLE = 24, 16, 30, 44
n = len(kb); PER = 6; bands = (n + PER - 1) // PER
wide = PAD * 2 + PER * cw + (PER - 1) * GAP
top = PAD + max(len(title["lines"]) * TITLE + 10, whole.height + 10)
rowH = 44 + ch + 4 * LAB + 18
sheet = Image.new("RGB", (wide, top + 2 * bands * rowH + PAD), "#141110")
g = ImageDraw.Draw(sheet)
sheet.paste(whole, (PAD, PAD))
sc = whole.width / 2720
g.rectangle([PAD + cx * sc, PAD + cy * sc, PAD + (cx + cw) * sc, PAD + (cy + ch) * sc], outline="#ffd27a", width=3)
for i, l in enumerate(title["lines"]): g.text((PAD + whole.width + 40, PAD + i * TITLE), l, font=f30, fill="#f0e6d8")
diffs = []
for band in range(bands):
    for r, (name, cells, row, other) in enumerate(((title["baseName"], kb, rb, kt), (title["trialName"], kt, rt, kb))):
        y = top + (band * 2 + r) * rowH
        g.text((PAD, y + 4), name, font=f28b, fill="#f0e6d8" if r == 0 else "#9fd0ff")
        for k in range(PER):
            i = band * PER + k
            if i >= n: break
            c = cells[i]
            x = PAD + k * (cw + GAP)
            sheet.paste(row.crop((i * cw, 0, (i + 1) * cw, ch)), (x, y + 44))
            yy = y + 44 + ch + 6
            g.text((x, yy), f"drawn step {c['step']} after the cut  |  {c['now'].replace('vince.action.', '')}", font=f22, fill="#f0e6d8")
            g.text((x, yy + LAB), f"shoulders' yaw {c['yaw']:.3f} deg ({c['yaw'] - other[i]['yaw']:+.3f} from the other tree)", font=f24b, fill="#ffd27a")
            g.text((x, yy + 2 * LAB), f"R wrist {c['mm']:.2f} mm, {c['px']:.1f} px from the step before", font=f24b, fill="#ffd27a")
            a = rb.crop((i * cw, 0, (i + 1) * cw, ch)); b = rt.crop((i * cw, 0, (i + 1) * cw, ch))
            d = ImageChops.difference(a, b); px = d.convert("L").point(lambda v: 255 if v else 0)
            cnt = sum(1 for v in px.getdata() if v); mx = max(e[1] for e in d.getextrema())
            g.text((x, yy + 3 * LAB), f"{cnt:,} of {cw * ch:,} px of this crop differ between the trees ({100 * cnt / (cw * ch):.1f}%)", font=f22, fill="#b8ac9c")
            if r == 0: diffs.append((c["step"], cnt, cw * ch, mx))
sheet.save(S + "b6307.sheet.png", optimize=True)
print("sheet", sheet.size, "cells", n, "crop", base["crop"])
for s, cnt, tot, mx in diffs: print(f"drawn step {s}: {cnt} of {tot} px of the crop differ between the two trees, the largest difference {mx} of 255 in one channel")
for a, b in zip(base["cells"], trial["cells"]): print(f"step {a['step']} | {a['now']} | base yaw {a['yaw']:.3f} R {a['mm']:.2f} mm {a['px']:.2f} px | trial yaw {b['yaw']:.3f} R {b['mm']:.2f} mm {b['px']:.2f} px | {'drawn' if a['kept'] else 'not drawn'}")
