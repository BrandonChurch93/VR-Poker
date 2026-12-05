"""Two heads, some faces, at full size beside copies of F1's two panels; and the eyes of the same stills as a second file.
   A work file (head_builder_eleven).
   python3 pipeline/blender/look/trials/pair_sheet.py <out base> <stills folder> <tag=label,tag=label> <R=label;X=label;...> [<one line under the sheet>]
   The line under the sheet is for what the stills are (the line about the eyes when they were made with --lamp-in-eyes=0), not for a title.
   Stills: <stills folder>/<tag>/<row>_<view>.png made with --views=player,front --height=0.40 --size=860. The head's box
   (146,38)-(746,638) is cut out, 600 px, not made smaller or larger. F1: out/work/look/ref/F1.png, a COPY; its panels are 600 px.
   Writes <out base>.png and .jpg (the faces) and <out base>.eyes.png and .jpg (the eyes: the still's box (191,154)-(621,353) as it is,
   F1's box (120,215)-(480,382) of its panel made 430 px wide, 1.19 times, so the eyes stand at one size)."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, st = sys.argv[1], sys.argv[2]
heads = [a.split('=', 1) for a in sys.argv[3].split(',')]; rows = [a.split('=', 1) for a in sys.argv[4].split(';')]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
views = [('player', "player's eye"), ('front', 'front')]
f = Image.open('out/work/look/ref/F1.png').convert('RGB')
panels = (
    ((300, 60, 900, 660), 'a copy of F1: its rest panel'),
    ((1500, 60, 2100, 660), 'a copy of F1: its laughing panel'),
    ((300, 956, 900, 1556), 'a copy of F1: its scowl panel'),
)
def panel_for(r):
    if r == 'S':
        return 2
    if r in ('X', 'C', 'W', 'L', 'LP'):
        return 1
    return 0
def save(W, base):
    W.save(base + '.png'); J = W.resize((1568, int(W.size[1] * 1568 / W.size[0])), Image.LANCZOS) if W.size[0] > 1568 else W
    J.save(base + '.jpg', quality=90); print(base, W.size, J.size)
s, lab = 600, 24
foot = sys.argv[5] if len(sys.argv) > 5 else ''
# Each row is one expression: [heads at player's eye] | [matching F1 panel] | [heads at front]
cols = len(heads) * 2 + 1
W = Image.new('RGB', (cols * s, len(rows) * (s + lab) + (lab + 4 if foot else 0)), 'white'); d = ImageDraw.Draw(W)
if foot:
    d.text((5, len(rows) * (s + lab) + 3), foot, fill='black', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14))
for i, (r, rn) in enumerate(rows):
    y = i * (s + lab)
    pj = panel_for(r)
    for h, (tag, hn) in enumerate(heads):
        W.paste(Image.open('%s/%s/%s_player.png' % (st, tag, r)).convert('RGB').crop((146, 38, 746, 638)), (h * s, y + lab))
        d.text((h * s + 5, y + 2), "%s | %s | player's eye" % (hn, rn), fill='black', font=font)
    W.paste(f.crop(panels[pj][0]), (len(heads) * s, y + lab))
    d.text((len(heads) * s + 5, y + 2), panels[pj][1], fill='black', font=font)
    for h, (tag, hn) in enumerate(heads):
        c = len(heads) + 1 + h
        W.paste(Image.open('%s/%s/%s_front.png' % (st, tag, r)).convert('RGB').crop((146, 38, 746, 638)), (c * s, y + lab))
        d.text((c * s + 5, y + 2), '%s | %s | front' % (hn, rn), fill='black', font=font)
save(W, out)
ew, eh, lab = 430, 199, 22; font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
E = Image.new('RGB', ((len(heads) + 1) * ew, len(views) * len(rows) * (eh + lab) + (lab + 18 if foot else 0)), 'white'); d = ImageDraw.Draw(E); y = 0
if foot:      # two lines: the eyes' file is narrower than the faces'
    cut = foot.find('; ', len(foot) // 2 - 30) + 1
    d.text((5, len(views) * len(rows) * (eh + lab) + 2), foot[:cut], fill='black', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12))
    d.text((5, len(views) * len(rows) * (eh + lab) + 19), foot[cut:].strip(), fill='black', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12))
fe = [f.crop(pb).crop((120, 215, 480, 382)).resize((ew, eh), Image.LANCZOS) for pb, _ in panels]
for v, vn in views:
    for i, (r, rn) in enumerate(rows):
        for h, (tag, hn) in enumerate(heads):
            E.paste(Image.open('%s/%s/%s_%s.png' % (st, tag, r, v)).convert('RGB').crop((191, 154, 621, 353)), (h * ew, y + lab))
            d.text((h * ew + 5, y + 2), '%s | %s | %s' % (hn, rn, vn), fill='black', font=font)
        j = panel_for(r)
        E.paste(fe[j], (len(heads) * ew, y + lab)); d.text((len(heads) * ew + 5, y + 2), panels[j][1] + ', the eyes', fill='black', font=font)
        y += eh + lab
save(E, out + '.eyes')
