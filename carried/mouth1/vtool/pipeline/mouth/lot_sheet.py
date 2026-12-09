# lot_sheet.py <dir as built> <dir with the piece> <out.jpg> <key.json> : eight cells by lot (film, rough x two ticks x as built, with the
# piece), the game's stills from the seat cut above the collar; each cell carries its number only; the key says which is which, and the ticks read back.
# MAN=vince picks the man (default sal); a man's two ticks and his boxes above his collar are in BOXES.
import sys, json, os, random
from PIL import Image, ImageDraw, ImageFont
FONT = ImageFont.load_default(size=34)
a, b, out, keyf = sys.argv[1:5]
BOXES = {'sal': {18: (355, 262, 735, 676), 70: (365, 320, 745, 734)},      # a tick each: the head stands lower at 70; both cut above the collar
         'vince': {80: (330, 250, 730, 686), 92: (330, 250, 730, 686)}}   # C6.21: his collar's top stands at y 696 to 700
man = os.environ.get('MAN', 'sal'); box = BOXES[man]; CW, CH = 780, 850; K = sorted(box)
cells = [(d, w, t, k) for d, w in ((a, 'as built'), (b, 'with the piece')) for t in ('film', 'rough') for k in K]
rng = random.Random(int.from_bytes(os.urandom(8), 'big')); rng.shuffle(cells)
ticks = {}
for d in (a, b):
    for l in open(f'{d}/ticks.jsonl'):
        r = json.loads(l); ticks[os.path.abspath(r['cell'])] = r
S = Image.new('RGB', (CW * 2, CH * 4)); key = []
for i, (d, w, t, k) in enumerate(cells):
    p = os.path.abspath(f'{d}/{man}_{t}_seat_laugh_t{k}.png'); r = ticks[p]; assert r['readBackTick'] == r['askedTick'] == k, r
    im = Image.open(p).convert('RGB').crop(box[k]).resize((CW, CH), Image.LANCZOS)
    dr = ImageDraw.Draw(im); dr.rectangle((0, 0, 50, 48), fill=(0, 0, 0)); dr.text((14, 4), str(i + 1), fill=(255, 255, 255), font=FONT)
    S.paste(im, ((i % 2) * CW, (i // 2) * CH)); key.append({'cell': i + 1, 'what': w, 'tier': t, 'tick': k, 'readBackTick': r['readBackTick'], 'still': p})
S.save(out, quality=92); json.dump(key, open(keyf, 'w'), indent=1); print(out, S.size, os.path.getsize(out)); print(json.dumps(key))
