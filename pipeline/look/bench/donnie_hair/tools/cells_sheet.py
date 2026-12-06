"""A sheet of stills side by side: first row each still whole, shrunk --shrink; second row (if --crop) the same box of each at one px a px. Stills with alpha are laid on grey 150.

  python3 -B cells_sheet.py --cells "label=still.png,label=still.png,..." [--shrink 2] [--crop x0,y0,x1,y1] --title words [--title2 words] --sheet out.jpg"""
import argparse, json, os
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument('--cells', required=True); ap.add_argument('--shrink', type=int, default=2); ap.add_argument('--crop'); ap.add_argument('--title', default=''); ap.add_argument('--title2', default=''); ap.add_argument('--sheet', required=True)
a = ap.parse_args(); cells = []
for c in a.cells.split(','):
    lab, p = c.split('=', 1); i = Image.open(p); bg = Image.new('RGB', i.size, (150, 150, 150)); bg.paste(i, (0, 0), i if i.mode == 'RGBA' else None); cells.append((lab, bg))
rows = [[(f'{lab}, shrunk {a.shrink}', im.resize((im.width // a.shrink, im.height // a.shrink), Image.LANCZOS)) for lab, im in cells]]
if a.crop: b = [int(v) for v in a.crop.split(',')]; rows.append([(f'{lab}, box {a.crop} at one px a px', im.crop(b)) for lab, im in cells])
W = max(sum(c.width + 6 for _, c in r) for r in rows); H = sum(max(c.height for _, c in r) + 18 for r in rows) + 34
sh = Image.new('RGB', (W, H), (30, 30, 30)); d = ImageDraw.Draw(sh); d.text((4, 4), a.title, fill=(255, 230, 0)); d.text((4, 18), a.title2, fill=(255, 230, 0)); y = 34
for r in rows:
    x = 0
    for t, c in r: d.text((x + 4, y + 3), t, fill=(255, 255, 255)); sh.paste(c, (x, y + 18)); x += c.width + 6
    y += max(c.height for _, c in r) + 18
sh.save(a.sheet, quality=90); print(json.dumps({'sheet': os.path.basename(a.sheet), 'size': sh.size}))
