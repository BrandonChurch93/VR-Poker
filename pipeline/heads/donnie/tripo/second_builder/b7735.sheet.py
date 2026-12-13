# B7735 6 (pushed before it is run; trialled once with stand-in stills and NO P3SHEET: a flat grey tile stands in): the sheet
# for Brandon: THE PAGE AS IT STANDS (kept stills), THE REACH ALONE and X2, each at rest and at the laugh, film above and rough
# below, beside the copy's cell as kept (cut from my kept whole sheet of B7669 at 2434,349 648x552: the copy is NOT opened).
# Each cell: his whole head from the seat, twice its drawn size, nearest px, NOTHING drawn over it. Under them a strip of the
# same twelve cells at their drawn size with the boxes outlined: PATCH white, CHEEK green (the sets b7709.table.py rode to each
# still). Numbers under the names come from b7735.table.py's json. b7709.sheet.py's own drawing, with six columns for four.
# TWO files: FULL (with the copy's cell; git-ignored, rides the mail) and PUSH (no px of P3: B5986 2, B6164 3, B7649 4).
# usage: python3 -B b7735.sheet.py <table.json> <out.json> SPEC=<json> FULL=<jpg> PUSH=<jpg> MASKS=<npz>[,<npz>] [P3SHEET=<kept sheet>]
# SPEC: a list of [row, col, name, still, mask key, state, tier, pose].
import sys, os, json, hashlib
from PIL import Image, ImageDraw, ImageFont
import numpy as np
T = json.load(open(sys.argv[1])); fout = sys.argv[2]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
SPEC = json.load(open(arg["SPEC"])); MK = {}
for f in arg["MASKS"].split(","):
    z = np.load(f); MK.update({k: z[k] for k in z.files})
# After the start (it ended at its second launch: ONE new still): NC=<columns> NR=<rows> size the sheet to the cells that exist,
# and each long line is wrapped to the sheet's width (wr). Pushed before it is run again.
PAD, Z = 40, 2; r0, r1, c0, c1 = 385 - PAD, 683 + PAD + 1, 887 - PAD, 1105 + PAD + 1
cw, ch = (c1 - c0) * Z, (r1 - r0) * Z; G = 12; LAB = 44; NC = int(arg.get("NC", 6)); NR = int(arg.get("NR", 2))
def wr(s, font, width):
    out, cur = [], ""
    for wd in s.split(" "):
        if cur and font.getlength(cur + " " + wd) > width: out.append(cur); cur = wd
        else: cur = (cur + " " + wd) if cur else wd
    return out + [cur]
try: FS = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13); F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15); FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
except Exception: FS = F = FB = ImageFont.load_default()
def nums(state, tier, pose):
    o = [c for c in T["cells"] if (c["state"], c["tier"], c["pose"]) == (state, tier, pose)][0]
    return "cheek level %.3f, cheek red %.3f of the copy's; patch/cheek %.3f" % (o["CHEEK"]["level over the copy's"], o["CHEEK"]["red over the copy's"], o["patch over cheek"])
