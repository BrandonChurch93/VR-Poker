# B7709 7 (pushed before it is run; trialled once with NO P3SHEET: a flat grey tile stands in): the sheet for Brandon made again
# with the three cells DRAWN. It starts no page and opens no copy. Columns: as it stands at rest | X1 at rest | as it stands at
# the laugh | X1 at the laugh | the copy's cell as kept (cut from my kept whole sheet of B7669 at 2434,349 648x552). Rows: film
# above, rough below; each cell his whole head from the seat, twice its drawn size, nearest px, NOTHING drawn over it. Under
# them a strip of the same eight cells at their drawn size with the boxes of B7709 5 (i) outlined: PATCH white, CHEEK green
# (the masks kept by b7709.table.py). Numbers under the names come from b7709_table.reads.json (the boxes ride his head).
# TWO files: FULL (with the copy's cell; git-ignored, rides the mail) and PUSH (no px of P3: B5986 2, B6164 3, B7649 4).
# usage: python3 -B b7709.sheet.py <table.json> <out.json> FULL=<jpg> PUSH=<jpg> MASKS=<npz> [P3SHEET=<kept whole sheet>]
import sys, os, json, hashlib
from PIL import Image, ImageDraw, ImageFont
import numpy as np
M = json.load(open(sys.argv[1])); fout = sys.argv[2]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
S = "/dev/shm/s1/"
cells = {  # (row, col): (name, still, key in the measure or None)
    (0, 0): ("FILM  AS IT STANDS, at rest (tick 190)", S + "b7308/rest.A.film.night.later.s3.t190.png", "asFilmRest"),
    (0, 1): ("FILM  X1, at rest (tick 190)", S + "b7678/X1.X1.film.night.later.s3.t190.png", "x1FilmRest"),
    (0, 2): ("FILM  AS IT STANDS, at the laugh (tick 3671)", S + "b7709/SL.SL.film.night.later.s3.t3671.png", "asFilmLaugh"),
    (0, 3): ("FILM  X1, at the laugh (tick 3671, line F1.34)", S + "b7704/XL.XL.film.night.later.s3.t3671.png", "x1FilmLaugh"),
    (1, 0): ("ROUGH  AS IT STANDS, at rest (tick 190)", S + "b7709/SR.SR.rough.night.later.s3.t190.png", "asRoughRest"),
    (1, 1): ("ROUGH  X1, at rest (tick 190)", S + "b7704/XR.XR.rough.night.later.s3.t190.png", "x1RoughRest"),
    (1, 2): ("ROUGH  AS IT STANDS, at the laugh (tick 3671)", S + "b7709/SRL.SRL.rough.night.later.s3.t3671.png", "asRoughLaugh"),
    (1, 3): ("ROUGH  X1, at the laugh (tick 3671, line F1.34)", S + "b7704/XRL.XRL.rough.night.later.s3.t3671.png", "x1RoughLaugh"),
}
PAD, Z = 40, 2; r0, r1, c0, c1 = 385 - PAD, 683 + PAD + 1, 887 - PAD, 1105 + PAD + 1
cw, ch = (c1 - c0) * Z, (r1 - r0) * Z; G = 12; TOP = 46; LAB = 44
try: F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15); FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
except Exception: F = FB = ImageFont.load_default()
def nums(k):
    o = M["chains"][k]; n = o["PATCH"]["clipped"] + o["CHEEK"]["clipped"]
    return "patch %.4f  cheek %.4f  patch over cheek %.3f%s" % (o["PATCH"]["level"], o["CHEEK"]["level"], o["patch over cheek"], "  (%d px clipped)" % n if n else "")
