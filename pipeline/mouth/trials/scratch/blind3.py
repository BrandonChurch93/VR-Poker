# blind3.py stills_dir out.png key.txt bottomY : six cells from the seat at 3x (the laugh's peak, the whole smile mix, the pleased
# smile shut; film and rough), shuffled by the machine's own dice, numbered, no words, each cut above the collar (bottomY).
import sys, random, os
from PIL import Image, ImageDraw, ImageFont
d, out, key = sys.argv[1], sys.argv[2], sys.argv[3]; B = dict(zip(("laugh", "smile", "smilemix"), map(int, sys.argv[4].split(","))))
cells = [(t, f) for t in ('film', 'rough') for f in ('laugh', 'smilemix', 'smile')]
seed = int.from_bytes(os.urandom(8), 'big'); random.seed(seed); random.shuffle(cells)
S = 600
W = Image.new('RGB', (3 * S + 40, 2 * S + 30), (24, 24, 26))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 48)
dr = ImageDraw.Draw(W); lines = [f'seed {seed}']
for i, (t, f) in enumerate(cells):
    im = Image.open(f'{d}/sal_{t}_seat_{f}.png').convert('RGB'); w, h = im.size
    bottom = B[f]; c = im.crop((w // 2 - S // 2, bottom - S, w // 2 + S // 2, bottom))
    x, y = 10 + (i % 3) * (S + 10), 10 + (i // 3) * (S + 10)
    W.paste(c, (x, y)); dr.rectangle((x, y, x + 62, y + 62), fill=(24, 24, 26)); dr.text((x + 16, y + 4), str(i + 1), fill=(240, 240, 240), font=font)
    lines.append(f'cell {i + 1}: {t}, {"the laugh at its peak" if f == "laugh" else "the whole smile mix" if f == "smilemix" else "the pleased smile shut"}')
W.save(out); open(key, 'w').write('\n'.join(lines) + '\n'); print(W.size)
