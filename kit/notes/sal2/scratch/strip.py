# B3600 (2) SCRATCH: two rows (before 2279e46a4 / after b29d3963) of crops round Sal's reaching hand and his glass.
import sys, re
from PIL import Image, ImageDraw, ImageFont
D = '/tmp/k/thirteen/strip'
BOX = tuple(int(v) for v in (sys.argv[1] if len(sys.argv) > 1 else '640,420,960,680').split(','))
cols = ['before'] + [f'age{a}' for a in range(7)]
rows = [('before', '2279e46a4 (as it stood)'), ('after', 'b29d3963 (the three arm lines)')]
def steps(name):
    out = {}
    for line in open(f'{D}/{name}.log'):
        m = re.search(r'age (\d+): hand ([\d. -]+) mm; step ([\d.]+) mm', line)
        if m: out[f'age{m.group(1)}'] = (m.group(3), m.group(2).split()[1])
        m = re.search(r'\(before the naming\): hand ([\d. -]+) mm', line)
        if m: out['before'] = ('-', m.group(1).split()[1])
    return out
w, h = BOX[2] - BOX[0], BOX[3] - BOX[1]
PAD, TOP, LAB = 6, 34, 40
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: font = ImageFont.load_default()
sheet = Image.new('RGB', (PAD + len(cols) * (w + PAD), TOP + len(rows) * (h + LAB + PAD)), (255, 255, 255))
d = ImageDraw.Draw(sheet)
d.text((PAD, 8), 'Sal on film from the seat (the page\'s still "eyes"), night.later seed 1987, clippers named for the take-off on tick 601; each cell the same crop', fill=(0, 0, 0), font=font)
for r, (name, label) in enumerate(rows):
    s = steps(name)
    for c, col in enumerate(cols):
        im = Image.open(f'{D}/{name}/film.{col}.png').convert('RGB').crop(BOX)
        x, y = PAD + c * (w + PAD), TOP + r * (h + LAB + PAD)
        sheet.paste(im, (x, y + LAB))
        st, hy = s.get(col, ('?', '?'))
        head = f'{label}' if c == 0 else ''
        d.text((x, y + 2), (head + ' ' if head else '') + ('tick 600' if col == 'before' else f'age {col[3:]}'), fill=(0, 0, 0), font=font)
        d.text((x, y + 20), f'hand y {hy} mm' + ('' if col == 'before' else f', step {st} mm'), fill=(0, 0, 0), font=font)
sheet.save(f'{D}/strip_b3600_2.png')
print(sheet.size)
