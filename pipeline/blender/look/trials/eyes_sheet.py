"""The eyes' strip of a sheet by letter: the same stills as sheet.py, cut to the eyes and brows. A work file (head_builder_ten).
   python3 pipeline/blender/look/trials/eyes_sheet.py <out base> <title> <A=tag,...> <R=label;...>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, title, letters, rows = sys.argv[1], sys.argv[2], [a.split('=') for a in sys.argv[3].split(',')], [a.split('=', 1) for a in sys.argv[4].split(';')]
bot = int(sys.argv[5]) if len(sys.argv) > 5 else 230
box = (150, 100, 430, bot); cw = 390; ch = int(round(390 * (bot - 100) / 280)); lab = 22; top = 30
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
views = [('player', "player's eye"), ('front', 'front')]
W = Image.new('RGB', ((len(letters) + 1) * cw, top + len(views) * len(rows) * (ch + lab)), 'white'); d = ImageDraw.Draw(W)
d.text((6, 5), title, fill='black', font=big); y = top
for v, vn in views:
    for r, rn in rows:
        for k, (L, t) in enumerate(letters):
            p = 'out/work/h10/st/%s/%s_%s.png' % (t, r, v)
            if os.path.exists(p): W.paste(Image.open(p).convert('RGB').crop(box).resize((cw, ch), Image.LANCZOS), (k * cw, y + lab))
            else: print('MISSING', p)
            d.text((k * cw + 5, y + 2), '%s | %s | %s' % (L, rn, vn), fill='black', font=font)
        y += ch + lab
f = Image.open('out/work/look/ref/F1.png').convert('RGB'); x = len(letters) * cw
for i, (pb, nm) in enumerate((((300, 60, 900, 660), "a copy of F1: its rest panel, the eyes"), ((1500, 60, 2100, 660), "a copy of F1: its laughing panel, the eyes"))):
    e = f.crop(pb).crop((120, 215, 480, 215 + int(round(360 * (bot - 100) / 280)))).resize((cw, ch), Image.LANCZOS)
    for b in range(len(views)):
        yy = top + (b * len(rows) + i) * (ch + lab); W.paste(e, (x, yy + lab)); d.text((x + 5, yy + 2), nm, fill='black', font=font)
W.save(out + '.png'); J = W.resize((1568, int(W.size[1] * 1568 / W.size[0])), Image.LANCZOS) if W.size[0] > 1568 else W
J.save(out + '.jpg', quality=92); print(W.size, J.size)
