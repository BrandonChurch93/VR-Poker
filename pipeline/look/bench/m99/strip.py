#!/usr/bin/env python3
"""The strip of the casters' tries (M99 point 3, ask 1): a tile a try and a tier, 320 by 120 pixels of the close
still at Sal's place about the brow gap's middle, NOT scaled; two tries a row, rough left of film.
  python3 strip.py OUT TITLE GAP.rough.json GAP.film.json [GAP.rough.json GAP.film.json ...]
main's row and the tries of the light's height come first. Each pair of files is one run of gap.py on the same tries, rough and film. OUT.png and OUT.jpg are written."""
import json, sys, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

def font(px):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        if Path(f).exists():
            return ImageFont.truetype(f, px)
    return ImageFont.load_default()

out, title = sys.argv[1], sys.argv[2]
cells = []
files = sys.argv[3:]
for i in range(0, len(files), 2):
    rough = next(iter(json.loads(Path(files[i]).read_text()).values()))
    film = next(iter(json.loads(Path(files[i + 1]).read_text()).values()))
    for name, r in rough.items():
        cells.append((name, r, film.get(name)))
# The rows named first (main, then the three heights of the light), then the others as they come.
FIRST = ("main", "27", "26", "25")
cells.sort(key=lambda c: FIRST.index(c[0].split("-")[0]) if c[0].split("-")[0] in FIRST else len(FIRST))
TW, TH, GAP, LAB, TOP = 320, 120, 10, 50, 62
CW = TW * 2 + 4
W = GAP * 3 + CW * 2
rows = (len(cells) + 1) // 2
page = Image.new("RGB", (W, TOP + rows * (LAB + TH + GAP)), (20, 20, 20))
d = ImageDraw.Draw(page)
for n, line in enumerate(title.split("|")):
    d.text((GAP, 6 + n * 18), line.strip(), fill=(240, 240, 240), font=font(14))
for i, (name, r, f) in enumerate(cells):
    x = GAP + (i % 2) * (CW + GAP)
    y = TOP + (i // 2) * (LAB + TH + GAP)
    say = f"{name.split('-')[0]}: {r['say']}" if name != "main" else r["say"]
    lines = textwrap.wrap(say, 104)[:2]
    lines += [""] * (2 - len(lines))
    lines.append(f"brow gap, mean luma of 255: rough {r['gap']:.2f}" + (f", film {f['gap']:.2f}" if f else ", film not drawn"))
    for n, line in enumerate(lines):
        d.text((x, y + 2 + n * 15), line, fill=(230, 230, 230), font=font(12))
    for k, s in enumerate((r, f)):
        if not s:
            continue
        rx, ry, rw, rh = s["region"]
        page.paste(Image.open(s["still"]).convert("RGB").crop((rx, ry, rx + rw, ry + rh)), (x + k * (TW + 4), y + LAB))
page.save(out + ".png")
page.save(out + ".jpg", quality=92)
print(page.size, len(cells))
