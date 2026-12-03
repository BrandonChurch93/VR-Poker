"""The laugh's candidates by letter beside a copy of F1's laughing panel. A work file (head_builder_ten).
   python3 pipeline/blender/look/trials/laugh_sheet.py <out base> <title> <A=tag/row,B=tag/row,...>   (stills out/work/h10/st/<tag>/<row>_<view>.png)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, title, cells = sys.argv[1], sys.argv[2], [a.split('=') for a in sys.argv[3].split(',')]
crop = (95, 25, 485, 415); cw = 390; lab = 22; top = 30; per = 4
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
nr = (len(cells) + per - 1) // per; views = [('player', "player's eye"), ('front', 'front')]
W = Image.new('RGB', ((per + 1) * cw, top + len(views) * nr * (cw + lab)), 'white'); d = ImageDraw.Draw(W); d.text((6, 5), title, fill='black', font=big)
f = Image.open('out/work/look/ref/F1.png').convert('RGB')
for b, (v, vn) in enumerate(views):
    for i, (L, tr) in enumerate(cells):
        x = (i % per) * cw; y = top + (b * nr + i // per) * (cw + lab); p = 'out/work/h10/st/%s_%s.png' % (tr, v)
        if os.path.exists(p): W.paste(Image.open(p).convert('RGB').crop(crop).resize((cw, cw), Image.LANCZOS), (x, y + lab))
        else: print('MISSING', p)
        d.text((x + 5, y + 2), '%s | %s' % (L, vn), fill='black', font=font)
    for i, (box, nm) in enumerate((((1500, 60, 2100, 660), "a copy of F1: its laughing panel"), ((300, 60, 900, 660), "a copy of F1: its rest panel"))[:nr]):
        y = top + (b * nr + i) * (cw + lab); W.paste(f.crop(box).resize((cw, cw), Image.LANCZOS), (per * cw, y + lab)); d.text((per * cw + 5, y + 2), nm, fill='black', font=font)
W.save(out + '.png'); J = W.resize((1568, int(W.size[1] * 1568 / W.size[0])), Image.LANCZOS) if W.size[0] > 1568 else W
J.save(out + '.jpg', quality=92); print(W.size, J.size)
