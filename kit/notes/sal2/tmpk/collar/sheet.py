# The by-lot sheet: aa358037 and the trial at his cards, both tiers, close (3x crop x200-440,y340-480 of the 640x480 cell) and from the seat (3x crop x200-440,y170-310).
# No text in the picture; the key (which side is which, per row) goes to a file.
import os, json, numpy as np
from PIL import Image
A, T = '/tmp/k/collar/o1/aa', '/tmp/k/collar/o_t14/t14'
rows = [('film', 'close'), ('film', 'seat'), ('rough', 'close'), ('rough', 'seat')]
def cell(d, tier, view):
    im = Image.open(f'{d}/{tier}.cards.{view}.png').convert('RGB')
    return im.crop((200, 340, 440, 480)).resize((720, 420), Image.NEAREST) if view == 'close' else im.crop((200, 170, 440, 310)).resize((720, 420), Image.NEAREST)
gap = 12
H = 420 * len(rows) + gap * (len(rows) + 1)
sheet = Image.new('RGB', (720 * 2 + gap * 3, H), (40, 40, 40))
key = []; y = gap
for i, (tier, view) in enumerate(rows):
    left_is_trial = os.urandom(1)[0] & 1 == 1
    l, r = (T, A) if left_is_trial else (A, T)
    a, b = cell(l, tier, view), cell(r, tier, view)
    sheet.paste(a, (gap, y)); sheet.paste(b, (gap * 2 + 720, y))
    key.append({'row': i + 1, 'tier': tier, 'view': view, 'left': 'trial' if left_is_trial else 'aa358037', 'right': 'aa358037' if left_is_trial else 'trial'})
    y += a.size[1] + gap
sheet.save('/tmp/k/collar/bylot_sheet.png')
json.dump(key, open('/tmp/k/collar/bylot_key.json', 'w'), indent=1)
print(sheet.size, key)
# rest: the trial's cells against aa358037's, px that differ
for tier in ('film', 'rough'):
    for view in ('close', 'seat'):
        x = np.asarray(Image.open(f'{A}/{tier}.rest.{view}.png').convert('RGB'), dtype=int); z = np.asarray(Image.open(f'{T}/{tier}.rest.{view}.png').convert('RGB'), dtype=int)
        print('rest', tier, view, 'px that differ:', int((np.abs(x - z).sum(-1) > 0).sum()), 'of', x.shape[0] * x.shape[1])