SW, SH = c1 - c0, r1 - r0; STRIP = 30 + SH + 12
def edge(m): return m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
P3W, P3H = 648, 552
def sheet(path, withP3):
    w = G + NC * (cw + G) + P3W + G; HEAD = wr(arg.get("TITLE", "B7735 6: Donnie from the seat, night.later, seed 3. THE REACH ALONE = reach 5.0, the page's grade. X2 = reach 5.0 and the grade 1.728, 2.519, 2.316. Both as MEASURING TEXTS on served copies: no file changed, nothing chosen. The page as it stands: KEPT stills. No bar MET."), FB, w - 2 * G)
    SL = wr("WHERE THE BOXES LIE (the same cells at their drawn size, in the columns' order): PATCH outlined white, CHEEK outlined green. They ride his skull by marks of the picture, not his skin.", FB, w - 2 * G)
    FOOT = wr("Each cell: his whole head from the seat (rows 385-683, cols 887-1105, 40 px around), twice its drawn size, nearest px, nothing smoothed. KEPT = a still of an earlier start, named in the cell; DRAWN NOW = this start's still. Levels are before tone, in the boxes PATCH and CHEEK of film at rest. Readings. Nothing chosen. No bar MET.", F, w - 2 * G)
    TOP = 8 + 22 * len(HEAD) + 8; STRIPH = 22 * len(SL) + 6 + SH + 12; h = TOP + NR * (LAB + ch + G) + STRIPH + 22 * len(FOOT) + 12
    im = Image.new("RGB", (w, h), (24, 24, 24)); dr = ImageDraw.Draw(im)
    for i, s in enumerate(HEAD): dr.text((G, 8 + 22 * i), s, fill=(255, 255, 255), font=FB)
    for r, c, name, still, key, state, tier, pose in SPEC:
        x = G + c * (cw + G); y = TOP + r * (LAB + ch + G)
        dr.text((x, y), name, fill=(255, 255, 255), font=FB); dr.text((x, y + 21), nums(state, tier, pose), fill=(210, 210, 210), font=F if F.getlength(nums(state, tier, pose)) <= cw else FS)
        t = Image.open(still).convert("RGB").crop((c0, r0, c1, r1)); im.paste(t.resize((cw, ch), Image.NEAREST), (x, y + LAB))
    ys = TOP + NR * (LAB + ch + G)
    for i, s in enumerate(SL): dr.text((G, ys + 22 * i), s, fill=(255, 255, 255), font=FB)
    for n, (r, c, name, still, key, state, tier, pose) in enumerate(sorted(SPEC, key=lambda s: (s[0], s[1]))):
        a = np.asarray(Image.open(still).convert("RGB")).copy()
        a[edge(MK[key + ".PATCH"])] = (255, 255, 255); a[edge(MK[key + ".CHEEK"])] = (0, 255, 0)
        im.paste(Image.fromarray(a[r0:r1, c0:c1]), (G + n * (SW + G), ys + 22 * len(SL) + 6))
    x = G + NC * (cw + G); y = TOP
    dr.text((x, y), "THE COPY'S CELL, as kept (the approved side picture)", fill=(255, 255, 255), font=FB)
    dr.text((x, y + 21), "cheek level 1.000, cheek red 1.000; patch/cheek 0.893", fill=(210, 210, 210), font=F)
    if withP3 and "P3SHEET" in arg: im.paste(Image.open(arg["P3SHEET"]).convert("RGB").crop((2434, 349, 3082, 901)), (x, y + LAB))
    elif withP3: im.paste(Image.new("RGB", (P3W, P3H), (90, 90, 90)), (x, y + LAB))
    else:
        dr.rectangle([x, y + LAB, x + P3W - 1, y + LAB + P3H - 1], outline=(120, 120, 120))
        for i, s in enumerate(["The copy's cut is NOT in this file:", "no px of an approved picture go into a commit", "(B5986 2, B6164 3; held by B7649 4).", "The WHOLE sheet, with the copy's cell here,", "is git-ignored and rides the mail."]):
            dr.text((x + 16, y + LAB + 20 + 22 * i), s, fill=(230, 230, 230), font=F)
    for i, s in enumerate(["The copy is a SIDE view under its own light, four", "times its size, from my kept sheet of B7669 (a jpeg", "of a jpeg); the copy was not opened. The other", "cells are from the seat, twice their drawn size.", "", "cheek level, cheek red: his cheek's level before tone", "and its red over green, each over the copy's own", "(1.000 is the copy). patch/cheek: levels, patch over", "cheek (the copy's 0.893). The copy is at rest: at", "the laugh the same copy stands beside another pose."]):
        dr.text((x, y + LAB + P3H + 14 + 22 * i), s, fill=(200, 200, 200), font=F)
    for i, s in enumerate(FOOT): dr.text((G, h - 8 - 22 * (len(FOOT) - i)), s, fill=(200, 200, 200), font=F)
    for q in (92, 88, 84, 80, 75, 70, 65, 60, 55, 50, 45, 40):
        im.save(path, "JPEG", quality=q)
        if os.path.getsize(path) < 1000000: break
    return {"path": path, "bytes": os.path.getsize(path), "jpeg quality": q, "under 1 MB": os.path.getsize(path) < 1000000, "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(), "size": list(im.size), "holds px of P3": bool(withP3 and "P3SHEET" in arg)}
out = {"what": "B7735 6: the sheet; the copy's cell " + ("cut from my KEPT sheet " + arg["P3SHEET"] + "; the copy NOT opened" if "P3SHEET" in arg else "NOT READ: a trial, a flat grey tile stands in"),
       "cells": [{"row": s[0], "col": s[1], "name": s[2], "still": s[3], "sets": s[4]} for s in SPEC], "whole sheet, git-ignored": sheet(arg["FULL"], True), "sheet to push": sheet(arg["PUSH"], False)}
print(json.dumps(out["whole sheet, git-ignored"])); print(json.dumps(out["sheet to push"])); json.dump(out, open(fout, "w"), indent=1)