MK = np.load(arg["MASKS"]); SW, SH = c1 - c0, r1 - r0; STRIP = 30 + SH + 12
def edge(m): return m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
P3W, P3H = 648, 552
def sheet(path, withP3):
    w = G + 4 * (cw + G) + P3W + G; h = TOP + 2 * (LAB + ch + G) + STRIP + 64
    im = Image.new("RGB", (w, h), (24, 24, 24)); dr = ImageDraw.Draw(im)
    dr.text((G, 8), "B7709 7: Donnie from the seat, night.later, seed 3. X1 = the reach 5.0 and R1's grade, as MEASURING TEXTS on the served copy: no file changed, nothing chosen. No bar MET.", fill=(255, 255, 255), font=FB)
    for (r, c), (name, still, key) in cells.items():
        x = G + c * (cw + G); y = TOP + r * (LAB + ch + G)
        dr.text((x, y), name, fill=(255, 255, 255), font=FB)
        if still:
            dr.text((x, y + 21), nums(key), fill=(210, 210, 210), font=F)
            t = Image.open(still).convert("RGB").crop((c0, r0, c1, r1)); im.paste(t.resize((cw, ch), Image.NEAREST), (x, y + LAB))
        else:
            dr.rectangle([x, y + LAB, x + cw - 1, y + LAB + ch - 1], outline=(120, 120, 120))
            for i, s in enumerate(["NOT DRAWN.", "No kept still of the page as it stands", "on this tier at this tick, and a fifth", "launch is not granted (B7704).", "Beside X1 here: UNKNOWN."]):
                dr.text((x + 16, y + LAB + 20 + 22 * i), s, fill=(230, 230, 230), font=F)
    ys = TOP + 2 * (LAB + ch + G)
    dr.text((G, ys), "WHERE THE BOXES LIE (the same eight cells at their drawn size): PATCH outlined white, CHEEK outlined green. They ride his skull by marks of the picture, not his skin.", fill=(255, 255, 255), font=FB)
    for n, ((r, c), (name, still, key)) in enumerate(sorted(cells.items())):
        a = np.asarray(Image.open(still).convert("RGB")).copy()
        a[edge(MK[key + ".PATCH"])] = (255, 255, 255); a[edge(MK[key + ".CHEEK"])] = (0, 255, 0)
        im.paste(Image.fromarray(a[r0:r1, c0:c1]), (G + n * (SW + G), ys + 26))
    x = G + 4 * (cw + G); y = TOP
    dr.text((x, y), "THE COPY'S CELL, as kept (the approved side picture)", fill=(255, 255, 255), font=FB)
    dr.text((x, y + 21), "patch 0.3539  cheek 0.3963  patch over cheek 0.893", fill=(210, 210, 210), font=F)
    if withP3 and "P3SHEET" in arg: im.paste(Image.open(arg["P3SHEET"]).convert("RGB").crop((2434, 349, 3082, 901)), (x, y + LAB))
    elif withP3: im.paste(Image.new("RGB", (P3W, P3H), (90, 90, 90)), (x, y + LAB))
    else:
        dr.rectangle([x, y + LAB, x + P3W - 1, y + LAB + P3H - 1], outline=(120, 120, 120))
        for i, s in enumerate(["The copy's cut is NOT in this file:", "no px of an approved picture go into a commit", "(B5986 2, B6164 3; held by B7649 4).", "The WHOLE sheet, with the copy's cell here,", "is git-ignored and rides the mail."]):
            dr.text((x + 16, y + LAB + 20 + 22 * i), s, fill=(230, 230, 230), font=F)
    for i, s in enumerate(["The copy is a SIDE view under its own light, four", "times its size, from my kept sheet of B7669 (a jpeg", "of a jpeg); the copy was not opened. The other", "cells are from the seat, twice their drawn size."]):
        dr.text((x, y + LAB + P3H + 14 + 22 * i), s, fill=(200, 200, 200), font=F)
    dr.text((G, h - 56), "Each cell: his whole head from the seat (rows 385-683, cols 887-1105, 40 px around), twice its drawn size, nearest px, nothing smoothed. Film above, rough below. Strip: film's four, then rough's four, in the columns' order.", fill=(200, 200, 200), font=F)
    dr.text((G, h - 32), "Levels are before tone, in the boxes PATCH and CHEEK of film at rest, ridden to each still by one similarity of his head's marks (B7709 5): on his skull, not surely the same skin at the laugh. Readings. No bar MET.", fill=(200, 200, 200), font=F)
    for q in (92, 88, 84, 80, 75, 70):
        im.save(path, "JPEG", quality=q)
        if os.path.getsize(path) < 1000000: break
    return {"path": path, "bytes": os.path.getsize(path), "jpeg quality": q, "under 1 MB": os.path.getsize(path) < 1000000, "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(), "size": list(im.size), "holds px of P3": bool(withP3 and "P3SHEET" in arg)}
out = {"what": "B7709 7: the sheet for Brandon, the three cells drawn; the copy's cell " + ("cut from my KEPT sheet " + arg["P3SHEET"] + "; the copy NOT opened" if "P3SHEET" in arg else "NOT READ: a trial, a flat grey tile stands in"),
       "cells": {"%d,%d" % k: {"name": v[0], "still": v[1]} for k, v in cells.items()}, "whole sheet, git-ignored": sheet(arg["FULL"], True), "sheet to push": sheet(arg["PUSH"], False)}
print(json.dumps(out["whole sheet, git-ignored"])); print(json.dumps(out["sheet to push"])); json.dump(out, open(fout, "w"), indent=1)
