"""One ear at 6x from the side, the head at rest and at the game's two turns (B1299 (2)(ii) and (iii)): Brandon's file | the built head | the head with the piece.
    python3 -B ear_turn_sheet.py <folder of <tag>.<ear>.<view>.png stills of seat_man.sh with EARVIEWS> <earL|earR> <out.jpg> <heading> <view:label,view:label,...> [tags his,film.today,film.piece] [column labels, | between]
A still that is missing is drawn as a grey cell with the word MISSING: no stand-in."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
S, ear, out, head = sys.argv[1:5]; views = [v.split(':', 1) for v in sys.argv[5].split(',')]; tags = (sys.argv[6] if len(sys.argv) > 6 else 'his,film.today,film.piece').split(',')
labs = (sys.argv[7] if len(sys.argv) > 7 else "Brandon's file (Tripo)|built head|head with the piece").split('|')
h = 560; w = 520; pad = 8; top = 70; lab = 30
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 21)
except Exception: F = FB = ImageFont.load_default()
W = pad + len(tags) * (w + pad); H = top + len(views) * (h + lab + pad) + pad; im = Image.new('RGB', (W, H), (255, 255, 255)); dr = ImageDraw.Draw(im)
for i, line in enumerate(head.split('\\n')[:2]): dr.text((pad, 8 + 28 * i), line, fill=(0, 0, 0), font=FB if i == 0 else F)
for r, (v, vl) in enumerate(views):
    y = top + r * (h + lab + pad)
    for c, (t, tl) in enumerate(zip(tags, labs)):
        x = pad + c * (w + pad); f = os.path.join(S, '%s.%s.%s.png' % (t, ear, v)); dr.text((x, y + 4), '%s: %s' % (tl, vl), fill=(0, 0, 0), font=F)
        if os.path.exists(f):
            a = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', a.size, (0, 0, 0, 255)); a = Image.alpha_composite(bg, a).convert('RGB'); k = min(w / a.size[0], h / a.size[1]); a = a.resize((int(a.size[0] * k), int(a.size[1] * k)), Image.LANCZOS)
            cell = Image.new('RGB', (w, h), (0, 0, 0)); cell.paste(a, ((w - a.size[0]) // 2, (h - a.size[1]) // 2)); im.paste(cell, (x, y + lab))
        else:
            dr.rectangle([x, y + lab, x + w, y + lab + h], fill=(128, 128, 128)); dr.text((x + 20, y + lab + 20), 'MISSING', fill=(255, 255, 255), font=FB)
im.save(out, quality=90); print(out, im.size)
