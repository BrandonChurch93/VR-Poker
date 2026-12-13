# B7704 5 (pushed before it is run; trialled once with NO P3SHEET: a flat grey tile stands in): ONE sheet for Brandon. It starts
# no page and opens no copy. Columns: as it stands at rest | X1 at rest | as it stands at the laugh | X1 at the laugh | the copy's
# cell as kept (cut from my kept whole sheet of B7669 at 2434,349 648x552: a jpeg of a jpeg). Rows: film above, rough below.
# Each cell: his whole head from the seat (rows 385 to 683, cols 887 to 1105, 40 px around), twice its drawn size, nearest px.
# A cell with no kept still is NOT DRAWN and says so. Numbers under the names come from b7704_measure.reads.json (the REST's px).
# TWO files: FULL (with the copy's cell; git-ignored, rides the mail) and PUSH (no px of P3: B5986 2, B6164 3, B7649 4).
# usage: python3 -B b7704.sheet.py <measure.json> <out.json> FULL=<jpg> PUSH=<jpg> [P3SHEET=<kept whole sheet>]
import sys, os, json, hashlib
from PIL import Image, ImageDraw, ImageFont
M = json.load(open(sys.argv[1])); fout = sys.argv[2]; arg = dict(a.split("=", 1) for a in sys.argv[3:])
S = "/dev/shm/s1/"
cells = {  # (row, col): (name, still, key in the measure or None)
    (0, 0): ("FILM  AS IT STANDS, at rest (tick 190)", S + "b7308/rest.A.film.night.later.s3.t190.png", None),
    (0, 1): ("FILM  X1, at rest (tick 190)", S + "b7678/X1.X1.film.night.later.s3.t190.png", "X1"),
    (0, 2): ("FILM  AS IT STANDS, at the laugh", None, None),
    (0, 3): ("FILM  X1, at the laugh (tick 3671, line F1.34)", S + "b7704/XL.XL.film.night.later.s3.t3671.png", "XL"),
    (1, 0): ("ROUGH  AS IT STANDS, at rest", None, None),
    (1, 1): ("ROUGH  X1, at rest (tick 190)", S + "b7704/XR.XR.rough.night.later.s3.t190.png", "XR"),
    (1, 2): ("ROUGH  AS IT STANDS, at the laugh", None, None),
    (1, 3): ("ROUGH  X1, at the laugh (tick 3671, line F1.34)", S + "b7704/XRL.XRL.rough.night.later.s3.t3671.png", "XRL"),
}
PAD, Z = 40, 2; r0, r1, c0, c1 = 385 - PAD, 683 + PAD + 1, 887 - PAD, 1105 + PAD + 1
cw, ch = (c1 - c0) * Z, (r1 - r0) * Z; G = 12; TOP = 46; LAB = 44
try: F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15); FB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
except Exception: F = FB = ImageFont.load_default()
def nums(k):
    if k is None: return "patch 0.1353  cheek 0.5597 (466 px clipped)  patch over cheek 0.242"
    o = M["stills"][k]; return "patch %.4f  cheek %.4f  patch over cheek %.3f%s" % (o["PATCH"]["level"], o["CHEEK"]["level"], o["patch over cheek"], "" if k in ("X1",) else "  (the REST's px)")
P3W, P3H = 648, 552
def sheet(path, withP3):
    w = G + 4 * (cw + G) + P3W + G; h = TOP + 2 * (LAB + ch + G) + 64
    im = Image.new("RGB", (w, h), (24, 24, 24)); dr = ImageDraw.Draw(im)
    dr.text((G, 8), "B7704 5: Donnie from the seat, night.later, seed 3. X1 = the reach 5.0 and R1's grade, as MEASURING TEXTS on the served copy: no file changed, nothing chosen. No bar MET.", fill=(255, 255, 255), font=FB)
    for (r, c), (name, still, key) in cells.items():
        x = G + c * (cw + G); y = TOP + r * (LAB + ch + G)
        dr.text((x, y), name, fill=(255, 255, 255), font=FB)
        if still:
            dr.text((x, y + 21), nums(key if still.find("rest.A") < 0 else None), fill=(210, 210, 210), font=F)
            t = Image.open(still).convert("RGB").crop((c0, r0, c1, r1)); im.paste(t.resize((cw, ch), Image.NEAREST), (x, y + LAB))
        else:
            dr.rectangle([x, y + LAB, x + cw - 1, y + LAB + ch - 1], outline=(120, 120, 120))
            for i, s in enumerate(["NOT DRAWN.", "No kept still of the page as it stands", "on this tier at this tick, and a fifth", "launch is not granted (B7704).", "Beside X1 here: UNKNOWN."]):
                dr.text((x + 16, y + LAB + 20 + 22 * i), s, fill=(230, 230, 230), font=F)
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
    dr.text((G, h - 56), "Each cell: his whole head from the seat (rows 385-683, cols 887-1105, 40 px around), twice its drawn size, nearest px, nothing smoothed. Film above, rough below.", fill=(200, 200, 200), font=F)
    dr.text((G, h - 32), "Levels are before tone, on the px that hold PATCH and CHEEK AT REST on film: at the laugh and on rough they are the same px, not surely the same skin. Readings. No bar MET.", fill=(200, 200, 200), font=F)
    for q in (92, 88, 84, 80, 75, 70):
        im.save(path, "JPEG", quality=q)
        if os.path.getsize(path) < 1000000: break
    return {"path": path, "bytes": os.path.getsize(path), "jpeg quality": q, "under 1 MB": os.path.getsize(path) < 1000000, "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(), "size": list(im.size), "holds px of P3": bool(withP3 and "P3SHEET" in arg)}
out = {"what": "B7704 5: the sheet for Brandon; the copy's cell " + ("cut from my KEPT sheet " + arg["P3SHEET"] + "; the copy NOT opened" if "P3SHEET" in arg else "NOT READ: a trial, a flat grey tile stands in"),
       "cells": {"%d,%d" % k: {"name": v[0], "still": v[1]} for k, v in cells.items()}, "whole sheet, git-ignored": sheet(arg["FULL"], True), "sheet to push": sheet(arg["PUSH"], False)}
print(json.dumps(out["whole sheet, git-ignored"])); print(json.dumps(out["sheet to push"])); json.dump(out, open(fout, "w"), indent=1)
