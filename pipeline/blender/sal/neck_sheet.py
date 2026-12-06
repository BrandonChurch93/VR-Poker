"""One sheet, no build and no measure: the neck close of two builds beside the same cuts of P1's COPY.

  python3 pipeline/blender/sal/neck_sheet.py <neck stills of build A> <neck stills of build B> <copy of P1> <out.png> [turns]

The stills are those of `build_body.py --stills --neckStills=<folder> --neckTurn=32,0;0,31` (640 x 440 each): from the
player's eye, the front, his right and his left at rest, and from the eye and the front at each turn. `turns` names the
two turns as the stills' files do (default `y32d0,y0d31`). The copy of P1 is out/work/sal/ref/P1.png, never the
approved file. On the sheet stand letters and codes only: A and B for the two builds, P for P1's copy, 1 to 8 for the
view. It writes <out>.png, <out>.jpg (at most 1568 px wide) and <out>.key.txt, the key, apart from the picture. Which
build is A and which is B is not on the picture and not in a file's name: the caller writes it in the key's last lines.
It judges nothing."""
import sys
from PIL import Image, ImageDraw, ImageFont

a_dir, b_dir, p1, out = sys.argv[1:5]
turns = (sys.argv[5] if len(sys.argv) > 5 else 'y32d0,y0d31').split(',')
W, H, G = 640, 440, 8
views = [('eye', None), ('front', None), ('right', None), ('left', None)] + [(v, t) for t in turns for v in ('eye', 'front')]
P1_CUTS = [('P1', (330, 330, 700, 584)), ('P2', (1077, 335, 1477, 610)), ('P3', (1769, 335, 2154, 600))]
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except Exception:
    font = ImageFont.load_default()


def cell(im, code):
    im = im.convert('RGB').resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 70, 42], fill=(255, 255, 255))
    d.text((8, 4), code, fill=(0, 0, 0), font=font)
    return im


sheet = Image.new('RGB', (4 * W + 3 * G, 5 * H + 4 * G), (255, 255, 255))
src = Image.open(p1)
for r, (letter, d_, cols) in enumerate((('A', a_dir, views[:4]), ('B', b_dir, views[:4]), ('P', None, None), ('A', a_dir, views[4:]), ('B', b_dir, views[4:]))):
    if d_ is None:
        for c, (code, box) in enumerate(P1_CUTS):
            sheet.paste(cell(src.crop(box), code), (c * (W + G), r * (H + G)))
        continue
    for c, (v, t) in enumerate(cols):
        n = views.index((v, t)) + 1
        f = f'{d_}/neck.{v}.png' if t is None else f'{d_}/neck.{v}.{t}.png'
        sheet.paste(cell(Image.open(f), f'{letter}{n}'), (c * (W + G), r * (H + G)))
base = out[:-4] if out.endswith('.png') else out
sheet.save(base + '.png')
j = sheet.copy()
j.thumbnail((1568, 100000), Image.LANCZOS)
j.save(base + '.jpg', quality=88)
open(base + '.key.txt', 'w').write(
    'THE KEY of ' + base.split('/')[-1] + '.png (kept apart from the picture)\n'
    'A, B   two builds of the body (which is which: the last lines of this file)\n'
    'P      the copy of P1 (out/work/sal/ref/P1.png): P1 its front view, P2 its side view, P3 its back view, cut at the neck\n'
    '1 from the player\'s eye   2 from the front   3 from his right   4 from his left   (the head at rest, the home pose)\n'
    f'5 from the eye, 6 from the front: the head turned live {turns[0]} (y yaw in degrees, to his left; d chin down in degrees)\n'
    f'7 from the eye, 8 from the front: the head turned live {turns[1]}\n'
    'Rows of the sheet, top to bottom: A1-A4, B1-B4, P1-P3, A5-A8, B5-B8.\n')
print(base + '.png', sheet.size)
