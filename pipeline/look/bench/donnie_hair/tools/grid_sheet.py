"""A sheet of stills in rows and columns, each still whole and shrunk (or one box of each at one px a px), with a label over every cell.
With --lot SEED the cells of every row are laid in an order drawn by lot and named A, B, C ...; the key (which letter is which, row by row) goes to --key and
is NOT written on the sheet. A cell whose label begins with ! is MARKED: it stands first in its row under its own name and is not in the lot. Stills with alpha are laid on grey 150.

  python3 -B grid_sheet.py --rows "row label:label=still.png|label=still.png;row label:..." [--shrink 2] [--crop x0,y0,x1,y1] (or a row's own box: "row label@x0,y0,x1,y1:...") (or that box enlarged, each px repeated N by N: "row label@x0,y0,x1,y1@N:...") [--lot 7 --key key.json]
        --title words [--title2 words] --sheet out.jpg"""
import argparse, json, os, random, hashlib
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument('--rows', required=True); ap.add_argument('--shrink', type=int, default=2); ap.add_argument('--crop'); ap.add_argument('--lot', type=int); ap.add_argument('--key'); ap.add_argument('--title', default=''); ap.add_argument('--title2', default=''); ap.add_argument('--sheet', required=True); ap.add_argument('--quality', type=int, default=88)
a = ap.parse_args(); rng = random.Random(a.lot) if a.lot is not None else None; rows = []; key = {}
def still(p, crop):
    i = Image.open(p); bg = Image.new('RGB', i.size, (150, 150, 150)); bg.paste(i, (0, 0), i if i.mode == 'RGBA' else None)
    if crop: return bg.crop([int(v) for v in crop.split(',')])
    return bg.resize((bg.width // a.shrink, bg.height // a.shrink), Image.LANCZOS) if a.shrink > 1 else bg
for r in a.rows.split(';'):
    lab, rest = r.split(':', 1); cells = [c.split('=', 1) for c in rest.split('|')]; crop = a.crop
    big = 1
    if lab.count('@') == 2: lab, crop, big = lab.split('@'); big = int(big)                                     # a row's own box ENLARGED: "label@x0,y0,x1,y1@4:..." (each px repeated 4 by 4, nothing smoothed)
    elif '@' in lab: lab, crop = lab.split('@')                                                                 # a row's own box: "label@x0,y0,x1,y1:..."
    if rng is not None:
        named = [(c[0][1:], c[1]) for c in cells if c[0].startswith('!')]; cells = [c for c in cells if not c[0].startswith('!')]   # a cell whose label begins with ! is MARKED: it stands first under its own name and is not in the lot
        rng.shuffle(cells); key[lab] = {chr(65 + i): {'what': c[0], 'still': os.path.basename(c[1]), 'sha256': hashlib.sha256(open(c[1], 'rb').read()).hexdigest()} for i, c in enumerate(cells)}; cells = named + [(chr(65 + i), c[1]) for i, c in enumerate(cells)]
    rows.append((lab, [(l, (lambda i: i.resize((i.width * big, i.height * big), Image.NEAREST) if big > 1 else i)(still(p, crop))) for l, p in cells]))
W = max(sum(c.width + 6 for _, c in cs) for _, cs in rows); H = sum(max(c.height for _, c in cs) + 18 for _, cs in rows) + 34
sh = Image.new('RGB', (W, H), (30, 30, 30)); d = ImageDraw.Draw(sh); d.text((4, 4), a.title, fill=(255, 230, 0)); d.text((4, 18), a.title2, fill=(255, 230, 0)); y = 34
for lab, cs in rows:
    x = 0
    for t, c in cs: d.text((x + 4, y + 3), f'{lab}: {t}', fill=(255, 255, 255)); sh.paste(c, (x, y + 18)); x += c.width + 6
    y += max(c.height for _, c in cs) + 18
sh.save(a.sheet, quality=a.quality); out = {'sheet': os.path.basename(a.sheet), 'size': sh.size, 'bytes': os.path.getsize(a.sheet)}
if rng is not None and a.key: json.dump({'tool': 'pipeline/look/bench/donnie_hair/tools/grid_sheet.py', 'sheet': os.path.basename(a.sheet), 'sheetSha256': hashlib.sha256(open(a.sheet, 'rb').read()).hexdigest(), 'lot': a.lot, 'key': key}, open(a.key, 'w'), indent=1)
print(json.dumps(out))
