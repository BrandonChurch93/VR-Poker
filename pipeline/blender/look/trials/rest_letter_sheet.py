"""One sheet by letter of the rest face's eyes and cheeks, at full size, beside a copy of F1's rest panel. No title line.
   A work file (head_builder_eleven).
   python3 pipeline/blender/look/trials/rest_letter_sheet.py <out base> <stills folder> <A=tag,B=tag,...> [row] [<one line under the sheet>]
   Stills: <stills folder>/<tag>/<row>_<view>.png made with --views=player,front --height=0.40 --size=860 (row R unless named).
   Each cell is the still's box (106,110)-(706,420), 600 x 310 px, not made smaller or larger: the brows down to the nose's tip.
   F1: out/work/look/ref/F1.png, a COPY; of its rest panel (300,60)-(900,660) the box (49,178)-(551,438), made 600 px wide
   (1.19 times), so the eyes stand at one size and one place. The JPEG is the PNG at 1568 px wide.
   The line under the sheet says what the stills are (the line about the eyes with --lamp-in-eyes=0); it is not a title."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, st = sys.argv[1], sys.argv[2]; letters = [a.split('=') for a in sys.argv[3].split(',')]; row = sys.argv[4] if len(sys.argv) > 4 else 'R'
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
w, h, lab = 600, 310, 24
foot = sys.argv[5] if len(sys.argv) > 5 else ''
f = Image.open('out/work/look/ref/F1.png').convert('RGB').crop((300, 60, 900, 660)).crop((49, 178, 551, 438)).resize((w, h), Image.LANCZOS)
W = Image.new('RGB', (3 * w, len(letters) * (h + lab) + (lab + 4 if foot else 0)), 'white'); d = ImageDraw.Draw(W)
if foot:
    d.text((5, len(letters) * (h + lab) + 3), foot, fill='black', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15))
for i, (L, tag) in enumerate(letters):
    y = i * (h + lab)
    for j, (v, vn) in enumerate((('player', "player's eye"), ('front', 'front'))):
        W.paste(Image.open('%s/%s/%s_%s.png' % (st, tag, row, v)).convert('RGB').crop((106, 110, 706, 420)), (j * w, y + lab))
        d.text((j * w + 5, y + 2), '%s | %s' % (L, vn), fill='black', font=font)
    W.paste(f, (2 * w, y + lab)); d.text((2 * w + 5, y + 2), "a copy of F1's rest panel", fill='black', font=font)
W.save(out + '.png'); J = W.resize((1568, int(W.size[1] * 1568 / W.size[0])), Image.LANCZOS); J.save(out + '.jpg', quality=90); print(W.size, J.size)
