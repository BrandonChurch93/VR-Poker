# B3657 (2) SCRATCH: the trace's picture. Two rows (rough, film), the row's camera at tick 124, the same crop of each
# draw 3 times its size (nearest px), the readers' places boxed and numbered.
import json
from PIL import Image, ImageDraw, ImageFont
OX, OY = 330, 60
CROP = (230, 100, 370, 320)  # in the sheet's cell px
Z = 3
COLS = [('stands', 'out', 'as drawn (all lights)'), ('id', 'out7', 'each mesh a flat colour'), ('paint', 'out', 'paint with no light'), ('normal', 'out7', 'normals to the eye'), ('light0', 'out', 'man-top-sal alone'), ('light1', 'out', 'man-fill-sal alone'), ('id.nocloth', 'out7', 'flat colour, shirt and body left out')]
PL = {'rough': [(1, (270, 311, 194, 233)), (2, (275, 318, 226, 252)), (4, (277, 292, 247, 290))], 'film': [(3, (321, 344, 128, 139)), (4, (277, 302, 246, 299))]}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
cw, ch = (CROP[2] - CROP[0]) * Z, (CROP[3] - CROP[1]) * Z
PAD, TOP, LAB = 10, 78, 24
W = PAD + len(COLS) * (cw + PAD); H = TOP + 2 * (ch + LAB + PAD) + 70
sheet = Image.new('RGB', (W, H), (255, 255, 255)); d = ImageDraw.Draw(sheet)
d.text((PAD, 8), 'Sal as he stands at tick 124 of the collar row\'s take, the row\'s camera, tree 8bca9306 (agent/whole-game-upper); cell px x 230-370, y 100-320 of the readers\' sheet, 3 times', fill=(0, 0, 0), font=font)
d.text((PAD, 30), 'Places: 1 the dark hole between jaw, point and bar (rough); 2 the light bar over the dark cloth (rough); 3 the near-black sliver on the side block\'s top edge (film); 4 the red-brown strip under the side piece (both)', fill=(0, 0, 0), font=font)
legend = {}
for r, tier in enumerate(('rough', 'film')):
    T = json.load(open(f'out/{tier}.table.json'))
    for t in T['table']:
        nm = t['name'].split(' <')[0]
        if nm in ('head', 'sal_body', 'sal_shirt', 'sal_jacket', 'sal_tie', 'sal_vest') and 'sal' in t['name']: legend[(tier, nm, t['slot'])] = tuple(t['rgb'])
    for c, (shot, dr, label) in enumerate(COLS):
        im = Image.open(f'{dr}/{tier}.{shot}.png').convert('RGB').crop((OX + CROP[0], OY + CROP[1], OX + CROP[2], OY + CROP[3])).resize((cw, ch), Image.NEAREST)
        x = PAD + c * (cw + PAD); y = TOP + r * (ch + LAB + PAD)
        d.text((x, y), f'{tier}: {label}', fill=(0, 0, 0), font=small)
        sheet.paste(im, (x, y + LAB))
        for num, (x0, x1, y0, y1) in PL[tier]:
            bx = [x + (x0 - CROP[0]) * Z, y + LAB + (y0 - CROP[1]) * Z, x + (x1 + 1 - CROP[0]) * Z, y + LAB + (y1 + 1 - CROP[1]) * Z]
            col = (0, 255, 255) if shot != 'id' and shot != 'id.nocloth' else (255, 255, 255)
            d.rectangle(bx, outline=col, width=1)
            d.text((bx[2] + 3, bx[1] - 2), str(num), fill=col, font=font)
y = TOP + 2 * (ch + LAB + PAD) + 6; x = PAD
d.text((x, y), 'Flat colours:', fill=(0, 0, 0), font=small); x += 100
for (tier, nm, slot), rgb in sorted(legend.items()):
    d.rectangle([x, y, x + 16, y + 16], fill=rgb, outline=(0, 0, 0)); d.text((x + 22, y), f'{tier} {nm}', fill=(0, 0, 0), font=small); x += 175
    if x > W - 180: x = PAD + 100; y += 22
sheet.save('trace_b3657_2.png'); print(sheet.size, legend)
