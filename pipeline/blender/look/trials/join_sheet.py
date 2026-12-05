"""One head, some faces, at full size beside copies of F1's two panels. A work file (head_builder_ten).
   python3 pipeline/blender/look/trials/join_sheet.py <out base> <title> <tag> <R=label;X=label;...>
   Stills: out/work/h10/st/<tag>/<row>_<view>.png made with --size=860; the head's box (146,38)-(746,638) is cut out, 600 px, not made
   smaller or larger. F1: out/work/look/ref/F1.png, a COPY; its panels are 600 px too."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, tag, rows = sys.argv[1], sys.argv[2], sys.argv[3], [a.split('=', 1) for a in sys.argv[4].split(';')]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17); big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
s, lab, top, fw = 600, 24, 34, 600
views = [('player', "player's eye"), ('front', 'front')]
W = Image.new('RGB', (len(rows) * s + fw, top + 2 * (max(s, fw) + lab)), 'white'); d = ImageDraw.Draw(W)
d.text((6, 6), title, fill='black', font=big)
f = Image.open('out/work/look/ref/F1.png').convert('RGB')
for b, (v, vn) in enumerate(views):
    y = top + b * (max(s, fw) + lab)
    for k, (r, rn) in enumerate(rows):
        W.paste(Image.open('out/work/h10/st/%s/%s_%s.png' % (tag, r, v)).convert('RGB').crop((146, 38, 746, 638)), (k * s, y + lab)); d.text((k * s + 5, y + 2), '%s | %s' % (rn, vn), fill='black', font=font)
    pb, nm = (((300, 60, 900, 660), "a copy of F1: its rest panel"), ((1500, 60, 2100, 660), "a copy of F1: its laughing panel"))[b]
    W.paste(f.crop(pb), (len(rows) * s, y + lab)); d.text((len(rows) * s + 5, y + 2), nm, fill='black', font=font)
W.save(out + '.png'); J = W.resize((1568, int(W.size[1] * 1568 / W.size[0])), Image.LANCZOS); J.save(out + '.jpg', quality=88); print(W.size, J.size)
