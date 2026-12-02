#!/usr/bin/env python3
"""A man's four faces beside a COPY of his sheet of faces (kit/14-FACES.md, section 10; Review stop 1).

  python3 pipeline/faces/four_faces.py --stills <head folder>/stills --sheet <a COPY of F1 under out/work/>
          [--tier film|rough] [--to out/work/faces/review1] [--says "head of <commit>"]

Left: the copy of the sheet (its four panels, left to right, top row then bottom row). Right: the head's own
four stills `preset_1..4.png`, laid the same way and named by `faces.expressions.order`. The stills are the
head builder's (pipeline/blender/look draws them when it builds the head); this tool only lays them out.
It refuses a sheet that lies under references/approved/: copy it to out/work/ first (AGENTS.md).
Nobody judged the picture. It says what is in it, never how it looks.
"""
import argparse, json, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
p = argparse.ArgumentParser()
p.add_argument("--stills", required=True); p.add_argument("--sheet", required=True); p.add_argument("--tier", default="film")
p.add_argument("--to", default="out/work/faces/review1"); p.add_argument("--says", default=""); p.add_argument("--man", default="Sal")
a = p.parse_args()
if "references/approved" in os.path.abspath(a.sheet).replace("\\", "/"):
    sys.exit("four_faces: the sheet is under references/approved/. Copy it to out/work/ first and give the copy.")
names = json.load(open(os.path.join(ROOT, "config/showcase.json")))["faces"]["expressions"]["order"]
font = next((ImageFont.truetype(f, 26) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/lato/Lato-Medium.ttf"] if os.path.exists(f)), ImageFont.load_default())
pre = "" if a.tier == "film" else "rough_"
faces = [Image.open(os.path.join(a.stills, f"{pre}preset_{i}.png")).convert("RGB") for i in (1, 2, 3, 4)]
w, h = faces[0].size
sheet = Image.open(a.sheet).convert("RGB").resize((2 * w, 2 * h), Image.LANCZOS)
top = 44
im = Image.new("RGB", (4 * w + 12, 2 * h + top), "white")
d = ImageDraw.Draw(im)
d.text((8, 6), f"a copy of {a.man}'s sheet of faces", fill="black", font=font)
d.text((2 * w + 20, 6), f"the head's four presets, {a.tier} head{', ' + a.says if a.says else ''}", fill="black", font=font)
im.paste(sheet, (0, top))
for i, f in enumerate(faces):
    x, y = 2 * w + 12 + (i % 2) * w, top + (i // 2) * h
    im.paste(f, (x, y))
    d.rectangle([x, y, x + 14 + int(d.textlength(names[i], font=font)), y + 36], fill="white")
    d.text((x + 6, y + 3), names[i], fill="black", font=font)
os.makedirs(os.path.join(ROOT, a.to), exist_ok=True)
out = os.path.join(ROOT, a.to, f"{a.man.lower()}-four-faces.{a.tier}.{im.width}x{im.height}.png")
im.save(out)
small = im.copy(); small.thumbnail((1568, 1568), Image.LANCZOS)
out2 = os.path.join(ROOT, a.to, f"{a.man.lower()}-four-faces.{a.tier}.{small.width}x{small.height}.jpg")
small.save(out2, quality=90)
json.dump({"note": "MEASURED by pipeline/faces/four_faces.py: what is in the picture. Nobody judged it.", "man": a.man, "tier": a.tier, "head": a.says, "sheetCopy": os.path.relpath(os.path.abspath(a.sheet), ROOT),
           "order": names, "files": [os.path.relpath(out, ROOT), os.path.relpath(out2, ROOT)], "size": list(im.size), "stillSize": [w, h]}, open(os.path.join(ROOT, a.to, f"{a.man.lower()}-four-faces.{a.tier}.json"), "w"), indent=1)
print("four_faces:", os.path.relpath(out, ROOT), im.size, "and", os.path.relpath(out2, ROOT), small.size)
