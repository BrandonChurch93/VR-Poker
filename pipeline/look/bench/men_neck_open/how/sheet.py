#!/usr/bin/env python3
"""sheet.py: eight cells by lot for B1731 (4). usage: sheet.py OUT.jpg KEY.json x0,y0,x1,y1 [seedfile]
Cells: the four poses, before and after, each a crop of the page's own still; a number above each cell on a grey
strip outside the picture; nothing drawn on a picture. The lot is drawn once with the system's random source and kept."""
import sys, json, os, random
from PIL import Image, ImageDraw, ImageFont
out, keyf, crop = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')]
POSES = ['widestSpeech', 'you', 'sal', 'you+widestSpeech']
D = '/tmp/gen/neck/cc'
cells = [(p, w, f'{D}/film.{w}.seat/donnie-head.film{".trial-body" if w == "before" else ""}.{p}.png') for p in POSES for w in ('before', 'after')]
lotf = sys.argv[4] if len(sys.argv) > 4 else f'{D}/lot.json'
if os.path.exists(lotf): order = json.load(open(lotf))
else:
    order = list(range(8)); random.SystemRandom().shuffle(order); json.dump(order, open(lotf, 'w'))
cw, ch = crop[2] - crop[0], crop[3] - crop[1]; pad = 34
sheet = Image.new('RGB', (4 * cw, 2 * (ch + pad)), (96, 96, 96)); dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
except Exception: font = ImageFont.load_default()
key = []
for n, k in enumerate(order):
    p, w, f = cells[k]; im = Image.open(f).convert('RGB').crop(crop)
    x, y = (n % 4) * cw, (n // 4) * (ch + pad)
    dr.text((x + 10, y + 3), str(n + 1), fill=(255, 255, 255), font=font)
    sheet.paste(im, (x, y + pad)); key.append(dict(cell=n + 1, pose=p, body=w, still=os.path.basename(f)))
sheet.save(out, quality=90)
json.dump(key, open(keyf, 'w'), indent=1)
print(sheet.size, os.path.getsize(out))
