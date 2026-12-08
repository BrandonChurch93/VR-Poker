# blind.py stills_dir out.png key.txt : the laugh's peak and the smile from the seat at 3x, film and rough, shuffled, numbered, no words
import sys, random
from PIL import Image, ImageDraw, ImageFont
d, out, key = sys.argv[1:4]
cells = [(t, f) for t in ('film', 'rough') for f in ('laugh', 'smilemix')]
random.seed(20261206_0447); random.shuffle(cells)
S = 760
W = Image.new('RGB', (2 * S + 30, 2 * S + 30), (24, 24, 26))
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 54)
except Exception: font = ImageFont.load_default()
dr = ImageDraw.Draw(W); lines = []
for i, (t, f) in enumerate(cells):
    im = Image.open(f'{d}/sal_{t}_seat_{f}.png').convert('RGB')
    w, h = im.size; c = im.crop((w // 2 - S // 2, h // 2 - S // 2 - 20, w // 2 + S // 2, h // 2 + S // 2 - 20))
    x, y = 10 + (i % 2) * (S + 10), 10 + (i // 2) * (S + 10)
    W.paste(c, (x, y)); dr.rectangle((x, y, x + 70, y + 70), fill=(24, 24, 26)); dr.text((x + 18, y + 4), str(i + 1), fill=(240, 240, 240), font=font)
    lines.append(f'cell {i + 1}: {t}, {f}')
W.save(out); open(key, 'w').write('\n'.join(lines) + '\n'); print(W.size)
