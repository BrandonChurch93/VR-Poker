"""A sheet by letter: rows of faces, the player's eye above and the front below, copies of F1's panels beside. A work file (head_builder_ten).
   python3 pipeline/blender/look/trials/sheet.py <out base> <title> <letters: A=tag,B=tag,...> <rows: R=label;X=label;...> [crop x0,y0,x1,y1]"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, title, letters, rows = sys.argv[1], sys.argv[2], [a.split('=') for a in sys.argv[3].split(',')], [a.split('=', 1) for a in sys.argv[4].split(';')]
crop = tuple(int(v) for v in sys.argv[5].split(',')) if len(sys.argv) > 5 else (95, 25, 485, 415)
cw = 390; lab = 22; top = 30
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception: font = big = ImageFont.load_default()
views = [('player', "the player's eye (8 degrees above)"), ('front', 'the front')]
W = Image.new('RGB', ((len(letters) + 1) * cw, top + len(views) * len(rows) * (cw + lab)), 'white'); d = ImageDraw.Draw(W)
d.text((6, 5), title, fill='black', font=big)
y = top
for v, vn in views:
    for r, rn in rows:
        for k, (L, t) in enumerate(letters):
            p = 'out/work/h10/st/%s/%s_%s.png' % (t, r, v)
            if os.path.exists(p): W.paste(Image.open(p).convert('RGB').crop(crop).resize((cw, cw), Image.LANCZOS), (k * cw, y + lab))
            else: print('MISSING', p)
            d.text((k * cw + 5, y + 2), '%s | %s | %s' % (L, rn, v if v == 'front' else "player's eye"), fill='black', font=font)
        y += cw + lab
f = Image.open('out/work/look/ref/F1.png').convert('RGB'); x = len(letters) * cw
for i, (box, nm) in enumerate((((1500, 60, 2100, 660), "a copy of F1: its laughing panel"), ((300, 60, 900, 660), "a copy of F1: its rest panel"))):
    yy = top + i * (cw + lab); W.paste(f.crop(box).resize((cw, cw), Image.LANCZOS), (x, yy + lab)); d.text((x + 5, yy + 2), nm, fill='black', font=font)
    yy = top + (len(rows) + i) * (cw + lab); W.paste(f.crop(box).resize((cw, cw), Image.LANCZOS), (x, yy + lab)); d.text((x + 5, yy + 2), nm, fill='black', font=font)
W.save(out + '.png')
s = 1568 / W.size[0]; J = W.resize((1568, int(W.size[1] * s)), Image.LANCZOS) if W.size[0] > 1568 else W
J.save(out + '.jpg', quality=90); print(W.size, J.size, os.path.getsize(out + '.jpg'))
